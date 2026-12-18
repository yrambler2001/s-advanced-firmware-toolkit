/**
 * Namespace `app`, Slovak (sk), translated from the English source: the shell.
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
  'usbTest.disconnectFirst': "Pred spustením USB testu sa odpojte",
  'usbTest.description': "Vyberte zariadenie a spustite USB test s predvolenými nastaveniami",
  'usbTest.selectDevice': "Vybrať zariadenie",
  'usbTest.activity': "Testovanie USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Konzola zariadenia',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Konzola zariadenia',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'od {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Sprievodca pripojením',
  'header.github': 'Súprava nástrojov na GitHube',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows môže potrebovať ovládač WinUSB pre každý režim zariadenia: pôvodný fotoaparát, bootloader (cafe:4101) a aplikáciu (cafe:4111). Po zobrazení každého režimu zopakujte kroky Zadig.",
  "guide.title": "Sprievodca pripojením",
  "guide.github": "Viac informácií a videá na GitHube",
  "guide.retry": "Test môže zlyhať, keď sa zariadenie počas handshake resetuje a vráti sa k predchádzajúcemu firmvéru. Opakované pokusy sú automatické. Ak stále zlyhá, zopakujte test; znova pripojte alebo vypnite zariadenie, ak už nie je v zozname.",
  "guide.step1": "Kliknite na {test} a vyberte zariadenie. Ak sa zobrazí {select}, kliknite naň a po každom resetovaní alebo opätovnom pokuse vyberte zariadenie znova.",
  "guide.step2": "Kliknite na {connect} a vyberte bootloader (cafe:4101). Otvorte {bootloader}, kliknite na {start} a potvrďte.",
  "guide.step3": "Počkajte, kým sa USB vráti, kliknite na {connect} a vyberte aplikáciu (cafe:4111). V tomto kroku je povolený JTAG/SWD.",
  "guide.step4": "Kliknutím na {read} stiahnete snímku ZIP.",
  "guide.step5": "Otvorte {tab}, kliknite na {identify}, potom kliknite na {patch} v zodpovedajúcom riadku firmvéru a potvrďte. Kliknutím na {unpatch} obnovíte skladový firmvér.",
  "platform.browser": "Čítanie z kamery vyžaduje WebUSB v podporovanom prehliadači. Zatvorte ostatných klientov USB; naraz sa môže pripojiť iba jeden.",
  "platform.ios": "Prehliadače na zariadeniach iPhone a iPad neposkytujú WebUSB, takže na pripojenie fotoaparátu použite podporovaný prehliadač na počítači alebo Chrome v systéme Android.",
  "guide.close": "Rozumiem",
  "platform.title": "Poznámky k platformám",
  "platform.macos": "Funguje hneď v prehliadačoch Chrome, Edge alebo akomkoľvek inom prehliadači založenom na Chromiu. Žiadna inštalácia ovládača, žiadne práva správcu. Najprv ukončite každý iný program, ktorý už s kamerou komunikuje — rozhranie USB môže mať v jednej chvíli len jeden proces.",
  "platform.linux.access": "Dajte svojmu používateľovi prístup k zariadeniu a potom ho odpojte a znova pripojte:",
  "platform.linux.sandbox": "Zostavy Chromia zo Snapu a Flatpaku bývajú v sandboxe odrezané od priameho prístupu k zariadeniam USB; spoľahlivá je zostava `.deb` alebo `.rpm`.",
  "platform.windows": "Windows potrebuje, aby bol ku kamere priradený ovládač WinUSB, skôr než sa k nej dostane akýkoľvek prehliadač. Pripojte kameru a otvorte <zadig>Zadig</zadig>. Začiarknite *Options → List All Devices* a zrušte začiarknutie *Options → Ignore Hubs or Composite Parents*. Vyberte vlastnú položku vašej kamery: tú, ktorá končí na **(Composite Parent)**, ak existuje, napríklad `PIR206 Thermal Camera (Composite Parent)`, inak tú pomenovanú podľa vašej kamery, napríklad `CompactPRO FF`. Nevyberajte položku končiacu na *(Interface N)*, ako je `com.thermal.pir206.1 (Interface 1)`, ani `iAP Interface`. Zvoľte **WinUSB** a kliknite na **Replace Driver**, potom kameru odpojte a znova pripojte a znova načítajte stránku. Otestované s WinUSB 4.0.0 a 6.1.7600. Ak chcete kameru vrátiť softvéru výrobcu, odinštalujte ju v Správcovi zariadení s voľbou *Odstrániť ovládač* a potom ju znova pripojte.",
  "platform.android": "Funguje v Chrome pre Android s káblom USB-OTG, ak telefón dokáže kameru napájať zo zbernice. Android povoľuje prístup k USB vlastným dialógovým oknom povolení. Stiahnutý súbor sa uloží do priečinka Stiahnuté súbory ako každý iný.",
  "platform.ios.name": "iPhone a iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader pripojený',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Pripojené',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Pripájanie…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Odpojené',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Pripojiť zariadenie',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Odpojiť',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Nástroje',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Ovládanie zariadenia',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Príkazy',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Obrazy',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Nastavenia',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Flash',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Záplata',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Bootloader',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'Konzola USB',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Kopírovať protokol',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Vymazať protokol',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Príkaz',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Zadajte príkaz…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Odoslať príkaz',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Jazyk',
} as const satisfies Translation<'app', 'sk'>;
