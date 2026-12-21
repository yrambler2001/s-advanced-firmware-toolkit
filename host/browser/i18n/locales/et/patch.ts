/**
 * Namespace `patch`, Eesti (et), translated from the English source: the Patch tab.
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
  'result.checking': 'Kontrollitakse {target:par}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Tuvastage paigaldatud püsivara, et võrrelda seda nende valikutega.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Algne püsivara kontrollitud.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Muudetud püsivara kontrollitud: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Tundmatu püsivara. Sellel pole siin valikuid.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'Kaameras',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Püsivara versioon',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Rakendamiseks ühendage kaamera ja klõpsake {identify}.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'Kaameras on {version}; rakendamiseks valige {version}.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Rakenda',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Taasta algne',
  /** Button: opens a table of every variant. */
  'compare.button': 'Võrdle kõiki variante',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Muudatuse lubab ainult täpne SHA-256 vaste. Rakendus kodeerib muudetud püsivara automaatselt. Salvestage algne plokk enne kirjutamise kinnitamist.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Pilt: saadetakse ja näidatakse.',
  'letter.pictureNext': 'Läheb järgmisse pilti; eraldi ei saadeta.',
  'letter.temperature': 'Temperatuurikaader: saadetakse, ei näidata; temperatuuri mõõtmiseks.',
  'letter.temperatureNext': 'Läheb järgmisse temperatuurikaadrisse; eraldi ei saadeta.',
  'letter.shutter': 'Katiku kaader: saadetakse suletud katikuga; pildi kalibreerimiseks, ei näidata.',
  'letter.shutterNext': 'Läheb järgmisse katiku kaadrisse; eraldi ei saadeta.',
  'letter.adjust': 'Katik suletud: ainult seadistab andurit (iga piksli korrektsiooni).',
  'letter.unused': 'Ei kasutata.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Algne',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'Nende valikutega',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': '2 s jooksul – pildid: {pictures}, temperatuurikaadrid: {temperature}',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': '2 s jooksul – pildid: {pictures}',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'pilt',
  'legend.temperature': 'temperatuurikaader',
  'legend.shutter': 'katiku kaader',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'läheb järgmisse',
  'legend.adjust': 'anduri seadistus',
  'legend.unused': 'kasutamata',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'katik suletud',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Kõik {version} variandid',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Pilte/s',
  'compare.lost': 'Kadu/s',
  'compare.offset': 'Nihe',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Üksikasjad',
  /** The dialog's close button. */
  'compare.close': 'Sulge',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Kirjuta püsivara',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Kas kirjutada {version} valikutega {variant} aadressile 0x{addr} (CRC {crc})? Muutub ainult {target:nom}. Varukoopia laaditakse enne kirjutamist alla. Hoidke toide ühendatud.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Taasta algne püsivara',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Kas kirjutada algne püsivara {version} aadressile 0x{addr} (CRC {crc})? Muutub ainult {target:nom}. Varukoopia laaditakse enne kirjutamist alla. Hoidke toide ühendatud.',
} as const satisfies Translation<'patch', 'et'>;
