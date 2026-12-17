/**
 * Namespace `common`, Magyar (hu), translated from the English source: words several areas use.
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
  cancel: 'Mégse',
  /**
   * Button (Settings and Patch tabs): asks the device which settings variant or which firmware it holds. Also named inside sentences, word for word. Length-sensitive.
   */
  identify: 'Azonosítás',
  /**
   * Button (Bootloader tab) and the confirm dialog's heading and confirm button: starts the installed app from the bootloader. Also named inside sentences, word for word. Length-sensitive.
   */
  startApp: 'Alkalmazás indítása',

  /* Counts. */
  /**
   * Not shown on the page today (the Flash restore question has its own plural entry). Translate it as the plural of "block", a 64 KiB flash block ("1 block", "2 blocks"); the plural tests use it.
   */
  'count.blocks': {
    one: '{count} blokk',
    other: '{count} blokk',
  },

  /* Lists: two names (or a list and one more name) joined by "and". listAnd() uses it. */
  /** `{first}` and `{second}` are names already in your language ("firmware 1 and firmware 2"). Only the join is yours. */
  'list.and': '{first} és {second}',
  /* Two names in the order they happen ("firmware 1, then main bootloader"). listThen() uses it. */
  'list.then': '{first}, majd {second}',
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
  'target.firmware:nom': 'a {number}-es firmware',
  'target.firmware:nom#1': 'az {number}-es firmware',
  'target.firmware:nom#3': 'a {number}-as firmware',
  'target.firmware:acc': 'a {number}-es firmware-t',
  'target.firmware:acc#1': 'az {number}-es firmware-t',
  'target.firmware:acc#3': 'a {number}-as firmware-t',
  'target.firmware:dat': 'a {number}-es firmware-nek',
  'target.firmware:dat#1': 'az {number}-es firmware-nek',
  'target.firmware:dat#3': 'a {number}-as firmware-nek',
  'target.firmware:ins': 'a {number}-es firmware-rel',
  'target.firmware:ins#1': 'az {number}-es firmware-rel',
  'target.firmware:ins#3': 'a {number}-as firmware-rel',
  'target.firmware:ine': 'a {number}-es firmware-ben',
  'target.firmware:ine#1': 'az {number}-es firmware-ben',
  'target.firmware:ine#3': 'a {number}-as firmware-ben',
  'target.firmware:ill': 'a {number}-es firmware-be',
  'target.firmware:ill#1': 'az {number}-es firmware-be',
  'target.firmware:ill#3': 'a {number}-as firmware-be',
  'target.firmware:ela': 'a {number}-es firmware-ből',
  'target.firmware:ela#1': 'az {number}-es firmware-ből',
  'target.firmware:ela#3': 'a {number}-as firmware-ből',
  'target.firmware:sup': 'a {number}-es firmware-en',
  'target.firmware:sup#1': 'az {number}-es firmware-en',
  'target.firmware:sup#3': 'a {number}-as firmware-en',
  'target.firmware:sub': 'a {number}-es firmware-re',
  'target.firmware:sub#1': 'az {number}-es firmware-re',
  'target.firmware:sub#3': 'a {number}-as firmware-re',
  'target.firmware:del': 'a {number}-es firmware-ről',
  'target.firmware:del#1': 'az {number}-es firmware-ről',
  'target.firmware:del#3': 'a {number}-as firmware-ről',
  'target.firmware:ade': 'a {number}-es firmware-nél',
  'target.firmware:ade#1': 'az {number}-es firmware-nél',
  'target.firmware:ade#3': 'a {number}-as firmware-nél',
  'target.firmware:all': 'a {number}-es firmware-hez',
  'target.firmware:all#1': 'az {number}-es firmware-hez',
  'target.firmware:all#3': 'a {number}-as firmware-hez',
  'target.firmware:abl': 'a {number}-es firmware-től',
  'target.firmware:abl#1': 'az {number}-es firmware-től',
  'target.firmware:abl#3': 'a {number}-as firmware-től',
  'target.firmware:tra': 'a {number}-es firmware-ré',
  'target.firmware:tra#1': 'az {number}-es firmware-ré',
  'target.firmware:tra#3': 'a {number}-as firmware-ré',
  'target.firmware:ter': 'a {number}-es firmware-ig',
  'target.firmware:ter#1': 'az {number}-es firmware-ig',
  'target.firmware:ter#3': 'a {number}-as firmware-ig',
  'target.firmware:ess': 'a {number}-es firmware-ként',
  'target.firmware:ess#1': 'az {number}-es firmware-ként',
  'target.firmware:ess#3': 'a {number}-as firmware-ként',
  'target.firmware:cau': 'a {number}-es firmware-ért',
  'target.firmware:cau#1': 'az {number}-es firmware-ért',
  'target.firmware:cau#3': 'a {number}-as firmware-ért',
  /** `{number}` is 1 or 2. The device's settings block has two layouts; "variant" is one of them. NOT a key slot and NOT a firmware slot. */
  'target.settings': 'Beállításváltozat {number}',
  'target.settings:nom': 'a {number}-es beállításváltozat',
  'target.settings:nom#1': 'az {number}-es beállításváltozat',
  'target.settings:acc': 'a {number}-es beállításváltozatot',
  'target.settings:acc#1': 'az {number}-es beállításváltozatot',
  'target.settings:dat': 'a {number}-es beállításváltozatnak',
  'target.settings:dat#1': 'az {number}-es beállításváltozatnak',
  'target.settings:ins': 'a {number}-es beállításváltozattal',
  'target.settings:ins#1': 'az {number}-es beállításváltozattal',
  'target.settings:ine': 'a {number}-es beállításváltozatban',
  'target.settings:ine#1': 'az {number}-es beállításváltozatban',
  'target.settings:ill': 'a {number}-es beállításváltozatba',
  'target.settings:ill#1': 'az {number}-es beállításváltozatba',
  'target.settings:ela': 'a {number}-es beállításváltozatból',
  'target.settings:ela#1': 'az {number}-es beállításváltozatból',
  'target.settings:sup': 'a {number}-es beállításváltozaton',
  'target.settings:sup#1': 'az {number}-es beállításváltozaton',
  'target.settings:sub': 'a {number}-es beállításváltozatra',
  'target.settings:sub#1': 'az {number}-es beállításváltozatra',
  'target.settings:del': 'a {number}-es beállításváltozatról',
  'target.settings:del#1': 'az {number}-es beállításváltozatról',
  'target.settings:ade': 'a {number}-es beállításváltozatnál',
  'target.settings:ade#1': 'az {number}-es beállításváltozatnál',
  'target.settings:all': 'a {number}-es beállításváltozathoz',
  'target.settings:all#1': 'az {number}-es beállításváltozathoz',
  'target.settings:abl': 'a {number}-es beállításváltozattól',
  'target.settings:abl#1': 'az {number}-es beállításváltozattól',
  'target.settings:tra': 'a {number}-es beállításváltozattá',
  'target.settings:tra#1': 'az {number}-es beállításváltozattá',
  'target.settings:ter': 'a {number}-es beállításváltozatig',
  'target.settings:ter#1': 'az {number}-es beállításváltozatig',
  'target.settings:ess': 'a {number}-es beállításváltozatként',
  'target.settings:ess#1': 'az {number}-es beállításváltozatként',
  'target.settings:cau': 'a {number}-es beállításváltozatért',
  'target.settings:cau#1': 'az {number}-es beállításváltozatért',
  /** The bootloader the device starts from, at the start of flash (the block the boot chain begins with). */
  'target.mainBootloader': 'Fő bootloader',
  'target.mainBootloader:nom': 'a fő bootloader',
  'target.mainBootloader:acc': 'a fő bootloadert',
  'target.mainBootloader:dat': 'a fő bootloadernek',
  'target.mainBootloader:ins': 'a fő bootloaderrel',
  'target.mainBootloader:ine': 'a fő bootloaderben',
  'target.mainBootloader:ill': 'a fő bootloaderbe',
  'target.mainBootloader:ela': 'a fő bootloaderből',
  'target.mainBootloader:sup': 'a fő bootloaderen',
  'target.mainBootloader:sub': 'a fő bootloaderre',
  'target.mainBootloader:del': 'a fő bootloaderről',
  'target.mainBootloader:ade': 'a fő bootloadernél',
  'target.mainBootloader:all': 'a fő bootloaderhez',
  'target.mainBootloader:abl': 'a fő bootloadertől',
  'target.mainBootloader:tra': 'a fő bootloaderré',
  'target.mainBootloader:ter': 'a fő bootloaderig',
  'target.mainBootloader:ess': 'a fő bootloaderként',
  'target.mainBootloader:cau': 'a fő bootloaderért',
  /** A copy of the bootloader kept at the end of flash, as a spare. "Backed-up" is an adjective: the copy that was backed up. */
  'target.backedUpBootloader': 'Bootloader-mentés',
  'target.backedUpBootloader:nom': 'a bootloader-mentés',
  'target.backedUpBootloader:acc': 'a bootloader-mentést',
  'target.backedUpBootloader:dat': 'a bootloader-mentésnek',
  'target.backedUpBootloader:ins': 'a bootloader-mentéssel',
  'target.backedUpBootloader:ine': 'a bootloader-mentésben',
  'target.backedUpBootloader:ill': 'a bootloader-mentésbe',
  'target.backedUpBootloader:ela': 'a bootloader-mentésből',
  'target.backedUpBootloader:sup': 'a bootloader-mentésen',
  'target.backedUpBootloader:sub': 'a bootloader-mentésre',
  'target.backedUpBootloader:del': 'a bootloader-mentésről',
  'target.backedUpBootloader:ade': 'a bootloader-mentésnél',
  'target.backedUpBootloader:all': 'a bootloader-mentéshez',
  'target.backedUpBootloader:abl': 'a bootloader-mentéstől',
  'target.backedUpBootloader:tra': 'a bootloader-mentéssé',
  'target.backedUpBootloader:ter': 'a bootloader-mentésig',
  'target.backedUpBootloader:ess': 'a bootloader-mentésként',
  'target.backedUpBootloader:cau': 'a bootloader-mentésért',
  /* The same names inside a sentence (English writes them in lower case there). */
  'target.firmwareInSentence': 'firmware {number}',
  'target.firmwareInSentence:nom': 'a {number}-es firmware',
  'target.firmwareInSentence:nom#1': 'az {number}-es firmware',
  'target.firmwareInSentence:nom#3': 'a {number}-as firmware',
  'target.firmwareInSentence:acc': 'a {number}-es firmware-t',
  'target.firmwareInSentence:acc#1': 'az {number}-es firmware-t',
  'target.firmwareInSentence:acc#3': 'a {number}-as firmware-t',
  'target.firmwareInSentence:dat': 'a {number}-es firmware-nek',
  'target.firmwareInSentence:dat#1': 'az {number}-es firmware-nek',
  'target.firmwareInSentence:dat#3': 'a {number}-as firmware-nek',
  'target.firmwareInSentence:ins': 'a {number}-es firmware-rel',
  'target.firmwareInSentence:ins#1': 'az {number}-es firmware-rel',
  'target.firmwareInSentence:ins#3': 'a {number}-as firmware-rel',
  'target.firmwareInSentence:ine': 'a {number}-es firmware-ben',
  'target.firmwareInSentence:ine#1': 'az {number}-es firmware-ben',
  'target.firmwareInSentence:ine#3': 'a {number}-as firmware-ben',
  'target.firmwareInSentence:ill': 'a {number}-es firmware-be',
  'target.firmwareInSentence:ill#1': 'az {number}-es firmware-be',
  'target.firmwareInSentence:ill#3': 'a {number}-as firmware-be',
  'target.firmwareInSentence:ela': 'a {number}-es firmware-ből',
  'target.firmwareInSentence:ela#1': 'az {number}-es firmware-ből',
  'target.firmwareInSentence:ela#3': 'a {number}-as firmware-ből',
  'target.firmwareInSentence:sup': 'a {number}-es firmware-en',
  'target.firmwareInSentence:sup#1': 'az {number}-es firmware-en',
  'target.firmwareInSentence:sup#3': 'a {number}-as firmware-en',
  'target.firmwareInSentence:sub': 'a {number}-es firmware-re',
  'target.firmwareInSentence:sub#1': 'az {number}-es firmware-re',
  'target.firmwareInSentence:sub#3': 'a {number}-as firmware-re',
  'target.firmwareInSentence:del': 'a {number}-es firmware-ről',
  'target.firmwareInSentence:del#1': 'az {number}-es firmware-ről',
  'target.firmwareInSentence:del#3': 'a {number}-as firmware-ről',
  'target.firmwareInSentence:ade': 'a {number}-es firmware-nél',
  'target.firmwareInSentence:ade#1': 'az {number}-es firmware-nél',
  'target.firmwareInSentence:ade#3': 'a {number}-as firmware-nél',
  'target.firmwareInSentence:all': 'a {number}-es firmware-hez',
  'target.firmwareInSentence:all#1': 'az {number}-es firmware-hez',
  'target.firmwareInSentence:all#3': 'a {number}-as firmware-hez',
  'target.firmwareInSentence:abl': 'a {number}-es firmware-től',
  'target.firmwareInSentence:abl#1': 'az {number}-es firmware-től',
  'target.firmwareInSentence:abl#3': 'a {number}-as firmware-től',
  'target.firmwareInSentence:tra': 'a {number}-es firmware-ré',
  'target.firmwareInSentence:tra#1': 'az {number}-es firmware-ré',
  'target.firmwareInSentence:tra#3': 'a {number}-as firmware-ré',
  'target.firmwareInSentence:ter': 'a {number}-es firmware-ig',
  'target.firmwareInSentence:ter#1': 'az {number}-es firmware-ig',
  'target.firmwareInSentence:ter#3': 'a {number}-as firmware-ig',
  'target.firmwareInSentence:ess': 'a {number}-es firmware-ként',
  'target.firmwareInSentence:ess#1': 'az {number}-es firmware-ként',
  'target.firmwareInSentence:ess#3': 'a {number}-as firmware-ként',
  'target.firmwareInSentence:cau': 'a {number}-es firmware-ért',
  'target.firmwareInSentence:cau#1': 'az {number}-es firmware-ért',
  'target.firmwareInSentence:cau#3': 'a {number}-as firmware-ért',
  'target.settingsInSentence': 'beállításváltozat {number}',
  'target.settingsInSentence:nom': 'a {number}-es beállításváltozat',
  'target.settingsInSentence:nom#1': 'az {number}-es beállításváltozat',
  'target.settingsInSentence:acc': 'a {number}-es beállításváltozatot',
  'target.settingsInSentence:acc#1': 'az {number}-es beállításváltozatot',
  'target.settingsInSentence:dat': 'a {number}-es beállításváltozatnak',
  'target.settingsInSentence:dat#1': 'az {number}-es beállításváltozatnak',
  'target.settingsInSentence:ins': 'a {number}-es beállításváltozattal',
  'target.settingsInSentence:ins#1': 'az {number}-es beállításváltozattal',
  'target.settingsInSentence:ine': 'a {number}-es beállításváltozatban',
  'target.settingsInSentence:ine#1': 'az {number}-es beállításváltozatban',
  'target.settingsInSentence:ill': 'a {number}-es beállításváltozatba',
  'target.settingsInSentence:ill#1': 'az {number}-es beállításváltozatba',
  'target.settingsInSentence:ela': 'a {number}-es beállításváltozatból',
  'target.settingsInSentence:ela#1': 'az {number}-es beállításváltozatból',
  'target.settingsInSentence:sup': 'a {number}-es beállításváltozaton',
  'target.settingsInSentence:sup#1': 'az {number}-es beállításváltozaton',
  'target.settingsInSentence:sub': 'a {number}-es beállításváltozatra',
  'target.settingsInSentence:sub#1': 'az {number}-es beállításváltozatra',
  'target.settingsInSentence:del': 'a {number}-es beállításváltozatról',
  'target.settingsInSentence:del#1': 'az {number}-es beállításváltozatról',
  'target.settingsInSentence:ade': 'a {number}-es beállításváltozatnál',
  'target.settingsInSentence:ade#1': 'az {number}-es beállításváltozatnál',
  'target.settingsInSentence:all': 'a {number}-es beállításváltozathoz',
  'target.settingsInSentence:all#1': 'az {number}-es beállításváltozathoz',
  'target.settingsInSentence:abl': 'a {number}-es beállításváltozattól',
  'target.settingsInSentence:abl#1': 'az {number}-es beállításváltozattól',
  'target.settingsInSentence:tra': 'a {number}-es beállításváltozattá',
  'target.settingsInSentence:tra#1': 'az {number}-es beállításváltozattá',
  'target.settingsInSentence:ter': 'a {number}-es beállításváltozatig',
  'target.settingsInSentence:ter#1': 'az {number}-es beállításváltozatig',
  'target.settingsInSentence:ess': 'a {number}-es beállításváltozatként',
  'target.settingsInSentence:ess#1': 'az {number}-es beállításváltozatként',
  'target.settingsInSentence:cau': 'a {number}-es beállításváltozatért',
  'target.settingsInSentence:cau#1': 'az {number}-es beállításváltozatért',
  'target.mainBootloaderInSentence': 'fő bootloader',
  'target.mainBootloaderInSentence:nom': 'a fő bootloader',
  'target.mainBootloaderInSentence:acc': 'a fő bootloadert',
  'target.mainBootloaderInSentence:dat': 'a fő bootloadernek',
  'target.mainBootloaderInSentence:ins': 'a fő bootloaderrel',
  'target.mainBootloaderInSentence:ine': 'a fő bootloaderben',
  'target.mainBootloaderInSentence:ill': 'a fő bootloaderbe',
  'target.mainBootloaderInSentence:ela': 'a fő bootloaderből',
  'target.mainBootloaderInSentence:sup': 'a fő bootloaderen',
  'target.mainBootloaderInSentence:sub': 'a fő bootloaderre',
  'target.mainBootloaderInSentence:del': 'a fő bootloaderről',
  'target.mainBootloaderInSentence:ade': 'a fő bootloadernél',
  'target.mainBootloaderInSentence:all': 'a fő bootloaderhez',
  'target.mainBootloaderInSentence:abl': 'a fő bootloadertől',
  'target.mainBootloaderInSentence:tra': 'a fő bootloaderré',
  'target.mainBootloaderInSentence:ter': 'a fő bootloaderig',
  'target.mainBootloaderInSentence:ess': 'a fő bootloaderként',
  'target.mainBootloaderInSentence:cau': 'a fő bootloaderért',
  'target.backedUpBootloaderInSentence': 'bootloader-mentés',
  'target.backedUpBootloaderInSentence:nom': 'a bootloader-mentés',
  'target.backedUpBootloaderInSentence:acc': 'a bootloader-mentést',
  'target.backedUpBootloaderInSentence:dat': 'a bootloader-mentésnek',
  'target.backedUpBootloaderInSentence:ins': 'a bootloader-mentéssel',
  'target.backedUpBootloaderInSentence:ine': 'a bootloader-mentésben',
  'target.backedUpBootloaderInSentence:ill': 'a bootloader-mentésbe',
  'target.backedUpBootloaderInSentence:ela': 'a bootloader-mentésből',
  'target.backedUpBootloaderInSentence:sup': 'a bootloader-mentésen',
  'target.backedUpBootloaderInSentence:sub': 'a bootloader-mentésre',
  'target.backedUpBootloaderInSentence:del': 'a bootloader-mentésről',
  'target.backedUpBootloaderInSentence:ade': 'a bootloader-mentésnél',
  'target.backedUpBootloaderInSentence:all': 'a bootloader-mentéshez',
  'target.backedUpBootloaderInSentence:abl': 'a bootloader-mentéstől',
  'target.backedUpBootloaderInSentence:tra': 'a bootloader-mentéssé',
  'target.backedUpBootloaderInSentence:ter': 'a bootloader-mentésig',
  'target.backedUpBootloaderInSentence:ess': 'a bootloader-mentésként',
  'target.backedUpBootloaderInSentence:cau': 'a bootloader-mentésért',
} as const satisfies Translation<'common', 'hu'>;
