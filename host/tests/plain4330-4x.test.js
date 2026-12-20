import { test } from "vitest";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { buildPlainFrom4x, buildStamp, inspect4xRead, Refusal } from "../shared/plain4330-4x.ts";

// Synthetic data only: a made-up 1,024-byte "firmware", its patch and a made-up 4 MiB "4.x read" go through the
// same code as the real table; these tests never feed Seek bytes.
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
    const stock = Uint8Array.from({ length: 1024 }, (_, index) => (index * 5 + 1) & 0x7f);
    stock.set([9, 9, 9, 9], 0x20c);
    stock.set(bytes("Feb 26 2020\0\0\0\0\x0012:08:45\0"), 0x300);
    const fps = [{ offset: "0x10", before: hex(stock.subarray(0x10, 0x12)), after: "aabb", comment: "fps edit" }];
    const plain = [{ offset: "0x100", before: hex(stock.subarray(0x100, 0x104)), after: "00bf00bf", comment: "no decrypt" }];
    const patched = edit(stock, fps);
    const patches = { "7": { length: 1024, stockSha256: sha(stock), patchedSha256: sha(patched), edits: fps } };
    const table = {
        "9.9.9.9": {
            length: 1024, stockSha256: sha(stock), settings: "2", edits: plain,
            variants: { "7": sha(edit(patched, plain)), stock: sha(edit(stock, plain)) },
        },
    };
    const targets = { "9.9.9.9": { buildName: "SYNTHETIC-9HZ", buildNameSource: "test", product: 1401, settingsLength: 0x40 } };
    const flash = Uint8Array.from({ length: MiB4 }, (_, index) => (index * 7 + 1) & 0xff);
    const view = new DataView(flash.buffer);
    flash.set(bytes("BOOT"), 0x3fc0); view.setUint16(0x3ff0, 1401, true);
    flash.set(bytes("CODE"), 0x3bfc0); view.setUint32(0x3bfc4, 0xaf08, true);
    flash.set([4, 18, 2, 0], 0x3bfcc); view.setUint16(0x3bff0, 1401, true);
    const config = 0x20000;
    view.setUint32(config, 0xf7310000, true);
    flash.set([1, 0, 2, 0, 3, 0, 4, 0, 5, 0, 6, 0], config + 4);
    flash.set(bytes("SYNTH0000001"), config + 0x10);
    view.setUint16(config + 0x1c, 0, true);
    flash.set([0x21, 0x04, 0x21, 0x04, 0x24], config + 0x1e);
    view.setUint16(config + 0x40, 342, true); view.setUint16(config + 0x42, 260, true); view.setUint16(config + 0x4e, 1401, true);
    view.setUint32(config + 0x60, 5, true); view.setUint32(config + 0x444, 0xefd247e5, true);
    const page = Uint8Array.from({ length: 64 }, (_, index) => index + 1);
    flash.fill(0xff, 0x1c0000, 0x1d0000); flash.set(page, 0x1c0000);
    flash.fill(0xff, 0x80000, 0x90000); flash.set(page, 0x80000);
    view.setUint32(0x1d0000, 0, true); view.setUint32(0x1d0080, 0x1a452121, true);
    return { stock, patched, table, patches, targets, flash, page };
}

const build = (f, flash = f.flash, firmware = f.stock) => buildPlainFrom4x(flash, firmware, "synthetic", f.table, f.patches, f.targets);

test("a 4.x read gives one image per variant: the read with the loader, the plaintext slot and its own page", async () => {
    const f = fixture();
    const result = await build(f);
    assert.deepEqual(result.files.map(([name]) => name), ["9.9.9.9-stock.bin", "9.9.9.9-patch-7.bin", "README.txt"]);
    for (const [index, name] of ["stock", "7"].entries()) {
        const image = result.files[index][1];
        assert.equal(image.length, MiB4);
        assert.equal(sha(image.subarray(0x30010, 0x30010 + 1024)), f.table["9.9.9.9"].variants[name]);
        assert.deepEqual(image.subarray(0x1c0000, 0x1c0040), f.page);
        assert.deepEqual(image.subarray(0x80000), f.flash.subarray(0x80000));
        assert.deepEqual(image.subarray(0x10000, 0x30000), f.flash.subarray(0x10000, 0x30000));
        assert.deepEqual(image.subarray(0x3fc0, 0x4000), f.flash.subarray(0x3fc0, 0x4000));
        const trailer = image.subarray(0x30000 + 0x4000 - 64, 0x30000 + 0x4000);
        assert.equal(hex(trailer.subarray(0, 16)), hex(bytes("CODE")) + "10040000" + "4dd0565e" + "09090909");
        assert.equal(new TextDecoder().decode(trailer.subarray(16, 48)).replace(/\0+$/, ""), "SYNTHETIC-9HZ");
        assert.equal(hex(trailer.subarray(48, 52)), "7905ffff");
    }
    const readme = new TextDecoder().decode(result.files[2][1]);
    assert.match(readme, /serial SYNTH0000001/);
    assert.match(readme, /settings page \(page 4, 64 B/);
    assert.match(readme, /time 2020-02-26T20:08:45Z/);
});

test("the same inputs give byte-identical files", async () => {
    const f = fixture();
    const [a, b] = [await build(f), await build(f)];
    for (const index of [0, 1, 2]) assert.equal(sha(a.files[index][1]), sha(b.files[index][1]));
});

test("a patched firmware is reverted first", async () => {
    const f = fixture();
    const result = await build(f, f.flash, f.patched);
    assert.equal(sha(result.files[0][1].subarray(0x30010, 0x30410)), f.table["9.9.9.9"].variants.stock);
});

test("a read it cannot use is refused with the reason", async () => {
    const cases = [
        ["an erased settings page", flash => flash.fill(0xff, 0x1c0000, 0x1c0040), /settings page at 0x141C0000 is erased/],
        ["data after the settings page", flash => { flash[0x1c0100] = 0; }, /holds data past its 64 bytes/],
        ["a 3.x firmware 1", flash => { flash[0x3bfcc] = 3; }, /not a 4\.x build/],
        ["no config magic", flash => { flash[0x20002] = 0; }, /no config block/],
        ["a Compact (32K) config block", flash => new DataView(flash.buffer).setUint16(0x20040, 208, true), /not a Compact PRO/],
        ["shutter bytes out of range", flash => { flash[0x2001e] = 0x07; }, /shutter bytes do not parse/],
        ["an erased gain table", flash => flash.fill(0xff, 0x1b0000, 0x1c0000), /gain table .* not programmed/],
        ["no tlut magic", flash => { flash[0x1d0080] = 0; }, /no calibration header/],
        ["no bootloader footer", flash => { flash[0x3fc0] = 0; }, /no 4\.x bootloader footer/],
    ];
    for (const [what, spoil, reason] of cases) {
        const f = fixture();
        spoil(f.flash);
        await assert.rejects(build(f), error => error instanceof Refusal && reason.test(error.message), what);
    }
    const f = fixture();
    await assert.rejects(build(f, f.flash.subarray(0, 0x200000)), /not 4194304/);
    const other = Uint8Array.from(f.stock); other[0] ^= 1;
    await assert.rejects(build(f, f.flash, other), /not a known plain-LPC4330 version/);
    await assert.rejects(inspect4xRead(f.flash, "1.2.3.4", f.targets), /no 4\.x-read recipe/);
});

test("the build stamp is read as US Pacific time, daylight time included", () => {
    const at = text => buildStamp(bytes(`xx${text}\0`)).utc.toISOString();
    assert.equal(at("Feb 26 2020\0\0\0\0\x0012:08:45"), "2020-02-26T20:08:45.000Z");
    assert.equal(at("Aug 29 2019\0\0\0\0\x0010:42:14"), "2019-08-29T17:42:14.000Z");
    assert.equal(buildStamp(bytes("no stamp here")), null);
});
