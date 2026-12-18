/**
 * Namespace `app`, Magyar (hu), translated from the English source: the shell.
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
  'usbTest.label': "USB-teszt",
  'usbTest.disconnectFirst': "Az USB-teszt előtt bontsa a kapcsolatot",
  'usbTest.description': "Válasszon eszközt, és indítsa el az USB-tesztet az alapértelmezett beállításokkal",
  'usbTest.selectDevice': "Eszköz kiválasztása",
  'usbTest.activity': "USB tesztelése",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Eszközkonzol',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Eszközkonzol',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'készítette: {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Csatlakozási útmutató',
  'header.github': 'Az eszközkészlet a GitHubon',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "A Windowsnak szüksége lehet a WinUSB illesztőprogramra minden eszközmódhoz: az eredeti kamerához, a rendszerbetöltőhöz (cafe:4101) és az alkalmazáshoz (cafe:4111). Az egyes módok megjelenésekor ismételje meg a Zadig lépéseit.",
  "guide.title": "Csatlakozási útmutató",
  "guide.github": "További információk és videók a GitHubon",
  "guide.retry": "A teszt sikertelen lehet, ha az eszköz a kézfogás során visszaáll, és visszatér az előző firmware-hez. Az újrapróbálkozások automatikusak. Ha továbbra is sikertelen, ismételje meg a tesztet; csatlakoztassa újra vagy kapcsolja be az eszközt, ha már nem szerepel a listában.",
  "guide.step1": "Kattintson a {test} elemre, és válassza ki az eszközt. Ha megjelenik a {select}, kattintson rá, és válassza ki újra az eszközt minden alaphelyzetbe állítás vagy újrapróbálkozás után.",
  "guide.step2": "Kattintson a {connect} elemre, és válassza ki a rendszertöltőt (cafe:4101). Nyissa meg a {bootloader} elemet, kattintson a {start} elemre, és erősítse meg.",
  "guide.step3": "Várja meg, amíg az USB visszatér, kattintson a {connect} elemre, és válassza ki az alkalmazást (cafe:4111). Ennél a lépésnél engedélyezve van a JTAG/SWD.",
  "guide.step4": "Kattintson a {read} elemre a ZIP pillanatkép letöltéséhez.",
  "guide.step5": "Nyissa meg a {tab} elemet, kattintson a {identify} elemre, majd kattintson a {patch} elemre a megfelelő firmware sorban, és erősítse meg. Kattintson a {unpatch} elemre az állomány firmware visszaállításához.",
  "platform.browser": "A kamera olvasásához WebUSB szükséges egy támogatott böngészőben. Zárja be a többi USB-klienst; egyszerre csak egy csatlakozhat.",
  "platform.ios": "Az iPhone és iPad böngészők nem biztosítanak WebUSB-t, ezért használjon támogatott asztali böngészőt vagy Androidon a Chrome-ot a kamera csatlakoztatásához.",
  "guide.close": "Értem",
  "platform.title": "Megjegyzések platformonként",
  "platform.macos": "Azonnal működik a Chrome-ban, az Edge-ben vagy bármely Chromium-alapú böngészőben. Nem kell illesztőprogramot telepíteni, és rendszergazdai jog sem kell. Előbb lépjen ki minden olyan programból, amely már kommunikál a kamerával – az USB-interfészt egyszerre csak egy folyamat foglalhatja le.",
  "platform.linux.access": "Adjon hozzáférést a felhasználójának az eszközhöz, majd húzza ki és dugja vissza:",
  "platform.linux.sandbox": "A Snap és a Flatpak Chromium-csomagok gyakran el vannak zárva a nyers USB-eszközöktől; a `.deb` vagy az `.rpm` csomag a megbízható.",
  "platform.windows": "Windowson a WinUSB illesztőprogramot kell a kamerához rendelni, mielőtt bármely böngésző elérhetné. Csatlakoztassa a kamerát, és nyissa meg a <zadig>Zadig</zadig> programot. Jelölje be az *Options → List All Devices* menüpontot, és szüntesse meg az *Options → Ignore Hubs or Composite Parents* jelölését. Válassza a kamerája saját bejegyzését: a **(Composite Parent)** végűt, ha van ilyen, például `PIR206 Thermal Camera (Composite Parent)`, különben a kamerájáról elnevezett bejegyzést, például `CompactPRO FF`. Ne válasszon *(Interface N)* végű bejegyzést, mint a `com.thermal.pir206.1 (Interface 1)`, és az `iAP Interface` bejegyzést se. Válassza a **WinUSB**-t, és kattintson a **Replace Driver** gombra, majd húzza ki és dugja vissza a kamerát, és töltse újra az oldalt. Tesztelve a WinUSB 4.0.0 és 6.1.7600 verziójával. Ha vissza akarja adni a kamerát a gyártó szoftverének, távolítsa el az Eszközkezelőben az *Illesztőprogram törlése* jelölésével, majd dugja vissza.",
  "platform.android": "Androidon a Chrome-ban működik USB-OTG kábellel, ha a telefon el tudja látni tápellátással a kamerát. Az Android saját engedélykérő ablakában adja meg az USB-hozzáférést. A letöltés a Letöltések mappába kerül, mint bármely más fájl.",
  "platform.ios.name": "iPhone és iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader csatlakoztatva',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Csatlakoztatva',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Csatlakozás…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Leválasztva',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Eszköz csatlakoztatása',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Leválasztás',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Eszköztár',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Eszközvezérlők',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Parancsok',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Lemezképek',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Beállítások',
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
  'monitor.title': 'USB-konzol',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Napló másolása',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Napló törlése',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Parancs',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Adjon meg egy parancsot…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Parancs küldése',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Nyelv',
} as const satisfies Translation<'app', 'hu'>;
