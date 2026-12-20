/**
 * Key parity: every registered language has every English key and no other,
 * the plural forms its language needs, and the same `{params}` and `<slots>`
 * as the English string. The type check already refuses a missing key in a
 * translated file; this also catches a dropped placeholder or plural form,
 * which the types cannot see. A new language is checked by being registered.
 */

import { describe, expect, it } from 'vitest';
import { isGrammaticalCase, pluralCategories } from './format';
import { LANGUAGES } from './languages';
import { en } from './locales/en';
import { isNameKey, nameParamsOf } from './names';
import type { LooseDictionary, Message, Translation } from './types';

const ENGLISH: LooseDictionary = en;

function texts(message: Message): readonly string[] {
  return typeof message === 'string' ? [message] : Object.values(message);
}

function names(message: Message, pattern: RegExp): readonly string[] {
  const found = new Set<string>(typeof message === 'string' ? [] : ['count']);
  for (const text of texts(message)) {
    for (const match of text.matchAll(pattern)) found.add(match[1] ?? '');
  }
  return [...found].sort();
}

const PLACEHOLDER = /\{([A-Za-z_]\w*)(?::(\w+))?\}/g;
const SLOT_TAG = /<([A-Za-z][\w-]*)\s*\/?>/g;

/**
 * The case selectors in a translated entry that cannot work: a case that is not one of `CASES`, or a case
 * on a param that is not a name. Core's params are checked against core's samples (core-messages.test.ts).
 */
function caseProblems(id: string, message: Message): string[] {
  const problems: string[] = [];
  for (const text of texts(message)) {
    for (const [whole, param = '', gramCase] of text.matchAll(PLACEHOLDER)) {
      if (gramCase === undefined) continue;
      if (!isGrammaticalCase(gramCase)) problems.push(`${id} asks for ${whole}: no such case`);
      else if (!id.startsWith('core:') && !nameParamsOf(id).includes(param))
        problems.push(`${id} asks for ${whole}: {${param}} is not a name (names.ts)`);
    }
  }
  return problems;
}

/** A translation's case form of a name (`target.firmware:loc`): fine when the name and the case exist. */
function caseFormProblems(id: string, own: Message): string[] | null {
  const split = id.lastIndexOf(':');
  const base = id.slice(0, split);
  if (split <= id.indexOf(':') || !isNameKey(base)) return null;
  const [gramCase, number, ...rest] = id.slice(split + 1).split('#');
  if (!isGrammaticalCase(gramCase)) return [`${id} is a form of ${base} in no known case`];
  const english = ENGLISH[base.slice(0, base.indexOf(':'))]?.[base.slice(base.indexOf(':') + 1)];
  if (english === undefined) return [`${id} is a case form of ${base}, which English lacks`];
  if (typeof own !== 'string') return [`${id} should be a string`];
  if (number !== undefined && (!['1', '2', '3'].includes(number) || rest.length > 0))
    return [`${id} is a form for no target number (1, 2, 3)`];
  if (number !== undefined && !names(english, PLACEHOLDER).includes('number'))
    return [`${id} is a form for one number, but ${base} has no {number}`];
  const want = names(english, PLACEHOLDER).join(', ');
  const have = names(own, PLACEHOLDER).join(', ');
  return want === have ? [] : [`${id} has params [${have}], ${base} has [${want}]`];
}

/** Every way `dict` (in language `code`) differs from English, as readable lines. */
export function parityProblems(code: string, dict: LooseDictionary): string[] {
  const problems: string[] = [];
  const needed = pluralCategories(code);
  for (const [namespace, messages] of Object.entries(ENGLISH)) {
    for (const [key, english] of Object.entries(messages ?? {})) {
      const id = `${namespace}:${key}`;
      const own = dict[namespace]?.[key];
      if (own === undefined) {
        problems.push(`${id} is missing`);
        continue;
      }
      if (typeof own !== typeof english) {
        problems.push(
          `${id} should be ${typeof english === 'string' ? 'a string' : 'plural forms'}`,
        );
        continue;
      }
      if (typeof own === 'object') {
        for (const category of needed) {
          if (own[category] === undefined) problems.push(`${id} lacks the "${category}" form`);
        }
        for (const category of Object.keys(own)) {
          if (!(needed as readonly string[]).includes(category))
            problems.push(`${id} has a "${category}" form, which ${code} never picks`);
        }
      }
      for (const [what, pattern] of [
        ['params', PLACEHOLDER],
        ['slots', SLOT_TAG],
      ] as const) {
        const want = names(english, pattern).join(', ');
        const have = names(own, pattern).join(', ');
        if (want !== have) problems.push(`${id} has ${what} [${have}], English has [${want}]`);
      }
      problems.push(...caseProblems(id, own));
    }
  }
  for (const [namespace, messages] of Object.entries(dict)) {
    for (const [key, own] of Object.entries(messages ?? {})) {
      if (ENGLISH[namespace]?.[key] !== undefined) continue;
      const id = `${namespace}:${key}`;
      problems.push(...(caseFormProblems(id, own) ?? [`${id} is not in English`]));
    }
  }
  return problems;
}

describe('every registered language matches English', () => {
  it.each(LANGUAGES.map((entry) => [entry.code, entry] as const))('%s', async (code, entry) => {
    const dictionary = await entry.load();
    expect(parityProblems(code, dictionary)).toEqual([]);
    expect(dictionary.app['guide.step2']).toContain('cafe:4101');
    expect(dictionary.app['guide.step3']).toContain('cafe:4111');
    expect(dictionary.app['platform.windowsModes']).toContain('cafe:4101');
    expect(dictionary.app['platform.windowsModes']).toContain('cafe:4111');
  });

  /* The switcher's order is checked in languages.test.tsx, from the names. */
});

describe('the parity check itself', () => {
  it('reports a missing key, a dropped param and a missing plural form and an extra key', () => {
    const fake: LooseDictionary = {
      ...ENGLISH,
      app: {
        ...ENGLISH.app,
        'connect.connect': undefined as unknown as string,
        'header.byline': 'by',
        invented: 'x',
      },
      common: {
        ...ENGLISH.common,
        'count.blocks': { one: '{count} блок', other: '{count} блока' },
      },
    };
    /* English's other plurals have only one/other, so they show up too; these are the planted ones. */
    const problems = parityProblems('ru', fake);
    expect(problems).toEqual(
      expect.arrayContaining([
        'common:count.blocks lacks the "few" form',
        'common:count.blocks lacks the "many" form',
        'app:connect.connect is missing',
        'app:header.byline has params [], English has [author]',
        'app:invented is not in English',
      ]),
    );
    expect(problems.filter((line) => line.startsWith('app:'))).toHaveLength(3);
    expect(parityProblems('en', ENGLISH)).toEqual([]);
  });

  it('reports a dropped slot, and a slot made up', () => {
    const fake: LooseDictionary = {
      ...ENGLISH,
      patch: { ...ENGLISH.patch, title: '{target} · 0x14030000' },
      bootloader: { ...ENGLISH.bootloader, 'app.title': 'Installed app · <address/> <extra/>' },
    };
    expect(parityProblems('de', fake)).toEqual([
      'patch:title has slots [], English has [address]',
      'bootloader:app.title has slots [address, extra], English has [address]',
    ]);
  });

  it('takes a case on a name param of a real key, and refuses one on any other param', () => {
    const fake: LooseDictionary = {
      ...ENGLISH,
      images: {
        ...ENGLISH.images,
        'write.title': 'Zapisz {target:ins}',
        'read.bootloader': 'Odczytaj {target:voc}',
        'write.destinationOption': '{target:gen} · 0x{addr}',
      },
      patch: { ...ENGLISH.patch, 'compare.title': 'Wszystkie warianty {version:gen}' },
    };
    /* English's plurals have one/other only, which Polish lacks; they are not what this checks. */
    expect(parityProblems('pl', fake).filter((line) => !line.includes(' lacks the '))).toEqual([
      'images:read.bootloader asks for {target:voc}: no such case',
      'images:write.destinationOption asks for {target:gen}: {target} is not a name (names.ts)',
      'patch:compare.title asks for {version:gen}: {version} is not a name (names.ts)',
    ]);
  });

  it('reports a case that does not exist, a case on a param that is not a name, and a bad case form', () => {
    const fake: LooseDictionary = {
      ...ENGLISH,
      common: {
        ...ENGLISH.common,
        'target.firmware:loc': 'slocie {number}',
        'target.firmware:voc': 'slocie {number}',
        'target.firmwareInSentence:gen': 'slotu',
        'list.and:gen': '{first} i {second}',
      },
      app: {
        ...ENGLISH.app,
        'guide.step3': '{connect:voc} `{id:gen}` {bootloaderTab}',
      },
    };
    const problems = parityProblems('pl', fake);
    expect(problems).toEqual(
      expect.arrayContaining([
        'app:guide.step3 asks for {connect:voc}: no such case',
        'app:guide.step3 asks for {id:gen}: {id} is not a name (names.ts)',
        'common:target.firmware:voc is a form of common:target.firmware in no known case',
        'common:target.firmwareInSentence:gen has params [], common:target.firmwareInSentence has [number]',
        'common:list.and:gen is not in English',
      ]),
    );
    expect(problems.join('\n')).not.toContain('target.firmware:loc');
  });

  it('takes the local cases on names, and only there', () => {
    const fake: LooseDictionary = {
      ...ENGLISH,
      common: {
        ...ENGLISH.common,
        'target.firmwareInSentence:ine': '{number} slotban',
        'target.firmwareInSentence:ill': '{number} slotba',
        'target.firmwareInSentence:par': 'sloti {number}',
        'target.firmwareInSentence:nom': 'az {number} slot',
        'target.firmwareInSentence:nom#2': 'a {number} slot',
        'target.firmwareInSentence:ill#b': 'a {number} slotba',
        'target.mainBootloaderInSentence:nom#2': 'a főbetöltő',
      },
      app: {
        ...ENGLISH.app,
        'guide.step3': '{connect:ine}',
      },
    };
    expect(parityProblems('hu', fake)).toEqual([
      'app:guide.step3 asks for {connect:ine}: {connect} is not a name (names.ts)',
      'common:target.firmwareInSentence:ill#b is a form for no target number (1, 2, 3)',
      'common:target.mainBootloaderInSentence:nom#2 is a form for one number, but common:target.mainBootloaderInSentence has no {number}',
    ]);
  });

  it('reports a plural form the language never picks, and one it needs', () => {
    const fake: LooseDictionary = {
      ...ENGLISH,
      common: {
        ...ENGLISH.common,
        'count.blocks': { one: '{count} bloks', few: '{count} bloki', other: '{count} bloki' },
      },
    };
    expect(parityProblems('lv', fake).filter((line) => line.startsWith('common:'))).toEqual([
      'common:count.blocks lacks the "zero" form',
      'common:count.blocks has a "few" form, which lv never picks',
    ]);
  });
});

describe('the types', () => {
  it('make a missing, an extra or a mis-shaped key a compile error in a translation', () => {
    // @ts-expect-error -- every English key is required
    const missing: Translation<'common'> = {};
    const extra: Translation<'common'> = {
      ...en.common,
      // @ts-expect-error -- a key English does not have
      invented: 'y',
    };
    const plural: Translation<'common'>['count.blocks'] = { one: 'x', other: 'y' };
    // @ts-expect-error -- plural forms need `other`
    const noOther: Translation<'common'>['count.blocks'] = { one: 'x' };
    expect([missing, extra, plural, noOther]).toHaveLength(4);
  });
});
