/**
 * Namespace `flash`, Polski (pl), translated from the English source: the Flash tab.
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
  'readAll.button': 'Odczytaj całą pamięć flash (4 MB)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Zapisuje wszystkie 64 bloki, łącznie z działającą aplikacją, w jednym pliku sprawdzonym przez CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Przywróć surowy obraz 4 MB',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Pomija działającą aplikację i bloki, które się zgadzają. Wszystko inne, także ustawienia i bloki startowe, może zostać zastąpione. Użyj kopii zapasowej z tego urządzenia.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Zapisz całą pamięć flash (4 MB)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Porównanie zakończone. Oczekiwanie na potwierdzenie.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Przywracanie zatrzymane. Szczegóły w komunikacie o błędzie.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Zapisz całą pamięć flash',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Zastąpić {count} zmieniony blok 64 KB plikiem „{file}”? Działająca aplikacja pod adresem 0x{active} zostanie zachowana. Nawet puste bloki w pliku zastąpią istniejące dane. Przed zapisem zostanie pobrana pełna kopia zapasowa. Nie odłączaj zasilania. Zmian nie można automatycznie cofnąć.',
    few: 'Zastąpić {count} zmienione bloki 64 KB plikiem „{file}”? Działająca aplikacja pod adresem 0x{active} zostanie zachowana. Nawet puste bloki w pliku zastąpią istniejące dane. Przed zapisem zostanie pobrana pełna kopia zapasowa. Nie odłączaj zasilania. Zmian nie można automatycznie cofnąć.',
    many: 'Zastąpić {count} zmienionych bloków 64 KB plikiem „{file}”? Działająca aplikacja pod adresem 0x{active} zostanie zachowana. Nawet puste bloki w pliku zastąpią istniejące dane. Przed zapisem zostanie pobrana pełna kopia zapasowa. Nie odłączaj zasilania. Zmian nie można automatycznie cofnąć.',
    other:
      'Zastąpić {count} zmienionego bloku 64 KB plikiem „{file}”? Działająca aplikacja pod adresem 0x{active} zostanie zachowana. Nawet puste bloki w pliku zastąpią istniejące dane. Przed zapisem zostanie pobrana pełna kopia zapasowa. Nie odłączaj zasilania. Zmian nie można automatycznie cofnąć.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Odblokuj bloki startowe',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Zastąpione zostaną też: {addresses}. Błędny obraz lub przerwany zapis może wyłączyć odzyskiwanie przez USB i wymagać J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Blok 64 KB · offset / adres CPU',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Wybierz blok pamięci flash',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Odczytaj blok',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Sprawdź CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Bieżący blok jest pobierany przed zapisem. Blok działającej aplikacji jest tylko do odczytu.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Zastąp cały blok',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Wymaga dokładnie 65 536 bajtów. Nie odłączaj zasilania, dopóki weryfikacja się nie zakończy.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Sprawdź zapis',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Zapisz blok',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Zostanie wymazane: {block}. Plik „{file}” (CRC {crc}) zastąpi wszystkie 65 536 bajtów. Przed zapisem zostanie pobrana kopia zapasowa bieżącego bloku. Nie odłączaj zasilania.',
} as const satisfies Translation<'flash', 'pl'>;
