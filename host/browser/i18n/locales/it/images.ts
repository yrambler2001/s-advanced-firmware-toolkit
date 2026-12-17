/**
 * Namespace `images`, Italiano (it), translated from the English source: the Images tab.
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
  'read.title': 'Lettura immagine · decodifica automatica',
  /**
   * Button: reads the firmware image; the hex address of Firmware 1 follows the label in a `code` tag. Length-sensitive: it shares a row with the two other read buttons on a phone.
   */
  'read.firmware': 'Leggi firmware',
  /**
   * Button, like `read.firmware`: `{target}` is the main bootloader or the backed-up bootloader in its sentence form ("main bootloader"), already in your language; give it the case a verb "read" takes. Length-sensitive.
   */
  'read.bootloader': 'Leggi {target:acc}',
  /**
   * The text under the read buttons. `{flash}` is the tab's own name, word for word. "Firmware scans from 0x… then falls back to 0x…": the console looks for a firmware image at the first address and, if there is none, at the second. "plaintext bootloaders" are bootloaders stored unencoded. "firmware 2" and "3" are image targets.
   */
  'read.detail':
    'Il firmware viene cercato da 0x{addr}, poi da 0x{main}. Usa «{flash}» per i blocchi grezzi, compresi i bootloader in chiaro e i firmware 2 (0x{second}) e 3 (0x{third}).',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button: copies the main bootloader onto the backed-up bootloader's block. Length-sensitive. */
  'backup.button': 'Copia bootloader',
  /** The text under the button. `{main}` and `{backup}` are hex addresses (the two blocks): keep them. "without decoding" means the copy is the raw block. */
  'backup.detail':
    'Copia l’intero blocco da 64 KB da 0x{main} a 0x{backup} senza decodifica. Sostituisce il backup esistente.',
  /**
   * The confirm dialog's text (the question). `{source}`, `{addr}` are hex addresses and `{crc}` a checksum: keep them. A "jump stub" is the small piece of code in the backed-up bootloader's place that starts the installed app; "the original factory bootloader backup" is what would be replaced.
   */
  'backup.confirm':
    'Copiare tutti i 64 KB da 0x{source} a 0x{addr} (CRC {crc})? Questo può sostituire il backup originale del bootloader di fabbrica con uno stub di salto. Il backup precedente verrà scaricato prima della scrittura. Non scollegare l’alimentazione.',

  /* ---- encode ---- */
  /** Label of the choice list: what kind of image to encode. */
  'encode.label': 'Codifica immagine',
  /**
   * An option: a firmware image encoded with Key A, kept in key slot 1 (the number in brackets is the KEY slot). Translate "Firmware" and "Key" ("slot" as a key slot); keep "A" and "1". Length-sensitive: an option in a narrow list.
   */
  'encode.firmware': 'Firmware · chiave A (alloggiamento 1)',
  /** An option: a firmware update image, encoded with Key B, kept in key slot 2. Same rules as the one above. Length-sensitive. */
  'encode.update': 'Aggiornamento firmware · chiave B (alloggiamento 2)',
  /** An option: a bootloader image encoded with Key A (key slot 1). Same rules. Length-sensitive. */
  'encode.bootloader': 'Bootloader · chiave A (alloggiamento 1)',
  /** Not visible: the screen-reader name of the file input. A plaintext image is a readable, not yet encoded, image file. */
  'encode.file': 'Immagine in chiaro',
  /** Text under the file input: the allowed file size, 1 to 65,024 bytes (the comma is the English thousands separator: use your language's). */
  'encode.detail': 'Scegli un file in chiaro da 1 a 65.024 byte.',
  /** Button. A verb: turns the chosen plaintext file into an encoded image and downloads it. */
  'encode.submit': 'Codifica immagine',

  /* ---- write (the form is shared with Settings) ---- */
  /** Heading of the write form. */
  'write.heading': 'Scrittura immagine',
  /** Not visible: the screen-reader name of the destination choice. */
  'write.destination': 'Destinazione di scrittura',
  /** The first option of the destination choice (a prompt, not selectable). */
  'write.chooseDestination': 'Scegli una destinazione',
  /**
   * An option of the destination choice. `{target}` is an image target's label form ("Firmware 1", "Main bootloader"), already in your language; `{addr}` is a hex address.
   */
  'write.destinationOption': '{target} · 0x{addr}',
  /** Not visible: the screen-reader name of the input-format choice. */
  'write.formatLabel': 'Formato dell’immagine in ingresso',
  /** The first option of the format choice (a prompt, not selectable). */
  'write.chooseFormat': 'Scegli un formato di ingresso',
  /** An option: the file is plaintext and the console encodes it before writing (on this device, i.e. the connected device does the encoding). */
  'write.plaintext': 'In chiaro · codifica su questo dispositivo',
  /** An option: the file is already encoded, or is a whole 64 KiB flash block. */
  'write.encoded': 'Immagine codificata o blocco completo da 64 KB',
  /** Not visible: the screen-reader name of the file input. */
  'write.file': 'Immagine da scrivere',
  /**
   * `{main}` and `{backedUp}` are the two bootloader targets' labels, already in your language; each starts its sentence in English, so give them the nominative. "USB recovery" is the way back into the bootloader over USB.
   */
  'write.detail':
    'Scrivere {main:acc} sostituisce il blocco di avvio attivo. Una scrittura errata può disattivare il recupero USB. Scrivere {backedUp:acc} sostituisce solo il backup. Usa file adatti a questo dispositivo e a questa destinazione, non aggiornamenti del firmware.',
  /** Button: reviews the write (it opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Rivedi scrittura immagine',
  /**
   * The confirm dialog's heading (with a question mark added) and its confirm button. `{target}` is where the file goes (an image or a settings target): a name a language may decline, give it the case "write" takes. Length-sensitive: it is a button.
   */
  'write.title': 'Scrivi {target:acc}',
  /** The word for `{source}` in `write.confirm`: the file was encoded by the connected device. An adjective for "file". */
  'write.sourceDevice': 'verrà codificato dal dispositivo',
  /** The word for `{source}`: the file was already encoded. An adjective for "file". */
  'write.sourcePre': 'è già codificato',
  /**
   * The confirm dialog's text. `{source}` is one of the two words above ("Device-encoded"/"Pre-encoded"): if it must agree with "file", rewrite the sentence around it. `{file}` is the chosen file's name in quotes: keep it. `{addr}` hex address, `{crc}` checksum.
   */
  'write.confirm':
    'Il file «{file}» {source}. Verrà sostituito l’intero blocco da 64 KB a 0x{addr} (CRC {crc}). Prima della scrittura verrà scaricato un backup del blocco attuale. Non scollegare l’alimentazione.',
  /**
   * The same text for an encoded file with a trailer. `{trailer}` is CODE (firmware) or BOOT (bootloader) as the device names it: keep it. The trailer is the tag at the end of the image; "reference metadata" is fixed metadata the console puts in the trailer (it is not read from the device).
   */
  'write.confirmTrailer':
    'Il file «{file}» {source}. Verrà sostituito l’intero blocco da 64 KB a 0x{addr} (CRC {crc}). Il marcatore finale {trailer} usa metadati di riferimento. Prima della scrittura verrà scaricato un backup del blocco attuale. Non scollegare l’alimentazione.',
  /**
   * The confirm dialog's heading and confirm button for the extra question before a boot block is written. "Unlock" = allow writing a block that is part of the boot chain. Length-sensitive.
   */
  'boot.title': 'Sblocca blocco di avvio',
  /**
   * `{addr}` is a hex address. "The active boot chain" is the blocks the device starts through; "USB recovery" the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'boot.detail':
    '0x{addr} fa parte della catena di avvio attiva. Una scrittura errata può disattivare il recupero USB e richiedere J-Link.',
} as const satisfies Translation<'images', 'it'>;
