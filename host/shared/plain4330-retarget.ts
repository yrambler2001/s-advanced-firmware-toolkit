/* ==================================================================== *
 * Plain-LPC4330 images for ANOTHER firmware than the one the camera ran ("retarget").
 *
 * plain4330.ts builds images for the firmware the read's camera itself runs. This builds them for a different
 * known version (`target`, a plain4330-map.json entry) on the same board's per-unit data, for the pairs that
 * `retargetRules` defines. A rule says how the read's decoded settings become the target's settings block, which
 * per-unit cells must hold values the target accepts as they are, and which calibration blocks the target streams.
 * A pair with no rule is refused: nothing is guessed.
 *
 * The image is plain4330.ts's: the read's flash.bin with the plain-loader in block 0, the target firmware (each
 * known variant, with the version's plain-LPC4330 edits) as a plaintext slot at 0x14030000, firmware 2 and 3 erased,
 * the converted settings at 0x141C0000, every other block as read. The slot's CODE trailer is the read's own
 * firmware 1 trailer with the target's version bytes and build time (`retargetTrailer`).
 *
 * The rules hold no firmware bytes and no per-unit data: offsets, sizes, codes and the evidence for them.
 * Every check that fails refuses with the reason; every substitution goes into the log and the README.
 * ==================================================================== */
import { flashSize } from "./constants.ts";
import type { BinaryFile, Bytes } from "./files.ts";
import { imageTargets, type SettingsVariant } from "./images.ts";
import { editFirmware, firmwareDigest, patchMap, patchNames, type PatchMap } from "./patches.ts";
import { plainLoaderHex, plainLoaderSha256 } from "./plain-loader.ts";
import {
    identifyPlain, plainFolder, plainImage, plainMap, plainSlot, readTrailer, slotProblem, type PlainEntry, type PlainMap,
} from "./plain4330.ts";

const flashBase = 0x14000000;
const pageSize = 64;
const configBase = 0x20000;
const region10 = 0x80000;
const settingsBase = 0x1c0000;
const slotBase = 0x30000;
const slotEnd = 0x80000;
const headerSize = 16;
const trailerSize = 64;
const slotAlign = 0x4000;
const headerMagic = 0xa1b2c3d4;

export type FlashSpan = { name: string; start: number; length: number };
export type RetargetRule = {
    /** The page of the read's decoded settings that becomes the target's one page. */
    settingsPage: number;
    /** The u16 +0x00 the page must start with (the sensor command page signature both versions use). */
    pageSignature: number;
    /** The target firmware's own u16 writes into the page after every settings load. */
    pins: { offset: number; value: number; what: string }[];
    /** What the target does instead of reading the read's other page(s). */
    otherPages: string;
    /** The model code (u16) at config +0x4E and in the read's trailer metadata +40: the sensor family. */
    modelCode: number;
    /** Calibration blocks the target streams that must not be erased. */
    required: FlashSpan[];
    /** Blocks reported (present, erased or one repeated value) but kept as read whatever they hold. */
    reported: FlashSpan[];
    /** Per-unit items kept as read, for the README's table: [item, where, why it needs no conversion]. */
    kept: [string, string, string][];
    /** README lines: what was checked to define this rule. */
    evidence: string[];
};

const span = (name: string, start: number, length: number): FlashSpan => ({ name, start, length });

/** source version > target version -> rule. */
export const retargetRules: Record<string, RetargetRule> = {
    "3.10.1.25>3.9.2.0": {
        settingsPage: 0,
        pageSignature: 0x37da,
        pins: [{ offset: 0x18, value: 4, what: "blank sensor rows per capture (3.10.1.25 sets 76 here)" }],
        otherPages: "3.9.2.0 reads one 0x40-byte page (4 AES blocks in the encrypted firmware), as the Compact PRO " +
            "4.9.2.0 it was built from; its RAM page 1 stays zero until fsm_load_default_cfg (the mode-4 fallback) " +
            "copies the firmware's own default command page into both pages",
        modelCode: 1401,
        required: [
            span("calibration records (type 5), page 0", 0x180000, 0x10000),
            span("gain table (type 4), page 1", 0x190000, 0x10000),
            span("linearisation LUT (type 9), page 2", 0x1a0000, 0x8000),
            span("gain table (type 4), page 3", 0x1b0000, 0x10000),
            span("calibration header ring (type 14), page 5", 0x1d0000, 0x10000),
            span("calibration records spill, page 6", 0x1e0000, 0x10000),
            span("gain table (type 4), page 7", 0x1f0000, 0xac00),
        ],
        reported: [
            span("ThermHgKm (type 25), pages 9-11", 0x200000, 0x28800),
            span("ThermHgKa (type 26), pages 12-14", 0x230000, 0x28800),
            span("ThermLgKm (type 27), pages 15-17", 0x260000, 0x28800),
            span("ThermLgKa (type 28), pages 18-20", 0x290000, 0x28800),
            span("boot frame type 40 (3.10.1.25 only; 3.9.2.0 skips that row)", 0x130000, 0x30000),
        ],
        kept: [
            ["config page and factory data (chip id, serial, shutter polarity and drive pins, thermography, " +
                "model code)", "0x14020000 block",
            "3.9.2.0 reads the same cells the same way (fsm_poll_sensor, sensor_gpio_control, GetFirmwareInfo 19)"],
            ["calibration pages 0-3, 5-7 (records, gain table, LUT, header ring, spill)", "0x14180000-0x141FFFFF " +
                "except 0x141C0000", "same block table and the same type -> block triples (frame_process_block)"],
            ["thermography planes (types 25-28)", "0x14200000-0x142BFFFF", "same blocks as 3.10.1.25 streams"],
            ["region 10 (unit settings copy)", "0x14080000", "not read by either firmware at boot"],
            ["low blocks (type 40), bl-jmp's blocks, the rest", "0x14130000-0x14150000, 0x14340000.., ...", "as read"],
        ],
        evidence: [
            "Both are AES-family PRO builds for the same 320x240 sensor (USB 289d:0011, 342 x 260 lines of 684 B,",
            "model code 1401): 3.9.2.0 is the Compact PRO 4.9.2.0 application with 3.10.1.25's AES layer.",
            "In FW-V1's reconstructions (compact_pro_9hz_3_9_2_0, compact_pro_3_10_1_25) the config-page reader",
            "(fsm_poll_sensor), the shutter drive (sensor_gpio_control), the calibration block table and the",
            "type -> block triples are the same apart from addresses. The settings load differs: 3.10.1.25 reads",
            "two pages and sets +0x18 = 76 and +0x1A = 0 on both; 3.9.2.0 reads one page and sets +0x18 = 4.",
            "In FW-V1's emulator (plain part ID, no mock bootloader) 3.9.2.0 streams the calibration frames 4, 9, 14",
            "and 25-28 with the same lines as 3.10.1.25 on the same flash (only the per-line tag column differs).",
            "",
            "What a host sees differently from 3.10.1.25 (firmware behaviour, not per-unit data):",
            "- USB 289d:0011 as before, but the product string is \"CompactPRO\" and the serial is the iSerialNumber",
            "  string (3.10.1.25: \"PIR324 Thermal Camera\", no serial string); GetFirmwareInfo says 3.9.2.0;",
            "- start-up frames 4 9 14 25 26 27 28 8 7, without 3.10.1.25's types 40 and 38;",
            "- no type 37 / 39 temperature-reference frames: pictures (type 3) and a flat-field cycle (6, 1, 20)",
            "  every 2 s, 4 s, 8 s, then 16 s;",
            "- 4 blank sensor rows (3.10.1.25: 76), about 56.4 ms a capture on this sensor; stock publishes every",
            "  2nd capture (about 8.9 fps between flat-field cycles), patch 5 every capture (about 17.7 fps).",
        ],
    },
};

/** Why a read cannot be retargeted, for the caller to print. */
export class RetargetRefusal extends Error {}

export interface RetargetInput {
    /** The read's files by their names in the ZIP (flash.bin, firmware.bin, settings-N-decoded.bin, ...). */
    files: Map<string, Bytes>;
    /** The target firmware: a known plain4330-map.json version, stock or a known patch of it. */
    firmware: Bytes;
}
export interface RetargetResult {
    version: string;
    source: string;
    files: BinaryFile[];
    /** What was checked, converted and substituted, one line each (also in the README). */
    log: string[];
}

const hexBytes = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], pair => parseInt(pair, 16));
const hex16 = (value: number) => `0x${value.toString(16).toUpperCase().padStart(4, "0")}`;
const at = (offset: number) => `0x${(flashBase + offset).toString(16).toUpperCase()}`;
const u16 = (data: Bytes, offset: number) => data[offset] | (data[offset + 1] << 8);
const u32 = (data: Bytes, offset: number) => (u16(data, offset) | (u16(data, offset + 2) << 16)) >>> 0;
const isAll = (data: Bytes, value: number) => data.every(byte => byte === value);
const equal = (a: Bytes, b: Bytes) => a.length === b.length && a.every((byte, index) => byte === b[index]);
const versionText = (data: Bytes, offset: number) => Array.from(data.subarray(offset, offset + 4)).join(".");

/** The firmware's own header at +0x200 (magic 0xA1B2C3D4, version bytes at +0x20C), or null. */
export function headerVersion(firmware: Bytes) {
    return firmware.length >= 0x210 && u32(firmware, 0x200) === headerMagic ? versionText(firmware, 0x20c) : null;
}

const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

/** The compiler's build stamp (`__DATE__` "Mmm dd yyyy", then `__TIME__` "hh:mm:ss" within 32 bytes) as fields. */
export function buildStamp(firmware: Bytes) {
    const text = String.fromCharCode(...firmware);
    const found: number[][] = [];
    for (const match of text.matchAll(/([A-Z][a-z]{2}) ([ 0-3]\d) (\d{4})\0[\s\S]{0,32}?(\d\d):(\d\d):(\d\d)\0/g)) {
        const month = months.indexOf(match[1]);
        if (month >= 0) found.push([+match[3], month, +match[2], +match[4], +match[5], +match[6]]);
    }
    return found.length === 1 ? found[0] : null;
}

/** Days from 1970-01-01 to a date (proleptic Gregorian). */
const days = (year: number, month: number, day: number) => Date.UTC(year, month, day) / 86400000;
/** The n-th Sunday (1-based) of a month, as a day of the month. */
const sunday = (year: number, month: number, n: number) => 1 + ((7 - new Date(Date.UTC(year, month, 1)).getUTCDay()) % 7) + 7 * (n - 1);

/** A US Pacific local time (the build machines' zone, see `retargetTrailer`) as Unix seconds. */
export function pacificToUnix([year, month, day, hour, minute, second]: number[]) {
    const local = days(year, month, day) * 86400 + hour * 3600 + minute * 60 + second;
    const start = days(year, 2, sunday(year, 2, 2)) * 86400 + 2 * 3600;   // second Sunday in March, 02:00
    const end = days(year, 10, sunday(year, 10, 1)) * 86400 + 2 * 3600;   // first Sunday in November, 02:00
    return local + (local >= start && local < end ? 7 : 8) * 3600;
}

/**
 * The 56 bytes of CODE-trailer metadata for the target: the read's own firmware 1 metadata with
 *   +0..+3  the build time: the target's build stamp as US Pacific time, when the read's own trailer time is its
 *           firmware's build stamp read that way (0..120 s later); otherwise the read's time, kept and said so;
 *   +4..+7  the target's version bytes (its header word at +0x20C);
 *   +8..+39 the read's build name (no build name of the target exists to copy), kept and said so;
 *   +40     the model code, checked to be the rule's;
 *   +42     the generation u16 (the plain-loader wants even parity), kept;
 *   +44..   kept (erased in every known trailer).
 */
export function retargetTrailer(readMeta: Bytes, readFirmware: Bytes, target: Bytes, version: string, log: string[]) {
    const meta = readMeta.slice();
    const view = new DataView(meta.buffer);
    meta.set(version.split(".").map(Number), 4);
    const readTime = view.getUint32(0, true);
    const readStamp = buildStamp(readFirmware);
    const targetStamp = buildStamp(target);
    const delta = readStamp ? readTime - pacificToUnix(readStamp) : NaN;
    if (readStamp && targetStamp && delta >= 0 && delta <= 120) {
        view.setUint32(0, pacificToUnix(targetStamp), true);
        log.push(`trailer +0 time: ${new Date(view.getUint32(0, true) * 1000).toISOString()} = the ${version} build stamp ` +
            `as US Pacific time (the read's trailer is its own build stamp + ${delta} s read that way)`);
    } else {
        log.push(`trailer +0 time: SUBSTITUTED, the read's own (${new Date(readTime * 1000).toISOString()}): ` +
            "no build stamp to derive the target's from");
    }
    log.push(`trailer +4 version: ${version} (the firmware's header at +0x20C)`);
    const name = String.fromCharCode(...meta.subarray(8, 40)).replace(/\0+$/, "");
    log.push(`trailer +8 build name: SUBSTITUTED, the read's own "${name}" (no ${version} slot trailer exists to copy)`);
    log.push(`trailer +40 model code ${u16(meta, 40)}, +42 generation ${hex16(u16(meta, 42))}: the read's own`);
    return meta;
}

function changedRanges(a: Bytes, b: Bytes) {
    const ranges: [number, number][] = [];
    for (let index = 0; index < a.length; index++) {
        if (a[index] === b[index]) continue;
        const last = ranges.at(-1);
        if (last && index - last[1] <= 16) last[1] = index + 1;
        else ranges.push([index, index + 1]);
    }
    return ranges;
}

function describeSpan(flash: Bytes, { name, start, length }: FlashSpan) {
    const data = flash.subarray(start, start + length);
    if (isAll(data, 0xff)) return `${at(start)} ${name}: erased`;
    const written = data.findLastIndex(byte => byte !== 0xff) + 1;
    const head = data.subarray(0, written);
    const extent = written === length ? "" : `, erased from +0x${written.toString(16)}`;
    if (head.every((byte, index) => byte === head[index & 1])) {
        return `${at(start)} ${name}: one repeated value, u16 ${hex16(u16(data, 0))}${extent}`;
    }
    return `${at(start)} ${name}: written${extent}`;
}

/**
 * Plain-LPC4330 images of `input.firmware` (every known variant) on the read's per-unit data, or a RetargetRefusal
 * with the reason. `log` lists every check, conversion and substitution.
 */
export async function buildRetargetImages(input: RetargetInput, rules = retargetRules, table: PlainMap = plainMap,
    patches: PatchMap = patchMap, loaderHex = plainLoaderHex, loaderSha256 = plainLoaderSha256): Promise<RetargetResult> {
    const log: string[] = [];
    const refuse: (reason: string) => never = reason => { throw new RetargetRefusal(reason); };
    const file = (name: string) => input.files.get(name) ?? refuse(`the read has no ${name}`);

    // The target firmware.
    const known = await identifyPlain(input.firmware, table, patches);
    if (!known) {
        refuse(`the firmware file (${input.firmware.length} bytes, SHA-256 ${await firmwareDigest(input.firmware)}) ` +
            "is not a version in plain4330-map.json");
    }
    const { version, entry } = known;
    let stock = input.firmware;
    if (known.source !== "stock") {
        stock = editFirmware(input.firmware, patches[known.source].edits, true);
        if (await firmwareDigest(stock) !== entry.stockSha256) refuse(`reverting patch ${known.source} did not give stock ${version}`);
        log.push(`firmware: ${version} with patch ${known.source}, reverted to stock first`);
    }
    if (headerVersion(stock) !== version) refuse(`the ${version} firmware's header at +0x200 does not say ${version}`);
    log.push(`firmware: stock ${version}, ${stock.length} bytes, SHA-256 ${entry.stockSha256} (plain4330-map.json)`);

    // The read: flash, firmware 1, its trailer, main bootloader.
    const flash = file("flash.bin");
    if (flash.length !== flashSize) refuse(`flash.bin is ${flash.length} bytes, not ${flashSize}`);
    const readFirmware = file("firmware.bin");
    const read = await identifyPlain(readFirmware, table, patches);
    if (!read) refuse(`the read's firmware.bin (SHA-256 ${await firmwareDigest(readFirmware)}) is not a version in plain4330-map.json`);
    const source = read.version;
    const sourceEntry: PlainEntry = read.entry;
    if (headerVersion(readFirmware) !== source) refuse(`the read's firmware.bin header does not say ${source}`);
    const readMeta = readTrailer(flash, readFirmware.length, source);
    if (typeof readMeta === "string") refuse(`flash.bin does not hold the read's firmware.bin: ${readMeta}`);
    log.push(`read: firmware 1 = ${source}${read.source === "stock" ? "" : ` with patch ${read.source}`}, ` +
        `${readFirmware.length} bytes; its CODE trailer in flash.bin says ${source} and 16 + ${readFirmware.length} bytes`);
    if (input.files.has("errors.txt")) refuse("the read is partial (it has errors.txt)");
    const footer = flash.subarray(0x3fc0, 0x3fc0 + trailerSize);
    if (String.fromCharCode(...footer.subarray(0, 4)) === "BOOT") {
        log.push(`read: main bootloader footer at 0x14003FC0: BOOT, version ${versionText(footer, 12)} (kept, as plain4330.ts does)`);
    }
    // The read's own plain-LPC4330 images, when it has them: each must have the SHA-256 its README lists.
    const ownReadme = input.files.get(`${plainFolder}/README.txt`);
    if (ownReadme) {
        const listed = [...new TextDecoder().decode(ownReadme).matchAll(/^(\S+\.bin):[^\n]*\n[^\n]*\n\s+image SHA-256\s+([0-9a-f]{64})/gm)];
        for (const [, name, digest] of listed) {
            const image = input.files.get(`${plainFolder}/${name}`);
            if (!image) continue;
            if (await firmwareDigest(image) !== digest) refuse(`the read's ${plainFolder}/${name} does not have the SHA-256 its README lists`);
        }
        log.push(`read: ${plainFolder}/README.txt lists ${listed.length} images; each one present has the SHA-256 listed`);
    }

    const rule = rules[`${source}>${version}`];
    if (!rule) refuse(`no conversion from ${source} to ${version} is defined (known: ${Object.keys(rules).join(", ")})`);

    // The settings the camera decoded, and the encrypted block they came from.
    const names = [...input.files.keys()].filter(name => /^settings-\d-decoded\.bin$/.test(name));
    if (names.length !== 1) refuse(`the read must have one settings-N-decoded.bin, it has ${names.length}`);
    const variant = names[0][9] as SettingsVariant;
    const size = imageTargets[variant]?.size;
    const decoded = file(names[0]);
    if (variant !== sourceEntry.settings || decoded.length !== size) {
        refuse(`${names[0]} is ${decoded.length} bytes; ${source} keeps settings variant ${sourceEntry.settings}`);
    }
    const block = flash.subarray(settingsBase, settingsBase + 0x10000);
    if (block.subarray(0, size).some((_, page) => page % pageSize === 0 && isAll(block.subarray(page, page + pageSize), 0xff)) ||
        !isAll(block.subarray(size), 0xff)) {
        refuse(`the settings block at ${at(settingsBase)} is not ${size / pageSize} written pages then erased bytes`);
    }
    log.push(`read: ${names[0]}, ${size} bytes = ${size / pageSize} pages; ${at(settingsBase)} holds ${size} written bytes then erased`);
    const ownPlain = input.files.get(`${plainFolder}/${source}-stock.bin`);
    if (ownPlain) {
        if (ownPlain.length !== flashSize || !equal(ownPlain.subarray(settingsBase, settingsBase + size), decoded)) {
            refuse(`the read's ${plainFolder}/${source}-stock.bin does not carry ${names[0]} at ${at(settingsBase)}`);
        }
        log.push(`read: its own ${plainFolder}/${source}-stock.bin carries the same decoded settings`);
    }

    // The config page and factory data.
    const config = flash.subarray(configBase, configBase + 0x100);
    if (u16(config, 2) !== 0xf731) refuse(`the config page at ${at(configBase)} has no 0xF731 magic at +2`);
    const serial = String.fromCharCode(...config.subarray(0x10, 0x1c));
    if (!/^[0-9A-Z]{12}$/.test(serial)) refuse(`the config page has no 12-character serial at +0x10`);
    const modeA = u16(config, 0x1c), modeB = u16(config, 0x3c);
    const clamps = Array.from(config.subarray(0x1e, 0x23));
    if (modeA > 1 || modeB > 1 || clamps.some(clamp => (clamp & 7) > 4 || ((clamp >> 3) & 7) > 4)) {
        refuse(`the config page's shutter cells (+0x1C ${modeA}, +0x1E ${clamps.map(c => c.toString(16)).join(" ")}, ` +
            `+0x3C ${modeB}) are out of range: ${version} would replace them with defaults, so the shutter could run backwards`);
    }
    if (u16(config, 0x4e) !== rule.modelCode) {
        refuse(`config +0x4E model code ${u16(config, 0x4e)} is not ${rule.modelCode}: not the sensor ${version} is built for`);
    }
    if (u16(readMeta, 40) !== rule.modelCode) refuse(`the read's firmware 1 trailer model code is not ${rule.modelCode}`);
    log.push(`config ${at(configBase)}: serial ${serial}, shutter polarity +0x1C = ${modeA}, drive cells +0x1E = ` +
        `${clamps.map(c => c.toString(16).padStart(2, "0")).join(" ")}, +0x3C = ${modeB}, model code ${rule.modelCode}: kept as read`);

    // The settings conversion.
    const page = decoded.slice(rule.settingsPage * pageSize, (rule.settingsPage + 1) * pageSize);
    if (isAll(page, 0xff) || isAll(page, 0)) refuse(`settings page ${rule.settingsPage} is blank`);
    if (u16(page, 0) !== rule.pageSignature) {
        refuse(`settings page ${rule.settingsPage} starts ${hex16(u16(page, 0))}, not the command page signature ${hex16(rule.pageSignature)}`);
    }
    if ((u16(page, 2) & 0x600) !== 0x400) refuse(`settings page ${rule.settingsPage} status ${hex16(u16(page, 2))} is not of the main class (0x400)`);
    log.push(`settings: CONVERTED, ${size} -> ${pageSize} bytes: page ${rule.settingsPage} of ${names[0]} as the one page at ${at(settingsBase)}, unchanged`);
    for (const pin of rule.pins) {
        log.push(`settings: +0x${pin.offset.toString(16).toUpperCase()} is ${u16(page, pin.offset)} in the page; ${version} sets it to ` +
            `${pin.value} after every load (${pin.what})`);
    }
    for (let other = 0; other < size / pageSize; other++) {
        if (other === rule.settingsPage) continue;
        const diff = changedRanges(decoded.subarray(other * pageSize, (other + 1) * pageSize), page)
            .map(([from, to]) => `+0x${from.toString(16).toUpperCase()}..+0x${(to - 1).toString(16).toUpperCase()}`);
        log.push(`settings: page ${other} NOT CARRIED (${diff.length ? `differs from page ${rule.settingsPage} at ${diff.join(", ")}` : "the same bytes"}): ${rule.otherPages}`);
    }
    const copy = flash.subarray(region10, region10 + pageSize);
    log.push(`settings: region 10 (${at(region10)}) ${equal(copy, page) ? "equals" : "differs from"} that page (kept as read)`);

    // The calibration the target streams.
    for (const required of rule.required) {
        if (isAll(flash.subarray(required.start, required.start + required.length), 0xff)) {
            refuse(`${required.name} at ${at(required.start)} is erased`);
        }
        log.push(`calibration: ${describeSpan(flash, required)}: kept as read`);
    }
    for (const reported of rule.reported) log.push(`calibration: ${describeSpan(flash, reported)}: kept as read`);

    // The slot trailer.
    const meta = retargetTrailer(readMeta, readFirmware, stock, version, log);
    const problem = slotProblem(entry.length, meta);
    if (problem) refuse(problem);
    const loader = hexBytes(loaderHex);
    if (await firmwareDigest(loader) !== loaderSha256) refuse("the plain-loader bytes do not match their SHA-256");

    // The images: stock first, then each patch.
    const images: { name: string; file: string; firmware: string; image: string }[] = [];
    const files: BinaryFile[] = [];
    const variants = Object.keys(entry.variants).sort((a, b) => Number(b === "stock") - Number(a === "stock"));
    for (const name of variants) {
        let firmware = stock;
        if (name !== "stock") {
            const patch = patches[name];
            if (!patch || patch.stockSha256 !== entry.stockSha256) refuse(`patch ${name} is not for ${version}`);
            firmware = editFirmware(stock, patch.edits, false);
            if (await firmwareDigest(firmware) !== patch.patchedSha256) refuse(`patch ${name} did not give its SHA-256`);
        }
        firmware = editFirmware(firmware, entry.edits, false);
        const digest = await firmwareDigest(firmware);
        if (digest !== entry.variants[name]) refuse(`the ${name} firmware came out ${digest}, not ${entry.variants[name]}`);
        const image = plainImage(flash, loader, plainSlot(firmware, meta), page);
        const fileName = `${version}-${name === "stock" ? "stock" : `patch-${name}`}.bin`;
        if (ownPlain) {
            const outside = changedRanges(ownPlain, image).filter(([from, to]) =>
                !(from >= slotBase && to <= slotEnd) && !(from >= settingsBase && to <= settingsBase + size));
            if (outside.length) refuse(`${fileName} differs from the read's own plain image outside the slot and settings`);
        }
        files.push([fileName, image]);
        images.push({ name, file: fileName, firmware: digest, image: await firmwareDigest(image) });
    }
    if (ownPlain) log.push(`check: each image differs from the read's ${plainFolder}/${source}-stock.bin only in 0x14030000-0x1407FFFF and the settings block`);
    files.push(["README.txt", new TextEncoder().encode(retargetReadme(version, source, entry, rule, images, log, loaderSha256, loader.length, serial))]);
    return { version, source, files, log };
}

function retargetReadme(version: string, source: string, entry: PlainEntry, rule: RetargetRule,
    images: { name: string; file: string; firmware: string; image: string }[], log: string[],
    loaderSha256: string, loaderLength: number, serial: string) {
    const what = (name: string) => name === "stock" ? `stock ${version}` : `bl-jmp patch ${name} (${patchNames[name] ?? version})`;
    const total = headerSize + entry.length;
    const trailerAt = slotBase + ((total | (slotAlign - 1)) + 1) - trailerSize;
    return [
        `Plain-LPC4330 images for firmware ${version}, on the per-unit data of a camera that ran ${source}`,
        "",
        "These 4 MB flash images are for this camera's board after its LPC43S30 is replaced by a plain LPC4330",
        `(no AES engine, no OTP keys). The camera ran ${source}; the images run ${version} instead, with this`,
        `camera's calibration, settings and factory data (serial ${serial}). Built by host/cli/plain4330-retarget.ts.`,
        "",
        ...images.flatMap(({ name, file, firmware, image }) => [
            `${file}: ${what(name)}`,
            `    firmware SHA-256 ${firmware}`,
            `    image SHA-256    ${image}`,
        ]),
        "",
        "Each image is this read's flash.bin with:",
        `- 0x14000000: the plain-loader (${loaderLength} bytes, SHA-256 ${loaderSha256}), which starts`,
        "  the plaintext firmware 1; the encrypted Seek bootloader is gone (its BOOT footer at 0x14003FC0 is kept);",
        `- 0x14030000: firmware 1 (${version}) as a plaintext "PLN1" slot (header with CRC-32, firmware, CODE trailer at`,
        `  ${at(trailerAt)}); firmware 2 and 3 (0x14050000, 0x14070000) erased;`,
        `- 0x141C0000: one plaintext settings page (${version} reads one), the rest of the block erased;`,
        "- every other block as read.",
        "",
        "Per-unit data (what each item is, where it came from, what was done):",
        ...rule.kept.map(([item, where, why]) => `- ${item} (${where}): COPIED as read; ${why}.`),
        ...log.filter(line => /^(settings|config|calibration|trailer)/.test(line)).map(line => `- ${line}`),
        "",
        "Why this pairing is allowed, and what changes:",
        ...rule.evidence,
        "",
        "Checks made on the inputs:",
        ...log.filter(line => /^(firmware|read|check)/.test(line)).map(line => `- ${line}`),
        "",
        `The firmware in every image carries these edits for a chip without AES:`,
        ...entry.edits.map(edit => `- +${edit.offset} ${edit.before} -> ${edit.after}: ${edit.comment ?? ""}`),
        "",
        "USB firmware updates are refused (the last edit): to change the firmware, flash another image.",
        "",
        "Flash a whole image at offset 0 (0x14000000) with a J-Link, for example",
        "tools/jlink/flash.sh <image> 0x14000000, and save a full read of the flash first.",
        "",
        "The settings pages and calibration are this camera's own: use these images on this camera's board only.",
        "",
        `Untested on a real plain LPC4330 and never run on a camera with ${version} (checked in an emulator only).`,
        "The new chip must boot from SPIFI: a new LPC4330 (blank OTP) takes its boot source from P2_9, P2_8, P1_2",
        "and P1_1, and on the HT-201 board they read all high. Pull P2_9, P2_8 and P1_2 low, or program",
        "BOOT_SRC = SPIFI into its OTP: see \"Plain-LPC4330 images\" in docs/tools.md.",
        "",
    ].join("\n");
}
