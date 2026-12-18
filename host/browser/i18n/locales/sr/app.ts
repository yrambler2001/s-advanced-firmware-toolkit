/**
 * Namespace `app`, Srpski (sr), translated from the English source: the shell.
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
  'usbTest.label': "USB test",
  'usbTest.disconnectFirst': "Pre pokretanja USB testa prekinite vezu",
  'usbTest.description': "Izaberite uređaj i pokrenite USB test sa podrazumevanim podešavanjima",
  'usbTest.selectDevice': "Izaberi uređaj",
  'usbTest.activity': "Testiranje USB-a",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Konzola uređaja',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Konzola uređaja',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'autor: {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Vodič za povezivanje',
  'header.github': 'Alati na GitHubu',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Vindovs-u će možda biti potreban WinUSB drajver za svaki režim uređaja: originalnu kameru, pokretač (cafe:4101) i aplikaciju (cafe:4111). Ponovite Zadig korake kada se pojavi svaki režim.",
  "guide.title": "Vodič za povezivanje",
  "guide.github": "Više informacija i snimaka na GitHubu",
  "guide.retry": "Test može da ne uspe kada se uređaj resetuje tokom rukovanja i vrati se na prethodni firmver. Ponovni pokušaji su automatski. Ako i dalje ne uspe, ponovite test; ponovo povežite ili uključite uređaj ako više nije na listi.",
  "guide.step1": "Kliknite na {test} i izaberite uređaj. Ako se pojavi {select}, kliknite na njega i ponovo izaberite uređaj nakon svakog resetovanja ili pokušaja ponovo.",
  "guide.step2": "Kliknite na {connect} i izaberite pokretač (cafe:4101). Otvorite {bootloader}, kliknite na {start} i potvrdite.",
  "guide.step3": "Sačekajte da se USB vrati, kliknite na {connect} i izaberite aplikaciju (cafe:4111). JTAG/SWD je omogućen u ovom koraku.",
  "guide.step4": "Kliknite na {read} da preuzmete ZIP snimak.",
  "guide.step5": "Otvorite {tab}, kliknite na {identify}, a zatim kliknite na {patch} u odgovarajućem redu firmvera i potvrdite. Kliknite na {unpatch} da biste vratili standardni firmver.",
  "platform.browser": "Čitanje sa kamere zahteva VebUSB u podržanom pretraživaču. Zatvorite druge USB klijente; samo jedan može da se poveže u isto vreme.",
  "platform.ios": "Pregledači na iPhone-u i iPad-u ne obezbeđuju VebUSB, pa koristite podržani desktop pretraživač ili Chrome na Android-u da povežete kameru.",
  "guide.close": "Razumem",
  "platform.title": "Napomene za platforme",
  "platform.macos": "Radi odmah, u pregledaču Chrome, Edge ili bilo kom pregledaču zasnovanom na Chromiumu. Nije potrebna instalacija drajvera ni administratorska prava. Prvo zatvorite svaki drugi program koji već komunicira sa kamerom — samo jedan proces istovremeno može da drži USB interfejs.",
  "platform.linux.access": "Dajte svom korisniku pristup uređaju, a zatim ga isključite i ponovo priključite:",
  "platform.linux.sandbox": "Snap i Flatpak izdanja Chromiuma često su izolovana od sirovih USB uređaja; pouzdano je izdanje `.deb` ili `.rpm`.",
  "platform.windows": "Windows zahteva da WinUSB drajver bude dodeljen kameri pre nego što joj bilo koji pregledač može pristupiti. Priključite kameru i otvorite <zadig>Zadig</zadig>. Označite *Options → List All Devices* i uklonite oznaku sa *Options → Ignore Hubs or Composite Parents*. Izaberite stavku same kamere: onu koja se završava sa **(Composite Parent)**, ako postoji, na primer `PIR206 Thermal Camera (Composite Parent)`, a inače onu nazvanu po vašoj kameri, na primer `CompactPRO FF`. Nemojte birati stavku koja se završava sa *(Interface N)*, kao što je `com.thermal.pir206.1 (Interface 1)`, niti `iAP Interface`. Izaberite **WinUSB** i kliknite **Replace Driver**, zatim isključite i ponovo priključite kameru i ponovo učitajte stranicu. Testirano sa WinUSB 4.0.0 i 6.1.7600. Da biste kameru vratili softveru proizvođača, deinstalirajte je u Upravljaču uređajima uz *Izbriši drajver*, pa ponovo priključite kameru.",
  "platform.android": "Radi u pregledaču Chrome za Android sa USB-OTG kablom, pod uslovom da telefon može da napaja kameru preko USB-a. Android odobrava pristup USB-u kroz sopstveni dijalog za dozvole. Preuzeta datoteka završava u fascikli Preuzimanja, kao i svaka druga.",
  "platform.ios.name": "iPhone i iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Butloder povezan',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Povezano',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Povezivanje…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Veza prekinuta',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Poveži uređaj',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Prekini vezu',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Alatke',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Kontrole uređaja',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Komande',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Slike',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Podešavanja',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Fleš',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Zakrpa',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Butloder',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'USB konzola',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Kopiraj dnevnik',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Obriši dnevnik',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Komanda',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Unesite komandu…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Pošalji komandu',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Jezik',
} as const satisfies Translation<'app', 'sr'>;
