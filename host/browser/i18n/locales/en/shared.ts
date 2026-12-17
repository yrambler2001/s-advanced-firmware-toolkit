/**
 * Namespace `shared`, English source: what several tabs share.
 *
 * Owner: phase 2. Covers what several tabs share: the session's notices (session.ts), the activity names shown in the console's status line, and the sentences the session asks (controls.tsx has no text of its own: each tab names its Submit labels).
 */

import type { NamespaceMessages } from '../../types';

export default {
  /* ---- unsupported browser: the notice, and the first line of the USB console log (English there) ---- */
  'unsupported.noWebusb':
    'WebUSB is unavailable. Try Chrome on Android or Chrome or Edge on desktop.',
  'unsupported.insecure':
    'USB access requires HTTPS or localhost. On Android, open the HTTPS page in Chrome.',

  /* ---- activity: what the console is doing, in the USB console's status line. The code compares the English values
   * (`Idle`, `Checking firmware`, ...): only the text shown is translated. One or two words, a noun or a
   * present participle ("Idle", "Writing", "Checking firmware"). ---- */
  'activity.idle': 'Idle',
  'activity.connecting': 'Connecting',
  'activity.closing': 'Closing',
  'activity.writing': 'Writing',
  'activity.identifying': 'Identifying',
  'activity.checkingFirmware': 'Checking firmware',
  'activity.receiving': 'Receiving',
  'activity.encoding': 'Encoding',
  'activity.preparing': 'Preparing',
  'activity.reading': 'Reading',
  'activity.checking': 'Checking',
  'activity.reviewing': 'Reviewing',
  'activity.sending': 'Sending',
  'activity.comparing': 'Comparing',
  'activity.backingUp': 'Backing up',
  'activity.startingApp': 'Starting app',

  /* ---- the question after a backup downloaded, before a write ---- */
  /** The confirm dialog's heading (with a question mark added) and its confirm button. */
  'backup.title': 'Continue writing',
  /** `{file}` is the backup's file name: keep it as it is. */
  'backup.detail':
    'Check that “{file}” finished downloading. Cancel if the backup was blocked or not saved.',
} as const satisfies NamespaceMessages;
