/**
 * Namespace `settings`, Magyar (hu), translated from the English source: the Settings tab.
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
  'variant.label': 'Beállításváltozat · B-kulcs (2. kulcstár)',
  /** An option. `{variant}` is 1 or 2; `{size}` the size in bytes (the unit follows your language: README, Units). */
  'variant.option': '{variant}. változat · {size} B',
  /** A line under the choice. `{offset}` is a hex flash offset and `{addr}` the CPU address of the same place: keep both. */
  location: 'Flash-eltolás 0x{offset} · CPU-cím 0x{addr}',
  /** Button: downloads the settings as raw and firmware-processed files. A verb. Named word for word in `read.detail` (`{read}`). Length-sensitive. */
  'read.button': 'Beállítások kiolvasása',
  /** The result line after Identify or a full read (also logged in English). `{variant}` is 1 or 2 and `{size}` a number of bytes. */
  'result.detected': 'Felismert változat: {variant} · {size} B a flash-memóriában.',
  /**
   * The text under the buttons. `{identify}` and `{read}` are the buttons' own words, already in your language: quote them word for word. "raw" and "firmware-processed" are the two files that are saved.
   */
  'read.detail':
    'Az „{identify}” gomb a flash-memóriából választja ki a változatot. A „{read}” gomb külön tölti le a nyers és a firmware által feldolgozott fájlokat. Kérés esetén engedélyezze a több letöltést.',

  /** Label of the file input: the file to encode into a settings block. */
  'encode.label': 'Beállítások kódolása',
  /** A hint: the "raw file" is the decoded settings file saved by Read settings; encoding it gives the original block. */
  'encode.detail': 'Az eredeti beállításblokk előállításához használja a nyers fájlt.',
  /** Button. A verb. Length-sensitive. */
  'encode.submit': 'Beállítások kódolása',

  /* ---- write (the form is shared with Images) ---- */
  /** Heading of the write form for settings. */
  'write.heading': 'Beállítások írása',
  /** Not visible: the screen-reader name of the format choice. */
  'write.formatLabel': 'Beállítások bemeneti formátuma',
  /** An option: the file holds decoded pages, which the connected device encodes before writing. */
  'write.plaintext': 'Dekódolt lapok · kódolás ezen az eszközön',
  /** An option: the file is an already encoded 64 KiB settings block. */
  'write.encoded': 'Kódolt 64 KB-os beállításblokk',
  /** The file input's accessible name. */
  'write.file': 'Írandó beállítások',
  /**
   * `{target}` is the variant's label ("Settings variant 1"), already in your language, followed by the hex address; `{size}` a number of bytes. "Decoded bytes" are the size of the raw settings file.
   */
  'write.detail':
    '{target} · 0x{addr}. Használjon {size} B dekódolt adatot, vagy az ehhez az eszközhöz és változathoz kódolt blokkot.',
  /** Button: reviews the settings write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Beállítások írásának áttekintése',
} as const satisfies Translation<'settings', 'hu'>;
