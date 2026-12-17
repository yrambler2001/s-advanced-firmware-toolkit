/**
 * Namespace `settings`, Български (bg), translated from the English source: the Settings tab.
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
  'variant.label': 'Вариант на настройките · Ключ B (хранилище 2)',
  /** An option. `{variant}` is 1 or 2; `{size}` the size in bytes (the unit follows your language: README, Units). */
  'variant.option': 'Вариант {variant} · {size} Б',
  /** A line under the choice. `{offset}` is a hex flash offset and `{addr}` the CPU address of the same place: keep both. */
  location: 'Отместване във флаш 0x{offset} · CPU адрес 0x{addr}',
  /** Button: downloads the settings as raw and firmware-processed files. A verb. Named word for word in `read.detail` (`{read}`). Length-sensitive. */
  'read.button': 'Четене на настройките',
  /** The result line after Identify or a full read (also logged in English). `{variant}` is 1 or 2 and `{size}` a number of bytes. */
  'result.detected': 'Разпознат вариант {variant} · {size} Б във флаш паметта.',
  /**
   * The text under the buttons. `{identify}` and `{read}` are the buttons' own words, already in your language: quote them word for word. "raw" and "firmware-processed" are the two files that are saved.
   */
  'read.detail':
    'Бутонът „{identify}“ избира варианта от флаш паметта. Бутонът „{read}“ изтегля поотделно необработените файлове и файловете, обработени от фърмуера. Ако браузърът попита, разрешете няколко изтегляния.',

  /** Label of the file input: the file to encode into a settings block. */
  'encode.label': 'Кодиране на настройките',
  /** A hint: the "raw file" is the decoded settings file saved by Read settings; encoding it gives the original block. */
  'encode.detail': 'Използвайте необработения файл, за да получите оригиналния блок с настройки.',
  /** Button. A verb. Length-sensitive. */
  'encode.submit': 'Кодиране на настройките',

  /* ---- write (the form is shared with Images) ---- */
  /** Heading of the write form for settings. */
  'write.heading': 'Запис на настройките',
  /** Not visible: the screen-reader name of the format choice. */
  'write.formatLabel': 'Входен формат на настройките',
  /** An option: the file holds decoded pages, which the connected device encodes before writing. */
  'write.plaintext': 'Декодирани страници · кодиране на това устройство',
  /** An option: the file is an already encoded 64 KiB settings block. */
  'write.encoded': 'Кодиран блок с настройки от 64 КБ',
  /** The file input's accessible name. */
  'write.file': 'Настройки за запис',
  /**
   * `{target}` is the variant's label ("Settings variant 1"), already in your language, followed by the hex address; `{size}` a number of bytes. "Decoded bytes" are the size of the raw settings file.
   */
  'write.detail':
    '{target} · 0x{addr}. Използвайте {size} Б декодирани данни или блок, кодиран за това устройство и този вариант.',
  /** Button: reviews the settings write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Преглед на записа на настройките',
} as const satisfies Translation<'settings', 'bg'>;
