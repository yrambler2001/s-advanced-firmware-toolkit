/**
 * Namespace `app`, Portuguese (pt), translated from the English source: the shell.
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
  'usbTest.label': "Teste USB",
  'usbTest.disconnectFirst': "Desligue o dispositivo antes de iniciar o teste USB",
  'usbTest.description': "Selecione um dispositivo e inicie o teste USB com as definições predefinidas",
  'usbTest.selectDevice': "Selecionar dispositivo",
  'usbTest.activity': "A testar USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Consola do dispositivo',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Consola do dispositivo',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'por {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Guia de conexão',
  'header.github': 'As ferramentas no GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "O Windows pode precisar do driver WinUSB para cada modo de dispositivo: a câmera original, o bootloader (cafe:4101) e o aplicativo (cafe:4111). Repita as etapas do Zadig quando cada modo aparecer.",
  "guide.title": "Guia de conexão",
  "guide.github": "Mais informações e vídeos no GitHub",
  "guide.retry": "O teste pode falhar quando o dispositivo for reinicializado durante o handshake e retornar ao firmware anterior. As novas tentativas são automáticas. Se ainda falhar, repita o teste; reconecte ou desligue e ligue o dispositivo se ele não estiver mais listado.",
  "guide.step1": "Clique em {test} e escolha o dispositivo. Se {select} aparecer, clique nele e escolha o dispositivo novamente após cada redefinição ou nova tentativa.",
  "guide.step2": "Clique em {connect} e selecione o bootloader (cafe:4101). Abra {bootloader}, clique em {start} e confirme.",
  "guide.step3": "Aguarde o retorno do USB, clique em {connect} e selecione o aplicativo (cafe:4111). JTAG/SWD está habilitado nesta etapa.",
  "guide.step4": "Clique em {read} para baixar o instantâneo ZIP.",
  "guide.step5": "Abra {tab}, clique em {identify}, depois clique em {patch} na linha de firmware correspondente e confirme. Clique em {unpatch} para restaurar o firmware padrão.",
  "platform.browser": "A leitura de uma câmera requer WebUSB em um navegador compatível. Feche outros clientes USB; apenas um pode se conectar por vez.",
  "platform.ios": "Os navegadores no iPhone e iPad não fornecem WebUSB, portanto, use um navegador de desktop compatível ou o Chrome no Android para conectar uma câmera.",
  "guide.close": "Entendido",
  "platform.title": "Notas por plataforma",
  "platform.macos": "Funciona de imediato no Chrome, no Edge ou em qualquer browser Chromium. Sem instalar controladores, sem direitos de administrador. Primeiro, feche qualquer outro programa que já esteja a comunicar com a câmara — só um processo de cada vez pode ocupar a interface USB.",
  "platform.linux.access": "Dê ao seu utilizador acesso ao dispositivo e, depois, desconecte-o e volte a conectá-lo:",
  "platform.linux.sandbox": "As versões Snap e Flatpak do Chromium ficam muitas vezes isoladas dos dispositivos USB; a versão `.deb` ou `.rpm` é a fiável.",
  "platform.windows": "O Windows precisa de ter o controlador WinUSB associado à câmara antes de qualquer browser lhe conseguir aceder. Ligue a câmara e abra o <zadig>Zadig</zadig>. Marque *Options → List All Devices* e desmarque *Options → Ignore Hubs or Composite Parents*. Escolha a entrada própria da sua câmara: a que termina em **(Composite Parent)**, se existir, por exemplo `PIR206 Thermal Camera (Composite Parent)`, senão a que tem o nome da sua câmara, por exemplo `CompactPRO FF`. Não escolha uma entrada que termine em *(Interface N)*, como `com.thermal.pir206.1 (Interface 1)`, nem `iAP Interface`. Selecione **WinUSB** e clique em **Replace Driver**; depois desligue e volte a ligar a câmara e recarregue a página. Testado com WinUSB 4.0.0 e 6.1.7600. Para devolver a câmara ao software do fabricante, desinstale-a no Gestor de Dispositivos com *Eliminar controlador* e volte a ligá-la.",
  "platform.android": "Funciona no Chrome para Android com um cabo USB-OTG, desde que o telemóvel consiga alimentar a câmara pelo USB. O Android dá acesso ao USB através da sua própria janela de permissão. A transferência fica na pasta Transferências, como qualquer outro ficheiro.",
  "platform.ios.name": "iPhone e iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader conectado',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Conectado',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'A conectar…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Desconectado',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Conectar dispositivo',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Desconectar',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Ferramentas',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Controlos do dispositivo',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Comandos',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Imagens',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Definições',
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
  'monitor.title': 'Consola USB',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Copiar registo',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Limpar registo',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Comando',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Introduza um comando…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Enviar comando',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Idioma',
} as const satisfies Translation<'app', 'pt'>;
