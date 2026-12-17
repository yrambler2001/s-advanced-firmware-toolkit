/**
 * Namespace `settings`, 简体中文 (zh-Hans), translated from the English source: the Settings tab.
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
  'variant.label': '设置变体 · 密钥 B（密钥槽 2）',
  /** An option. `{variant}` is 1 or 2; `{size}` the size in bytes (the unit follows your language: README, Units). */
  'variant.option': '变体 {variant} · {size} 字节',
  /** A line under the choice. `{offset}` is a hex flash offset and `{addr}` the CPU address of the same place: keep both. */
  location: '闪存偏移 0x{offset} · CPU 地址 0x{addr}',
  /** Button: downloads the settings as raw and firmware-processed files. A verb. Named word for word in `read.detail` (`{read}`). Length-sensitive. */
  'read.button': '读取设置',
  /** The result line after Identify or a full read (also logged in English). `{variant}` is 1 or 2 and `{size}` a number of bytes. */
  'result.detected': '检测到变体 {variant} · 闪存中为 {size} 字节。',
  /**
   * The text under the buttons. `{identify}` and `{read}` are the buttons' own words, already in your language: quote them word for word. "raw" and "firmware-processed" are the two files that are saved.
   */
  'read.detail':
    '“{identify}”会根据闪存选择变体。“{read}”会分别下载原始文件和固件处理后的文件。如有提示，请允许多个下载。',

  /** Label of the file input: the file to encode into a settings block. */
  'encode.label': '编码设置',
  /** A hint: the "raw file" is the decoded settings file saved by Read settings; encoding it gives the original block. */
  'encode.detail': '用原始文件可重现原来的设置块。',
  /** Button. A verb. Length-sensitive. */
  'encode.submit': '编码设置',

  /* ---- write (the form is shared with Images) ---- */
  /** Heading of the write form for settings. */
  'write.heading': '写入设置',
  /** Not visible: the screen-reader name of the format choice. */
  'write.formatLabel': '设置输入格式',
  /** An option: the file holds decoded pages, which the connected device encodes before writing. */
  'write.plaintext': '已解码的页 · 由本设备编码',
  /** An option: the file is an already encoded 64 KiB settings block. */
  'write.encoded': '已编码的 64 KB 设置块',
  /** The file input's accessible name. */
  'write.file': '要写入的设置',
  /**
   * `{target}` is the variant's label ("Settings variant 1"), already in your language, followed by the hex address; `{size}` a number of bytes. "Decoded bytes" are the size of the raw settings file.
   */
  'write.detail':
    '{target} · 0x{addr}。请使用 {size} 字节的已解码数据，或针对本设备和该变体编码的块。',
  /** Button: reviews the settings write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': '检查设置写入',
} as const satisfies Translation<'settings', 'zh-Hans'>;
