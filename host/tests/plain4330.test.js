import { test } from "vitest";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { crc32 } from "node:zlib";
import { App11, buildFirmwareTable, buildPlainImages, editsFingerprint, firmwareTable, plainMap } from "../shared/index.ts";
import { plainLoaderHex, plainLoaderLength, plainLoaderSha256 } from "../shared/plain-loader.ts";

// Synthetic data only: a made-up 1,024-byte "firmware", its options and its plain-LPC4330 entry go through
// the same code as the real tables (host/shared/patch-options.json, plain4330-map.json), which these tests never
// feed Seek bytes.
const sha = data => createHash("sha256").update(data).digest("hex");
const hex = data => Buffer.from(data).toString("hex");
const bytes = text => new TextEncoder().encode(text);
const MiB4 = 0x400000;

function edit(data, edits) {
    const out = Uint8Array.from(data);
    for (const { offset, after } of edits) out.set(Buffer.from(after, "hex"), Number(offset));
    return out;
}

function fixture() {
    const stock = Uint8Array.from({ length: 1024 }, (_, index) => (index * 7 + 3) & 0xff);
    const fps = [{ offset: "0x10", before: hex(stock.subarray(0x10, 0x12)), after: "aabb", comment: "fps edit" }];
    const slow = [{ offset: "0x20", before: hex(stock.subarray(0x20, 0x21)), after: "cc", comment: "schedule edit" }];
    const plain = [
        { offset: "0x100", before: hex(stock.subarray(0x100, 0x104)), after: "00bf00bf", comment: "no decrypt" },
        { offset: "0x200", before: hex(stock.subarray(0x200, 0x202)), after: "20e0", comment: "no MAC" },
    ];
    const options = {
        "9.9.9.9": {
            length: 1024, stockSha256: sha(stock), timing: { captureMs: 50, capturesPerPicture: 2 },
            options: [
                { key: "rate", name: "rate", choices: [{ key: "10", label: ["fps", 10], stock: true }, { key: "20", label: ["fps", 20], groups: ["fps"] }] },
                { key: "temp-every", name: "tempEvery", choices: [{ key: "0.5s", label: ["seconds", 0.5] }, { key: "1s", label: ["seconds", 1], groups: ["slow"] }] },
            ],
            groups: { fps: { edits: fps }, slow: { edits: slow } },
        },
    };
    const trailer = "11223344" + "09090909" + hex(bytes("SYNTHETIC-BUILD".padEnd(32, "\0"))) + "0300" + "ff".repeat(14);
    const table = { "9.9.9.9": { length: 1024, stockSha256: sha(stock), settings: "1", trailer, edits: plain } };
    const images = {};
    const lock = { stock: { sha256: sha(stock), edits: editsFingerprint([]), plain: sha(edit(stock, plain)) } };
    for (const variant of buildFirmwareTable(options, {})["9.9.9.9"].variants) {
        images[variant.key] = edit(stock, variant.edits);
        lock[variant.key] = { sha256: sha(images[variant.key]), edits: editsFingerprint(variant.edits), plain: sha(edit(images[variant.key], plain)) };
    }
    const firmware = buildFirmwareTable(options, { "9.9.9.9": lock });
    const flash = Uint8Array.from({ length: MiB4 }, (_, index) => (index >> 8) & 0xff);
    flash.set(bytes("BOOT"), 0x3fc0);
    const settings = Uint8Array.from({ length: 128 }, (_, index) => index + 1);
    const patched = images["rate=20,temp-every=0.5s"];
    return { stock, patched, images, plain, options, lock, firmware, table, trailer, flash, settings, with: { table: firmware, plain: table } };
}

test("a stock camera gives the stock image and a README that says how to build the others", async () => {
    const f = fixture();
    const result = await buildPlainImages({ flash: f.flash, firmware: f.stock, settings: f.settings, variant: "1" }, f.with);
    assert.equal(result.status, "built");
    assert.equal(result.source, "stock");
    assert.deepEqual(result.files.map(([name]) => name), ["plain-lpc4330/9.9.9.9-stock.bin", "plain-lpc4330/README.txt"]);
    const image = result.files[0][1];
    assert.equal(image.length, MiB4);
    assert.equal(sha(image.subarray(0x30010, 0x30010 + 1024)), f.lock.stock.plain);
    const readme = new TextDecoder().decode(result.files[1][1]);
    assert.match(readme, /9\.9\.9\.9-stock\.bin: stock 9\.9\.9\.9/);
    assert.match(readme, /patch plain <this ZIP> rate=20,temp-every=0\.5s\n/);
    assert.match(readme, /patch plain <this ZIP> rate=20,temp-every=1s\n/);
    assert.match(readme, /offset 0 \(0x14000000\) with a J-Link/);
    assert.match(readme, /USB firmware updates are refused/);
    assert.match(readme, /this camera's board only/);
    assert.ok(readme.includes(`image SHA-256    ${sha(image)}`));
    const failed = async (options, pattern) => {
        const out = await buildPlainImages({ flash: f.flash, firmware: f.stock, settings: f.settings, variant: "1" }, options);
        assert.equal(out.status, "failed");
        assert.match(out.reason, pattern);
    };
    const wrong = structuredClone(f.lock);
    wrong.stock.plain = "0".repeat(64);
    await failed({ ...f.with, table: buildFirmwareTable(f.options, { "9.9.9.9": wrong }) }, /came out [0-9a-f]{64}, not 0{64}/);
    const odd = structuredClone(f.table);
    odd["9.9.9.9"].trailer = f.trailer.slice(0, 84) + "0100" + f.trailer.slice(88);
    await failed({ ...f.with, plain: odd }, /odd parity/);
    await failed({ ...f.with, variants: ["rate=30,temp-every=1s"] }, /not an available variant/);
});

test("the image is the dump with the loader, a plaintext PLN1 slot and the plaintext settings", async () => {
    const f = fixture();
    const { files } = await buildPlainImages({ flash: f.flash, firmware: f.stock, settings: f.settings, variant: "1" }, f.with);
    const image = files[0][1];
    const loader = Buffer.from(plainLoaderHex, "hex");
    assert.equal(loader.length, plainLoaderLength);
    assert.equal(sha(loader), plainLoaderSha256);
    // Block 0: loader, erased, the dump's BOOT footer.
    assert.deepEqual(image.subarray(0, loader.length), new Uint8Array(loader));
    assert.ok(image.subarray(0x20, 0x400).every(byte => byte === 0xff));
    assert.ok(image.subarray(loader.length, 0x3fc0).every(byte => byte === 0xff));
    assert.deepEqual(image.subarray(0x3fc0, 0x4000), f.flash.subarray(0x3fc0, 0x4000));
    assert.ok(image.subarray(0x4000, 0x10000).every(byte => byte === 0xff));
    // Firmware 1: header, payload, trailer; the rest of firmware 1..3 erased.
    const firmware = edit(f.stock, f.plain);
    const header = Buffer.alloc(16, 0xff);
    header.set([0x25, 0x00, 2, 0]);
    header.write("PLN1", 4, "latin1");
    header.writeUInt32LE(crc32(firmware), 8);
    assert.deepEqual(image.subarray(0x30000, 0x30010), new Uint8Array(header));
    assert.deepEqual(image.subarray(0x30010, 0x30410), firmware);
    const trailer = Buffer.alloc(64);
    trailer.write("CODE", 0, "latin1");
    trailer.writeUInt32LE(16 + 1024, 4);
    Buffer.from(f.trailer, "hex").copy(trailer, 8);
    assert.deepEqual(image.subarray(0x33fc0, 0x34000), new Uint8Array(trailer));
    assert.ok(image.subarray(0x30410, 0x33fc0).every(byte => byte === 0xff));
    assert.ok(image.subarray(0x34000, 0x80000).every(byte => byte === 0xff));
    // Settings: the decoded pages, plaintext, the rest of the block erased.
    assert.deepEqual(image.subarray(0x1c0000, 0x1c0080), f.settings);
    assert.ok(image.subarray(0x1c0080, 0x1d0000).every(byte => byte === 0xff));
    // Everything else as dumped.
    for (const [from, to] of [[0x10000, 0x30000], [0x80000, 0x1c0000], [0x1d0000, MiB4]]) {
        assert.ok(image.subarray(from, to).every((byte, index) => byte === f.flash[from + index]), `0x${from.toString(16)}`);
    }
});

test("a camera that holds a variant is reverted to stock first: stock and its own variant, nothing else", async () => {
    const f = fixture();
    const input = { flash: f.flash, settings: f.settings, variant: "1" };
    const stock = await buildPlainImages({ ...input, firmware: f.stock }, f.with);
    const patched = await buildPlainImages({ ...input, firmware: f.patched }, f.with);
    assert.equal(patched.status, "built");
    assert.equal(patched.source, "rate=20,temp-every=0.5s");
    assert.deepEqual(patched.files.map(([name]) => name), ["plain-lpc4330/9.9.9.9-stock.bin",
        "plain-lpc4330/9.9.9.9-rate-20_temp-every-0.5s.bin", "plain-lpc4330/README.txt"]);
    assert.deepEqual(patched.files[0], stock.files[0]);
    assert.equal(sha(patched.files[1][1].subarray(0x30010, 0x30010 + 1024)), f.lock["rate=20,temp-every=0.5s"].plain);
    const readme = new TextDecoder().decode(patched.files[2][1]);
    assert.match(readme, /9\.9\.9\.9 with rate=20,temp-every=0\.5s, reverted to stock here first/);
    assert.match(readme, /9\.9\.9\.9-rate-20_temp-every-0\.5s\.bin: 9\.9\.9\.9, Frame rate: 20 fps, Temperature frame every: ~0\.5 s/);
    // A chosen variant only (app patch plain): from the camera's variant, the same image as from stock.
    const chosen = await buildPlainImages({ ...input, firmware: f.patched }, { ...f.with, variants: ["rate=10,temp-every=1s"] });
    assert.deepEqual(chosen.files.map(([name]) => name), ["plain-lpc4330/9.9.9.9-rate-10_temp-every-1s.bin", "plain-lpc4330/README.txt"]);
    assert.equal(sha(chosen.files[0][1].subarray(0x30010, 0x30010 + 1024)), f.lock["rate=10,temp-every=1s"].plain);
});

test("unknown or undecoded firmware gives no images; a known one that cannot be built says why", async () => {
    const f = fixture();
    const input = { flash: f.flash, settings: f.settings, variant: "1" };
    assert.deepEqual(await buildPlainImages({ ...input, firmware: f.stock.slice(1) }, f.with), { status: "unknown" });
    assert.deepEqual(await buildPlainImages(input, f.with), { status: "unknown" });
    assert.deepEqual(await buildPlainImages({ ...input, firmware: f.stock }), { status: "unknown" });
    const failed = async (changes, pattern) => {
        const result = await buildPlainImages({ ...input, firmware: f.stock, ...changes }, f.with);
        assert.equal(result.status, "failed");
        assert.match(result.reason, pattern);
    };
    await failed({ settings: undefined, variant: undefined }, /settings variant 1 \(128 bytes\), the read has none/);
    await failed({ variant: "2", settings: f.settings.slice(0, 64) }, /the read gave variant 2/);
    await failed({ flash: f.flash.slice(1) }, /flash\.bin is 4194303 bytes/);
});

test("the known tables are hash-locked: every version's trailer, plain edits and every variant's plain SHA-256", () => {
    // The 56 trailer bytes after CODE and the length, from each camera's own firmware 1 (14.12.1.24: an HT-18 read).
    const trailers = {
        "3.10.1.25": "7e0e685d030a0119", "3.8.1.24": "23d4455e03080118", "3.9.2.0": "56d0565e03090200",
        "14.12.1.24": "e832b35d0e0c011841525445525f4b49542d372d32485a2d414c545f4d495845442d5345435552457a05ffffffffffffffffffffffffffff",
    };
    assert.deepEqual(Object.keys(plainMap).sort(), Object.keys(trailers).sort());
    for (const [version, entry] of Object.entries(plainMap)) {
        assert.match(version, /^\d+\.\d+\.\d+\.\d+$/);
        assert.ok(entry.trailer.startsWith(trailers[version]), `${version} trailer`);
        const trailer = Buffer.from(entry.trailer, "hex");
        assert.equal(trailer.length, 56);
        assert.deepEqual([...trailer.subarray(4, 8)], version.split(".").map(Number), `${version} trailer version`);
        assert.ok(["1", "2"].includes(entry.settings), version);
        const firmware = firmwareTable[version];
        assert.equal(firmware.stockSha256, entry.stockSha256, version);
        assert.equal(firmware.length, entry.length, version);
        assert.match(firmware.plainStockSha256 ?? "", /^[0-9a-f]{64}$/, version);
        for (const variant of firmware.variants.filter(item => item.available)) {
            assert.match(variant.plainSha256 ?? "", /^[0-9a-f]{64}$/, `${version} ${variant.key}`);
        }
        for (const edit of entry.edits) {
            assert.equal(edit.before.length, edit.after.length);
            assert.ok(edit.comment && !edit.comment.includes("\n"), `${version} ${edit.offset}`);
        }
    }
});

// Optional, local only: the real stock decrypted images (any names) in PATCH_FIRMWARE. Every available variant of
// every version builds, with the lock's plain-LPC4330 SHA-256s.
const realFirmware = process.env.PATCH_FIRMWARE ?? "";
test.skipIf(!realFirmware || !existsSync(realFirmware))(
    "the real stock images give every variant's hash-locked plain-LPC4330 firmware (local, PATCH_FIRMWARE)", async () => {
        const images = new Map(readdirSync(realFirmware).map(name => {
            const data = new Uint8Array(readFileSync(join(realFirmware, name)));
            return [sha(data), data];
        }));
        for (const [version, entry] of Object.entries(plainMap)) {
            const variants = ["stock", ...firmwareTable[version].variants.filter(item => item.available && !item.stock).map(item => item.key)];
            const result = await buildPlainImages({
                flash: new Uint8Array(MiB4).fill(0xff), firmware: images.get(entry.stockSha256),
                settings: new Uint8Array(entry.settings === "1" ? 128 : 64).fill(1), variant: entry.settings,
            }, { variants });
            assert.equal(result.status, "built", result.reason);
            assert.equal(result.files.length, variants.length + 1);
        }
    });

// The Read: the same session mock as usb.test.js, with the flash given directly.
async function session(...chunks) {
    const checksum = data => crc32(data).toString(16).padStart(8, "0");
    const replies = [bytes("app-11 0.5, running at 0x143e0000, by yrambler2001\r\n")];
    for (const data of chunks) replies.push(bytes(`data ${data.length} ${checksum(data)}\r\n`), data);
    const transport = {
        port: {},
        async open() {},
        async read() {
            if (!replies.length) throw new Error("USB disconnected");
            return replies.shift();
        },
        async write() {},
        async close() {},
    };
    const device = new App11(transport, () => {}, () => {});
    await device.open();
    return device;
}

async function read(firmware, settings, flash, plain) {
    const device = await session(firmware, new Uint8Array(512).fill(9), Uint8Array.from([...settings, ...settings]));
    device.readFlash = async () => flash;
    const snapshot = await device.readSnapshot(undefined, plain);
    await device.close();
    return snapshot;
}

function readFlash(settings) {
    const flash = new Uint8Array(MiB4).fill(0x5a);
    flash.fill(0xff, 0x1c0000, 0x1d0000).set(settings, 0x1c0000);
    return flash;
}

const base = ["README.md", "flash.bin", "firmware.bin", "main-bootloader.bin", "settings-1-decoded.bin", "settings-1-processed.bin"];

test("the Read adds plain-lpc4330/ for known firmware and nothing for unknown firmware", async () => {
    const f = fixture();
    const flash = readFlash(f.settings);
    const known = await read(f.patched, f.settings, flash, input => buildPlainImages(input, f.with));
    assert.deepEqual(known.files.map(([name]) => name), [...base,
        "plain-lpc4330/9.9.9.9-stock.bin", "plain-lpc4330/9.9.9.9-rate-20_temp-every-0.5s.bin", "plain-lpc4330/README.txt"]);
    const readme = new TextDecoder().decode(known.files[0][1]);
    for (const [name] of known.files) assert.ok(readme.includes(`\`${name}\``));
    assert.deepEqual(known.errors, []);
    assert.equal(known.plain.code, "read.plainAdded");
    assert.equal(known.plain.text, "Plain-LPC4330 images for firmware 9.9.9.9 added (plain-lpc4330/ in the ZIP).");
    const unknown = await read(f.patched, f.settings, flash);
    assert.deepEqual(unknown.files.map(([name]) => name), base);
    assert.equal(unknown.plain.code, "read.plainUnknown");
    assert.deepEqual(unknown.errors, []);
});

test("a builder that throws or fails never fails the Read: notes.txt says why", async () => {
    const f = fixture();
    const flash = readFlash(f.settings);
    const thrown = await read(f.stock, f.settings, flash, async () => { throw new Error("boom"); });
    assert.deepEqual(thrown.files.map(([name]) => name), [...base, "notes.txt"]);
    assert.equal(new TextDecoder().decode(thrown.files.at(-1)[1]), "Plain-LPC4330 images were not built: boom\n");
    assert.equal(thrown.plain.code, "read.plainFailed");
    assert.deepEqual(thrown.errors, []);
    const broken = structuredClone(f.table);
    broken["9.9.9.9"].settings = "2";
    const failed = await read(f.stock, f.settings, flash, input => buildPlainImages(input, { ...f.with, plain: broken }));
    assert.match(new TextDecoder().decode(failed.files.at(-1)[1]),
        /^Plain-LPC4330 images were not built: firmware 9\.9\.9\.9: it needs the decoded settings variant 2 \(64 bytes\), the read gave variant 1\n$/);
    assert.equal(failed.plain.code, "read.plainFailed");
});
