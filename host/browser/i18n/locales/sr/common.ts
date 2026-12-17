/**
 * Namespace `common`, Srpski (sr), translated from the English source: words several areas use.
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
  cancel: 'Otkaži',
  /**
   * Button (Settings and Patch tabs): asks the device which settings variant or which firmware it holds. Also named inside sentences, word for word. Length-sensitive.
   */
  identify: 'Prepoznaj',
  /**
   * Button (Bootloader tab) and the confirm dialog's heading and confirm button: starts the installed app from the bootloader. Also named inside sentences, word for word. Length-sensitive.
   */
  startApp: 'Pokreni aplikaciju',

  /* Counts. */
  /**
   * Not shown on the page today (the Flash restore question has its own plural entry). Translate it as the plural of "block", a 64 KiB flash block ("1 block", "2 blocks"); the plural tests use it.
   */
  'count.blocks': {
    one: '{count} blok',
    few: '{count} bloka',
    other: '{count} blokova',
  },

  /* Lists: two names (or a list and one more name) joined by "and". listAnd() uses it. */
  /** `{first}` and `{second}` are names already in your language ("firmware 1 and firmware 2"). Only the join is yours. */
  'list.and': '{first} i {second}',
  /* Two names in the order they happen ("firmware 1, then main bootloader"). listThen() uses it. */
  'list.then': '{first}, zatim {second}',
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
  'target.firmware': 'Firmver {number}',
  'target.firmware:nom': 'firmver {number}',
  'target.firmware:gen': 'firmvera {number}',
  'target.firmware:dat': 'firmveru {number}',
  'target.firmware:acc': 'firmver {number}',
  'target.firmware:ins': 'firmverom {number}',
  'target.firmware:loc': 'firmveru {number}',
  /** `{number}` is 1 or 2. The device's settings block has two layouts; "variant" is one of them. NOT a key slot and NOT a firmware slot. */
  'target.settings': 'Varijanta podešavanja {number}',
  'target.settings:nom': 'varijanta podešavanja {number}',
  'target.settings:gen': 'varijante podešavanja {number}',
  'target.settings:dat': 'varijanti podešavanja {number}',
  'target.settings:acc': 'varijantu podešavanja {number}',
  'target.settings:ins': 'varijantom podešavanja {number}',
  'target.settings:loc': 'varijanti podešavanja {number}',
  /** The bootloader the device starts from, at the start of flash (the block the boot chain begins with). */
  'target.mainBootloader': 'Glavni butloder',
  'target.mainBootloader:nom': 'glavni butloder',
  'target.mainBootloader:gen': 'glavnog butlodera',
  'target.mainBootloader:dat': 'glavnom butloderu',
  'target.mainBootloader:acc': 'glavni butloder',
  'target.mainBootloader:ins': 'glavnim butloderom',
  'target.mainBootloader:loc': 'glavnom butloderu',
  /** A copy of the bootloader kept at the end of flash, as a spare. "Backed-up" is an adjective: the copy that was backed up. */
  'target.backedUpBootloader': 'Rezervna kopija butlodera',
  'target.backedUpBootloader:nom': 'rezervna kopija butlodera',
  'target.backedUpBootloader:gen': 'rezervne kopije butlodera',
  'target.backedUpBootloader:dat': 'rezervnoj kopiji butlodera',
  'target.backedUpBootloader:acc': 'rezervnu kopiju butlodera',
  'target.backedUpBootloader:ins': 'rezervnom kopijom butlodera',
  'target.backedUpBootloader:loc': 'rezervnoj kopiji butlodera',
  /* The same names inside a sentence (English writes them in lower case there). */
  'target.firmwareInSentence': 'firmver {number}',
  'target.firmwareInSentence:nom': 'firmver {number}',
  'target.firmwareInSentence:gen': 'firmvera {number}',
  'target.firmwareInSentence:dat': 'firmveru {number}',
  'target.firmwareInSentence:acc': 'firmver {number}',
  'target.firmwareInSentence:ins': 'firmverom {number}',
  'target.firmwareInSentence:loc': 'firmveru {number}',
  'target.settingsInSentence': 'varijanta podešavanja {number}',
  'target.settingsInSentence:nom': 'varijanta podešavanja {number}',
  'target.settingsInSentence:gen': 'varijante podešavanja {number}',
  'target.settingsInSentence:dat': 'varijanti podešavanja {number}',
  'target.settingsInSentence:acc': 'varijantu podešavanja {number}',
  'target.settingsInSentence:ins': 'varijantom podešavanja {number}',
  'target.settingsInSentence:loc': 'varijanti podešavanja {number}',
  'target.mainBootloaderInSentence': 'glavni butloder',
  'target.mainBootloaderInSentence:nom': 'glavni butloder',
  'target.mainBootloaderInSentence:gen': 'glavnog butlodera',
  'target.mainBootloaderInSentence:dat': 'glavnom butloderu',
  'target.mainBootloaderInSentence:acc': 'glavni butloder',
  'target.mainBootloaderInSentence:ins': 'glavnim butloderom',
  'target.mainBootloaderInSentence:loc': 'glavnom butloderu',
  'target.backedUpBootloaderInSentence': 'rezervna kopija butlodera',
  'target.backedUpBootloaderInSentence:nom': 'rezervna kopija butlodera',
  'target.backedUpBootloaderInSentence:gen': 'rezervne kopije butlodera',
  'target.backedUpBootloaderInSentence:dat': 'rezervnoj kopiji butlodera',
  'target.backedUpBootloaderInSentence:acc': 'rezervnu kopiju butlodera',
  'target.backedUpBootloaderInSentence:ins': 'rezervnom kopijom butlodera',
  'target.backedUpBootloaderInSentence:loc': 'rezervnoj kopiji butlodera',
} as const satisfies Translation<'common', 'sr'>;
