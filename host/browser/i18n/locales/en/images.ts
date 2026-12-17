/**
 * Namespace `images`, English source: the Images tab.
 *
 * Owner: phase 2. Covers `Images` in images.tsx and the WriteForm's labels and confirmations shared with Settings (the settings words are in `settings`).
 */

import type { NamespaceMessages } from '../../types';

export default {
  /* ---- read ---- */
  'read.title': 'Read image · automatically decoded',
  /** Button, with the hex address after it. */
  'read.firmware': 'Read firmware',
  /** Button, with the hex address after it: `{target}` is the main or the backed-up bootloader. */
  'read.bootloader': 'Read {target}',
  /** `{flash}` is app:tab.flash, the tab's own word. `{addr}` and the other hex values are addresses: keep them as they are. */
  'read.detail':
    'Firmware scans from 0x{addr}, then falls back to 0x{main}. Use {flash} for raw blocks, including plaintext bootloaders and firmware 2 (0x{second}) and 3 (0x{third}).',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button. */
  'backup.button': 'Back up bootloader',
  'backup.detail':
    'Copy the full 64 KiB block from 0x{main} to 0x{backup} without decoding. This replaces the existing backup.',
  /** The confirm dialog's text; `{source}` and `{addr}` are hex addresses and `{crc}` a checksum. */
  'backup.confirm':
    'Copy all 64 KiB from 0x{source} to 0x{addr} (CRC {crc})? This may replace the original factory bootloader backup with a jump stub. The previous backup will download before writing. Keep power connected.',

  /* ---- encode ---- */
  /** Label of the choice. */
  'encode.label': 'Encode image',
  'encode.firmware': 'Firmware · Key A (slot 1)',
  'encode.update': 'Firmware update · Key B (slot 2)',
  'encode.bootloader': 'Bootloader · Key A (slot 1)',
  /** The file input's accessible name. */
  'encode.file': 'Plaintext image',
  'encode.detail': 'Choose a plaintext file of 1–65,024 bytes.',
  /** Button. */
  'encode.submit': 'Encode image',

  /* ---- write (the form is shared with Settings) ---- */
  'write.heading': 'Write image',
  /** The destination choice's accessible name. */
  'write.destination': 'Write destination',
  'write.chooseDestination': 'Choose a destination',
  /** An option: `{target}` is the target's name, `{addr}` its hex address. */
  'write.destinationOption': '{target} · 0x{addr}',
  'write.formatLabel': 'Image input format',
  'write.chooseFormat': 'Choose an input format',
  'write.plaintext': 'Plaintext · encode on this device',
  'write.encoded': 'Encoded image or full 64 KiB block',
  /** The file input's accessible name. */
  'write.file': 'Image to write',
  /** `{main}` and `{backedUp}` are the two bootloader targets' names (a name starting the sentence). */
  'write.detail':
    '{main} replaces the active boot block. A bad write can disable USB recovery. {backedUp} only replaces the backup. Use files for this device and destination, not firmware updates.',
  /** Button. */
  'write.submit': 'Review image write',
  /** The confirm dialog's heading and confirm button: `{target}` is where the file is written (an image or a settings target). */
  'write.title': 'Write {target}',
  /** The words for `{source}` below: where the file was encoded. */
  'write.sourceDevice': 'Device-encoded',
  'write.sourcePre': 'Pre-encoded',
  /** The confirm dialog's text. `{file}` is the file's name, `{addr}` and `{crc}` hex values; `{source}` is one of the two words above. */
  'write.confirm':
    '{source} file: “{file}”. Replace the entire 64 KiB block at 0x{addr} (CRC {crc}). A backup of the current block will download before writing. Keep power connected.',
  /** The same text for a file with a trailer: `{trailer}` is its kind (CODE or BOOT, as the device names it). */
  'write.confirmTrailer':
    '{source} file: “{file}”. Replace the entire 64 KiB block at 0x{addr} (CRC {crc}). The {trailer} trailer uses reference metadata. A backup of the current block will download before writing. Keep power connected.',
  /** The confirm dialog's heading and confirm button for the extra question before a boot block is written; `{addr}` is a hex address. */
  'boot.title': 'Unlock boot block',
  'boot.detail':
    '0x{addr} is part of the active boot chain. A bad write can disable USB recovery and require J-Link.',
} as const satisfies NamespaceMessages;
