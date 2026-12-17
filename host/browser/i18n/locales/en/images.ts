/**
 * Namespace `images`, English source: the Images tab.
 *
 * Owner: phase 2. Covers `Images` in images.tsx and the WriteForm's labels and confirmations shared with Settings (the settings words are in `settings`).
 *
 * For translators: see the header of common.ts for the words used all over the page. In this namespace the
 * options "Firmware · Key A (slot 1)" and the like name the HARDWARE KEY an image is encoded with: "slot 1" and
 * "slot 2" are KEY slots, never firmware slots. Keep "Key A" / "Key B" and the digits.
 */

import type { NamespaceMessages } from '../../types';

export default {
  /* ---- read ---- */
  /** Heading of the group of read buttons. "decoded" means the image is decoded (decrypted) when read, so the file is readable. */
  'read.title': 'Read image · automatically decoded',
  /**
   * Button: reads the firmware image; the hex address of Firmware 1 follows the label in a `code` tag. Length-sensitive: it shares a row with the two other read buttons on a phone.
   */
  'read.firmware': 'Read firmware',
  /**
   * Button, like `read.firmware`: `{target}` is the main bootloader or the backed-up bootloader in its sentence form ("main bootloader"), already in your language; give it the case a verb "read" takes. Length-sensitive.
   */
  'read.bootloader': 'Read {target}',
  /**
   * The text under the read buttons. `{flash}` is the tab's own name, word for word. "Firmware scans from 0x… then falls back to 0x…": the console looks for a firmware image at the first address and, if there is none, at the second. "plaintext bootloaders" are bootloaders stored unencoded. "firmware 2" and "3" are image targets.
   */
  'read.detail':
    'Firmware scans from 0x{addr}, then falls back to 0x{main}. Use {flash} for raw blocks, including plaintext bootloaders and firmware 2 (0x{second}) and 3 (0x{third}).',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button: copies the main bootloader onto the backed-up bootloader's block. Length-sensitive. */
  'backup.button': 'Back up bootloader',
  /** The text under the button. `{main}` and `{backup}` are hex addresses (the two blocks): keep them. "without decoding" means the copy is the raw block. */
  'backup.detail':
    'Copy the full 64 KiB block from 0x{main} to 0x{backup} without decoding. This replaces the existing backup.',
  /**
   * The confirm dialog's text (the question). `{source}`, `{addr}` are hex addresses and `{crc}` a checksum: keep them. A "jump stub" is the small piece of code in the backed-up bootloader's place that starts the installed app; "the original factory bootloader backup" is what would be replaced.
   */
  'backup.confirm':
    'Copy all 64 KiB from 0x{source} to 0x{addr} (CRC {crc})? This may replace the original factory bootloader backup with a jump stub. The previous backup will download before writing. Keep power connected.',

  /* ---- encode ---- */
  /** Label of the choice list: what kind of image to encode. */
  'encode.label': 'Encode image',
  /**
   * An option: a firmware image encoded with Key A, kept in key slot 1 (the number in brackets is the KEY slot). Translate "Firmware" and "Key" ("slot" as a key slot); keep "A" and "1". Length-sensitive: an option in a narrow list.
   */
  'encode.firmware': 'Firmware · Key A (slot 1)',
  /** An option: a firmware update image, encoded with Key B, kept in key slot 2. Same rules as the one above. Length-sensitive. */
  'encode.update': 'Firmware update · Key B (slot 2)',
  /** An option: a bootloader image encoded with Key A (key slot 1). Same rules. Length-sensitive. */
  'encode.bootloader': 'Bootloader · Key A (slot 1)',
  /** Not visible: the screen-reader name of the file input. A plaintext image is a readable, not yet encoded, image file. */
  'encode.file': 'Plaintext image',
  /** Text under the file input: the allowed file size, 1 to 65,024 bytes (the comma is the English thousands separator: use your language's). */
  'encode.detail': 'Choose a plaintext file of 1–65,024 bytes.',
  /** Button. A verb: turns the chosen plaintext file into an encoded image and downloads it. */
  'encode.submit': 'Encode image',

  /* ---- write (the form is shared with Settings) ---- */
  /** Heading of the write form. */
  'write.heading': 'Write image',
  /** Not visible: the screen-reader name of the destination choice. */
  'write.destination': 'Write destination',
  /** The first option of the destination choice (a prompt, not selectable). */
  'write.chooseDestination': 'Choose a destination',
  /**
   * An option of the destination choice. `{target}` is an image target's label form ("Firmware 1", "Main bootloader"), already in your language; `{addr}` is a hex address.
   */
  'write.destinationOption': '{target} · 0x{addr}',
  /** Not visible: the screen-reader name of the input-format choice. */
  'write.formatLabel': 'Image input format',
  /** The first option of the format choice (a prompt, not selectable). */
  'write.chooseFormat': 'Choose an input format',
  /** An option: the file is plaintext and the console encodes it before writing (on this device, i.e. the connected device does the encoding). */
  'write.plaintext': 'Plaintext · encode on this device',
  /** An option: the file is already encoded, or is a whole 64 KiB flash block. */
  'write.encoded': 'Encoded image or full 64 KiB block',
  /** Not visible: the screen-reader name of the file input. */
  'write.file': 'Image to write',
  /**
   * `{main}` and `{backedUp}` are the two bootloader targets' labels, already in your language; each starts its sentence in English, so give them the nominative. "USB recovery" is the way back into the bootloader over USB.
   */
  'write.detail':
    '{main} replaces the active boot block. A bad write can disable USB recovery. {backedUp} only replaces the backup. Use files for this device and destination, not firmware updates.',
  /** Button: reviews the write (it opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Review image write',
  /**
   * The confirm dialog's heading (with a question mark added) and its confirm button. `{target}` is where the file goes (an image or a settings target): a name a language may decline, give it the case "write" takes. Length-sensitive: it is a button.
   */
  'write.title': 'Write {target}',
  /** The word for `{source}` in `write.confirm`: the file was encoded by the connected device. An adjective for "file". */
  'write.sourceDevice': 'Device-encoded',
  /** The word for `{source}`: the file was already encoded. An adjective for "file". */
  'write.sourcePre': 'Pre-encoded',
  /**
   * The confirm dialog's text. `{source}` is one of the two words above ("Device-encoded"/"Pre-encoded"): if it must agree with "file", rewrite the sentence around it. `{file}` is the chosen file's name in quotes: keep it. `{addr}` hex address, `{crc}` checksum.
   */
  'write.confirm':
    '{source} file: “{file}”. Replace the entire 64 KiB block at 0x{addr} (CRC {crc}). A backup of the current block will download before writing. Keep power connected.',
  /**
   * The same text for an encoded file with a trailer. `{trailer}` is CODE (firmware) or BOOT (bootloader) as the device names it: keep it. The trailer is the tag at the end of the image; "reference metadata" is fixed metadata the console puts in the trailer (it is not read from the device).
   */
  'write.confirmTrailer':
    '{source} file: “{file}”. Replace the entire 64 KiB block at 0x{addr} (CRC {crc}). The {trailer} trailer uses reference metadata. A backup of the current block will download before writing. Keep power connected.',
  /**
   * The confirm dialog's heading and confirm button for the extra question before a boot block is written. "Unlock" = allow writing a block that is part of the boot chain. Length-sensitive.
   */
  'boot.title': 'Unlock boot block',
  /**
   * `{addr}` is a hex address. "The active boot chain" is the blocks the device starts through; "USB recovery" the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'boot.detail':
    '0x{addr} is part of the active boot chain. A bad write can disable USB recovery and require J-Link.',
} as const satisfies NamespaceMessages;
