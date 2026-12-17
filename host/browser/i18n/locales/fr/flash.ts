/**
 * Namespace `flash`, Français (fr), translated from the English source: the Flash tab.
 *
 * Owner: phase 2. Covers `Flash` in flash.tsx.
 *
 * For translators: see the header of common.ts for the words used all over the page. This tab works on the
 * device's whole flash memory (4 MiB = 64 blocks of 64 KiB): "block" is always a 64 KiB flash block. The
 * "running app" is the app the device is running now: its block is never written. Write sizes in KB/MB.
 */

import type { Translation } from '../../types';

export default {
  /* ---- read all ---- */
  /** Button: reads the whole flash into one file. Length-sensitive. */
  'readAll.button': 'Lire toute la flash (4 Mo)',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail':
    'Enregistre les 64 blocs, application en cours comprise, dans un seul fichier vérifié par CRC.',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': 'Restaurer une image brute de 4 Mo',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    'Ignore l’application en cours et les blocs identiques. Tout le reste, paramètres et blocs de démarrage compris, peut être remplacé. Utilisez une sauvegarde de cet appareil.',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': 'Écrire toute la flash (4 Mo)',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': 'Comparaison terminée. En attente de confirmation.',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': 'Restauration interrompue. Voir l’erreur pour les détails.',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': 'Écrire toute la flash',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    one: 'Remplacer {count} bloc modifié de 64 Ko par « {file} » ? L’application en cours à 0x{active} sera conservée. Même les blocs vides du fichier remplaceront les données existantes. Une sauvegarde complète sera téléchargée avant l’écriture. Ne coupez pas l’alimentation. Les modifications ne peuvent pas être annulées automatiquement.',
    many: 'Remplacer {count} de blocs modifiés de 64 Ko par « {file} » ? L’application en cours à 0x{active} sera conservée. Même les blocs vides du fichier remplaceront les données existantes. Une sauvegarde complète sera téléchargée avant l’écriture. Ne coupez pas l’alimentation. Les modifications ne peuvent pas être annulées automatiquement.',
    other:
      'Remplacer {count} blocs modifiés de 64 Ko par « {file} » ? L’application en cours à 0x{active} sera conservée. Même les blocs vides du fichier remplaceront les données existantes. Une sauvegarde complète sera téléchargée avant l’écriture. Ne coupez pas l’alimentation. Les modifications ne peuvent pas être annulées automatiquement.',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': 'Déverrouiller les blocs de démarrage',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    'Cela remplacera aussi {addresses}. Une image défectueuse ou une écriture interrompue peut désactiver la récupération USB et nécessiter un J-Link.',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': 'Bloc de 64 Ko · offset / adresse CPU',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': 'Choisissez un bloc de flash',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': 'Bootloader',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': 'Lire le bloc',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': 'Vérifier le CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail':
    'Le bloc actuel est téléchargé avant l’écriture. Le bloc de l’application en cours est en lecture seule.',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': 'Remplacer le bloc entier',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail':
    'Exige exactement 65 536 octets. Gardez l’alimentation branchée jusqu’à la fin de la vérification.',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': 'Vérifier l’écriture',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': 'Écrire le bloc',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    'Ce bloc sera effacé : {block}. Les 65 536 octets seront remplacés par le fichier « {file} » (CRC {crc}). Une sauvegarde du bloc actuel sera téléchargée avant l’écriture. Ne coupez pas l’alimentation.',
} as const satisfies Translation<'flash', 'fr'>;
