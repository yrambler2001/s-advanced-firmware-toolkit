/**
 * Namespace `patch`, Français (fr), translated from the English source: the Patch tab.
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
  'result.checking': 'Vérification {target:gen}…',
  /** The result line before Identify was pressed. */
  'result.identify': 'Identifiez le firmware installé pour le comparer à ces options.',
  /** The result line: `{version}` is the firmware version ("3.10.1.25"): keep it. "Stock" = the original firmware. */
  'result.stock': '{version} · Firmware d’origine vérifié.',
  /** The result line: `{variant}` lists the options and choices on the camera ("Frame rate: 18 fps, Temperature frame every: ~1 s"), already in your language. */
  'result.variant': '{version} · Firmware modifié vérifié : {variant}.',
  /** The result line when the firmware is not one the page knows. */
  'result.unknown': 'Firmware inconnu. Il n’a pas d’options ici.',
  /** A small mark on the choice the camera holds now (a tooltip and the compare table's row label). */
  'choice.onCamera': 'Sur la caméra',
  /** The label of the firmware version buttons (3.8.1.24, 3.10.1.25, …), shown with or without a camera. */
  'version.label': 'Version du firmware',
  /** Under the buttons, when no camera is identified: why Apply is off. `{identify}` is the Identify button's label, already in your language. */
  'reason.identify': 'Connectez une caméra et cliquez sur {identify} pour appliquer.',
  /** Under the buttons, when the camera runs another version than the one on view: `{version}` is the camera's version (keep it). */
  'reason.otherVersion': 'La caméra a la version {version} ; passez à {version} pour appliquer.',
  /** Button: writes the chosen variant. A verb. Length-sensitive. */
  'apply.button': 'Appliquer',
  /** Button: writes the original firmware. Length-sensitive. */
  'restore.button': 'Restaurer l’origine',
  /** Button: opens a table of every variant. */
  'compare.button': 'Comparer toutes les variantes',
  /**
   * The text under the options. "SHA-256" is a checksum name: keep it. "The app" is the app running on the device: it encodes the modified firmware, i.e. turns the modified plaintext back into an encoded image, on the device.
   */
  detail:
    'Seule une correspondance SHA-256 exacte autorise une modification. L’application encode automatiquement le firmware modifié. Enregistrez le bloc d’origine avant de confirmer l’écriture.',

  /* ---- the capture letter rows ---- */
  /** The tooltip on a capture of a letter row: `{seconds}` is its time (0.47, -0.2), `{meaning}` one of the `letter.*` sentences, already in your language. */
  'letters.at': '{seconds} s : {meaning}',
  /** The tooltips of the letter rows' captures: what each letter (P, p, T, t, S, s, c, x) means. */
  'letter.picture': 'Image : envoyée et affichée.',
  'letter.pictureNext': 'Entre dans l’image suivante ; pas envoyée seule.',
  'letter.temperature': 'Image de température : envoyée, non affichée ; sert à mesurer la température.',
  'letter.temperatureNext': 'Entre dans l’image de température suivante ; pas envoyée seule.',
  'letter.shutter': 'Image d’obturateur : envoyée obturateur fermé ; sert à étalonner l’image, non affichée.',
  'letter.shutterNext': 'Entre dans l’image d’obturateur suivante ; pas envoyée seule.',
  'letter.adjust': 'Obturateur fermé : règle seulement le capteur (la correction de chaque pixel).',
  'letter.unused': 'Non utilisée.',
  /** A tick on the rows' time axis: `{seconds}` is a number (0, 0.5, 1). */
  'letters.tick': '{seconds} s',
  /** A timeline row's label: the original firmware. Short. */
  'row.stock': 'Origine',
  /** A timeline row's label: the variant the options above choose. Short. */
  'row.chosen': 'Avec ces options',
  /** Beside a timeline row: what it sends in its first 2 s. `{pictures}` and `{temperature}` are counts (2 or more); a form that fits every count ("pictures: 43") is fine. */
  'letters.count': 'En 2 s : {pictures} images, {temperature} images de température',
  /** The same, for firmware without temperature frames. */
  'letters.countPictures': 'En 2 s : {pictures} images',
  /** The legend under the timelines: one short item each, after a coloured swatch and its letter (P, T, S, c, x). Lower case unless your language capitalises nouns. */
  'legend.picture': 'image',
  'legend.temperature': 'image de température',
  'legend.shutter': 'image d’obturateur',
  /** After a lower-case letter (p) or a short bar: a capture that goes into the next frame of its kind. */
  'legend.next': 'entre dans la suivante',
  'legend.adjust': 'réglage du capteur',
  'legend.unused': 'inutilisée',
  /** After a shaded swatch: the shaded part of a row, before 0 s, while the shutter is closed. */
  'legend.shaded': 'obturateur fermé',

  /* ---- the compare table (a dialog) ---- */
  /** The dialog's heading: `{version}` is the firmware version. */
  'compare.title': 'Toutes les variantes de {version}',
  /** Column headings, short: pictures a second; pictures a second lost to temperature frames; how much higher than stock temperatures read. */
  'compare.fps': 'Images/s',
  'compare.lost': 'Perte/s',
  'compare.offset': 'Décalage',
  /** A temperature offset: `{value}` is a number (0.4). */
  'compare.offsetValue': '+{value} °C',
  /** The button that shows or hides a variant's full description (its accessible name and tooltip). */
  'compare.details': 'Détails',
  /** The dialog's close button. */
  'compare.close': 'Fermer',

  /* ---- the confirm dialogs ---- */
  /** The apply question's heading (with a question mark) and confirm button. Length-sensitive. */
  'apply.title': 'Écrire le firmware',
  /**
   * The confirm dialog's text. `{variant}` lists the options and choices, already in your language. `{target}` is the firmware's name ("Firmware 1"), already in your language and declinable ("Only {target} will change").
   */
  'apply.confirm':
    'Écrire {version} avec {variant} à 0x{addr} (CRC {crc}) ? La modification ne touchera que {target:acc}. Une sauvegarde sera téléchargée avant l’écriture. Ne coupez pas l’alimentation.',
  /** The restore question's heading and confirm button. Length-sensitive. */
  'restore.title': 'Restaurer le firmware d’origine',
  /** The confirm dialog's text; same params as `apply.confirm`, without `{variant}`. */
  'restore.confirm':
    'Écrire le firmware d’origine {version} à 0x{addr} (CRC {crc}) ? La modification ne touchera que {target:acc}. Une sauvegarde sera téléchargée avant l’écriture. Ne coupez pas l’alimentation.',
} as const satisfies Translation<'patch', 'fr'>;
