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
  'header.github': 'GitHub 上的本工具箱',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows 可能需要针对每种设备模式的 WinUSB 驱动程序：原始相机、引导加载程序 (cafe:4101) 和应用程序 (cafe:4111)。当每种模式出现时，重复 Zadig 步骤。",
  "guide.title": "连接指南",
  "guide.github": "在 GitHub 上查看更多信息和视频",
  "guide.retry": "当设备在握手期间重置并返回到之前的固件时，测试可能会失败。重试是自动的。若仍失败，则重复测试；如果设备不再列出，请重新连接或重新启动该设备。",
  "guide.step1": "单击 {test} 并选择设备。如果出现 {select}，请单击它并在每次重置或重试后再次选择设备。",
  "guide.step2": "单击 {connect} 并选择引导加载程序 (cafe:4101)。打开{bootloader}，点击{start}，然后确认。",
  "guide.step3": "等待USB返回，点击{connect}，然后选择应用程序（cafe:4111）。 JTAG/SWD 在此步骤启用。",
  "guide.step4": "单击 {read} 下载 ZIP 快照。",
  "guide.step5": "打开 {tab}，点击 {identify}，选择选项，然后点击 {apply} 并确认。点击 {restore} 可恢复原厂固件。",
  "platform.browser": "读取相机需要在受支持的浏览器中使用 WebUSB。关闭其他USB客户端；一次只有一个人可以连接。",
  "platform.ios": "iPhone 和 iPad 上的浏览​​器不提供 WebUSB，因此请使用受支持的桌面浏览器或 Android 上的 Chrome 来连接相机。",
  "guide.close": "知道了",
  "platform.title": "平台说明",
  "platform.macos": "在 Chrome、Edge 或任何 Chromium 浏览器中开箱即用。无需安装驱动，无需管理员权限。请先退出任何正在与相机通信的其他程序——同一时间只能有一个进程占用 USB 接口。",
  "platform.linux.access": "给你的用户授予访问该设备的权限，然后拔下设备再重新插上：",
  "platform.linux.sandbox": "Snap 和 Flatpak 版的 Chromium 常被沙盒隔离，无法访问原始 USB 设备；`.deb` 或 `.rpm` 版才可靠。",
  "platform.windows": "Windows 需要先为相机绑定 WinUSB 驱动，浏览器才能访问它。插上相机，打开 <zadig>Zadig</zadig>。勾选 *Options → List All Devices*，并取消勾选 *Options → Ignore Hubs or Composite Parents*。选择相机本身的条目：如果有以 **(Composite Parent)** 结尾的条目，就选它，例如 `PIR206 Thermal Camera (Composite Parent)`；否则选以你的相机命名的条目，例如 `CompactPRO FF`。不要选择以 *(Interface N)* 结尾的条目（例如 `com.thermal.pir206.1 (Interface 1)`），也不要选择 `iAP Interface`。选择 **WinUSB** 并点击 **Replace Driver**，然后拔下相机再重新插上，并重新加载页面。已在 WinUSB 4.0.0 和 6.1.7600 上测试。要把相机交还给厂商软件，请在设备管理器中卸载它并勾选 *删除驱动程序*，然后重新插上。",
  "platform.android": "在 Android 版 Chrome 中配合 USB-OTG 线使用，前提是手机能为相机提供总线供电。Android 会通过它自己的权限对话框授予 USB 访问权限。下载的文件会像其他文件一样保存到“下载”文件夹。",
  "platform.ios.name": "iPhone 和 iPad",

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
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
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
