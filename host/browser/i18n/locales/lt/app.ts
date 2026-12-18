/**
 * Namespace `app`, Lietuvių (lt), translated from the English source: the shell.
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
  'usbTest.label': "USB testas",
  'usbTest.disconnectFirst': "Prieš paleisdami USB testą, atsijunkite",
  'usbTest.description': "Pasirinkite įrenginį ir paleiskite USB testą su numatytaisiais nustatymais",
  'usbTest.selectDevice': "Pasirinkti įrenginį",
  'usbTest.activity': "USB testavimas",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Įrenginio konsolė',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Įrenginio konsolė',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'autorius {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Prijungimo vadovas',
  'header.github': 'Įrankių rinkinys „GitHub“ svetainėje',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "„Windows“ gali prireikti „WinUSB“ tvarkyklės kiekvienam įrenginio režimui: originaliam fotoaparatui, įkrovos įkrovikliui (cafe:4101) ir programai (cafe:4111). Pakartokite Zadig veiksmus, kai pasirodys kiekvienas režimas.",
  "guide.title": "Prijungimo vadovas",
  "guide.github": "Daugiau informacijos ir vaizdo įrašų „GitHub“",
  "guide.retry": "Bandymas gali nepavykti, kai įrenginys iš naujo nustatomas rankos paspaudimo metu ir grįžta į ankstesnę programinę-aparatinę įrangą. Pakartotiniai bandymai yra automatiniai. Jei vis tiek nepavyksta, pakartokite testą; iš naujo prijunkite arba įjunkite įrenginį, jei jo nebėra sąraše.",
  "guide.step1": "Spustelėkite {test} ir pasirinkite įrenginį. Jei pasirodo {select}, spustelėkite jį ir po kiekvieno nustatymo iš naujo arba pakartotinai pasirinkite įrenginį.",
  "guide.step2": "Spustelėkite {connect} ir pasirinkite įkrovos įkroviklį (cafe:4101). Atidarykite {bootloader}, spustelėkite {start} ir patvirtinkite.",
  "guide.step3": "Palaukite, kol USB grįš, spustelėkite {connect} ir pasirinkite programą (cafe:4111). JTAG/SWD yra įjungtas atliekant šį veiksmą.",
  "guide.step4": "Spustelėkite {read}, kad atsisiųstumėte ZIP momentinę kopiją.",
  "guide.step5": "Atidarykite {tab}, spustelėkite {identify}, tada spustelėkite {patch} atitinkamoje programinės įrangos eilutėje ir patvirtinkite. Spustelėkite {unpatch}, kad atkurtumėte atsarginę programinę-aparatinę įrangą.",
  "platform.browser": "Norint skaityti fotoaparatą, reikalingas WebUSB palaikomoje naršyklėje. Uždarykite kitus USB klientus; vienu metu gali prisijungti tik vienas.",
  "platform.ios": "„iPhone“ ir „iPad“ naršyklėse nepateikiamas „WebUSB“, todėl fotoaparatui prijungti naudokite palaikomą darbalaukio naršyklę arba „Chrome“ sistemoje „Android“.",
  "guide.close": "Supratau",
  "platform.title": "Pastabos apie platformas",
  "platform.macos": "Veikia iškart Chrome, Edge ar bet kurioje kitoje Chromium naršyklėje. Nereikia diegti tvarkyklės ir nereikia administratoriaus teisių. Pirmiausia išjunkite kitas programas, kurios jau bendrauja su kamera — USB sąsają vienu metu gali naudoti tik vienas procesas.",
  "platform.linux.access": "Suteikite savo naudotojui prieigą prie įrenginio, tada jį atjunkite ir vėl prijunkite:",
  "platform.linux.sandbox": "Snap ir Flatpak Chromium versijos dažnai izoliuotos nuo tiesioginės prieigos prie USB įrenginių; patikima yra `.deb` arba `.rpm` versija.",
  "platform.windows": "Windows sistemoje prie kameros turi būti priskirta WinUSB tvarkyklė, kitaip jos nepasieks jokia naršyklė. Prijunkite kamerą ir atidarykite <zadig>Zadig</zadig>. Pažymėkite *Options → List All Devices* ir panaikinkite žymėjimą *Options → Ignore Hubs or Composite Parents*. Pasirinkite pačios kameros įrašą: tą, kuris baigiasi **(Composite Parent)**, jei toks yra, pavyzdžiui, `PIR206 Thermal Camera (Composite Parent)`, kitu atveju įrašą, pavadintą jūsų kameros vardu, pavyzdžiui, `CompactPRO FF`. Nesirinkite įrašo, kuris baigiasi *(Interface N)*, pavyzdžiui, `com.thermal.pir206.1 (Interface 1)`, ir įrašo `iAP Interface`. Pasirinkite **WinUSB** ir spustelėkite **Replace Driver**, tada atjunkite ir vėl prijunkite kamerą ir iš naujo įkelkite puslapį. Išbandyta su WinUSB 4.0.0 ir 6.1.7600. Norėdami grąžinti kamerą gamintojo programinei įrangai, pašalinkite ją įrenginių tvarkytuvėje pažymėję *Naikinti tvarkyklę*, tada vėl prijunkite.",
  "platform.android": "Veikia Chrome naršyklėje Android įrenginyje su USB-OTG kabeliu, jei telefonas gali tiekti kamerai maitinimą. Android USB prieigą suteikia savo leidimų dialogo lange. Atsisiųstas failas atsiduria aplanke „Atsisiuntimai“, kaip ir bet kuris kitas failas.",
  "platform.ios.name": "iPhone ir iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Paleidyklė prijungta',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Prijungta',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Jungiamasi…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Atjungta',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Prijungti įrenginį',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Atjungti',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Įrankiai',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Įrenginio valdikliai',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Komandos',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Atvaizdai',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Nustatymai',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Flash atmintis',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Pataisa',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Paleidyklė',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'USB konsolė',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Kopijuoti žurnalą',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Valyti žurnalą',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Komanda',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Įveskite komandą…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Siųsti komandą',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Kalba',
} as const satisfies Translation<'app', 'lt'>;
