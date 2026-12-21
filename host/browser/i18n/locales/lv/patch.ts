/**
 * Namespace `patch`, Latviešu (lv), translated from the English source: the Patch tab.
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
  'result.checking': 'Pārbauda {target:acc}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Nosakiet instalēto programmaparatūru, lai to salīdzinātu ar šīm iespējām.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Oriģinālā programmaparatūra pārbaudīta.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Mainītā programmaparatūra pārbaudīta: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Nezināma programmaparatūra. Šeit tai nav iespēju.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'Kamerā',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Programmaparatūras versija',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Lai lietotu, pievienojiet kameru un noklikšķiniet uz {identify}.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'Kamerā ir {version}; lai lietotu, pārslēdzieties uz {version}.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Lietot',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Atjaunot oriģinālu',
  /** Button: opens a table of every variant. */
  'compare.button': 'Salīdzināt visus variantus',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Izmaiņas iespējamas tikai pie precīzas SHA-256 atbilstības. Lietotne pārveidoto aparātprogrammatūru kodē automātiski. Pirms ierakstīšanas apstiprināšanas saglabājiet oriģinālo bloku.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Attēls: nosūtīts un parādīts.',
  'letter.pictureNext': 'Nonāk nākamajā attēlā; atsevišķi netiek sūtīts.',
  'letter.temperature': 'Temperatūras kadrs: nosūtīts, netiek rādīts; temperatūras mērīšanai.',
  'letter.temperatureNext': 'Nonāk nākamajā temperatūras kadrā; atsevišķi netiek sūtīts.',
  'letter.shutter': 'Slēdža kadrs: nosūtīts, kad slēdzis aizvērts; attēla kalibrēšanai, netiek rādīts.',
  'letter.shutterNext': 'Nonāk nākamajā slēdža kadrā; atsevišķi netiek sūtīts.',
  'letter.adjust': 'Slēdzis aizvērts: tikai iestata sensoru (katra pikseļa korekciju).',
  'letter.unused': 'Netiek izmantots.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Oriģināls',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'Ar šīm opcijām',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': '2 s laikā – attēli: {pictures}, temperatūras kadri: {temperature}',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': '2 s laikā – attēli: {pictures}',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'attēls',
  'legend.temperature': 'temperatūras kadrs',
  'legend.shutter': 'slēdža kadrs',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'nonāk nākamajā',
  'legend.adjust': 'sensora iestatīšana',
  'legend.unused': 'netiek izmantots',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'slēdzis aizvērts',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Visi {version} varianti',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Attēli/s',
  'compare.lost': 'Zudumi/s',
  'compare.offset': 'Nobīde',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Sīkāk',
  /** The dialog's close button. */
  'compare.close': 'Aizvērt',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Ierakstīt programmaparatūru',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Vai ierakstīt {version} ar {variant} adresē 0x{addr} (CRC {crc})? Mainīsies tikai {target:nom}. Pirms ierakstīšanas tiks lejupielādēta rezerves kopija. Neatvienojiet strāvu.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Atjaunot oriģinālo programmaparatūru',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Vai ierakstīt oriģinālo programmaparatūru {version} adresē 0x{addr} (CRC {crc})? Mainīsies tikai {target:nom}. Pirms ierakstīšanas tiks lejupielādēta rezerves kopija. Neatvienojiet strāvu.',
} as const satisfies Translation<'patch', 'lv'>;
