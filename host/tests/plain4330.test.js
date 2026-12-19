import { test } from "vitest";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { crc32 } from "node:zlib";
import { App11, buildPlainImages, plainMap, patchMap } from "../shared/index.ts";
import { plainLoaderHex, plainLoaderLength, plainLoaderSha256 } from "../shared/plain-loader.ts";

// Synthetic data only: a made-up 1,024-byte "firmware", its patch and its plain-LPC4330 entry go through
// the same code as the real table (host/shared/plain4330-map.json), which these tests never feed Seek bytes.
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
    const plain = [
        { offset: "0x100", before: hex(stock.subarray(0x100, 0x104)), after: "00bf00bf", comment: "no decrypt" },
        { offset: "0x200", before: hex(stock.subarray(0x200, 0x202)), after: "20e0", comment: "no MAC" },
    ];
    const patched = edit(stock, fps);
    const patches = { "7": { length: 1024, stockSha256: sha(stock), patchedSha256: sha(patched), edits: fps } };
    const trailer = "11223344" + "09090909" + hex(bytes("SYNTHETIC-BUILD".padEnd(32, "\0"))) + "0300" + "ff".repeat(14);
    const table = {
        "9.9.9.9": {
            length: 1024, stockSha256: sha(stock), settings: "1", trailer, edits: plain,
            variants: { "7": sha(edit(patched, plain)), stock: sha(edit(stock, plain)) },
        },
    };
    const flash = Uint8Array.from({ length: MiB4 }, (_, index) => (index >> 8) & 0xff);
    flash.set(bytes("BOOT"), 0x3fc0);
    const settings = Uint8Array.from({ length: 128 }, (_, index) => index + 1);
    return { stock, patched, plain, patches, table, trailer, flash, settings };
}

test("a known firmware gives one 4 MB image per variant, stock first, each with its hash-locked firmware", async () => {
    const f = fixture();
    const result = await buildPlainImages({ flash: f.flash, firmware: f.stock, settings: f.settings, variant: "1" },
        f.table, f.patches);
    assert.equal(result.status, "built");
    assert.equal(result.source, "stock");
    assert.deepEqual(result.files.map(([name]) => name), [
        "plain-lpc4330/9.9.9.9-stock.bin", "plain-lpc4330/9.9.9.9-patch-7.bin", "plain-lpc4330/README.txt",
    ]);
    for (const [index, name] of ["stock", "7"].entries()) {
        const image = result.files[index][1];
        assert.equal(image.length, MiB4);
        assert.equal(sha(image.subarray(0x30010, 0x30010 + 1024)), f.table["9.9.9.9"].variants[name]);
    }
    const readme = new TextDecoder().decode(result.files[2][1]);
    assert.match(readme, /9\.9\.9\.9-patch-7\.bin: bl-jmp patch 7/);
    assert.match(readme, /offset 0 \(0x14000000\) with a J-Link/);
    assert.match(readme, /USB firmware updates are refused/);
    assert.match(readme, /this camera's board only/);
    assert.ok(readme.includes(`image SHA-256    ${sha(result.files[0][1])}`));
});

test("the image is the dump with the loader, a plaintext PLN1 slot and the plaintext settings", async () => {
    const f = fixture();
    const { files } = await buildPlainImages({ flash: f.flash, firmware: f.stock, settings: f.settings, variant: "1" },
        f.table, f.patches);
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

test("a camera that holds a patched build is reverted to stock first, then gives the same images", async () => {
    const f = fixture();
    const input = { flash: f.flash, settings: f.settings, variant: "1" };
    const stock = await buildPlainImages({ ...input, firmware: f.stock }, f.table, f.patches);
    const patched = await buildPlainImages({ ...input, firmware: f.patched }, f.table, f.patches);
    assert.equal(patched.status, "built");
    assert.equal(patched.source, "7");
    assert.deepEqual(patched.files.slice(0, 2), stock.files.slice(0, 2));
    assert.match(new TextDecoder().decode(patched.files[2][1]), /bl-jmp patch 7, reverted to stock here first/);
});

test("unknown or undecoded firmware gives no images; a known one that cannot be built says why", async () => {
    const f = fixture();
    const input = { flash: f.flash, settings: f.settings, variant: "1" };
    assert.deepEqual(await buildPlainImages({ ...input, firmware: f.stock.slice(1) }, f.table, f.patches), { status: "unknown" });
    assert.deepEqual(await buildPlainImages(input, f.table, f.patches), { status: "unknown" });
    assert.deepEqual(await buildPlainImages({ ...input, firmware: f.stock }), { status: "unknown" });
    const failed = async (changes, pattern, table = f.table) => {
        const result = await buildPlainImages({ ...input, firmware: f.stock, ...changes }, table, f.patches);
        assert.equal(result.status, "failed");
        assert.match(result.reason, pattern);
    };
    await failed({ settings: undefined, variant: undefined }, /settings variant 1 \(128 bytes\), the read has none/);
    await failed({ variant: "2", settings: f.settings.slice(0, 64) }, /the read gave variant 2/);
    await failed({ flash: f.flash.slice(1) }, /flash\.bin is 4194303 bytes/);
    const wrong = structuredClone(f.table);
    wrong["9.9.9.9"].variants.stock = "0".repeat(64);
    await failed({}, /came out [0-9a-f]{64}, not 0{64}/, wrong);
    const odd = structuredClone(f.table);
    odd["9.9.9.9"].trailer = f.trailer.slice(0, 84) + "0100" + f.trailer.slice(88);
    await failed({}, /odd parity/, odd);
});

test("a version without a trailer in the table takes the read's own firmware 1 trailer, which must say that version", async () => {
    const f = fixture();
    const table = structuredClone(f.table);
    delete table["9.9.9.9"].trailer;
    // the read's firmware 1: CODE, 16 + 1,024, then the 56-byte metadata, at 0x14030000 + 0x4000 - 64
    const own = "55667788" + "09090909" + hex(bytes("CAMERA-OWN-BUILD".padEnd(32, "\0"))) + "0600" + "ff".repeat(14);
    const withTrailer = meta => {
        const flash = f.flash.slice();
        flash.set(bytes("CODE"), 0x33fc0);
        new DataView(flash.buffer).setUint32(0x33fc4, 16 + 1024, true);
        flash.set(Buffer.from(meta, "hex"), 0x33fc8);
        return flash;
    };
    const input = { firmware: f.stock, settings: f.settings, variant: "1" };
    const built = await buildPlainImages({ ...input, flash: withTrailer(own) }, table, f.patches);
    assert.equal(built.status, "built", built.reason);
    for (const [name, image] of built.files.filter(([name]) => name.endsWith(".bin"))) {
        assert.equal(hex(image.subarray(0x33fc8, 0x34000)), own, name);
    }
    assert.match(new TextDecoder().decode(built.files.at(-1)[1]), /CODE trailer's metadata is this camera's own/);
    const failed = async (flash, pattern) => {
        const result = await buildPlainImages({ ...input, flash }, table, f.patches);
        assert.equal(result.status, "failed");
        assert.match(result.reason, pattern);
    };
    await failed(f.flash, /has no CODE trailer for 1040 bytes at 0x14033fc0/);
    await failed(withTrailer(own.slice(0, 8) + "09090908" + own.slice(16)), /trailer at 0x14033fc0 is not for 9\.9\.9\.9/);
    await failed(withTrailer(own.slice(0, 84) + "0100" + own.slice(88)), /odd parity/);
    // a table trailer still wins over the read's
    const tabled = await buildPlainImages({ ...input, flash: withTrailer(own) }, f.table, f.patches);
    assert.equal(hex(tabled.files[0][1].subarray(0x33fc8, 0x34000)), f.trailer);
});

test("the known table is hash-locked: every variant's patch is for its stock image and every edit is commented", () => {
    for (const [version, entry] of Object.entries(plainMap)) {
        assert.match(version, /^\d+\.\d+\.\d+\.\d+$/);
        // a version with no dump to copy the trailer from takes the read's own (readTrailer)
        if (entry.trailer !== undefined) {
            const trailer = Buffer.from(entry.trailer, "hex");
            assert.equal(trailer.length, 56);
            assert.deepEqual([...trailer.subarray(4, 8)], version.split(".").map(Number), `${version} trailer version`);
        }
        assert.ok(["1", "2"].includes(entry.settings), version);
        assert.ok(entry.variants.stock, version);
        const span = edit => [Number(edit.offset), Number(edit.offset) + edit.before.length / 2];
        for (const id of Object.keys(entry.variants).filter(id => id !== "stock")) {
            assert.equal(patchMap[id].stockSha256, entry.stockSha256, `${version} patch ${id}`);
            assert.equal(patchMap[id].length, entry.length);
            for (const mine of entry.edits.map(span)) {
                for (const theirs of patchMap[id].edits.map(span)) {
                    assert.ok(mine[1] <= theirs[0] || mine[0] >= theirs[1], `${version} edit 0x${mine[0].toString(16)} overlaps patch ${id}`);
                }
            }
        }
        for (const edit of entry.edits) {
            assert.equal(edit.before.length, edit.after.length);
            assert.ok(edit.comment && !edit.comment.includes("\n"), `${version} ${edit.offset}`);
        }
    }
});

// Optional, local only: the real stock images from FW-V1's emu/data/mock_boot (set PLAIN4330_MOCK_BOOT to that
// directory). Each known version's variants must come out with the table's SHA-256s.
const mockBoot = process.env.PLAIN4330_MOCK_BOOT ?? "";
const realImages = { "3.10.1.25": "custom_sensor_custom_firmware_app.bin", "3.8.1.24": "seek_scan_3.8.1.24_app.bin" };
test.skipIf(!mockBoot || !Object.values(realImages).every(name => existsSync(join(mockBoot, name))))(
    "the real stock images give every variant's hash-locked firmware (local, PLAIN4330_MOCK_BOOT)", async () => {
        for (const [version, name] of Object.entries(realImages)) {
            const entry = plainMap[version];
            const size = entry.settings === "1" ? 128 : 64;
            const result = await buildPlainImages({
                flash: new Uint8Array(MiB4).fill(0xff), firmware: new Uint8Array(readFileSync(join(mockBoot, name))),
                settings: new Uint8Array(size).fill(1), variant: entry.settings,
            });
            assert.equal(result.status, "built", result.reason);
            assert.equal(result.files.length, Object.keys(entry.variants).length + 1);
        }
    });

// Optional, local only: the decrypted stock images of the versions with no dump (set PLAIN4330_IMAGES to a directory
// holding <version>.bin for each; FW-V1 vendors both in emu/data/corpus). Their table entries carry no trailer, so the
// flash gets a CODE trailer for the version (as a camera's own firmware 1 would carry) and the variants must come out
// with the table's SHA-256s.
const images = process.env.PLAIN4330_IMAGES ?? "";
const imageVersions = Object.keys(plainMap).filter(version => plainMap[version].trailer === undefined);
test.skipIf(!images || !imageVersions.every(version => existsSync(join(images, `${version}.bin`))))(
    "the stock images of the versions without a trailer give every variant's hash-locked firmware (local, PLAIN4330_IMAGES)",
    async () => {
        assert.deepEqual(imageVersions, ["14.12.1.24", "3.9.2.0"]);
        for (const version of imageVersions) {
            const name = `${version}.bin`;
            const entry = plainMap[version];
            const total = 16 + entry.length;
            const at = 0x30000 + ((total | 0x3fff) + 1) - 64;
            const flash = new Uint8Array(MiB4).fill(0xff);
            flash.set(bytes("CODE"), at);
            new DataView(flash.buffer).setUint32(at + 4, total, true);
            flash.set(version.split(".").map(Number), at + 12);
            const size = entry.settings === "1" ? 128 : 64;
            const result = await buildPlainImages({
                flash, firmware: new Uint8Array(readFileSync(join(images, name))),
                settings: new Uint8Array(size).fill(1), variant: entry.settings,
            });
            assert.equal(result.status, "built", result.reason);
            assert.equal(result.files.length, Object.keys(entry.variants).length + 1);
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
    const known = await read(f.patched, f.settings, flash, input => buildPlainImages(input, f.table, f.patches));
    assert.deepEqual(known.files.map(([name]) => name), [...base,
        "plain-lpc4330/9.9.9.9-stock.bin", "plain-lpc4330/9.9.9.9-patch-7.bin", "plain-lpc4330/README.txt"]);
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
    const failed = await read(f.stock, f.settings, flash, input => buildPlainImages(input, broken, f.patches));
    assert.match(new TextDecoder().decode(failed.files.at(-1)[1]),
        /^Plain-LPC4330 images were not built: firmware 9\.9\.9\.9: it needs the decoded settings variant 2 \(64 bytes\), the read gave variant 1\n$/);
    assert.equal(failed.plain.code, "read.plainFailed");
});
