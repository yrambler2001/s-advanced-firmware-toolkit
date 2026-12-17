/**
 * Namespace `bootloader`, English source: the Bootloader tab.
 *
 * Owner: phase 2. Covers the Bootloader tab in main.tsx and the Start app question in session.ts.
 */

import type { NamespaceMessages } from '../../types';

export default {
  /** The tab's heading. `{id}` is the USB id cafe:4101: keep it as it is. */
  title: 'USB bootloader · `{id}`',
  /* The status line; the one that fits the connection is shown. */
  'status.bootloader': 'Bootloader detected. Start the installed app to use the other tools.',
  /** `{commands}` is app:tab.commands and `{reset}` commands:quick.reset, the controls' own words. */
  'status.app': 'The app is running. Use {commands} → {reset} to return to the bootloader.',
  /** `LPC4330 bootloader` is the name the device picker shows: keep it as it is. */
  'status.none': 'After a reset, select LPC4330 bootloader in the device picker.',
  /** Button. */
  connect: 'Connect bootloader',

  /** The heading of the app section: the slot is `<address/>`, the hex address of the installed app. */
  'app.title': 'Installed app · <address/>',
  /** `{connect}` is app:connect.connect; `{id}` is the USB id cafe:4111: keep it as it is. */
  'app.detail':
    'Starts the image in this slot without writing flash. After USB reconnects, choose **{connect}** and select the app (`{id}`).',

  /* ---- Start app (the confirm dialog's heading and button are common:startApp) ---- */
  /** `{address}` is the hex address of the installed app, without 0x. */
  'startApp.detail':
    'Run the image installed at {address}? USB will disconnect. No flash will be written.',
  /** The notice after the start command (also logged in English). `{connect}` is app:connect.connect; `{id}` is the USB id cafe:4111: keep it as it is. */
  'startApp.accepted':
    'Bootloader accepted the start command. Wait for USB to reconnect, then choose {connect} and select the app ({id}).',
  'startApp.disconnected':
    'USB disconnected before startup was confirmed. Wait for USB to reconnect, then choose {connect} and select the app ({id}).',
} as const satisfies NamespaceMessages;
