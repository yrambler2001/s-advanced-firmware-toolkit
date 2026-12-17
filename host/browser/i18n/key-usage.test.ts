/**
 * Every English key is used, and every key the code names exists.
 *
 * The types already refuse `t('ns:missing')` for a literal key. This catches
 * what they cannot see: a key no source file names any more (a dead key a
 * translator would translate for nothing), a key named in a string the types
 * do not check, and the keys the code builds from a template string, which are
 * listed in DYNAMIC with what fills them. The `core` namespace is keyed by
 * core's message codes and core-messages.test.ts checks it both ways.
 */

import { describe, expect, it } from 'vitest';
import { en } from './locales/en';

/** The page's source, test files and the dictionaries themselves left out. */
const SOURCES: Readonly<Record<string, string>> = Object.fromEntries(
  Object.entries(
    import.meta.glob<string>('../**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true }),
  ).filter(([path]) => !/\.test\.tsx?$|\/test-[\w-]+\.tsx?$|\/i18n\/locales\//.test(path)),
);
const SOURCE = Object.values(SOURCES).join('\n');

/** The tabs, as `Tab` in session.ts names them. */
const TABS = ['commands', 'images', 'settings', 'flash', 'patch', 'bootloader'] as const;

/** The name kinds of lib/target-names.ts. */
const TARGET_KINDS = ['firmware', 'settings', 'mainBootloader', 'backedUpBootloader'] as const;

/** Keys the code builds from a template string, with every value the template is filled with. */
const DYNAMIC: readonly { readonly template: string; readonly keys: readonly string[] }[] = [
  /* main.tsx: t(`app:tab.${id}`) */
  { template: 'app:tab.${id}', keys: TABS.map((id) => `app:tab.${id}`) },
  /* lib/target-names.ts: `common:target.${kind}` and `common:target.${kind}InSentence` */
  { template: 'common:target.${kind}', keys: TARGET_KINDS.map((kind) => `common:target.${kind}`) },
  {
    template: 'common:target.${kind}InSentence',
    keys: TARGET_KINDS.map((kind) => `common:target.${kind}InSentence`),
  },
];

/**
 * Keys the page's source does not name, kept on purpose. An entry goes the commit its key gets used, or the
 * commit the key is dropped (the first test does not look at PENDING keys, so a used key listed here is not noticed).
 */
const PENDING: readonly string[] = [
  /*
   * `common:count.blocks` is the plural of "block". No sentence uses it: the Flash restore question says
   * "Replace {count} changed 64 KiB blocks" for one block too, as the English always did, so it has its own
   * plural entry (flash:restore.confirm). The generic tests (i18n.test.tsx, languages.test.tsx,
   * locales.test.ts) take it as their plural key, and a translator translates it with a note that says so.
   * Open question in I18N_HANDOFF.md: if the owner accepts "1 changed 64 KiB block", `one` of
   * flash:restore.confirm changes and this key can be used there, or dropped with the tests' fixture.
   */
  'common:count.blocks',
];

const PAGE_NAMESPACES = Object.keys(en).filter((namespace) => namespace !== 'core');

function pageKeys(): string[] {
  return PAGE_NAMESPACES.flatMap((namespace) =>
    Object.keys(en[namespace as keyof typeof en]).map((key) => `${namespace}:${key}`),
  );
}

describe('the English keys', () => {
  it('found the source files', () => {
    expect(Object.keys(SOURCES).length).toBeGreaterThan(10);
    expect(SOURCE).toContain("t('app:connect.connect')");
  });

  it('are each named somewhere in the page’s source (no dead key)', () => {
    const dynamic = new Set([...DYNAMIC.flatMap((entry) => entry.keys), ...PENDING]);
    const dead = pageKeys().filter(
      (key) =>
        !dynamic.has(key) && !new RegExp(`['"\`]${key.replace(/\./g, '\\.')}['"\`]`).test(SOURCE),
    );
    expect(dead).toEqual([]);
  });

  it('PENDING names keys that exist', () => {
    const all = new Set(pageKeys());
    expect(PENDING.filter((key) => !all.has(key))).toEqual([]);
  });

  it('cover every key a template string builds, and every template is still in the source', () => {
    const all = new Set(pageKeys());
    for (const { template, keys } of DYNAMIC) {
      expect(SOURCE, template).toContain(`\`${template}\``);
      expect(keys.filter((key) => !all.has(key))).toEqual([]);
    }
  });

  it('cover every `namespace:key` string the source names', () => {
    const all = new Set([...pageKeys(), ...Object.keys(en.core).map((code) => `core:${code}`)]);
    const pattern = new RegExp(
      `['"\`]((?:${PAGE_NAMESPACES.join('|')}):[A-Za-z][\\w.]*)['"\`]`,
      'g',
    );
    const named = [...SOURCE.matchAll(pattern)].map((match) => match[1] ?? '');
    expect([...new Set(named.filter((key) => !all.has(key)))]).toEqual([]);
  });
});
