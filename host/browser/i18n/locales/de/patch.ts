/**
 * Namespace `patch`, Deutsch (de), translated from the English source: the Patch tab.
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
  'result.checking': '{target} wird geprüft …',
  /** The result line before Identify was pressed. */
  'result.identify': 'Erkennen Sie die installierte Firmware, um sie mit diesen Optionen abzugleichen.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Original-Firmware verifiziert.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Geänderte Firmware verifiziert: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Unbekannte Firmware. Für sie gibt es hier keine Optionen.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'Auf der Kamera',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Firmware-Version',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Schließen Sie eine Kamera an und klicken Sie auf {identify}, um anzuwenden.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'Die Kamera hat {version}; wechseln Sie zu {version}, um anzuwenden.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Anwenden',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Original wiederherstellen',
  /** Button: opens a table of every variant. */
  'compare.button': 'Alle Varianten vergleichen',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Nur eine exakte SHA-256-Übereinstimmung erlaubt eine Änderung. Die App kodiert die geänderte Firmware automatisch. Sichern Sie den Original-Block, bevor Sie das Schreiben bestätigen.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Bild: gesendet und angezeigt.',
  'letter.pictureNext': 'Geht in das nächste Bild ein; wird nicht einzeln gesendet.',
  'letter.temperature': 'Temperaturbild: gesendet, nicht angezeigt; dient der Temperaturmessung.',
  'letter.temperatureNext': 'Geht in das nächste Temperaturbild ein; wird nicht einzeln gesendet.',
  'letter.shutter': 'Verschlussbild: bei geschlossenem Verschluss gesendet; dient der Kalibrierung des Bildes, wird nicht angezeigt.',
  'letter.shutterNext': 'Geht in das nächste Verschlussbild ein; wird nicht einzeln gesendet.',
  'letter.adjust': 'Verschluss geschlossen: stellt nur den Sensor ein (den Abgleich jedes Pixels).',
  'letter.unused': 'Nicht verwendet.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Original',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'Mit diesen Optionen',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'In 2 s: {pictures} Bilder, {temperature} Temperaturbilder',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'In 2 s: {pictures} Bilder',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'Bild',
  'legend.temperature': 'Temperaturbild',
  'legend.shutter': 'Verschlussbild',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'geht ins nächste ein',
  'legend.adjust': 'Sensorabgleich',
  'legend.unused': 'unbenutzt',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'Verschluss geschlossen',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Alle Varianten von {version}',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Bilder/s',
  'compare.lost': 'Verlust/s',
  'compare.offset': 'Versatz',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Details',
  /** The dialog's close button. */
  'compare.close': 'Schließen',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Firmware schreiben',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    '{version} mit {variant} bei 0x{addr} schreiben (CRC {crc})? Es ändert sich nur {target:nom}. Vor dem Schreiben wird eine Sicherung heruntergeladen. Lassen Sie die Stromversorgung angeschlossen.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Original-Firmware wiederherstellen',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Original-Firmware {version} bei 0x{addr} schreiben (CRC {crc})? Es ändert sich nur {target:nom}. Vor dem Schreiben wird eine Sicherung heruntergeladen. Lassen Sie die Stromversorgung angeschlossen.',
} as const satisfies Translation<'patch', 'de'>;
