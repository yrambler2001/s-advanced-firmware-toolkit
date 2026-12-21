/**
 * Namespace `patch`, Magyar (hu), translated from the English source: the Patch tab.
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
  'result.checking': 'Ellenőrzés: {target:nom}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Azonosítsa a telepített firmware-t, hogy összevesse ezekkel a beállításokkal.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Az eredeti firmware ellenőrizve.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · A módosított firmware ellenőrizve: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Ismeretlen firmware. Itt nincsenek hozzá beállítások.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'A kamerán',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Firmware-verzió',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Az alkalmazáshoz csatlakoztasson egy kamerát, és kattintson erre: {identify}.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'A kamerán {version} fut; az alkalmazáshoz váltson erre: {version}.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Alkalmaz',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Eredeti visszaállítása',
  /** Button: opens a table of every variant. */
  'compare.button': 'Összes változat összevetése',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Csak a pontos SHA-256-egyezés engedélyez módosítást. Az alkalmazás automatikusan kódolja a módosított firmware-t. Az írás megerősítése előtt mentse az eredeti blokkot.',

  /* ---- the capture letter rows ---- */
  /** Under the letter rows: what the letters mean. Keep the letters P, T, S, p, t, s, c and x as they are. */
  'letters.legend':
    'Felvételenként egy betű, a saját időpontjában. P, T, S: a felvétel, amely befejez egy elküldött képkockát (kép, hőmérséklet, zár); p, t, s: felvétel, amely a következő ilyen képkockába kerül; c: csak az érzékelőt állítja; x: semmire sem használt. Árnyékolva, 0 s előtt: a zárcsoport.',
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} mp: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Kép: elküldve és megjelenítve.',
  'letter.pictureNext': 'A következő képbe kerül; önmagában nem küldik el.',
  'letter.temperature': 'Hőmérsékleti képkocka: elküldve, nem jelenik meg; a hőmérséklet mérésére szolgál.',
  'letter.temperatureNext': 'A következő hőmérsékleti képkockába kerül; önmagában nem küldik el.',
  'letter.shutter': 'Zárkép: zárt zárral küldik el; a kép kalibrálására szolgál, nem jelenik meg.',
  'letter.shutterNext': 'A következő zárképbe kerül; önmagában nem küldik el.',
  'letter.adjust': 'Zár zárva: csak az érzékelőt állítja (minden képpont korrekcióját).',
  'letter.unused': 'Nincs használva.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} mp',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'A(z) {version} összes változata',
  /** A column heading: what the variant does. */
  'compare.description': 'Leírás',
  /** A column heading, one per option, ticked where the variant takes the option's second choice: `{choice}` and `{other}` are choice labels ("32 fps", "25 fps"), already in your language. */
  'compare.change': '{choice} {other} helyett',
  /** The dialog's close button. */
  'compare.close': 'Bezárás',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Firmware írása',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Írja a(z) {version} firmware-t ezekkel: {variant}, a 0x{addr} címre (CRC {crc})? Csak {target:nom} változik. Az írás előtt mentés töltődik le. Ne szakítsa meg a tápellátást.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Eredeti firmware visszaállítása',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Írja az eredeti {version} firmware-t a 0x{addr} címre (CRC {crc})? Csak {target:nom} változik. Az írás előtt mentés töltődik le. Ne szakítsa meg a tápellátást.',
} as const satisfies Translation<'patch', 'hu'>;
