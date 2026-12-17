/**
 * Namespace `images`, Français (fr), translated from the English source: the Images tab.
 *
 * Owner: phase 2. Covers `Images` in images.tsx and the WriteForm's labels and confirmations shared with Settings (the settings words are in `settings`).
 *
 * For translators: see the header of common.ts for the words used all over the page. In this namespace the
 * options "Firmware · Key A (slot 1)" and the like name the HARDWARE KEY an image is encoded with: "slot 1" and
 * "slot 2" are KEY slots, never firmware slots. Keep "Key A" / "Key B" and the digits.
 */

import type { Translation } from '../../types';

export default {
  /* ---- read ---- */
  /** Heading of the group of read buttons. "decoded" means the image is decoded (decrypted) when read, so the file is readable. */
  'read.title': 'Lecture d’image · décodage automatique',
  /**
   * Button: reads the firmware image; the hex address of Firmware 1 follows the label in a `code` tag. Length-sensitive: it shares a row with the two other read buttons on a phone.
   */
  'read.firmware': 'Lire le firmware',
  /**
   * Button, like `read.firmware`: `{target}` is the main bootloader or the backed-up bootloader in its sentence form ("main bootloader"), already in your language; give it the case a verb "read" takes. Length-sensitive.
   */
  'read.bootloader': 'Lire {target:acc}',
  /**
   * The text under the read buttons. `{flash}` is the tab's own name, word for word. "Firmware scans from 0x… then falls back to 0x…": the console looks for a firmware image at the first address and, if there is none, at the second. "plaintext bootloaders" are bootloaders stored unencoded. "firmware 2" and "3" are image targets.
   */
  'read.detail':
    'La recherche du firmware commence à 0x{addr}, puis se rabat sur 0x{main}. Utilisez « {flash} » pour les blocs bruts, y compris les bootloaders en clair et les firmwares 2 (0x{second}) et 3 (0x{third}).',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button: copies the main bootloader onto the backed-up bootloader's block. Length-sensitive. */
  'backup.button': 'Sauvegarder le bootloader',
  /** The text under the button. `{main}` and `{backup}` are hex addresses (the two blocks): keep them. "without decoding" means the copy is the raw block. */
  'backup.detail':
    'Copie le bloc complet de 64 Ko de 0x{main} vers 0x{backup} sans décodage. Cela remplace la sauvegarde existante.',
  /**
   * The confirm dialog's text (the question). `{source}`, `{addr}` are hex addresses and `{crc}` a checksum: keep them. A "jump stub" is the small piece of code in the backed-up bootloader's place that starts the installed app; "the original factory bootloader backup" is what would be replaced.
   */
  'backup.confirm':
    'Copier les 64 Ko de 0x{source} vers 0x{addr} (CRC {crc}) ? Cela peut remplacer la sauvegarde d’origine du bootloader d’usine par un stub de saut. La sauvegarde précédente sera téléchargée avant l’écriture. Ne coupez pas l’alimentation.',

  /* ---- encode ---- */
  /** Label of the choice list: what kind of image to encode. */
  'encode.label': 'Encoder une image',
  /**
   * An option: a firmware image encoded with Key A, kept in key slot 1 (the number in brackets is the KEY slot). Translate "Firmware" and "Key" ("slot" as a key slot); keep "A" and "1". Length-sensitive: an option in a narrow list.
   */
  'encode.firmware': 'Firmware · clé A (logement 1)',
  /** An option: a firmware update image, encoded with Key B, kept in key slot 2. Same rules as the one above. Length-sensitive. */
  'encode.update': 'Mise à jour du firmware · clé B (logement 2)',
  /** An option: a bootloader image encoded with Key A (key slot 1). Same rules. Length-sensitive. */
  'encode.bootloader': 'Bootloader · clé A (logement 1)',
  /** Not visible: the screen-reader name of the file input. A plaintext image is a readable, not yet encoded, image file. */
  'encode.file': 'Image en clair',
  /** Text under the file input: the allowed file size, 1 to 65,024 bytes (the comma is the English thousands separator: use your language's). */
  'encode.detail': 'Choisissez un fichier en clair de 1 à 65 024 octets.',
  /** Button. A verb: turns the chosen plaintext file into an encoded image and downloads it. */
  'encode.submit': 'Encoder l’image',

  /* ---- write (the form is shared with Settings) ---- */
  /** Heading of the write form. */
  'write.heading': 'Écrire une image',
  /** Not visible: the screen-reader name of the destination choice. */
  'write.destination': 'Destination d’écriture',
  /** The first option of the destination choice (a prompt, not selectable). */
  'write.chooseDestination': 'Choisissez une destination',
  /**
   * An option of the destination choice. `{target}` is an image target's label form ("Firmware 1", "Main bootloader"), already in your language; `{addr}` is a hex address.
   */
  'write.destinationOption': '{target} · 0x{addr}',
  /** Not visible: the screen-reader name of the input-format choice. */
  'write.formatLabel': 'Format de l’image d’entrée',
  /** The first option of the format choice (a prompt, not selectable). */
  'write.chooseFormat': 'Choisissez un format d’entrée',
  /** An option: the file is plaintext and the console encodes it before writing (on this device, i.e. the connected device does the encoding). */
  'write.plaintext': 'En clair · encoder sur cet appareil',
  /** An option: the file is already encoded, or is a whole 64 KiB flash block. */
  'write.encoded': 'Image encodée ou bloc complet de 64 Ko',
  /** Not visible: the screen-reader name of the file input. */
  'write.file': 'Image à écrire',
  /**
   * `{main}` and `{backedUp}` are the two bootloader targets' labels, already in your language; each starts its sentence in English, so give them the nominative. "USB recovery" is the way back into the bootloader over USB.
   */
  'write.detail':
    'Écrire {main:acc} remplace le bloc de démarrage actif. Une écriture défectueuse peut désactiver la récupération USB. Écrire {backedUp:acc} ne remplace que la sauvegarde. Utilisez des fichiers prévus pour cet appareil et cette destination, pas des mises à jour du firmware.',
  /** Button: reviews the write (it opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Vérifier l’écriture',
  /**
   * The confirm dialog's heading (with a question mark added) and its confirm button. `{target}` is where the file goes (an image or a settings target): a name a language may decline, give it the case "write" takes. Length-sensitive: it is a button.
   */
  'write.title': 'Écrire {target:acc}',
  /** The word for `{source}` in `write.confirm`: the file was encoded by the connected device. An adjective for "file". */
  'write.sourceDevice': 'sera encodé par l’appareil',
  /** The word for `{source}`: the file was already encoded. An adjective for "file". */
  'write.sourcePre': 'est déjà encodé',
  /**
   * The confirm dialog's text. `{source}` is one of the two words above ("Device-encoded"/"Pre-encoded"): if it must agree with "file", rewrite the sentence around it. `{file}` is the chosen file's name in quotes: keep it. `{addr}` hex address, `{crc}` checksum.
   */
  'write.confirm':
    'Le fichier « {file} » {source}. Le bloc complet de 64 Ko à 0x{addr} sera remplacé (CRC {crc}). Une sauvegarde du bloc actuel sera téléchargée avant l’écriture. Ne coupez pas l’alimentation.',
  /**
   * The same text for an encoded file with a trailer. `{trailer}` is CODE (firmware) or BOOT (bootloader) as the device names it: keep it. The trailer is the tag at the end of the image; "reference metadata" is fixed metadata the console puts in the trailer (it is not read from the device).
   */
  'write.confirmTrailer':
    'Le fichier « {file} » {source}. Le bloc complet de 64 Ko à 0x{addr} sera remplacé (CRC {crc}). Le marqueur de fin {trailer} utilise des métadonnées de référence. Une sauvegarde du bloc actuel sera téléchargée avant l’écriture. Ne coupez pas l’alimentation.',
  /**
   * The confirm dialog's heading and confirm button for the extra question before a boot block is written. "Unlock" = allow writing a block that is part of the boot chain. Length-sensitive.
   */
  'boot.title': 'Déverrouiller le bloc de démarrage',
  /**
   * `{addr}` is a hex address. "The active boot chain" is the blocks the device starts through; "USB recovery" the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'boot.detail':
    '0x{addr} fait partie de la chaîne de démarrage active. Une écriture défectueuse peut désactiver la récupération USB et nécessiter un J-Link.',
} as const satisfies Translation<'images', 'fr'>;
