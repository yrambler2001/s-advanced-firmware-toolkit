/**
 * Namespace `app`, Eesti (et), translated from the English source: the shell.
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
  'usbTest.label': "USB-test",
  'usbTest.disconnectFirst': "Enne USB-testi katkesta ühendus",
  'usbTest.description': "Vali seade ja käivita USB-test vaikeseadetega",
  'usbTest.selectDevice': "Vali seade",
  'usbTest.activity': "USB testimine",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Seadme konsool',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Seadme konsool',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'autor {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Juhend',
  'header.github': 'Tööriistakomplekt GitHubis',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows võib vajada WinUSB draiverit iga seadme režiimi jaoks: originaalkaamera, alglaadur (cafe:4101) ja rakendus (cafe:4111). Iga režiimi ilmumisel korrake Zadigi samme.",
  "guide.title": "Ühendusjuhend",
  "guide.github": "Lisateave ja videod GitHubis",
  "guide.retry": "Test võib ebaõnnestuda, kui seade kätlemise ajal lähtestub ja naaseb eelmisele püsivarale. Korduskatsed on automaatsed. Kui see ikka ebaõnnestub, korrake testi; ühendage seade uuesti või lülitage see sisse, kui seda enam loendis pole.",
  "guide.step1": "Klõpsake nuppu {test} ja valige seade. Kui kuvatakse {select}, klõpsake seda ja valige seade pärast iga lähtestamist või uuesti proovimist uuesti.",
  "guide.step2": "Klõpsake nuppu {connect} ja valige alglaadur (cafe:4101). Avage {bootloader}, klõpsake nuppu {start} ja kinnitage.",
  "guide.step3": "Oodake, kuni USB naaseb, klõpsake nuppu {connect} ja valige rakendus (cafe:4111). JTAG/SWD on selles etapis lubatud.",
  "guide.step4": "ZIP-hetketõmmise allalaadimiseks klõpsake nuppu {read}.",
  "guide.step5": "Avage {tab}, klõpsake {identify}, seejärel klõpsake vastava püsivara real nuppu {patch} ja kinnitage. Varu püsivara taastamiseks klõpsake nuppu {unpatch}.",
  "platform.browser": "Kaamera lugemiseks on vaja WebUSB-i toetatud brauseris. Sulgege teised USB-kliendid; korraga saab ühendada ainult üks.",
  "platform.ios": "iPhone'i ja iPadi brauserid ei paku WebUSB-d, seega kasutage kaamera ühendamiseks toetatud lauaarvuti brauserit või Androidis Chrome'i.",
  "guide.close": "Selge",
  "platform.title": "Märkused platvormide kohta",
  "platform.macos": "Töötab kohe Chrome'is, Edge'is või mis tahes Chromiumi brauseris. Draiverit ega administraatoriõigusi pole vaja. Sulgege esmalt kõik muud programmid, mis kaameraga juba suhtlevad — USB-liidest saab korraga hoida ainult üks protsess.",
  "platform.linux.access": "Andke oma kasutajale seadmele juurdepääs, seejärel eemaldage seade ja ühendage uuesti:",
  "platform.linux.sandbox": "Snapi ja Flatpaki Chromiumi järgud on toorestest USB-seadmetest sageli liivakastiga eraldatud; usaldusväärne on `.deb`- või `.rpm`-järk.",
  "platform.windows": "Windowsis peab kaameraga olema seotud WinUSB-draiver, enne kui ükski brauser sellele ligi pääseb. Ühendage kaamera ja avage programm <zadig>Zadig</zadig>. Märkige *Options → List All Devices* ja eemaldage märge valikult *Options → Ignore Hubs or Composite Parents*. Valige teie kaamera enda kirje: see, mis lõpeb osaga **(Composite Parent)**, kui selline on, näiteks `PIR206 Thermal Camera (Composite Parent)`, muidu kirje, mis kannab teie kaamera nime, näiteks `CompactPRO FF`. Ärge valige kirjet, mis lõpeb osaga *(Interface N)*, näiteks `com.thermal.pir206.1 (Interface 1)`, ega kirjet `iAP Interface`. Valige **WinUSB** ja klõpsake **Replace Driver**, seejärel eemaldage kaamera, ühendage see uuesti ja laadige leht uuesti. Testitud WinUSB versioonidega 4.0.0 ja 6.1.7600. Et anda kaamera tagasi tootja tarkvarale, desinstallige see seadmehalduris valikuga *Kustuta draiver* ja ühendage siis uuesti.",
  "platform.android": "Töötab Androidi Chrome'is USB-OTG-kaabliga, kui telefon suudab kaamerale toidet anda. Android annab USB-juurdepääsu oma loadialoogi kaudu. Allalaaditud fail jõuab kausta Allalaadimised nagu iga teine fail.",
  "platform.ios.name": "iPhone ja iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Alglaadur ühendatud',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Ühendatud',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Ühendamine…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Ühendamata',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Ühenda seade',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Ühenda lahti',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Tööriistad',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Seadme juhtnupud',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Käsud',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Kujutised',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Sätted',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Välkmälu',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Paik',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Alglaadur',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'USB-konsool',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Kopeeri logi',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Tühjenda logi',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Käsk',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Sisestage käsk…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Saada käsk',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Keel',
} as const satisfies Translation<'app', 'et'>;
