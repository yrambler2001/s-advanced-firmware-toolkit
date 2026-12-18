/**
 * Namespace `patch`, Romanian (ro), translated from the English source: the Patch tab.
 *
 * Owner: phase 2. Covers `Patch` in flash.tsx. Patch names ("3.8.1.24 8->32") are data and stay as they are.
 *
 * For translators: see the header of common.ts for the words used all over the page. A patch is an edit of
 * the installed firmware (named by the firmware version and a change such as "8->32"). The firmware is "stock"
 * when it is the original and "patched" when a patch is applied; Patch applies one, Unpatch removes it.
 */

import type { Translation } from '../../types';

export default {
  /**
   * The tab's heading. `{target}` is the firmware's label ("Firmware 1"), already in your language; `<address/>` is the hex address, placed by the page: keep the tag.
   */
  title: '{target} · <address/>',
  /* The result line under Identify. */
  /** The result line while the firmware is being checked. `{target}` is the firmware's name ("Firmware 1"), already in your language: it may be declined. */
  'result.checking': 'Se verifică {target:acc}…',
  /** The result line before Identify was pressed. "Both patches" are the two patch rows below. */
  'result.identify': 'Identificați firmware-ul instalat pentru a verifica ambele patch-uri.',
  /** The result line: `{patch}` is the matched patch's name ("3.8.1.24 8->32"): keep it. "Patched" = the patch is applied. */
  'result.patched': '{patch} · Firmware cu patch verificat.',
  /** The result line: `{patch}` is a patch name. "Stock" = the original firmware, no patch applied. */
  'result.stock': '{patch} · Firmware original verificat.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Firmware necunoscut. Niciun patch nu se potrivește.',
  /* A patch's row: its state under the name. */
  /** A patch row's state before Identify: `{size}` is the patch size with the thousands separator of the browser, then the unit "bytes". */
  'row.size': '{size} B',
  /** A patch row's state after Identify: this patch does not match the installed firmware. A label. */
  'row.noMatch': 'Fără potrivire',
  /** A patch row's state: the patch is applied. A label (an adjective). */
  'row.patched': 'Cu patch',
  /** A patch row's state: the installed firmware is the original. A label (an adjective). */
  'row.stock': 'Original',
  /** A patch row's note (the custom firmware's patches only): how often the camera sends the frame it measures temperature with. `{every}` / `{stockEvery}` are frame counts, `{seconds}` / `{stockSeconds}` the time between two such frames, already formatted. "Stock" = the original firmware. */
  'row.temperature': '1 cadru din {every} (la fiecare {seconds} s) este folosit pentru măsurarea temperaturii și nu este afișat, deoarece folosește alte setări de calibrare; firmware original: 1 din {stockEvery} ({stockSeconds} s).',
  /** Button of a patch row: applies the patch. Next to `unpatch.button`; a verb. Length-sensitive: two buttons per row on a phone. */
  'patch.button': 'Aplicare',
  /** Button of a patch row: removes the patch. A verb, the reverse of `patch.button`. Length-sensitive. */
  'unpatch.button': 'Eliminare',
  /**
   * The text under the rows. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Doar o potrivire exactă SHA-256 permite o modificare. Aplicația codifică automat firmware-ul modificat. Salvați blocul original înainte de a confirma scrierea.',

  /* ---- the confirm dialogs ---- */
  /** The patch question's heading (with a question mark) and confirm button. Length-sensitive. */
  'patch.title': 'Aplicare patch pe firmware',
  /**
   * The confirm dialog's text. `{patch}` is the patch name: keep it. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'patch.confirm':
    'Se aplică {patch} la 0x{addr} (CRC {crc})? Se va modifica doar {target:acc}. Înainte de scriere se va descărca o copie de rezervă. Nu întrerupeți alimentarea.',
  /** The unpatch question's heading and confirm button. Length-sensitive. */
  'unpatch.title': 'Eliminare patch din firmware',
  /** The confirm dialog's text; same params as `patch.confirm`. */
  'unpatch.confirm':
    'Se elimină {patch} de la 0x{addr} (CRC {crc})? Se va modifica doar {target:acc}. Înainte de scriere se va descărca o copie de rezervă. Nu întrerupeți alimentarea.',
} as const satisfies Translation<'patch', 'ro'>;
