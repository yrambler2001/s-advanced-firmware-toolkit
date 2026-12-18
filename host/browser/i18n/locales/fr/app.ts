/**
 * Namespace `app`, Français (fr), translated from the English source: the shell.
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
  'usbTest.disconnectFirst': "Déconnectez l’appareil avant de lancer le test USB",
  'usbTest.description': "Choisissez un appareil et lancez le test USB avec les paramètres par défaut",
  'usbTest.selectDevice': "Choisir un appareil",
  'usbTest.activity': "Test USB en cours",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Console de l’appareil',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Console de l’appareil',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'par {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Guide de connexion',
  'header.github': 'La boîte à outils sur GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows peut avoir besoin du pilote WinUSB pour chaque mode de périphérique : l'appareil photo d'origine, le chargeur de démarrage (cafe:4101) et l'application (cafe:4111). Répétez les étapes Zadig lorsque chaque mode apparaît.",
  "guide.title": "Guide de connexion",
  "guide.github": "Plus d’informations et vidéos sur GitHub",
  "guide.retry": "Le test peut échouer lorsque l'appareil se réinitialise pendant la négociation et revient au micrologiciel précédent. Les tentatives sont automatiques. Si l'échec persiste, répétez le test ; reconnectez ou redémarrez l'appareil s'il n'est plus répertorié.",
  "guide.step1": "Cliquez sur {test} et choisissez l'appareil. Si {select} apparaît, cliquez dessus et choisissez à nouveau l'appareil après chaque réinitialisation ou réessayez.",
  "guide.step2": "Cliquez sur {connect} et sélectionnez le chargeur de démarrage (cafe:4101). Ouvrez {bootloader}, cliquez sur {start} et confirmez.",
  "guide.step3": "Attendez le retour de l'USB, cliquez sur {connect} et sélectionnez l'application (cafe:4111). JTAG/SWD est activé à cette étape.",
  "guide.step4": "Cliquez sur {read} pour télécharger l'instantané ZIP.",
  "guide.step5": "Ouvrez {tab}, cliquez sur {identify}, puis cliquez sur {patch} sur la ligne du micrologiciel correspondant et confirmez. Cliquez sur {unpatch} pour restaurer le firmware d'origine.",
  "platform.browser": "La lecture d'une caméra nécessite WebUSB dans un navigateur pris en charge. Fermez les autres clients USB ; un seul peut se connecter à la fois.",
  "platform.ios": "Les navigateurs sur iPhone et iPad ne fournissent pas WebUSB, utilisez donc un navigateur de bureau pris en charge ou Chrome sur Android pour connecter une caméra.",
  "guide.close": "Compris",
  "platform.title": "Notes par plateforme",
  "platform.macos": "Fonctionne directement dans Chrome, Edge ou tout navigateur Chromium. Aucun pilote à installer, aucun droit administrateur. Quittez d’abord tout autre programme qui communique déjà avec la caméra — un seul processus à la fois peut tenir l’interface USB.",
  "platform.linux.access": "Donnez à votre utilisateur l’accès à l’appareil, puis débranchez-le et rebranchez-le :",
  "platform.linux.sandbox": "Les versions Snap et Flatpak de Chromium sont souvent isolées des périphériques USB bruts ; la version `.deb` ou `.rpm` est la plus fiable.",
  "platform.windows": "Sous Windows, le pilote WinUSB doit être associé à la caméra avant qu’un navigateur puisse l’atteindre. Branchez la caméra et ouvrez <zadig>Zadig</zadig>. Cochez *Options → List All Devices* et décochez *Options → Ignore Hubs or Composite Parents*. Choisissez l’entrée propre à votre caméra : celle qui se termine par **(Composite Parent)** s’il y en a une, par exemple `PIR206 Thermal Camera (Composite Parent)`, sinon celle qui porte le nom de votre caméra, par exemple `CompactPRO FF`. Ne choisissez aucune entrée qui se termine par *(Interface N)*, comme `com.thermal.pir206.1 (Interface 1)`, ni `iAP Interface`. Choisissez **WinUSB** et cliquez sur **Replace Driver**, puis débranchez et rebranchez la caméra et rechargez la page. Testé avec WinUSB 4.0.0 et 6.1.7600. Pour rendre la caméra au logiciel du fabricant, désinstallez-la dans le Gestionnaire de périphériques avec *Supprimer le pilote*, puis rebranchez-la.",
  "platform.android": "Fonctionne dans Chrome pour Android avec un câble USB-OTG, à condition que le téléphone puisse alimenter la caméra par le bus. Android accorde l’accès USB par sa propre fenêtre d’autorisation. Le téléchargement arrive dans votre dossier Téléchargements comme n’importe quel fichier.",
  "platform.ios.name": "iPhone et iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader connecté',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Connecté',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Connexion…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Déconnecté',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Connecter l’appareil',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Déconnecter',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Outils',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Contrôles de l’appareil',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Commandes',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Images',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Paramètres',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Flash',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Correctif',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Bootloader',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'Console USB',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Copier le journal',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Effacer le journal',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Commande',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Saisissez une commande…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Envoyer la commande',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title} ?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Langue',
} as const satisfies Translation<'app', 'fr'>;
