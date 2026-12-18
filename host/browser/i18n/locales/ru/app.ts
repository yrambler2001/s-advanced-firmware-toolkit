/**
 * Namespace `app`, Русский (ru), translated from the English source: the shell.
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
  'usbTest.label': "Тест USB",
  'usbTest.disconnectFirst': "Перед запуском теста USB отключите устройство",
  'usbTest.description': "Выберите устройство и запустите тест USB с настройками по умолчанию",
  'usbTest.selectDevice': "Выбрать устройство",
  'usbTest.activity': "Тестирование USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Консоль устройства',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Консоль устройства',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'автор: {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Инструкция по подключению',
  'header.github': 'Проект на GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows может потребоваться драйвер WinUSB для каждого режима устройства: исходной камеры, загрузчика (cafe:4101) и приложения (cafe:4111). Повторите шаги Zadig при появлении каждого режима.",
  "guide.title": "Инструкция по подключению",
  "guide.github": "Дополнительная информация и видео на GitHub",
  "guide.retry": "Тест может завершиться неудачей, если устройство перезагрузится во время рукопожатия и вернется к предыдущей версии прошивки. Повторные попытки выполняются автоматически. Если это по-прежнему не удается, повторите тест; повторно подключите или выключите и включите устройство, если оно больше не отображается в списке.",
  "guide.step1": "Нажмите {test} и выберите устройство. Если появится {select}, щелкните его и снова выбирайте устройство после каждого сброса или повторной попытки.",
  "guide.step2": "Нажмите {connect} и выберите загрузчик (cafe:4101). Откройте {bootloader}, нажмите {start} и подтвердите.",
  "guide.step3": "Подождите, пока USB вернется, нажмите {connect} и выберите приложение (cafe:4111). На этом этапе JTAG/SWD включен.",
  "guide.step4": "Нажмите {read}, чтобы загрузить ZIP-снимок.",
  "guide.step5": "Откройте {tab}, нажмите {identify}, затем нажмите {patch} в соответствующей строке прошивки и подтвердите. Нажмите {unpatch}, чтобы восстановить стандартную прошивку.",
  "platform.browser": "Для чтения камеры требуется WebUSB в поддерживаемом браузере. Закройте другие USB-клиенты; одновременно может подключаться только один.",
  "platform.ios": "Браузеры на iPhone и iPad не поддерживают WebUSB, поэтому для подключения камеры используйте поддерживаемый браузер для настольных компьютеров или Chrome на Android.",
  "guide.close": "Понятно",
  "platform.title": "Особенности платформ",
  "platform.macos": "Работает сразу в Chrome, Edge или любом браузере на Chromium. Без установки драйверов и без прав администратора. Сначала закройте все программы, которые уже работают с камерой: USB-интерфейс может занимать только один процесс.",
  "platform.linux.access": "Дайте своему пользователю доступ к устройству, затем отключите и снова подключите его:",
  "platform.linux.sandbox": "Сборки Chromium из Snap и Flatpak часто изолированы от USB-устройств; надёжный вариант — сборка из `.deb` или `.rpm`.",
  "platform.windows": "В Windows к камере должен быть привязан драйвер WinUSB, прежде чем к ней сможет обратиться любой браузер. Подключите камеру и откройте <zadig>Zadig</zadig>. Отметьте *Options → List All Devices* и снимите отметку с *Options → Ignore Hubs or Composite Parents*. Выберите собственный пункт камеры: тот, что оканчивается на **(Composite Parent)**, если он есть, например, `PIR206 Thermal Camera (Composite Parent)`, а иначе пункт с названием вашей камеры, например, `CompactPRO FF`. Не выбирайте ни пункт, оканчивающийся на *(Interface N)*, такой как `com.thermal.pir206.1 (Interface 1)`, ни `iAP Interface`. Выберите **WinUSB** и нажмите **Replace Driver**, затем отключите и снова подключите камеру и перезагрузите страницу. Проверено с WinUSB 4.0.0 и 6.1.7600. Чтобы вернуть камеру фирменной программе, удалите её в диспетчере устройств, отметив *Удалить драйвер*, затем переподключите камеру.",
  "platform.android": "Работает в Chrome для Android с кабелем USB-OTG, если телефон может питать камеру по шине USB. Доступ к USB Android выдаёт через собственное окно разрешений. Скачанный файл попадает в папку «Загрузки», как любой другой.",
  "platform.ios.name": "iPhone и iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Загрузчик подключён',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Подключено',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Подключение…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Отключено',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Подключить устройство',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Отключить',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Инструменты',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Управление устройством',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Команды',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Образы',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Настройки',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Флеш',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Патч',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Загрузчик',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'USB-консоль',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Копировать журнал',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Очистить журнал',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Команда',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Введите команду…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Отправить команду',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Язык',
} as const satisfies Translation<'app', 'ru'>;
