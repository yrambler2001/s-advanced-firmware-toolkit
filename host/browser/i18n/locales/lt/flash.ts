/**
 * Namespace `flash`, Lietuvių (lt), translated from the English source: the Flash tab.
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
  'readAll.button': 'Nuskaityti visą flash atmintį (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Išsaugo visus 64 blokus, įskaitant veikiančią programėlę, viename CRC patikrintame faile.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Atkurti iš 4 MB neapdoroto atvaizdo',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Praleidžia veikiančią programėlę ir sutampančius blokus. Viską kita, įskaitant nustatymus ir paleidimo blokus, galima pakeisti. Naudokite šio įrenginio atsarginę kopiją.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Įrašyti visą flash atmintį (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Palyginimas baigtas. Laukiama patvirtinimo.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Atkūrimas sustabdytas. Išsamiau žr. klaidos pranešime.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Įrašyti visą flash atmintį',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Ar pakeisti {count} besiskiriantį 64 KB bloką failu „{file}“? Veikianti programėlė adresu 0x{active} bus išsaugota. Net tušti failo blokai pakeis esamus duomenis. Prieš įrašant bus atsisiųsta pilna atsarginė kopija. Nepertraukite maitinimo. Pakeitimų automatiškai atšaukti negalima.',
    few: 'Ar pakeisti {count} besiskiriančius 64 KB blokus failu „{file}“? Veikianti programėlė adresu 0x{active} bus išsaugota. Net tušti failo blokai pakeis esamus duomenis. Prieš įrašant bus atsisiųsta pilna atsarginė kopija. Nepertraukite maitinimo. Pakeitimų automatiškai atšaukti negalima.',
    many: 'Ar pakeisti {count} besiskiriančio 64 KB bloko failu „{file}“? Veikianti programėlė adresu 0x{active} bus išsaugota. Net tušti failo blokai pakeis esamus duomenis. Prieš įrašant bus atsisiųsta pilna atsarginė kopija. Nepertraukite maitinimo. Pakeitimų automatiškai atšaukti negalima.',
    other:
      'Ar pakeisti {count} besiskiriančių 64 KB blokų failu „{file}“? Veikianti programėlė adresu 0x{active} bus išsaugota. Net tušti failo blokai pakeis esamus duomenis. Prieš įrašant bus atsisiųsta pilna atsarginė kopija. Nepertraukite maitinimo. Pakeitimų automatiškai atšaukti negalima.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Atrakinti paleidimo blokus',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Tai taip pat pakeis: {addresses}. Netinkamas atvaizdas arba nutrūkęs įrašymas gali išjungti USB gelbėjimo režimą ir reikalauti J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': '64 KB blokas · poslinkis / CPU adresas',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Pasirinkite flash atminties bloką',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Paleidyklė',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Nuskaityti bloką',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Tikrinti CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Dabartinis blokas atsisiunčiamas prieš įrašant. Veikiančios programėlės blokas skirtas tik skaitymui.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Pakeisti visą bloką',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail': 'Reikia lygiai 65 536 baitų. Nepertraukite maitinimo, kol baigsis patikra.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Peržiūrėti įrašymą',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Įrašyti bloką',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Bus ištrinta: {block}. Visi 65 536 baitai bus pakeisti failu „{file}“ (CRC {crc}). Prieš įrašant bus atsisiųsta dabartinio bloko atsarginė kopija. Nepertraukite maitinimo.',
} as const satisfies Translation<'flash', 'lt'>;
