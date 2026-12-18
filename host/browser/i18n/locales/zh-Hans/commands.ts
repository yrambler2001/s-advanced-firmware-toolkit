/**
 * Namespace `commands`, 简体中文 (zh-Hans), translated from the English source: the Commands tab.
 *
 * Owner: phase 2. Covers the Commands tab in main.tsx and the messages `execute` in console.ts shows. The command names typed into the console (`ping`, `flash-map`) and every log line stay English.
 *
 * For translators: see the header of common.ts for the words used all over the page. Every quick command is a
 * button that sends one command to the device and prints its reply in the USB console (English); the
 * button's label is yours. Length-sensitive: the buttons sit in a grid on a phone.
 */

import type { Translation } from '../../types';

export default {
  /** Heading of the group of quick buttons. */
  'quick.title': '快捷命令',
  /* Buttons: each sends the console command named in its comment. */
  /** Button: sends `ping`, the device answers "pong". A word of the console (a network ping): translate it or keep it as your language does. */
  'quick.ping': 'Ping',
  /** Button: sends `version` (the software version of what is running). */
  'quick.version': '版本',
  /** Button: sends `uptime` (how long the device has been running). */
  'quick.uptime': '运行时间',
  /** Button: sends `jtag-status`. "JTAG" is the name of a debug interface: keep it. */
  'quick.jtagStatus': 'JTAG 状态',
  /** Button: does not send anything; it types `echo ` in the console's input so you add text to be echoed back. */
  'quick.echo': '回显',
  /** Button: sends `help` (lists the commands of the app). */
  'quick.help': '帮助',
  /** Button: reads the whole device (flash and decoded images) into one ZIP file; `quick.readDetail` says what it holds. One word: a verb ("Read"). */
  'quick.read': '读取',
  /**
   * The text under the Read button. "ZIP" is a file format. "4 MiB" is the flash size (write MB in your language, README: Units). "Firmware", "main bootloader" and "settings" are image targets: `common:target.*`. "auto-detected" refers to the settings variant.
   */
  'quick.readDetail':
    '下载带时间戳的 ZIP，其中包含原始的 4 MB 闪存，以及已解码的固件、主引导程序和自动检测到的设置。',

  /** Heading of the group of device actions (the two below). */
  'actions.title': '设备操作',
  /** Button, and the confirm dialog's heading and confirm button: starts the installed firmware from the app. Length-sensitive. */
  'quick.bootFirmware': '启动固件',
  /**
   * Button, and named word for word inside sentences (`{reset}` in the Bootloader tab): resets the device so it returns to the USB bootloader. Length-sensitive.
   */
  'quick.reset': '重置',
  /** The text of the confirm dialog for `quick.bootFirmware`. */
  'action.bootFirmware.detail': '这会断开应用的连接，并启动已安装的固件。',
  /** The confirm dialog's heading (with a question mark added) and its confirm button for Reset. Imperative; length-sensitive. */
  'action.reset.title': '重置设备',
  /** The text of the confirm dialog for Reset: "the board" is the device; "the bootloader" is its USB bootloader mode. */
  'action.reset.detail': '这会断开应用的连接，并让开发板返回引导程序。',

  /* ---- the Read button's outcome ---- */
  /** The line under the Read button after a read where some part failed. "errors.txt" is the file name in the ZIP: keep it. */
  'read.partial': '已请求下载部分 ZIP，详见 errors.txt。',
  /** The line under the Read button after a successful read (a sentence; the download was requested from the browser). */
  'read.done': '已请求下载 ZIP。',
  /** The line under the Read button after a read that was stopped by an error. */
  'read.stopped': '读取已停止，未创建 ZIP。',
  /**
   * A notice. `{errors}` is a list of reasons, already in your language (separated with "; " through `common:list.semicolon`): put the colon where your language wants it.
   */
  'read.partialNotice': '部分 ZIP：{errors}',
  'read.withPlain': '{result}{plain}',

  /**
   * A notice when Reset or Boot firmware is asked in the console with nothing connected. "the app" is the device's app (cafe:4111), the same word as in the guide.
   */
  'notice.connectFirst': '请先连接应用。',
} as const satisfies Translation<'commands', 'zh-Hans'>;
