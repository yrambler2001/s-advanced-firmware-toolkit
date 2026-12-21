/**
 * Namespace `patch`, Polski (pl), translated from the English source: the Patch tab.
 *
 * Owner: phase 2. Covers `Patch` in flash.tsx. The option, choice and description sentences come from core
 * (`core:patchOption.*`, `core:patchChoice.*`, `core:patchEffect.*`, `core:patchStatus.*`); variant keys
 * ("rate=18,temp-every=1s"), camera names and the letter rows' labels are data and stay as they are.
 *
 * For translators: see the header of common.ts for the words used all over the page. The installed firmware
 * has a few options, each with two choices (two buttons side by side). A variant is one choice per option. The
 * firmware is "stock" when it is the original. Apply writes the chosen variant; Restore stock writes the
 * original. A capture is one sensor frame; the letter rows show one letter per capture on a time scale.
 */

import type { Translation } from '../../types';

export default {
  /**
   * The tab's heading. `{target}` is the firmware's label ("Firmware 1"), already in your language; `<address/>` is the hex address, placed by the page: keep the tag.
   */
  title: '{target} · <address/>',
  /* The result line under Identify. */
  /** The result line while the firmware is being checked. `{target}` is the firmware's name ("Firmware 1"), already in your language: it may be declined. */
  'result.checking': 'Sprawdzanie {target:gen}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Rozpoznaj zainstalowany firmware, aby porównać go z tymi opcjami.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Oryginalny firmware zweryfikowany.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Zmieniony firmware zweryfikowany: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Nieznany firmware. Nie ma tu dla niego opcji.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'W kamerze',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Wersja firmware',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Aby zastosować, podłącz kamerę i kliknij {identify}.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'Kamera ma {version}; aby zastosować, przełącz na {version}.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Zastosuj',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Przywróć oryginał',
  /** Button: opens a table of every variant. */
  'compare.button': 'Porównaj wszystkie warianty',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Tylko dokładna zgodność SHA-256 odblokowuje zmianę. Aplikacja automatycznie koduje zmodyfikowany firmware. Zapisz oryginalny blok, zanim potwierdzisz zapis.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Obraz: wysłany i wyświetlony.',
  'letter.pictureNext': 'Trafia do następnego obrazu; nie jest wysyłane osobno.',
  'letter.temperature': 'Klatka temperatury: wysłana, niewyświetlana; służy do pomiaru temperatury.',
  'letter.temperatureNext': 'Trafia do następnej klatki temperatury; nie jest wysyłane osobno.',
  'letter.shutter': 'Klatka migawki: wysyłana przy zamkniętej migawce; służy do kalibracji obrazu, niewyświetlana.',
  'letter.shutterNext': 'Trafia do następnej klatki migawki; nie jest wysyłane osobno.',
  'letter.adjust': 'Migawka zamknięta: tylko ustawia czujnik (korekcję każdego piksela).',
  'letter.unused': 'Nieużywane.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Oryginał',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'Z tymi opcjami',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'W 2 s – obrazy: {pictures}, klatki temperatury: {temperature}',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'W 2 s – obrazy: {pictures}',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'obraz',
  'legend.temperature': 'klatka temperatury',
  'legend.shutter': 'klatka migawki',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'trafia do następnej',
  'legend.adjust': 'ustawienie czujnika',
  'legend.unused': 'nieużywane',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'migawka zamknięta',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Wszystkie warianty {version}',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Obrazy/s',
  'compare.lost': 'Utrata/s',
  'compare.offset': 'Przesunięcie',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Szczegóły',
  /** The dialog's close button. */
  'compare.close': 'Zamknij',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Zapisz firmware',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Zapisać {version} z {variant} pod adresem 0x{addr} (CRC {crc})? Zmiana dotyczy tylko {target:gen}. Przed zapisem zostanie pobrana kopia zapasowa. Nie odłączaj zasilania.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Przywróć oryginalny firmware',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Zapisać oryginalny firmware {version} pod adresem 0x{addr} (CRC {crc})? Zmiana dotyczy tylko {target:gen}. Przed zapisem zostanie pobrana kopia zapasowa. Nie odłączaj zasilania.',
} as const satisfies Translation<'patch', 'pl'>;
