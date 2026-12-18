/**
 * Namespace `app`, Deutsch (de), translated from the English source: the shell.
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
  'usbTest.label': "USB-Test",
  'usbTest.disconnectFirst': "Vor dem USB-Test die Verbindung trennen",
  'usbTest.description': "Gerät auswählen und USB-Test mit Standardeinstellungen starten",
  'usbTest.selectDevice': "Gerät auswählen",
  'usbTest.activity': "USB-Test läuft",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Gerätekonsole',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Gerätekonsole',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'von {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Anleitung',
  'header.github': 'Das Toolkit auf GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows benötigt möglicherweise den WinUSB-Treiber für jeden Gerätemodus: die Originalkamera, den Bootloader (cafe:4101) und die App (cafe:4111). Wiederholen Sie die Zadig-Schritte, wenn jeder Modus angezeigt wird.",
  "guide.title": "Verbindungsanleitung",
  "guide.github": "Weitere Informationen und Videos auf GitHub",
  "guide.retry": "Der Test kann fehlschlagen, wenn das Gerät während des Handshakes zurückgesetzt wird und zur vorherigen Firmware zurückkehrt. Wiederholungsversuche erfolgen automatisch. Wenn der Test weiterhin fehlschlägt, wiederholen Sie den Test. Schließen Sie das Gerät erneut an oder schalten Sie es aus und wieder ein, wenn es nicht mehr aufgeführt ist.",
  "guide.step1": "Klicken Sie auf {test} und wählen Sie das Gerät aus. Wenn {select} angezeigt wird, klicken Sie darauf und wählen Sie das Gerät nach jedem Zurücksetzen oder erneuten Versuch erneut aus.",
  "guide.step2": "Klicken Sie auf {connect} und wählen Sie den Bootloader (cafe:4101) aus. Öffnen Sie {bootloader}, klicken Sie auf {start} und bestätigen Sie.",
  "guide.step3": "Warten Sie, bis USB zurückkehrt, klicken Sie auf {connect} und wählen Sie die App (cafe:4111) aus. JTAG/SWD ist in diesem Schritt aktiviert.",
  "guide.step4": "Klicken Sie auf {read}, um den ZIP-Snapshot herunterzuladen.",
  "guide.step5": "Öffnen Sie {tab}, klicken Sie auf {identify}, klicken Sie dann in der entsprechenden Firmware-Zeile auf {patch} und bestätigen Sie. Klicken Sie auf {unpatch}, um die Standard-Firmware wiederherzustellen.",
  "platform.browser": "Zum Lesen einer Kamera ist WebUSB in einem unterstützten Browser erforderlich. Schließen Sie andere USB-Clients. Es kann jeweils nur eine Verbindung hergestellt werden.",
  "platform.ios": "Browser auf iPhone und iPad bieten kein WebUSB. Verwenden Sie daher einen unterstützten Desktop-Browser oder Chrome auf Android, um eine Kamera anzuschließen.",
  "guide.close": "Verstanden",
  "platform.title": "Hinweise zu den Plattformen",
  "platform.macos": "Funktioniert ohne Weiteres in Chrome, Edge oder jedem Chromium-Browser. Keine Treiberinstallation, keine Administratorrechte. Beenden Sie vorher jedes andere Programm, das bereits mit der Kamera kommuniziert — die USB-Schnittstelle kann jeweils nur ein Prozess belegen.",
  "platform.linux.access": "Geben Sie Ihrem Benutzer Zugriff auf das Gerät, ziehen Sie es dann ab und stecken Sie es wieder ein:",
  "platform.linux.sandbox": "Chromium aus Snap oder Flatpak ist oft per Sandbox von direktem USB-Zugriff abgeschnitten; das `.deb`- oder `.rpm`-Paket ist die zuverlässige Wahl.",
  "platform.windows": "Unter Windows muss der WinUSB-Treiber an die Kamera gebunden sein, bevor irgendein Browser sie erreichen kann. Schließen Sie die Kamera an und öffnen Sie <zadig>Zadig</zadig>. Setzen Sie das Häkchen bei *Options → List All Devices* und entfernen Sie es bei *Options → Ignore Hubs or Composite Parents*. Wählen Sie den eigenen Eintrag Ihrer Kamera: den, der auf **(Composite Parent)** endet, falls es ihn gibt, zum Beispiel `PIR206 Thermal Camera (Composite Parent)`, sonst den, der nach Ihrer Kamera benannt ist, zum Beispiel `CompactPRO FF`. Wählen Sie keinen Eintrag, der auf *(Interface N)* endet, etwa `com.thermal.pir206.1 (Interface 1)`, und auch nicht `iAP Interface`. Wählen Sie **WinUSB** und klicken Sie auf **Replace Driver**, stecken Sie die Kamera dann ab und wieder an und laden Sie die Seite neu. Getestet mit WinUSB 4.0.0 und 6.1.7600. Um die Kamera der Herstellersoftware zurückzugeben, deinstallieren Sie sie im Geräte-Manager mit *Treiber löschen* und stecken Sie sie dann neu an.",
  "platform.android": "Funktioniert in Chrome für Android mit einem USB-OTG-Kabel, sofern das Telefon die Kamera über USB mit Strom versorgen kann. Android gewährt den USB-Zugriff über einen eigenen Berechtigungsdialog. Der Download landet wie jede andere Datei in Ihrem Download-Ordner.",
  "platform.ios.name": "iPhone und iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader verbunden',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Verbunden',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Verbindet …',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Getrennt',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Gerät verbinden',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Trennen',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Werkzeuge',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Gerätesteuerung',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Befehle',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Images',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Einstellungen',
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
  'monitor.title': 'USB-Konsole',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Protokoll kopieren',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Protokoll leeren',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Befehl',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Befehl eingeben …',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Befehl senden',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Sprache',
} as const satisfies Translation<'app', 'de'>;
