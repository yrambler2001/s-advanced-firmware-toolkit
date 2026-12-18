/**
 * Namespace `app`, Italiano (it), translated from the English source: the shell.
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
  'usbTest.disconnectFirst': "Disconnetti il dispositivo prima di avviare il test USB",
  'usbTest.description': "Seleziona un dispositivo e avvia il test USB con le impostazioni predefinite",
  'usbTest.selectDevice': "Seleziona dispositivo",
  'usbTest.activity': "Test USB in corso",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Console del dispositivo',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Console del dispositivo',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'di {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Guida al collegamento',
  'header.github': 'Gli strumenti su GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows potrebbe aver bisogno del driver WinUSB per ciascuna modalità del dispositivo: la fotocamera originale, il bootloader (cafe:4101) e l'app (cafe:4111). Ripeti i passaggi di Zadig quando viene visualizzata ciascuna modalità.",
  "guide.title": "Guida al collegamento",
  "guide.github": "Altre informazioni e video su GitHub",
  "guide.retry": "Il test può fallire quando il dispositivo si reimposta durante l'handshake e ritorna al firmware precedente. I nuovi tentativi sono automatici. Se il problema persiste, ripetere il test; ricollegare o spegnere e riaccendere il dispositivo se non è più elencato.",
  "guide.step1": "Fare clic su {test} e scegliere il dispositivo. Se viene visualizzato {select}, fare clic su di esso e scegliere nuovamente il dispositivo dopo ogni ripristino o riprovare.",
  "guide.step2": "Fare clic su {connect} e selezionare il bootloader (cafe:4101). Apri {bootloader}, fai clic su {start} e conferma.",
  "guide.step3": "Attendi il ripristino dell'USB, fai clic su {connect} e seleziona l'app (cafe:4111). JTAG/SWD è abilitato in questo passaggio.",
  "guide.step4": "Fare clic su {read} per scaricare l'istantanea ZIP.",
  "guide.step5": "Apri {tab}, fai clic su {identify}, quindi fai clic su {patch} sulla riga del firmware corrispondente e conferma. Fare clic su {unpatch} per ripristinare il firmware originale.",
  "platform.browser": "La lettura di una fotocamera richiede WebUSB in un browser supportato. Chiudi altri client USB; può connettersi solo uno alla volta.",
  "platform.ios": "I browser su iPhone e iPad non forniscono WebUSB, quindi utilizza un browser desktop supportato o Chrome su Android per collegare una fotocamera.",
  "guide.close": "Ho capito",
  "platform.title": "Note per piattaforma",
  "platform.macos": "Funziona subito in Chrome, Edge o qualsiasi browser Chromium. Nessun driver da installare, nessun diritto di amministratore. Prima chiudi qualsiasi altro programma che stia già comunicando con la termocamera: un solo processo alla volta può tenere l’interfaccia USB.",
  "platform.linux.access": "Dai al tuo utente l’accesso al dispositivo, poi scollegalo e ricollegalo:",
  "platform.linux.sandbox": "Le build di Chromium in Snap e Flatpak sono spesso isolate dai dispositivi USB grezzi; la build `.deb` o `.rpm` è quella affidabile.",
  "platform.windows": "Windows ha bisogno del driver WinUSB associato alla termocamera prima che un browser possa raggiungerla. Collega la termocamera e apri <zadig>Zadig</zadig>. Spunta *Options → List All Devices* e togli la spunta da *Options → Ignore Hubs or Composite Parents*. Scegli la voce propria della tua termocamera: quella che finisce con **(Composite Parent)**, se c’è, per esempio `PIR206 Thermal Camera (Composite Parent)`, altrimenti quella che porta il nome della tua termocamera, per esempio `CompactPRO FF`. Non scegliere una voce che finisce con *(Interface N)*, come `com.thermal.pir206.1 (Interface 1)`, né `iAP Interface`. Scegli **WinUSB** e fai clic su **Replace Driver**, poi scollega e ricollega la termocamera e ricarica la pagina. Testato con WinUSB 4.0.0 e 6.1.7600. Per restituire la termocamera al software del produttore, disinstallala in Gestione dispositivi con *Elimina il driver*, poi ricollegala.",
  "platform.android": "Funziona in Chrome per Android con un cavo USB-OTG, purché il telefono possa alimentare la termocamera tramite il bus. Android concede l’accesso USB con una sua finestra di autorizzazione. Il file scaricato finisce nella cartella Download come qualsiasi altro file.",
  "platform.ios.name": "iPhone e iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader collegato',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Collegato',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Connessione…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Scollegato',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Collega dispositivo',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Scollega',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Strumenti',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Controlli del dispositivo',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Comandi',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Immagini',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Impostazioni',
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
  'monitor.title': 'Console USB',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Copia log',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Cancella log',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Comando',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Inserisci un comando…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Invia comando',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Lingua',
} as const satisfies Translation<'app', 'it'>;
