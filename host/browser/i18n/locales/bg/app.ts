/**
 * Namespace `app`, Български (bg), translated from the English source: the shell.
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
  'usbTest.label': "USB тест",
  'usbTest.disconnectFirst': "Първо прекъснете връзката, за да стартирате USB теста",
  'usbTest.description': "Изберете устройство и стартирайте USB теста с настройките по подразбиране",
  'usbTest.selectDevice': "Избор на устройство",
  'usbTest.activity': "USB тест",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Конзола на устройството',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Конзола на устройството',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'от {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Ръководство за свързване',
  'header.github': 'Инструментите в GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows може да се нуждае от драйвера WinUSB за всеки режим на устройство: оригиналната камера, буутлоудъра (cafe:4101) и приложението (cafe:4111). Повторете стъпките на Zadig, когато се появи всеки режим.",
  "guide.title": "Ръководство за свързване",
  "guide.github": "Повече информация и видеоклипове в GitHub",
  "guide.retry": "Тестът може да се провали, когато устройството се нулира по време на ръкостискането и се върне към предишния фърмуер. Повторните опити са автоматични. Ако все още не успее, повторете теста; свържете отново или включете захранването на устройството, ако вече не е в списъка.",
  "guide.step1": "Щракнете върху {test} и изберете устройството. Ако се появи {select}, щракнете върху него и изберете устройството отново след всяко нулиране или повторен опит.",
  "guide.step2": "Щракнете върху {connect} и изберете буутлоудъра (cafe:4101). Отворете {bootloader}, щракнете върху {start} и потвърдете.",
  "guide.step3": "Изчакайте USB да се върне, щракнете върху {connect} и изберете приложението (cafe:4111). JTAG/SWD е активиран на тази стъпка.",
  "guide.step4": "Щракнете върху {read}, за да изтеглите ZIP снимката.",
  "guide.step5": "Отворете {tab}, щракнете върху {identify}, след това щракнете върху {patch} в съответния ред на фърмуера и потвърдете. Щракнете върху {unpatch}, за да възстановите стандартния фърмуер.",
  "platform.browser": "Четенето на камера изисква WebUSB в поддържан браузър. Затворете други USB клиенти; само един може да се свърже в даден момент.",
  "platform.ios": "Браузърите на iPhone и iPad не предоставят WebUSB, така че използвайте поддържан настолен браузър или Chrome на Android, за да свържете камера.",
  "guide.close": "Разбрах",
  "platform.title": "Бележки за платформите",
  "platform.macos": "Работи веднага в Chrome, Edge или друг браузър на базата на Chromium. Без инсталиране на драйвер, без администраторски права. Първо затворете всяка друга програма, която вече комуникира с камерата — само един процес може да държи USB интерфейса в даден момент.",
  "platform.linux.access": "Дайте на потребителя си достъп до устройството, след това го изключете и включете отново:",
  "platform.linux.sandbox": "Версиите на Chromium от Snap и Flatpak често са изолирани от суровите USB устройства; надеждната версия е `.deb` или `.rpm`.",
  "platform.windows": "Под Windows към камерата трябва да е закачен драйверът WinUSB, преди който и да е браузър да стигне до нея. Включете камерата и отворете <zadig>Zadig</zadig>. Отметнете *Options → List All Devices* и махнете отметката от *Options → Ignore Hubs or Composite Parents*. Изберете собствения запис на камерата ви: този, който завършва на **(Composite Parent)**, ако има такъв, например `PIR206 Thermal Camera (Composite Parent)`, а иначе записа с името на камерата ви, например `CompactPRO FF`. Не избирайте запис, който завършва на *(Interface N)*, като `com.thermal.pir206.1 (Interface 1)`, нито `iAP Interface`. Изберете **WinUSB** и щракнете **Replace Driver**, след това извадете и отново включете камерата и презаредете страницата. Тествано с WinUSB 4.0.0 и 6.1.7600. За да върнете камерата на софтуера на производителя, деинсталирайте я в диспечера на устройствата с *Изтриване на драйвера*, след което я включете отново.",
  "platform.android": "Работи в Chrome за Android с USB-OTG кабел, ако телефонът може да захранва камерата през шината. Android дава достъп до USB чрез собствения си диалог за разрешение. Изтегленото отива в папката „Изтегляния“ като всеки друг файл.",
  "platform.ios.name": "iPhone и iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Свързан буутлоудър',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Свързано',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Свързване…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Изключено',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Свързване на устройство',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Изключване',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Инструменти',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Управление на устройството',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Команди',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Образи',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Настройки',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Флаш',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Пач',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Буутлоудър',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'USB конзола',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Копиране на журнала',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Изчистване на журнала',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Команда',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Въведете команда…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Изпращане на команда',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Език',
} as const satisfies Translation<'app', 'bg'>;
