/**
 * Namespace `flash`, Czech (cs), translated from the English source: the Flash tab.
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
  'readAll.button': 'Přečíst celou flash (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Uloží všech 64 bloků, včetně běžící aplikace, do jednoho souboru ověřeného pomocí CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Obnovit z nezpracovaného obrazu 4 MB',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Přeskočí běžící aplikaci a shodné bloky. Vše ostatní, včetně nastavení a spouštěcích bloků, může být nahrazeno. Použijte zálohu z tohoto zařízení.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Zapsat celou flash (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Porovnání dokončeno. Čeká se na potvrzení.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Obnovení zastaveno. Podrobnosti jsou v chybě.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Zapsat celou flash',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Nahradit {count} změněný blok 64 KB souborem „{file}“? Běžící aplikace na 0x{active} zůstane zachována. I prázdné bloky v souboru nahradí stávající data. Před zápisem se stáhne úplná záloha. Neodpojujte napájení. Změny nelze automaticky vrátit zpět.',
    few: 'Nahradit {count} změněné bloky 64 KB souborem „{file}“? Běžící aplikace na 0x{active} zůstane zachována. I prázdné bloky v souboru nahradí stávající data. Před zápisem se stáhne úplná záloha. Neodpojujte napájení. Změny nelze automaticky vrátit zpět.',
    many: 'Nahradit {count} změněného bloku 64 KB souborem „{file}“? Běžící aplikace na 0x{active} zůstane zachována. I prázdné bloky v souboru nahradí stávající data. Před zápisem se stáhne úplná záloha. Neodpojujte napájení. Změny nelze automaticky vrátit zpět.',
    other:
      'Nahradit {count} změněných bloků 64 KB souborem „{file}“? Běžící aplikace na 0x{active} zůstane zachována. I prázdné bloky v souboru nahradí stávající data. Před zápisem se stáhne úplná záloha. Neodpojujte napájení. Změny nelze automaticky vrátit zpět.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Odemknout spouštěcí bloky',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Nahradí se také {addresses}. Chybný obraz nebo přerušený zápis může znemožnit záchranu přes USB a vyžadovat J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Blok 64 KB · offset / adresa CPU',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Vyberte blok flash',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Přečíst blok',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Zkontrolovat CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail': 'Aktuální blok se před zápisem stáhne. Blok běžící aplikace je jen pro čtení.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Nahradit celý blok',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Vyžaduje přesně 65 536 bajtů. Napájení nechte připojené, dokud neskončí ověření.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Zkontrolovat zápis',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Zapsat blok',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Bude smazáno: {block}. Všech 65 536 bajtů bude nahrazeno souborem „{file}“ (CRC {crc}). Před zápisem se stáhne záloha aktuálního bloku. Neodpojujte napájení.',
} as const satisfies Translation<'flash', 'cs'>;
