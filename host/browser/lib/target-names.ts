/**
 * The image targets by name, in the language in use: "Firmware 1", "Main bootloader", "Settings variant 2"
 * (`targetName`), and inside a sentence "firmware 1", "main bootloader" (`targetWords`). The English is
 * `imageTargets[id].name` in host/shared/images.ts (and that name in lower case), which the CLI and the
 * run log keep using; the page shows these. The number stays 1, 2 or 3 in every language
 * (`common:target.*`).
 *
 * A target that goes into a sentence as a param is passed as a name (`targetWordsRef`, `targetNameRef`,
 * `targetListRef`), not as text, so the language can say it in the case the sentence needs
 * (`{target:loc}`, i18n/README.md, "Cases").
 */

import { listComma, t, type NameList, type NameRef, type Translate } from '@/i18n';

/** The ids of `imageTargets` (host/shared/images.ts) the page names. */
export type TargetId =
  'firmware' | 'firmware-2' | 'firmware-3' | 'bootloader' | 'main-bootloader' | '1' | '2';

type Kind = 'firmware' | 'settings' | 'mainBootloader' | 'backedUpBootloader';

const TARGETS: Readonly<Record<TargetId, { readonly kind: Kind; readonly number?: string }>> = {
  firmware: { kind: 'firmware', number: '1' },
  'firmware-2': { kind: 'firmware', number: '2' },
  'firmware-3': { kind: 'firmware', number: '3' },
  bootloader: { kind: 'backedUpBootloader' },
  'main-bootloader': { kind: 'mainBootloader' },
  '1': { kind: 'settings', number: '1' },
  '2': { kind: 'settings', number: '2' },
};

function nameOf(id: TargetId, sentence: boolean): NameRef {
  const { kind, number } = TARGETS[id];
  const name = sentence
    ? (`common:target.${kind}InSentence` as const)
    : (`common:target.${kind}` as const);
  return number === undefined ? { name } : { name, params: { number } };
}

function say(ref: NameRef, translate: Translate): string {
  /* A name entry with no {number} takes no params; with one, `number` is the digit. */
  return ref.params === undefined
    ? translate(ref.name as 'common:target.mainBootloader')
    : translate(ref.name as 'common:target.firmware', { number: ref.params.number ?? '' });
}

/** A target's name on its own: a table cell, a row label, the start of a line. */
export function targetName(id: TargetId, translate: Translate = t): string {
  return say(nameOf(id, false), translate);
}

/** A target's name inside a sentence. */
export function targetWords(id: TargetId, translate: Translate = t): string {
  return say(nameOf(id, true), translate);
}

/**
 * Targets inside a sentence, as one list: "firmware 1", "firmware 1 and firmware 2", "firmware 1, firmware 2
 * and main bootloader" (common:list.comma, then common:list.and before the last name).
 */
export function targetList(ids: readonly TargetId[], translate: Translate = t): string {
  const words = ids.map((id) => targetWords(id, translate));
  const last = words.at(-1);
  if (last === undefined) return '';
  if (words.length === 1) return last;
  return translate('common:list.and', {
    first: listComma(words.slice(0, -1), translate),
    second: last,
  });
}

/** `targetName` as a param: "Firmware 1", "Main bootloader". */
export function targetNameRef(id: TargetId): NameRef {
  return nameOf(id, false);
}

/** `targetWords` as a param: "firmware 1", "main bootloader" inside a sentence. */
export function targetWordsRef(id: TargetId): NameRef {
  return nameOf(id, true);
}

/**
 * Targets as one list param, each named inside a sentence: `targetList` ("firmware 1, firmware 2 and
 * main bootloader") by default, or joined by `join` alone (`'comma'`: "firmware 2, main bootloader").
 */
export function targetListRef(
  ids: readonly TargetId[],
  join: NameList['join'] = 'commaAnd',
  name: (id: TargetId) => NameRef = targetWordsRef,
): NameList {
  return { names: ids.map(name), join };
}
