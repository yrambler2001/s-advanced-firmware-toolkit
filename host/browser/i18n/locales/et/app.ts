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

  /* ---- connection guide (the dialog) ---- */
  /** The heading of the connection guide dialog (the same words as the button `header.guide`). */
  'guide.title': 'Ühendusjuhend',
  /**
   * A step of the connection guide (an ordered list, four steps). "bootloader 0.4" and "app 0.5" are version numbers of the device's software: keep them. "CRC32" is a checksum format: keep the name. "USB serial devices" are older devices that show up as serial ports.
   */
  'guide.step1':
    'Kasutage USB bulk-alglaadurit 0.4 ja rakendust 0.5 või uuemat. Kujutiste ja sätete edastus nõuab uut CRC32-vormingut. Vanemaid USB-jadaseadmeid valijas ei kuvata.',
  /**
   * A step of the guide. `**WebUSB**` is bold markup around a technology name: keep the markup and the name. "Chrome", "Edge" and "Android" are names; "HTTPS" stays.
   */
  'guide.step2':
    'Sulgege teised USB-kliendid. Kasutage lauaarvutis brauserit Chrome või Edge (**WebUSB**) või Androidis brauserit Chrome HTTPS-i kaudu.',
  /**
   * A step of the guide. `**{connect}**` is the connect button and `**{bootloaderTab}**` the tab: both arrive in your language, quote them word for word. `{id}` is the USB id (cafe:4101): keep it inside the `code` marks. "USB bootloader" is the device's boot-time USB mode.
   */
  'guide.step3':
    'Vajutage **{connect}** ja valige plaat. Pärast lähtestamist ilmub see USB-alglaadurina (`{id}`). Konsool kontrollib versiooni ja avab automaatselt vahekaardi **{bootloaderTab}**.',
  /**
   * A step of the guide. `{startApp}` and `{connect}` are the buttons' own words (already in your language); `{id}` is the USB id of the app (cafe:4111): keep it.
   */
  'guide.step4':
    'Kui alglaadur on ühendatud, vajutage **{startApp}** ja kinnitage. Oodake, kuni USB ühendub uuesti, seejärel vajutage **{connect}** ja valige rakendus (`{id}`).',
  /**
   * A paragraph of the guide. "Reads, encodes and backups" are the page's actions (read from the device, encode a file, back up a block): each downloads a file to the computer. "Raw block writes" are the Flash tab's block replacement.
   */
  'guide.backups':
    'Lugemise, kodeerimise ja varundamise failid laaditakse automaatselt alla. Enne jätkamist kontrollige, kas iga varukoopia on salvestatud. Toorploki kirjutamine laadib enne programmeerimist alla ka eelmise ploki.',
  /**
   * A paragraph of the guide. "Write acknowledgement" is the board's reply that a write was received; "block CRC" is the checksum of one 64 KiB flash block the console reads back to check a write.
   */
  'guide.retries':
    'Lugemist ja kodeerimist proovitakse kuni kolm korda. Kui kirjutuskinnitus läheb kaduma, kontrollib konsool ploki CRC-d ega kirjuta seda uuesti. Kui plokki ei õnnestu kontrollida, kontrollige seda ise enne uue kirjutamise kinnitamist.',
  /** Button that closes the dialog: an acknowledgement ("Got it", "OK"). Length-sensitive. */
  'guide.close': 'Selge',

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
   * Tab: the developer tab of the USB bootloader (connect it, start the installed app). "(Dev)" marks it as a developer tab: keep it. Named inside sentences (`{bootloaderTab}`), word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Alglaadur(Dev)',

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
