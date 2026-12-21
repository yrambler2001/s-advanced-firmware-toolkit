/**
 * The page's `core` templates say what host/shared says, word for word.
 *
 * host/shared gives the page `{ code, params, text }` (host/shared/message.ts, the builders in
 * host/shared/words.ts); the page renders `core:<code>` from locales/en/core.ts (lib/core-text.ts).
 * For representative inputs of every code, the English render must equal the message's `text`, nested
 * messages included. Every template must be reached by one of the samples, and every code a sample
 * makes must have a template, so a drift between host/shared and the dictionary fails here. The source
 * scans at the end keep the samples complete: a code in words.ts no sample reaches, a builder nothing
 * uses and a thrown sentence with no code all fail.
 *
 * A new code: add its builder to host/shared/words.ts, its template to locales/en/core.ts and a sample here.
 */

import { readFileSync, readdirSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  DeviceError,
  ERROR_WORDS,
  PATCH_WORDS,
  PROGRESS_WORDS,
  describeVariant,
  firmwareTable,
  testStatus,
  variantSummary,
  RESULT_WORDS,
  TARGET_NAMES,
  UsbError,
  coreMessage,
  editFirmware,
  errorCoreMessage,
  errorParam,
  flashAddress,
  imageBlock,
  imageTargets,
  listParam,
  capitalParam,
  targetParam,
  type CoreMessage,
  type CoreParam,
} from '../../shared/index.ts';
import { describe, expect, it } from 'vitest';
import { LANGUAGES, tEnglish, type AnyParam, type NamespaceMessages, type Translate } from '@/i18n';
import { PLACEHOLDER, isGrammaticalCase } from '@/i18n/format';
import { en } from '@/i18n/locales/en';
import { coreNameOf, coreText, coreTexts, recordedCoreText } from '@/lib/core-text';

/** Every message in `message`, nested ones included. */
function walk(message: CoreMessage, into: CoreMessage[]): void {
  into.push(message);
  const visit = (param: CoreParam): void => {
    if (typeof param !== 'object') return;
    if ('text' in param) walk(param, into);
    else if ('capital' in param) visit(param.capital);
    else if ('list' in param) param.list.forEach(visit);
  };
  Object.values(message.params).forEach(visit);
}

/** A failure with a code (a USB error), and one without (the browser's own text). */
const coded = new UsbError(ERROR_WORDS.usbTimeout());
const plain = new Error('Failed to execute transferIn on USBDevice');

/** One sample per builder: the type demands every builder has one. */
const ERROR_SAMPLES: Record<keyof typeof ERROR_WORDS, () => CoreMessage[]> = {
  flashAddressInvalid: () => [ERROR_WORDS.flashAddressInvalid()],
  flashAddressRange: () => [ERROR_WORDS.flashAddressRange()],
  bootloaderVersionReply: () => [ERROR_WORDS.bootloaderVersionReply()],
  bootloaderStartUnconfirmed: () => [ERROR_WORDS.bootloaderStartUnconfirmed()],
  imageSettingsBlock: () => [
    ERROR_WORDS.imageSettingsBlock('1', 128),
    ERROR_WORDS.imageSettingsBlock('2', 64),
  ],
  imageHeaderBlank: () => [ERROR_WORDS.imageHeaderBlank()],
  imageMetadataMissing: () => [ERROR_WORDS.imageMetadataMissing()],
  imageTrailerExpected: () => [
    ERROR_WORDS.imageTrailerExpected('CODE'),
    ERROR_WORDS.imageTrailerExpected('BOOT'),
  ],
  imageEncodedExpected: () => [ERROR_WORDS.imageEncodedExpected()],
  imageDestination: () => [ERROR_WORDS.imageDestination()],
  imageBackupRequired: () => [ERROR_WORDS.imageBackupRequired()],
  imageFileSize: () => [ERROR_WORDS.imageFileSize()],
  imageFormat: () => [ERROR_WORDS.imageFormat()],
  imageType: () => [ERROR_WORDS.imageType()],
  imageEncodeSize: () => [ERROR_WORDS.imageEncodeSize()],
  variantSize: () => [ERROR_WORDS.variantSize('1', 128), ERROR_WORDS.variantSize('2', 64)],
  usbDisconnected: () => [ERROR_WORDS.usbDisconnected()],
  usbTimeout: () => [ERROR_WORDS.usbTimeout()],
  usbHeaderTooLong: () => [ERROR_WORDS.usbHeaderTooLong()],
  usbLineEnding: () => [ERROR_WORDS.usbLineEnding()],
  usbInterface: () => [ERROR_WORDS.usbInterface()],
  usbSessionStart: () => [ERROR_WORDS.usbSessionStart()],
  usbSessionSync: () => [ERROR_WORDS.usbSessionSync()],
  usbReadFailed: () => [ERROR_WORDS.usbReadFailed('stall')],
  usbUploadCancelled: () => [ERROR_WORDS.usbUploadCancelled()],
  usbWriteFailed: () => [ERROR_WORDS.usbWriteFailed(512, 16384, 'babble')],
  usbReadTimeout: () => [ERROR_WORDS.usbReadTimeout('dump-firmware', 4096, 65024)],
  commandLine: () => [ERROR_WORDS.commandLine()],
  downloadMissingCrc: () => [ERROR_WORDS.downloadMissingCrc()],
  downloadHeader: () => [ERROR_WORDS.downloadHeader()],
  downloadCrcAt: () => [ERROR_WORDS.downloadCrcAt('14030000')],
  downloadCrcFor: () => [ERROR_WORDS.downloadCrcFor('dump-firmware')],
  downloadReadCommand: () => [ERROR_WORDS.downloadReadCommand()],
  flashCrcReply: () => [ERROR_WORDS.flashCrcReply()],
  appVersionReply: () => [ERROR_WORDS.appVersionReply()],
  uploadCommand: () => [ERROR_WORDS.uploadCommand()],
  uploadSize: () => [ERROR_WORDS.uploadSize()],
  flashMapUnexpected: () => [ERROR_WORDS.flashMapUnexpected()],
  flashMapInvalid: () => [ERROR_WORDS.flashMapInvalid()],
  blockFileSize: () => [ERROR_WORDS.blockFileSize()],
  blockActiveReadOnly: () => [ERROR_WORDS.blockActiveReadOnly()],
  blockIncomplete: () => [ERROR_WORDS.blockIncomplete()],
  writeDisconnected: () => [ERROR_WORDS.writeDisconnected()],
  writeUnlockFailed: () => [ERROR_WORDS.writeUnlockFailed()],
  writeNotReady: () => [ERROR_WORDS.writeNotReady()],
  writeNotAcknowledged: () => [ERROR_WORDS.writeNotAcknowledged()],
  writeUploadCrc: () => [ERROR_WORDS.writeUploadCrc('14030000')],
  writeUnconfirmed: () => [
    ERROR_WORDS.writeUnconfirmed('14030000', '1a2b3c4d', coded),
    ERROR_WORDS.writeUnconfirmed('14030000', '1a2b3c4d', plain),
  ],
  writeVerifyFailed: () => [ERROR_WORDS.writeVerifyFailed('14030000', '1a2b3c4d', '00000000')],
  bootLayoutWrite: () => [ERROR_WORDS.bootLayoutWrite()],
  restoreFileSize: () => [ERROR_WORDS.restoreFileSize()],
  restoreIncomplete: () => [ERROR_WORDS.restoreIncomplete()],
  restoreBootLayout: () => [ERROR_WORDS.restoreBootLayout()],
  restoreStopped: () => [
    ERROR_WORDS.restoreStopped('14050000', 3, 12, coded),
    ERROR_WORDS.restoreStopped(
      '14050000',
      0,
      1,
      new DeviceError(ERROR_WORDS.blockActiveReadOnly()),
    ),
    ERROR_WORDS.restoreStopped('14050000', 3, 12, 'not an Error'),
  ],
  backupBootLayout: () => [ERROR_WORDS.backupBootLayout()],
  backupHeaderBlank: () => [ERROR_WORDS.backupHeaderBlank()],
  patchBytes: () => [ERROR_WORDS.patchBytes()],
  patchEditMismatch: () => [ERROR_WORDS.patchEditMismatch('0x88C2')],
  patchDecodedMismatch: () => [ERROR_WORDS.patchDecodedMismatch('14030000')],
  patchChanged: () => [ERROR_WORDS.patchChanged()],
  patchShaFailed: () => [ERROR_WORDS.patchShaFailed()],
  patchChangedBeforeBackup: () => [ERROR_WORDS.patchChangedBeforeBackup()],
  patchChangedDuringConfirm: () => [ERROR_WORDS.patchChangedDuringConfirm()],
  patchVerifyFailed: () => [ERROR_WORDS.patchVerifyFailed('14030000')],
  patchUnavailable: () => [ERROR_WORDS.patchUnavailable()],
  settingsEmpty: () => [ERROR_WORDS.settingsEmpty()],
  settingsLayout: () => [ERROR_WORDS.settingsLayout()],
  settingsSelect: () => [ERROR_WORDS.settingsSelect()],
};

const PROGRESS_SAMPLES: Record<keyof typeof PROGRESS_WORDS, () => CoreMessage[]> = {
  readingBlock: () => [PROGRESS_WORDS.readingBlock(1, 64, '14000000')],
  writingBlock: () => [PROGRESS_WORDS.writingBlock(3, 12, '14030000')],
  decoding: () => [PROGRESS_WORDS.decoding('firmware'), PROGRESS_WORDS.decoding('main-bootloader')],
  decodingSettings: () => [PROGRESS_WORDS.decodingSettings()],
};

const RESULT_SAMPLES: Record<keyof typeof RESULT_WORDS, () => CoreMessage[]> = {
  cancelled: () => [RESULT_WORDS.cancelled()],
  skippedApp: () => [RESULT_WORDS.skippedApp('14360000')],
  allMatch: () => [RESULT_WORDS.allMatch(RESULT_WORDS.skippedApp('14360000'))],
  written: () => [RESULT_WORDS.written(63, 64, RESULT_WORDS.skippedApp('14360000'))],
  readFailed: () => [
    RESULT_WORDS.readFailed('firmware', new DeviceError('error: image validation 0x00000202')),
    RESULT_WORDS.readFailed('main-bootloader', coded),
  ],
  readSettingsFailed: () => [
    RESULT_WORDS.readSettingsFailed(new DeviceError(ERROR_WORDS.settingsEmpty())),
    RESULT_WORDS.readSettingsFailed(plain),
  ],
  plainAdded: () => [RESULT_WORDS.plainAdded('3.10.1.25')],
  plainUnknown: () => [RESULT_WORDS.plainUnknown()],
  plainFailed: () => [RESULT_WORDS.plainFailed()],
};

/** The errors a real call throws, caught: the sentence the page gets from `errorCoreMessage`. */
function thrown(operation: () => unknown): CoreMessage[] {
  try {
    operation();
  } catch (error) {
    const message = errorCoreMessage(error);
    expect(message?.text).toBe((error as Error).message);
    return message === undefined ? [] : [message];
  }
  throw new Error('expected a throw');
}

function samples(): CoreMessage[] {
  const out: CoreMessage[] = [];
  for (const table of [ERROR_SAMPLES, PROGRESS_SAMPLES, RESULT_SAMPLES]) {
    for (const make of Object.values(table)) out.push(...make());
  }
  /* the firmware options: every option, effect and note the data may name, every real variant's words */
  out.push(...PATCH_WORDS.known.options.map(PATCH_WORDS.option), ...PATCH_WORDS.known.effects.map(PATCH_WORDS.effect));
  out.push(...PATCH_WORDS.known.notes.map(PATCH_WORDS.note));
  for (const kind of ['fps', 'seconds', 'captures'] as const) out.push(PATCH_WORDS.stock(PATCH_WORDS.choice(kind, '2')));
  out.push(PATCH_WORDS.choice('captures', '1'), PATCH_WORDS.testedCamera('HT-201'), PATCH_WORDS.untested());
  out.push(PATCH_WORDS.unavailable(), PATCH_WORDS.testedEmulator(), PATCH_WORDS.testedBoth('HT-201'));
  for (const firmware of Object.values(firmwareTable)) {
    out.push(variantSummary(firmware, 'stock'));
    for (const variant of firmware.variants) {
      out.push(variantSummary(firmware, variant.key), testStatus(variant));
      out.push(...describeVariant(firmware, variant).map((line) => line.message));
    }
  }
  /* real throw sites, to prove the errors carry what the builders make */
  out.push(...thrown(() => flashAddress('xyz')));
  out.push(...thrown(() => flashAddress('0x14000001')));
  out.push(...thrown(() => imageBlock('firmware', new Uint8Array(16).fill(0xff))));
  out.push(...thrown(() => imageBlock('1', new Uint8Array(100))));
  out.push(
    ...thrown(() =>
      editFirmware(new Uint8Array(4), [{ offset: '0x88C2', before: 'aa', after: 'bb' }], false),
    ),
  );
  const all: CoreMessage[] = [];
  out.forEach((message) => {
    walk(message, all);
  });
  return all;
}

const all = samples();

describe('the core namespace', () => {
  it('renders every sample in English exactly as host/shared says it', () => {
    for (const message of all) {
      expect({ code: message.code, text: coreText(message, tEnglish) }).toEqual({
        code: message.code,
        text: message.text,
      });
    }
  });

  it('has a template for every code host/shared gives, and a sample for every template', () => {
    const produced = new Set(all.map((message) => message.code));
    const templates = new Set(Object.keys(en.core));
    expect([...produced].filter((code) => !templates.has(code))).toEqual([]);
    expect([...templates].filter((code) => !produced.has(code))).toEqual([]);
  });

  it('names the image targets as imageTargets does', () => {
    for (const [id, name] of Object.entries(TARGET_NAMES)) {
      expect(imageTargets[id]?.name).toBe(name);
    }
    expect(Object.keys(TARGET_NAMES).sort()).toEqual(Object.keys(imageTargets).sort());
  });

  /**
   * The case selectors in one language's core templates that cannot work: a case that is not one of
   * `CASES`, or a case on a param that the samples do not always pass as a name.
   */
  function coreCaseProblems(language: string, core: NamespaceMessages): string[] {
    /* Per code, the params a sample passes as an image target or a list of them; a param no sample passes
     * as a name (a count, a hex value) takes no case. */
    const names = new Map<string, Set<string>>();
    /* Per code, the params some sample passes as a sentence or a phrase, not a name: a case there would be
     * dropped, so it is a problem too. An empty list says nothing in any case, so it does not count. */
    const notNames = new Map<string, Set<string>>();
    for (const message of all) {
      for (const [param, value] of Object.entries(message.params)) {
        if (typeof value !== 'object') continue;
        if (coreNameOf(value) !== null) {
          names.set(message.code, (names.get(message.code) ?? new Set()).add(param));
        } else if (!('list' in value && value.list.length === 0)) {
          notNames.set(message.code, (notNames.get(message.code) ?? new Set()).add(param));
        }
      }
    }
    const problems: string[] = [];
    for (const [code, message] of Object.entries(core)) {
      const forms = typeof message === 'string' ? [message] : Object.values(message);
      for (const form of forms) {
        for (const [whole, param = '', gramCase] of form.matchAll(PLACEHOLDER)) {
          if (gramCase === undefined) continue;
          const id = `${language} core:${code}`;
          if (!isGrammaticalCase(gramCase)) problems.push(`${id}: ${whole} is not a case`);
          else if (names.get(code)?.has(param) !== true)
            problems.push(`${id}: ${whole}, but {${param}} is not a name`);
          else if (notNames.get(code)?.has(param) === true)
            problems.push(`${id}: ${whole}, but {${param}} is not always a name`);
        }
      }
    }
    return problems;
  }

  it('lets a translation put a case only on a param core passes as a name', async () => {
    const problems: string[] = [];
    for (const language of LANGUAGES) {
      const dict = await language.load();
      problems.push(...coreCaseProblems(language.code, dict.core));
    }
    expect(problems).toEqual([]);
  });

  it('checks the local cases (Hungarian, Estonian) the same way', () => {
    const core: NamespaceMessages = {
      ...en.core,
      'progress.decoding': '{target:ine} dekódolása',
      'image.settingsBlock': en.core['image.settingsBlock'].replace('{target}', '{target:ill}'),
      'result.allMatch': en.core['result.allMatch'].replace('{skipped}', '{skipped:com}'),
      'result.cancelled': '{target:voc}',
    };
    expect(coreCaseProblems('hu', core).sort()).toEqual([
      'hu core:result.allMatch: {skipped:com}, but {skipped} is not a name',
      'hu core:result.cancelled: {target:voc} is not a case',
    ]);
  });
});

describe('coreText', () => {
  /** A translate that shows the key and params it was given. */
  const said = (value: AnyParam): string =>
    typeof value !== 'object'
      ? String(value)
      : 'name' in value
        ? show(value.name, value.params)
        : '?';
  const show = (key: string, params?: Readonly<Record<string, AnyParam>>): string =>
    `${key}(${Object.entries(params ?? {})
      .map(([name, value]) => `${name}=${said(value)}`)
      .join(',')})`;
  const shown = show as unknown as Translate;

  it('translates the message and each param with the translate it is given', () => {
    expect(coreText(PROGRESS_WORDS.decoding('firmware-2'), shown)).toBe(
      'core:progress.decoding(target=common:target.firmwareInSentence(number=2))',
    );
    expect(coreText(RESULT_WORDS.readFailed('main-bootloader', coded), shown)).toBe(
      'core:read.failed(target=common:target.mainBootloader(),error=core:usb.timeout())',
    );
    expect(coreText(ERROR_WORDS.restoreStopped('14050000', 1, 2, plain), shown)).toBe(
      'core:restore.stopped(addr=14050000,index=1,total=2,error=Failed to execute transferIn on USBDevice)',
    );
  });

  it('shows a plain string, an unknown code and nothing as they are', () => {
    expect(coreText('stored English', shown)).toBe('stored English');
    expect(coreText({ code: 'no.such.code', params: {}, text: 'English' }, shown)).toBe('English');
    expect(coreText(null, shown)).toBe('');
    expect(coreTexts(undefined, ['a', 'b'], shown)).toEqual(['a', 'b']);
    /* the message at the same place, while it still says that English; else the English */
    expect(
      coreTexts([RESULT_WORDS.cancelled(), 'b'], ['Cancelled. No blocks written.', 'b'], shown),
    ).toEqual(['core:result.cancelled()', 'b']);
    expect(coreTexts([RESULT_WORDS.cancelled()], ['changed'], shown)).toEqual(['changed']);
  });

  it('joins a list and capitalises a param as the English does', () => {
    const list = coreMessage(
      'result.allMatch',
      { skipped: listParam([targetParam('firmware'), targetParam('main-bootloader')], 'commaAnd') },
      'x',
    );
    expect(coreText(list, tEnglish)).toContain('firmware 1 and main bootloader');
    const capital = coreMessage(
      'result.allMatch',
      { skipped: capitalParam(targetParam('1')) },
      'x',
    );
    expect(coreText(capital, tEnglish)).toContain('Settings variant 1');
  });
});

describe('recordedCoreText (a saved run file)', () => {
  it('shows the recorded message, or the stored English of an old or damaged file', () => {
    const message = RESULT_WORDS.cancelled();
    expect(recordedCoreText(message, 'old English')).toBe(message.text);
    expect(recordedCoreText(undefined, 'old English')).toBe('old English');
    expect(recordedCoreText({ code: 'result.cancelled' }, 'old English')).toBe('old English');
    expect(
      recordedCoreText({ code: 'result.cancelled', params: { x: {} }, text: 'x' }, 'old English'),
    ).toBe('old English');
    expect(recordedCoreText(undefined, undefined)).toBeUndefined();
  });
});

describe('errors', () => {
  it('carry the message of the sentence they say, and only while it says the same English', () => {
    expect(errorCoreMessage(coded)).toEqual(ERROR_WORDS.usbTimeout());
    expect(errorCoreMessage(plain)).toBeUndefined();
    expect(errorCoreMessage('text')).toBeUndefined();
    expect(errorParam(coded)).toEqual(ERROR_WORDS.usbTimeout());
    expect(errorParam(plain)).toBe(plain.message);
    expect(errorParam('text')).toBe('text');
    expect(new DeviceError('error: image validation').coreMessage).toBeUndefined();
  });
});

describe('the source of host/shared', () => {
  const sharedDir = resolve(import.meta.dirname, '../../shared');
  const browserDir = resolve(import.meta.dirname, '..');
  const read = (dir: string, pattern: RegExp) =>
    readdirSync(dir)
      .filter((file) => pattern.test(file))
      .map((file) => ({ file, source: readFileSync(resolve(dir, file), 'utf8') }));
  const shared = read(sharedDir, /\.ts$/);
  const words = shared.find(({ file }) => file === 'words.ts')?.source ?? '';

  it('has a sample for every code words.ts makes', () => {
    const written = [...words.matchAll(/coreMessage\(\s*"([^"]+)"/g)].map((match) => match[1]);
    expect(written.length).toBeGreaterThan(50);
    const produced = new Set(all.map((message) => message.code));
    expect(written.filter((code) => !produced.has(code ?? ''))).toEqual([]);
  });

  it('uses every builder of words.ts', () => {
    const users = [
      ...shared.filter(({ file }) => file !== 'words.ts'),
      ...read(browserDir, /\.tsx?$/),
    ]
      .map(({ source }) => source)
      .join('\n');
    const unused: string[] = [];
    for (const table of ['ERROR_WORDS', 'PROGRESS_WORDS', 'RESULT_WORDS']) {
      const body = words.slice(words.indexOf(`export const ${table}`));
      const block = body.slice(0, body.indexOf('\n};'));
      for (const [, builder] of block.matchAll(/^ {4}(\w+): /gm)) {
        if (!new RegExp(`${table}\\.${builder}\\b`).test(users)) unused.push(`${table}.${builder}`);
      }
    }
    expect(unused).toEqual([]);
  });

  it('throws no sentence of its own: every error says a builder of words.ts', () => {
    const bare = shared
      // The USB transfer diagnostic also serves the CLI and reports protocol details in English.
      .filter(({ file }) => file !== 'words.ts' && file !== 'usb-transfer-clr.ts')
      .flatMap(({ file, source }) =>
        [...source.matchAll(/new (?:Error|\w+Error|TransferTimeout|UploadMismatch)\(\s*["`]/g)].map(
          () => file,
        ),
      );
    expect(bare).toEqual([]);
  });
});
