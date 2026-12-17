/**
 * Namespace `settings`, Français (fr), translated from the English source: the Settings tab.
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
  'variant.label': 'Variante de paramètres · clé B (logement 2)',
  /** An option. `{variant}` is 1 or 2; `{size}` the size in bytes (the unit follows your language: README, Units). */
  'variant.option': 'Variante {variant} · {size} o',
  /** A line under the choice. `{offset}` is a hex flash offset and `{addr}` the CPU address of the same place: keep both. */
  location: 'Offset flash 0x{offset} · adresse CPU 0x{addr}',
  /** Button: downloads the settings as raw and firmware-processed files. A verb. Named word for word in `read.detail` (`{read}`). Length-sensitive. */
  'read.button': 'Lire les paramètres',
  /** The result line after Identify or a full read (also logged in English). `{variant}` is 1 or 2 and `{size}` a number of bytes. */
  'result.detected': 'Variante {variant} détectée · {size} o en flash.',
  /**
   * The text under the buttons. `{identify}` and `{read}` are the buttons' own words, already in your language: quote them word for word. "raw" and "firmware-processed" are the two files that are saved.
   */
  'read.detail':
    '« {identify} » choisit la variante d’après la flash. « {read} » télécharge séparément les fichiers bruts et traités par le firmware. Autorisez les téléchargements multiples si le navigateur le demande.',

  /** Label of the file input: the file to encode into a settings block. */
  'encode.label': 'Encoder les paramètres',
  /** A hint: the "raw file" is the decoded settings file saved by Read settings; encoding it gives the original block. */
  'encode.detail': 'Utilisez le fichier brut pour reproduire le bloc de paramètres d’origine.',
  /** Button. A verb. Length-sensitive. */
  'encode.submit': 'Encoder les paramètres',

  /* ---- write (the form is shared with Images) ---- */
  /** Heading of the write form for settings. */
  'write.heading': 'Écrire les paramètres',
  /** Not visible: the screen-reader name of the format choice. */
  'write.formatLabel': 'Format d’entrée des paramètres',
  /** An option: the file holds decoded pages, which the connected device encodes before writing. */
  'write.plaintext': 'Pages décodées · encoder sur cet appareil',
  /** An option: the file is an already encoded 64 KiB settings block. */
  'write.encoded': 'Bloc de paramètres encodé de 64 Ko',
  /** The file input's accessible name. */
  'write.file': 'Paramètres à écrire',
  /**
   * `{target}` is the variant's label ("Settings variant 1"), already in your language, followed by the hex address; `{size}` a number of bytes. "Decoded bytes" are the size of the raw settings file.
   */
  'write.detail':
    '{target} · 0x{addr}. Utilisez {size} o décodés ou un bloc encodé pour cet appareil et cette variante.',
  /** Button: reviews the settings write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Vérifier l’écriture',
} as const satisfies Translation<'settings', 'fr'>;
