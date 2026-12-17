/**
 * Namespace `common`, Czech (cs), translated from the English source: words several areas use.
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
  cancel: 'Zrušit',
  /**
   * Button (Settings and Patch tabs): asks the device which settings variant or which firmware it holds. Also named inside sentences, word for word. Length-sensitive.
   */
  identify: 'Rozpoznat',
  /**
   * Button (Bootloader tab) and the confirm dialog's heading and confirm button: starts the installed app from the bootloader. Also named inside sentences, word for word. Length-sensitive.
   */
  startApp: 'Spustit aplikaci',

  /* Counts. */
  /**
   * Not shown on the page today (the Flash restore question has its own plural entry). Translate it as the plural of "block", a 64 KiB flash block ("1 block", "2 blocks"); the plural tests use it.
   */
  'count.blocks': {
    one: '{count} blok',
    few: '{count} bloky',
    many: '{count} bloku',
    other: '{count} bloků',
  },

  /* Lists: two names (or a list and one more name) joined by "and". listAnd() uses it. */
  /** `{first}` and `{second}` are names already in your language ("firmware 1 and firmware 2"). Only the join is yours. */
  'list.and': '{first} a {second}',
  /* Two names in the order they happen ("firmware 1, then main bootloader"). listThen() uses it. */
  'list.then': '{first}, poté {second}',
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
  'target.firmware': 'Firmware {number}',
  'target.firmware:nom': 'firmware {number}',
  'target.firmware:gen': 'firmwaru {number}',
  'target.firmware:dat': 'firmwaru {number}',
  'target.firmware:acc': 'firmware {number}',
  'target.firmware:ins': 'firmwarem {number}',
  'target.firmware:loc': 'firmwaru {number}',
  /** `{number}` is 1 or 2. The device's settings block has two layouts; "variant" is one of them. NOT a key slot and NOT a firmware slot. */
  'target.settings': 'Varianta nastavení {number}',
  'target.settings:nom': 'varianta nastavení {number}',
  'target.settings:gen': 'varianty nastavení {number}',
  'target.settings:dat': 'variantě nastavení {number}',
  'target.settings:acc': 'variantu nastavení {number}',
  'target.settings:ins': 'variantou nastavení {number}',
  'target.settings:loc': 'variantě nastavení {number}',
  /** The bootloader the device starts from, at the start of flash (the block the boot chain begins with). */
  'target.mainBootloader': 'Hlavní bootloader',
  'target.mainBootloader:nom': 'hlavní bootloader',
  'target.mainBootloader:gen': 'hlavního bootloaderu',
  'target.mainBootloader:dat': 'hlavnímu bootloaderu',
  'target.mainBootloader:acc': 'hlavní bootloader',
  'target.mainBootloader:ins': 'hlavním bootloaderem',
  'target.mainBootloader:loc': 'hlavním bootloaderu',
  /** A copy of the bootloader kept at the end of flash, as a spare. "Backed-up" is an adjective: the copy that was backed up. */
  'target.backedUpBootloader': 'Záloha bootloaderu',
  'target.backedUpBootloader:nom': 'záloha bootloaderu',
  'target.backedUpBootloader:gen': 'zálohy bootloaderu',
  'target.backedUpBootloader:dat': 'záloze bootloaderu',
  'target.backedUpBootloader:acc': 'zálohu bootloaderu',
  'target.backedUpBootloader:ins': 'zálohou bootloaderu',
  'target.backedUpBootloader:loc': 'záloze bootloaderu',
  /* The same names inside a sentence (English writes them in lower case there). */
  'target.firmwareInSentence': 'firmware {number}',
  'target.firmwareInSentence:nom': 'firmware {number}',
  'target.firmwareInSentence:gen': 'firmwaru {number}',
  'target.firmwareInSentence:dat': 'firmwaru {number}',
  'target.firmwareInSentence:acc': 'firmware {number}',
  'target.firmwareInSentence:ins': 'firmwarem {number}',
  'target.firmwareInSentence:loc': 'firmwaru {number}',
  'target.settingsInSentence': 'varianta nastavení {number}',
  'target.settingsInSentence:nom': 'varianta nastavení {number}',
  'target.settingsInSentence:gen': 'varianty nastavení {number}',
  'target.settingsInSentence:dat': 'variantě nastavení {number}',
  'target.settingsInSentence:acc': 'variantu nastavení {number}',
  'target.settingsInSentence:ins': 'variantou nastavení {number}',
  'target.settingsInSentence:loc': 'variantě nastavení {number}',
  'target.mainBootloaderInSentence': 'hlavní bootloader',
  'target.mainBootloaderInSentence:nom': 'hlavní bootloader',
  'target.mainBootloaderInSentence:gen': 'hlavního bootloaderu',
  'target.mainBootloaderInSentence:dat': 'hlavnímu bootloaderu',
  'target.mainBootloaderInSentence:acc': 'hlavní bootloader',
  'target.mainBootloaderInSentence:ins': 'hlavním bootloaderem',
  'target.mainBootloaderInSentence:loc': 'hlavním bootloaderu',
  'target.backedUpBootloaderInSentence': 'záloha bootloaderu',
  'target.backedUpBootloaderInSentence:nom': 'záloha bootloaderu',
  'target.backedUpBootloaderInSentence:gen': 'zálohy bootloaderu',
  'target.backedUpBootloaderInSentence:dat': 'záloze bootloaderu',
  'target.backedUpBootloaderInSentence:acc': 'zálohu bootloaderu',
  'target.backedUpBootloaderInSentence:ins': 'zálohou bootloaderu',
  'target.backedUpBootloaderInSentence:loc': 'záloze bootloaderu',
} as const satisfies Translation<'common', 'cs'>;
