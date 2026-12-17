/**
 * Namespace `flash`, Srpski (sr), translated from the English source: the Flash tab.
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
  'readAll.button': 'Pročitaj celu fleš memoriju (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Čuva svih 64 blokova, uključujući aplikaciju koja radi, u jednu datoteku proverenu CRC-om.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Vrati iz neobrađene slike od 4 MB',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Preskače aplikaciju koja radi i blokove koji se poklapaju. Sve ostalo, uključujući podešavanja i blokove za pokretanje, može biti zamenjeno. Koristite rezervnu kopiju sa ovog uređaja.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Upiši celu fleš memoriju (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Poređenje je završeno. Čeka se potvrda.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Vraćanje je zaustavljeno. Detalji su u grešci.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Upis cele fleš memorije',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Da li želite da zamenite {count} promenjeni blok od 64 KB datotekom „{file}“? Aplikacija koja radi na 0x{active} biće sačuvana. Čak i prazni blokovi iz datoteke zamenjuju postojeće podatke. Potpuna rezervna kopija preuzima se pre upisa. Ne isključujte napajanje. Promene se ne mogu automatski poništiti.',
    few: 'Da li želite da zamenite {count} promenjena bloka od 64 KB datotekom „{file}“? Aplikacija koja radi na 0x{active} biće sačuvana. Čak i prazni blokovi iz datoteke zamenjuju postojeće podatke. Potpuna rezervna kopija preuzima se pre upisa. Ne isključujte napajanje. Promene se ne mogu automatski poništiti.',
    other:
      'Da li želite da zamenite {count} promenjenih blokova od 64 KB datotekom „{file}“? Aplikacija koja radi na 0x{active} biće sačuvana. Čak i prazni blokovi iz datoteke zamenjuju postojeće podatke. Potpuna rezervna kopija preuzima se pre upisa. Ne isključujte napajanje. Promene se ne mogu automatski poništiti.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Otključaj blokove za pokretanje',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Ovim će biti zamenjeno i: {addresses}. Loša slika ili prekinut upis mogu onemogućiti USB oporavak i zahtevati J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Blok od 64 KB · pomeraj / CPU adresa',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Izaberite blok fleš memorije',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Butloder',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Pročitaj blok',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Proveri CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Trenutni blok se preuzima pre upisa. Blok aplikacije koja radi je samo za čitanje.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Zameni ceo blok',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail': 'Zahteva tačno 65.536 bajtova. Ne isključujte napajanje dok provera ne završi.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Pregledaj upis',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Upiši blok',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Biće obrisano: {block}. Svih 65.536 bajtova biće zamenjeno datotekom „{file}“ (CRC {crc}). Rezervna kopija trenutnog bloka preuzima se pre upisa. Ne isključujte napajanje.',
} as const satisfies Translation<'flash', 'sr'>;
