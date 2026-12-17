/**
 * Namespace `commands`, English source: the Commands tab.
 *
 * Owner: phase 2. Covers the Commands tab in main.tsx and the messages `execute` in console.ts shows. The command names typed into the console (`ping`, `flash-map`) and every log line stay English.
 */

import type { NamespaceMessages } from '../../types';

export default {
  'quick.title': 'Quick commands',
  /* Buttons: each sends the console command named in its comment. */
  'quick.ping': 'Ping',
  'quick.version': 'Version',
  'quick.uptime': 'Uptime',
  'quick.jtagStatus': 'JTAG status',
  'quick.echo': 'Echo',
  'quick.help': 'Help',
  /** Button: reads the whole device into a ZIP (`quick.readDetail` says what it holds). */
  'quick.read': 'Read',
  'quick.readDetail':
    'Download a timestamped ZIP with the original 4 MiB flash and decoded firmware, main bootloader and auto-detected settings.',

  'actions.title': 'Device actions',
  /** Button, and the confirm dialog's heading and confirm button. */
  'quick.bootFirmware': 'Boot firmware',
  /** Button. */
  'quick.reset': 'Reset',
  'action.bootFirmware.detail': 'This disconnects the app and starts the installed firmware.',
  /** The confirm dialog's heading and confirm button for the Reset action. */
  'action.reset.title': 'Reset device',
  'action.reset.detail': 'This disconnects the app and returns the board to the bootloader.',

  /* ---- the Read button's outcome ---- */
  /** Shown under the Read button after a read with problems; errors.txt is the file name in the ZIP. */
  'read.partial': 'Partial ZIP download requested. See errors.txt.',
  'read.done': 'ZIP download requested.',
  'read.stopped': 'Read stopped. No ZIP created.',
  /** The notice after a partial read; `{errors}` are the device's messages, joined with "; ". */
  'read.partialNotice': 'Partial ZIP: {errors}',

  /** The notice when a device action is asked with no device connected. */
  'notice.connectFirst': 'Connect to the app first.',
} as const satisfies NamespaceMessages;
