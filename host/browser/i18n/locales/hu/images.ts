/**
 * Namespace `images`, Magyar (hu), translated from the English source: the Images tab.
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
  'read.title': 'Lemezkép kiolvasása · automatikus dekódolással',
  /**
   * Button: reads the firmware image; the hex address of Firmware 1 follows the label in a `code` tag. Length-sensitive: it shares a row with the two other read buttons on a phone.
   */
  'read.firmware': 'Firmware kiolvasása',
  /**
   * Button, like `read.firmware`: `{target}` is the main bootloader or the backed-up bootloader in its sentence form ("main bootloader"), already in your language; give it the case a verb "read" takes. Length-sensitive.
   */
  'read.bootloader': 'Kiolvasás: {target}',
  /**
   * The text under the read buttons. `{flash}` is the tab's own name, word for word. "Firmware scans from 0x… then falls back to 0x…": the console looks for a firmware image at the first address and, if there is none, at the second. "plaintext bootloaders" are bootloaders stored unencoded. "firmware 2" and "3" are image targets.
   */
  'read.detail':
    'A firmware keresése 0x{addr} címtől indul, ha ott nincs, 0x{main} címen folytatódik. Nyers blokkokhoz – ide tartoznak a kódolatlan bootloaderek, a 2-es firmware (0x{second}) és a 3-as firmware (0x{third}) is – használja ezt a fület: „{flash}”.',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button: copies the main bootloader onto the backed-up bootloader's block. Length-sensitive. */
  'backup.button': 'Bootloader mentése',
  /** The text under the button. `{main}` and `{backup}` are hex addresses (the two blocks): keep them. "without decoding" means the copy is the raw block. */
  'backup.detail':
    'A teljes 64 KB-os blokkot átmásolja 0x{main} címről 0x{backup} címre dekódolás nélkül. Ez felülírja a meglévő mentést.',
  /**
   * The confirm dialog's text (the question). `{source}`, `{addr}` are hex addresses and `{crc}` a checksum: keep them. A "jump stub" is the small piece of code in the backed-up bootloader's place that starts the installed app; "the original factory bootloader backup" is what would be replaced.
   */
  'backup.confirm':
    'Átmásolja mind a 64 KB-ot 0x{source} címről 0x{addr} címre (CRC {crc})? Ez az eredeti gyári bootloader-mentést egy ugrókóddal (stub) írhatja felül. A korábbi mentés az írás előtt letöltődik. Ne szakítsa meg a tápellátást.',

  /* ---- encode ---- */
  /** Label of the choice list: what kind of image to encode. */
  'encode.label': 'Lemezkép kódolása',
  /**
   * An option: a firmware image encoded with Key A, kept in key slot 1 (the number in brackets is the KEY slot). Translate "Firmware" and "Key" ("slot" as a key slot); keep "A" and "1". Length-sensitive: an option in a narrow list.
   */
  'encode.firmware': 'Firmware · A-kulcs (1. kulcstár)',
  /** An option: a firmware update image, encoded with Key B, kept in key slot 2. Same rules as the one above. Length-sensitive. */
  'encode.update': 'Firmware-frissítés · B-kulcs (2. kulcstár)',
  /** An option: a bootloader image encoded with Key A (key slot 1). Same rules. Length-sensitive. */
  'encode.bootloader': 'Bootloader · A-kulcs (1. kulcstár)',
  /** Not visible: the screen-reader name of the file input. A plaintext image is a readable, not yet encoded, image file. */
  'encode.file': 'Kódolatlan lemezkép',
  /** Text under the file input: the allowed file size, 1 to 65,024 bytes (the comma is the English thousands separator: use your language's). */
  'encode.detail': 'Válasszon 1–65 024 bájt méretű kódolatlan fájlt.',
  /** Button. A verb: turns the chosen plaintext file into an encoded image and downloads it. */
  'encode.submit': 'Lemezkép kódolása',

  /* ---- write (the form is shared with Settings) ---- */
  /** Heading of the write form. */
  'write.heading': 'Lemezkép írása',
  /** Not visible: the screen-reader name of the destination choice. */
  'write.destination': 'Írás célja',
  /** The first option of the destination choice (a prompt, not selectable). */
  'write.chooseDestination': 'Válasszon célt',
  /**
   * An option of the destination choice. `{target}` is an image target's label form ("Firmware 1", "Main bootloader"), already in your language; `{addr}` is a hex address.
   */
  'write.destinationOption': '{target} · 0x{addr}',
  /** Not visible: the screen-reader name of the input-format choice. */
  'write.formatLabel': 'Lemezkép bemeneti formátuma',
  /** The first option of the format choice (a prompt, not selectable). */
  'write.chooseFormat': 'Válasszon bemeneti formátumot',
  /** An option: the file is plaintext and the console encodes it before writing (on this device, i.e. the connected device does the encoding). */
  'write.plaintext': 'Kódolatlan · kódolás ezen az eszközön',
  /** An option: the file is already encoded, or is a whole 64 KiB flash block. */
  'write.encoded': 'Kódolt lemezkép vagy teljes 64 KB-os blokk',
  /** Not visible: the screen-reader name of the file input. */
  'write.file': 'Írandó lemezkép',
  /**
   * `{main}` and `{backedUp}` are the two bootloader targets' labels, already in your language; each starts its sentence in English, so give them the nominative. "USB recovery" is the way back into the bootloader over USB.
   */
  'write.detail':
    'Az írás {main:ill} lecseréli az aktív indítóblokkot. A hibás írás letilthatja az USB-helyreállítást. Az írás {backedUp:ill} csak a mentést cseréli le. Az eszközhöz és a célhoz való fájlokat használja, ne firmware-frissítést.',
  /** Button: reviews the write (it opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': 'Lemezkép írásának áttekintése',
  /**
   * The confirm dialog's heading (with a question mark added) and its confirm button. `{target}` is where the file goes (an image or a settings target): a name a language may decline, give it the case "write" takes. Length-sensitive: it is a button.
   */
  'write.title': 'Írás {target:ill}',
  /** The word for `{source}` in `write.confirm`: the file was encoded by the connected device. An adjective for "file". */
  'write.sourceDevice': 'Az eszközön kódolt',
  /** The word for `{source}`: the file was already encoded. An adjective for "file". */
  'write.sourcePre': 'Előre kódolt',
  /**
   * The confirm dialog's text. `{source}` is one of the two words above ("Device-encoded"/"Pre-encoded"): if it must agree with "file", rewrite the sentence around it. `{file}` is the chosen file's name in quotes: keep it. `{addr}` hex address, `{crc}` checksum.
   */
  'write.confirm':
    '{source} fájl: „{file}”. A teljes 64 KB-os blokk felülíródik a 0x{addr} címen (CRC {crc}). Az aktuális blokk mentése az írás előtt letöltődik. Ne szakítsa meg a tápellátást.',
  /**
   * The same text for an encoded file with a trailer. `{trailer}` is CODE (firmware) or BOOT (bootloader) as the device names it: keep it. The trailer is the tag at the end of the image; "reference metadata" is fixed metadata the console puts in the trailer (it is not read from the device).
   */
  'write.confirmTrailer':
    '{source} fájl: „{file}”. A teljes 64 KB-os blokk felülíródik a 0x{addr} címen (CRC {crc}). A záró jelölő ({trailer}) referencia-metaadatokat használ. Az aktuális blokk mentése az írás előtt letöltődik. Ne szakítsa meg a tápellátást.',
  /**
   * The confirm dialog's heading and confirm button for the extra question before a boot block is written. "Unlock" = allow writing a block that is part of the boot chain. Length-sensitive.
   */
  'boot.title': 'Indítóblokk feloldása',
  /**
   * `{addr}` is a hex address. "The active boot chain" is the blocks the device starts through; "USB recovery" the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'boot.detail':
    '0x{addr} az aktív indítási lánc része. A hibás írás letilthatja az USB-helyreállítást, és J-Link használatát teheti szükségessé.',
} as const satisfies Translation<'images', 'hu'>;
