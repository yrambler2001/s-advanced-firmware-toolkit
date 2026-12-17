/**
 * Namespace `commands`, Български (bg), translated from the English source: the Commands tab.
 *
 * Owner: phase 2. Covers the Commands tab in main.tsx and the messages `execute` in console.ts shows. The command names typed into the console (`ping`, `flash-map`) and every log line stay English.
 *
 * For translators: see the header of common.ts for the words used all over the page. Every quick command is a
 * button that sends one command to the device and prints its reply in the USB console (English); the
 * button's label is yours. Length-sensitive: the buttons sit in a grid on a phone.
 */

import type { Translation } from '../../types';

export default {
  /** Heading of the group of quick buttons. */
  'quick.title': 'Бързи команди',
  /* Buttons: each sends the console command named in its comment. */
  /** Button: sends `ping`, the device answers "pong". A word of the console (a network ping): translate it or keep it as your language does. */
  'quick.ping': 'Ping',
  /** Button: sends `version` (the software version of what is running). */
  'quick.version': 'Версия',
  /** Button: sends `uptime` (how long the device has been running). */
  'quick.uptime': 'Време на работа',
  /** Button: sends `jtag-status`. "JTAG" is the name of a debug interface: keep it. */
  'quick.jtagStatus': 'Състояние на JTAG',
  /** Button: does not send anything; it types `echo ` in the console's input so you add text to be echoed back. */
  'quick.echo': 'Echo',
  /** Button: sends `help` (lists the commands of the app). */
  'quick.help': 'Помощ',
  /** Button: reads the whole device (flash and decoded images) into one ZIP file; `quick.readDetail` says what it holds. One word: a verb ("Read"). */
  'quick.read': 'Четене',
  /**
   * The text under the Read button. "ZIP" is a file format. "4 MiB" is the flash size (write MB in your language, README: Units). "Firmware", "main bootloader" and "settings" are image targets: `common:target.*`. "auto-detected" refers to the settings variant.
   */
  'quick.readDetail':
    'Изтегля ZIP с времеви отпечатък, съдържащ образ на оригиналната флаш памет от 4 МБ и декодирани файлове на фърмуера, основния буутлоудър и настройките с автоматично разпознат вариант.',

  /** Heading of the group of device actions (the two below). */
  'actions.title': 'Действия с устройството',
  /** Button, and the confirm dialog's heading and confirm button: starts the installed firmware from the app. Length-sensitive. */
  'quick.bootFirmware': 'Стартиране на фърмуера',
  /**
   * Button, and named word for word inside sentences (`{reset}` in the Bootloader tab): resets the device so it returns to the USB bootloader. Length-sensitive.
   */
  'quick.reset': 'Рестартиране',
  /** The text of the confirm dialog for `quick.bootFirmware`. */
  'action.bootFirmware.detail': 'Това изключва приложението и стартира инсталирания фърмуер.',
  /** The confirm dialog's heading (with a question mark added) and its confirm button for Reset. Imperative; length-sensitive. */
  'action.reset.title': 'Рестартиране на устройството',
  /** The text of the confirm dialog for Reset: "the board" is the device; "the bootloader" is its USB bootloader mode. */
  'action.reset.detail': 'Това изключва приложението и връща платката в буутлоудъра.',

  /* ---- the Read button's outcome ---- */
  /** The line under the Read button after a read where some part failed. "errors.txt" is the file name in the ZIP: keep it. */
  'read.partial': 'Заявено е изтегляне на частичен ZIP. Вижте errors.txt.',
  /** The line under the Read button after a successful read (a sentence; the download was requested from the browser). */
  'read.done': 'Заявено е изтегляне на ZIP.',
  /** The line under the Read button after a read that was stopped by an error. */
  'read.stopped': 'Четенето е спряно. ZIP не е създаден.',
  /**
   * A notice. `{errors}` is a list of reasons, already in your language (separated with "; " through `common:list.semicolon`): put the colon where your language wants it.
   */
  'read.partialNotice': 'Частичен ZIP: {errors}',
  'read.withPlain': '{result} {plain}',

  /**
   * A notice when Reset or Boot firmware is asked in the console with nothing connected. "the app" is the device's app (cafe:4111), the same word as in the guide.
   */
  'notice.connectFirst': 'Първо се свържете с приложението.',
} as const satisfies Translation<'commands', 'bg'>;
