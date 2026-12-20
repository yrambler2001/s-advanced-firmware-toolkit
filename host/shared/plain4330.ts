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
 *                             the "CODE" trailer (computed: magic, 16 + length, the version's metadata);
 *   0x141C0000              the decoded settings pages, as plaintext, the rest of the block erased;
 *   every other block       as read.
 *
 * The Read adds two images at most: stock, and the variant the camera holds (patches.ts), if it is not stock.
 * Any other available variant is built from a saved Read ZIP with `app patch plain` (host/cli). Each is built
 * from the stock plaintext: a camera that holds a variant is reverted first with its before-bytes. Every
 * entry is hash-locked: plain4330-map.json's stock SHA-256, trailer and each edit's before-bytes, and
 * patch-lock.json's plain-LPC4330 firmware SHA-256 per variant. Unknown firmware gives no images; a known one
 * that cannot be built gives the reason (English, like the rest of the ZIP's text files), and the Read records
 * it in notes.txt.
 * ==================================================================== */
import { blockSize, flashSize } from "./constants.ts";
import { crc32 } from "./crc32.ts";
import type { BinaryFile, Bytes } from "./files.ts";
import { imageTargets, type SettingsVariant } from "./images.ts";
import {
    editFirmware, findVariant, firmwareDigest, firmwareTable, identifyDigest, variantSummary,
    type FirmwareTable, type PatchEdit,
} from "./patches.ts";
import { plainLoaderHex, plainLoaderSha256 } from "./plain-loader.ts";
import definitions from "./plain4330-map.json" with { type: "json" };

export type PlainEntry = {
    length: number;
    stockSha256: string;
    /** The settings variant this version keeps at 0x141C0000 ("1": two 64-byte pages, "2": one). */
    settings: string;
    /** The CODE trailer's 56 bytes after magic and length (version, build name, generation). */
    trailer: string;
    /** The plain-LPC4330 edits, applied after the variant's own edits (their SHA-256s: patch-lock.json). */
    edits: PatchEdit[];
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
    /** `source` is "stock" or the variant key the camera held. */
    | { status: "built"; version: string; source: string; files: BinaryFile[] }
    | { status: "unknown" }
    | { status: "failed"; version: string; reason: string };
export type PlainBuilder = (input: PlainInput) => Promise<PlainResult>;
export type PlainOptions = {
    table?: FirmwareTable; plain?: PlainMap; loaderHex?: string; loaderSha256?: string;
    /** The variants to build ("stock" or keys); by default stock and the camera's own. */
    variants?: string[];
};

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
/** "3.10.1.25-stock.bin", "3.10.1.25-rate-18_temp-every-1s.bin". */
export const variantFile = (version: string, name: string) =>
    `${plainFolder}/${version}-${name.replace(/=/g, "-").replace(/,/g, "_")}.bin`;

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

/**
 * The plain-LPC4330 images for a read: "unknown" for firmware that is not in the tables (or not decoded),
 * "built" with the files for `plain-lpc4330/`, or "failed" with the reason a known firmware's images were not
 * built. (`editFirmware` may still throw a DeviceError; the Read catches that too.)
 */
export async function buildPlainImages(input: PlainInput, {
    table = firmwareTable, plain = plainMap, loaderHex = plainLoaderHex, loaderSha256 = plainLoaderSha256, variants,
}: PlainOptions = {}): Promise<PlainResult> {
    if (!input.firmware) return { status: "unknown" };
    const known = identifyDigest(table, input.firmware.length, await firmwareDigest(input.firmware));
    if (!known || !plain[known.version]) return { status: "unknown" };
    const { version, variant: source } = known;
    const entry = plain[version];
    const firmware = table[version];
    const failed = (reason: string): PlainResult => ({ status: "failed", version, reason });
    if (entry.stockSha256 !== firmware.stockSha256 || entry.length !== firmware.length) return failed("the two tables disagree");
    let stock = input.firmware;
    if (source !== "stock") {
        stock = editFirmware(input.firmware, findVariant(firmware, source)!.edits, true);
        if (await firmwareDigest(stock) !== entry.stockSha256) {
            return failed(`reverting ${source} did not give the stock ${version} firmware`);
        }
    }
    if (input.flash.length !== flashSize) return failed(`flash.bin is ${input.flash.length} bytes, not ${flashSize}`);
    const settingsVariant = entry.settings as SettingsVariant;
    const size = imageTargets[settingsVariant]?.size;
    if (!input.settings || input.variant !== settingsVariant || input.settings.length !== size) {
        return failed(`it needs the decoded settings variant ${settingsVariant} (${size} bytes)` +
            (input.variant ? `, the read gave variant ${input.variant}` : ", the read has none"));
    }
    const loader = hexBytes(loaderHex);
    if (await firmwareDigest(loader) !== loaderSha256) return failed("the plain-loader bytes do not match their SHA-256");
    const trailer = hexBytes(entry.trailer);
    const problem = slotProblem(entry.length, trailer);
    if (problem) return failed(problem);

    const images: PlainImage[] = [];
    const files: BinaryFile[] = [];
    const names = variants ?? ["stock", ...source === "stock" ? [] : [source]];
    for (const name of names) {
        const variant = name === "stock" ? undefined : findVariant(firmware, name);
        if (name !== "stock" && !variant?.available) return failed(`${name} is not an available variant of ${version}`);
        const expected = variant ? variant.plainSha256 : firmware.plainStockSha256;
        if (!expected) return failed(`${name} has no plain-LPC4330 SHA-256 in patch-lock.json`);
        let image = stock;
        if (variant) {
            image = editFirmware(stock, variant.edits, false);
            if (await firmwareDigest(image) !== variant.sha256) return failed(`${name} did not give its SHA-256`);
        }
        image = editFirmware(image, entry.edits, false);
        const digest = await firmwareDigest(image);
        if (digest !== expected) return failed(`the ${name} firmware for ${version} came out ${digest}, not ${expected}`);
        const flash = plainImage(input.flash, loader, plainSlot(image, trailer), input.settings);
        const file = variantFile(version, name);
        files.push([file, flash]);
        images.push({ name, file, firmware: digest, image: await firmwareDigest(flash) });
    }
    const others = firmware.variants.filter(item => item.available && !item.stock && !names.includes(item.key)).map(item => item.key);
    files.push([`${plainFolder}/README.txt`, new TextEncoder().encode(
        plainReadme(version, source, entry, images, loaderSha256, loader.length, table, others))]);
    return { status: "built", version, source, files };
}

type PlainImage = { name: string; file: string; firmware: string; image: string };

function plainReadme(version: string, source: string, entry: PlainEntry, images: PlainImage[], loaderSha256: string,
    loaderLength: number, table: FirmwareTable, others: string[]) {
    const what = (name: string) => name === "stock" ? `stock ${version}`
        : `${version}, ${variantSummary(table[version], name).text} (${name})`;
    const held = source === "stock" ? `the stock ${version} firmware` : `${version} with ${source}, reverted to stock here first`;
    return [
        `Plain-LPC4330 images for firmware ${version}`,
        "",
        "These 4 MB flash images are for this camera's board after its LPC43S30 is replaced by a plain LPC4330",
        "(no AES engine, no OTP keys). bl-jmp's on-device patch apply needs the AES engine, so each variant",
        `comes as its own image. The camera held ${held}. This folder has stock and the camera's own variant.`,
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
        "  firmware 2 and 3 (0x14050000, 0x14070000) erased;",
        "- 0x141C0000: this camera's decoded settings pages, as plaintext;",
        "- every other block as read (calibration, factory data, bl-jmp's blocks).",
        "",
        ...others.length ? [
            "Build another variant's image from this ZIP, without a camera:",
            ...others.map(key => `    npm run --silent app -- patch plain <this ZIP> ${key}`),
            "",
        ] : [],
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
