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

  /* ---- connection guide (the dialog) ---- */
  /** The heading of the connection guide dialog (the same words as the button `header.guide`). */
  'guide.title': 'Vodič za povezivanje',
  /**
   * A step of the connection guide (an ordered list, four steps). "bootloader 0.4" and "app 0.5" are version numbers of the device's software: keep them. "CRC32" is a checksum format: keep the name. "USB serial devices" are older devices that show up as serial ports.
   */
  'guide.step1':
    'Koristite USB bulk butloder 0.4 i aplikaciju 0.5 ili noviju. Prenos slika i podešavanja zahteva novi CRC32 format. Stariji USB serijski uređaji neće se pojaviti u prozoru za izbor uređaja.',
  /**
   * A step of the guide. `**WebUSB**` is bold markup around a technology name: keep the markup and the name. "Chrome", "Edge" and "Android" are names; "HTTPS" stays.
   */
  'guide.step2':
    'Zatvorite druge programe koji koriste USB. Koristite **WebUSB** u pregledaču Chrome ili Edge na stonom računaru ili u pregledaču Chrome preko HTTPS-a na Androidu.',
  /**
   * A step of the guide. `**{connect}**` is the connect button and `**{bootloaderTab}**` the tab: both arrive in your language, quote them word for word. `{id}` is the USB id (cafe:4101): keep it inside the `code` marks. "USB bootloader" is the device's boot-time USB mode.
   */
  'guide.step3':
    'Pritisnite **{connect}** i izaberite ploču. Posle ponovnog pokretanja pojaviće se kao USB butloder (`{id}`). Konzola proverava verziju i automatski otvara karticu **{bootloaderTab}**.',
  /**
   * A step of the guide. `{startApp}` and `{connect}` are the buttons' own words (already in your language); `{id}` is the USB id of the app (cafe:4111): keep it.
   */
  'guide.step4':
    'Ako je butloder povezan, pritisnite **{startApp}** i potvrdite. Sačekajte da se USB ponovo poveže, zatim izaberite aplikaciju (`{id}`) dugmetom **{connect}**.',
  /**
   * A paragraph of the guide. "Reads, encodes and backups" are the page's actions (read from the device, encode a file, back up a block): each downloads a file to the computer. "Raw block writes" are the Flash tab's block replacement.
   */
  'guide.backups':
    'Datoteke nastale čitanjem, kodiranjem i pravljenjem rezervnih kopija preuzimaju se automatski. Pre nego što nastavite, proverite da li je svaka rezervna kopija sačuvana. Pri upisu neobrađenih blokova prethodni blok se takođe preuzima pre programiranja.',
  /**
   * A paragraph of the guide. "Write acknowledgement" is the board's reply that a write was received; "block CRC" is the checksum of one 64 KiB flash block the console reads back to check a write.
   */
  'guide.retries':
    'Čitanje i kodiranje imaju do tri pokušaja. Ako se potvrda upisa izgubi, konzola umesto ponovnog upisa proverava CRC bloka. Ako ne može da proveri blok, proverite ga sami pre nego što potvrdite novi upis.',
  /** Button that closes the dialog: an acknowledgement ("Got it", "OK"). Length-sensitive. */
  'guide.close': 'Razumem',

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
   * Tab: the developer tab of the USB bootloader (connect it, start the installed app). "(Dev)" marks it as a developer tab: keep it. Named inside sentences (`{bootloaderTab}`), word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Butloder(Dev)',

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
