/**
 * Namespace `patch`, English source: the Patch tab.
 *
 * Owner: phase 2. Covers `Patch` in flash.tsx. Patch names ("3.8.1.24 8->32") are data and stay as they are.
 *
 * For translators: see the header of common.ts for the words used all over the page. A patch is an edit of
 * the installed firmware (named by the firmware version and a change such as "8->32"). The firmware is "stock"
 * when it is the original and "patched" when a patch is applied; Patch applies one, Unpatch removes it.
 */

import type { NamespaceMessages } from '../../types';

export default {
  /**
   * The tab's heading. `{target}` is the firmware's label ("Firmware 1"), already in your language; `<address/>` is the hex address, placed by the page: keep the tag.
   */
  title: '{target} · <address/>',
  /* The result line under Identify. */
  /** The result line while the firmware is being checked. `{target}` is the firmware's name ("Firmware 1"), already in your language: it may be declined. */
  'result.checking': 'Checking {target}…',
  /** The result line before Identify was pressed. "Both patches" are the two patch rows below. */
  'result.identify': 'Identify the installed firmware to check both patches.',
  /** The result line: `{patch}` is the matched patch's name ("3.8.1.24 8->32"): keep it. "Patched" = the patch is applied. */
  'result.patched': '{patch} · Patched firmware verified.',
  /** The result line: `{patch}` is a patch name. "Stock" = the original firmware, no patch applied. */
  'result.stock': '{patch} · Stock firmware verified.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Unknown firmware. Neither patch matches.',
  /* A patch's row: its state under the name. */
  /** A patch row's state before Identify: `{size}` is the patch size with the thousands separator of the browser, then the unit "bytes". */
  'row.size': '{size} bytes',
  /** A patch row's state after Identify: this patch does not match the installed firmware. A label. */
  'row.noMatch': 'No match',
  /** A patch row's state: the patch is applied. A label (an adjective). */
  'row.patched': 'Patched',
  /** A patch row's state: the installed firmware is the original. A label (an adjective). */
  'row.stock': 'Stock',
  /** A patch row's note (the custom firmware's patches only): how often the camera sends the frame it measures temperature with; that frame is not a picture and is not shown. `{every}` / `{stockEvery}` are frame counts, `{seconds}` / `{stockSeconds}` the time between two such frames, already formatted. "Stock" = the original firmware. */
  'row.temperature': '1 frame in {every} ({seconds} s apart) is used to measure temperature and is not shown on screen, as it uses different calibration settings; stock: 1 in {stockEvery} ({stockSeconds} s).',
  /** Button of a patch row: applies the patch. Next to `unpatch.button`; a verb. Length-sensitive: two buttons per row on a phone. */
  'patch.button': 'Patch',
  /** Button of a patch row: removes the patch. A verb, the reverse of `patch.button`. Length-sensitive. */
  'unpatch.button': 'Unpatch',
  /**
   * The text under the rows. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Only an exact SHA-256 match enables a change. The app encodes the modified firmware automatically. Save the original block before confirming the write.',

  /* ---- the confirm dialogs ---- */
  /** The patch question's heading (with a question mark) and confirm button. Length-sensitive. */
  'patch.title': 'Patch firmware',
  /**
   * The confirm dialog's text. `{patch}` is the patch name: keep it. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'patch.confirm':
    'Apply {patch} at 0x{addr} (CRC {crc})? Only {target} will change. A backup will download before writing. Keep power connected.',
  /** The unpatch question's heading and confirm button. Length-sensitive. */
  'unpatch.title': 'Unpatch firmware',
  /** The confirm dialog's text; same params as `patch.confirm`. */
  'unpatch.confirm':
    'Remove {patch} at 0x{addr} (CRC {crc})? Only {target} will change. A backup will download before writing. Keep power connected.',
} as const satisfies NamespaceMessages;
