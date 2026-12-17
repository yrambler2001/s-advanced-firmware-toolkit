/**
 * Namespace `shared`, 简体中文 (zh-Hans), translated from the English source: what several tabs share.
 *
 * Owner: phase 2. Covers what several tabs share: the session's notices (session.ts), the activity names shown in the console's status line, and the sentences the session asks (controls.tsx has no text of its own: each tab names its Submit labels).
 *
 * For translators: see the header of common.ts for the words used all over the page.
 */

import type { Translation } from '../../types';

export default {
  /* ---- unsupported browser: the notice, and the first line of the USB console log (English there) ---- */
  /** A notice shown at the top of the page when the browser cannot use WebUSB. "WebUSB", "Chrome" and "Edge" are names: keep them. */
  'unsupported.noWebusb':
    'WebUSB 不可用。请在 Android 上使用 Chrome，或在桌面端使用 Chrome 或 Edge。',
  /** A notice: WebUSB needs a secure address. "HTTPS" and "localhost" are technical terms; "Chrome" and "Android" are names. */
  'unsupported.insecure':
    'USB 访问需要 HTTPS 或 localhost。在 Android 上，请在 Chrome 中打开 HTTPS 页面。',

  /* ---- activity: what the console is doing, in the USB console's status line. The code compares the English values
   * (`Idle`, `Checking firmware`, ...): only the text shown is translated. One or two words, a noun or a
   * present participle ("Idle", "Writing", "Checking firmware"). ---- */
  /**
   * The USB console's status line says what the page is doing: one of these words, always a word or two (a noun or a participle: "Idle", "Writing"). Length-sensitive: it shares a row with the traffic counters.
   */
  'activity.idle': '空闲',
  /**
   * What each activity means, in the order below: Connecting = opening the USB session; Closing = closing it; Writing = programming flash; Identifying = finding out the settings variant; Checking firmware = identifying the firmware for the Patch tab; Receiving = downloading an image from the device; Encoding = turning a plaintext file into an encoded image; Preparing = checking a file before a write; Reading = reading flash blocks; Checking = asking for a block's CRC; Reviewing = waiting for the answer to a confirm dialog; Sending = sending a command; Comparing = comparing a file with the device's flash; Backing up = saving the backup before a write; Starting app = the bootloader starts the installed app.
   */
  'activity.connecting': '正在连接',
  'activity.closing': '正在关闭',
  'activity.writing': '正在写入',
  'activity.identifying': '正在识别',
  'activity.checkingFirmware': '正在检查固件',
  'activity.receiving': '正在接收',
  'activity.encoding': '正在编码',
  'activity.preparing': '正在准备',
  'activity.reading': '正在读取',
  'activity.checking': '正在校验',
  'activity.reviewing': '等待确认',
  'activity.sending': '正在发送',
  'activity.comparing': '正在比较',
  'activity.backingUp': '正在备份',
  'activity.startingApp': '正在启动应用',

  /* ---- the question after a backup downloaded, before a write ---- */
  /**
   * The confirm dialog's heading and its confirm button, asked after a backup file was downloaded and before anything is written ("Continue writing" + the question mark of `app:confirm.title`). Imperative. Length-sensitive: it is a button.
   */
  'backup.title': '继续写入',
  /**
   * `{file}` is the downloaded backup's file name: keep it. "Cancel" is the dialog's Cancel button (common:cancel): quote it word for word if you name it.
   */
  'backup.detail': '请确认“{file}”已下载完成。如果备份被拦截或没有保存，请点击“取消”。',
} as const satisfies Translation<'shared', 'zh-Hans'>;
