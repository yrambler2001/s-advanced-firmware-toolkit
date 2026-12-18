/**
 * Namespace `app`, Romanian (ro), translated from the English source: the shell.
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
  'usbTest.label': "Test USB",
  'usbTest.disconnectFirst': "Deconectați dispozitivul înainte de testul USB",
  'usbTest.description': "Selectați un dispozitiv și porniți testul USB cu setările implicite",
  'usbTest.selectDevice': "Selectați dispozitivul",
  'usbTest.activity': "Testare USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Consola dispozitivului',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Consola dispozitivului',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'de {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Ghid de conectare',
  'header.github': 'Instrumentele pe GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows poate avea nevoie de driverul WinUSB pentru fiecare mod de dispozitiv: camera originală, bootloader-ul (cafe:4101) și aplicația (cafe:4111). Repetați pașii Zadig când apare fiecare mod.",
  "guide.title": "Ghid de conectare",
  "guide.github": "Mai multe informații și videoclipuri pe GitHub",
  "guide.retry": "Testul poate eșua atunci când dispozitivul se resetează în timpul strângerii de mână și revine la firmware-ul anterior. Reîncercările sunt automate. Dacă tot eșuează, repetați testul; reconectați sau opriți dispozitivul dacă acesta nu mai este listat.",
  "guide.step1": "Faceți clic pe {test} și alegeți dispozitivul. Dacă apare {select}, faceți clic pe el și alegeți din nou dispozitivul după fiecare resetare sau reîncercare.",
  "guide.step2": "Faceți clic pe {connect} și selectați bootloader-ul (cafe:4101). Deschideți {bootloader}, faceți clic pe {start} și confirmați.",
  "guide.step3": "Așteptați ca USB să revină, faceți clic pe {connect} și selectați aplicația (cafe:4111). JTAG/SWD este activat la acest pas.",
  "guide.step4": "Faceți clic pe {read} pentru a descărca instantaneul ZIP.",
  "guide.step5": "Deschideți {tab}, faceți clic pe {identify}, apoi faceți clic pe {patch} pe rândul de firmware corespunzător și confirmați. Faceți clic pe {unpatch} pentru a restabili firmware-ul stoc.",
  "platform.browser": "Citirea unei camere necesită WebUSB într-un browser acceptat. Închideți alți clienți USB; doar unul se poate conecta la un moment dat.",
  "platform.ios": "Browserele de pe iPhone și iPad nu oferă WebUSB, așa că utilizați un browser de desktop acceptat sau Chrome pe Android pentru a conecta o cameră.",
  "guide.close": "Am înțeles",
  "platform.title": "Note despre platforme",
  "platform.macos": "Funcționează direct în Chrome, Edge sau orice browser Chromium. Fără instalare de driver, fără drepturi de administrator. Mai întâi închideți orice alt program care comunică deja cu camera — un singur proces poate ține interfața USB la un moment dat.",
  "platform.linux.access": "Dați utilizatorului dumneavoastră acces la dispozitiv, apoi deconectați-l și reconectați-l:",
  "platform.linux.sandbox": "Versiunile Snap și Flatpak ale Chromium sunt adesea izolate de dispozitivele USB brute; versiunea `.deb` sau `.rpm` este cea de încredere.",
  "platform.windows": "Pe Windows, driverul WinUSB trebuie asociat camerei înainte ca vreun browser să poată ajunge la ea. Conectați camera și deschideți <zadig>Zadig</zadig>. Bifați *Options → List All Devices* și debifați *Options → Ignore Hubs or Composite Parents*. Alegeți intrarea proprie a camerei: cea care se termină cu **(Composite Parent)**, dacă există, de exemplu `PIR206 Thermal Camera (Composite Parent)`, altfel cea care poartă numele camerei, de exemplu `CompactPRO FF`. Nu alegeți o intrare care se termină cu *(Interface N)*, cum ar fi `com.thermal.pir206.1 (Interface 1)`, și nici `iAP Interface`. Alegeți **WinUSB** și faceți clic pe **Replace Driver**, apoi deconectați și reconectați camera și reîncărcați pagina. Testat cu WinUSB 4.0.0 și 6.1.7600. Pentru a reda camera software-ului producătorului, dezinstalați-o în Manager dispozitive cu *Ștergere driver*, apoi reconectați-o.",
  "platform.android": "Funcționează în Chrome pentru Android cu un cablu USB-OTG, cu condiția ca telefonul să poată alimenta camera prin USB. Android acordă accesul la USB prin propria fereastră de permisiune. Fișierul descărcat ajunge în dosarul Descărcări, ca orice alt fișier.",
  "platform.ios.name": "iPhone și iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader conectat',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Conectat',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Se conectează…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Deconectat',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Conectare dispozitiv',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Deconectare',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Instrumente',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Controalele dispozitivului',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Comenzi',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Imagini',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Setări',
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
  'monitor.title': 'Consolă USB',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Copiere jurnal',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Ștergere jurnal',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Comandă',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Introduceți o comandă…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Trimitere comandă',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Limbă',
} as const satisfies Translation<'app', 'ro'>;
