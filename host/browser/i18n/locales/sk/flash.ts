/**
 * Namespace `flash`, Slovak (sk), translated from the English source: the Flash tab.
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
  'readAll.button': 'Prečítať celú flash (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Uloží všetkých 64 blokov vrátane bežiacej aplikácie do jedného súboru overeného pomocou CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Obnoviť z nespracovaného obrazu 4 MB',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Preskočí bežiacu aplikáciu a zhodné bloky. Všetko ostatné vrátane nastavení a štartovacích blokov sa môže nahradiť. Použite zálohu z tohto zariadenia.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Zapísať celú flash (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Porovnanie dokončené. Čaká sa na potvrdenie.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Obnovenie zastavené. Podrobnosti sú v chybe.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Zapísať celú flash',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Nahradiť {count} zmenený blok 64 KB súborom „{file}“? Bežiaca aplikácia na 0x{active} zostane zachovaná. Aj prázdne bloky v súbore nahradia existujúce údaje. Pred zápisom sa stiahne úplná záloha. Neodpájajte napájanie. Zmeny sa nedajú automaticky vrátiť.',
    few: 'Nahradiť {count} zmenené bloky 64 KB súborom „{file}“? Bežiaca aplikácia na 0x{active} zostane zachovaná. Aj prázdne bloky v súbore nahradia existujúce údaje. Pred zápisom sa stiahne úplná záloha. Neodpájajte napájanie. Zmeny sa nedajú automaticky vrátiť.',
    many: 'Nahradiť {count} zmeneného bloku 64 KB súborom „{file}“? Bežiaca aplikácia na 0x{active} zostane zachovaná. Aj prázdne bloky v súbore nahradia existujúce údaje. Pred zápisom sa stiahne úplná záloha. Neodpájajte napájanie. Zmeny sa nedajú automaticky vrátiť.',
    other:
      'Nahradiť {count} zmenených blokov 64 KB súborom „{file}“? Bežiaca aplikácia na 0x{active} zostane zachovaná. Aj prázdne bloky v súbore nahradia existujúce údaje. Pred zápisom sa stiahne úplná záloha. Neodpájajte napájanie. Zmeny sa nedajú automaticky vrátiť.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Odomknúť štartovacie bloky',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Nahradí sa aj {addresses}. Chybný obraz alebo prerušený zápis môže znemožniť záchranu cez USB a vyžadovať J-Link.',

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
  'block.read': 'Prečítať blok',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Skontrolovať CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Aktuálny blok sa pred zápisom stiahne. Blok bežiacej aplikácie je len na čítanie.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Nahradiť celý blok',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Vyžaduje presne 65 536 bajtov. Napájanie nechajte pripojené, kým sa neskončí overenie.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Skontrolovať zápis',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Zapísať blok',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Vymaže sa: {block}. Všetkých 65 536 bajtov sa nahradí súborom „{file}“ (CRC {crc}). Pred zápisom sa stiahne záloha aktuálneho bloku. Neodpájajte napájanie.',
} as const satisfies Translation<'flash', 'sk'>;
