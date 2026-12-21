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
  /** Under the letter rows: what the letters mean. Keep the letters P, T, S, p, t, s, c and x as they are. */
  'letters.legend':
    '每次采集一个字母，位于其时间点。P、T、S：完成一个已发送帧（画面、温度、快门）的采集；p、t、s：计入下一个同类帧的采集；c：仅调整传感器；x：未使用。阴影部分（0 秒之前）：快门组。',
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

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': '{version} 的所有变体',
  /** A column heading: what the variant does. */
  'compare.description': '说明',
  /** A column heading, one per option, ticked where the variant takes the option's second choice: `{choice}` and `{other}` are choice labels ("32 fps", "25 fps"), already in your language. */
  'compare.change': '{choice}（而非 {other}）',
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
