/**
 * Namespace `patch`, English source: the Patch tab.
 *
 * Owner: phase 2. Covers `Patch` in flash.tsx. Patch names ("3.8.1.24 8->32") are data and stay as they are.
 */

import type { NamespaceMessages } from '../../types';

export default {
  /** The heading: `{target}` is the firmware's name, `<address/>` its hex address. */
  title: '{target} · <address/>',
  /* The result line under Identify. */
  'result.checking': 'Checking {target}…',
  'result.identify': 'Identify the installed firmware to check both patches.',
  /** `{patch}` is the patch's name. */
  'result.patched': '{patch} · Patched firmware verified.',
  'result.stock': '{patch} · Stock firmware verified.',
  'result.unknown': 'Unknown firmware. Neither patch matches.',
  /* A patch's row: its state under the name. */
  /** `{size}` is the patch's size in bytes, with the thousands grouped as the browser does. */
  'row.size': '{size} bytes',
  'row.noMatch': 'No match',
  'row.patched': 'Patched',
  'row.stock': 'Stock',
  /** Buttons. */
  'patch.button': 'Patch',
  'unpatch.button': 'Unpatch',
  detail:
    'Only an exact SHA-256 match enables a change. The app encodes the modified firmware automatically. Save the original block before confirming the write.',

  /* ---- the confirm dialogs ---- */
  /** The heading and confirm button of the patch question. */
  'patch.title': 'Patch firmware',
  /** `{patch}` is the patch's name, `{addr}` a hex address, `{crc}` a checksum, `{target}` the firmware that changes. */
  'patch.confirm':
    'Apply {patch} at 0x{addr} (CRC {crc})? Only {target} will change. A backup will download before writing. Keep power connected.',
  'unpatch.title': 'Unpatch firmware',
  'unpatch.confirm':
    'Remove {patch} at 0x{addr} (CRC {crc})? Only {target} will change. A backup will download before writing. Keep power connected.',
} as const satisfies NamespaceMessages;
