/**
 * Namespace `app`, Español (es), translated from the English source: the shell.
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
  'usbTest.label': "Prueba USB",
  'usbTest.disconnectFirst': "Desconecta el dispositivo antes de iniciar la prueba USB",
  'usbTest.description': "Selecciona un dispositivo e inicia la prueba USB con los ajustes predeterminados",
  'usbTest.selectDevice': "Seleccionar dispositivo",
  'usbTest.activity': "Probando USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Consola del dispositivo',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Consola del dispositivo',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'por {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Guía de conexión',
  'header.github': 'Las herramientas en GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Es posible que Windows necesite el controlador WinUSB para cada modo de dispositivo: la cámara original, el gestor de arranque (cafe:4101) y la aplicación (cafe:4111). Repita los pasos de Zadig cuando aparezca cada modo.",
  "guide.title": "Guía de conexión",
  "guide.github": "Más información y vídeos en GitHub",
  "guide.retry": "La prueba puede fallar cuando el dispositivo se reinicia durante el protocolo de enlace y vuelve al firmware anterior. Los reintentos son automáticos. Si aún falla, repita la prueba; Vuelva a conectar o reinicie el dispositivo si ya no aparece en la lista.",
  "guide.step1": "Haga clic en {test} y elija el dispositivo. Si aparece {select}, haga clic en él y elija el dispositivo nuevamente después de cada reinicio o reintento.",
  "guide.step2": "Haga clic en {connect} y seleccione el gestor de arranque (cafe:4101). Abra {bootloader}, haga clic en {start} y confirme.",
  "guide.step3": "Espere a que regrese el USB, haga clic en {connect} y seleccione la aplicación (cafe:4111). JTAG/SWD está habilitado en este paso.",
  "guide.step4": "Haga clic en {read} para descargar la instantánea ZIP.",
  "guide.step5": "Abra {tab}, haga clic en {identify}, luego haga clic en {patch} en la fila de firmware correspondiente y confirme. Haga clic en {unpatch} para restaurar el firmware original.",
  "platform.browser": "Para leer una cámara se requiere WebUSB en un navegador compatible. Cierre otros clientes USB; Sólo uno puede conectarse a la vez.",
  "platform.ios": "Los navegadores de iPhone y iPad no proporcionan WebUSB, así que utilice un navegador de escritorio compatible o Chrome en Android para conectar una cámara.",
  "guide.close": "Entendido",
  "platform.title": "Notas por plataforma",
  "platform.macos": "Funciona directamente en Chrome, Edge o cualquier navegador basado en Chromium. Sin instalar controladores y sin permisos de administrador. Antes, cierra cualquier otro programa que ya se esté comunicando con la cámara: solo un proceso puede usar la interfaz USB a la vez.",
  "platform.linux.access": "Da a tu usuario acceso al dispositivo y luego desconéctalo y vuelve a conectarlo:",
  "platform.linux.sandbox": "Las versiones Snap y Flatpak de Chromium suelen estar aisladas de los dispositivos USB; la versión `.deb` o `.rpm` es la fiable.",
  "platform.windows": "Windows necesita que el controlador WinUSB esté asignado a la cámara antes de que cualquier navegador pueda llegar a ella. Conecta la cámara y abre <zadig>Zadig</zadig>. Marca *Options → List All Devices* y desmarca *Options → Ignore Hubs or Composite Parents*. Elige la entrada propia de tu cámara: la que termina en **(Composite Parent)** si la hay, por ejemplo `PIR206 Thermal Camera (Composite Parent)`, y si no, la que lleva el nombre de tu cámara, por ejemplo `CompactPRO FF`. No elijas una entrada que termine en *(Interface N)*, como `com.thermal.pir206.1 (Interface 1)`, ni `iAP Interface`. Elige **WinUSB** y haz clic en **Replace Driver**; después desconecta y vuelve a conectar la cámara y recarga la página. Probado con WinUSB 4.0.0 y 6.1.7600. Para devolver la cámara al software del fabricante, desinstálala en el Administrador de dispositivos con *Eliminar el controlador* y vuelve a conectarla.",
  "platform.android": "Funciona en Chrome para Android con un cable USB-OTG, siempre que el teléfono pueda alimentar la cámara por el bus USB. Android da acceso USB con su propio diálogo de permiso. La descarga llega a tu carpeta Descargas como cualquier otro archivo.",
  "platform.ios.name": "iPhone y iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader conectado',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Conectado',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Conectando…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Desconectado',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Conectar dispositivo',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Desconectar',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Herramientas',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Controles del dispositivo',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Comandos',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Imágenes',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Ajustes',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Flash',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Parche',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Bootloader',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'Consola USB',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Copiar registro',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Borrar registro',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Comando',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Introduce un comando…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Enviar comando',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '¿{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Idioma',
} as const satisfies Translation<'app', 'es'>;
