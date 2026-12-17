/**
 * Namespace `app`, English source: the shell.
 *
 * Owner: phase 1. Covers main.tsx (App, the header, the connection guide, the status line, the
 * connect button, the notice's container, the tab names, the USB console panel's labels and the
 * confirm dialog's own words) and components/LanguageSwitch.tsx. The sentences inside the tabs
 * and the messages the session makes belong to the tab namespaces and `shared`.
 */

import type { NamespaceMessages } from '../../types';

export default {
  /* ---- header ---- */
  /** The browser tab's title. */
  documentTitle: 'app · Device console',
  'header.subtitle': 'Device console',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'by {author}',
  /** Button: opens the connection guide dialog. */
  'header.guide': 'Connection guide',

  /* ---- connection guide (the dialog) ---- */
  'guide.title': 'Connection guide',
  'guide.step1':
    "Use USB bulk bootloader 0.4 and app 0.5 or newer. Image and settings transfers require the new CRC32 format. Older USB serial devices won't appear in the picker.",
  'guide.step2':
    'Close other USB clients. Use **WebUSB** in Chrome or Edge on desktop, or Chrome over HTTPS on Android.',
  /** `{connect}` is app:connect.connect and `{bootloaderTab}` app:tab.bootloader, the controls' own words; `{id}` is the USB id cafe:4101. */
  'guide.step3':
    'Choose **{connect}** and select the board. After a reset, it appears as the USB bootloader (`{id}`). The console checks the version and opens **{bootloaderTab}** automatically.',
  /** `{startApp}` is common:startApp and `{connect}` app:connect.connect; `{id}` is the USB id cafe:4111. */
  'guide.step4':
    'If the bootloader is connected, choose **{startApp}** and confirm. Wait for USB to reconnect, then use **{connect}** to select the app (`{id}`).',
  'guide.backups':
    'Reads, encodes and backups download automatically. Check that each backup was saved before continuing. Raw block writes also download the previous block before programming.',
  'guide.retries':
    'Reads and encodes get up to three attempts. If a write acknowledgement is lost, the console checks the block CRC instead of writing again. If it cannot verify the block, check it before confirming another write.',
  /** Button: closes the dialog. */
  'guide.close': 'Got it',

  /* ---- status line and connect button ---- */
  'status.bootloader': 'Bootloader connected',
  'status.connected': 'Connected',
  'status.connecting': 'Connecting…',
  'status.disconnected': 'Disconnected',
  'connect.connect': 'Connect device',
  'connect.disconnect': 'Disconnect',

  /* ---- tabs (the nav) ---- */
  'nav.label': 'Tools',
  'controls.label': 'Device controls',
  'tab.commands': 'Commands',
  'tab.images': 'Images',
  'tab.settings': 'Settings',
  'tab.flash': 'Flash',
  'tab.patch': 'Patch',
  /** "(Dev)" marks the developer-only bootloader tab: keep it. */
  'tab.bootloader': 'Bootloader(Dev)',

  /* ---- USB console panel ---- */
  /** The panel's name: its heading and its accessible label. */
  'monitor.title': 'USB console',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Copy log',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Clear log',
  /** The command input's accessible name. */
  'monitor.command': 'Command',
  'monitor.placeholder': 'Enter a command…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Send command',

  /* ---- confirm dialog ---- */
  /** The dialog's heading; `{title}` is the action's name, which the session makes (phase 2). */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  'language.label': 'Language',
} as const satisfies NamespaceMessages;
