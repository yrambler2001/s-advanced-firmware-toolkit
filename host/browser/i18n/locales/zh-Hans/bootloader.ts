/**
 * Namespace `bootloader`, 简体中文 (zh-Hans), translated from the English source: the Bootloader tab.
 *
 * Owner: phase 2. Covers the Bootloader tab in main.tsx and the Start app question in session.ts.
 *
 * For translators: see the header of common.ts for the words used all over the page. This is the
 * developer tab: the USB bootloader is the part of the device that is running before the app; it
 * shows up on USB with the id cafe:4101, the app with cafe:4111 (ids stay as they are).
 */

import type { Translation } from '../../types';

export default {
  /** The tab's heading. `{id}` is the USB id cafe:4101: keep it as it is. */
  title: 'USB 引导程序 · `{id}`',
  /* The status line; the one that fits the connection is shown. */
  /** The tab's status line when the bootloader is connected. "The installed app" is the app stored in flash at the address shown below. */
  'status.bootloader': '已检测到引导程序。请先启动已安装的应用，再使用其他工具。',
  /**
   * The status line when the app is connected. `{commands}` is the Commands tab's name and `{reset}` the Reset button's label (the arrow between them reads "in the tab, the button"): quote both word for word.
   */
  'status.app': '应用正在运行。使用“{commands}”→“{reset}”可返回引导程序。',
  /** `LPC4330 bootloader` is the name the device picker shows: keep it as it is. */
  'status.none': '重置后，请在设备选择器中选择“LPC4330 bootloader”。',
  /** Button: connects the USB bootloader only (the bootloader appears in the browser's device picker). Length-sensitive. */
  connect: '连接引导程序',

  /** The heading of the app section. `<address/>` is the hex address of the installed app, placed by the page: keep the tag. */
  'app.title': '已安装的应用 · <address/>',
  /**
   * The text under Start app. "This slot" is the address of the installed app shown in the heading above it (an app slot in flash, NOT a key slot). `**{connect}**` is the button's own word, in your language.
   */
  'app.detail':
    '启动此位置的镜像，不会写入闪存。USB 重新连接后，请选择“{connect}”并选择应用（`{id}`）。',

  /* ---- Start app (the confirm dialog's heading and button are common:startApp) ---- */
  /** The confirm dialog's text for Start app (its heading and button are `common:startApp`). `{address}` is a hex address (no 0x). */
  'startApp.detail': '运行安装在 {address} 的镜像？USB 将断开连接。不会写入闪存。',
  /**
   * The notice after the start command (it is also logged in English). `{connect}` is the connect button's label, word for word; `{id}` is the app's USB id: keep it.
   */
  'startApp.accepted':
    '引导程序已接受启动命令。请等待 USB 重新连接，然后选择“{connect}”并选择应用（{id}）。',
  /** The notice when USB disconnected before the bootloader confirmed the start. Same params as `startApp.accepted`. */
  'startApp.disconnected':
    '在确认启动之前，USB 已断开。请等待 USB 重新连接，然后选择“{connect}”并选择应用（{id}）。',
} as const satisfies Translation<'bootloader', 'zh-Hans'>;
