/**
 * Namespace `flash`, Slovenščina (sl), translated from the English source: the Flash tab.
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
  'readAll.button': 'Preberi ves bliskovni pomnilnik (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Shrani vseh 64 blokov, vključno z delujočo aplikacijo, v eno datoteko s preverjenim CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Obnovi iz neobdelane slike 4 MB',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Preskoči delujočo aplikacijo in ujemajoče se bloke. Vse drugo, vključno z nastavitvami in zagonskimi bloki, se lahko zamenja. Uporabite varnostno kopijo iz te naprave.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Zapiši ves bliskovni pomnilnik (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Primerjava je končana. Čakanje na potrditev.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Obnovitev je bila ustavljena. Podrobnosti so v napaki.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Zapis celotnega bliskovnega pomnilnika',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Želite zamenjati {count} spremenjeni blok 64 KB z datoteko „{file}“? Delujoča aplikacija pri 0x{active} bo ohranjena. Tudi prazni bloki v datoteki bodo zamenjali obstoječe podatke. Pred zapisom se prenese polna varnostna kopija. Napajanje naj ostane priključeno. Sprememb ni mogoče samodejno razveljaviti.',
    two: 'Želite zamenjati {count} spremenjena bloka 64 KB z datoteko „{file}“? Delujoča aplikacija pri 0x{active} bo ohranjena. Tudi prazni bloki v datoteki bodo zamenjali obstoječe podatke. Pred zapisom se prenese polna varnostna kopija. Napajanje naj ostane priključeno. Sprememb ni mogoče samodejno razveljaviti.',
    few: 'Želite zamenjati {count} spremenjene bloke 64 KB z datoteko „{file}“? Delujoča aplikacija pri 0x{active} bo ohranjena. Tudi prazni bloki v datoteki bodo zamenjali obstoječe podatke. Pred zapisom se prenese polna varnostna kopija. Napajanje naj ostane priključeno. Sprememb ni mogoče samodejno razveljaviti.',
    other:
      'Želite zamenjati {count} spremenjenih blokov 64 KB z datoteko „{file}“? Delujoča aplikacija pri 0x{active} bo ohranjena. Tudi prazni bloki v datoteki bodo zamenjali obstoječe podatke. Pred zapisom se prenese polna varnostna kopija. Napajanje naj ostane priključeno. Sprememb ni mogoče samodejno razveljaviti.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Odkleni zagonske bloke',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Zamenjano bo tudi: {addresses}. Napačna slika ali prekinjen zapis lahko onemogoči reševanje prek USB in zahteva J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Blok 64 KB · odmik / naslov CPU',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Izberite blok bliskovnega pomnilnika',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Zagonski nalagalnik',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Preberi blok',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Preveri CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Trenutni blok se pred zapisom prenese. Blok delujoče aplikacije je samo za branje.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Zamenjaj celoten blok',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Zahteva natanko 65 536 bajtov. Napajanje naj ostane priključeno do konca preverjanja.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Preglej zapis',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Zapiši blok',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Izbrisano bo: {block}. Vseh 65 536 bajtov bo zamenjanih z datoteko „{file}“ (CRC {crc}). Pred zapisom se prenese varnostna kopija trenutnega bloka. Napajanje naj ostane priključeno.',
} as const satisfies Translation<'flash', 'sl'>;
