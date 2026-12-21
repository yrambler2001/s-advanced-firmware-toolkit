/**
 * Namespace `patch`, Czech (cs), translated from the English source: the Patch tab.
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
  'result.checking': 'Kontrola {target:gen}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Rozpoznejte nainstalovaný firmware a porovnejte ho s těmito možnostmi.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Původní firmware ověřen.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Upravený firmware ověřen: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Neznámý firmware. Nemá zde žádné možnosti.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'V kameře',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Verze firmwaru',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Pro použití připojte kameru a klikněte na {identify}.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'Kamera má {version}; pro použití přepněte na {version}.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Použít',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Obnovit původní',
  /** Button: opens a table of every variant. */
  'compare.button': 'Porovnat všechny varianty',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Změnu povolí jen přesná shoda SHA-256. Aplikace upravený firmware automaticky zakóduje. Před potvrzením zápisu uložte původní blok.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Obraz: odeslán a zobrazen.',
  'letter.pictureNext': 'Jde do dalšího obrazu; sám se neodesílá.',
  'letter.temperature': 'Teplotní snímek: odeslán, nezobrazen; slouží k měření teploty.',
  'letter.temperatureNext': 'Jde do dalšího teplotního snímku; sám se neodesílá.',
  'letter.shutter': 'Snímek závěrky: odeslán při zavřené závěrce; slouží ke kalibraci obrazu, nezobrazuje se.',
  'letter.shutterNext': 'Jde do dalšího snímku závěrky; sám se neodesílá.',
  'letter.adjust': 'Závěrka zavřená: jen nastavuje senzor (korekci každého pixelu).',
  'letter.unused': 'Nepoužito.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Původní',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'S těmito volbami',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'Za 2 s – obrazy: {pictures}, teplotní snímky: {temperature}',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'Za 2 s – obrazy: {pictures}',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'obraz',
  'legend.temperature': 'teplotní snímek',
  'legend.shutter': 'snímek závěrky',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'jde do dalšího',
  'legend.adjust': 'nastavení senzoru',
  'legend.unused': 'nepoužito',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'závěrka zavřená',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Všechny varianty {version}',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Obrazy/s',
  'compare.lost': 'Ztráta/s',
  'compare.offset': 'Posun',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Podrobnosti',
  /** The dialog's close button. */
  'compare.close': 'Zavřít',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Zapsat firmware',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Zapsat {version} s volbami {variant} na 0x{addr} (CRC {crc})? Změní se jen {target:nom}. Před zápisem se stáhne záloha. Neodpojujte napájení.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Obnovit původní firmware',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Zapsat původní firmware {version} na 0x{addr} (CRC {crc})? Změní se jen {target:nom}. Před zápisem se stáhne záloha. Neodpojujte napájení.',
} as const satisfies Translation<'patch', 'cs'>;
