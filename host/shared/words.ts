/**
 * The sentences host/shared makes and the page shows, as messages (message.ts): a code and params beside the English
 * `text` the CLI and the logs print, word for word as these sentences were before they had a code. The page renders
 * `core:<code>` (host/browser/i18n/locales/en/core.ts); core-messages.test.ts renders every code's template against
 * its `text`, so adding a sentence here means adding its template there and a sample there.
 *
 * Not here, on purpose: what the device replies (`error: …`, shown as it is), what the browser or the USB stack says
 * (a DOMException, shown as it is, or inside a sentence as `{error}`), the USB console's log lines (English) and the
 * CLI's own sentences (host/cli).
 */

import { errorParam } from "./errors.ts";
import { coreMessage, listParam, paramText, targetParam, type CoreMessage, type TargetId } from "./message.ts";

/** The thrown sentences, by what went wrong. Each builder gives the message an error carries (`new DeviceError(message)`). */
export const ERROR_WORDS = {
    /* flash offsets and addresses */
    flashAddressInvalid: () => coreMessage("flash.address.invalid", {}, "Enter a hex flash offset or address."),
    flashAddressRange: () => coreMessage("flash.address.range", {},
        "Use a 64 KiB-aligned offset from 0x000000 to 0x3f0000 or its flash address."),

    /* the bootloader's own replies */
    bootloaderVersionReply: () => coreMessage("bootloader.versionReply", {}, "Expected a bootloader version reply."),
    bootloaderStartUnconfirmed: () => coreMessage("bootloader.startUnconfirmed", {},
        "Unexpected reply. App startup was not confirmed."),

    /* image blocks */
    imageSettingsBlock: (target: TargetId, size: number) => coreMessage("image.settingsBlock",
        { target: targetParam(target, "name"), size },
        `${paramText(targetParam(target, "name"))} requires a 64 KiB block with ${size} encoded bytes and 0xff padding.`),
    imageHeaderBlank: () => coreMessage("image.headerBlank", {}, "The encoded image header is blank."),
    imageMetadataMissing: () => coreMessage("image.metadataMissing", {}, "Missing image metadata."),
    imageTrailerExpected: (magic: string) => coreMessage("image.trailerExpected", { magic },
        `Expected a ${magic} trailer for this image. Check the destination and file.`),
    imageEncodedExpected: () => coreMessage("image.encodedExpected", {},
        "Expected an encoded image or a full 64 KiB block."),
    imageDestination: () => coreMessage("image.destination", {}, "Select a write destination."),
    imageBackupRequired: () => coreMessage("image.backupRequired", {}, "An image write requires a backup."),
    imageFileSize: () => coreMessage("image.fileSize", {}, "Select a file of 1 to 65,536 bytes."),
    imageFormat: () => coreMessage("image.format", {}, "Select an input format."),
    imageType: () => coreMessage("image.type", {}, "Select an image type."),
    imageEncodeSize: () => coreMessage("image.encodeSize", {}, "Choose an image of 1 to 65,024 bytes."),
    variantSize: (variant: string, size: number) => coreMessage("image.variantSize", { variant, size },
        `Variant ${variant} requires exactly ${size} bytes.`),

    /* the USB stack and the shape of a reply */
    usbDisconnected: () => coreMessage("usb.disconnected", {}, "USB device disconnected."),
    usbTimeout: () => coreMessage("usb.timeout", {}, "USB transfer timed out."),
    usbHeaderTooLong: () => coreMessage("usb.headerTooLong", {}, "USB header too long."),
    usbLineEnding: () => coreMessage("usb.lineEnding", {}, "Expected a CRLF line ending."),
    usbInterface: () => coreMessage("usb.interface", {}, "Expected vendor interface 0 with bulk endpoints 01 and 81."),
    usbSessionStart: () => coreMessage("usb.sessionStart", {}, "Could not start USB session."),
    usbSessionSync: () => coreMessage("usb.sessionSync", {}, "USB session synchronization failed."),
    usbReadFailed: (status: string) => coreMessage("usb.readFailed", { status }, `USB read failed: ${status}.`),
    usbUploadCancelled: () => coreMessage("usb.uploadCancelled", {}, "USB upload cancelled."),
    usbWriteFailed: (written: number, length: number, status: string) => coreMessage("usb.writeFailed",
        { written, length, status }, `USB write failed: ${written} of ${length} bytes (${status}).`),
    usbReadTimeout: (command: string, received: number, size: number) => coreMessage("usb.readTimeout",
        { command, received, size }, `${command} timed out after ${received} of ${size} bytes.`),

    /* commands and downloads */
    commandLine: () => coreMessage("command.singleLine", {}, "Use a single line of at most 127 UTF-8 bytes."),
    downloadMissingCrc: () => coreMessage("download.missingCrc", {},
        "Missing transfer CRC32. Update the device app to 0.5 or newer."),
    downloadHeader: () => coreMessage("download.header", {}, "Unexpected download size or CRC32 header."),
    downloadCrcAt: (addr: string) => coreMessage("download.crcAt", { addr }, `CRC mismatch at 0x${addr}.`),
    downloadCrcFor: (command: string) => coreMessage("download.crcFor", { command }, `CRC mismatch for ${command}.`),
    downloadReadCommand: () => coreMessage("download.readCommand", {}, "Expected a read command."),
    flashCrcReply: () => coreMessage("flash.crcReply", {}, "Unexpected flash CRC reply."),

    /* the app's replies */
    appVersionReply: () => coreMessage("app.versionReply", {}, "Expected an app version reply."),
    uploadCommand: () => coreMessage("upload.command", {}, "Expected an encode command."),
    uploadSize: () => coreMessage("upload.size", {}, "Unexpected upload size."),
    flashMapUnexpected: () => coreMessage("flash.mapUnexpected", {}, "Unexpected flash map."),
    flashMapInvalid: () => coreMessage("flash.mapInvalid", {}, "Invalid flash map."),

    /* one block */
    blockFileSize: () => coreMessage("write.fileSize", {}, "Choose a file of exactly 65,536 bytes."),
    blockActiveReadOnly: () => coreMessage("write.activeReadOnly", {}, "The running app block is read-only."),
    blockIncomplete: () => coreMessage("write.incomplete", {}, "Incomplete flash block."),
    writeDisconnected: () => coreMessage("write.disconnected", {}, "Device disconnected before write."),
    writeUnlockFailed: () => coreMessage("write.unlockFailed", {}, "Boot block unlock failed."),
    writeNotReady: () => coreMessage("write.notReady", {}, "Expected ready before flash upload."),
    writeNotAcknowledged: () => coreMessage("write.notAcknowledged", {}, "Unexpected write acknowledgement."),
    writeUploadCrc: (addr: string) => coreMessage("write.uploadCrc", { addr },
        `0x${addr}: upload CRC mismatch before erase. Confirm again to retry.`),
    writeUnconfirmed: (addr: string, crc: string, error: unknown) => {
        const reason = errorParam(error);
        return coreMessage("write.unconfirmed", { addr, crc, error: reason },
            `Write to 0x${addr} unconfirmed. Verify CRC ${crc} before retrying. ${paramText(reason)}`);
    },
    writeVerifyFailed: (addr: string, crc: string, actual: string) => coreMessage("write.verifyFailed",
        { addr, crc, actual },
        `Flash write verification failed at 0x${addr}: expected ${crc}, got ${actual}. Check the block and confirm before retrying.`),
    bootLayoutWrite: () => coreMessage("write.bootLayout", {}, "Unexpected boot chain layout. Write cancelled."),

    /* the whole flash */
    restoreFileSize: () => coreMessage("restore.fileSize", {},
        "Choose a raw flash image of exactly 4 MiB (4,194,304 bytes)."),
    restoreIncomplete: () => coreMessage("restore.incomplete", {}, "Incomplete flash image."),
    restoreBootLayout: () => coreMessage("restore.bootLayout", {}, "Unexpected boot chain layout."),
    restoreStopped: (addr: string, index: number, total: number, error: unknown) => {
        const reason = errorParam(error);
        return coreMessage("restore.stopped", { addr, index, total, error: reason },
            `Stopped at 0x${addr} after ${index} of ${total} blocks verified. ${paramText(reason)}`);
    },

    /* the main bootloader's backup */
    backupBootLayout: () => coreMessage("backup.bootLayout", {}, "Unexpected boot chain layout. Backup cancelled."),
    backupHeaderBlank: () => coreMessage("backup.headerBlank", {}, "The main bootloader header is blank. Backup cancelled."),

    /* firmware patches */
    patchBytes: () => coreMessage("patch.bytes", {}, "Invalid patch bytes."),
    patchEditMismatch: (offset: string) => coreMessage("patch.editMismatch", { offset },
        `Firmware edit mismatch at ${offset}. No write attempted.`),
    patchDecodedMismatch: (addr: string) => coreMessage("patch.decodedMismatch", { addr },
        `Decoded firmware does not match the image at 0x${addr}. Patching disabled.`),
    patchChanged: () => coreMessage("patch.changed", {}, "Firmware changed or does not match. Identify again."),
    patchShaFailed: () => coreMessage("patch.shaFailed", {}, "Patch result failed SHA-256 verification. No write attempted."),
    patchChangedBeforeBackup: () => coreMessage("patch.changedBeforeBackup", {}, "Firmware changed before backup. Identify again."),
    patchChangedDuringConfirm: () => coreMessage("patch.changedDuringConfirm", {},
        "Firmware changed during confirmation. Identify again."),
    patchVerifyFailed: (addr: string) => coreMessage("patch.verifyFailed", { addr },
        `Firmware verification failed at 0x${addr}. Check the block before retrying.`),
    patchUnavailable: () => coreMessage("patch.unavailable", {}, "That variant is not available yet. No write attempted."),

    /* settings */
    settingsEmpty: () => coreMessage("settings.empty", {}, "The settings block is empty. Variant unchanged."),
    settingsLayout: () => coreMessage("settings.layout", {}, "Unrecognized settings layout. Variant unchanged."),
    settingsSelect: () => coreMessage("settings.select", {}, "Select a settings variant."),
};

/** The status lines a long run gives its `progress` callback. */
export const PROGRESS_WORDS = {
    readingBlock: (number: number, total: number, addr: string) => coreMessage("progress.readingBlock",
        { number, total, addr }, `Reading block ${number} of ${total} · 0x${addr}`),
    writingBlock: (number: number, total: number, addr: string) => coreMessage("progress.writingBlock",
        { number, total, addr }, `Writing block ${number} of ${total} · 0x${addr}`),
    /** `target` is an image target of the quick read; its words are lower case ("firmware 1"). */
    decoding: (target: TargetId) => coreMessage("progress.decoding", { target: targetParam(target) },
        `Decoding ${paramText(targetParam(target))}…`),
    decodingSettings: () => coreMessage("progress.decodingSettings", {}, "Decoding settings…"),
};

/** What a run says when it ends or when a part of it fails (a partial quick read). */
export const RESULT_WORDS = {
    cancelled: () => coreMessage("result.cancelled", {}, "Cancelled. No blocks written."),
    skippedApp: (active: string) => coreMessage("result.skippedApp", { active }, `Skipped running app at 0x${active}.`),
    allMatch: (skipped: CoreMessage) => coreMessage("result.allMatch", { skipped },
        `All other blocks already match. ${skipped.text}`),
    written: (count: number, total: number, skipped: CoreMessage) => coreMessage("result.written",
        { count, total, skipped }, `Written and verified: ${count} of ${total} blocks. ${skipped.text}`),
    /** A part of the quick read that failed: `target` is firmware or the main bootloader. */
    readFailed: (target: TargetId, error: unknown) => {
        const reason = errorParam(error);
        return coreMessage("read.failed", { target: targetParam(target, "name"), error: reason },
            `${paramText(targetParam(target, "name"))}: ${paramText(reason)}`);
    },
    readSettingsFailed: (error: unknown) => {
        const reason = errorParam(error);
        return coreMessage("read.settingsFailed", { error: reason }, `Settings: ${paramText(reason)}`);
    },
    /** The quick read's plain-LPC4330 images (host/shared/plain4330.ts): added, skipped or not built. */
    plainAdded: (version: string) => coreMessage("read.plainAdded", { version },
        `Plain-LPC4330 images for firmware ${version} added (plain-lpc4330/ in the ZIP).`),
    plainUnknown: () => coreMessage("read.plainUnknown", {}, "No plain-LPC4330 images: unknown firmware."),
    plainFailed: () => coreMessage("read.plainFailed", {}, "Plain-LPC4330 images not built. See notes.txt in the ZIP."),
};

/* Firmware 1's options (host/shared/patches.ts): the names of options and choices, a variant's description and its
   test status. patch-options.json names an option, an effect and a note by the keys of these three tables. */
const PATCH_OPTIONS: Readonly<Record<string, () => CoreMessage>> = {
    rate: () => coreMessage("patchOption.rate", {}, "Frame rate"),
    tempEvery: () => coreMessage("patchOption.tempEvery", {}, "Temperature frame every"),
    tempFrom: () => coreMessage("patchOption.tempFrom", {}, "Temperature frame from"),
};
const PATCH_EFFECTS: Readonly<Record<string, () => CoreMessage>> = {
    stockTiming: () => coreMessage("patchEffect.stockTiming", {}, "Stock capture timing: no temperature offset."),
    offset3101: () => coreMessage("patchEffect.offset3101", {},
        "Temperatures read about 0.9 °C higher than stock. Measured on one HT-201: with a shorter pause before each capture, " +
        "the camera's self-temperature reading comes out lower. Which reading is correct is not known."),
    offset141224: () => coreMessage("patchEffect.offset141224", {},
        "Temperatures read about 0.4 °C higher than stock. Measured on a test board with a Seek Scan's calibration; not measured on an HT-18."),
    shutterLess: () => coreMessage("patchEffect.shutterLess", {},
        "Shutter calibrations come a little less often (after 49/113/177/273 captures instead of 33/97/161/257; " +
        "e.g. every 4.45 s instead of 3.82 s at 25 fps in the first minutes)."),
    fetchWindow: () => coreMessage("patchEffect.fetchWindow", {},
        "The app has less time to fetch each frame (about 7 ms instead of about 15 ms), so a busy phone or computer " +
        "loses a few more frames (on the bench Mac, 5-9 in 800)."),
    oneCapture: () => coreMessage("patchEffect.oneCapture", {},
        "One more picture per temperature frame; slightly noisier temperatures (stock already uses a single capture for most pixels)."),
};
const PATCH_NOTES: Readonly<Record<string, () => CoreMessage>> = {
    sdk1412: () => coreMessage("patchNote.sdk1412", {},
        "On a real HT-18 the SDK takes every temperature from the temperature frames (its factory setting at flash 0x14020440 is 5)."),
};
/** A code patch-options.json names but this file does not know: its key, as it is. */
const unknownWord = (kind: string, key: string) => coreMessage(`${kind}.${key}`, {}, key);

export const PATCH_WORDS = {
    option: (name: string) => PATCH_OPTIONS[name]?.() ?? unknownWord("patchOption", name),
    effect: (name: string) => PATCH_EFFECTS[name]?.() ?? unknownWord("patchEffect", name),
    note: (name: string) => PATCH_NOTES[name]?.() ?? unknownWord("patchNote", name),
    known: { options: Object.keys(PATCH_OPTIONS), effects: Object.keys(PATCH_EFFECTS), notes: Object.keys(PATCH_NOTES) },
    /** A choice's label; `value` is already written as the rows show it ("0.5", "18"). */
    choice: (kind: "fps" | "seconds" | "captures", value: string) =>
        kind === "fps" ? coreMessage("patchChoice.fps", { value }, `${value} fps`)
            : kind === "seconds" ? coreMessage("patchChoice.seconds", { value }, `~${value} s`)
                : value === "1" ? coreMessage("patchChoice.oneCapture", {}, "1 capture")
                    : coreMessage("patchChoice.captures", { value }, `${value} captures`),
    stock: (choice: CoreMessage) => coreMessage("patchChoice.stock", { choice }, `stock: ${choice.text}`),
    pick: (option: CoreMessage, choice: CoreMessage) => coreMessage("patchVariant.pick", { option, choice },
        `${option.text}: ${choice.text}`),
    summary: (picks: CoreMessage[]) => coreMessage("patchVariant.summary", { picks: listParam(picks, "comma") },
        picks.map(pick => pick.text).join(", ")),
    stockFirmware: () => coreMessage("patchVariant.stock", {}, "Stock firmware"),
    /** `ms` and `fps` are already written with one decimal. */
    rate: (ms: string, fps: string, temperature: boolean) => temperature
        ? coreMessage("patchEffect.rate", { ms, fps }, `A picture every ${ms} ms (${fps} a second) between temperature frames.`)
        : coreMessage("patchEffect.rateOnly", { ms, fps }, `A picture every ${ms} ms (${fps} a second).`),
    temperature: (seconds: string, captures: number, loop: number, lost: string) => coreMessage("patchEffect.temperature",
        { seconds, captures, loop, lost },
        `A temperature frame every ${seconds} s, from ${captures} of every ${loop} captures. ` +
        `It is not shown: about ${lost} fewer pictures a second.`),
    unavailable: () => coreMessage("patchStatus.unavailable", {}, "Not available yet"),
    testedBoth: (camera: string) => coreMessage("patchStatus.both", { camera }, `Tested in the emulator and on a camera (${camera})`),
    testedEmulator: () => coreMessage("patchStatus.emulator", {}, "Tested in the emulator, not yet on a camera"),
    testedCamera: (camera: string) => coreMessage("patchStatus.camera", { camera }, `Tested on a camera (${camera})`),
    untested: () => coreMessage("patchStatus.untested", {}, "Not tested yet"),
};
