/**
 * Namespace `flash`, Magyar (hu), translated from the English source: the Flash tab.
 *
 * Owner: phase 2. Covers `Flash` in flash.tsx.
 *
 * For translators: see the header of common.ts for the words used all over the page. This tab works on the
 * device's whole flash memory (4 MiB = 64 blocks of 64 KiB): "block" is always a 64 KiB flash block. The
 * "running app" is the app the device is running now: its block is never written. Write sizes in KB/MB.
 */

import type { Translation } from '../../types';

export default {
  /* ---- read all ---- */
  /** Button: reads the whole flash into one file. Length-sensitive. */
  'readAll.button': 'Teljes flash kiolvasása (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Az összes 64 blokkot, a futó alkalmazással együtt, egyetlen CRC-ellenőrzött fájlba menti.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Nyers 4 MB-os lemezkép visszaállítása',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Kihagyja a futó alkalmazást és az egyező blokkokat. Minden más – a beállításokat és az indítóblokkokat is beleértve – felülírható. Ennek az eszköznek a mentését használja.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Teljes flash írása (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Az összehasonlítás kész. Megerősítésre vár.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'A visszaállítás leállt. A részleteket lásd a hibaüzenetben.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Teljes flash írása',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Lecseréli a módosult 64 KB-os blokkot ({count} db) ezzel a fájllal: „{file}”? A futó alkalmazás megmarad a 0x{active} címen. Még a fájl üres blokkjai is felülírják a meglévő adatokat. Az írás előtt teljes mentés töltődik le. Ne szakítsa meg a tápellátást. A módosítások nem vonhatók vissza automatikusan.',
    other:
      'Lecseréli a módosult 64 KB-os blokkokat ({count} db) ezzel a fájllal: „{file}”? A futó alkalmazás megmarad a 0x{active} címen. Még a fájl üres blokkjai is felülírják a meglévő adatokat. Az írás előtt teljes mentés töltődik le. Ne szakítsa meg a tápellátást. A módosítások nem vonhatók vissza automatikusan.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Indítóblokkok feloldása',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Ez ezeket is felülírja: {addresses}. A hibás lemezkép vagy a megszakadt írás letilthatja az USB-helyreállítást, és J-Link használatát teheti szükségessé.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': '64 KB-os blokk · eltolás / CPU-cím',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Válasszon flash-blokkot',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Blokk kiolvasása',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'CRC ellenőrzése',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Az aktuális blokk az írás előtt letöltődik. A futó alkalmazás blokkja csak olvasható.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Teljes blokk cseréje',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Pontosan 65 536 bájt szükséges. Az ellenőrzés végéig ne szakítsa meg a tápellátást.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Írás áttekintése',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Blokk írása',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Törlődik: {block}. Mind a 65 536 bájt lecserélődik ezzel a fájllal: „{file}” (CRC {crc}). Az aktuális blokk mentése az írás előtt letöltődik. Ne szakítsa meg a tápellátást.',
} as const satisfies Translation<'flash', 'hu'>;
