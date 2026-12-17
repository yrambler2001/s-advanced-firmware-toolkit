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
 */

import type { NamespaceMessages } from '../../types';

export default {
  /* ---- flash: offsets and addresses (flash.ts), the flash map and CRC replies ---- */
  'flash.address.invalid': 'Enter a hex flash offset or address.',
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
  'usb.interface': 'Expected vendor interface 0 with bulk endpoints 01 and 81.',
  'usb.sessionStart': 'Could not start USB session.',
  'usb.sessionSync': 'USB session synchronization failed.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'USB read failed: {status}.',
  'usb.uploadCancelled': 'USB upload cancelled.',
  'usb.writeFailed': 'USB write failed: {written} of {length} bytes ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command} timed out after {received} of {size} bytes.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Use a single line of at most 127 UTF-8 bytes.',
  'download.missingCrc': 'Missing transfer CRC32. Update the device app to 0.5 or newer.',
  'download.header': 'Unexpected download size or CRC32 header.',
  'download.crcAt': 'CRC mismatch at 0x{addr}.',
  'download.crcFor': 'CRC mismatch for {command}.',
  'download.readCommand': 'Expected a read command.',
  'upload.command': 'Expected an encode command.',
  'upload.size': 'Unexpected upload size.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Choose a file of exactly 65,536 bytes.',
  'write.activeReadOnly': 'The running app block is read-only.',
  'write.incomplete': 'Incomplete flash block.',
  'write.disconnected': 'Device disconnected before write.',
  'write.unlockFailed': 'Boot block unlock failed.',
  'write.notReady': 'Expected ready before flash upload.',
  'write.notAcknowledged': 'Unexpected write acknowledgement.',
  'write.uploadCrc': '0x{addr}: upload CRC mismatch before erase. Confirm again to retry.',
  /** `{error}` is what went wrong while the write was being checked (a code of this namespace, or the browser's own text). */
  'write.unconfirmed': 'Write to 0x{addr} unconfirmed. Verify CRC {crc} before retrying. {error}',
  'write.verifyFailed':
    'Flash write verification failed at 0x{addr}: expected {crc}, got {actual}. Check the block and confirm before retrying.',
  'write.bootLayout': 'Unexpected boot chain layout. Write cancelled.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Choose a raw flash image of exactly 4 MiB (4,194,304 bytes).',
  'restore.incomplete': 'Incomplete flash image.',
  'restore.bootLayout': 'Unexpected boot chain layout.',
  'restore.stopped': 'Stopped at 0x{addr} after {index} of {total} blocks verified. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Unexpected boot chain layout. Backup cancelled.',
  'backup.headerBlank': 'The main bootloader header is blank. Backup cancelled.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Invalid patch bytes.',
  'patch.editMismatch': 'Firmware edit mismatch at {offset}. No write attempted.',
  'patch.decodedMismatch':
    'Decoded firmware does not match the image at 0x{addr}. Patching disabled.',
  'patch.changed': 'Firmware changed or does not match. Identify again.',
  'patch.shaFailed': 'Patch result failed SHA-256 verification. No write attempted.',
  'patch.changedBeforeBackup': 'Firmware changed before backup. Identify again.',
  'patch.changedDuringConfirm': 'Firmware changed during confirmation. Identify again.',
  'patch.verifyFailed':
    'Firmware verification failed at 0x{addr}. Check the block before retrying.',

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
  'result.written': 'Written and verified: {count} of {total} blocks. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Settings: {error}',
} as const satisfies NamespaceMessages;
