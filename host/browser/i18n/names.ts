/**
 * The page's params that carry a name: an image target ("firmware 1"), a list of targets. Only these
 * params may be put in a grammatical case in a translation (`{target:loc}`, README.md, "Cases"), and the
 * page passes them a `NameValue` (`targetWordsRef(id)`, not `targetWords(id)`), which the types demand.
 *
 * Core's keys are not listed: a core param is a name when core passes a target name
 * (`targetParam`), and core-messages.test.ts checks every case selector in a core template
 * against core's own samples.
 *
 * A new page sentence with an image target in it: list its key here and pass the name as a param.
 */

import type { EntryOf, MessageKey, ParamNamesOf } from './types';

type NameParamTable = { readonly [K in MessageKey]?: readonly ParamNamesOf<EntryOf<K>>[] };

export const NAME_PARAMS = {
  /* The image targets' own names inside sentences (host/browser/images.tsx, flash.tsx). */
  'images:read.bootloader': ['target'],
  'images:write.title': ['target'],
  'images:write.detail': ['main', 'backedUp'],
  'patch:result.checking': ['target'],
  'patch:patch.confirm': ['target'],
  'patch:unpatch.confirm': ['target'],
} as const satisfies NameParamTable;

/** Whether `key` (`namespace:key`) names a bank or a key, so a translation may give it case forms (`NameKey`). */
export function isNameKey(key: string): boolean {
  return /^common:target\./.test(key);
}

/** The name params of a page key, for the parity test: none for a key not listed. */
export function nameParamsOf(key: string): readonly string[] {
  return (NAME_PARAMS as Readonly<Record<string, readonly string[]>>)[key] ?? [];
}
