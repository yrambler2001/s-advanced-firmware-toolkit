/**
 * Namespace `patch`, Slovenščina (sl), translated from the English source: the Patch tab.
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
  'result.checking': 'Preverjanje {target:gen}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Prepoznajte nameščeno vdelano programsko opremo, da jo primerjate s temi možnostmi.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Preverjena izvirna vdelana programska oprema.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Preverjena spremenjena vdelana programska oprema: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Neznana vdelana programska oprema. Tu zanjo ni možnosti.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'V kameri',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Različica vdelane programske opreme',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Za uporabo priključite kamero in kliknite {identify}.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'Kamera ima {version}; za uporabo preklopite na {version}.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Uporabi',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Obnovi izvirno',
  /** Button: opens a table of every variant. */
  'compare.button': 'Primerjaj vse različice',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Spremembo omogoči samo natančno ujemanje SHA-256. Aplikacija spremenjeno vdelano programsko opremo samodejno kodira. Pred potrditvijo zapisa shranite izvirni blok.',

  /* ---- the capture letter rows ---- */
  /** Under the letter rows: what the letters mean. Keep the letters P, T, S, p, t, s, c and x as they are. */
  'letters.legend':
    'Ena črka na zajem, ob njegovem času. P, T, S: zajem, ki dokonča poslano sličico (slika, temperatura, zaklop); p, t, s: zajem, ki gre v naslednjo tako sličico; c: samo nastavi senzor; x: se ne uporabi. Senčeno, pred 0 s: skupina zaklopa.',
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Slika: poslana in prikazana.',
  'letter.pictureNext': 'Gre v naslednjo sliko; sam ni poslan.',
  'letter.temperature': 'Temperaturna sličica: poslana, ni prikazana; za merjenje temperature.',
  'letter.temperatureNext': 'Gre v naslednjo temperaturno sličico; sam ni poslan.',
  'letter.shutter': 'Sličica zaklopa: poslana ob zaprtem zaklopu; za kalibracijo slike, ni prikazana.',
  'letter.shutterNext': 'Gre v naslednjo sličico zaklopa; sam ni poslan.',
  'letter.adjust': 'Zaklop zaprt: samo nastavi senzor (popravek vsake slikovne pike).',
  'letter.unused': 'Ni uporabljeno.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Vse različice {version}',
  /** A column heading: what the variant does. */
  'compare.description': 'Opis',
  /** A column heading, one per option, ticked where the variant takes the option's second choice: `{choice}` and `{other}` are choice labels ("32 fps", "25 fps"), already in your language. */
  'compare.change': '{choice} namesto {other}',
  /** The dialog's close button. */
  'compare.close': 'Zapri',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Zapiši vdelano programsko opremo',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Želite zapisati {version} z možnostmi {variant} na 0x{addr} (CRC {crc})? Sprememba bo vplivala samo na {target:acc}. Pred zapisom se prenese varnostna kopija. Napajanje naj ostane priključeno.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Obnovi izvirno vdelano programsko opremo',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Želite zapisati izvirno vdelano programsko opremo {version} na 0x{addr} (CRC {crc})? Sprememba bo vplivala samo na {target:acc}. Pred zapisom se prenese varnostna kopija. Napajanje naj ostane priključeno.',
} as const satisfies Translation<'patch', 'sl'>;
