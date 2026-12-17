/**
 * Namespace `images`, Czech (cs), translated from the English source: the Images tab.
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
  'read.title': 'Čtení obrazu · automaticky dekódováno',
  /**
   * Button: reads the firmware image; the hex address of Firmware 1 follows the label in a `code` tag. Length-sensitive: it shares a row with the two other read buttons on a phone.
   */
  'read.firmware': 'Přečíst firmware',
  /**
   * Button, like `read.firmware`: `{target}` is the main bootloader or the backed-up bootloader in its sentence form ("main bootloader"), already in your language; give it the case a verb "read" takes. Length-sensitive.
   */
  'read.bootloader': 'Přečíst {target:acc}',
  /**
   * The text under the read buttons. `{flash}` is the tab's own name, word for word. "Firmware scans from 0x… then falls back to 0x…": the console looks for a firmware image at the first address and, if there is none, at the second. "plaintext bootloaders" are bootloaders stored unencoded. "firmware 2" and "3" are image targets.
   */
  'read.detail':
    'Firmware se hledá od 0x{addr} a pokud tam není, od 0x{main}. Pro nezpracované bloky, včetně bootloaderů v otevřené podobě a firmwarů 2 (0x{second}) a 3 (0x{third}), použijte „{flash}“.',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button: copies the main bootloader onto the backed-up bootloader's block. Length-sensitive. */
  'backup.button': 'Zálohovat bootloader',
  /** The text under the button. `{main}` and `{backup}` are hex addresses (the two blocks): keep them. "without decoding" means the copy is the raw block. */
  'backup.detail':
    'Zkopíruje celý blok 64 KB z 0x{main} na 0x{backup} bez dekódování. Nahradí stávající zálohu.',
  /**
   * The confirm dialog's text (the question). `{source}`, `{addr}` are hex addresses and `{crc}` a checksum: keep them. A "jump stub" is the small piece of code in the backed-up bootloader's place that starts the installed app; "the original factory bootloader backup" is what would be replaced.
   */
  'backup.confirm':
    'Zkopírovat celých 64 KB z 0x{source} na 0x{addr} (CRC {crc})? Tím se může původní tovární záloha bootloaderu nahradit skokovým stubem. Předchozí záloha se před zápisem stáhne. Neodpojujte napájení.',

  /* ---- encode ---- */
  /** Label of the choice list: what kind of image to encode. */
  'encode.label': 'Zakódovat obraz',
  /**
   * An option: a firmware image encoded with Key A, kept in key slot 1 (the number in brackets is the KEY slot). Translate "Firmware" and "Key" ("slot" as a key slot); keep "A" and "1". Length-sensitive: an option in a narrow list.
   */
  'encode.firmware': 'Firmware · Klíč A (úložiště 1)',
  /** An option: a firmware update image, encoded with Key B, kept in key slot 2. Same rules as the one above. Length-sensitive. */
  'encode.update': 'Aktualizace firmwaru · Klíč B (úložiště 2)',
  /** An option: a bootloader image encoded with Key A (key slot 1). Same rules. Length-sensitive. */
  'encode.bootloader': 'Bootloader · Klíč A (úložiště 1)',
  /** Not visible: the screen-reader name of the file input. A plaintext image is a readable, not yet encoded, image file. */
  'encode.file': 'Obraz v otevřené podobě',
  /** Text under the file input: the allowed file size, 1 to 65,024 bytes (the comma is the English thousands separator: use your language's). */
  'encode.detail': 'Vyberte soubor v otevřené podobě o velikosti 1–65 024 bajtů.',
  /** Button. A verb: turns the chosen plaintext file into an encoded image and downloads it. */
  'encode.submit': 'Zakódovat obraz',

  /* ---- write (the form is shared with Settings) ---- */
  /** Heading of the write form. */
  'write.heading': 'Zapsat obraz',
  /** Not visible: the screen-reader name of the destination choice. */
  'write.destination': 'Cíl zápisu',
  /** The first option of the destination choice (a prompt, not selectable). */
  'write.chooseDestination': 'Vyberte cíl',
  /**
   * An option of the destination choice. `{target}` is an image target's label form ("Firmware 1", "Main bootloader"), already in your language; `{addr}` is a hex address.
   */
  'write.destinationOption': '{target} · 0x{addr}',
  /** Not visible: the screen-reader name of the input-format choice. */
  'write.formatLabel': 'Vstupní formát obrazu',
  /** The first option of the format choice (a prompt, not selectable). */
  'write.chooseFormat': 'Vyberte vstupní formát',
  /** An option: the file is plaintext and the console encodes it before writing (on this device, i.e. the connected device does the encoding). */
  'write.plaintext': 'V otevřené podobě · zakódovat v tomto zařízení',
  /** An option: the file is already encoded, or is a whole 64 KiB flash block. */
  'write.encoded': 'Zakódovaný obraz nebo celý blok 64 KB',
  /** Not visible: the screen-reader name of the file input. */
  'write.file': 'Obraz k zápisu',
  /**
   * `{main}` and `{backedUp}` are the two bootloader targets' labels, already in your language; each starts its sentence in English, so give them the nominative. "USB recovery" is the way back into the bootloader over USB.
   */
  'write.detail':
    'Zápis do {main:gen} nahradí aktivní spouštěcí blok. Chybný zápis může znemožnit záchranu přes USB. Zápis do {backedUp:gen} nahradí jen zálohu. Používejte soubory určené pro toto zařízení a tento cíl, ne aktualizace firmwaru.',
  /** Button: reviews the write (it opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Zkontrolovat zápis obrazu',
  /**
   * The confirm dialog's heading (with a question mark added) and its confirm button. `{target}` is where the file goes (an image or a settings target): a name a language may decline, give it the case "write" takes. Length-sensitive: it is a button.
   */
  'write.title': 'Zapsat {target:acc}',
  /** The word for `{source}` in `write.confirm`: the file was encoded by the connected device. An adjective for "file". */
  'write.sourceDevice': 'bude zakódován zařízením',
  /** The word for `{source}`: the file was already encoded. An adjective for "file". */
  'write.sourcePre': 'je už zakódovaný',
  /**
   * The confirm dialog's text. `{source}` is one of the two words above ("Device-encoded"/"Pre-encoded"): if it must agree with "file", rewrite the sentence around it. `{file}` is the chosen file's name in quotes: keep it. `{addr}` hex address, `{crc}` checksum.
   */
  'write.confirm':
    'Soubor „{file}“ {source}. Celý blok 64 KB na 0x{addr} bude nahrazen (CRC {crc}). Před zápisem se stáhne záloha aktuálního bloku. Neodpojujte napájení.',
  /**
   * The same text for an encoded file with a trailer. `{trailer}` is CODE (firmware) or BOOT (bootloader) as the device names it: keep it. The trailer is the tag at the end of the image; "reference metadata" is fixed metadata the console puts in the trailer (it is not read from the device).
   */
  'write.confirmTrailer':
    'Soubor „{file}“ {source}. Celý blok 64 KB na 0x{addr} bude nahrazen (CRC {crc}). Koncová značka {trailer} používá referenční metadata. Před zápisem se stáhne záloha aktuálního bloku. Neodpojujte napájení.',
  /**
   * The confirm dialog's heading and confirm button for the extra question before a boot block is written. "Unlock" = allow writing a block that is part of the boot chain. Length-sensitive.
   */
  'boot.title': 'Odemknout spouštěcí blok',
  /**
   * `{addr}` is a hex address. "The active boot chain" is the blocks the device starts through; "USB recovery" the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'boot.detail':
    '0x{addr} je součástí aktivního spouštěcího řetězce. Chybný zápis může znemožnit záchranu přes USB a vyžadovat J-Link.',
} as const satisfies Translation<'images', 'cs'>;
