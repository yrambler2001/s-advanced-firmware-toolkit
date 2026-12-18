/**
 * Namespace `patch`, 简体中文 (zh-Hans), translated from the English source: the Patch tab.
 *
 * Owner: phase 2. Covers `Patch` in flash.tsx. Patch names ("3.8.1.24 8->32") are data and stay as they are.
 *
 * For translators: see the header of common.ts for the words used all over the page. A patch is an edit of
 * the installed firmware (named by the firmware version and a change such as "8->32"). The firmware is "stock"
 * when it is the original and "patched" when a patch is applied; Patch applies one, Unpatch removes it.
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
  /** The result line before Identify was pressed. "Both patches" are the two patch rows below. */
  'result.identify': '请先识别已安装的固件，以检查两个补丁。',
  /** The result line: `{patch}` is the matched patch's name ("3.8.1.24 8->32"): keep it. "Patched" = the patch is applied. */
  'result.patched': '{patch} · 已验证为已打补丁的固件。',
  /** The result line: `{patch}` is a patch name. "Stock" = the original firmware, no patch applied. */
  'result.stock': '{patch} · 已验证为原厂固件。',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': '未知固件，两个补丁都不匹配。',
  /* A patch's row: its state under the name. */
  /** A patch row's state before Identify: `{size}` is the patch size with the thousands separator of the browser, then the unit "bytes". */
  'row.size': '{size} 字节',
  /** A patch row's state after Identify: this patch does not match the installed firmware. A label. */
  'row.noMatch': '不匹配',
  /** A patch row's state: the patch is applied. A label (an adjective). */
  'row.patched': '已打补丁',
  /** A patch row's state: the installed firmware is the original. A label (an adjective). */
  'row.stock': '原厂',
  /** A patch row's note (the custom firmware's patches only): how often the camera sends the frame it measures temperature with. `{every}` / `{stockEvery}` are frame counts, `{seconds}` / `{stockSeconds}` the time between two such frames, already formatted. "Stock" = the original firmware. */
  'row.temperature': '每 {every} 帧中有 1 帧（间隔 {seconds} 秒）用于测量温度，因使用不同的校准设置而不在屏幕上显示；原厂固件：每 {stockEvery} 帧 1 帧（{stockSeconds} 秒）。',
  /** Button of a patch row: applies the patch. Next to `unpatch.button`; a verb. Length-sensitive: two buttons per row on a phone. */
  'patch.button': '打补丁',
  /** Button of a patch row: removes the patch. A verb, the reverse of `patch.button`. Length-sensitive. */
  'unpatch.button': '撤销补丁',
  /**
   * The text under the rows. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    '只有 SHA-256 完全一致才能启用更改。应用会自动对修改后的固件编码。确认写入之前，请先保存原始块。',

  /* ---- the confirm dialogs ---- */
  /** The patch question's heading (with a question mark) and confirm button. Length-sensitive. */
  'patch.title': '给固件打补丁',
  /**
   * The confirm dialog's text. `{patch}` is the patch name: keep it. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'patch.confirm':
    '在 0x{addr} 应用 {patch}（CRC {crc}）？只有{target}会改变。写入前会先下载备份。请保持供电。',
  /** The unpatch question's heading and confirm button. Length-sensitive. */
  'unpatch.title': '撤销固件补丁',
  /** The confirm dialog's text; same params as `patch.confirm`. */
  'unpatch.confirm':
    '在 0x{addr} 移除 {patch}（CRC {crc}）？只有{target}会改变。写入前会先下载备份。请保持供电。',
} as const satisfies Translation<'patch', 'zh-Hans'>;
