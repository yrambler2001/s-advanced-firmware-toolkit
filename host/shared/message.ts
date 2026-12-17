/* ==================================================================== *
 * A user-facing sentence as a code plus params, next to its English.
 *
 * host/shared says its sentences in English, and the CLI and every log print that English as it is. The web page
 * also shows them in the reader's language: it renders `core:<code>` from its own dictionary with the
 * params (host/browser/lib/core-text.ts). So a function that makes a sentence the page shows returns a
 * `CoreMessage`, or a result carries one next to its English text field, and `text` is exactly the English
 * the function produced before it had a code.
 *
 * The English templates live in the page's `core` namespace (host/browser/i18n/locales/en/core.ts). A
 * page test renders each code's template in English for representative inputs and asserts it equals
 * `text`, so the two cannot drift apart.
 *
 * A param is plain text (a hex value, a version, a file name: never translated), a number, another
 * message (translated in turn), an image target (named by the page in the reader's words), a capitalised param, or
 * a list. Codes are dotted, like the page's keys: `<area>.<what>`.
 * ==================================================================== */

/** The ids of `imageTargets` (host/shared/images.ts): the image places the page names. */
export type TargetId =
  'firmware' | 'firmware-2' | 'firmware-3' | 'bootloader' | 'main-bootloader' | '1' | '2';

/** An image target, by id: "firmware 1" inside a sentence, "Firmware 1" with `form: 'name'`. */
export interface CoreTargetParam {
  readonly target: TargetId;
  readonly form?: 'name';
}

/** A param with its first letter upper-cased (a sentence that starts with it). */
export interface CoreCapitalParam {
  readonly capital: CoreParam;
}

/**
 * Params joined into one: `and` pairwise ("A and B and C"), `commaAnd` as English lists say it
 * ("A, B and C"), `comma` with ", " only, `semicolon` with "; ".
 */
export interface CoreListParam {
  readonly list: readonly CoreParam[];
  readonly join: 'and' | 'comma' | 'commaAnd' | 'semicolon';
}

export type CoreParam =
  string | number | CoreMessage | CoreTargetParam | CoreCapitalParam | CoreListParam;

export interface CoreMessage {
  /** The page's key, without the `core:` namespace. */
  readonly code: string;
  readonly params: Readonly<Record<string, CoreParam>>;
  /** The English, as the CLI and the logs say it. */
  readonly text: string;
}

/** A message whose English is `text`. The caller builds `text` the way it always has. */
export function coreMessage(
  code: string,
  params: Readonly<Record<string, CoreParam>>,
  text: string,
): CoreMessage {
  return { code, params, text };
}

/** A target param, in sentence words ("firmware 1") or, with `'name'`, as a label ("Firmware 1"). */
export function targetParam(target: TargetId, form?: 'name'): CoreTargetParam {
  return form === undefined ? { target } : { target, form };
}

export function capitalParam(param: CoreParam): CoreCapitalParam {
  return { capital: param };
}

export function listParam(list: readonly CoreParam[], join: CoreListParam['join']): CoreListParam {
  return { list, join };
}

export function isCoreMessage(value: unknown): value is CoreMessage {
  return (
    typeof value === 'object' &&
    value !== null &&
    typeof (value as { code?: unknown }).code === 'string' &&
    typeof (value as { text?: unknown }).text === 'string' &&
    typeof (value as { params?: unknown }).params === 'object' &&
    (value as { params?: unknown }).params !== null
  );
}

/** `imageTargets[id].name` (host/shared/images.ts; core-messages.test.ts checks they agree). */
export const TARGET_NAMES: Readonly<Record<TargetId, string>> = {
  firmware: 'Firmware 1',
  'firmware-2': 'Firmware 2',
  'firmware-3': 'Firmware 3',
  bootloader: 'Backed-up bootloader',
  'main-bootloader': 'Main bootloader',
  '1': 'Settings variant 1',
  '2': 'Settings variant 2',
};

function capitalise(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function lowerFirst(text: string): string {
  return text.charAt(0).toLowerCase() + text.slice(1);
}

/** A param's English, as the sentence writes it into `text`. */
export function paramText(param: CoreParam): string {
  if (typeof param === 'string') return param;
  if (typeof param === 'number') return String(param);
  if ('text' in param) return param.text;
  if ('target' in param) {
    const name = TARGET_NAMES[param.target];
    return param.form === 'name' ? name : lowerFirst(name);
  }
  if ('capital' in param) return capitalise(paramText(param.capital));
  const words = param.list.map(paramText);
  if (param.join === 'semicolon') return words.join('; ');
  if (param.join === 'comma') return words.join(', ');
  if (param.join === 'and' || words.length < 2) return words.join(' and ');
  return `${words.slice(0, -1).join(', ')} and ${words.at(-1) ?? ''}`;
}

/**
 * A sentence a saved file recorded twice (its English and its message), as a param: the message while it
 * still says the recorded English, else the English. A file written before the message existed, or one
 * whose English a caller replaced, keeps its own words.
 */
export function recordedParam(message: unknown, text: string): CoreMessage | string {
  return isCoreMessage(message) && message.text === text ? message : text;
}
