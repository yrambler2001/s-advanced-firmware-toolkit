/**
 * Namespace `patch`, Lietuvių (lt), translated from the English source: the Patch tab.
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
  'result.checking': 'Tikrinama: {target:nom}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Atpažinkite įdiegtą mikroprogramą, kad palygintumėte ją su šiomis parinktimis.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Originali mikroprograma patikrinta.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Pakeista mikroprograma patikrinta: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Nežinoma mikroprograma. Čia jai nėra parinkčių.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'Kameroje',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Mikroprogramos versija',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Norėdami taikyti, prijunkite kamerą ir spustelėkite {identify}.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'Kameroje yra {version}; norėdami taikyti, perjunkite į {version}.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Taikyti',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Atkurti originalą',
  /** Button: opens a table of every variant. */
  'compare.button': 'Palyginti visus variantus',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Pakeitimą leidžia tik tikslus SHA-256 atitikimas. Programėlė pakeistą mikroprogramą užkoduoja automatiškai. Prieš patvirtindami įrašymą išsaugokite originalų bloką.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Vaizdas: išsiunčiamas ir rodomas.',
  'letter.pictureNext': 'Patenka į kitą vaizdą; atskirai nesiunčiamas.',
  'letter.temperature': 'Temperatūros kadras: išsiunčiamas, nerodomas; naudojamas temperatūrai matuoti.',
  'letter.temperatureNext': 'Patenka į kitą temperatūros kadrą; atskirai nesiunčiamas.',
  'letter.shutter': 'Užrakto kadras: siunčiamas esant uždarytam užraktui; naudojamas vaizdui kalibruoti, nerodomas.',
  'letter.shutterNext': 'Patenka į kitą užrakto kadrą; atskirai nesiunčiamas.',
  'letter.adjust': 'Užraktas uždarytas: tik nustato jutiklį (kiekvieno pikselio korekciją).',
  'letter.unused': 'Nenaudojama.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Originalas',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'Su šiomis parinktimis',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'Per 2 s – vaizdai: {pictures}, temperatūros kadrai: {temperature}',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'Per 2 s – vaizdai: {pictures}',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'vaizdas',
  'legend.temperature': 'temperatūros kadras',
  'legend.shutter': 'užrakto kadras',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'patenka į kitą',
  'legend.adjust': 'jutiklio nustatymas',
  'legend.unused': 'nenaudojama',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'užraktas uždarytas',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Visi {version} variantai',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Vaizdai/s',
  'compare.lost': 'Nuostoliai/s',
  'compare.offset': 'Poslinkis',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Išsamiau',
  /** The dialog's close button. */
  'compare.close': 'Uždaryti',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Įrašyti mikroprogramą',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Įrašyti {version} su {variant} adresu 0x{addr} (CRC {crc})? Pasikeis tik {target:nom}. Prieš įrašant bus atsisiųsta atsarginė kopija. Nepertraukite maitinimo.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Atkurti originalią mikroprogramą',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Įrašyti originalią mikroprogramą {version} adresu 0x{addr} (CRC {crc})? Pasikeis tik {target:nom}. Prieš įrašant bus atsisiųsta atsarginė kopija. Nepertraukite maitinimo.',
} as const satisfies Translation<'patch', 'lt'>;
