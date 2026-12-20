/* ==================================================================== *
 * Plain-LPC4330 images of an AES 3.x firmware, built on a 4.x Compact PRO's flash read.
 *
 * `plain4330.ts` builds its images from a bl-jmp Read of the AES camera itself: the read's flash.bin, its
 * settings as the camera's own AES engine decoded them, and its own firmware 1 trailer. Firmware 3.9.2.0 (the
 * Compact PRO 4.9.2.0 application with the AES layer of 3.10.1.25) has no such camera to read. This module
 * builds the same images on the read of a plain-LPC4330 Compact PRO running 4.x firmware (the 2016 line, whose
 * firmware slots are keystream-coded), for that camera's own board:
 *
 *   - 4.x and 3.9.2.0 read their per-unit data from the same flash addresses in the same encoding (plaintext):
 *     the config block at 0x14020000, the calibration pages 0..7 at 0x14180000, the thermography pages 9..23
 *     at 0x14200000 and pages 33..35 at 0x14130000 (one g_calib_block_table, filled the same way by both).
 *     Those blocks stay as read.
 *   - The 64-byte settings page at 0x141C0000 (page 4) is plaintext in a 4.x read. 3.9.2.0 AES-decrypts it at
 *     boot; the map's plain-chip edit removes that call, so the read's page is the image's settings as it is.
 *     3.9.2.0 has no blank-page fallback (4.x has one), so an erased page is refused.
 *   - The firmware 1 CODE trailer cannot come from the read (it says 4.x). It is built: the firmware's own
 *     build stamp (__DATE__ __TIME__, US Pacific time, as every factory trailer in the corpus is), the version,
 *     the build name of this version (`fourXTargets`), the product code, generation 0xFFFF.
 *
 * Nothing here knows a unit: every per-unit item is found and checked in the read that is given, and the read
 * is refused, with the reason, when one is missing or does not parse. No firmware or calibration bytes are in
 * this file; the version's firmware edits are the hash-locked ones of plain4330-map.json and patch-map.json.
 * ==================================================================== */
import { flashSize } from "./constants.ts";
import type { BinaryFile, Bytes } from "./files.ts";
import { editFirmware, firmwareDigest, patchMap, patchNames, type PatchMap } from "./patches.ts";
import { plainLoaderHex, plainLoaderSha256 } from "./plain-loader.ts";
import { identifyPlain, plainImage, plainMap, plainSlot, slotProblem, type PlainMap } from "./plain4330.ts";

/** What this module needs to know about an AES 3.x version it builds on a 4.x read. */
export type FourXTarget = {
    /** The trailer's build name (32 bytes, NUL-padded; a longer name keeps its last 32 characters, as the
     *  factory trailers do). */
    buildName: string;
    /** Why that name: no dump of this version exists, so the name is inferred. */
    buildNameSource: string;
    /** The product code at trailer +40 and the read's: 1401 is the 80K (Compact PRO) family. */
    product: number;
    /** The settings bytes this version reads at 0x141C0000. */
    settingsLength: number;
};
export const fourXTargets: Record<string, FourXTarget> = {
    "3.9.2.0": {
        buildName: "80K_43S30_STARTER_KIT-9HZ",
        buildNameSource: "inferred: 3.8.1.24 (Compact, LPC43S30) is 32K_43S30_STARTER_KIT-8HZ, 3.10.1.25 (PRO, LPC43S30) " +
            "is 80K_43S30_STARTER_KIT-CM-ALT-MIXED (kept as its last 32 characters), 4.9.2.0 (PRO 9 Hz, LPC4330) " +
            "is 80K_4330_COMPACT-9HZ",
        product: 1401,
        settingsLength: 0x40,
    },
};

export class Refusal extends Error {}

const base = 0x14000000;
const hex8 = (address: number) => `0x${address.toString(16).toUpperCase().padStart(8, "0")}`;
const ascii = (data: Uint8Array) => String.fromCharCode(...data);
const erased = (data: Uint8Array) => data.every(byte => byte === 0xff);
const u16 = (data: Uint8Array, at: number) => data[at] | (data[at + 1] << 8);
const u32 = (data: Uint8Array, at: number) => (data[at] | (data[at + 1] << 8) | (data[at + 2] << 16) | (data[at + 3] << 24)) >>> 0;
const sha256 = async (data: Uint8Array) => firmwareDigest(Uint8Array.from(data));

/** One per-unit item: where it is in the read, where it goes in the images, and how. */
export type MapItem = {
    item: string;
    from: string;
    to: string;
    conversion: string;
    status: "copied" | "converted" | "substituted" | "constructed" | "dropped";
    sha256?: string;
    note?: string;
};

export type FourXRead = {
    version: string;
    buildName: string;
    serial: string;
    settings: Bytes;
    items: MapItem[];
    notes: string[];
};

/** A firmware-1 CODE trailer of the read: where it is, its length field and its 56 bytes of metadata. */
function findTrailer(flash: Bytes) {
    for (let span = 0x4000; span <= 0x20000; span += 0x4000) {
        const at = 0x30000 + span - 64;
        if (ascii(flash.subarray(at, at + 4)) !== "CODE") continue;
        const length = u32(flash, at + 4);
        if (((length | 0x3fff) + 1) === span) return { at, length, meta: flash.subarray(at + 8, at + 64) };
    }
    return null;
}

const nameOf = (meta: Uint8Array) => ascii(meta.subarray(8, 40)).replace(/\0+$/, "");

/**
 * The calibration blocks 4.x and 3.9.2.0 both read through g_calib_block_table, each with the extent every 4.x
 * Compact PRO read in FW-V1's corpus has programmed (lines 4..259 of a plane: 256 lines; 256 records of 344 B).
 */
const calibration: { item: string; at: number; length: number; v5?: boolean }[] = [
    { item: "page 0: calibration records (344 B each), first 64 KiB", at: 0x180000, length: 0x10000 },
    { item: "page 6: calibration records, the rest (to 256 records)", at: 0x1e0000, length: 0x5800 },
    { item: "page 1: per-pixel gain table (frame type 4), part 1 of 3", at: 0x190000, length: 0x10000 },
    { item: "page 3: per-pixel gain table (frame type 4), part 2 of 3", at: 0x1b0000, length: 0x10000 },
    { item: "page 7: per-pixel gain table (frame type 4), part 3 of 3", at: 0x1f0000, length: 0xac00 },
    { item: "page 2: linearisation table (frame type 9, 32 KiB ring)", at: 0x1a0000, length: 0x8000 },
    ...[25, 26, 27, 28].map((type, index) => ({
        item: `pages ${9 + 3 * index}..${11 + 3 * index}: thermography table (frame type ${type})`,
        at: 0x200000 + index * 0x30000, length: 0x28800, v5: true,
    })),
];

/**
 * Find and check every per-unit item of a 4.x Compact PRO read for `version` (a `fourXTargets` key). Throws a
 * Refusal with the reason when the read is not one, or an item is missing or does not parse.
 */
export async function inspect4xRead(flash: Bytes, version: string, targets = fourXTargets): Promise<FourXRead> {
    const target = targets[version];
    if (!target) throw new Refusal(`no 4.x-read recipe for firmware ${version}`);
    if (flash.length !== flashSize) throw new Refusal(`the read is ${flash.length} bytes, not ${flashSize} (a whole 4 MiB flash read)`);
    const items: MapItem[] = [];
    const notes: string[] = [];

    // Block 0: the 4.x bootloader. Its BOOT footer stays (plainImage keeps it); the rest is replaced.
    const footer = flash.subarray(0x3fc0, 0x4000);
    if (ascii(footer.subarray(0, 4)) !== "BOOT" || u16(footer, 48) !== target.product) {
        throw new Refusal(`no 4.x bootloader footer at ${hex8(base + 0x3fc0)} ("BOOT", product ${target.product})`);
    }
    items.push({
        item: `bootloader (${nameOf(footer.subarray(8))}, keystream line) and its per-device key`,
        from: `${hex8(base)}..${hex8(base + 0xffff)}`, to: `${hex8(base)}: plain-loader; BOOT footer at ${hex8(base + 0x3fc0)} kept`,
        conversion: "replaced: a plain LPC4330 runs the plain-loader; 0x14000020..0x140003FF erased (3.9.2.0 reads " +
            "0x14000200 and 0x14000218 there and falls back to its built-in values)", status: "substituted",
    });

    // Firmware 1: must be a 4.x build of this product.
    const trailer = findTrailer(flash);
    if (!trailer) throw new Refusal(`no firmware 1 CODE trailer in ${hex8(base + 0x30000)}..${hex8(base + 0x4ffff)}`);
    const fwVersion = Array.from(trailer.meta.subarray(4, 8)).join(".");
    if (trailer.meta[4] !== 4 || u16(trailer.meta, 40) !== target.product) {
        throw new Refusal(`firmware 1 is ${fwVersion} for product ${u16(trailer.meta, 40)}, not a 4.x build for product ` +
            `${target.product}: this needs a 4.x Compact PRO read`);
    }
    items.push({
        item: `firmware ${fwVersion} (${nameOf(trailer.meta)}), slots 1..3, keystream-coded`,
        from: `${hex8(base + 0x30000)}..${hex8(base + 0x7ffff)}`, to: `${hex8(base + 0x30000)}: plaintext PLN1 slot of ${version}; firmware 2 and 3 erased`,
        conversion: "replaced", status: "substituted",
    });

    // The config block (0x14020000): magic, sensor geometry, product, shutter, identity.
    const config = flash.subarray(0x20000, 0x30000);
    if (u16(config, 2) !== 0xf731) throw new Refusal(`no config block at ${hex8(base + 0x20000)} (magic 0xF731 at +0x02)`);
    const serial = ascii(config.subarray(0x10, 0x1c));
    if (!/^[0-9A-Z]{12}$/.test(serial)) throw new Refusal(`the config block's serial (+0x10, 12 characters) does not parse: ${JSON.stringify(serial)}`);
    const chip = Array.from({ length: 6 }, (_, index) => u16(config, 4 + index * 2));
    if (chip.some(word => word > 0xff)) throw new Refusal("the config block's chip id (+0x04, six u16 of one byte each) does not parse");
    const width = u16(config, 0x40), height = u16(config, 0x42), revision = u16(config, 0x4e);
    if (width !== 342 || height !== 260 || revision !== target.product) {
        throw new Refusal(`the config block is for a ${width} x ${height} sensor, revision ${revision}: not a Compact PRO ` +
            `(342 x 260, ${target.product})`);
    }
    const polarity = u16(config, 0x1c);
    const clamps = Array.from(config.subarray(0x1e, 0x23));
    if (polarity > 1 || u16(config, 0) !== polarity || clamps.some(byte => (byte & 7) > 4 || ((byte >> 3) & 7) > 4)) {
        throw new Refusal(`the config block's shutter bytes do not parse (+0x00 ${u16(config, 0)}, +0x1C ${polarity}, ` +
            `+0x1E.. ${clamps.map(byte => byte.toString(16).padStart(2, "0")).join(" ")}): the firmware would replace them`);
    }
    let extent = 0x10000;
    while (extent > 0 && config[extent - 1] === 0xff) extent--;
    const thermography = u32(config, 0x60);
    const v5 = u32(config, 0x444) === 0xefd247e5;
    if (thermography < 3 || thermography > 5) throw new Refusal(`the config block's thermography version (+0x60) is ${thermography}, not 3..5`);
    if ((thermography === 5) !== v5) throw new Refusal(`thermography v${thermography} with${v5 ? "" : "out"} the per-pixel table magic at +0x444`);
    const rdac = u16(config, 0x400) === 0xffff || u16(config, 0x402) === 2000 ? "the firmware's built-in table" : "this table";
    items.push({
        item: `config block and factory settings (${extent} B): shutter polarity ${polarity}, drive bytes ` +
            `${clamps.map(byte => byte.toString(16).padStart(2, "0")).join(" ")}, chip id, serial ${serial}, thermography v${thermography}, ` +
            `RDAC switch table at +0x400 (3.9.2.0 uses ${rdac})`,
        from: hex8(base + 0x20000), to: hex8(base + 0x20000), conversion: "none (3.9.2.0's config_load reads the same 248 B " +
            "and +0x400, with the same 0xF731 gate)", status: "copied", sha256: await sha256(config),
    });
    items.push({
        item: "boot-config record (read by the bootloader only)",
        from: hex8(base + 0x10000), to: hex8(base + 0x10000), conversion: "none (3.9.2.0 and the plain-loader never read it)",
        status: "copied", sha256: await sha256(flash.subarray(0x10000, 0x20000)),
    });

    // Page 4 (0x141C0000): the 64-byte settings page; region 10 (0x14080000) is its mirror.
    const page = flash.slice(0x1c0000, 0x1c0000 + target.settingsLength);
    if (erased(page)) throw new Refusal(`the settings page at ${hex8(base + 0x1c0000)} is erased, and ${version} has no default for it`);
    if (!erased(flash.subarray(0x1c0000 + target.settingsLength, 0x1d0000))) {
        throw new Refusal(`the settings block at ${hex8(base + 0x1c0000)} holds data past its ${target.settingsLength} bytes`);
    }
    const mirror = flash.subarray(0x80000, 0x80000 + target.settingsLength);
    const mirrored = mirror.every((byte, index) => byte === page[index]);
    if (!mirrored) notes.push(`the mirror at ${hex8(base + 0x80000)} differs from the settings page; the page at ${hex8(base + 0x1c0000)} is used`);
    items.push({
        item: `settings page (page 4, ${target.settingsLength} B; stored +0x18 = ${u16(page, 0x18)}, which the firmware sets to 4 at boot)`,
        from: hex8(base + 0x1c0000), to: hex8(base + 0x1c0000),
        conversion: `none: plaintext in both (${version}'s aes_cbc_decrypt of it is removed by the plain-chip edit)`,
        status: "copied", sha256: await sha256(page),
    });
    items.push({
        item: `settings mirror (region 10)${mirrored ? ", equal to the page" : ", NOT equal to the page"}`,
        from: hex8(base + 0x80000), to: hex8(base + 0x80000), conversion: "none (read by neither firmware at boot)",
        status: "copied", sha256: await sha256(flash.subarray(0x80000, 0x90000)),
    });

    // Page 5 (0x141D0000): the calibration header ring, a tlut with a known magic.
    const ring = flash.subarray(0x1d0000, 0x1e0000);
    const tlut = u32(ring, 0) === 0x91fb7848 || u32(ring, 0) === 0xbf27f930 ||
        (u32(ring, 0) === 0 && [0x86ad416d, 0x1a452121, 0xa0ac787c].includes(u32(ring, 128)));
    if (!tlut) throw new Refusal(`no calibration header (tlut magic) at ${hex8(base + 0x1d0000)}`);
    items.push({
        item: "page 5: calibration header ring (frame type 14, tlut)", from: hex8(base + 0x1d0000), to: hex8(base + 0x1d0000),
        conversion: "none", status: "copied", sha256: await sha256(ring),
    });

    for (const { item, at, length, v5: needsV5 } of calibration) {
        const data = flash.subarray(at, at + length);
        const head = data.subarray(0, 256), tail = data.subarray(length - 256);
        if (needsV5 && !v5) {
            notes.push(`${item}: thermography v${thermography}, so ${version} streams them as they are (erased or not)`);
        } else if (erased(head) || erased(tail)) {
            throw new Refusal(`${item}: ${hex8(base + at)}..${hex8(base + at + length - 1)} is not programmed to its end`);
        }
        items.push({
            item, from: hex8(base + at), to: hex8(base + at), conversion: "none", status: "copied",
            sha256: await sha256(flash.subarray(at, at + length)),
        });
    }
    for (const [item, at] of [["pages 21..23 (frame type 29)", 0x2c0000], ["pages 33..35 (frame type 40)", 0x130000]] as const) {
        items.push({
            item: `${item}${erased(flash.subarray(at, at + 0x30000)) ? ", erased in this read" : ""}`,
            from: hex8(base + at), to: hex8(base + at), conversion: "none", status: "copied",
        });
    }
    const other: string[] = [];
    for (let block = 0x09; block < 0x40; block++) {
        const at = block * 0x10000;
        if ((at >= 0x130000 && at < 0x160000) || (at >= 0x180000 && at < 0x2f0000)) continue;
        if (!erased(flash.subarray(at, at + 0x10000))) other.push(hex8(base + at));
    }
    items.push({
        item: "every other block", from: other.length ? `programmed: ${other.join(", ")}` : "erased in this read",
        to: "the same", conversion: "none", status: "copied",
    });
    return { version, buildName: nameOf(trailer.meta), serial, settings: page, items, notes };
}

/** The firmware's own __DATE__ and __TIME__ ("Feb 26 2020", "12:08:45"), as a Date in US Pacific time. */
export function buildStamp(firmware: Bytes) {
    const text = new TextDecoder("latin1").decode(firmware);
    const found = /(Jan|Feb|Mar|Apr|May|Jun|Jul|Aug|Sep|Oct|Nov|Dec) ([ \d]\d) (\d{4})\0+(\d\d):(\d\d):(\d\d)\0/.exec(text);
    if (!found) return null;
    const month = "JanFebMarAprMayJunJulAugSepOctNovDec".indexOf(found[1]) / 3;
    const [day, year, hour, minute, second] = found.slice(2).map(Number);
    // US Pacific: UTC-7 from the second Sunday of March 02:00 to the first Sunday of November 02:00, else UTC-8.
    const sunday = (m: number, nth: number) => { const first = new Date(Date.UTC(year, m, 1)).getUTCDay(); return 1 + ((7 - first) % 7) + 7 * (nth - 1); };
    const local = Date.UTC(year, month, day, hour, minute, second);
    const dst = local >= Date.UTC(year, 2, sunday(2, 2), 2) && local < Date.UTC(year, 10, sunday(10, 1), 2);
    return { text: `${found[1]} ${found[2]} ${found[3]} ${found[4]}:${found[5]}:${found[6]}`, utc: new Date(local + (dst ? 7 : 8) * 3600e3), zone: dst ? "PDT" : "PST" };
}

/** The 56 bytes after "CODE" and the length, for `version`, built (no dump of the version to copy from). */
export function buildTrailer(firmware: Bytes, version: string, target: FourXTarget) {
    const stamp = buildStamp(firmware);
    if (!stamp) throw new Refusal("the firmware has no __DATE__ __TIME__ build stamp to date its trailer with");
    const meta = new Uint8Array(56).fill(0xff);
    const view = new DataView(meta.buffer);
    view.setUint32(0, stamp.utc.getTime() / 1000, true);
    const parts = version.split(".").map(Number);
    if (parts.some((part, index) => firmware[0x20c + index] !== part)) throw new Refusal(`the firmware's version word (+0x20C) is not ${version}`);
    meta.set(parts, 4);
    const name = new TextEncoder().encode(target.buildName.slice(-32));
    meta.fill(0, 8, 40);
    meta.set(name, 8);
    view.setUint16(40, target.product, true);
    view.setUint16(42, 0xffff, true);
    const fields = [
        `+0..3 time ${stamp.utc.toISOString().replace(".000", "")} = the firmware's own build stamp "${stamp.text}" read as US Pacific ` +
        `time (${stamp.zone}); every factory trailer in the corpus is 0..8 s after its firmware's stamp`,
        `+4..7 version ${version} (the firmware's version word at +0x20C)`,
        `+8..39 build name "${target.buildName.slice(-32)}" (${target.buildNameSource})`,
        `+40 product ${target.product} (0x${target.product.toString(16)}, the Compact PRO family; the read's config block +0x4E says the same)`,
        "+42 generation 0xFFFF (every factory trailer in the corpus; even parity, so the plain-loader takes the slot)",
        "+44..55 0xFF (as in every factory trailer)",
    ];
    return { meta, fields };
}

export type FourXImage = { name: string; file: string; firmware: string; image: string };

/**
 * The plain-LPC4330 images of `version` on a 4.x read: `<version>-stock.bin`, `<version>-patch-<id>.bin` for each
 * variant of the map's entry, and README.txt. Throws a Refusal with the reason when it cannot build them.
 */
export async function buildPlainFrom4x(flash: Bytes, firmware: Bytes, readName = "the read",
    table: PlainMap = plainMap, patches: PatchMap = patchMap, targets = fourXTargets) {
    const known = await identifyPlain(firmware, table, patches);
    if (!known) throw new Refusal(`the firmware (SHA-256 ${await firmwareDigest(firmware)}) is not a known plain-LPC4330 version`);
    const { version, entry, source } = known;
    const target = targets[version];
    if (!target) throw new Refusal(`firmware ${version} has no 4.x-read recipe`);
    let stock = firmware;
    if (source !== "stock") {
        stock = editFirmware(firmware, patches[source].edits, true);
        if (await firmwareDigest(stock) !== entry.stockSha256) throw new Refusal(`reverting patch ${source} did not give the stock ${version}`);
    }
    if (target.settingsLength !== (entry.settings === "1" ? 0x80 : 0x40)) throw new Refusal(`${version}'s settings variant does not match its recipe`);
    const read = await inspect4xRead(flash, version, targets);
    const loader = Uint8Array.from(plainLoaderHex.match(/../g) ?? [], pair => parseInt(pair, 16));
    if (await firmwareDigest(loader) !== plainLoaderSha256) throw new Refusal("the plain-loader bytes do not match their SHA-256");
    const { meta, fields } = buildTrailer(stock, version, target);
    const problem = slotProblem(entry.length, meta);
    if (problem) throw new Refusal(problem);

    const images: FourXImage[] = [];
    const files: BinaryFile[] = [];
    const names = Object.keys(entry.variants).sort((a, b) => Number(b === "stock") - Number(a === "stock"));
    for (const name of names) {
        let built = stock;
        if (name !== "stock") {
            const patch = patches[name];
            if (!patch || patch.stockSha256 !== entry.stockSha256) throw new Refusal(`patch ${name} is not for ${version}`);
            built = editFirmware(stock, patch.edits, false);
            if (await firmwareDigest(built) !== patch.patchedSha256) throw new Refusal(`patch ${name} did not give its SHA-256`);
        }
        built = editFirmware(built, entry.edits, false);
        const digest = await firmwareDigest(built);
        if (digest !== entry.variants[name]) throw new Refusal(`the ${name} firmware for ${version} came out ${digest}, not ${entry.variants[name]}`);
        const image = plainImage(flash, loader, plainSlot(built, meta), read.settings);
        const file = `${version}-${name === "stock" ? "stock" : `patch-${name}`}.bin`;
        files.push([file, image]);
        images.push({ name, file, firmware: digest, image: await firmwareDigest(image) });
    }
    const readme = fourXReadme(version, source, entry.edits, read, fields, images, readName, await firmwareDigest(flash), loader.length);
    files.push(["README.txt", new TextEncoder().encode(readme)]);
    return { version, read, images, files, trailer: fields };
}

function fourXReadme(version: string, source: string, edits: { offset: string; before: string; after: string; comment?: string }[],
    read: FourXRead, trailer: string[], images: FourXImage[], readName: string, readSha256: string, loaderLength: number) {
    const what = (name: string) => name === "stock" ? `stock ${version}` : `bl-jmp patch ${name} (${patchNames[name] ?? version})`;
    const table = read.items.flatMap(item => [
        `- ${item.item}`,
        `    from ${item.from} -> ${item.to}; ${item.status}: ${item.conversion}${item.sha256 ? `; SHA-256 ${item.sha256}` : ""}`,
    ]);
    return [
        `Plain-LPC4330 images for firmware ${version}, built on a 4.x Compact PRO read`,
        "",
        `These 4 MB flash images are for the board of the camera that was read (serial ${read.serial}), with a plain`,
        `LPC4330 (no AES engine, no OTP keys). They run ${version} with that camera's own per-unit data. The read is`,
        `${readName} (SHA-256 ${readSha256}); its firmware 1 is ${read.buildName}.`,
        `The ${version} firmware given was ${source === "stock" ? "stock" : `patch ${source}, reverted to stock first`}.`,
        "",
        ...images.flatMap(({ name, file, firmware, image }) => [
            `${file}: ${what(name)}`,
            `    firmware SHA-256 ${firmware}`,
            `    image SHA-256    ${image}`,
        ]),
        "",
        "Each image is the read with:",
        `- 0x14000000: the plain-loader (${loaderLength} bytes, SHA-256 ${plainLoaderSha256}), the read's BOOT footer`,
        "  at 0x14003FC0 kept, the rest of the block erased;",
        `- 0x14030000: ${version} as a plaintext "PLN1" slot (header with CRC-32, firmware, CODE trailer); 0x1403C000..0x1407FFFF`,
        "  erased (firmware 2 and 3);",
        "- every other byte as read.",
        "",
        "Per-unit data: what the read holds, where the images hold it, and how:",
        ...table,
        ...(read.notes.length ? ["", "Notes:", ...read.notes.map(note => `- ${note}`)] : []),
        "",
        `The CODE trailer (0x1403BFC0) has no ${version} camera to copy from, so it is built:`,
        `- "CODE", then the length 16 + firmware length (u32);`,
        ...trailer.map(field => `- ${field}`),
        "",
        "The firmware in every image carries these edits for a chip without AES:",
        ...edits.map(edit => `- +${edit.offset} ${edit.before} -> ${edit.after}: ${edit.comment ?? ""}`),
        "",
        "USB firmware updates are refused (the last edit): to change the firmware, flash another image.",
        "",
        "Flash a whole image at offset 0 (0x14000000) with a J-Link, and save a full read of the flash first.",
        "The calibration and factory data are that camera's own: use these images on its board only.",
        "",
        "Untested on hardware. The chip must boot from SPIFI: see \"Plain-LPC4330 images\" in bl-jmp's docs/tools.md.",
        "",
    ].join("\n");
}
