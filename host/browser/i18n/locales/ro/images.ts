/**
 * Namespace `images`, Romanian (ro), translated from the English source: the Images tab.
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
  'read.title': 'Citire imagine · decodificată automat',
  /**
   * Button: reads the firmware image; the hex address of Firmware 1 follows the label in a `code` tag. Length-sensitive: it shares a row with the two other read buttons on a phone.
   */
  'read.firmware': 'Citire firmware',
  /**
   * Button, like `read.firmware`: `{target}` is the main bootloader or the backed-up bootloader in its sentence form ("main bootloader"), already in your language; give it the case a verb "read" takes. Length-sensitive.
   */
  'read.bootloader': 'Citire {target}',
  /**
   * The text under the read buttons. `{flash}` is the tab's own name, word for word. "Firmware scans from 0x… then falls back to 0x…": the console looks for a firmware image at the first address and, if there is none, at the second. "plaintext bootloaders" are bootloaders stored unencoded. "firmware 2" and "3" are image targets.
   */
  'read.detail':
    'Firmware-ul se caută de la 0x{addr}, apoi de la 0x{main}. Folosiți „{flash}” pentru blocurile brute, inclusiv bootloadere necodificate și firmware-urile 2 (0x{second}) și 3 (0x{third}).',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button: copies the main bootloader onto the backed-up bootloader's block. Length-sensitive. */
  'backup.button': 'Copiere bootloader',
  /** The text under the button. `{main}` and `{backup}` are hex addresses (the two blocks): keep them. "without decoding" means the copy is the raw block. */
  'backup.detail':
    'Copiază blocul complet de 64 KB de la 0x{main} la 0x{backup}, fără decodificare. Înlocuiește copia existentă.',
  /**
   * The confirm dialog's text (the question). `{source}`, `{addr}` are hex addresses and `{crc}` a checksum: keep them. A "jump stub" is the small piece of code in the backed-up bootloader's place that starts the installed app; "the original factory bootloader backup" is what would be replaced.
   */
  'backup.confirm':
    'Se copiază toți cei 64 KB de la 0x{source} la 0x{addr} (CRC {crc})? Aceasta poate înlocui copia de rezervă originală a bootloader-ului din fabrică cu un stub de salt. Copia anterioară se va descărca înainte de scriere. Nu întrerupeți alimentarea.',

  /* ---- encode ---- */
  /** Label of the choice list: what kind of image to encode. */
  'encode.label': 'Codificare imagine',
  /**
   * An option: a firmware image encoded with Key A, kept in key slot 1 (the number in brackets is the KEY slot). Translate "Firmware" and "Key" ("slot" as a key slot); keep "A" and "1". Length-sensitive: an option in a narrow list.
   */
  'encode.firmware': 'Firmware · Cheia A (compartimentul 1)',
  /** An option: a firmware update image, encoded with Key B, kept in key slot 2. Same rules as the one above. Length-sensitive. */
  'encode.update': 'Actualizare firmware · Cheia B (compartimentul 2)',
  /** An option: a bootloader image encoded with Key A (key slot 1). Same rules. Length-sensitive. */
  'encode.bootloader': 'Bootloader · Cheia A (compartimentul 1)',
  /** Not visible: the screen-reader name of the file input. A plaintext image is a readable, not yet encoded, image file. */
  'encode.file': 'Imagine necodificată',
  /** Text under the file input: the allowed file size, 1 to 65,024 bytes (the comma is the English thousands separator: use your language's). */
  'encode.detail': 'Alegeți un fișier necodificat de 1–65.024 de octeți.',
  /** Button. A verb: turns the chosen plaintext file into an encoded image and downloads it. */
  'encode.submit': 'Codificare imagine',

  /* ---- write (the form is shared with Settings) ---- */
  /** Heading of the write form. */
  'write.heading': 'Scriere imagine',
  /** Not visible: the screen-reader name of the destination choice. */
  'write.destination': 'Destinația scrierii',
  /** The first option of the destination choice (a prompt, not selectable). */
  'write.chooseDestination': 'Alegeți o destinație',
  /**
   * An option of the destination choice. `{target}` is an image target's label form ("Firmware 1", "Main bootloader"), already in your language; `{addr}` is a hex address.
   */
  'write.destinationOption': '{target} · 0x{addr}',
  /** Not visible: the screen-reader name of the input-format choice. */
  'write.formatLabel': 'Formatul de intrare al imaginii',
  /** The first option of the format choice (a prompt, not selectable). */
  'write.chooseFormat': 'Alegeți un format de intrare',
  /** An option: the file is plaintext and the console encodes it before writing (on this device, i.e. the connected device does the encoding). */
  'write.plaintext': 'Necodificată · codificare pe acest dispozitiv',
  /** An option: the file is already encoded, or is a whole 64 KiB flash block. */
  'write.encoded': 'Imagine codificată sau bloc complet de 64 KB',
  /** Not visible: the screen-reader name of the file input. */
  'write.file': 'Imaginea de scris',
  /**
   * `{main}` and `{backedUp}` are the two bootloader targets' labels, already in your language; each starts its sentence in English, so give them the nominative. "USB recovery" is the way back into the bootloader over USB.
   */
  'write.detail':
    'Scrierea {main:gen} înlocuiește blocul de pornire activ. O scriere greșită poate dezactiva recuperarea prin USB. Scrierea {backedUp:gen} înlocuiește doar această copie. Folosiți fișiere pentru acest dispozitiv și această destinație, nu actualizări de firmware.',
  /** Button: reviews the write (it opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Revizuire scriere imagine',
  /**
   * The confirm dialog's heading (with a question mark added) and its confirm button. `{target}` is where the file goes (an image or a settings target): a name a language may decline, give it the case "write" takes. Length-sensitive: it is a button.
   */
  'write.title': 'Scriere {target}',
  /** The word for `{source}` in `write.confirm`: the file was encoded by the connected device. An adjective for "file". */
  'write.sourceDevice': 'va fi codificat de dispozitiv',
  /** The word for `{source}`: the file was already encoded. An adjective for "file". */
  'write.sourcePre': 'este deja codificat',
  /**
   * The confirm dialog's text. `{source}` is one of the two words above ("Device-encoded"/"Pre-encoded"): if it must agree with "file", rewrite the sentence around it. `{file}` is the chosen file's name in quotes: keep it. `{addr}` hex address, `{crc}` checksum.
   */
  'write.confirm':
    'Fișierul „{file}” {source}. Întregul bloc de 64 KB de la 0x{addr} va fi înlocuit (CRC {crc}). Înainte de scriere se va descărca o copie de rezervă a blocului curent. Nu întrerupeți alimentarea.',
  /**
   * The same text for an encoded file with a trailer. `{trailer}` is CODE (firmware) or BOOT (bootloader) as the device names it: keep it. The trailer is the tag at the end of the image; "reference metadata" is fixed metadata the console puts in the trailer (it is not read from the device).
   */
  'write.confirmTrailer':
    'Fișierul „{file}” {source}. Întregul bloc de 64 KB de la 0x{addr} va fi înlocuit (CRC {crc}). Marcajul final {trailer} folosește metadate de referință. Înainte de scriere se va descărca o copie de rezervă a blocului curent. Nu întrerupeți alimentarea.',
  /**
   * The confirm dialog's heading and confirm button for the extra question before a boot block is written. "Unlock" = allow writing a block that is part of the boot chain. Length-sensitive.
   */
  'boot.title': 'Deblocare bloc de pornire',
  /**
   * `{addr}` is a hex address. "The active boot chain" is the blocks the device starts through; "USB recovery" the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'boot.detail':
    '0x{addr} face parte din lanțul de pornire activ. O scriere greșită poate dezactiva recuperarea prin USB și poate necesita J-Link.',
} as const satisfies Translation<'images', 'ro'>;
