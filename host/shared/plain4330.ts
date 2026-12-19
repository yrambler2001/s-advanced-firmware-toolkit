/* ==================================================================== *
 * Plain-LPC4330 images: what the Read ZIP adds in `plain-lpc4330/` for known firmware.
 *
 * The target is this camera's own board after its LPC43S30 (AES engine, per-chip OTP keys) is replaced by a
 * plain LPC4330. There the boot ROM cannot decrypt the Seek bootloader, and the firmware cannot decrypt its
 * slot or its settings. So each image is the read's flash.bin with
 *
 *   block 0 (0x14000000)    the plain-loader (firmware/bootloader/plain), BOOT footer at 0x3FC0 kept;
 *   0x14030000..0x1407FFFF  firmware 2 and 3 erased; firmware 1 a plaintext slot:
 *                             header 25 00 <chunks u16 LE> "PLN1" <CRC-32 u32 LE> FF FF FF FF,
 *                             the decrypted firmware (with this version's plain-LPC4330 edits),
 *                             the "CODE" trailer (computed: magic, 16 + length, the version's metadata,
 *                             or the read's own firmware 1 metadata for a version the table has none for);
 *   0x141C0000              the decoded settings pages, as plaintext, the rest of the block erased;
 *   every other block       as read.
 *
 * One image per known variant of the version (stock and each bl-jmp patch for it), built from the stock
 * plaintext: a camera that holds a patched build is reverted first with the patch's before-bytes. Every
 * entry of plain4330-map.json is hash-locked: the stock SHA-256, each edit's before-bytes and each variant's
 * resulting firmware SHA-256. Unknown firmware gives no images; a known one that cannot be built gives the
 * reason (English, like the rest of the ZIP's text files), and the Read records it in notes.txt.
 * ==================================================================== */
import { blockSize, flashSize } from "./constants.ts";
import { crc32 } from "./crc32.ts";
import type { BinaryFile, Bytes } from "./files.ts";
import { imageTargets, type SettingsVariant } from "./images.ts";
import { editFirmware, firmwareDigest, patchMap, patchNames, type PatchEdit, type PatchMap } from "./patches.ts";
import { plainLoaderHex, plainLoaderSha256 } from "./plain-loader.ts";
import definitions from "./plain4330-map.json" with { type: "json" };

export type PlainEntry = {
    length: number;
    stockSha256: string;
    /** The settings variant this version keeps at 0x141C0000 ("1": two 64-byte pages, "2": one). */
    settings: string;
    /**
     * The CODE trailer's 56 bytes after magic and length (time, version, build name, generation), copied from a
     * camera's slot. Without it (no dump of that version to copy from) the builder takes the read's own firmware 1
     * trailer, which must say this version (`readTrailer`).
     */
    trailer?: string;
    /** The plain-LPC4330 edits, applied after the variant's own patch. */
    edits: PatchEdit[];
    /** Variant ("stock" or a patch-map id) -> the firmware SHA-256 the image carries. */
    variants: Record<string, string>;
};
export type PlainMap = Record<string, PlainEntry>;
export const plainMap: PlainMap = definitions;

export const plainFolder = "plain-lpc4330";
export const plainNotes = "notes.txt";

export interface PlainInput {
    /** flash.bin, 4 MB. */
    flash: Bytes;
    /** firmware.bin: the decoded firmware 1, if the read decoded it. */
    firmware?: Bytes;
    /** settings-N-decoded.bin, if the read decoded it, and its variant. */
    settings?: Bytes;
    variant?: SettingsVariant;
}
export type PlainResult =
    /** `source` is "stock" or the patch-map id the camera held. */
    | { status: "built"; version: string; source: string; files: BinaryFile[] }
    | { status: "unknown" }
    | { status: "failed"; version: string; reason: string };
export type PlainBuilder = (input: PlainInput) => Promise<PlainResult>;

const slotBase = 0x30000;
const slotEnd = 0x80000;            // firmware 1, 2 and 3 (0x14030000..0x1407FFFF)
const settingsBase = 0x1c0000;
const bootFooter = 0x3fc0;
const headerSize = 16;
const trailerSize = 64;
const slotAlign = 0x4000;
const imageLimit = 0x1c000;

const hexBytes = (hex: string) => Uint8Array.from(hex.match(/../g) ?? [], pair => parseInt(pair, 16));
const ascii = (data: Uint8Array) => String.fromCharCode(...data);
const variantFile = (version: string, name: string) =>
    `${plainFolder}/${version}-${name === "stock" ? "stock" : `patch-${name}`}.bin`;

/** Why the loader would refuse a slot of this length and trailer metadata, or null. */
export function slotProblem(length: number, trailer: Bytes) {
    const total = headerSize + length;
    const span = (total | (slotAlign - 1)) + 1;
    if (!length || length % 512 || total >= imageLimit || total > span - trailerSize) {
        return `a ${length}-byte firmware does not fit a plaintext slot`;
    }
    if (trailer.length !== trailerSize - 8) return "the trailer metadata is not 56 bytes";
    let generation = trailer[42] | (trailer[43] << 8);
    let parity = 0;
    for (; generation; generation &= generation - 1) parity ^= 1;
    return parity ? "the trailer's generation has odd parity: the loader would skip the slot" : null;
}

/**
 * The read's own CODE-trailer metadata for firmware 1 (the 56 bytes after magic and length), or why it cannot be
 * used: the trailer must sit where a `length`-byte slot puts it, give 16 + length, and carry `version` in its
 * version bytes (+4..+7: major, minor, patch, build, as the firmware's own header word at +0x20C).
 */
export function readTrailer(flash: Bytes, length: number, version: string): Bytes | string {
    const total = headerSize + length;
    const at = slotBase + ((total | (slotAlign - 1)) + 1) - trailerSize;
    const where = `0x${(0x14000000 + at).toString(16)}`;
    if (at + trailerSize > flash.length) return `the read has no firmware 1 trailer at ${where}`;
    const view = new DataView(flash.buffer, flash.byteOffset, flash.byteLength);
    if (ascii(flash.subarray(at, at + 4)) !== "CODE" || view.getUint32(at + 4, true) !== total) {
        return `the read's firmware 1 has no CODE trailer for ${total} bytes at ${where}`;
    }
    const meta = flash.slice(at + 8, at + trailerSize);
    const parts = version.split(".").map(Number);
    if (parts.length !== 4 || parts.some((part, index) => meta[4 + index] !== part)) {
        return `the firmware 1 trailer at ${where} is not for ${version}`;
    }
    return meta;
}

/** The plaintext slot for firmware 1: header, payload, trailer (`slotProblem` must be null). */
export function plainSlot(firmware: Bytes, trailer: Bytes) {
    const total = headerSize + firmware.length;
    const span = (total | (slotAlign - 1)) + 1;
    const slot = new Uint8Array(span).fill(0xff);
    const view = new DataView(slot.buffer);
    slot.set([0x25, 0x00]);
    view.setUint16(2, firmware.length / 512, true);
    slot.set(new TextEncoder().encode("PLN1"), 4);
    view.setUint32(8, parseInt(crc32(firmware), 16), true);
    slot.set(firmware, headerSize);
    slot.set(new TextEncoder().encode("CODE"), span - trailerSize);
    view.setUint32(span - trailerSize + 4, total, true);
    slot.set(trailer, span - trailerSize + 8);
    return slot;
}

/** One 4 MB image: the read's flash with the loader, the plaintext slot and the plaintext settings. */
export function plainImage(flash: Bytes, loader: Bytes, slot: Bytes, settings: Bytes) {
    const image = flash.slice();
    const footer = flash.slice(bootFooter, bootFooter + trailerSize);
    image.fill(0xff, 0, blockSize);
    image.set(loader);
    image.fill(0xff, 0x20, Math.min(loader.length, 0x400));
    if (ascii(footer.subarray(0, 4)) === "BOOT") image.set(footer, bootFooter);
    image.fill(0xff, slotBase, slotEnd);
    image.set(slot, slotBase);
    image.fill(0xff, settingsBase, settingsBase + blockSize);
    image.set(settings, settingsBase);
    return image;
}

/** The known entry and variant a decoded firmware is, or null. */
export async function identifyPlain(firmware: Bytes, table: PlainMap = plainMap, patches: PatchMap = patchMap) {
    const digest = await firmwareDigest(firmware);
    for (const [version, entry] of Object.entries(table)) {
        if (entry.length !== firmware.length) continue;
        if (digest === entry.stockSha256) return { version, entry, source: "stock", digest };
        for (const id of Object.keys(entry.variants)) {
            const patch = patches[id];
            if (patch && patch.stockSha256 === entry.stockSha256 && patch.patchedSha256 === digest) {
                return { version, entry, source: id, digest };
            }
        }
    }
    return null;
}

/**
 * The plain-LPC4330 images for a read: "unknown" for firmware that is not in `table` (or not decoded), "built"
 * with the files for `plain-lpc4330/`, or "failed" with the reason a known firmware's images were not built.
 * (`editFirmware` may still throw a DeviceError; the Read catches that too.)
 */
export async function buildPlainImages(input: PlainInput, table: PlainMap = plainMap, patches: PatchMap = patchMap,
    loaderHex = plainLoaderHex, loaderSha256 = plainLoaderSha256): Promise<PlainResult> {
    if (!input.firmware) return { status: "unknown" };
    const known = await identifyPlain(input.firmware, table, patches);
    if (!known) return { status: "unknown" };
    const { version, entry, source } = known;
    const failed = (reason: string): PlainResult => ({ status: "failed", version, reason });
    let stock = input.firmware;
    if (source !== "stock") {
        stock = editFirmware(input.firmware, patches[source].edits, true);
        if (await firmwareDigest(stock) !== entry.stockSha256) {
            return failed(`reverting patch ${source} did not give the stock ${version} firmware`);
        }
    }
    if (input.flash.length !== flashSize) return failed(`flash.bin is ${input.flash.length} bytes, not ${flashSize}`);
    const variant = entry.settings as SettingsVariant;
    const size = imageTargets[variant]?.size;
    if (!input.settings || input.variant !== variant || input.settings.length !== size) {
        return failed(`it needs the decoded settings variant ${variant} (${size} bytes)` +
            (input.variant ? `, the read gave variant ${input.variant}` : ", the read has none"));
    }
    const loader = hexBytes(loaderHex);
    if (await firmwareDigest(loader) !== loaderSha256) return failed("the plain-loader bytes do not match their SHA-256");
    const trailer = entry.trailer ? hexBytes(entry.trailer) : readTrailer(input.flash, entry.length, version);
    if (typeof trailer === "string") return failed(trailer);
    const problem = slotProblem(entry.length, trailer);
    if (problem) return failed(problem);

    const images: { name: string; file: string; firmware: string; image: string }[] = [];
    const files: BinaryFile[] = [];
    // Stock first, then the patches (JSON objects list integer-like keys first).
    const names = Object.keys(entry.variants).sort((a, b) => Number(b === "stock") - Number(a === "stock"));
    for (const name of names) {
        const expected = entry.variants[name];
        let firmware = stock;
        if (name !== "stock") {
            const patch = patches[name];
            if (!patch || patch.stockSha256 !== entry.stockSha256) return failed(`patch ${name} is not for ${version}`);
            firmware = editFirmware(stock, patch.edits, false);
            if (await firmwareDigest(firmware) !== patch.patchedSha256) return failed(`patch ${name} did not give its SHA-256`);
        }
        firmware = editFirmware(firmware, entry.edits, false);
        const digest = await firmwareDigest(firmware);
        if (digest !== expected) return failed(`the ${name} firmware for ${version} came out ${digest}, not ${expected}`);
        const image = plainImage(input.flash, loader, plainSlot(firmware, trailer), input.settings);
        const file = variantFile(version, name);
        files.push([file, image]);
        images.push({ name, file, firmware: digest, image: await firmwareDigest(image) });
    }
    files.push([`${plainFolder}/README.txt`, new TextEncoder().encode(plainReadme(version, source, entry, images, loaderSha256, loader.length))]);
    return { status: "built", version, source, files };
}

function plainReadme(version: string, source: string, entry: PlainEntry,
    images: { name: string; file: string; firmware: string; image: string }[], loaderSha256: string, loaderLength: number) {
    const what = (name: string) => name === "stock" ? `stock ${version}` : `bl-jmp patch ${name} (${patchNames[name] ?? version})`;
    const held = source === "stock" ? `the stock ${version} firmware` : `${version} with bl-jmp patch ${source}, reverted to stock here first`;
    return [
        `Plain-LPC4330 images for firmware ${version}`,
        "",
        "These 4 MB flash images are for this camera's board after its LPC43S30 is replaced by a plain LPC4330",
        "(no AES engine, no OTP keys). bl-jmp's on-device patch apply needs the AES engine, so each patch for",
        `this version comes as its own image. The camera held ${held}.`,
        "",
        ...images.flatMap(({ name, file, firmware, image }) => [
            `${file.slice(plainFolder.length + 1)}: ${what(name)}`,
            `    firmware SHA-256 ${firmware}`,
            `    image SHA-256    ${image}`,
        ]),
        "",
        "Each image is this read's flash.bin with:",
        `- 0x14000000: the plain-loader (${loaderLength} bytes, SHA-256 ${loaderSha256}), which starts`,
        "  the plaintext firmware 1; the encrypted Seek bootloader is gone (its BOOT footer at 0x14003FC0 is kept);",
        "- 0x14030000: firmware 1 as a plaintext \"PLN1\" slot (header with CRC-32, firmware, CODE trailer);",
        ...(entry.trailer ? [] : ["  the CODE trailer's metadata is this camera's own, copied from the read's firmware 1;"]),
        "  firmware 2 and 3 (0x14050000, 0x14070000) erased;",
        "- 0x141C0000: this camera's decoded settings pages, as plaintext;",
        "- every other block as read (calibration, factory data, bl-jmp's blocks).",
        "",
        "The firmware in every image carries these edits for a chip without AES:",
        ...entry.edits.map(edit => `- +${edit.offset} ${edit.before} -> ${edit.after}: ${edit.comment ?? ""}`),
        "",
        "USB firmware updates are refused (the last edit): to change the firmware, flash another image.",
        "",
        "Flash a whole image at offset 0 (0x14000000) with a J-Link, for example",
        "tools/jlink/flash.sh <image> 0x14000000, and save a full read of the flash first.",
        "",
        "The settings pages and calibration are this camera's own: use these images on this camera's board only.",
        "",
        "Untested on a real plain LPC4330 (checked in an emulator only). The new chip must boot from SPIFI: on the",
        "HT-201 board the boot pins read all high, which a new LPC4330 (blank OTP) cannot boot from. Pull P2_9, P2_8",
        "and P1_2 low, or program BOOT_SRC = SPIFI into its OTP: see \"Plain-LPC4330 images\" in docs/tools.md.",
        "",
    ].join("\n");
}
