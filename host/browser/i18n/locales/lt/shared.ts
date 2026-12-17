/**
 * Namespace `shared`, Lietuvių (lt), translated from the English source: what several tabs share.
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
    'WebUSB nepasiekiama. Išbandykite „Chrome“ „Android“ įrenginyje arba „Chrome“ ar „Edge“ kompiuteryje.',
  /** A notice: WebUSB needs a secure address. "HTTPS" and "localhost" are technical terms; "Chrome" and "Android" are names. */
  'unsupported.insecure':
    'USB prieigai reikia HTTPS arba localhost. „Android“ įrenginyje atidarykite HTTPS puslapį „Chrome“ naršyklėje.',

  /* ---- activity: what the console is doing, in the USB console's status line. The code compares the English values
   * (`Idle`, `Checking firmware`, ...): only the text shown is translated. One or two words, a noun or a
   * present participle ("Idle", "Writing", "Checking firmware"). ---- */
  /**
   * The USB console's status line says what the page is doing: one of these words, always a word or two (a noun or a participle: "Idle", "Writing"). Length-sensitive: it shares a row with the traffic counters.
   */
  'activity.idle': 'Laukimas',
  /**
   * What each activity means, in the order below: Connecting = opening the USB session; Closing = closing it; Writing = programming flash; Identifying = finding out the settings variant; Checking firmware = identifying the firmware for the Patch tab; Receiving = downloading an image from the device; Encoding = turning a plaintext file into an encoded image; Preparing = checking a file before a write; Reading = reading flash blocks; Checking = asking for a block's CRC; Reviewing = waiting for the answer to a confirm dialog; Sending = sending a command; Comparing = comparing a file with the device's flash; Backing up = saving the backup before a write; Starting app = the bootloader starts the installed app.
   */
  'activity.connecting': 'Jungimasis',
  'activity.closing': 'Uždarymas',
  'activity.writing': 'Įrašymas',
  'activity.identifying': 'Atpažinimas',
  'activity.checkingFirmware': 'Mikroprogramos tikrinimas',
  'activity.receiving': 'Gavimas',
  'activity.encoding': 'Kodavimas',
  'activity.preparing': 'Paruošimas',
  'activity.reading': 'Skaitymas',
  'activity.checking': 'Tikrinimas',
  'activity.reviewing': 'Patvirtinimas',
  'activity.sending': 'Siuntimas',
  'activity.comparing': 'Palyginimas',
  'activity.backingUp': 'Atsarginis kopijavimas',
  'activity.startingApp': 'Programėlės paleidimas',

  /* ---- the question after a backup downloaded, before a write ---- */
  /**
   * The confirm dialog's heading and its confirm button, asked after a backup file was downloaded and before anything is written ("Continue writing" + the question mark of `app:confirm.title`). Imperative. Length-sensitive: it is a button.
   */
  'backup.title': 'Tęsti įrašymą',
  /**
   * `{file}` is the downloaded backup's file name: keep it. "Cancel" is the dialog's Cancel button (common:cancel): quote it word for word if you name it.
   */
  'backup.detail':
    'Patikrinkite, ar failas „{file}“ baigtas atsisiųsti. Atšaukite, jei atsarginė kopija buvo užblokuota arba neišsaugota.',
} as const satisfies Translation<'shared', 'lt'>;
