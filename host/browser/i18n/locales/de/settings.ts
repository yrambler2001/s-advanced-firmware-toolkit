/**
 * Namespace `settings`, Deutsch (de), translated from the English source: the Settings tab.
 *
 * Owner: phase 2. Covers `Settings` in images.tsx and the settings half of the WriteForm.
 *
 * For translators: see the header of common.ts for the words used all over the page. The settings block of
 * the device comes in two layouts, "variant 1" and "variant 2" (128 and 64 bytes); the variant label
 * also names the HARDWARE KEY used to encode it: "Key B (slot 2)", where "slot 2" is a KEY slot, not a
 * firmware slot. Keep "Key B" and the digit.
 */

import type { Translation } from '../../types';

export default {
  /**
   * Label of the variant choice. "Key B (slot 2)": the settings are encoded with Key B, kept in key slot 2 (a KEY slot, not a firmware slot). Keep "B" and "2".
   */
  'variant.label': 'Einstellungsvariante · Schlüssel B (Schlüsselplatz 2)',
  /** An option. `{variant}` is 1 or 2; `{size}` the size in bytes (the unit follows your language: README, Units). */
  'variant.option': 'Variante {variant} · {size} B',
  /** A line under the choice. `{offset}` is a hex flash offset and `{addr}` the CPU address of the same place: keep both. */
  location: 'Flash-Offset 0x{offset} · CPU-Adresse 0x{addr}',
  /** Button: downloads the settings as raw and firmware-processed files. A verb. Named word for word in `read.detail` (`{read}`). Length-sensitive. */
  'read.button': 'Einstellungen lesen',
  /** The result line after Identify or a full read (also logged in English). `{variant}` is 1 or 2 and `{size}` a number of bytes. */
  'result.detected': 'Variante {variant} erkannt · {size} B im Flash.',
  /**
   * The text under the buttons. `{identify}` and `{read}` are the buttons' own words, already in your language: quote them word for word. "raw" and "firmware-processed" are the two files that are saved.
   */
  'read.detail':
    '„{identify}“ wählt die Variante anhand des Flash-Speichers aus. „{read}“ lädt Roh- und firmwareverarbeitete Dateien getrennt herunter. Erlauben Sie mehrere Downloads, falls Sie dazu aufgefordert werden.',

  /** Label of the file input: the file to encode into a settings block. */
  'encode.label': 'Einstellungen kodieren',
  /** A hint: the "raw file" is the decoded settings file saved by Read settings; encoding it gives the original block. */
  'encode.detail': 'Mit der Rohdatei lässt sich der ursprüngliche Einstellungsblock reproduzieren.',
  /** Button. A verb. Length-sensitive. */
  'encode.submit': 'Einstellungen kodieren',

  /* ---- write (the form is shared with Images) ---- */
  /** Heading of the write form for settings. */
  'write.heading': 'Einstellungen schreiben',
  /** Not visible: the screen-reader name of the format choice. */
  'write.formatLabel': 'Eingabeformat der Einstellungen',
  /** An option: the file holds decoded pages, which the connected device encodes before writing. */
  'write.plaintext': 'Dekodierte Seiten · auf diesem Gerät kodieren',
  /** An option: the file is an already encoded 64 KiB settings block. */
  'write.encoded': 'Kodierter 64-KB-Einstellungsblock',
  /** The file input's accessible name. */
  'write.file': 'Zu schreibende Einstellungen',
  /**
   * `{target}` is the variant's label ("Settings variant 1"), already in your language, followed by the hex address; `{size}` a number of bytes. "Decoded bytes" are the size of the raw settings file.
   */
  'write.detail':
    '{target} · 0x{addr}. Verwenden Sie {size} dekodierte Bytes oder einen für dieses Gerät und diese Variante kodierten Block.',
  /** Button: reviews the settings write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Schreiben prüfen',
} as const satisfies Translation<'settings', 'de'>;
