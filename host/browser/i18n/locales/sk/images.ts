/**
 * Namespace `images`, Slovak (sk), translated from the English source: the Images tab.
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
  'read.title': 'Čítanie obrazu · automaticky dekódované',
  /**
   * Button: reads the firmware image; the hex address of Firmware 1 follows the label in a `code` tag. Length-sensitive: it shares a row with the two other read buttons on a phone.
   */
  'read.firmware': 'Prečítať firmvér',
  /**
   * Button, like `read.firmware`: `{target}` is the main bootloader or the backed-up bootloader in its sentence form ("main bootloader"), already in your language; give it the case a verb "read" takes. Length-sensitive.
   */
  'read.bootloader': 'Prečítať {target:acc}',
  /**
   * The text under the read buttons. `{flash}` is the tab's own name, word for word. "Firmware scans from 0x… then falls back to 0x…": the console looks for a firmware image at the first address and, if there is none, at the second. "plaintext bootloaders" are bootloaders stored unencoded. "firmware 2" and "3" are image targets.
   */
  'read.detail':
    'Firmvér sa hľadá od 0x{addr} a ak tam nie je, od 0x{main}. Pre nespracované bloky, vrátane bootloaderov v otvorenej podobe a firmvérov 2 (0x{second}) a 3 (0x{third}), použite „{flash}“.',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button: copies the main bootloader onto the backed-up bootloader's block. Length-sensitive. */
  'backup.button': 'Zálohovať bootloader',
  /** The text under the button. `{main}` and `{backup}` are hex addresses (the two blocks): keep them. "without decoding" means the copy is the raw block. */
  'backup.detail':
    'Skopíruje celý blok 64 KB z 0x{main} na 0x{backup} bez dekódovania. Nahradí existujúcu zálohu.',
  /**
   * The confirm dialog's text (the question). `{source}`, `{addr}` are hex addresses and `{crc}` a checksum: keep them. A "jump stub" is the small piece of code in the backed-up bootloader's place that starts the installed app; "the original factory bootloader backup" is what would be replaced.
   */
  'backup.confirm':
    'Skopírovať celých 64 KB z 0x{source} na 0x{addr} (CRC {crc})? Tým sa môže pôvodná továrenská záloha bootloadera nahradiť skokovým stubom. Predchádzajúca záloha sa pred zápisom stiahne. Neodpájajte napájanie.',

  /* ---- encode ---- */
  /** Label of the choice list: what kind of image to encode. */
  'encode.label': 'Zakódovať obraz',
  /**
   * An option: a firmware image encoded with Key A, kept in key slot 1 (the number in brackets is the KEY slot). Translate "Firmware" and "Key" ("slot" as a key slot); keep "A" and "1". Length-sensitive: an option in a narrow list.
   */
  'encode.firmware': 'Firmvér · Kľúč A (úložisko 1)',
  /** An option: a firmware update image, encoded with Key B, kept in key slot 2. Same rules as the one above. Length-sensitive. */
  'encode.update': 'Aktualizácia firmvéru · Kľúč B (úložisko 2)',
  /** An option: a bootloader image encoded with Key A (key slot 1). Same rules. Length-sensitive. */
  'encode.bootloader': 'Bootloader · Kľúč A (úložisko 1)',
  /** Not visible: the screen-reader name of the file input. A plaintext image is a readable, not yet encoded, image file. */
  'encode.file': 'Obraz v otvorenej podobe',
  /** Text under the file input: the allowed file size, 1 to 65,024 bytes (the comma is the English thousands separator: use your language's). */
  'encode.detail': 'Vyberte súbor v otvorenej podobe s veľkosťou 1–65 024 bajtov.',
  /** Button. A verb: turns the chosen plaintext file into an encoded image and downloads it. */
  'encode.submit': 'Zakódovať obraz',

  /* ---- write (the form is shared with Settings) ---- */
  /** Heading of the write form. */
  'write.heading': 'Zapísať obraz',
  /** Not visible: the screen-reader name of the destination choice. */
  'write.destination': 'Cieľ zápisu',
  /** The first option of the destination choice (a prompt, not selectable). */
  'write.chooseDestination': 'Vyberte cieľ',
  /**
   * An option of the destination choice. `{target}` is an image target's label form ("Firmware 1", "Main bootloader"), already in your language; `{addr}` is a hex address.
   */
  'write.destinationOption': '{target} · 0x{addr}',
  /** Not visible: the screen-reader name of the input-format choice. */
  'write.formatLabel': 'Vstupný formát obrazu',
  /** The first option of the format choice (a prompt, not selectable). */
  'write.chooseFormat': 'Vyberte vstupný formát',
  /** An option: the file is plaintext and the console encodes it before writing (on this device, i.e. the connected device does the encoding). */
  'write.plaintext': 'V otvorenej podobe · zakódovať v tomto zariadení',
  /** An option: the file is already encoded, or is a whole 64 KiB flash block. */
  'write.encoded': 'Zakódovaný obraz alebo celý blok 64 KB',
  /** Not visible: the screen-reader name of the file input. */
  'write.file': 'Obraz na zápis',
  /**
   * `{main}` and `{backedUp}` are the two bootloader targets' labels, already in your language; each starts its sentence in English, so give them the nominative. "USB recovery" is the way back into the bootloader over USB.
   */
  'write.detail':
    'Zápis do {main:gen} nahradí aktívny štartovací blok. Chybný zápis môže znemožniť záchranu cez USB. Zápis do {backedUp:gen} nahradí iba zálohu. Používajte súbory určené pre toto zariadenie a tento cieľ, nie aktualizácie firmvéru.',
  /** Button: reviews the write (it opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Skontrolovať zápis obrazu',
  /**
   * The confirm dialog's heading (with a question mark added) and its confirm button. `{target}` is where the file goes (an image or a settings target): a name a language may decline, give it the case "write" takes. Length-sensitive: it is a button.
   */
  'write.title': 'Zapísať {target:acc}',
  /** The word for `{source}` in `write.confirm`: the file was encoded by the connected device. An adjective for "file". */
  'write.sourceDevice': 'bude zakódovaný zariadením',
  /** The word for `{source}`: the file was already encoded. An adjective for "file". */
  'write.sourcePre': 'je už zakódovaný',
  /**
   * The confirm dialog's text. `{source}` is one of the two words above ("Device-encoded"/"Pre-encoded"): if it must agree with "file", rewrite the sentence around it. `{file}` is the chosen file's name in quotes: keep it. `{addr}` hex address, `{crc}` checksum.
   */
  'write.confirm':
    'Súbor „{file}“ {source}. Celý blok 64 KB na 0x{addr} sa nahradí (CRC {crc}). Pred zápisom sa stiahne záloha aktuálneho bloku. Neodpájajte napájanie.',
  /**
   * The same text for an encoded file with a trailer. `{trailer}` is CODE (firmware) or BOOT (bootloader) as the device names it: keep it. The trailer is the tag at the end of the image; "reference metadata" is fixed metadata the console puts in the trailer (it is not read from the device).
   */
  'write.confirmTrailer':
    'Súbor „{file}“ {source}. Celý blok 64 KB na 0x{addr} sa nahradí (CRC {crc}). Koncová značka {trailer} používa referenčné metadáta. Pred zápisom sa stiahne záloha aktuálneho bloku. Neodpájajte napájanie.',
  /**
   * The confirm dialog's heading and confirm button for the extra question before a boot block is written. "Unlock" = allow writing a block that is part of the boot chain. Length-sensitive.
   */
  'boot.title': 'Odomknúť štartovací blok',
  /**
   * `{addr}` is a hex address. "The active boot chain" is the blocks the device starts through; "USB recovery" the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'boot.detail':
    '0x{addr} je súčasťou aktívneho štartovacieho reťazca. Chybný zápis môže znemožniť záchranu cez USB a vyžadovať J-Link.',
} as const satisfies Translation<'images', 'sk'>;
