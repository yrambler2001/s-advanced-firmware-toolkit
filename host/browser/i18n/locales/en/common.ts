/**
 * Namespace `common`, English source: words several areas use.
 *
 * Owner: phase 1 (the i18n core). Agents run one at a time, so any agent may
 * add a word that several areas need. Never rename, reword or remove a key:
 * other areas use it. (i18n/key-usage.test.ts fails on a key nothing names.)
 */

import type { NamespaceMessages } from '../../types';

export default {
  cancel: 'Cancel',
  /** Button (the Settings and Patch tabs): asks the device which settings or firmware it holds. Also named inside a sentence. */
  identify: 'Identify',
  /** Button and menu word: starts the installed app from the bootloader. Also named inside sentences. */
  startApp: 'Start app',

  /* Counts. */
  'count.blocks': { one: '{count} block', other: '{count} blocks' },

  /* Lists: two names (or a list and one more name) joined by "and". listAnd() uses it. */
  'list.and': '{first} and {second}',
  /* Two names in the order they happen ("firmware 1, then main bootloader"). listThen() uses it. */
  'list.then': '{first}, then {second}',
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
  'target.firmware': 'Firmware {number}',
  'target.settings': 'Settings variant {number}',
  'target.mainBootloader': 'Main bootloader',
  'target.backedUpBootloader': 'Backed-up bootloader',
  /* The same names inside a sentence (English writes them in lower case there). */
  'target.firmwareInSentence': 'firmware {number}',
  'target.settingsInSentence': 'settings variant {number}',
  'target.mainBootloaderInSentence': 'main bootloader',
  'target.backedUpBootloaderInSentence': 'backed-up bootloader',
} as const satisfies NamespaceMessages;
