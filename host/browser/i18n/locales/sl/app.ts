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

  /* ---- connection guide (the dialog) ---- */
  /** The heading of the connection guide dialog (the same words as the button `header.guide`). */
  'guide.title': 'Vodnik za povezavo',
  /**
   * A step of the connection guide (an ordered list, four steps). "bootloader 0.4" and "app 0.5" are version numbers of the device's software: keep them. "CRC32" is a checksum format: keep the name. "USB serial devices" are older devices that show up as serial ports.
   */
  'guide.step1':
    'Uporabite zagonski nalagalnik USB bulk 0.4 in aplikacijo 0.5 ali novejšo. Prenosi slik in nastavitev zahtevajo novo obliko CRC32. Starejše serijske naprave USB se v oknu za izbiro naprave ne bodo prikazale.',
  /**
   * A step of the guide. `**WebUSB**` is bold markup around a technology name: keep the markup and the name. "Chrome", "Edge" and "Android" are names; "HTTPS" stays.
   */
  'guide.step2':
    'Zaprite druge programe, ki uporabljajo USB. Uporabite **WebUSB** v brskalniku Chrome ali Edge v namiznem računalniku ali v brskalniku Chrome prek HTTPS v sistemu Android.',
  /**
   * A step of the guide. `**{connect}**` is the connect button and `**{bootloaderTab}**` the tab: both arrive in your language, quote them word for word. `{id}` is the USB id (cafe:4101): keep it inside the `code` marks. "USB bootloader" is the device's boot-time USB mode.
   */
  'guide.step3':
    'Pritisnite **{connect}** in izberite ploščo. Po ponovnem zagonu se prikaže kot zagonski nalagalnik USB (`{id}`). Konzola preveri različico in samodejno odpre zavihek **{bootloaderTab}**.',
  /**
   * A step of the guide. `{startApp}` and `{connect}` are the buttons' own words (already in your language); `{id}` is the USB id of the app (cafe:4111): keep it.
   */
  'guide.step4':
    'Če je zagonski nalagalnik povezan, pritisnite **{startApp}** in potrdite. Počakajte, da se USB znova poveže, nato aplikacijo (`{id}`) izberite z gumbom **{connect}**.',
  /**
   * A paragraph of the guide. "Reads, encodes and backups" are the page's actions (read from the device, encode a file, back up a block): each downloads a file to the computer. "Raw block writes" are the Flash tab's block replacement.
   */
  'guide.backups':
    'Datoteke, ki nastanejo pri branju, kodiranju in varnostnem kopiranju, se prenesejo samodejno. Preden nadaljujete, preverite, ali je bila vsaka varnostna kopija shranjena. Pri zapisu neobdelanih blokov se pred programiranjem prenese tudi prejšnji blok.',
  /**
   * A paragraph of the guide. "Write acknowledgement" is the board's reply that a write was received; "block CRC" is the checksum of one 64 KiB flash block the console reads back to check a write.
   */
  'guide.retries':
    'Pri branju in kodiranju so dovoljeni največ trije poskusi. Če se potrditev zapisa izgubi, konzola namesto ponovnega zapisa preveri CRC bloka. Če bloka ne more preveriti, ga preverite sami, preden potrdite nov zapis.',
  /** Button that closes the dialog: an acknowledgement ("Got it", "OK"). Length-sensitive. */
  'guide.close': 'Razumem',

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
   * Tab: the developer tab of the USB bootloader (connect it, start the installed app). "(Dev)" marks it as a developer tab: keep it. Named inside sentences (`{bootloaderTab}`), word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Nalagalnik(Dev)',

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
