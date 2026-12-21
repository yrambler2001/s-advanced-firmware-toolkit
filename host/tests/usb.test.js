import { test, vi } from "vitest";
import assert from "node:assert/strict";
import { crc32 } from "node:zlib";
import { createHash } from "node:crypto";
import { usbPort } from "./mock-usb.cjs";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
    App11, Bootloader, DeviceError, PATCH_WORDS, WebUSBTransport, buildFirmwareTable, createZip, editsFingerprint, firmwareTable,
    flashAddress, patchLock, patchOptions, plainMap, resolveVariant, usbFilters,
} from "../shared/index.ts";
import * as shared from "../shared/index.ts";
import { makeLock } from "../cli/patch-lock.ts";

const bytes = text => new TextEncoder().encode(text);
const binary = length => Uint8Array.from({ length }, (_, index) => index % 256);
const checksum = data => crc32(data).toString(16).padStart(8, "0");
const header = data => bytes(`data ${data.length} ${checksum(data)}\r\n`);
const corrupt = data => Array(3).fill([bytes(`data ${data.length} 00000000\r\n`), data]).flat();

async function session(...chunks) {
    const writes = [];
    const replies = [];
    chunks.unshift(bytes("app-11 0.5, running at 0x143e0000, by yrambler2001\r\n"));
    const transport = {
        port: {},
        async open() {},
        async read() {
            if (!chunks.length) throw new Error("USB disconnected");
            const chunk = chunks.shift();
            if (chunk instanceof Error) throw chunk;
            return chunk;
        },
        async write(data) { writes.push(data); },
        async close() {},
    };
    const device = new App11(transport, (kind, text) => {
        if (kind === "rx") replies.push(text);
    }, () => {});
    await device.open();
    assert.deepEqual(writes.shift(), bytes("version\n"));
    return { device, writes, replies };
}

test("the console displays app in versions and errors but preserves echo text", async () => {
    const { device, replies } = await session(bytes("app-11\r\nerror: app-11 is read-only\r\n"));
    assert.equal(replies[0], "app 0.5, running at 0x143e0000, by yrambler2001");
    assert.equal(await device.command("echo app-11"), "app-11");
    await assert.rejects(device.command("ping"), /error: app is read-only/);
    await device.close();
});

test("status consumes four lines and preserves the next response", async () => {
    const lines = ["before", "requested", "readback", "current", "pong"];
    const { device, replies } = await session(bytes(lines.join("\r\n") + "\r\n"));
    await device.command("jtag-status");
    assert.equal(await device.command("ping"), "pong");
    assert.deepEqual(replies.slice(1), lines);
    await device.close();
});

test("raw bytes survive fragmented headers, CRLF in data and coalesced replies", async () => {
    const data = binary(512);
    data.set([13, 10, 0, 255]);
    const { device } = await session(bytes("da"), bytes(`ta 512 ${checksum(data)}\r`),
        new Uint8Array([10, ...data.slice(0, 3)]),
        new Uint8Array([...data.slice(3), ...bytes("pong\r\n")]));
    assert.deepEqual(await device.dump("firmware"), [["firmware", data]]);
    assert.equal(await device.command("ping"), "pong");
    await device.close();
});

test("all image encoders send a single LF, then exact input after ready", async () => {
    for (const [target, size] of [["firmware", 1], ["update", 513], ["bootloader", 65024]]) {
        const input = binary(size);
        const result = binary(16 + Math.ceil(size / 512) * 512);
        const { device, writes } = await session(bytes("ready " + size + "\r\n"),
            header(result), result);
        assert.deepEqual(await device.encode(target, new Blob([input])), [[target + "-encoded", result]]);
        assert.deepEqual(writes, [bytes(`encode-${target} ${size} ${checksum(input)}\n`), input]);
        await device.close();
    }
});

test("Identify selects the settings layout from a single CRC-checked flash read", async () => {
    for (const [variant, size] of [["1", 128], ["2", 64]]) {
        const data = new Uint8Array(65536).fill(0xff);
        data.set(binary(size));
        data[size - 1] = 0xff;
        const crc = crc32(data).toString(16).padStart(8, "0");
        const { device, writes } = await session(bytes(`data 65536 ${crc}\r\n`), data.slice(0, 64), data.slice(64));
        assert.equal(await device.identifySettings(), variant);
        assert.deepEqual(writes, [bytes("read 141c0000\n")]);
        await device.close();
    }
});

test("Identify refuses empty, malformed and corrupt settings without writing", async () => {
    const empty = new Uint8Array(65536).fill(0xff);
    const settings = empty.slice();
    settings.set(binary(128));
    for (const [data, reason] of [
        [empty, /empty/],
        [settings.slice().fill(0xff, 0, 64), /Unrecognized/],
        [settings.slice().fill(0, 64, 128), /Unrecognized/],
        [settings.slice().fill(0, 128, 129), /Unrecognized/],
        [settings, /CRC mismatch/],
    ]) {
        const { device, writes } = await session(...(data === settings ? corrupt(data) : [header(data), data]));
        await assert.rejects(device.identifySettings(), reason);
        assert.deepEqual(writes, Array(data === settings ? 3 : 1).fill(bytes("read 141c0000\n")));
        await device.close();
    }
});

test("settings variants split raw and processed pages and pad encoded blocks", async () => {
    for (const [variant, size] of [["1", 128], ["2", 64]]) {
        const data = binary(size * 2);
        const { device, writes } = await session(header(data), data,
            bytes("ready " + size + "\r\n"), header(binary(size)), binary(size));
        const [raw, processed] = await device.dump(variant);
        assert.deepEqual(raw[1], data.slice(0, size));
        assert.deepEqual(processed[1], data.slice(size));
        const [[, block]] = await device.encode(variant, new Blob([raw[1]]));
        assert.deepEqual(writes, [bytes("dump-settings " + variant + "\n"),
            bytes(`encode-settings ${variant} ${checksum(raw[1])}\n`), raw[1]]);
        assert.equal(block.length, 65536);
        assert.deepEqual(block.slice(0, size), binary(size));
        assert.ok(block.subarray(size).every(value => value === 255));
        await device.close();
    }
});

test("invalid files and commands never reach the port", async () => {
    const { device, writes } = await session();
    await assert.rejects(device.command("echo hi\nreset"), DeviceError);
    await assert.rejects(device.command("echo " + "é".repeat(62)), DeviceError);
    await assert.rejects(device.encode("1", new Blob([binary(64)])), DeviceError);
    await assert.rejects(device.encode("firmware", new Blob([binary(65025)])), DeviceError);
    await assert.rejects(device.encode("update", new Blob()), DeviceError);
    assert.deepEqual(writes, []);
    await device.close();
});

test("wrong ready length prevents binary writes", async () => {
    const { device, writes } = await session(bytes("ready 42\r\n"));
    await assert.rejects(device.encode("2", new Blob([binary(64)])), /upload size/);
    assert.deepEqual(writes, [bytes(`encode-settings 2 ${checksum(binary(64))}\n`)]);
    await device.close();
});

test("invalid sizes, device errors and short reads never yield files", async () => {
    for (const [reply, reason] of [["data 0 00000000", /size/], ["data 513 00000000", /size/],
        ["data 131584 00000000", /size/], ["data 512", /Missing transfer CRC/],
        ["data 512 00000000", /disconnected/], ["error: image validation", DeviceError]]) {
        const { device } = await session(...Array(3).fill(bytes(reply + "\r\n")), binary(128));
        await assert.rejects(device.dump("bootloader"), reason);
        await device.close();
    }
});

const layout = bytes("active 143e0000 boot 14000000 14330000 14340000\r\n");
const block = binary(65536);
const blockCrc = crc32(block).toString(16).padStart(8, "0");

const sha = data => createHash("sha256").update(data).digest("hex");
const span = edit => [Number(edit.offset), Number(edit.offset) + edit.before.length / 2];

/**
 * Synthetic data only: a made-up "stock" image of the version's length that carries every group's before-bytes,
 * and a lock made from it, so the real edit groups run the real flow without Seek's firmware.
 */
function synthetic(version, options = patchOptions) {
    const entry = options[version];
    const stock = binary(entry.length);
    for (const group of Object.values(entry.groups)) {
        for (const edit of group.edits ?? []) stock.set(Buffer.from(edit.before, "hex"), Number(edit.offset));
    }
    const plain = { ...options, [version]: { ...entry, stockSha256: sha(stock) } };
    const draft = buildFirmwareTable(plain, {})[version];
    const lock = { stock: { sha256: sha(stock), edits: editsFingerprint([]) } };
    const images = { stock };
    for (const variant of draft.variants.filter(item => !item.pending.length)) {
        const data = Uint8Array.from(stock);
        for (const edit of variant.edits) data.set(Buffer.from(edit.after, "hex"), Number(edit.offset));
        lock[variant.key] = { sha256: sha(data), edits: editsFingerprint(variant.edits) };
        images[variant.key] = data;
    }
    const table = buildFirmwareTable(plain, { [version]: lock });
    return { table, firmware: table[version], images, image: key => slot(images[key]) };
}

/** What the camera answers for firmware `data`: the raw 64 KiB slot, the decoded image and its encoding. */
function slot(data) {
    const length = data.length;
    const encoded = new Uint8Array(length + 16);
    encoded.set(Buffer.from(sha(data).slice(0, 32), "hex"));
    encoded.set(data, 16);
    const raw = binary(65536);
    raw.set(encoded);
    // 3.10.1.25 (51,712 B) needs a 64 KiB bank; 3.8.1.24, 3.9.2.0 and 14.12.1.24 fit 48 KiB
    const trailer = length > 0xbfc0 - 16 ? 0xffc0 : 0xbfc0;
    raw.set(bytes("CODE"), trailer);
    new DataView(raw.buffer).setUint32(trailer + 4, encoded.length, true);
    const encode = [bytes(`ready ${length}\r\n`), header(encoded), encoded];
    const read = [header(raw), raw, header(data), data, ...encode];
    return { data, digest: sha(data), raw, encode, read, crc: bytes(`crc ${checksum(raw)}\r\n`) };
}

/** The replies of one identify, then one change from `source` to `target`, written and verified. */
const changeReplies = (source, target) => [...source.read, ...source.read, ...target.encode,
    layout, source.crc, header(source.raw), source.raw, source.crc,
    bytes(`ready\r\nok: wrote 65536 bytes at 0x14030000, crc ${checksum(target.raw)}\r\n`), target.crc, ...target.read];

// Every pair of every version's states (72 switches for 14.12.1.24), each hashing whole images: about 3 s on a
// laptop, 5 s on a CI runner, past vitest's default 5 s limit.
test("every available variant identifies, switches to every other and to stock in one write, and re-identifies", async () => {
    for (const version of Object.keys(patchOptions)) {
        const { table, firmware, image } = synthetic(version);
        const states = ["stock", ...firmware.variants.filter(item => item.available && !item.stock).map(item => item.key)];
        assert.ok(states.length >= 2, version);
        for (const from of states) {
            for (const to of states.filter(key => key !== from)) {
                const source = image(from);
                const target = image(to);
                const { device, writes } = await session(...changeReplies(source, target));
                const match = await device.identifyFirmware(table);
                assert.deepEqual([match.version, match.variant], [version, from]);
                assert.deepEqual(writes.slice(0, 2), [bytes("read 14030000\n"), bytes("dump-firmware\n")]);
                const steps = [];
                const result = await device.changeFirmwareVariant(table, version, to, details => {
                    assert.equal(details.addr, "14030000");
                    assert.equal(details.crc, checksum(target.raw));
                    steps.push("confirm");
                    return true;
                }, backup => {
                    assert.deepEqual(backup, ["backup-0x14030000", source.raw]);
                    assert.ok(!writes.some(data => data.length === 65536));
                    steps.push("backup");
                });
                assert.deepEqual(steps, ["confirm", "backup"], `${version} ${from} -> ${to}`);
                assert.deepEqual([result.version, result.variant, result.digest], [version, to, target.digest]);
                assert.deepEqual(writes.filter(data => data.length === 65536), [target.raw]);
                assert.deepEqual(writes.filter(data => data.length === target.data.length),
                    [source.data, source.data, target.data, target.data]);
                await device.close();
            }
        }
    }
}, 30000);

test("the variant already on the camera writes nothing", async () => {
    for (const [version, key] of [["3.8.1.24", "rate=32"], ["3.10.1.25", "rate=18,temp-every=1s"]]) {
        const { table, firmware, image } = synthetic(version);
        const held = firmware.variants.find(item => item.key === key).stock ? "stock" : key;
        const { device, writes } = await session(...image(held).read);
        const result = await device.changeFirmwareVariant(table, version, key, assert.fail, assert.fail);
        assert.equal(result.variant, held);
        // read, dump-firmware and the encode check of identify (command and upload): nothing written
        assert.equal(writes.length, 4);
        assert.ok(!writes.some(data => data.length === 65536));
        await device.close();
    }
});

test("every group's edits are in bounds, real changes and commented; a variant's edits are disjoint, and so are the plain-LPC4330 edits", () => {
    for (const [version, entry] of Object.entries(patchOptions)) {
        const firmware = firmwareTable[version];
        assert.equal(entry.stockSha256.length, 64);
        for (const option of entry.options) {
            assert.ok(option.choices.length >= 1 && option.choices.length <= 2, `${version} ${option.key}: one or two choices`);
            // Stock is Restore stock, never a choice: no version offers its own stock frame rate as an option.
            assert.ok(!option.choices.some(choice => choice.stock), `${version} ${option.key}: no stock choice`);
            assert.ok(PATCH_WORDS.known.options.includes(option.name), `${version} ${option.name}`);
            for (const choice of option.choices) {
                for (const effect of choice.effects ?? []) assert.ok(PATCH_WORDS.known.effects.includes(effect), effect);
                for (const ref of choice.groups ?? []) {
                    const name = typeof ref === "string" ? ref : ref.group;
                    assert.ok(entry.groups[name], `${version} ${name}`);
                    for (const [key, value] of Object.entries(typeof ref === "string" ? {} : ref.when)) {
                        assert.ok(entry.options.some(other => other.key === key && other.choices.some(item => item.key === value)), `${version} ${name} when ${key}`);
                    }
                }
            }
        }
        for (const [name, group] of Object.entries(entry.groups)) {
            if (!group.edits) {
                assert.match(group.pending ?? "", /\w/, `${version} ${name}: a pending group says what it waits for`);
                continue;
            }
            assert.equal(group.pending, undefined, `${version} ${name}`);
            for (const edit of group.edits) {
                assert.match(edit.offset, /^0x[0-9A-F]+$/, `${version} ${name} ${edit.offset}`);
                assert.match(edit.before, /^(?:[0-9a-f]{2})+$/, `${version} ${name} ${edit.offset}`);
                assert.equal(edit.before.length, edit.after.length, `${version} ${name} ${edit.offset}`);
                assert.notEqual(edit.before, edit.after, `${version} ${name} ${edit.offset}`);
                assert.ok(span(edit)[1] <= entry.length, `${version} ${name} ${edit.offset}`);
                assert.match(edit.comment, /^[^\n]{10,180}$/, `${version} ${name} ${edit.offset}`);
            }
        }
        // Groups that may meet in one firmware carry the same before-bytes wherever they overlap.
        const seen = new Map();
        for (const group of Object.values(entry.groups)) {
            for (const edit of group.edits ?? []) {
                Buffer.from(edit.before, "hex").forEach((byte, index) => {
                    const at = Number(edit.offset) + index;
                    assert.ok(!seen.has(at) || seen.get(at) === byte, `${version} 0x${at.toString(16)}: two before-bytes`);
                    seen.set(at, byte);
                });
            }
        }
        const plain = plainMap[version]?.edits ?? [];
        for (const variant of firmware.variants) {
            const spans = [...variant.edits, ...plain].map(span).sort((left, right) => left[0] - right[0]);
            spans.forEach((item, index) => assert.ok(!index || spans[index - 1][1] <= item[0],
                `${version} ${variant.key}: 0x${item[0].toString(16)} overlaps`));
            assert.equal(variant.stock, !variant.pending.length && !variant.edits.length);
        }
    }
});

test("the hash lock matches the options: every built variant is locked with its edits, every pending one is not", async () => {
    for (const [version, firmware] of Object.entries(firmwareTable)) {
        const lock = patchLock[version];
        const built = firmware.variants.filter(item => !item.pending.length);
        assert.deepEqual(Object.keys(lock).sort(), ["stock", ...built.map(item => item.key)].sort(), version);
        assert.equal(lock.stock.sha256, firmware.stockSha256);
        for (const variant of firmware.variants) {
            assert.equal(variant.available, !variant.pending.length, `${version} ${variant.key}`);
            if (!variant.available) continue;
            assert.equal(lock[variant.key].edits, editsFingerprint(variant.edits), `${version} ${variant.key}`);
            assert.equal(variant.sha256 === firmware.stockSha256, variant.stock, `${version} ${variant.key}`);
            assert.equal(!!lock[variant.key].plain, !!plainMap[version], `${version} ${variant.key}`);
        }
        const digests = built.filter(item => !item.stock).map(item => item.sha256);
        assert.equal(new Set(digests).size, digests.length, version);
    }
    // A changed edit byte without a new lock makes the variant unavailable, so it cannot be written.
    const changed = structuredClone(patchOptions);
    changed["3.10.1.25"].groups["temperature-every-9"].edits[0].after = "03";
    const table = buildFirmwareTable(changed, patchLock);
    assert.equal(table["3.10.1.25"].variants.find(item => item.key === "rate=18,temp-every=0.5s").available, false);
    assert.equal(table["3.10.1.25"].variants.find(item => item.key === "rate=18,temp-every=1s").available, true);
});

// Optional, local only: the real stock decrypted images (any names) in PATCH_FIRMWARE: the lock file is exactly
// what host/cli/patch-lock.ts makes from them, so every hash-locked SHA-256 is the real one.
const realFirmware = process.env.PATCH_FIRMWARE ?? "";
test.skipIf(!realFirmware || !existsSync(realFirmware))("the lock file is what the real stock images give (local, PATCH_FIRMWARE)", async () => {
    const images = new Map();
    for (const name of readdirSync(realFirmware)) {
        const data = new Uint8Array(readFileSync(join(realFirmware, name)));
        images.set(sha(data), data);
    }
    assert.equal(await makeLock(patchOptions, images), readFileSync(new URL("../shared/patch-lock.json", import.meta.url), "utf8"));
});

test("3.8.1.24 and 3.9.2.0 keep their patches, ids 1 and 5 as aliases; 3.10.1.25's patches 2 and 3 are gone", () => {
    const ours = { "3.8.1.24": ["1", "rate=32", "1533c610"], "3.9.2.0": ["5", "rate=18", "7770d15d"] };
    for (const [version, [alias, key, digest]] of Object.entries(ours)) {
        const firmware = firmwareTable[version];
        assert.equal(resolveVariant(firmware, alias), key);
        assert.ok(firmware.variants.find(item => item.key === key).sha256.startsWith(digest));
        assert.equal(resolveVariant(firmware, "stock"), "stock");
    }
    assert.equal(existsSync(new URL("../shared/patch-map.json", import.meta.url)), false);
    assert.equal("patchMap" in shared || "patchNames" in shared || "changeFirmwarePatch" in App11.prototype, false);
    const newer = firmwareTable["3.10.1.25"];
    assert.equal(newer.aliases, undefined);
    for (const id of ["2", "3"]) assert.equal(resolveVariant(newer, id), null);
    for (const entry of Object.values(plainMap)) assert.equal("variants" in entry, false);
    assert.equal(resolveVariant(newer, "temp-every=1s,rate=18"), "rate=18,temp-every=1s");
    assert.equal(resolveVariant(newer, undefined, { rate: "14", "temp-every": "0.5s" }), "rate=14,temp-every=0.5s");
    assert.equal(resolveVariant(newer, "rate=19,temp-every=1s"), null);
});

test("unknown hashes, fallback firmware, another version and unavailable variants cannot authorize a write", async () => {
    // A group not built yet makes its variants unavailable (made up here: every group is built now).
    const options = structuredClone(patchOptions);
    const group = options["3.10.1.25"].groups["temperature-every-7"];
    delete group.edits;
    group.pending = "made up for this test";
    const { table, image } = synthetic("3.10.1.25", options);
    const stock = image("stock");
    const other = image("rate=18,temp-every=1s");
    const { device, writes } = await session(...stock.read.slice(0, 4),
        header(other.raw), other.raw, ...stock.read.slice(2), ...stock.read, ...stock.read);
    assert.equal((await device.identifyFirmware(firmwareTable)).version, undefined);
    await assert.rejects(device.identifyFirmware(table), /does not match the image at 0x14030000/);
    await assert.rejects(device.changeFirmwareVariant(table, "14.12.1.24", "stock", assert.fail, assert.fail), /Identify again/);
    await assert.rejects(device.changeFirmwareVariant(table, "3.10.1.25", "rate=14,temp-every=0.5s", assert.fail, assert.fail),
        /not available yet/);
    assert.ok(!writes.some(data => data.length === 65536));
    await device.close();
});

test("edit byte and result mismatches stop before encoding the replacement", async () => {
    const { table, firmware, image } = synthetic("3.10.1.25");
    const stock = image("stock");
    const { device, writes } = await session(...stock.read, ...stock.read);
    const target = firmware.variants.find(item => item.key === "rate=18,temp-every=0.5s");
    const edits = target.edits;
    target.edits = [{ ...edits[0], before: "ff" }];
    await assert.rejects(device.changeFirmwareVariant(table, "3.10.1.25", target.key, assert.fail, assert.fail), /edit mismatch/);
    target.edits = edits.slice(1);
    await assert.rejects(device.changeFirmwareVariant(table, "3.10.1.25", target.key, assert.fail, assert.fail), /SHA-256/);
    assert.equal(writes.length, 8);
    await device.close();
});

test("cancellation and a changed block during backup stop before programming", async () => {
    const { table, image } = synthetic("3.8.1.24");
    const stock = image("stock");
    const patched = image("rate=32");
    const prepare = [...stock.read, ...patched.encode, layout, stock.crc];
    const { device, writes } = await session(...prepare, ...prepare, header(stock.raw), stock.raw, patched.crc);
    assert.equal(await device.changeFirmwareVariant(table, "3.8.1.24", "rate=32", () => false, assert.fail), null);
    await assert.rejects(device.changeFirmwareVariant(table, "3.8.1.24", "rate=32", () => true, () => {}), /during confirmation/);
    assert.ok(!writes.some(data => data.length === 65536));
    await device.close();
});

test("a stalled read resynchronizes and retries just that block", async () => {
    const { device, writes } = await session(header(block), block.slice(0, 65024),
        new Promise(() => {}), header(block), block);
    const open = vi.spyOn(device.transport, "open");
    const close = vi.spyOn(device.transport, "close");
    const log = vi.spyOn(device, "log");
    const wait = device.waitFor.bind(device);
    vi.spyOn(device, "waitFor").mockImplementation(operation => wait(operation, 5));
    assert.deepEqual(await device.readFlashBlock("140f0000"), block);
    assert.equal(open.mock.calls.length, 1);
    assert.equal(close.mock.calls.length, 1);
    assert.ok(log.mock.calls.some(call => /timed out after 65024 of 65536 bytes.*Retrying/.test(call[1])));
    assert.deepEqual(writes, Array(2).fill(bytes("read 140f0000\n")));
    await device.close();
});

test("stateless encoding retries rejected input and corrupt output before returning bytes", async () => {
    const input = binary(64);
    const ready = bytes("ready 64\r\n");
    const { device, writes } = await session(ready, bytes("error: upload CRC mismatch\r\n"),
        ready, header(input), new Uint8Array(64), ready, header(input), input);
    const result = await device.encodeData("2", new Blob([input]));
    assert.deepEqual(result.slice(0, 64), input);
    assert.deepEqual(writes, Array(3).fill([bytes(`encode-settings 2 ${checksum(input)}\n`), input]).flat());
    await device.close();
});

test("image reads request decoded payloads, not raw flash blocks", async () => {
    const data = binary(512);
    for (const target of ["firmware", "main-bootloader", "bootloader"]) {
        const { device, writes } = await session(header(data), data);
        const name = target === "bootloader" ? "backed-up-bootloader" : target;
        assert.deepEqual(await device.dump(target), [[name, data]]);
        assert.deepEqual(writes, [bytes(`dump-${target}\n`)]);
        await device.close();
    }
});

test("quick read captures the original flash once and requests all decoded files for either variant", async () => {
    for (const [variant, size] of [["1", 128], ["2", 64]]) {
        const flash = new Uint8Array(0x400000);
        const responses = [];
        const commands = [];
        for (let offset = 0; offset < flash.length; offset += 65536) {
            const data = flash.subarray(offset, offset + 65536).fill(offset / 65536);
            if (offset === 0x1c0000) data.fill(0xff, size);
            const crc = crc32(data).toString(16).padStart(8, "0");
            responses.push(bytes(`data 65536 ${crc}\r\n`), data);
            commands.push(bytes(`read ${(0x14000000 + offset).toString(16)}\n`));
        }
        const firmware = binary(1024);
        const bootloader = binary(512);
        const settings = binary(size * 2);
        const { device, writes } = await session(...responses, header(firmware), firmware,
            header(bootloader), bootloader, header(settings), settings);
        const snapshot = await device.readSnapshot();
        assert.deepEqual(writes, [...commands, bytes("dump-firmware\n"), bytes("dump-main-bootloader\n"),
            bytes(`dump-settings ${variant}\n`)]);
        assert.equal(snapshot.variant, variant);
        assert.deepEqual(snapshot.errors, []);
        const readme = new TextDecoder().decode(snapshot.files[0][1]);
        for (const [name] of snapshot.files) assert.ok(readme.includes(`\`${name}\``));
        assert.deepEqual(snapshot.files.slice(1), [
            ["flash.bin", flash], ["firmware.bin", firmware], ["main-bootloader.bin", bootloader],
            [`settings-${variant}-decoded.bin`, settings.slice(0, size)],
            [`settings-${variant}-processed.bin`, settings.slice(size)],
        ]);
        await device.close();
    }
});

test("quick read reports rejected decodes and never guesses a settings variant", async () => {
    const { device, writes } = await session(header(binary(512)), binary(512), bytes("error: image validation 0x00000202\r\n"));
    device.readFlash = async () => new Uint8Array(0x400000).fill(0xff);
    const { files, errors, variant } = await device.readSnapshot();
    assert.equal(variant, undefined);
    assert.deepEqual(writes, [bytes("dump-firmware\n"), bytes("dump-main-bootloader\n")]);
    assert.deepEqual(files.map(([name]) => name), ["README.md", "flash.bin", "firmware.bin", "errors.txt"]);
    assert.match(new TextDecoder().decode(files[0][1]), /partial snapshot/);
    assert.match(errors[0], /Main bootloader: .*validation/);
    assert.match(errors[1], /Settings: .*empty/);
    assert.equal(new TextDecoder().decode(files.at(-1)[1]), errors.join("\n") + "\n");
    await device.close();
});

test("quick read aborts on corrupt flash or interrupted transfers", async () => {
    const { device, writes } = await session(...corrupt(block), header(binary(512)), binary(128));
    await assert.rejects(device.readSnapshot(), /CRC mismatch/);
    device.readFlash = async () => new Uint8Array(0x400000);
    await assert.rejects(device.readSnapshot(), /disconnected/);
    assert.deepEqual(writes, [...Array(3).fill(bytes("read 14000000\n")), ...Array(3).fill(bytes("dump-firmware\n"))]);
    await device.close();
});

test("bootloader backup preserves the entire raw main block and saves the old backup first", async () => {
    const previous = new Uint8Array(65536).fill(0x7a);
    const previousCrc = crc32(previous).toString(16).padStart(8, "0");
    const { device, writes } = await session(layout, bytes(`data 65536 ${blockCrc}\r\n`), block,
        bytes(`data 65536 ${previousCrc}\r\n`), previous,
        bytes(`ready\r\nok: wrote 65536 bytes at 0x143f0000, crc ${blockCrc}\r\ncrc ${blockCrc}\r\n`));
    const reads = [bytes("flash-map\n"), bytes("read 14000000\n"), bytes("read 143f0000\n")];
    const steps = [];
    await device.backupBootloader(details => {
        assert.deepEqual(details, { source: "14000000", addr: "143f0000", crc: blockCrc });
        steps.push("confirm");
        return true;
    }, backup => {
        assert.deepEqual(backup, ["backup-0x143f0000", previous]);
        assert.deepEqual(writes, reads);
        steps.push("save");
    });
    assert.deepEqual(steps, ["confirm", "save"]);
    assert.deepEqual(writes, [...reads, bytes(`program 143f0000 ${blockCrc}\n`), block, bytes("crc 143f0000\n")]);
    await device.close();
});

test("bootloader backup stops before writing on an unsafe map, blank or corrupt reads, match or cancellation", async () => {
    const read = data => [bytes(`data 65536 ${crc32(data).toString(16).padStart(8, "0")}\r\n`), data];
    const blank = new Uint8Array(65536).fill(0xff);
    const bad = corrupt(block);
    for (const [chunks, error, confirm = assert.fail] of [
        [[bytes("active 143f0000 boot 14000000 14330000 14340000\r\n")], /layout/],
        [[bytes("active 143e0000 boot 14000000 14330000 143f0000\r\n")], /layout/],
        [[layout, ...read(blank)], /blank/],
        [[layout, ...bad], /CRC mismatch at 0x14000000/],
        [[layout, ...read(block), ...bad], /CRC mismatch at 0x143f0000/],
        [[layout, ...read(block), ...read(block)], null],
        [[layout, ...read(block), ...read(blank)], null, () => false],
    ]) {
        const { device, writes } = await session(...chunks);
        const operation = device.backupBootloader(confirm, assert.fail);
        if (error) await assert.rejects(operation, error);
        else await operation;
        assert.ok(writes.every(data => /^(flash-map|read )/.test(new TextDecoder().decode(data))));
        await device.close();
    }
});

test("all 64 flash offsets and CPU addresses resolve to the same aligned blocks", () => {
    for (let index = 0; index < 64; ++index) {
        const offset = index * 65536;
        const addr = (0x14000000 + offset).toString(16);
        assert.equal(flashAddress("0x" + offset.toString(16)), addr);
        assert.equal(flashAddress(addr.toUpperCase()), addr);
    }
    for (const invalid of ["", "1", "0x400000", "14400000", "80000000", "100000000", "-1", "0\nreset"]) {
        assert.throws(() => flashAddress(invalid), DeviceError);
    }
});

test("flash read verifies CRC before returning a file and preserves the next command", async () => {
    const { device, writes } = await session(bytes(`data 65536 ${blockCrc}\r\n`), block.slice(0, 137),
        new Uint8Array([...block.slice(137), ...bytes("pong\r\n")]),
        ...corrupt(block));
    assert.deepEqual(await device.readBlock("0x3f0000"), [["flash-0x143f0000", block]]);
    assert.deepEqual(writes[0], bytes("read 143f0000\n"));
    assert.equal(await device.command("ping"), "pong");
    await assert.rejects(device.readBlock("0"), /CRC mismatch/);
    await device.close();
});

test("flash writes reject invalid sizes, self, cancelled and already matching blocks before program", async () => {
    const { device, writes } = await session(layout, layout, bytes("crc 00000000\r\n"), layout,
        bytes(`crc ${blockCrc}\r\n`));
    for (const size of [65535, 65537]) {
        await assert.rejects(device.writeBlock("0", new Blob([binary(size)]), assert.fail), /exactly/);
    }
    assert.deepEqual(writes, []);
    const file = new Blob([block]);
    await assert.rejects(device.writeBlock("3e0000", file, assert.fail), /read-only/);
    await device.writeBlock("0", file, ({ boot }) => {
        assert.equal(boot, true);
        return false;
    });
    await device.writeBlock("10000", file, assert.fail);
    assert.deepEqual(writes.map(data => new TextDecoder().decode(data)),
        ["flash-map\n", "flash-map\n", "crc 14000000\n", "flash-map\n", "crc 14010000\n"]);
    await device.close();
});

test("full restore preserves the reported app, writes all other offsets and verifies boot blocks last", async () => {
    const image = new Uint8Array(0x400000);
    const original = new Uint8Array(0x400000);
    const responses = [bytes("active 14360000 boot 14000000 14330000 14340000\r\n")];
    const commands = [bytes("flash-map\n")];
    const boot = ["14340000", "14330000", "14000000"];
    const order = [];
    const checksum = data => crc32(data).toString(16).padStart(8, "0");
    for (let offset = 0; offset < image.length; offset += 65536) {
        const addr = (0x14000000 + offset).toString(16);
        const index = offset / 65536;
        image.fill(index === 63 ? 0xff : index, offset, offset + 65536);
        const old = original.subarray(offset, offset + 65536).fill(index + 64);
        responses.push(bytes(`data 65536 ${checksum(old)}\r\n`), old);
        commands.push(bytes(`read ${addr}\n`));
        if (addr !== "14360000" && !boot.includes(addr)) order.push(addr);
    }
    for (const addr of order.concat(boot)) {
        const offset = parseInt(addr, 16) - 0x14000000;
        const data = image.subarray(offset, offset + 65536);
        const crc = checksum(data);
        if (boot.includes(addr)) responses.push(bytes("ok: unlocked: next command\r\n"));
        responses.push(bytes(`ready\r\nok: wrote 65536 bytes at 0x${addr}, crc ${crc}\r\ncrc ${crc}\r\n`));
    }
    const { device, writes } = await session(...responses);
    const steps = [];
    const result = await device.writeFlash(new Blob([image]), details => {
        assert.deepEqual(details, { active: "14360000", count: 63, boot });
        assert.deepEqual(writes, commands);
        steps.push("confirm");
        return true;
    }, ([name, backup]) => {
        assert.equal(name, "backup-flash");
        assert.deepEqual(backup, original);
        assert.deepEqual(writes, commands);
        steps.push("backup");
    });
    assert.deepEqual(steps, ["confirm", "backup"]);
    assert.match(result, /63 of 64.*14360000/);
    for (const addr of order.concat(boot)) {
        const offset = parseInt(addr, 16) - 0x14000000;
        const data = image.subarray(offset, offset + 65536);
        if (boot.includes(addr)) commands.push(bytes("unlock\n"));
        commands.push(bytes(`program ${addr} ${checksum(data)}\n`), data, bytes(`crc ${addr}\n`));
    }
    assert.deepEqual(writes, commands);
    await device.close();
});

test("full restore rejects invalid files, bad maps and corrupt reads before confirmation", async () => {
    const { device, writes } = await session(
        bytes("active 14400000 boot 14000000 14330000 14340000\r\n"),
        bytes("active 143e0000 boot 14000000 143e0000 14340000\r\n"),
        bytes("active 143e0000 boot 14010000 14330000 14340000\r\n"),
        layout, ...corrupt(block));
    const restore = (size = 0x400000) => device.writeFlash(new Blob([new Uint8Array(size)]), assert.fail, assert.fail);
    for (const size of [0x3fffff, 0x400001]) await assert.rejects(restore(size), /exactly 4 MiB/);
    assert.deepEqual(writes, []);
    for (let index = 0; index < 3; index++) await assert.rejects(restore(), DeviceError);
    await assert.rejects(restore(), /CRC mismatch/);
    assert.deepEqual(writes, [...Array(4).fill(bytes("flash-map\n")), ...Array(3).fill(bytes("read 14000000\n"))]);
    await device.close();
});

test("full restore skips matches and never programs after cancellation or a failed backup", async () => {
    const { device, writes } = await session(layout, layout, layout);
    device.readFlash = async () => new Uint8Array(0x400000);
    const image = new Uint8Array(0x400000);
    image[0x3e0000] = 1;
    const restore = (confirm, save = assert.fail) => device.writeFlash(new Blob([image]), confirm, save);
    assert.match(await restore(assert.fail), /already match/);
    image[0] = 2;
    image[0x3fffff] = 3;
    assert.match(await restore(details => {
        assert.deepEqual(details, { active: "143e0000", count: 2, boot: ["14000000"] });
        return false;
    }), /Cancelled/);
    await assert.rejects(restore(() => true, async () => { throw new Error("Backup failed"); }), /Backup failed/);
    assert.deepEqual(writes, Array(3).fill(bytes("flash-map\n")));
    await device.close();
});

test("full restore stops on failed verification before touching remaining blocks", async () => {
    const image = new Uint8Array(0x400000);
    image.set(block, 0x10000);
    image[0x20000] = 1;
    image[0] = 2;
    const { device, writes } = await session(layout,
        bytes(`ready\r\nok: wrote 65536 bytes at 0x14010000, crc ${blockCrc}\r\ncrc 00000000\r\n`));
    device.readFlash = async () => new Uint8Array(0x400000);
    await assert.rejects(device.writeFlash(new Blob([image]), () => true, () => {}),
        /Stopped at 0x14010000 after 0 of 3 blocks verified.*verification failed/);
    assert.deepEqual(writes, [bytes("flash-map\n"), bytes(`program 14010000 ${blockCrc}\n`), block, bytes("crc 14010000\n")]);
    await device.close();
});

test("a lost or malformed write acknowledgement triggers fresh CRC verification, never a second write", async () => {
    for (const [ack, actual] of [[new Error("lost ACK"), blockCrc], [bytes("ok\r\n"), "00000000"]]) {
        const { device, writes } = await session(layout, bytes("crc 00000000\r\nready\r\n"),
            ack, bytes(`crc ${actual}\r\n`));
        const open = vi.spyOn(device.transport, "open");
        const operation = device.writeBlock("10000", new Blob([block]), () => true);
        if (actual === blockCrc) await operation;
        else await assert.rejects(operation, /verification failed.*confirm before retrying/);
        assert.equal(open.mock.calls.length, 1);
        assert.deepEqual(writes, [bytes("flash-map\n"), bytes("crc 14010000\n"),
            bytes(`program 14010000 ${blockCrc}\n`), block, bytes("crc 14010000\n")]);
        await device.close();
    }
});

test("unavailable verification leaves the write unconfirmed without replay", async () => {
    const { device, writes } = await session(layout, bytes("crc 00000000\r\nready\r\n"),
        new Error("lost ACK"), ...Array(3).fill(new Error("CRC timeout")));
    await assert.rejects(device.writeBlock("10000", new Blob([block]), () => true), /unconfirmed.*Verify CRC/);
    assert.deepEqual(writes.slice(2), [bytes(`program 14010000 ${blockCrc}\n`), block,
        ...Array(3).fill(bytes("crc 14010000\n"))]);
    await device.close();
});

test("only explicit pre-erase CRC rejection permits up to three unprotected uploads", async () => {
    const rejection = bytes("ready\r\nerror: upload CRC mismatch\r\n");
    const success = bytes(`ready\r\nok: wrote 65536 bytes at 0x14010000, crc ${blockCrc}\r\ncrc ${blockCrc}\r\n`);
    for (const last of [success, rejection]) {
        const { device, writes } = await session(layout, bytes("crc 00000000\r\n"), rejection, rejection, last);
        const operation = device.writeBlock("10000", new Blob([block]), () => true);
        if (last === success) await operation;
        else await assert.rejects(operation, /before erase.*Confirm again/);
        const expected = Array(3).fill([bytes(`program 14010000 ${blockCrc}\n`), block]).flat();
        if (last === success) expected.push(bytes("crc 14010000\n"));
        assert.deepEqual(writes.slice(2), expected);
        await device.close();
    }
});

test("rejected boot uploads never repeat unlock or program", async () => {
    const { device, writes } = await session(layout,
        bytes("crc 00000000\r\nok: unlocked: next command\r\nready\r\nerror: upload CRC mismatch\r\n"));
    await assert.rejects(device.writeBlock("0", new Blob([block]), () => true), /Confirm again/);
    assert.deepEqual(writes.slice(2), [bytes("unlock\n"), bytes(`program 14000000 ${blockCrc}\n`), block]);
    await device.close();
});

test("read-only queries recover but state-changing commands never replay on timeout", async () => {
    for (const command of ["unlock", "boot 0x143e0000", "reset", "boot-firmware"]) {
        const { device, writes } = await session(new Error("timeout"), layout, new Error("timeout"));
        assert.equal((await device.flashMap()).active, "143e0000");
        await assert.rejects(device.command(command), /timeout/);
        assert.deepEqual(writes, [bytes("flash-map\n"), bytes("flash-map\n"), bytes(command + "\n")]);
        await device.close();
    }
});

test("flash uploads require ready and matching read-back CRC", async () => {
    const ack = `ok: wrote 65536 bytes at 0x14010000, crc ${blockCrc}\r\n`;
    for (const [response, reason, sent] of [
        ["error: locked\r\n", /locked/, false],
        ["ready 65536\r\n", /Expected ready/, false],
        ["ready\r\nerror: flash verify failed\r\n", /flash verify failed/, true],
        ["ready\r\n" + ack + "crc 00000000\r\n", /verification failed/, true],
    ]) {
        const { device, writes } = await session(layout, bytes("crc 00000000\r\n" + response));
        await assert.rejects(device.writeBlock("10000", new Blob([block]), ({ boot }) => !boot), reason);
        assert.deepEqual(writes[2], bytes(`program 14010000 ${blockCrc}\n`));
        if (sent) assert.deepEqual(writes[3], block);
        else assert.equal(writes.length, 3);
        await device.close();
    }
});

async function checkImageWrite(target, addr, input, expected, trailer, encodeCommand, encoded) {
    const boot = addr === "14000000";
    const crc = crc32(expected).toString(16).padStart(8, "0");
    const encoding = encodeCommand ? [bytes(`ready ${input.length}\r\n`), header(encoded), encoded] : [];
    const { device, writes } = await session(...encoding, layout,
        bytes(`crc ${blockCrc}\r\ndata 65536 ${blockCrc}\r\n`), block,
        ...(boot ? [bytes("ok: unlocked: the next command may program a boot block\r\n")] : []),
        bytes(`ready\r\nok: wrote 65536 bytes at 0x${addr}, crc ${crc}\r\ncrc ${crc}\r\n`));
    const commands = encodeCommand ? [bytes(`${encodeCommand} ${checksum(input)}\n`), input] : [];
    commands.push(bytes("flash-map\n"), bytes(`crc ${addr}\n`));
    const steps = [];
    await device.writeImage(target, new Blob([input]), encodeCommand ? "plaintext" : "encoded", details => {
        assert.equal(details.addr, addr);
        assert.equal(details.boot, boot);
        assert.equal(details.crc, crc);
        assert.equal(details.trailer, trailer);
        assert.deepEqual(writes, commands);
        steps.push("confirm");
        return true;
    }, backup => {
        assert.deepEqual(backup, [`backup-0x${addr}`, block]);
        commands.push(bytes(`read ${addr}\n`));
        assert.deepEqual(writes, commands);
        steps.push("backup");
    });
    assert.deepEqual(steps, ["confirm", "backup"]);
    if (boot) commands.push(bytes("unlock\n"));
    assert.deepEqual(writes, [...commands, bytes(`program ${addr} ${crc}\n`), expected, bytes(`crc ${addr}\n`)]);
    await device.close();
}

test("image writes build reference trailers and preserve supplied full blocks", async () => {
    const firmwareMetadata = "7e0e685d030a0119" + Buffer.from("K_43S30_STARTER_KIT-CM-ALT-MIXED").toString("hex") + "7905";
    const bootMetadata = "fe061f5f030a0119" + Buffer.from("32K_43S30_Bootloader_3.0.2.1-im").toString("hex") + "007905";
    for (const [target, addr, magic, length, offset, metadata] of [
        ["firmware", "14030000", "CODE", 65024, 0xffc0, firmwareMetadata],
        ["firmware-2", "14050000", "CODE", 512, 0x3fc0, firmwareMetadata],
        ["firmware-3", "14070000", "CODE", 16384, 0x7fc0, firmwareMetadata],
        ["bootloader", "143f0000", "BOOT", 16384, 0x7fc0, bootMetadata],
        ["main-bootloader", "14000000", "BOOT", 512, 0x3fc0, bootMetadata],
    ]) {
        const encoded = binary(length + 16);
        const expected = new Uint8Array(65536).fill(0xff);
        expected.set(encoded);
        expected.set(bytes(magic), offset);
        new DataView(expected.buffer).setUint32(offset + 4, encoded.length, true);
        expected.set(Buffer.from(metadata, "hex"), offset + 8);
        const encoder = magic === "BOOT" ? "bootloader" : "firmware";
        await checkImageWrite(target, addr, binary(length), expected, magic, `encode-${encoder} ${length}`, encoded);
        await checkImageWrite(target, addr, encoded, expected, magic);
        expected[offset + 8] ^= 1;
        await checkImageWrite(target, addr, expected, expected, null);
    }
});

test("settings writes encode decoded pages or accept matching padded blocks", async () => {
    for (const [variant, size] of [["1", 128], ["2", 64]]) {
        const encoded = binary(size);
        const expected = new Uint8Array(65536).fill(0xff);
        expected.set(encoded);
        await checkImageWrite(variant, "141c0000", encoded.slice().reverse(), expected, null,
            `encode-settings ${variant}`, encoded);
        await checkImageWrite(variant, "141c0000", expected, expected, null);
    }
});

test("image writes reject mismatched trailers, variants and invalid files before device I/O", async () => {
    const { device, writes } = await session();
    const firmware = block.slice();
    firmware.set(bytes("CODE"), 0x3fc0);
    new DataView(firmware.buffer).setUint32(0x3fc4, 528, true);
    const variant1 = new Uint8Array(65536).fill(0xff);
    variant1.set(binary(128));
    const variant2 = variant1.slice();
    variant2.fill(0xff, 64);
    for (const [target, input] of [["update", binary(528)], ["bootloader", firmware], ["main-bootloader", firmware],
        ["firmware", binary(529)], ["firmware", new Uint8Array(528).fill(0xff)],
        ["1", variant2], ["2", variant1], ["2", block], ["1", binary(128)]]) {
        await assert.rejects(device.writeImage(target, new Blob([input]), "encoded", assert.fail, assert.fail), DeviceError);
    }
    new DataView(firmware.buffer).setUint32(0x3fc4, 16400, true);
    await assert.rejects(device.writeImage("firmware", new Blob([firmware]), "encoded", assert.fail, assert.fail), /trailer/);
    assert.deepEqual(writes, []);
    await device.close();
});

test("main bootloader never unlocks on a wrong map, cancellation or a failed backup", async () => {
    const different = bytes(`crc ${blockCrc}\r\n`);
    const { device, writes } = await session(
        bytes("active 143e0000 boot 14010000 14330000 14340000\r\n"), different,
        layout, different, layout, different, ...corrupt(block));
    const write = confirm => device.writeImage("main-bootloader", new Blob([binary(528)]), "encoded", confirm, assert.fail);
    await assert.rejects(write(assert.fail), /boot chain/);
    await write(() => false);
    await assert.rejects(write(() => true), /CRC mismatch/);
    assert.deepEqual(writes.map(data => new TextDecoder().decode(data)),
        [...Array(3).fill(["flash-map\n", "crc 14000000\n"]).flat(), ...Array(3).fill("read 14000000\n")]);
    await device.close();
});

test("image writes stop on protected destinations, matching CRCs, cancellation and backup failures", async () => {
    const settings = new Uint8Array(65536).fill(0xff);
    settings.set(binary(64));
    const crc = crc32(settings).toString(16).padStart(8, "0");
    const different = bytes(`crc ${blockCrc}\r\n`);
    const { device, writes } = await session(
        bytes("active 141c0000 boot 14000000 14330000 14340000\r\n"),
        bytes("active 143e0000 boot 14000000 141c0000 14340000\r\n"), different,
        layout, bytes(`crc ${crc}\r\n`), layout, different,
        layout, different, ...corrupt(block),
        layout, different, bytes(`data 65536 ${blockCrc}\r\n`), block);
    const write = (confirm = assert.fail, save = assert.fail) =>
        device.writeImage("2", new Blob([settings]), "encoded", confirm, save);
    await assert.rejects(write(), /read-only/);
    await assert.rejects(write(), /boot chain/);
    await write();
    await write(() => false);
    await assert.rejects(write(() => true), /CRC mismatch/);
    await assert.rejects(write(() => true, async () => { throw new Error("Save failed"); }), /Save failed/);
    const commands = writes.map(data => new TextDecoder().decode(data));
    assert.equal(commands.filter(command => command === "read 141c0000\n").length, 4);
    assert.ok(commands.every(command => /^(flash-map|crc 141c0000|read 141c0000)\n$/.test(command)));
    await device.close();
});

test("picker filters only bulk devices, or only the requested bootloader", () => {
    for (const products of [undefined, [0x4101]]) {
        const ids = products ?? [0x4111, 0x4101];
        assert.deepEqual(usbFilters(products), ids.map(productId => ({ vendorId: 0xcafe, productId })));
    }
});

test("failed block backups prevent unlock and programming", async () => {
    const { device, writes } = await session(layout, bytes(`crc ${blockCrc}\r\n`), header(block), block);
    const replacement = new Blob([new Uint8Array(block.length)]);
    const result = device.writeBlock("0", replacement, () => true, async backup => {
        assert.deepEqual(backup, ["backup-0x14000000", block]);
        throw new Error("Cannot save backup");
    });
    await assert.rejects(result, /Cannot save backup/);
    assert.deepEqual(writes, [bytes("flash-map\n"), bytes("crc 14000000\n"), bytes("read 14000000\n")]);
    await device.close();
});

test("ZIP entries include unmodified bytes, CRC32 and matching directory metadata", async () => {
    const name = "flash.bin";
    const data = binary(512);
    const zip = createZip([[name, data]], new Date(2026, 11, 17, 1, 2, 4));
    const raw = await zip.arrayBuffer();
    const view = new DataView(raw);
    const start = 30 + name.length;
    const directory = start + data.length;
    assert.equal(view.getUint32(0, true), 0x04034b50);
    assert.equal(view.getUint32(14, true), crc32(data));
    assert.deepEqual(new Uint8Array(raw, start, data.length), data);
    assert.equal(view.getUint32(directory, true), 0x02014b50);
    assert.equal(view.getUint32(directory + 16, true), crc32(data));
    assert.equal(view.getUint32(raw.byteLength - 6, true), directory);
});

test("bootloader verifies the version and starts only the configured app slot", async () => {
    const port = usbPort();
    port.packets = [bytes("bootloader-"), bytes("app 0.4, running at 0x14340000\r\n"),
        bytes("ok: starting 0x143e0000\r\n")];
    const device = new Bootloader(new WebUSBTransport(port), () => {}, () => {});
    assert.equal(await device.open(), "bootloader-app 0.4, running at 0x14340000");
    await device.startApp();
    await device.close();
    assert.deepEqual(port.writes, [bytes("version\n"), bytes("boot 0x143e0000\n")]);
    assert.equal(port.opened, false);
});

test("bootloader and app handshakes reject each other's version", async () => {
    for (const Session of [Bootloader, App11]) {
        const port = usbPort();
        if (Session === App11) port.packets = [bytes("bootloader-app 0.4\r\n")];
        const device = new Session(new WebUSBTransport(port), () => {}, () => {});
        await assert.rejects(device.open(), /version reply/);
        await device.close();
        assert.deepEqual(port.writes, [bytes("version\n")]);
    }
});

test("bootloader reports missing images and rejects unexpected start acknowledgements", async () => {
    const port = usbPort();
    port.packets = [bytes("bootloader-app 0.4\r\n"), bytes("error: no bootable image at 0x143e0000\r\n"),
        bytes("ok: starting 0x14350000\r\n")];
    const device = new Bootloader(new WebUSBTransport(port), () => {}, () => {});
    await device.open();
    await assert.rejects(device.startApp(), /no bootable image/);
    await assert.rejects(device.startApp(), /not confirmed/);
    await device.close();
});

test("WebUSB handles full/high speed packets, empty packets and offset views", async () => {
    for (const size of [64, 512]) {
        const port = usbPort(size);
        const device = new App11(new WebUSBTransport(port), () => {}, () => {});
        const data = binary(512);
        port.packets.push(bytes("data 5"), bytes(""), bytes(`12 ${checksum(data)}\r\n`));
        for (let offset = 0; offset < data.length; offset += size) {
            port.packets.push(data.subarray(offset, offset + size));
        }
        port.packets.push(bytes("pong\r\n"));
        await device.open();
        assert.deepEqual(await device.dump("firmware"), [["firmware", data]]);
        assert.equal(await device.command("ping"), "pong");
        assert.deepEqual(port.writes, [bytes("version\n"), bytes("dump-firmware\n"), bytes("ping\n")]);
        await device.close();
        assert.deepEqual(port.claims, [0]);
        assert.equal(port.opened, false);
    }
});

test("WebUSB splits large writes and rejects incomplete or stalled transfers", async () => {
    const port = usbPort();
    const transport = new WebUSBTransport(port);
    await port.selectConfiguration(1);
    port.selectConfiguration = () => assert.fail("Already configured");
    await transport.open();
    const input = binary(65024);
    await transport.write(input);
    assert.deepEqual(port.writes.map(chunk => chunk.length), [16384, 16384, 16384, 15872]);
    assert.deepEqual(Buffer.concat(port.writes), Buffer.from(input));
    port.transferOut = async () => ({ status: "ok", bytesWritten: 1 });
    await assert.rejects(transport.write(input), /USB write failed/);
    port.transferIn = async () => ({ status: "stall", data: null });
    await assert.rejects(transport.read(), /USB read failed: stall/);
    await transport.close();
});

test("a late USB completion cannot submit more chunks into a new session", async () => {
    const port = usbPort();
    const transport = new WebUSBTransport(port);
    await transport.open();
    let complete;
    port.transferOut = async (endpoint, data) => {
        port.writes.push(data);
        return new Promise(resolve => { complete = () => resolve({ status: "ok", bytesWritten: data.length }); });
    };
    const pending = transport.write(block);
    await transport.close();
    await transport.open();
    complete();
    await assert.rejects(pending, /cancelled/);
    assert.equal(port.writes.length, 1);
    await transport.close();
});

test("WebUSB drains a stale IN packet and ZLP before starting a fresh session", async () => {
    const port = usbPort();
    port.stale = [new Uint8Array(512).fill(255), bytes("")];
    const device = new App11(new WebUSBTransport(port), () => {}, () => {});
    assert.equal(await device.open(), "app 0.5");
    await device.close();
});

test("WebUSB rejects incorrect interfaces, busy claims and failed session synchronization", async () => {
    for (const [configure, expected] of [
        [port => { port.configuration.interfaces[0].alternate.interfaceClass = 2; }, /vendor interface/],
        [port => { port.claimInterface = async () => { throw new Error("Interface busy"); }; }, /Interface busy/],
        [port => { port.controlTransferOut = async () => ({ status: "stall" }); }, /start USB session/],
        [port => { port.stale = Array(3).fill(bytes("old session")); }, /synchronization failed/],
    ]) {
        const port = usbPort();
        const device = new App11(new WebUSBTransport(port), () => {}, () => {});
        await port.selectConfiguration(1);
        configure(port);
        await assert.rejects(device.open(), expected);
        await device.close();
        assert.equal(port.opened, false);
        assert.deepEqual(port.writes, []);
    }
});

test("letter rows sit on a true time scale: the shutter group before 0, the steady part from 0, white space takes no time", () => {
    const row = { shutter: "xS", steady: "tT PP\nPP", label: "made up" };
    const marks = shared.letterMarks(row, 50);
    assert.deepEqual(marks.map(mark => [mark.letter, Number(mark.time.toFixed(3)), mark.part, mark.pass]), [
        ["x", -0.1, "shutter", -1], ["S", -0.05, "shutter", -1],
        ["t", 0, "steady", 0], ["T", 0.05, "steady", 0], ["P", 0.1, "steady", 1], ["P", 0.15, "steady", 1],
        ["P", 0.2, "steady", 2], ["P", 0.25, "steady", 2],
    ]);
    // The row's own capture period, then its own times (a pause while the shutter moves), win.
    assert.equal(shared.letterMarks({ ...row, captureMs: 100 }, 50)[2].time, 0);
    assert.equal(shared.letterMarks({ ...row, captureMs: 100 }, 50)[3].time, 0.1);
    const times = [-0.5, -0.2, 0, 0.05, 0.1, 0.15, 0.2, 0.25];
    assert.deepEqual(shared.letterMarks({ ...row, times }, 50).map(mark => mark.time), times);
    assert.equal(shared.lettersCounts(row), "shutter: 1 S from 1, 1 x; 4 P from 4, 1 T from 2");
    assert.equal(shared.lettersCounts({ ...row, counts: { steady: "given" } }), "steady: given");
});

test("a temperature-frame interval shows the choice's nominal value within 10 %, else one decimal", () => {
    for (const [seconds, nominal, text] of [[0.47, 0.5, "0.5"], [0.5, 0.5, "0.5"], [0.51, 0.5, "0.5"], [0.96, 1, "1"], [0.99, 1, "1"],
        [1, 1, "1"], [1.01, 1, "1"], [0.59, 0.5, "0.6"], [0.63, 0.5, "0.6"], [1.22, 1, "1.2"], [1.26, 1, "1.3"], [0.57, undefined, "0.6"]]) {
        assert.equal(shared.intervalText(seconds, nominal), text, `${seconds} ~${nominal}`);
    }
    const descriptions = Object.fromEntries(Object.values(firmwareTable).flatMap(firmware =>
        firmware.variants.map(variant => [`${firmware.version} ${variant.key}`, shared.descriptionText(firmware, variant)])));
    for (const [key, every] of [["3.10.1.25 rate=18,temp-every=0.5s", "0.5"], ["3.10.1.25 rate=14,temp-every=1s", "1"],
        ["14.12.1.24 rate=25,temp-from=2,temp-every=0.5s", "0.6"], ["14.12.1.24 rate=32,temp-from=2,temp-every=0.5s", "0.5"],
        ["14.12.1.24 rate=25,temp-from=1,temp-every=0.5s", "0.6"], ["14.12.1.24 rate=25,temp-from=2,temp-every=1s", "1.3"],
        ["14.12.1.24 rate=32,temp-from=1,temp-every=1s", "1"]]) {
        assert.ok(descriptions[key].includes(`A temperature frame every ${every} s,`), `${key}: ${descriptions[key]}`);
    }
});
