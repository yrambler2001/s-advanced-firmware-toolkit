/**
 * Namespace `app`, Latviešu (lv), translated from the English source: the shell.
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
  'usbTest.label': "USB tests",
  'usbTest.disconnectFirst': "Pirms USB testa pārtrauciet savienojumu",
  'usbTest.description': "Izvēlieties ierīci un palaidiet USB testu ar noklusējuma iestatījumiem",
  'usbTest.selectDevice': "Izvēlēties ierīci",
  'usbTest.activity': "USB testēšana",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Ierīces konsole',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Ierīces konsole',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'autors {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Pievienošanas ceļvedis',
  'header.github': 'Rīkkopa vietnē GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows var būt nepieciešams WinUSB draiveris katram ierīces režīmam: oriģinālajai kamerai, sāknēšanas ielādei (cafe:4101) un lietotnei (cafe:4111). Atkārtojiet Zadig darbības, kad parādās katrs režīms.",
  "guide.title": "Pievienošanas ceļvedis",
  "guide.github": "Papildu informācija un video vietnē GitHub",
  "guide.retry": "Pārbaude var neizdoties, ja ierīce tiek atiestatīta rokasspiediena laikā un atgriežas pie iepriekšējās programmaparatūras. Atkārtoti mēģinājumi ir automātiski. Ja tas joprojām neizdodas, atkārtojiet testu; atkārtoti pievienojiet vai ieslēdziet ierīci, ja tā vairs nav sarakstā.",
  "guide.step1": "Noklikšķiniet uz {test} un izvēlieties ierīci. Ja parādās {select}, noklikšķiniet uz tā un izvēlieties ierīci vēlreiz pēc katras atiestatīšanas vai atkārtota mēģinājuma.",
  "guide.step2": "Noklikšķiniet uz {connect} un atlasiet sāknēšanas ielādētāju (cafe:4101). Atveriet {bootloader}, noklikšķiniet uz {start} un apstipriniet.",
  "guide.step3": "Pagaidiet, līdz USB atgriežas, noklikšķiniet uz {connect} un atlasiet lietotni (cafe:4111). Šajā darbībā ir iespējots JTAG/SWD.",
  "guide.step4": "Noklikšķiniet uz {read}, lai lejupielādētu ZIP momentuzņēmumu.",
  "guide.step5": "Atveriet {tab}, noklikšķiniet uz {identify}, pēc tam atbilstošās programmaparatūras rindā noklikšķiniet uz {patch} un apstipriniet. Noklikšķiniet uz {unpatch}, lai atjaunotu krājuma programmaparatūru.",
  "platform.browser": "Lai lasītu kameru, ir nepieciešams WebUSB atbalstītā pārlūkprogrammā. Aizveriet citus USB klientus; vienlaikus var izveidot savienojumu tikai viens.",
  "platform.ios": "Pārlūkprogrammas iPhone un iPad nenodrošina WebUSB, tāpēc, lai pievienotu kameru, izmantojiet atbalstītu darbvirsmas pārlūkprogrammu vai Chrome operētājsistēmā Android.",
  "guide.close": "Sapratu",
  "platform.title": "Piezīmes par platformām",
  "platform.macos": "Darbojas uzreiz pārlūkprogrammā Chrome, Edge vai jebkurā Chromium pārlūkprogrammā. Nav jāinstalē draiveris, nav vajadzīgas administratora tiesības. Vispirms aizveriet jebkuru citu programmu, kas jau sazinās ar kameru, — USB saskarni vienlaikus var turēt tikai viens process.",
  "platform.linux.access": "Piešķiriet savam lietotājam piekļuvi ierīcei, pēc tam atvienojiet to un pievienojiet atkal:",
  "platform.linux.sandbox": "Snap un Flatpak Chromium būvējumi bieži ir smilškastē nošķirti no tiešas piekļuves USB ierīcēm; uzticams ir `.deb` vai `.rpm` būvējums.",
  "platform.windows": "Operētājsistēmā Windows kamerai ir jāpiesaista WinUSB draiveris, pirms jebkura pārlūkprogramma tai var piekļūt. Pievienojiet kameru un atveriet <zadig>Zadig</zadig>. Atzīmējiet *Options → List All Devices* un noņemiet atzīmi no *Options → Ignore Hubs or Composite Parents*. Izvēlieties jūsu kameras pašas ierakstu: to, kas beidzas ar **(Composite Parent)**, ja tāds ir, piemēram, `PIR206 Thermal Camera (Composite Parent)`, citādi ierakstu, kas nosaukts jūsu kameras vārdā, piemēram, `CompactPRO FF`. Neizvēlieties ierakstu, kas beidzas ar *(Interface N)*, piemēram, `com.thermal.pir206.1 (Interface 1)`, un arī ne `iAP Interface`. Izvēlieties **WinUSB** un noklikšķiniet uz **Replace Driver**, pēc tam atvienojiet un atkal pievienojiet kameru un pārlādējiet lapu. Pārbaudīts ar WinUSB 4.0.0 un 6.1.7600. Lai atdotu kameru ražotāja programmatūrai, atinstalējiet to ierīču pārvaldniekā, atzīmējot *noņemt draiveri*, pēc tam pievienojiet to atkal.",
  "platform.android": "Darbojas pārlūkprogrammā Chrome operētājsistēmā Android ar USB-OTG kabeli, ja vien tālrunis var nodrošināt kamerai barošanu. Android piešķir USB piekļuvi ar savu atļauju dialogu. Lejupielāde nonāk mapē Lejupielādes tāpat kā jebkurš cits fails.",
  "platform.ios.name": "iPhone un iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Sāknētājs pievienots',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Pievienots',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Pievienošana…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Atvienots',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Pievienot ierīci',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Atvienot',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Rīki',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Ierīces vadīklas',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Komandas',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Attēli',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Iestatījumi',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Zibatmiņa',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Ielāps',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Sāknētājs',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'USB konsole',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Kopēt žurnālu',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Notīrīt žurnālu',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Komanda',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Ievadiet komandu…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Sūtīt komandu',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Valoda',
} as const satisfies Translation<'app', 'lv'>;
