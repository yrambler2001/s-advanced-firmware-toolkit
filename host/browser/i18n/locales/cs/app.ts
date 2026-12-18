/**
 * Namespace `app`, Czech (cs), translated from the English source: the shell.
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
  'usbTest.disconnectFirst': "Před spuštěním USB testu se odpojte",
  'usbTest.description': "Vyberte zařízení a spusťte USB test s výchozím nastavením",
  'usbTest.selectDevice': "Vybrat zařízení",
  'usbTest.activity': "Testování USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Konzole zařízení',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Konzole zařízení',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'od {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Průvodce připojením',
  'header.github': 'Sada nástrojů na GitHubu',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows může potřebovat ovladač WinUSB pro každý režim zařízení: původní fotoaparát, bootloader (cafe:4101) a aplikaci (cafe:4111). Opakujte kroky Zadig, když se objeví každý režim.",
  "guide.title": "Průvodce připojením",
  "guide.github": "Další informace a videa na GitHubu",
  "guide.retry": "Test může selhat, když se zařízení během handshake resetuje a vrátí se k předchozímu firmwaru. Opakované pokusy jsou automatické. Pokud stále selhává, opakujte test; znovu připojte nebo vypněte zařízení, pokud již není uvedeno.",
  "guide.step1": "Klikněte na {test} a vyberte zařízení. Pokud se zobrazí {select}, klikněte na něj a po každém resetu nebo opakování vyberte zařízení znovu.",
  "guide.step2": "Klikněte na {connect} a vyberte bootloader (cafe:4101). Otevřete {bootloader}, klikněte na {start} a potvrďte.",
  "guide.step3": "Počkejte, až se USB vrátí, klikněte na {connect} a vyberte aplikaci (cafe:4111). JTAG/SWD je v tomto kroku povolen.",
  "guide.step4": "Kliknutím na {read} stáhnete snímek ZIP.",
  "guide.step5": "Otevřete {tab}, klikněte na {identify}, poté klikněte na {patch} na odpovídajícím řádku firmwaru a potvrďte. Kliknutím na {unpatch} obnovíte skladový firmware.",
  "platform.browser": "Čtení z kamery vyžaduje WebUSB v podporovaném prohlížeči. Zavřete ostatní USB klienty; vždy se může připojit pouze jeden.",
  "platform.ios": "Prohlížeče na iPhonu a iPadu neposkytují WebUSB, takže k připojení fotoaparátu použijte podporovaný počítačový prohlížeč nebo Chrome na Androidu.",
  "guide.close": "Rozumím",
  "platform.title": "Poznámky k platformám",
  "platform.macos": "Funguje hned v prohlížečích Chrome, Edge nebo jakémkoli jiném prohlížeči založeném na Chromiu. Žádná instalace ovladače, žádná práva správce. Nejdřív ukončete každý jiný program, který už s kamerou komunikuje — rozhraní USB může mít v jednu chvíli jen jeden proces.",
  "platform.linux.access": "Dejte svému uživateli přístup k zařízení a pak ho odpojte a znovu připojte:",
  "platform.linux.sandbox": "Sestavení Chromia ze Snapu a Flatpaku bývají v sandboxu odříznutá od přímého přístupu k zařízením USB; spolehlivé je sestavení `.deb` nebo `.rpm`.",
  "platform.windows": "Windows potřebují, aby byl ke kameře přiřazen ovladač WinUSB, než se k ní dostane jakýkoli prohlížeč. Připojte kameru a otevřete <zadig>Zadig</zadig>. Zaškrtněte *Options → List All Devices* a zrušte zaškrtnutí *Options → Ignore Hubs or Composite Parents*. Vyberte vlastní položku vaší kamery: tu, která končí na **(Composite Parent)**, pokud existuje, například `PIR206 Thermal Camera (Composite Parent)`, jinak tu pojmenovanou podle vaší kamery, například `CompactPRO FF`. Nevybírejte položku končící na *(Interface N)*, jako je `com.thermal.pir206.1 (Interface 1)`, ani `iAP Interface`. Zvolte **WinUSB** a klikněte na **Replace Driver**, potom kameru odpojte a znovu připojte a načtěte stránku znovu. Testováno s WinUSB 4.0.0 a 6.1.7600. Chcete-li kameru vrátit softwaru výrobce, odinstalujte ji ve Správci zařízení s volbou *Odstranit ovladač* a pak ji znovu připojte.",
  "platform.android": "Funguje v Chromu pro Android s kabelem USB-OTG, pokud telefon dokáže kameru napájet ze sběrnice. Android povoluje přístup k USB vlastním dialogem oprávnění. Stažený soubor se uloží do složky Stažené soubory jako každý jiný.",
  "platform.ios.name": "iPhone a iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader připojen',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Připojeno',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Připojování…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Odpojeno',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Připojit zařízení',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Odpojit',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Nástroje',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Ovládání zařízení',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Příkazy',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Obrazy',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Nastavení',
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
  'monitor.title': 'Konzole USB',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Kopírovat protokol',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Vymazat protokol',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Příkaz',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Zadejte příkaz…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Odeslat příkaz',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Jazyk',
} as const satisfies Translation<'app', 'cs'>;
