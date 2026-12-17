/**
 * Namespace `common`, Eesti (et), translated from the English source: words several areas use.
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
  cancel: 'Loobu',
  /**
   * Button (Settings and Patch tabs): asks the device which settings variant or which firmware it holds. Also named inside sentences, word for word. Length-sensitive.
   */
  identify: 'Tuvasta',
  /**
   * Button (Bootloader tab) and the confirm dialog's heading and confirm button: starts the installed app from the bootloader. Also named inside sentences, word for word. Length-sensitive.
   */
  startApp: 'Käivita rakendus',

  /* Counts. */
  /**
   * Not shown on the page today (the Flash restore question has its own plural entry). Translate it as the plural of "block", a 64 KiB flash block ("1 block", "2 blocks"); the plural tests use it.
   */
  'count.blocks': {
    one: '{count} plokk',
    other: '{count} plokki',
  },

  /* Lists: two names (or a list and one more name) joined by "and". listAnd() uses it. */
  /** `{first}` and `{second}` are names already in your language ("firmware 1 and firmware 2"). Only the join is yours. */
  'list.and': '{first} ja {second}',
  /* Two names in the order they happen ("firmware 1, then main bootloader"). listThen() uses it. */
  'list.then': '{first}, seejärel {second}',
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
  'target.firmware': 'Püsivara {number}',
  'target.firmware:nom': 'püsivara {number}',
  'target.firmware:gen': 'püsivara {number}',
  'target.firmware:par': 'püsivara {number}',
  'target.firmware:ill': 'püsivarasse {number}',
  'target.firmware:ine': 'püsivaras {number}',
  'target.firmware:ela': 'püsivarast {number}',
  'target.firmware:all': 'püsivarale {number}',
  'target.firmware:ade': 'püsivaral {number}',
  'target.firmware:abl': 'püsivaralt {number}',
  'target.firmware:tra': 'püsivaraks {number}',
  'target.firmware:ter': 'püsivarani {number}',
  'target.firmware:ess': 'püsivarana {number}',
  'target.firmware:abe': 'püsivarata {number}',
  'target.firmware:com': 'püsivaraga {number}',
  /** `{number}` is 1 or 2. The device's settings block has two layouts; "variant" is one of them. NOT a key slot and NOT a firmware slot. */
  'target.settings': 'Sätete variant {number}',
  'target.settings:nom': 'sätete variant {number}',
  'target.settings:gen': 'sätete variandi {number}',
  'target.settings:par': 'sätete varianti {number}',
  'target.settings:ill': 'sätete variandisse {number}',
  'target.settings:ine': 'sätete variandis {number}',
  'target.settings:ela': 'sätete variandist {number}',
  'target.settings:all': 'sätete variandile {number}',
  'target.settings:ade': 'sätete variandil {number}',
  'target.settings:abl': 'sätete variandilt {number}',
  'target.settings:tra': 'sätete variandiks {number}',
  'target.settings:ter': 'sätete variandini {number}',
  'target.settings:ess': 'sätete variandina {number}',
  'target.settings:abe': 'sätete variandita {number}',
  'target.settings:com': 'sätete variandiga {number}',
  /** The bootloader the device starts from, at the start of flash (the block the boot chain begins with). */
  'target.mainBootloader': 'Peamine alglaadur',
  'target.mainBootloader:nom': 'peamine alglaadur',
  'target.mainBootloader:gen': 'peamise alglaaduri',
  'target.mainBootloader:par': 'peamist alglaadurit',
  'target.mainBootloader:ill': 'peamisse alglaadurisse',
  'target.mainBootloader:ine': 'peamises alglaaduris',
  'target.mainBootloader:ela': 'peamisest alglaadurist',
  'target.mainBootloader:all': 'peamisele alglaadurile',
  'target.mainBootloader:ade': 'peamisel alglaaduril',
  'target.mainBootloader:abl': 'peamiselt alglaadurilt',
  'target.mainBootloader:tra': 'peamiseks alglaaduriks',
  'target.mainBootloader:ter': 'peamise alglaadurini',
  'target.mainBootloader:ess': 'peamise alglaadurina',
  'target.mainBootloader:abe': 'peamise alglaadurita',
  'target.mainBootloader:com': 'peamise alglaaduriga',
  /** A copy of the bootloader kept at the end of flash, as a spare. "Backed-up" is an adjective: the copy that was backed up. */
  'target.backedUpBootloader': 'Alglaaduri varukoopia',
  'target.backedUpBootloader:nom': 'alglaaduri varukoopia',
  'target.backedUpBootloader:gen': 'alglaaduri varukoopia',
  'target.backedUpBootloader:par': 'alglaaduri varukoopiat',
  'target.backedUpBootloader:ill': 'alglaaduri varukoopiasse',
  'target.backedUpBootloader:ine': 'alglaaduri varukoopias',
  'target.backedUpBootloader:ela': 'alglaaduri varukoopiast',
  'target.backedUpBootloader:all': 'alglaaduri varukoopiale',
  'target.backedUpBootloader:ade': 'alglaaduri varukoopial',
  'target.backedUpBootloader:abl': 'alglaaduri varukoopialt',
  'target.backedUpBootloader:tra': 'alglaaduri varukoopiaks',
  'target.backedUpBootloader:ter': 'alglaaduri varukoopiani',
  'target.backedUpBootloader:ess': 'alglaaduri varukoopiana',
  'target.backedUpBootloader:abe': 'alglaaduri varukoopiata',
  'target.backedUpBootloader:com': 'alglaaduri varukoopiaga',
  /* The same names inside a sentence (English writes them in lower case there). */
  'target.firmwareInSentence': 'püsivara {number}',
  'target.firmwareInSentence:nom': 'püsivara {number}',
  'target.firmwareInSentence:gen': 'püsivara {number}',
  'target.firmwareInSentence:par': 'püsivara {number}',
  'target.firmwareInSentence:ill': 'püsivarasse {number}',
  'target.firmwareInSentence:ine': 'püsivaras {number}',
  'target.firmwareInSentence:ela': 'püsivarast {number}',
  'target.firmwareInSentence:all': 'püsivarale {number}',
  'target.firmwareInSentence:ade': 'püsivaral {number}',
  'target.firmwareInSentence:abl': 'püsivaralt {number}',
  'target.firmwareInSentence:tra': 'püsivaraks {number}',
  'target.firmwareInSentence:ter': 'püsivarani {number}',
  'target.firmwareInSentence:ess': 'püsivarana {number}',
  'target.firmwareInSentence:abe': 'püsivarata {number}',
  'target.firmwareInSentence:com': 'püsivaraga {number}',
  'target.settingsInSentence': 'sätete variant {number}',
  'target.settingsInSentence:nom': 'sätete variant {number}',
  'target.settingsInSentence:gen': 'sätete variandi {number}',
  'target.settingsInSentence:par': 'sätete varianti {number}',
  'target.settingsInSentence:ill': 'sätete variandisse {number}',
  'target.settingsInSentence:ine': 'sätete variandis {number}',
  'target.settingsInSentence:ela': 'sätete variandist {number}',
  'target.settingsInSentence:all': 'sätete variandile {number}',
  'target.settingsInSentence:ade': 'sätete variandil {number}',
  'target.settingsInSentence:abl': 'sätete variandilt {number}',
  'target.settingsInSentence:tra': 'sätete variandiks {number}',
  'target.settingsInSentence:ter': 'sätete variandini {number}',
  'target.settingsInSentence:ess': 'sätete variandina {number}',
  'target.settingsInSentence:abe': 'sätete variandita {number}',
  'target.settingsInSentence:com': 'sätete variandiga {number}',
  'target.mainBootloaderInSentence': 'peamine alglaadur',
  'target.mainBootloaderInSentence:nom': 'peamine alglaadur',
  'target.mainBootloaderInSentence:gen': 'peamise alglaaduri',
  'target.mainBootloaderInSentence:par': 'peamist alglaadurit',
  'target.mainBootloaderInSentence:ill': 'peamisse alglaadurisse',
  'target.mainBootloaderInSentence:ine': 'peamises alglaaduris',
  'target.mainBootloaderInSentence:ela': 'peamisest alglaadurist',
  'target.mainBootloaderInSentence:all': 'peamisele alglaadurile',
  'target.mainBootloaderInSentence:ade': 'peamisel alglaaduril',
  'target.mainBootloaderInSentence:abl': 'peamiselt alglaadurilt',
  'target.mainBootloaderInSentence:tra': 'peamiseks alglaaduriks',
  'target.mainBootloaderInSentence:ter': 'peamise alglaadurini',
  'target.mainBootloaderInSentence:ess': 'peamise alglaadurina',
  'target.mainBootloaderInSentence:abe': 'peamise alglaadurita',
  'target.mainBootloaderInSentence:com': 'peamise alglaaduriga',
  'target.backedUpBootloaderInSentence': 'alglaaduri varukoopia',
  'target.backedUpBootloaderInSentence:nom': 'alglaaduri varukoopia',
  'target.backedUpBootloaderInSentence:gen': 'alglaaduri varukoopia',
  'target.backedUpBootloaderInSentence:par': 'alglaaduri varukoopiat',
  'target.backedUpBootloaderInSentence:ill': 'alglaaduri varukoopiasse',
  'target.backedUpBootloaderInSentence:ine': 'alglaaduri varukoopias',
  'target.backedUpBootloaderInSentence:ela': 'alglaaduri varukoopiast',
  'target.backedUpBootloaderInSentence:all': 'alglaaduri varukoopiale',
  'target.backedUpBootloaderInSentence:ade': 'alglaaduri varukoopial',
  'target.backedUpBootloaderInSentence:abl': 'alglaaduri varukoopialt',
  'target.backedUpBootloaderInSentence:tra': 'alglaaduri varukoopiaks',
  'target.backedUpBootloaderInSentence:ter': 'alglaaduri varukoopiani',
  'target.backedUpBootloaderInSentence:ess': 'alglaaduri varukoopiana',
  'target.backedUpBootloaderInSentence:abe': 'alglaaduri varukoopiata',
  'target.backedUpBootloaderInSentence:com': 'alglaaduri varukoopiaga',
} as const satisfies Translation<'common', 'et'>;
