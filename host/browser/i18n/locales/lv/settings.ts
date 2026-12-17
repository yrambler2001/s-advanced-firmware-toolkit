/**
 * Namespace `settings`, Latviešu (lv), translated from the English source: the Settings tab.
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
  'variant.label': 'Iestatījumu variants · Atslēga B (krātuve 2)',
  /** An option. `{variant}` is 1 or 2; `{size}` the size in bytes (the unit follows your language: README, Units). */
  'variant.option': 'Variants {variant} · {size} B',
  /** A line under the choice. `{offset}` is a hex flash offset and `{addr}` the CPU address of the same place: keep both. */
  location: 'Nobīde zibatmiņā 0x{offset} · CPU adrese 0x{addr}',
  /** Button: downloads the settings as raw and firmware-processed files. A verb. Named word for word in `read.detail` (`{read}`). Length-sensitive. */
  'read.button': 'Nolasīt iestatījumus',
  /** The result line after Identify or a full read (also logged in English). `{variant}` is 1 or 2 and `{size}` a number of bytes. */
  'result.detected': 'Noteikts variants {variant} · {size} B zibatmiņā.',
  /**
   * The text under the buttons. `{identify}` and `{read}` are the buttons' own words, already in your language: quote them word for word. "raw" and "firmware-processed" are the two files that are saved.
   */
  'read.detail':
    '„{identify}“ izvēlas variantu no zibatmiņas. „{read}“ lejupielādē neapstrādātos un aparātprogrammatūras apstrādātos failus atsevišķi. Ja tiek prasīts, atļaujiet vairākas lejupielādes.',

  /** Label of the file input: the file to encode into a settings block. */
  'encode.label': 'Kodēt iestatījumus',
  /** A hint: the "raw file" is the decoded settings file saved by Read settings; encoding it gives the original block. */
  'encode.detail': 'Izmantojiet neapstrādāto failu, lai atveidotu sākotnējo iestatījumu bloku.',
  /** Button. A verb. Length-sensitive. */
  'encode.submit': 'Kodēt iestatījumus',

  /* ---- write (the form is shared with Images) ---- */
  /** Heading of the write form for settings. */
  'write.heading': 'Ierakstīt iestatījumus',
  /** Not visible: the screen-reader name of the format choice. */
  'write.formatLabel': 'Iestatījumu ievades formāts',
  /** An option: the file holds decoded pages, which the connected device encodes before writing. */
  'write.plaintext': 'Dekodētas lapas · kodēt šajā ierīcē',
  /** An option: the file is an already encoded 64 KiB settings block. */
  'write.encoded': 'Kodēts 64 KB iestatījumu bloks',
  /** The file input's accessible name. */
  'write.file': 'Ierakstāmie iestatījumi',
  /**
   * `{target}` is the variant's label ("Settings variant 1"), already in your language, followed by the hex address; `{size}` a number of bytes. "Decoded bytes" are the size of the raw settings file.
   */
  'write.detail':
    '{target} · 0x{addr}. Izmantojiet {size} B dekodētu datu vai šai ierīcei un variantam kodētu bloku.',
  /** Button: reviews the settings write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Pārskatīt iestatījumu ierakstīšanu',
} as const satisfies Translation<'settings', 'lv'>;
