/**
 * Namespace `app`, Українська (uk), translated from the English source: the shell.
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
  'usbTest.disconnectFirst': "Перед запуском тесту USB відключіть пристрій",
  'usbTest.description': "Виберіть пристрій і запустіть тест USB із типовими налаштуваннями",
  'usbTest.selectDevice': "Вибрати пристрій",
  'usbTest.activity': "Тестування USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Консоль пристрою',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Консоль пристрою',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'автор: {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Інструкція з під’єднання',
  'header.github': 'Проєкт на GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "Windows може знадобитися драйвер WinUSB для кожного режиму пристрою: оригінальної камери, завантажувача (cafe:4101) і програми (cafe:4111). Повторюйте кроки Zadig, коли з’являється кожен режим.",
  "guide.title": "Інструкція з під’єднання",
  "guide.github": "Більше інформації та відео на GitHub",
  "guide.retry": "Перевірка може бути невдалою, якщо пристрій перезавантажується під час рукостискання та повертається до попередньої мікропрограми. Повторні спроби відбуваються автоматично. Якщо це все ще не вдається, повторіть тест; повторно підключіть або вимкніть живлення пристрою, якщо його більше немає в списку.",
  "guide.step1": "Натисніть {test} і виберіть пристрій. Якщо з’являється {select}, клацніть його та вибирайте пристрій знову після кожного скидання або повторної спроби.",
  "guide.step2": "Натисніть {connect} і виберіть завантажувач (cafe:4101). Відкрийте {bootloader}, натисніть {start} і підтвердьте.",
  "guide.step3": "Зачекайте, поки USB відновиться, натисніть {connect} і виберіть програму (cafe:4111). JTAG/SWD увімкнено на цьому кроці.",
  "guide.step4": "Натисніть {read}, щоб завантажити знімок ZIP.",
  "guide.step5": "Відкрийте {tab}, клацніть {identify}, потім клацніть {patch} у відповідному рядку прошивки та підтвердьте. Натисніть {unpatch}, щоб відновити стандартну мікропрограму.",
  "platform.browser": "Для читання з камери потрібен WebUSB у підтримуваному браузері. Закрийте інші USB-клієнти; лише один може підключитися одночасно.",
  "platform.ios": "Браузери на iPhone та iPad не підтримують WebUSB, тому для підключення камери використовуйте підтримуваний настільний браузер або Chrome на Android.",
  "guide.close": "Зрозуміло",
  "platform.title": "Примітки щодо платформ",
  "platform.macos": "Працює одразу в Chrome, Edge чи будь-якому браузері на основі Chromium. Без встановлення драйверів і без прав адміністратора. Спершу закрийте всі інші програми, які вже працюють із камерою, — USB-інтерфейс одночасно може утримувати лише один процес.",
  "platform.linux.access": "Надайте своєму користувачеві доступ до пристрою, потім від’єднайте й знову під’єднайте його:",
  "platform.linux.sandbox": "Збірки Chromium у Snap і Flatpak часто ізольовані від прямого доступу до USB-пристроїв; надійна — збірка `.deb` або `.rpm`.",
  "platform.windows": "У Windows до камери має бути прив’язаний драйвер WinUSB, інакше жоден браузер до неї не дістанеться. Під’єднайте камеру й відкрийте <zadig>Zadig</zadig>. Позначте *Options → List All Devices* і зніміть позначку з *Options → Ignore Hubs or Composite Parents*. Виберіть власний запис камери: той, що закінчується на **(Composite Parent)**, якщо він є, наприклад, `PIR206 Thermal Camera (Composite Parent)`, а інакше запис із назвою вашої камери, наприклад, `CompactPRO FF`. Не вибирайте ні запис, що закінчується на *(Interface N)*, як-от `com.thermal.pir206.1 (Interface 1)`, ні `iAP Interface`. Виберіть **WinUSB** і натисніть **Replace Driver**, потім від’єднайте й знову під’єднайте камеру та перезавантажте сторінку. Перевірено з WinUSB 4.0.0 і 6.1.7600. Щоб повернути камеру програмам виробника, видаліть її в Диспетчері пристроїв, позначивши *Видалити драйвер*, потім знову під’єднайте камеру.",
  "platform.android": "Працює в Chrome для Android із кабелем USB-OTG, якщо телефон може живити камеру через USB. Android надає доступ до USB через власне вікно дозволу. Завантажений файл потрапляє в теку «Завантаження», як і будь-який інший.",
  "platform.ios.name": "iPhone та iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Завантажувач під’єднано',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Під’єднано',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Під’єднання…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Від’єднано',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Під’єднати пристрій',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Від’єднати',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Інструменти',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Керування пристроєм',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Команди',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Образи',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Налаштування',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Флеш',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Патч',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Завантажувач',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'Консоль USB',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Копіювати журнал',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Очистити журнал',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Команда',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Введіть команду…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Надіслати команду',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Мова',
} as const satisfies Translation<'app', 'uk'>;
