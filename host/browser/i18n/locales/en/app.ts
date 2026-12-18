/**
 * Namespace `app`, English source: the shell.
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

import type { NamespaceMessages } from '../../types';

export default {
  'usbTest.label': "USB test",
  'usbTest.disconnectFirst': "Disconnect first to run the USB test",
  'usbTest.description': "Choose a device and run the USB test with default settings",
  'usbTest.selectDevice': "Select device",
  'usbTest.activity': "Testing USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Device console',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Device console',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'by {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Connection guide',
  'header.github': 'The toolkit on GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows may need the WinUSB driver for each device mode: the original camera, the bootloader (cafe:4101), and the app (cafe:4111). Repeat the Zadig steps when each mode appears.",
  "guide.title": "Connection guide",
  "guide.github": "More info and videos on GitHub",
  "guide.retry": "The test can fail when the device resets during the handshake and returns to the previous firmware. Retries are automatic. If it still fails, repeat the test; reconnect or power-cycle the device if it is no longer listed.",
  "guide.step1": "Click {test} and choose the device. If {select} appears, click it and choose the device again after each reset or retry.",
  "guide.step2": "Click {connect} and select the bootloader (cafe:4101). Open {bootloader}, click {start}, and confirm.",
  "guide.step3": "Wait for USB to return, click {connect}, and select the app (cafe:4111). JTAG/SWD is enabled at this step.",
  "guide.step4": "Click {read} to download the ZIP snapshot.",
  "guide.step5": "Open {tab}, click {identify}, then click {patch} on the matching firmware row and confirm. Click {unpatch} to restore stock firmware.",
  "platform.browser": "Reading a camera requires WebUSB in a supported browser. Close other USB clients; only one can connect at a time.",
  "platform.ios": "Browsers on iPhone and iPad do not provide WebUSB, so use a supported desktop browser or Chrome on Android to connect a camera.",
  "guide.close": "Got it",
  "platform.title": "Platform notes",
  "platform.macos": "Works out of the box in Chrome, Edge or any Chromium browser. No driver install, no admin rights. Quit any other program that is already talking to the camera first — only one process can hold the USB interface at a time.",
  "platform.linux.access": "Give your user access to the device, then unplug and replug it:",
  "platform.linux.sandbox": "Snap and Flatpak Chromium builds are often sandboxed away from raw USB devices; the `.deb` or `.rpm` build is the reliable one.",
  "platform.windows": "Windows needs the WinUSB driver bound to the camera before any browser can reach it. Plug the camera in and open <zadig>Zadig</zadig>. Tick *Options → List All Devices* and untick *Options → Ignore Hubs or Composite Parents*. Pick your camera's own entry: the one ending in **(Composite Parent)** if there is one, for example `PIR206 Thermal Camera (Composite Parent)`, otherwise the one named after your camera, for example `CompactPRO FF`. Don't pick an entry ending in *(Interface N)*, such as `com.thermal.pir206.1 (Interface 1)`, or `iAP Interface`. Choose **WinUSB** and click **Replace Driver**, then unplug and replug the camera and reload the page. Tested with WinUSB 4.0.0 and 6.1.7600. To give the camera back to the vendor software, uninstall it in Device Manager with *Delete driver*, then replug.",
  "platform.android": "Works in Chrome for Android with a USB-OTG cable, provided the phone can supply bus power to the camera. Android grants USB access through its own permission dialog. The download lands in your Downloads folder like any other file.",
  "platform.ios.name": "iPhone and iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader connected',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Connected',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Connecting…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Disconnected',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Connect device',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Disconnect',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Tools',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Device controls',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Commands',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Images',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Settings',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Flash',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Patch',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Bootloader',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'USB console',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Copy log',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Clear log',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Command',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Enter a command…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Send command',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Language',
} as const satisfies NamespaceMessages;
