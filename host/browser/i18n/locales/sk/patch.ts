/**
 * Namespace `patch`, Slovak (sk), translated from the English source: the Patch tab.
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
  'result.identify': 'Rozpoznajte nainštalovaný firmvér a porovnajte ho s týmito možnosťami.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Pôvodný firmvér overený.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Upravený firmvér overený: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Neznámy firmvér. Nemá tu žiadne možnosti.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'V kamere',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Verzia firmvéru',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Na použitie pripojte kameru a kliknite na {identify}.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'Kamera má {version}; na použitie prepnite na {version}.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Použiť',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Obnoviť pôvodný',
  /** Button: opens a table of every variant. */
  'compare.button': 'Porovnať všetky varianty',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Zmenu povolí iba presná zhoda SHA-256. Aplikácia upravený firmvér automaticky zakóduje. Pred potvrdením zápisu uložte pôvodný blok.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Obraz: odoslaný a zobrazený.',
  'letter.pictureNext': 'Ide do ďalšieho obrazu; samo sa neodosiela.',
  'letter.temperature': 'Teplotná snímka: odoslaná, nezobrazená; slúži na meranie teploty.',
  'letter.temperatureNext': 'Ide do ďalšej teplotnej snímky; samo sa neodosiela.',
  'letter.shutter': 'Snímka uzávierky: odoslaná pri zatvorenej uzávierke; slúži na kalibráciu obrazu, nezobrazuje sa.',
  'letter.shutterNext': 'Ide do ďalšej snímky uzávierky; samo sa neodosiela.',
  'letter.adjust': 'Uzávierka zatvorená: len nastavuje senzor (korekciu každého pixelu).',
  'letter.unused': 'Nepoužité.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Pôvodný',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'S týmito voľbami',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'Za 2 s – obrazy: {pictures}, teplotné snímky: {temperature}',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'Za 2 s – obrazy: {pictures}',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'obraz',
  'legend.temperature': 'teplotná snímka',
  'legend.shutter': 'snímka uzávierky',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'ide do ďalšej',
  'legend.adjust': 'nastavenie senzora',
  'legend.unused': 'nepoužité',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'uzávierka zatvorená',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Všetky varianty {version}',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Obrazy/s',
  'compare.lost': 'Strata/s',
  'compare.offset': 'Posun',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Podrobnosti',
  /** The dialog's close button. */
  'compare.close': 'Zavrieť',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Zapísať firmvér',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Zapísať {version} s voľbami {variant} na 0x{addr} (CRC {crc})? Zmení sa iba {target:nom}. Pred zápisom sa stiahne záloha. Neodpájajte napájanie.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Obnoviť pôvodný firmvér',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Zapísať pôvodný firmvér {version} na 0x{addr} (CRC {crc})? Zmení sa iba {target:nom}. Pred zápisom sa stiahne záloha. Neodpájajte napájanie.',
} as const satisfies Translation<'patch', 'sk'>;
