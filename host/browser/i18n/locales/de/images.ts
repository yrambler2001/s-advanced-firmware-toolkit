/**
 * Namespace `images`, Deutsch (de), translated from the English source: the Images tab.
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
  'read.title': 'Image lesen · automatisch dekodiert',
  /**
   * Button: reads the firmware image; the hex address of Firmware 1 follows the label in a `code` tag. Length-sensitive: it shares a row with the two other read buttons on a phone.
   */
  'read.firmware': 'Firmware lesen',
  /**
   * Button, like `read.firmware`: `{target}` is the main bootloader or the backed-up bootloader in its sentence form ("main bootloader"), already in your language; give it the case a verb "read" takes. Length-sensitive.
   */
  'read.bootloader': '{target} lesen',
  /**
   * The text under the read buttons. `{flash}` is the tab's own name, word for word. "Firmware scans from 0x… then falls back to 0x…": the console looks for a firmware image at the first address and, if there is none, at the second. "plaintext bootloaders" are bootloaders stored unencoded. "firmware 2" and "3" are image targets.
   */
  'read.detail':
    'Firmware wird ab 0x{addr} gesucht, danach ab 0x{main}. Rohe Blöcke, darunter Klartext-Bootloader sowie Firmware 2 (0x{second}) und 3 (0x{third}), finden Sie im Tab „{flash}“.',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button: copies the main bootloader onto the backed-up bootloader's block. Length-sensitive. */
  'backup.button': 'Bootloader sichern',
  /** The text under the button. `{main}` and `{backup}` are hex addresses (the two blocks): keep them. "without decoding" means the copy is the raw block. */
  'backup.detail':
    'Kopiert den vollständigen 64-KB-Block von 0x{main} nach 0x{backup} ohne Dekodierung. Dabei wird die vorhandene Sicherung ersetzt.',
  /**
   * The confirm dialog's text (the question). `{source}`, `{addr}` are hex addresses and `{crc}` a checksum: keep them. A "jump stub" is the small piece of code in the backed-up bootloader's place that starts the installed app; "the original factory bootloader backup" is what would be replaced.
   */
  'backup.confirm':
    'Alle 64 KB von 0x{source} nach 0x{addr} kopieren (CRC {crc})? Dabei wird möglicherweise die ursprüngliche Werks-Sicherung des Bootloaders durch einen Jump-Stub ersetzt. Die bisherige Sicherung wird vor dem Schreiben heruntergeladen. Lassen Sie die Stromversorgung angeschlossen.',

  /* ---- encode ---- */
  /** Label of the choice list: what kind of image to encode. */
  'encode.label': 'Image kodieren',
  /**
   * An option: a firmware image encoded with Key A, kept in key slot 1 (the number in brackets is the KEY slot). Translate "Firmware" and "Key" ("slot" as a key slot); keep "A" and "1". Length-sensitive: an option in a narrow list.
   */
  'encode.firmware': 'Firmware · Schlüssel A (Schlüsselplatz 1)',
  /** An option: a firmware update image, encoded with Key B, kept in key slot 2. Same rules as the one above. Length-sensitive. */
  'encode.update': 'Firmware-Update · Schlüssel B (Schlüsselplatz 2)',
  /** An option: a bootloader image encoded with Key A (key slot 1). Same rules. Length-sensitive. */
  'encode.bootloader': 'Bootloader · Schlüssel A (Schlüsselplatz 1)',
  /** Not visible: the screen-reader name of the file input. A plaintext image is a readable, not yet encoded, image file. */
  'encode.file': 'Klartext-Image',
  /** Text under the file input: the allowed file size, 1 to 65,024 bytes (the comma is the English thousands separator: use your language's). */
  'encode.detail': 'Wählen Sie eine Klartextdatei mit 1–65.024 Bytes.',
  /** Button. A verb: turns the chosen plaintext file into an encoded image and downloads it. */
  'encode.submit': 'Image kodieren',

  /* ---- write (the form is shared with Settings) ---- */
  /** Heading of the write form. */
  'write.heading': 'Image schreiben',
  /** Not visible: the screen-reader name of the destination choice. */
  'write.destination': 'Schreibziel',
  /** The first option of the destination choice (a prompt, not selectable). */
  'write.chooseDestination': 'Ziel wählen',
  /**
   * An option of the destination choice. `{target}` is an image target's label form ("Firmware 1", "Main bootloader"), already in your language; `{addr}` is a hex address.
   */
  'write.destinationOption': '{target} · 0x{addr}',
  /** Not visible: the screen-reader name of the input-format choice. */
  'write.formatLabel': 'Image-Eingabeformat',
  /** The first option of the format choice (a prompt, not selectable). */
  'write.chooseFormat': 'Eingabeformat wählen',
  /** An option: the file is plaintext and the console encodes it before writing (on this device, i.e. the connected device does the encoding). */
  'write.plaintext': 'Klartext · auf diesem Gerät kodieren',
  /** An option: the file is already encoded, or is a whole 64 KiB flash block. */
  'write.encoded': 'Kodiertes Image oder vollständiger 64-KB-Block',
  /** Not visible: the screen-reader name of the file input. */
  'write.file': 'Zu schreibendes Image',
  /**
   * `{main}` and `{backedUp}` are the two bootloader targets' labels, already in your language; each starts its sentence in English, so give them the nominative. "USB recovery" is the way back into the bootloader over USB.
   */
  'write.detail':
    'Das Schreiben auf {main:acc} ersetzt den aktiven Boot-Block. Ein fehlerhaftes Schreiben kann die USB-Recovery deaktivieren. Das Schreiben auf {backedUp:acc} ersetzt nur die Sicherung. Verwenden Sie Dateien für dieses Gerät und dieses Ziel, keine Firmware-Updates.',
  /** Button: reviews the write (it opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Image-Schreiben prüfen',
  /**
   * The confirm dialog's heading (with a question mark added) and its confirm button. `{target}` is where the file goes (an image or a settings target): a name a language may decline, give it the case "write" takes. Length-sensitive: it is a button.
   */
  'write.title': '{target} schreiben',
  /** The word for `{source}` in `write.confirm`: the file was encoded by the connected device. An adjective for "file". */
  'write.sourceDevice': 'Vom Gerät kodierte',
  /** The word for `{source}`: the file was already encoded. An adjective for "file". */
  'write.sourcePre': 'Vorkodierte',
  /**
   * The confirm dialog's text. `{source}` is one of the two words above ("Device-encoded"/"Pre-encoded"): if it must agree with "file", rewrite the sentence around it. `{file}` is the chosen file's name in quotes: keep it. `{addr}` hex address, `{crc}` checksum.
   */
  'write.confirm':
    '{source} Datei: „{file}“. Der gesamte 64-KB-Block bei 0x{addr} wird ersetzt (CRC {crc}). Vor dem Schreiben wird eine Sicherung des aktuellen Blocks heruntergeladen. Lassen Sie die Stromversorgung angeschlossen.',
  /**
   * The same text for an encoded file with a trailer. `{trailer}` is CODE (firmware) or BOOT (bootloader) as the device names it: keep it. The trailer is the tag at the end of the image; "reference metadata" is fixed metadata the console puts in the trailer (it is not read from the device).
   */
  'write.confirmTrailer':
    '{source} Datei: „{file}“. Der gesamte 64-KB-Block bei 0x{addr} wird ersetzt (CRC {crc}). Der {trailer}-Trailer verwendet Referenzmetadaten. Vor dem Schreiben wird eine Sicherung des aktuellen Blocks heruntergeladen. Lassen Sie die Stromversorgung angeschlossen.',
  /**
   * The confirm dialog's heading and confirm button for the extra question before a boot block is written. "Unlock" = allow writing a block that is part of the boot chain. Length-sensitive.
   */
  'boot.title': 'Boot-Block entsperren',
  /**
   * `{addr}` is a hex address. "The active boot chain" is the blocks the device starts through; "USB recovery" the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'boot.detail':
    '0x{addr} gehört zur aktiven Boot-Kette. Ein fehlerhaftes Schreiben kann die USB-Recovery deaktivieren und J-Link erforderlich machen.',
} as const satisfies Translation<'images', 'de'>;
