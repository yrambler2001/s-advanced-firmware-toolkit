/**
 * Namespace `commands`, Romanian (ro), translated from the English source: the Commands tab.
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
  'quick.title': 'Comenzi rapide',
  /* Buttons: each sends the console command named in its comment. */
  /** Button: sends `ping`, the device answers "pong". A word of the console (a network ping): translate it or keep it as your language does. */
  'quick.ping': 'Ping',
  /** Button: sends `version` (the software version of what is running). */
  'quick.version': 'Versiune',
  /** Button: sends `uptime` (how long the device has been running). */
  'quick.uptime': 'Timp activ',
  /** Button: sends `jtag-status`. "JTAG" is the name of a debug interface: keep it. */
  'quick.jtagStatus': 'Stare JTAG',
  /** Button: does not send anything; it types `echo ` in the console's input so you add text to be echoed back. */
  'quick.echo': 'Echo',
  /** Button: sends `help` (lists the commands of the app). */
  'quick.help': 'Ajutor',
  /** Button: reads the whole device (flash and decoded images) into one ZIP file; `quick.readDetail` says what it holds. One word: a verb ("Read"). */
  'quick.read': 'Citire',
  /**
   * The text under the Read button. "ZIP" is a file format. "4 MiB" is the flash size (write MB in your language, README: Units). "Firmware", "main bootloader" and "settings" are image targets: `common:target.*`. "auto-detected" refers to the settings variant.
   */
  'quick.readDetail':
    'Descarcă un ZIP cu marcaj de timp, care conține imaginea originală a memoriei flash de 4 MB, plus firmware-ul, bootloader-ul principal și setările decodificate, cu varianta detectată automat.',

  /** Heading of the group of device actions (the two below). */
  'actions.title': 'Acțiuni pentru dispozitiv',
  /** Button, and the confirm dialog's heading and confirm button: starts the installed firmware from the app. Length-sensitive. */
  'quick.bootFirmware': 'Pornire firmware',
  /**
   * Button, and named word for word inside sentences (`{reset}` in the Bootloader tab): resets the device so it returns to the USB bootloader. Length-sensitive.
   */
  'quick.reset': 'Resetare',
  /** The text of the confirm dialog for `quick.bootFirmware`. */
  'action.bootFirmware.detail': 'Aceasta deconectează aplicația și pornește firmware-ul instalat.',
  /** The confirm dialog's heading (with a question mark added) and its confirm button for Reset. Imperative; length-sensitive. */
  'action.reset.title': 'Resetare dispozitiv',
  /** The text of the confirm dialog for Reset: "the board" is the device; "the bootloader" is its USB bootloader mode. */
  'action.reset.detail': 'Aceasta deconectează aplicația și readuce placa în bootloader.',

  /* ---- the Read button's outcome ---- */
  /** The line under the Read button after a read where some part failed. "errors.txt" is the file name in the ZIP: keep it. */
  'read.partial': 'S-a solicitat descărcarea unui ZIP parțial. Consultați errors.txt.',
  /** The line under the Read button after a successful read (a sentence; the download was requested from the browser). */
  'read.done': 'S-a solicitat descărcarea ZIP-ului.',
  /** The line under the Read button after a read that was stopped by an error. */
  'read.stopped': 'Citire oprită. Nu s-a creat niciun ZIP.',
  /**
   * A notice. `{errors}` is a list of reasons, already in your language (separated with "; " through `common:list.semicolon`): put the colon where your language wants it.
   */
  'read.partialNotice': 'ZIP parțial: {errors}',
  'read.withPlain': '{result} {plain}',

  /**
   * A notice when Reset or Boot firmware is asked in the console with nothing connected. "the app" is the device's app (cafe:4111), the same word as in the guide.
   */
  'notice.connectFirst': 'Conectați-vă mai întâi la aplicație.',
} as const satisfies Translation<'commands', 'ro'>;
