/**
 * Namespace `flash`, English source: the Flash tab.
 *
 * Owner: phase 2. Covers `Flash` in flash.tsx.
 *
 * For translators: see the header of common.ts for the words used all over the page. This tab works on the
 * device's whole flash memory (4 MiB = 64 blocks of 64 KiB): "block" is always a 64 KiB flash block. The
 * "running app" is the app the device is running now: its block is never written. Write sizes in KB/MB.
 */

import type { NamespaceMessages } from '../../types';

export default {
  /* ---- read all ---- */
  /** Button: reads the whole flash into one file. Length-sensitive. */
  'readAll.button': 'Read all flash (4 MiB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail': 'Save all 64 blocks, including the running app, as one CRC-checked file.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Restore a raw 4 MiB image',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Skips the running app and matching blocks. Everything else, including settings and boot blocks, can be replaced. Use a backup from this device.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Write all flash (4 MiB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Comparison complete. Waiting for confirmation.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Restore stopped. See the error for details.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Write all flash',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Replace {count} changed 64 KiB blocks with “{file}”? The running app at 0x{active} will be preserved. Even blank blocks in the file will replace existing data. A full backup will download before writing. Keep power connected. Changes cannot be rolled back automatically.',
    other:
      'Replace {count} changed 64 KiB blocks with “{file}”? The running app at 0x{active} will be preserved. Even blank blocks in the file will replace existing data. A full backup will download before writing. Keep power connected. Changes cannot be rolled back automatically.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Unlock boot blocks',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'This will also replace {addresses}. A bad image or interrupted write can disable USB recovery and require J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': '64 KiB block · offset / CPU address',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Choose a flash block',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Read block',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Check CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail': 'The current block downloads before writing. The running app block is read-only.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Replace entire block',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Requires exactly 65,536 bytes. Keep power connected until verification finishes.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Review write',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Write block',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Erase {block} and replace all 65,536 bytes with “{file}” (CRC {crc}). A backup of the current block will download before writing. Keep power connected.',
} as const satisfies NamespaceMessages;
