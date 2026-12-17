/**
 * Namespace `shared`, Romanian (ro), translated from the English source: what several tabs share.
 *
 * Owner: phase 2. Covers what several tabs share: the session's notices (session.ts), the activity names shown in the console's status line, and the sentences the session asks (controls.tsx has no text of its own: each tab names its Submit labels).
 *
 * For translators: see the header of common.ts for the words used all over the page.
 */

import type { Translation } from '../../types';

export default {
  /* ---- unsupported browser: the notice, and the first line of the USB console log (English there) ---- */
  /** A notice shown at the top of the page when the browser cannot use WebUSB. "WebUSB", "Chrome" and "Edge" are names: keep them. */
  'unsupported.noWebusb':
    'WebUSB nu este disponibil. Încercați Chrome pe Android sau Chrome ori Edge pe un calculator desktop.',
  /** A notice: WebUSB needs a secure address. "HTTPS" and "localhost" are technical terms; "Chrome" and "Android" are names. */
  'unsupported.insecure':
    'Accesul USB necesită HTTPS sau localhost. Pe Android, deschideți pagina HTTPS în Chrome.',

  /* ---- activity: what the console is doing, in the USB console's status line. The code compares the English values
   * (`Idle`, `Checking firmware`, ...): only the text shown is translated. One or two words, a noun or a
   * present participle ("Idle", "Writing", "Checking firmware"). ---- */
  /**
   * The USB console's status line says what the page is doing: one of these words, always a word or two (a noun or a participle: "Idle", "Writing"). Length-sensitive: it shares a row with the traffic counters.
   */
  'activity.idle': 'Inactiv',
  /**
   * What each activity means, in the order below: Connecting = opening the USB session; Closing = closing it; Writing = programming flash; Identifying = finding out the settings variant; Checking firmware = identifying the firmware for the Patch tab; Receiving = downloading an image from the device; Encoding = turning a plaintext file into an encoded image; Preparing = checking a file before a write; Reading = reading flash blocks; Checking = asking for a block's CRC; Reviewing = waiting for the answer to a confirm dialog; Sending = sending a command; Comparing = comparing a file with the device's flash; Backing up = saving the backup before a write; Starting app = the bootloader starts the installed app.
   */
  'activity.connecting': 'Se conectează',
  'activity.closing': 'Se închide',
  'activity.writing': 'Se scrie',
  'activity.identifying': 'Se identifică',
  'activity.checkingFirmware': 'Se verifică firmware-ul',
  'activity.receiving': 'Se primește',
  'activity.encoding': 'Se codifică',
  'activity.preparing': 'Se pregătește',
  'activity.reading': 'Se citește',
  'activity.checking': 'Se verifică',
  'activity.reviewing': 'Se confirmă',
  'activity.sending': 'Se trimite',
  'activity.comparing': 'Se compară',
  'activity.backingUp': 'Se copiază',
  'activity.startingApp': 'Se pornește aplicația',

  /* ---- the question after a backup downloaded, before a write ---- */
  /**
   * The confirm dialog's heading and its confirm button, asked after a backup file was downloaded and before anything is written ("Continue writing" + the question mark of `app:confirm.title`). Imperative. Length-sensitive: it is a button.
   */
  'backup.title': 'Continuare scriere',
  /**
   * `{file}` is the downloaded backup's file name: keep it. "Cancel" is the dialog's Cancel button (common:cancel): quote it word for word if you name it.
   */
  'backup.detail':
    'Verificați dacă descărcarea fișierului „{file}” s-a încheiat. Anulați dacă copia de rezervă a fost blocată sau nu a fost salvată.',
} as const satisfies Translation<'shared', 'ro'>;
