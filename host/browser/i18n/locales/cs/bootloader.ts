/**
 * Namespace `bootloader`, Czech (cs), translated from the English source: the Bootloader tab.
 *
 * Owner: phase 2. Covers the Bootloader tab in main.tsx and the Start app question in session.ts.
 *
 * For translators: see the header of common.ts for the words used all over the page. This is the
 * developer tab: the USB bootloader is the part of the device that is running before the app; it
 * shows up on USB with the id cafe:4101, the app with cafe:4111 (ids stay as they are).
 */

import type { Translation } from '../../types';

export default {
  /** The tab's heading. `{id}` is the USB id cafe:4101: keep it as it is. */
  title: 'Bootloader USB · `{id}`',
  /* The status line; the one that fits the connection is shown. */
  /** The tab's status line when the bootloader is connected. "The installed app" is the app stored in flash at the address shown below. */
  'status.bootloader':
    'Bootloader rozpoznán. Chcete-li používat ostatní nástroje, spusťte nainstalovanou aplikaci.',
  /**
   * The status line when the app is connected. `{commands}` is the Commands tab's name and `{reset}` the Reset button's label (the arrow between them reads "in the tab, the button"): quote both word for word.
   */
  'status.app': 'Aplikace běží. Zpět do bootloaderu se vrátíte přes „{commands}“ → „{reset}“.',
  /** `LPC4330 bootloader` is the name the device picker shows: keep it as it is. */
  'status.none': 'Po restartu vyberte „LPC4330 bootloader“ v okně pro výběr zařízení.',
  /** Button: connects the USB bootloader only (the bootloader appears in the browser's device picker). Length-sensitive. */
  connect: 'Připojit bootloader',

  /** The heading of the app section. `<address/>` is the hex address of the installed app, placed by the page: keep the tag. */
  'app.title': 'Nainstalovaná aplikace · <address/>',
  /**
   * The text under Start app. "This slot" is the address of the installed app shown in the heading above it (an app slot in flash, NOT a key slot). `**{connect}**` is the button's own word, in your language.
   */
  'app.detail':
    'Spustí obraz na této adrese bez zápisu do flash. Až se USB znovu připojí, zvolte **{connect}** a vyberte aplikaci (`{id}`).',

  /* ---- Start app (the confirm dialog's heading and button are common:startApp) ---- */
  /** The confirm dialog's text for Start app (its heading and button are `common:startApp`). `{address}` is a hex address (no 0x). */
  'startApp.detail':
    'Spustit obraz nainstalovaný na {address}? USB se odpojí. Do flash se nic nezapíše.',
  /**
   * The notice after the start command (it is also logged in English). `{connect}` is the connect button's label, word for word; `{id}` is the app's USB id: keep it.
   */
  'startApp.accepted':
    'Bootloader přijal příkaz ke spuštění. Počkejte, až se USB znovu připojí, pak zvolte „{connect}“ a vyberte aplikaci ({id}).',
  /** The notice when USB disconnected before the bootloader confirmed the start. Same params as `startApp.accepted`. */
  'startApp.disconnected':
    'USB se odpojilo dřív, než se spuštění potvrdilo. Počkejte, až se USB znovu připojí, pak zvolte „{connect}“ a vyberte aplikaci ({id}).',
} as const satisfies Translation<'bootloader', 'cs'>;
