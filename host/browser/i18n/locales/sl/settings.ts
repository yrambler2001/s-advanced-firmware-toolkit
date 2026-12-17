/**
 * Namespace `settings`, Slovenščina (sl), translated from the English source: the Settings tab.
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
  'variant.label': 'Varianta nastavitev · Ključ B (shramba 2)',
  /** An option. `{variant}` is 1 or 2; `{size}` the size in bytes (the unit follows your language: README, Units). */
  'variant.option': 'Varianta {variant} · {size} B',
  /** A line under the choice. `{offset}` is a hex flash offset and `{addr}` the CPU address of the same place: keep both. */
  location: 'Odmik v bliskovnem pomnilniku 0x{offset} · naslov CPU 0x{addr}',
  /** Button: downloads the settings as raw and firmware-processed files. A verb. Named word for word in `read.detail` (`{read}`). Length-sensitive. */
  'read.button': 'Preberi nastavitve',
  /** The result line after Identify or a full read (also logged in English). `{variant}` is 1 or 2 and `{size}` a number of bytes. */
  'result.detected': 'Prepoznana varianta {variant} · {size} B v bliskovnem pomnilniku.',
  /**
   * The text under the buttons. `{identify}` and `{read}` are the buttons' own words, already in your language: quote them word for word. "raw" and "firmware-processed" are the two files that are saved.
   */
  'read.detail':
    'Gumb „{identify}“ izbere varianto iz bliskovnega pomnilnika. Gumb „{read}“ ločeno prenese neobdelane datoteke in datoteke, ki jih je obdelala vdelana programska oprema. Če vas brskalnik vpraša, dovolite več prenosov.',

  /** Label of the file input: the file to encode into a settings block. */
  'encode.label': 'Kodiraj nastavitve',
  /** A hint: the "raw file" is the decoded settings file saved by Read settings; encoding it gives the original block. */
  'encode.detail': 'Z neobdelano datoteko ustvarite prvotni blok nastavitev.',
  /** Button. A verb. Length-sensitive. */
  'encode.submit': 'Kodiraj nastavitve',

  /* ---- write (the form is shared with Images) ---- */
  /** Heading of the write form for settings. */
  'write.heading': 'Zapis nastavitev',
  /** Not visible: the screen-reader name of the format choice. */
  'write.formatLabel': 'Vhodna oblika nastavitev',
  /** An option: the file holds decoded pages, which the connected device encodes before writing. */
  'write.plaintext': 'Dekodirane strani · kodiranje v tej napravi',
  /** An option: the file is an already encoded 64 KiB settings block. */
  'write.encoded': 'Kodiran blok nastavitev 64 KB',
  /** The file input's accessible name. */
  'write.file': 'Nastavitve za zapis',
  /**
   * `{target}` is the variant's label ("Settings variant 1"), already in your language, followed by the hex address; `{size}` a number of bytes. "Decoded bytes" are the size of the raw settings file.
   */
  'write.detail':
    '{target} · 0x{addr}. Uporabite {size} B dekodiranih podatkov ali blok, kodiran za to napravo in to varianto.',
  /** Button: reviews the settings write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Preglej zapis nastavitev',
} as const satisfies Translation<'settings', 'sl'>;
