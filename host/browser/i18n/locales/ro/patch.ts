/**
 * Namespace `patch`, Romanian (ro), translated from the English source: the Patch tab.
 *
 * Owner: phase 2. Covers `Patch` in flash.tsx. The option, choice and description sentences come from core
 * (`core:patchOption.*`, `core:patchChoice.*`, `core:patchEffect.*`, `core:patchStatus.*`); variant keys
 * ("rate=18,temp-every=1s"), camera names and the letter rows' labels are data and stay as they are.
 *
 * For translators: see the header of common.ts for the words used all over the page. The installed firmware
 * has a few options, each with two choices (two buttons side by side). A variant is one choice per option. The
 * firmware is "stock" when it is the original. Apply writes the chosen variant; Restore stock writes the
 * original. A capture is one sensor frame; the letter rows show one letter per capture on a time scale.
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
  /** The result line before Identify was pressed. */
  'result.identify': 'Identificați firmware-ul instalat pentru a-l compara cu aceste opțiuni.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Firmware original verificat.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Firmware modificat verificat: {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Firmware necunoscut. Nu are opțiuni aici.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'Pe cameră',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Versiunea firmware-ului',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Conectați o cameră și faceți clic pe {identify} pentru a aplica.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'Camera are {version}; treceți la {version} pentru a aplica.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Aplică',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Restaurează originalul',
  /** Button: opens a table of every variant. */
  'compare.button': 'Compară toate variantele',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Doar o potrivire exactă SHA-256 permite o modificare. Aplicația codifică automat firmware-ul modificat. Salvați blocul original înainte de a confirma scrierea.',

  /* ---- the capture letter rows ---- */
  /** Under the letter rows: what the letters mean. Keep the letters P, T, S, p, t, s, c and x as they are. */
  'letters.legend':
    'O literă pe captură, la momentul ei. P, T, S: captura care încheie un cadru trimis (imagine, temperatură, obturator); p, t, s: o captură care intră în următorul cadru de acel tip; c: doar reglează senzorul; x: nefolosită. Umbrit, înainte de 0 s: grupul obturatorului.',
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s: {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Imagine: trimisă și afișată.',
  'letter.pictureNext': 'Intră în imaginea următoare; nu se trimite singură.',
  'letter.temperature': 'Cadru de temperatură: trimis, neafișat; folosit pentru măsurarea temperaturii.',
  'letter.temperatureNext': 'Intră în următorul cadru de temperatură; nu se trimite singură.',
  'letter.shutter': 'Cadru de obturator: trimis cu obturatorul închis; folosit pentru calibrarea imaginii, neafișat.',
  'letter.shutterNext': 'Intră în următorul cadru de obturator; nu se trimite singură.',
  'letter.adjust': 'Obturator închis: doar reglează senzorul (corecția fiecărui pixel).',
  'letter.unused': 'Nefolosit.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Toate variantele {version}',
  /** A column heading: what the variant does. */
  'compare.description': 'Descriere',
  /** A column heading, one per option, ticked where the variant takes the option's second choice: `{choice}` and `{other}` are choice labels ("32 fps", "25 fps"), already in your language. */
  'compare.change': '{choice} în loc de {other}',
  /** The dialog's close button. */
  'compare.close': 'Închide',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Scrie firmware-ul',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Se scrie {version} cu {variant} la 0x{addr} (CRC {crc})? Se va modifica doar {target:acc}. Înainte de scriere se va descărca o copie de rezervă. Nu întrerupeți alimentarea.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Restaurează firmware-ul original',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Se scrie firmware-ul original {version} la 0x{addr} (CRC {crc})? Se va modifica doar {target:acc}. Înainte de scriere se va descărca o copie de rezervă. Nu întrerupeți alimentarea.',
} as const satisfies Translation<'patch', 'ro'>;
