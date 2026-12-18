/**
 * Namespace `app`, Slovenščina (sl), translated from the English source: the shell.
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
  'usbTest.label': "Preizkus USB",
  'usbTest.disconnectFirst': "Pred preizkusom USB prekinite povezavo",
  'usbTest.description': "Izberite napravo in zaženite preizkus USB s privzetimi nastavitvami",
  'usbTest.selectDevice': "Izberi napravo",
  'usbTest.activity': "Preizkušanje USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Konzola naprave',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Konzola naprave',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'avtor: {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Vodnik za povezavo',
  'header.github': 'Orodja na GitHubu',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows bo morda potreboval gonilnik WinUSB za vsak način naprave: izvirno kamero, zagonski nalagalnik (cafe:4101) in aplikacijo (cafe:4111). Ponovite korake Zadig, ko se prikaže vsak način.",
  "guide.title": "Vodnik za povezavo",
  "guide.github": "Več informacij in videoposnetki na GitHubu",
  "guide.retry": "Preizkus lahko ne uspe, ko se naprava med rokovanjem ponastavi in ​​se vrne na prejšnjo vdelano programsko opremo. Ponovni poskusi so samodejni. Če še vedno ne uspe, ponovite test; znova priključite ali ponovno vklopite napravo, če je ni več na seznamu.",
  "guide.step1": "Kliknite {test} in izberite napravo. Če se prikaže {select}, ga kliknite in po vsaki ponastavitvi ali ponovnem poskusu znova izberite napravo.",
  "guide.step2": "Kliknite {connect} in izberite zagonski nalagalnik (cafe:4101). Odprite {bootloader}, kliknite {start} in potrdite.",
  "guide.step3": "Počakajte, da se USB vrne, kliknite {connect} in izberite aplikacijo (cafe:4111). JTAG/SWD je v tem koraku omogočen.",
  "guide.step4": "Kliknite {read} za prenos posnetka ZIP.",
  "guide.step5": "Odprite {tab}, kliknite {identify}, nato kliknite {patch} v ustrezni vrstici vdelane programske opreme in potrdite. Kliknite {unpatch}, da obnovite osnovno vdelano programsko opremo.",
  "platform.browser": "Branje s kamere zahteva povezavo WebUSB v podprtem brskalniku. Zaprite druge odjemalce USB; naenkrat se lahko poveže le eden.",
  "platform.ios": "Brskalniki v napravah iPhone in iPad ne podpirajo povezave WebUSB, zato za povezavo kamere uporabite podprt namizni brskalnik ali Chrome v sistemu Android.",
  "guide.close": "Razumem",
  "platform.title": "Opombe za posamezne sisteme",
  "platform.macos": "Deluje takoj v brskalnikih Chrome, Edge ali katerem koli drugem brskalniku Chromium. Brez namestitve gonilnika, brez skrbniških pravic. Najprej zaprite vse druge programe, ki že komunicirajo s kamero — vmesnik USB lahko hkrati zaseda le en proces.",
  "platform.linux.access": "Svojemu uporabniku dajte dostop do naprave, nato jo odklopite in znova priklopite:",
  "platform.linux.sandbox": "Različice Chromiuma iz paketov Snap in Flatpak so pogosto v peskovniku brez dostopa do surovih naprav USB; zanesljiva je različica `.deb` ali `.rpm`.",
  "platform.windows": "Windows potrebuje gonilnik WinUSB, vezan na kamero, preden jo lahko doseže kateri koli brskalnik. Priklopite kamero in odprite <zadig>Zadig</zadig>. Označite *Options → List All Devices* in počistite *Options → Ignore Hubs or Composite Parents*. Izberite lastni vnos svoje kamere: tistega, ki se konča z **(Composite Parent)**, če obstaja, na primer `PIR206 Thermal Camera (Composite Parent)`, sicer vnos, poimenovan po vaši kameri, na primer `CompactPRO FF`. Ne izberite vnosa, ki se konča z *(Interface N)*, kot je `com.thermal.pir206.1 (Interface 1)`, niti vnosa `iAP Interface`. Izberite **WinUSB** in kliknite **Replace Driver**, nato kamero odklopite in znova priklopite ter znova naložite stran. Preizkušeno z WinUSB 4.0.0 in 6.1.7600. Če želite kamero vrniti programski opremi proizvajalca, jo v upravitelju naprav odstranite z možnostjo *Izbriši gonilnik*, nato jo znova priklopite.",
  "platform.android": "Deluje v brskalniku Chrome za Android s kablom USB-OTG, če telefon lahko kameri zagotovi napajanje prek vodila. Android dostop do USB odobri v svojem pogovornem oknu za dovoljenja. Prenesena datoteka se shrani v mapo Prenosi kot vsaka druga datoteka.",
  "platform.ios.name": "iPhone in iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Zagonski nalagalnik povezan',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Povezano',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Povezovanje…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Odklopljeno',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Poveži napravo',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Odklopi',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Orodja',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Upravljanje naprave',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Ukazi',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Slike',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Nastavitve',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Bliskovni pomnilnik',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Popravek',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Nalagalnik',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'Konzola USB',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Kopiraj dnevnik',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Počisti dnevnik',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Ukaz',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Vnesite ukaz…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Pošlji ukaz',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Jezik',
} as const satisfies Translation<'app', 'sl'>;
