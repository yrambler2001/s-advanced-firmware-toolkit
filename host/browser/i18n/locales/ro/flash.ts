/**
 * Namespace `flash`, Romanian (ro), translated from the English source: the Flash tab.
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
  'readAll.button': 'Citire flash completă (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Salvează toate cele 64 de blocuri, inclusiv aplicația în execuție, într-un singur fișier verificat prin CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Restaurare dintr-o imagine brută de 4 MB',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Omite aplicația în execuție și blocurile identice. Orice altceva, inclusiv setările și blocurile de pornire, poate fi înlocuit. Folosiți o copie de rezervă de la acest dispozitiv.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Scriere flash completă (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Comparare finalizată. Se așteaptă confirmarea.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Restaurare oprită. Detalii în eroarea afișată.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Scriere flash completă',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Se înlocuiește {count} bloc modificat de 64 KB cu „{file}”? Aplicația în execuție de la 0x{active} va fi păstrată. Chiar și blocurile goale din fișier vor înlocui datele existente. Înainte de scriere se va descărca o copie de rezervă completă. Nu întrerupeți alimentarea. Modificările nu pot fi anulate automat.',
    few: 'Se înlocuiesc {count} blocuri modificate de 64 KB cu „{file}”? Aplicația în execuție de la 0x{active} va fi păstrată. Chiar și blocurile goale din fișier vor înlocui datele existente. Înainte de scriere se va descărca o copie de rezervă completă. Nu întrerupeți alimentarea. Modificările nu pot fi anulate automat.',
    other:
      'Se înlocuiesc {count} de blocuri modificate de 64 KB cu „{file}”? Aplicația în execuție de la 0x{active} va fi păstrată. Chiar și blocurile goale din fișier vor înlocui datele existente. Înainte de scriere se va descărca o copie de rezervă completă. Nu întrerupeți alimentarea. Modificările nu pot fi anulate automat.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Deblocare blocuri de pornire',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Se vor înlocui și {addresses}. O imagine greșită sau o scriere întreruptă poate dezactiva recuperarea prin USB și poate necesita J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Bloc de 64 KB · offset / adresa CPU',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Alegeți un bloc din flash',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Citire bloc',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Verificare CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Blocul curent se descarcă înainte de scriere. Blocul aplicației în execuție este numai pentru citire.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Înlocuirea întregului bloc',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Necesită exact 65.536 de octeți. Nu întrerupeți alimentarea până se termină verificarea.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Revizuire scriere',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Scriere bloc',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Va fi șters: {block}. Toți cei 65.536 de octeți vor fi înlocuiți cu „{file}” (CRC {crc}). Înainte de scriere se va descărca o copie de rezervă a blocului curent. Nu întrerupeți alimentarea.',
} as const satisfies Translation<'flash', 'ro'>;
