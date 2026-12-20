import { test } from "vitest";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { createZip } from "../shared/zip.ts";
import { buildRetargetImages, buildStamp, pacificToUnix, RetargetRefusal, retargetRules } from "../shared/plain4330-retarget.ts";
import { unzip } from "../cli/plain4330-retarget.ts";

// Synthetic data only: two made-up "firmware" versions (8.8.8.8 ran on the camera, 9.9.9.9 is the target), a made-up
// flash and settings, and a rule shaped like the real one. No Seek bytes, calibration or serial numbers.
const sha = data => createHash("sha256").update(data).digest("hex");
const hex = data => Buffer.from(data).toString("hex");
const bytes = text => new TextEncoder().encode(text);
const MiB4 = 0x400000;
const u16 = (data, offset) => data[offset] | (data[offset + 1] << 8);
const put16 = (data, offset, value) => data.set([value & 0xff, value >> 8], offset);

function firmware(version, date, time, seed) {
    const data = Uint8Array.from({ length: 1024 }, (_, index) => (index * seed + 5) & 0xff);
    data.set([0xd4, 0xc3, 0xb2, 0xa1], 0x200);
    data.set(version.split(".").map(Number), 0x20c);
    data.set(bytes(`${date}\0\0\0\0${time}\0`), 0x300);
    return data;
}

function edit(data, edits) {
    const out = Uint8Array.from(data);
    for (const { offset, after } of edits) out.set(Buffer.from(after, "hex"), Number(offset));
    return out;
}

function fixture() {
    const source = firmware("8.8.8.8", "Aug 29 2019", "10:42:14", 7);
    const target = firmware("9.9.9.9", "Feb 26 2020", "12:08:45", 11);
    const fps = [{ offset: "0x10", before: hex(target.subarray(0x10, 0x12)), after: "aabb", comment: "fps edit" }];
    const plain = [{ offset: "0x100", before: hex(target.subarray(0x100, 0x104)), after: "00bf00bf", comment: "no decrypt" }];
    const patched = edit(target, fps);
    const patches = { "7": { length: 1024, stockSha256: sha(target), patchedSha256: sha(patched), edits: fps } };
    const table = {
        "8.8.8.8": { length: 1024, stockSha256: sha(source), settings: "1", edits: [], variants: { stock: sha(source) } },
        "9.9.9.9": {
            length: 1024, stockSha256: sha(target), settings: "2", edits: plain,
            variants: { stock: sha(edit(target, plain)), "7": sha(edit(patched, plain)) },
        },
    };
    const rules = { "8.8.8.8>9.9.9.9": retargetRules["3.10.1.25>3.9.2.0"] };

    const flash = new Uint8Array(MiB4).fill(0xff);
    flash.set(bytes("BOOT"), 0x3fc0);
    const config = 0x20000;
    put16(flash, config + 2, 0xf731);
    flash.set(bytes("TESTSERIAL01"), config + 0x10);
    put16(flash, config + 0x1c, 0);
    flash.set([0x21, 0x04, 0x21, 0x04, 0x24], config + 0x1e);
    put16(flash, config + 0x3c, 0);
    put16(flash, config + 0x4e, 1401);
    for (let block = 0x180000; block < 0x2c0000; block += 0x10000) {
        if (block !== 0x1c0000) flash.fill(0x5a, block, block + 0xac00);
    }
    flash.fill(0x77, 0x1c0000, 0x1c0080);                    // "ciphertext" of two pages
    // The camera's own firmware 1 trailer: CODE, 16 + 1024, time = its build stamp as Pacific time + 8 s, 8.8.8.8.
    const trailer = 0x30000 + 0x4000 - 64;
    const meta = new DataView(flash.buffer, trailer);
    flash.set(bytes("CODE"), trailer);
    meta.setUint32(4, 16 + 1024, true);
    meta.setUint32(8, pacificToUnix([2019, 7, 29, 10, 42, 14]) + 8, true);
    flash.set([8, 8, 8, 8], trailer + 12);
    flash.set(bytes("SYNTHETIC-BUILD".padEnd(32, "\0")), trailer + 16);
    meta.setUint16(48, 1401, true);
    meta.setUint16(50, 0xffff, true);

    const page = new Uint8Array(64);
    put16(page, 0, 0x37da);
    put16(page, 2, 0x0587);
    put16(page, 0x18, 4);
    page.fill(0x33, 0x0c, 0x14);
    const decoded = new Uint8Array(128);
    decoded.set(page);
    decoded.set(page, 64);
    decoded[64 + 0x0c] = 0x99;
    flash.set(page, 0x80000);
    const files = new Map([["flash.bin", flash], ["firmware.bin", source], ["settings-1-decoded.bin", decoded]]);
    return { files, source, target, patches, table, rules, page };
}

const build = (fx, files = fx.files, target = fx.target, rules = fx.rules) =>
    buildRetargetImages({ files, firmware: target }, rules, fx.table, fx.patches);

async function refusal(promise, pattern) {
    await assert.rejects(promise, error => error instanceof RetargetRefusal && pattern.test(error.message));
}

test("retarget builds every variant of the target on the read's data, the same bytes every run", async () => {
    const fx = fixture();
    const first = await build(fx);
    const again = await build(fx);
    assert.deepEqual(first.files.map(([name]) => name), ["9.9.9.9-stock.bin", "9.9.9.9-patch-7.bin", "README.txt"]);
    assert.deepEqual(first.files.map(([, data]) => sha(data)), again.files.map(([, data]) => sha(data)));
    const flash = fx.files.get("flash.bin");
    for (const [name, image] of first.files.slice(0, 2)) {
        assert.equal(image.length, MiB4);
        assert.equal(new TextDecoder().decode(image.subarray(0x30004, 0x30008)), "PLN1");
        const trailer = image.subarray(0x30000 + 0x4000 - 64);
        assert.equal(new TextDecoder().decode(trailer.subarray(0, 4)), "CODE");
        assert.deepEqual([...trailer.subarray(12, 16)], [9, 9, 9, 9]);
        assert.equal(new DataView(trailer.buffer, trailer.byteOffset).getUint32(8, true), pacificToUnix([2020, 1, 26, 12, 8, 45]));
        assert.equal(hex(trailer.subarray(16, 48)), hex(flash.subarray(0x33fc0 + 16, 0x33fc0 + 48)), "the read's build name");
        assert.equal(hex(image.subarray(0x1c0000, 0x1c0040)), hex(fx.page), `${name}: page 0 as the one page`);
        assert.ok(image.subarray(0x1c0040, 0x1d0000).every(byte => byte === 0xff));
        assert.equal(hex(image.subarray(0x20000, 0x30000)), hex(flash.subarray(0x20000, 0x30000)), "config kept");
        assert.equal(hex(image.subarray(0x180000, 0x1c0000)), hex(flash.subarray(0x180000, 0x1c0000)), "calibration kept");
    }
    const readme = new TextDecoder().decode(first.files[2][1]);
    assert.match(readme, /page 1 NOT CARRIED \(differs from page 0 at \+0xC\.\.\+0xC\)/);
    assert.match(readme, /build name: SUBSTITUTED/);
    assert.match(readme, /9\.9\.9\.9-patch-7\.bin: bl-jmp patch 7/);
    assert.doesNotMatch(readme, /undefined|NaN/);
});

test("retarget refuses what it cannot convert, with the reason", async () => {
    const fx = fixture();
    await refusal(build(fx, fx.files, fx.target, {}), /no conversion from 8\.8\.8\.8 to 9\.9\.9\.9/);
    await refusal(build(fx, fx.files, fx.source), /no conversion from 8\.8\.8\.8 to 8\.8\.8\.8/);
    await refusal(build(fx, fx.files, Uint8Array.from(fx.target).fill(1, 0, 4)), /not a version in plain4330-map\.json/);

    const changed = (name, change) => {
        const files = new Map(fx.files);
        const data = Uint8Array.from(files.get(name));
        change(data);
        files.set(name, data);
        return files;
    };
    await refusal(build(fx, changed("flash.bin", flash => flash.set([0x2d], 0x2001e))), /shutter could run backwards/);
    await refusal(build(fx, changed("flash.bin", flash => put16(flash, 0x2001c, 2))), /shutter cells/);
    await refusal(build(fx, changed("flash.bin", flash => put16(flash, 0x2004e, 1402))), /model code 1402 is not 1401/);
    await refusal(build(fx, changed("flash.bin", flash => flash.fill(0xff, 0x190000, 0x1a0000))), /gain table .* is erased/);
    await refusal(build(fx, changed("flash.bin", flash => flash.fill(0xff, 0x1c0040, 0x1c0080))), /not 2 written pages/);
    await refusal(build(fx, changed("flash.bin", flash => flash.set([9], 0x33fc0 + 12))), /does not hold the read's firmware\.bin/);
    await refusal(build(fx, changed("settings-1-decoded.bin", page => put16(page, 0, 0x1234))), /command page signature/);
    await refusal(build(fx, changed("settings-1-decoded.bin", page => put16(page, 2, 0x0187))), /main class/);

    const partial = new Map(fx.files);
    partial.set("errors.txt", bytes("settings did not decode"));
    await refusal(build(fx, partial), /partial/);
    const other = new Map(fx.files);
    other.delete("settings-1-decoded.bin");
    other.set("settings-2-decoded.bin", new Uint8Array(64));
    await refusal(build(fx, other), /keeps settings variant 1/);
});

test("the build stamp, Pacific time and the CLI's ZIP reader", async () => {
    assert.deepEqual(buildStamp(firmware("1.2.3.4", "Feb 26 2020", "12:08:45", 3)), [2020, 1, 26, 12, 8, 45]);
    assert.equal(buildStamp(new Uint8Array(64)), null);
    assert.equal(new Date(pacificToUnix([2019, 7, 29, 10, 42, 14]) * 1000).toISOString(), "2019-08-29T17:42:14.000Z");
    assert.equal(new Date(pacificToUnix([2020, 1, 26, 12, 8, 45]) * 1000).toISOString(), "2020-02-26T20:08:45.000Z");
    const files = [["a/b.bin", Uint8Array.from([1, 2, 3])], ["flash.bin", new Uint8Array(70000).fill(7)]];
    const zip = new Uint8Array(await createZip(files, new Date(2020, 0, 1)).arrayBuffer());
    const read = unzip(zip);
    assert.deepEqual([...read.keys()], ["a/b.bin", "flash.bin"]);
    assert.equal(hex(read.get("flash.bin")), hex(files[1][1]));
    const broken = Uint8Array.from(zip);
    broken[31 + "a/b.bin".length] ^= 1;
    assert.throws(() => unzip(broken), /CRC-32/);
});
