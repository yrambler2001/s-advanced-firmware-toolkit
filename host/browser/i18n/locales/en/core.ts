/**
 * Namespace `core`, English source: sentences that host/shared makes and
 * the page shows. A key is a core message code (host/shared/message.ts):
 * host/shared gives the page `{ code, params, text }` (the builders are in
 * host/shared/words.ts), and `coreText()` (lib/core-text.ts) renders
 * `core:<code>` with the params. English must render to the `text` word for
 * word: i18n/core-messages.test.ts renders every key here for representative
 * inputs and compares, so the CLI and the page keep saying the same thing in
 * English. Don't reword a template here without rewording host/shared/words.ts,
 * and the other way round.
 *
 * For translators (the `core` namespace):
 * - Every value here is a sentence the CLI also prints in English, and it is
 *   what the page shows as a notice (a refused or failed action), a status
 *   line under a run, or the result of a restore. Translate the sentence;
 *   keep its `{params}`.
 * - Params that arrive ALREADY TRANSLATED:
 *   - an image target: `{target}`. Where the English starts a sentence or
 *     names a row ("Firmware 1", "Main bootloader") it is the label form
 *     (common:target.*); inside a sentence ("Decoding firmware 1…") it is the
 *     sentence form (common:target.*InSentence).
 *   - a nested sentence: `{skipped}` (result.skippedApp) and `{error}`
 *     (the reason a step failed: another key of this namespace when the
 *     failure has a code, else an English message, see below). Each is
 *     already in your language.
 * - Params that stay AS THEY ARE: hex values and addresses (`{addr}`, `{active}`), CRC32
 *   values (`{crc}`, `{actual}`), a byte or block count (`{size}`, `{count}`,
 *   `{total}`, `{index}`, `{number}`, `{received}`, `{length}`, `{written}`), a
 *   variant number (`{variant}`), the image tag (`{magic}`, "CODE" or
 *   "BOOT"), a firmware edit offset (`{offset}`), a USB transfer status
 *   (`{status}`) and a command (`{command}`).
 * - Still English inside a translated sentence: `{error}` when the failure is
 *   a browser or USB stack message (the browser's own text), and what the
 *   device replied (the page shows the device's `error: …` replies as they
 *   are, with no key here).
 * - Capitals: keep the English's. A template that starts lower case is said
 *   inside another sentence; one that starts upper case stands alone.
 * - Names stay English: command names (`read`, `crc`), "CRC32", "SHA-256",
 *   "UTF-8", "CRLF"; the units "KiB" and "MiB" follow the language's own
 *   unit words, as elsewhere on the page.
 *
 * Owner: phase 3 (core messages).
 *
 * See the header of common.ts for the words used all over the page. In this namespace "boot chain" is
 * the blocks the device starts through, "boot block" one of them, "the running app" the app the
 * device is running now (its block is never written), "backup" a file downloaded before a write, and
 * "J-Link" the hardware programmer. There are no firmware slots in this page: "slot 1/2" elsewhere are key slots.
 */

import type { NamespaceMessages } from '../../types';

export default {
  /* ---- flash: offsets and addresses (flash.ts), the flash map and CRC replies ---- */
  'flash.address.invalid': 'Enter a hex flash offset or address.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Use a 64 KiB-aligned offset from 0x000000 to 0x3f0000 or its flash address.',
  'flash.crcReply': 'Unexpected flash CRC reply.',
  'flash.mapUnexpected': 'Unexpected flash map.',
  'flash.mapInvalid': 'Invalid flash map.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Expected a bootloader version reply.',
  'bootloader.startUnconfirmed': 'Unexpected reply. App startup was not confirmed.',
  'app.versionReply': 'Expected an app version reply.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target} requires a 64 KiB block with {size} encoded bytes and 0xff padding.',
  'image.headerBlank': 'The encoded image header is blank.',
  'image.metadataMissing': 'Missing image metadata.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Expected a {magic} trailer for this image. Check the destination and file.',
  'image.encodedExpected': 'Expected an encoded image or a full 64 KiB block.',
  'image.destination': 'Select a write destination.',
  'image.backupRequired': 'An image write requires a backup.',
  'image.fileSize': 'Select a file of 1 to 65,536 bytes.',
  'image.format': 'Select an input format.',
  'image.type': 'Select an image type.',
  'image.encodeSize': 'Choose an image of 1 to 65,024 bytes.',
  'image.variantSize': 'Variant {variant} requires exactly {size} bytes.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'USB device disconnected.',
  'usb.timeout': 'USB transfer timed out.',
  'usb.headerTooLong': 'USB header too long.',
  'usb.lineEnding': 'Expected a CRLF line ending.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Expected vendor interface 0 with bulk endpoints 01 and 81.',
  'usb.sessionStart': 'Could not start USB session.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'USB session synchronization failed.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'USB read failed: {status}.',
  'usb.uploadCancelled': 'USB upload cancelled.',
  'usb.writeFailed': 'USB write failed: {written} of {length} bytes ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command} timed out after {received} of {size} bytes.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Use a single line of at most 127 UTF-8 bytes.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc': 'Missing transfer CRC32. Update the device app to 0.5 or newer.',
  'download.header': 'Unexpected download size or CRC32 header.',
  'download.crcAt': 'CRC mismatch at 0x{addr}.',
  'download.crcFor': 'CRC mismatch for {command}.',
  'download.readCommand': 'Expected a read command.',
  'upload.command': 'Expected an encode command.',
  'upload.size': 'Unexpected upload size.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Choose a file of exactly 65,536 bytes.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'The running app block is read-only.',
  'write.incomplete': 'Incomplete flash block.',
  'write.disconnected': 'Device disconnected before write.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Boot block unlock failed.',
  'write.notReady': 'Expected ready before flash upload.',
  'write.notAcknowledged': 'Unexpected write acknowledgement.',
  'write.uploadCrc': '0x{addr}: upload CRC mismatch before erase. Confirm again to retry.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed': 'Write to 0x{addr} unconfirmed. Verify CRC {crc} before retrying. {error}',
  'write.verifyFailed':
    'Flash write verification failed at 0x{addr}: expected {crc}, got {actual}. Check the block and confirm before retrying.',
  'write.bootLayout': 'Unexpected boot chain layout. Write cancelled.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Choose a raw flash image of exactly 4 MiB (4,194,304 bytes).',
  'restore.incomplete': 'Incomplete flash image.',
  'restore.bootLayout': 'Unexpected boot chain layout.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Stopped at 0x{addr} after {index} of {total} blocks verified. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Unexpected boot chain layout. Backup cancelled.',
  'backup.headerBlank': 'The main bootloader header is blank. Backup cancelled.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Invalid patch bytes.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch': 'Firmware edit mismatch at {offset}. No write attempted.',
  'patch.decodedMismatch':
    'Decoded firmware does not match the image at 0x{addr}. Patching disabled.',
  'patch.changed': 'Firmware changed or does not match. Identify again.',
  'patch.shaFailed': 'Patch result failed SHA-256 verification. No write attempted.',
  'patch.changedBeforeBackup': 'Firmware changed before backup. Identify again.',
  'patch.changedDuringConfirm': 'Firmware changed during confirmation. Identify again.',
  'patch.verifyFailed':
    'Firmware verification failed at 0x{addr}. Check the block before retrying.',
  /** A firmware variant (a combination of options) whose edits are not built or not hash-locked yet. */
  'patch.unavailable': 'That variant is not available yet. No write attempted.',

  /* ---- patchOption, patchChoice, patchVariant, patchEffect, patchNote, patchStatus: firmware options (patches.ts) ----
     A firmware version has a few options, each with two choices (for example "Frame rate": "14 fps" or "18 fps").
     A variant is one choice per option. A capture is one sensor frame; a picture is a frame that is shown; a
     temperature frame is a frame the camera sends to measure temperature and is not shown. */
  /** An option's name, before its two choice buttons. */
  'patchOption.rate': 'Frame rate',
  /** An option's name: how often a temperature frame comes. Its choices are times ("~0.5 s"). */
  'patchOption.tempEvery': 'Temperature frame every',
  /** An option's name: how many captures one temperature frame is made from. Its choices are "2 captures" and "1 capture". */
  'patchOption.tempFrom': 'Temperature frame from',
  /** A choice: frames per second. `{value}` is a number. */
  'patchChoice.fps': '{value} fps',
  /** A choice: about `{value}` seconds. */
  'patchChoice.seconds': '~{value} s',
  /** A choice: a temperature frame made from one capture. */
  'patchChoice.oneCapture': '1 capture',
  /** A choice: `{value}` captures (2). */
  'patchChoice.captures': '{value} captures',
  /** What the original firmware does, next to an option: `{choice}` is a choice's label ("7 fps", "~0.57 s"). */
  'patchChoice.stock': 'stock: {choice}',
  /** One option and its choice in a variant's summary: "Frame rate: 18 fps". */
  'patchVariant.pick': '{option}: {choice}',
  /** A variant's summary: the picks, joined with commas. */
  'patchVariant.summary': '{picks}',
  /** The original firmware, where a variant's summary would be. */
  'patchVariant.stock': 'Stock firmware',
  /** `{ms}` and `{fps}` are numbers with one decimal: the time between two pictures, and pictures per second. */
  'patchEffect.rate': 'A picture every {ms} ms ({fps} a second) between temperature frames.',
  /** The same for firmware without temperature frames. */
  'patchEffect.rateOnly': 'A picture every {ms} ms ({fps} a second).',
  /** `{seconds}`: the interval; `{captures}` (1 or 2) of every `{loop}` captures make the temperature frame; `{lost}`: pictures a second, one decimal. */
  'patchEffect.temperature':
    'A temperature frame every {seconds} s, from {captures} of every {loop} captures. It is not shown: about {lost} fewer pictures a second.',
  'patchEffect.stockTiming': 'Stock capture timing: no temperature offset.',
  /** HT-201 is a camera model: keep it. "Self-temperature reading": the camera's reading of its own temperature. */
  'patchEffect.offset3101':
    "Temperatures read about 0.9 °C higher than stock. Measured on one HT-201: with a shorter pause before each capture, the camera's self-temperature reading comes out lower. Which reading is correct is not known.",
  /** Seek Scan and HT-18 are camera models: keep them. */
  'patchEffect.offset141224':
    "Temperatures read about 0.4 °C higher than stock. Measured on a test board with a Seek Scan's calibration; not measured on an HT-18.",
  /** "Shutter calibrations": the camera closes its shutter to recalibrate; keep the numbers as they are. */
  'patchEffect.shutterLess':
    'Shutter calibrations come a little less often (after 49/113/177/273 captures instead of 33/97/161/257; e.g. every 4.45 s instead of 3.82 s at 25 fps in the first minutes).',
  /** "The app": the program on the phone or computer that shows the picture. "The bench Mac": the computer of the test bench. */
  'patchEffect.fetchWindow':
    'The app has less time to fetch each frame (about 7 ms instead of about 15 ms), so a busy phone or computer loses a few more frames (on the bench Mac, 5-9 in 800).',
  'patchEffect.oneCapture':
    'One more picture per temperature frame; slightly noisier temperatures (stock already uses a single capture for most pixels).',
  /** SDK: the camera maker's software library. Keep the hex address. */
  'patchNote.sdk1412':
    'On a real HT-18 the SDK takes every temperature from the temperature frames (its factory setting at flash 0x14020440 is 5).',
  /** A variant's test status. */
  'patchStatus.unavailable': 'Not available yet',
  /** `{camera}` names the camera or board (data, in English): keep it. */
  'patchStatus.both': 'Tested in the emulator and on a camera ({camera})',
  'patchStatus.emulator': 'Tested in the emulator, not yet on a camera',
  'patchStatus.camera': 'Tested on a camera ({camera})',
  'patchStatus.untested': 'Not tested yet',

  /* ---- settings ---- */
  'settings.empty': 'The settings block is empty. Variant unchanged.',
  'settings.layout': 'Unrecognized settings layout. Variant unchanged.',
  'settings.select': 'Select a settings variant.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Reading block {number} of {total} · 0x{addr}',
  'progress.writingBlock': 'Writing block {number} of {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Decoding {target}…',
  'progress.decodingSettings': 'Decoding settings…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Cancelled. No blocks written.',
  'result.skippedApp': 'Skipped running app at 0x{active}.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'All other blocks already match. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Written and verified: {count} of {total} blocks. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Settings: {error}',
  /** After a quick read, when the firmware is a known version: plain-LPC4330 images (4 MB, for a board whose LPC43S30 was replaced by a plain LPC4330) are in the ZIP's plain-lpc4330/ folder. `{version}` is a firmware version (3.10.1.25); keep plain-lpc4330/. */
  'read.plainAdded': 'Plain-LPC4330 images for firmware {version} added (plain-lpc4330/ in the ZIP).',
  /** After a quick read, when the firmware is not a version the console can build plain-LPC4330 images for: the ZIP has none (the read itself is fine). */
  'read.plainUnknown': 'No plain-LPC4330 images: unknown firmware.',
  /** After a quick read, when building the plain-LPC4330 images failed (the read itself is fine). "notes.txt" is the file name in the ZIP: keep it. */
  'read.plainFailed': 'Plain-LPC4330 images not built. See notes.txt in the ZIP.',
} as const satisfies NamespaceMessages;
