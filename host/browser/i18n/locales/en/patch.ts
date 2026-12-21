/**
 * Namespace `patch`, English source: the Patch tab.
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

import type { NamespaceMessages } from '../../types';

export default {
  /**
   * The tab's heading. `{target}` is the firmware's label ("Firmware 1"), already in your language; `<address/>` is the hex address, placed by the page: keep the tag.
   */
  title: '{target} · <address/>',
  /* The result line under Identify. */
  /** The result line while the firmware is being checked. `{target}` is the firmware's name ("Firmware 1"), already in your language: it may be declined. */
  'result.checking': 'Checking {target}…',
  /** The result line before Identify was pressed. The options below can be browsed without a camera. */
  'result.identify': 'Identify the installed firmware to check it against these options.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Stock firmware verified.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Modified firmware verified: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Unknown firmware. It has no options here.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'On the camera',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Firmware version',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Connect a camera and click {identify} to apply.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'The camera runs {version}; switch to {version} to apply.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Apply',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Restore stock',
  /** Button: opens a table of every variant. */
  'compare.button': 'Compare all variants',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Only an exact SHA-256 match enables a change. The app encodes the modified firmware automatically. Save the original block before confirming the write.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Picture: sent and shown.',
  'letter.pictureNext': 'Goes into the next picture; not sent on its own.',
  'letter.temperature': 'Temperature frame: sent, not shown; used to measure temperature.',
  'letter.temperatureNext': 'Goes into the next temperature frame; not sent on its own.',
  'letter.shutter': 'Shutter frame: sent while the shutter is closed; used to calibrate the picture, not shown.',
  'letter.shutterNext': 'Goes into the next shutter frame; not sent on its own.',
  'letter.adjust': 'Shutter closed: only adjusts the sensor (each pixel\'s trim).',
  'letter.unused': 'Not used.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Stock',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'With these options',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'In 2 s: {pictures} pictures, {temperature} temperature frames',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'In 2 s: {pictures} pictures',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'picture',
  'legend.temperature': 'temperature frame',
  'legend.shutter': 'shutter frame',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'goes into the next one',
  'legend.adjust': 'sensor adjust',
  'legend.unused': 'unused',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'shutter closed',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'All variants of {version}',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Pictures/s',
  'compare.lost': 'Lost/s',
  'compare.offset': 'Offset',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Details',
  /** The dialog's close button. */
  'compare.close': 'Close',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Write firmware',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Write {version} with {variant} at 0x{addr} (CRC {crc})? Only {target} will change. A backup will download before writing. Keep power connected.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Restore stock firmware',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Write the stock {version} firmware at 0x{addr} (CRC {crc})? Only {target} will change. A backup will download before writing. Keep power connected.',
} as const satisfies NamespaceMessages;
