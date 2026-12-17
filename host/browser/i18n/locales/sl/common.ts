/**
 * Namespace `common`, Slovenščina (sl), translated from the English source: words several areas use.
 *
 * Owner: phase 1 (the i18n core). Agents run one at a time, so any agent may
 * add a word that several areas need. Never rename, reword or remove a key:
 * other areas use it. (i18n/key-usage.test.ts fails on a key nothing names.)
 *
 * For translators (the whole page; every other namespace file points here):
 * - THE TRAP: "slot 1" and "slot 2" are KEY slots, not firmware slots. The device has two hardware
 *   AES keys, kept in key slot 1 (Key A) and key slot 2 (Key B); "Firmware · Key A (slot 1)" means
 *   "encode this image with Key A, the key in slot 1". Translate "slot" there as the place a key is
 *   kept (a key slot, a key store), never as a firmware bank, and keep "Key A", "Key B" and the digits.
 *   Where you know the sibling Seek page: do NOT use its word for a firmware slot or bank here.
 * - Image targets are the places the console reads and writes: Firmware 1, Firmware 2, Firmware 3
 *   (three firmware images in flash), Main bootloader, Backed-up bootloader (a copy of the bootloader)
 *   and Settings variant 1 and 2 (the device's settings block comes in two layouts). Their names are
 *   `target.*` below, and they are the names a language may decline ("Write {target}", "from {target}"):
 *   give each its case forms (README, "Cases").
 * - A flash block is 64 KiB of the device's 4 MiB flash memory. The boot chain is the bootloader blocks the
 *   device starts through; writing one wrongly can stop USB recovery and need a J-Link probe (a hardware
 *   programmer). A jump stub is the small piece of code that starts the installed app.
 * - To encode is to turn a plaintext image (a readable file) into the encoded form the device boots, with
 *   a hardware key; to decode is the reverse. A trailer is the small tag at the end of an encoded image
 *   (CODE for firmware, BOOT for a bootloader). Stock firmware is the original; patched firmware has one of
 *   the page's patches applied.
 * - "Read" and "dump" both mean copying from the device into a file; "write" means programming flash.
 * - The words in README.md, "Glossary", are the agreed translations for the other languages to follow.
 * - A 360 px wide phone shows six tab names and many buttons in one row: keep labels as short as the
 *   English, and say so when a key note below calls a label length-sensitive.
 */

import type { Translation } from '../../types';

export default {
  /** Button of the confirm dialog (beside the action's own button). Length-sensitive: it shares one row with the action's name. */
  cancel: 'Prekliči',
  /**
   * Button (Settings and Patch tabs): asks the device which settings variant or which firmware it holds. Also named inside sentences, word for word. Length-sensitive.
   */
  identify: 'Prepoznaj',
  /**
   * Button (Bootloader tab) and the confirm dialog's heading and confirm button: starts the installed app from the bootloader. Also named inside sentences, word for word. Length-sensitive.
   */
  startApp: 'Zaženi aplikacijo',

  /* Counts. */
  /**
   * Not shown on the page today (the Flash restore question has its own plural entry). Translate it as the plural of "block", a 64 KiB flash block ("1 block", "2 blocks"); the plural tests use it.
   */
  'count.blocks': {
    one: '{count} blok',
    two: '{count} bloka',
    few: '{count} bloki',
    other: '{count} blokov',
  },

  /* Lists: two names (or a list and one more name) joined by "and". listAnd() uses it. */
  /** `{first}` and `{second}` are names already in your language ("firmware 1 and firmware 2"). Only the join is yours. */
  'list.and': '{first} in {second}',
  /* Two names in the order they happen ("firmware 1, then main bootloader"). listThen() uses it. */
  'list.then': '{first}, nato {second}',
  /* Two names in a plain list ("firmware 1, firmware 2"). listComma() uses it. */
  'list.comma': '{first}, {second}',
  /* Clauses in a list, where English uses a semicolon ("the flash backup; the patch step"). listSemicolon() uses it. */
  'list.semicolon': '{first}; {second}',

  /*
   * Image targets. A target is one place the console reads or writes a firmware image or the settings
   * block (`imageTargets` in host/shared/images.ts): Firmware 1 to 3, the main bootloader, the
   * backed-up bootloader, and Settings variant 1 or 2. {number} is 1, 2 or 3: keep the Latin digit.
   * lib/target-names.ts builds them (targetName, targetWords).
   * The name on its own (a table cell, a row label, the start of a line):
   */
  /**
   * `{number}` is 1, 2 or 3: keep the Latin digit. Firmware 1 to 3 are three firmware images the device keeps in flash (the console reads Firmware 1 first). A label (a table cell, an option, the start of a line): length-sensitive.
   */
  'target.firmware': 'Vdelana programska oprema {number}',
  'target.firmware:nom': 'vdelana programska oprema {number}',
  'target.firmware:gen': 'vdelane programske opreme {number}',
  'target.firmware:dat': 'vdelani programski opremi {number}',
  'target.firmware:acc': 'vdelano programsko opremo {number}',
  'target.firmware:ins': 'vdelano programsko opremo {number}',
  'target.firmware:loc': 'vdelani programski opremi {number}',
  /** `{number}` is 1 or 2. The device's settings block has two layouts; "variant" is one of them. NOT a key slot and NOT a firmware slot. */
  'target.settings': 'Varianta nastavitev {number}',
  'target.settings:nom': 'varianta nastavitev {number}',
  'target.settings:gen': 'variante nastavitev {number}',
  'target.settings:dat': 'varianti nastavitev {number}',
  'target.settings:acc': 'varianto nastavitev {number}',
  'target.settings:ins': 'varianto nastavitev {number}',
  'target.settings:loc': 'varianti nastavitev {number}',
  /** The bootloader the device starts from, at the start of flash (the block the boot chain begins with). */
  'target.mainBootloader': 'Glavni zagonski nalagalnik',
  'target.mainBootloader:nom': 'glavni zagonski nalagalnik',
  'target.mainBootloader:gen': 'glavnega zagonskega nalagalnika',
  'target.mainBootloader:dat': 'glavnemu zagonskemu nalagalniku',
  'target.mainBootloader:acc': 'glavni zagonski nalagalnik',
  'target.mainBootloader:ins': 'glavnim zagonskim nalagalnikom',
  'target.mainBootloader:loc': 'glavnem zagonskem nalagalniku',
  /** A copy of the bootloader kept at the end of flash, as a spare. "Backed-up" is an adjective: the copy that was backed up. */
  'target.backedUpBootloader': 'Varnostna kopija zagonskega nalagalnika',
  'target.backedUpBootloader:nom': 'varnostna kopija zagonskega nalagalnika',
  'target.backedUpBootloader:gen': 'varnostne kopije zagonskega nalagalnika',
  'target.backedUpBootloader:dat': 'varnostni kopiji zagonskega nalagalnika',
  'target.backedUpBootloader:acc': 'varnostno kopijo zagonskega nalagalnika',
  'target.backedUpBootloader:ins': 'varnostno kopijo zagonskega nalagalnika',
  'target.backedUpBootloader:loc': 'varnostni kopiji zagonskega nalagalnika',
  /* The same names inside a sentence (English writes them in lower case there). */
  'target.firmwareInSentence': 'vdelana programska oprema {number}',
  'target.firmwareInSentence:nom': 'vdelana programska oprema {number}',
  'target.firmwareInSentence:gen': 'vdelane programske opreme {number}',
  'target.firmwareInSentence:dat': 'vdelani programski opremi {number}',
  'target.firmwareInSentence:acc': 'vdelano programsko opremo {number}',
  'target.firmwareInSentence:ins': 'vdelano programsko opremo {number}',
  'target.firmwareInSentence:loc': 'vdelani programski opremi {number}',
  'target.settingsInSentence': 'varianta nastavitev {number}',
  'target.settingsInSentence:nom': 'varianta nastavitev {number}',
  'target.settingsInSentence:gen': 'variante nastavitev {number}',
  'target.settingsInSentence:dat': 'varianti nastavitev {number}',
  'target.settingsInSentence:acc': 'varianto nastavitev {number}',
  'target.settingsInSentence:ins': 'varianto nastavitev {number}',
  'target.settingsInSentence:loc': 'varianti nastavitev {number}',
  'target.mainBootloaderInSentence': 'glavni zagonski nalagalnik',
  'target.mainBootloaderInSentence:nom': 'glavni zagonski nalagalnik',
  'target.mainBootloaderInSentence:gen': 'glavnega zagonskega nalagalnika',
  'target.mainBootloaderInSentence:dat': 'glavnemu zagonskemu nalagalniku',
  'target.mainBootloaderInSentence:acc': 'glavni zagonski nalagalnik',
  'target.mainBootloaderInSentence:ins': 'glavnim zagonskim nalagalnikom',
  'target.mainBootloaderInSentence:loc': 'glavnem zagonskem nalagalniku',
  'target.backedUpBootloaderInSentence': 'varnostna kopija zagonskega nalagalnika',
  'target.backedUpBootloaderInSentence:nom': 'varnostna kopija zagonskega nalagalnika',
  'target.backedUpBootloaderInSentence:gen': 'varnostne kopije zagonskega nalagalnika',
  'target.backedUpBootloaderInSentence:dat': 'varnostni kopiji zagonskega nalagalnika',
  'target.backedUpBootloaderInSentence:acc': 'varnostno kopijo zagonskega nalagalnika',
  'target.backedUpBootloaderInSentence:ins': 'varnostno kopijo zagonskega nalagalnika',
  'target.backedUpBootloaderInSentence:loc': 'varnostni kopiji zagonskega nalagalnika',
} as const satisfies Translation<'common', 'sl'>;
