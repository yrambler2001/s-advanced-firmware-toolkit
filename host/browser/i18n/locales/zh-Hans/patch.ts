/**
 * Namespace `patch`, 简体中文 (zh-Hans), translated from the English source: the Patch tab.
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
  'result.checking': '正在检查{target}…',
  /** The result line before Identify was pressed. */
  'result.identify': '识别已安装的固件，以与这些选项对照。',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · 已验证为原厂固件。',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · 已验证修改后的固件：{variant}。',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': '未知固件。这里没有它的选项。',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': '相机当前',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': '固件版本',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': '连接相机并点击{identify}后即可应用。',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': '相机运行的是 {version}；切换到 {version} 后即可应用。',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': '应用',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': '恢复原厂',
  /** Button: opens a table of every variant. */
  'compare.button': '比较所有变体',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    '只有 SHA-256 完全一致才能启用更改。应用会自动对修改后的固件编码。确认写入之前，请先保存原始块。',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} 秒：{meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': '画面：发送并显示。',
  'letter.pictureNext': '计入下一幅画面；不单独发送。',
  'letter.temperature': '温度帧：发送但不显示；用于测量温度。',
  'letter.temperatureNext': '计入下一个温度帧；不单独发送。',
  'letter.shutter': '快门帧：在快门关闭时发送；用于校准画面，不显示。',
  'letter.shutterNext': '计入下一个快门帧；不单独发送。',
  'letter.adjust': '快门关闭：仅调整传感器（每个像素的微调）。',
  'letter.unused': '未使用。',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} 秒',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': '原厂',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': '使用这些选项',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': '2 秒内：{pictures} 幅画面，{temperature} 个温度帧',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': '2 秒内：{pictures} 幅画面',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': '画面',
  'legend.temperature': '温度帧',
  'legend.shutter': '快门帧',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': '计入下一个',
  'legend.adjust': '传感器调整',
  'legend.unused': '未使用',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': '快门关闭',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': '{version} 的所有变体',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': '画面/秒',
  'compare.lost': '损失/秒',
  'compare.offset': '偏移',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': '详情',
  /** The dialog's close button. */
  'compare.close': '关闭',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': '写入固件',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    '在 0x{addr} 写入 {version}（{variant}，CRC {crc}）？只有{target}会改变。写入前会先下载备份。请保持供电。',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': '恢复原厂固件',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    '在 0x{addr} 写入原厂固件 {version}（CRC {crc}）？只有{target}会改变。写入前会先下载备份。请保持供电。',
} as const satisfies Translation<'patch', 'zh-Hans'>;
