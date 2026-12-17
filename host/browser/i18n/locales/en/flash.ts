/**
 * Namespace `flash`, English source: the Flash tab.
 *
 * Owner: phase 2. Covers `Flash` in flash.tsx.
 */

import type { NamespaceMessages } from '../../types';

export default {
  /* ---- read all ---- */
  /** Button. */
  'readAll.button': 'Read all flash (4 MiB)',
  'readAll.detail': 'Save all 64 blocks, including the running app, as one CRC-checked file.',

  /* ---- restore ---- */
  'restore.label': 'Restore a raw 4 MiB image',
  'restore.detail':
    'Skips the running app and matching blocks. Everything else, including settings and boot blocks, can be replaced. Use a backup from this device.',
  /** Button. */
  'restore.submit': 'Write all flash (4 MiB)',
  'restore.compared': 'Comparison complete. Waiting for confirmation.',
  'restore.stopped': 'Restore stopped. See the error for details.',
  /** The confirm dialog's heading and confirm button. */
  'restore.title': 'Write all flash',
  /** The English says "blocks" for one block too; the other languages give each count its form. `{file}` is the file's name, `{active}` a hex address. */
  'restore.confirm': {
    one: 'Replace {count} changed 64 KiB blocks with “{file}”? The running app at 0x{active} will be preserved. Even blank blocks in the file will replace existing data. A full backup will download before writing. Keep power connected. Changes cannot be rolled back automatically.',
    other:
      'Replace {count} changed 64 KiB blocks with “{file}”? The running app at 0x{active} will be preserved. Even blank blocks in the file will replace existing data. A full backup will download before writing. Keep power connected. Changes cannot be rolled back automatically.',
  },
  /** The confirm dialog's heading and confirm button for the boot blocks. */
  'restore.bootTitle': 'Unlock boot blocks',
  /** `{addresses}` is a list of hex addresses. */
  'restore.bootConfirm':
    'This will also replace {addresses}. A bad image or interrupted write can disable USB recovery and require J-Link.',

  /* ---- one block ---- */
  'block.label': '64 KiB block · offset / CPU address',
  'block.choose': 'Choose a flash block',
  /** The block that holds the main bootloader, in the choice's list (the others are named by their image target). */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds. */
  'block.labelled': '{location} · {label}',
  /** Button. */
  'block.read': 'Read block',
  /** Button. */
  'block.crc': 'Check CRC',
  'block.detail': 'The current block downloads before writing. The running app block is read-only.',

  /* ---- replace a block ---- */
  'replace.label': 'Replace entire block',
  'replace.detail':
    'Requires exactly 65,536 bytes. Keep power connected until verification finishes.',
  /** Button. */
  'replace.submit': 'Review write',
  /** The confirm dialog's heading and confirm button. */
  'replace.title': 'Write block',
  /** `{block}` is the chosen block as the list shows it, `{file}` the file's name, `{crc}` a checksum. */
  'replace.confirm':
    'Erase {block} and replace all 65,536 bytes with “{file}” (CRC {crc}). A backup of the current block will download before writing. Keep power connected.',
} as const satisfies NamespaceMessages;
