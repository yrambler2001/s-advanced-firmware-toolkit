/**
 * Namespace `app`, 简体中文 (zh-Hans), translated from the English source: the shell.
 *
 * Owner: phase 1. Covers main.tsx (App, the header, the connection guide, the status line, the
 * connect button, the notice's container, the tab names, the USB console panel's labels and the
 * confirm dialog's own words) and components/LanguageSwitch.tsx. The sentences inside the tabs
 * and the messages the session makes belong to the tab namespaces and `shared`.
 *
 * For translators: see the header of common.ts for the words used all over the page (key slots 1 and 2 are
 * not firmware slots; image targets; flash block; encode and decode). The six tab names are the labels
 * of one row of buttons that has to fit a 360 px wide phone: keep them as short as the English.
 */

import type { Translation } from '../../types';

export default {
  'usbTest.label': "USB 测试",
  'usbTest.disconnectFirst': "运行 USB 测试前请先断开连接",
  'usbTest.description': "选择设备并使用默认设置运行 USB 测试",
  'usbTest.selectDevice': "选择设备",
  'usbTest.activity': "正在测试 USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · 设备控制台',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': '设备控制台',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': '作者：{author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': '连接指南',

  /* ---- connection guide (the dialog) ---- */
  /** The heading of the connection guide dialog (the same words as the button `header.guide`). */
  'guide.title': '连接指南',
  /**
   * A step of the connection guide (an ordered list, four steps). "bootloader 0.4" and "app 0.5" are version numbers of the device's software: keep them. "CRC32" is a checksum format: keep the name. "USB serial devices" are older devices that show up as serial ports.
   */
  'guide.step1':
    '请使用 USB bulk 引导程序 0.4 和应用 0.5 或更新版本。镜像和设置的传输需要新的 CRC32 格式。较旧的 USB 串口设备不会出现在选择器中。',
  /**
   * A step of the guide. `**WebUSB**` is bold markup around a technology name: keep the markup and the name. "Chrome", "Edge" and "Android" are names; "HTTPS" stays.
   */
  'guide.step2':
    '关闭其他 USB 客户端。在桌面端的 Chrome 或 Edge 中使用 **WebUSB**，或在 Android 上通过 HTTPS 使用 Chrome。',
  /**
   * A step of the guide. `**{connect}**` is the connect button and `**{bootloaderTab}**` the tab: both arrive in your language, quote them word for word. `{id}` is the USB id (cafe:4101): keep it inside the `code` marks. "USB bootloader" is the device's boot-time USB mode.
   */
  'guide.step3':
    '选择 **{connect}** 并选中开发板。复位后，它会显示为 USB 引导程序（`{id}`）。控制台会检查版本，并自动打开 **{bootloaderTab}**。',
  /**
   * A step of the guide. `{startApp}` and `{connect}` are the buttons' own words (already in your language); `{id}` is the USB id of the app (cafe:4111): keep it.
   */
  'guide.step4':
    '如果已连接引导程序，请选择 **{startApp}** 并确认。等待 USB 重新连接，然后用 **{connect}** 选择应用（`{id}`）。',
  /**
   * A paragraph of the guide. "Reads, encodes and backups" are the page's actions (read from the device, encode a file, back up a block): each downloads a file to the computer. "Raw block writes" are the Flash tab's block replacement.
   */
  'guide.backups':
    '读取、编码和备份生成的文件都会自动下载。继续之前，请确认每份备份都已保存。原始块写入在编程前也会下载之前的块。',
  /**
   * A paragraph of the guide. "Write acknowledgement" is the board's reply that a write was received; "block CRC" is the checksum of one 64 KiB flash block the console reads back to check a write.
   */
  'guide.retries':
    '读取和编码最多会尝试三次。如果写入确认丢失，控制台会检查块的 CRC，而不会再次写入。如果无法验证该块，请先检查它，再确认下一次写入。',
  /** Button that closes the dialog: an acknowledgement ("Got it", "OK"). Length-sensitive. */
  'guide.close': '知道了',

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': '引导程序已连接',
  /** The app is connected. Length-sensitive. */
  'status.connected': '已连接',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': '正在连接…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': '未连接',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': '连接设备',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': '断开连接',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': '工具',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': '设备控制',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': '命令',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': '镜像',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': '设置',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': '闪存',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': '补丁',
  /**
   * Tab: the developer tab of the USB bootloader (connect it, start the installed app). "(Dev)" marks it as a developer tab: keep it. Named inside sentences (`{bootloaderTab}`), word for word. Length-sensitive tab name.
   */
  'tab.bootloader': '引导程序（Dev）',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'USB 控制台',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': '复制日志',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': '清除日志',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': '命令',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': '输入命令…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': '发送命令',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}？',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': '语言',
} as const satisfies Translation<'app', 'zh-Hans'>;
