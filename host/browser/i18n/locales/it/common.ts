/**
 * Namespace `common`, Italiano (it), translated from the English source: words several areas use.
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
  cancel: 'Annulla',
  /**
   * Button (Settings and Patch tabs): asks the device which settings variant or which firmware it holds. Also named inside sentences, word for word. Length-sensitive.
   */
  identify: 'Identifica',
  /**
   * Button (Bootloader tab) and the confirm dialog's heading and confirm button: starts the installed app from the bootloader. Also named inside sentences, word for word. Length-sensitive.
   */
  startApp: 'Avvia app',

  /* Counts. */
  /**
   * Not shown on the page today (the Flash restore question has its own plural entry). Translate it as the plural of "block", a 64 KiB flash block ("1 block", "2 blocks"); the plural tests use it.
   */
  'count.blocks': {
    one: '{count} blocco',
    many: '{count} di blocchi',
    other: '{count} blocchi',
  },

  /* Lists: two names (or a list and one more name) joined by "and". listAnd() uses it. */
  /** `{first}` and `{second}` are names already in your language ("firmware 1 and firmware 2"). Only the join is yours. */
  'list.and': '{first} e {second}',
  /* Two names in the order they happen ("firmware 1, then main bootloader"). listThen() uses it. */
  'list.then': '{first}, poi {second}',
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
  'target.firmware:acc': 'il firmware {number}',
  'target.firmware:gen': 'del firmware {number}',
  'target.firmware:dat': 'al firmware {number}',
  'target.firmware:loc': 'nel firmware {number}',
  'target.firmware:ins': 'Il firmware {number}',
  /** `{number}` is 1 or 2. The device's settings block has two layouts; "variant" is one of them. NOT a key slot and NOT a firmware slot. */
  'target.settings': 'Variante delle impostazioni {number}',
  'target.settings:acc': 'la variante delle impostazioni {number}',
  'target.settings:gen': 'della variante delle impostazioni {number}',
  'target.settings:dat': 'alla variante delle impostazioni {number}',
  'target.settings:loc': 'nella variante delle impostazioni {number}',
  'target.settings:ins': 'La variante delle impostazioni {number}',
  /** The bootloader the device starts from, at the start of flash (the block the boot chain begins with). */
  'target.mainBootloader': 'Bootloader principale',
  'target.mainBootloader:acc': 'il bootloader principale',
  'target.mainBootloader:gen': 'del bootloader principale',
  'target.mainBootloader:dat': 'al bootloader principale',
  'target.mainBootloader:loc': 'nel bootloader principale',
  'target.mainBootloader:ins': 'Il bootloader principale',
  /** A copy of the bootloader kept at the end of flash, as a spare. "Backed-up" is an adjective: the copy that was backed up. */
  'target.backedUpBootloader': 'Bootloader di backup',
  'target.backedUpBootloader:acc': 'il bootloader di backup',
  'target.backedUpBootloader:gen': 'del bootloader di backup',
  'target.backedUpBootloader:dat': 'al bootloader di backup',
  'target.backedUpBootloader:loc': 'nel bootloader di backup',
  'target.backedUpBootloader:ins': 'Il bootloader di backup',
  /* The same names inside a sentence (English writes them in lower case there). */
  'target.firmwareInSentence': 'firmware {number}',
  'target.firmwareInSentence:acc': 'il firmware {number}',
  'target.firmwareInSentence:gen': 'del firmware {number}',
  'target.firmwareInSentence:dat': 'al firmware {number}',
  'target.firmwareInSentence:loc': 'nel firmware {number}',
  'target.firmwareInSentence:ins': 'Il firmware {number}',
  'target.settingsInSentence': 'variante delle impostazioni {number}',
  'target.settingsInSentence:acc': 'la variante delle impostazioni {number}',
  'target.settingsInSentence:gen': 'della variante delle impostazioni {number}',
  'target.settingsInSentence:dat': 'alla variante delle impostazioni {number}',
  'target.settingsInSentence:loc': 'nella variante delle impostazioni {number}',
  'target.settingsInSentence:ins': 'La variante delle impostazioni {number}',
  'target.mainBootloaderInSentence': 'bootloader principale',
  'target.mainBootloaderInSentence:acc': 'il bootloader principale',
  'target.mainBootloaderInSentence:gen': 'del bootloader principale',
  'target.mainBootloaderInSentence:dat': 'al bootloader principale',
  'target.mainBootloaderInSentence:loc': 'nel bootloader principale',
  'target.mainBootloaderInSentence:ins': 'Il bootloader principale',
  'target.backedUpBootloaderInSentence': 'bootloader di backup',
  'target.backedUpBootloaderInSentence:acc': 'il bootloader di backup',
  'target.backedUpBootloaderInSentence:gen': 'del bootloader di backup',
  'target.backedUpBootloaderInSentence:dat': 'al bootloader di backup',
  'target.backedUpBootloaderInSentence:loc': 'nel bootloader di backup',
  'target.backedUpBootloaderInSentence:ins': 'Il bootloader di backup',
} as const satisfies Translation<'common', 'it'>;
