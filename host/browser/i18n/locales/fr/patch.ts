/**
 * Namespace `patch`, Français (fr), translated from the English source: the Patch tab.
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
  'result.checking': 'Vérification {target:gen}…',
  /** The result line before Identify was pressed. "Both patches" are the two patch rows below. */
  'result.identify': 'Identifiez le firmware installé pour vérifier les deux correctifs.',
  /** The result line: `{patch}` is the matched patch's name ("3.8.1.24 8->32"): keep it. "Patched" = the patch is applied. */
  'result.patched': '{patch} · Firmware corrigé vérifié.',
  /** The result line: `{patch}` is a patch name. "Stock" = the original firmware, no patch applied. */
  'result.stock': '{patch} · Firmware d’origine vérifié.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Firmware inconnu. Aucun des deux correctifs ne correspond.',
  /* A patch's row: its state under the name. */
  /** A patch row's state before Identify: `{size}` is the patch size with the thousands separator of the browser, then the unit "bytes". */
  'row.size': '{size} o',
  /** A patch row's state after Identify: this patch does not match the installed firmware. A label. */
  'row.noMatch': 'Aucune correspondance',
  /** A patch row's state: the patch is applied. A label (an adjective). */
  'row.patched': 'Corrigé',
  /** A patch row's state: the installed firmware is the original. A label (an adjective). */
  'row.stock': 'D’origine',
  /** A patch row's note (the custom firmware's patches only): how often the camera sends the frame it measures temperature with. `{every}` / `{stockEvery}` are frame counts, `{seconds}` / `{stockSeconds}` the time between two such frames, already formatted. "Stock" = the original firmware. */
  'row.temperature': '1 image sur {every} (toutes les {seconds} s) sert à mesurer la température et n’est pas affichée, car elle utilise d’autres réglages d’étalonnage ; firmware d’origine : 1 sur {stockEvery} ({stockSeconds} s).',
  /** Button of a patch row: applies the patch. Next to `unpatch.button`; a verb. Length-sensitive: two buttons per row on a phone. */
  'patch.button': 'Appliquer',
  /** Button of a patch row: removes the patch. A verb, the reverse of `patch.button`. Length-sensitive. */
  'unpatch.button': 'Retirer',
  /**
   * The text under the rows. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Seule une correspondance SHA-256 exacte autorise une modification. L’application encode automatiquement le firmware modifié. Enregistrez le bloc d’origine avant de confirmer l’écriture.',

  /* ---- the confirm dialogs ---- */
  /** The patch question's heading (with a question mark) and confirm button. Length-sensitive. */
  'patch.title': 'Appliquer le correctif au firmware',
  /**
   * The confirm dialog's text. `{patch}` is the patch name: keep it. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'patch.confirm':
    'Appliquer {patch} à 0x{addr} (CRC {crc}) ? La modification ne touchera que {target:acc}. Une sauvegarde sera téléchargée avant l’écriture. Ne coupez pas l’alimentation.',
  /** The unpatch question's heading and confirm button. Length-sensitive. */
  'unpatch.title': 'Retirer le correctif du firmware',
  /** The confirm dialog's text; same params as `patch.confirm`. */
  'unpatch.confirm':
    'Retirer {patch} de 0x{addr} (CRC {crc}) ? La modification ne touchera que {target:acc}. Une sauvegarde sera téléchargée avant l’écriture. Ne coupez pas l’alimentation.',
} as const satisfies Translation<'patch', 'fr'>;
