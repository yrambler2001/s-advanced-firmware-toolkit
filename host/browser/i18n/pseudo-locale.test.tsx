/**
 * The pre-translation audit: the page rendered in a pseudo language
 * (./test-pseudo.ts: every English entry with accented letters, `⟦…⟧`), and
 * every text node and every `title`, `aria-label`, `placeholder` and `alt`
 * read back. Text a dictionary gave holds no ASCII letter; ASCII words that
 * are left came from somewhere else: a hard-coded string, a core sentence with
 * no message, a stored English error. They fail here, unless STAYS_ENGLISH
 * says why they stay English on purpose (hex, versions, file names, names of
 * products and programs; the USB console's log is skipped).
 *
 * The page is the real one: `main.tsx` is imported into a jsdom page (its own
 * `useConsole`, tabs, dialogs), and the device is the Electron harness's mock
 * board (host/tests/snapshot-board.cjs) behind a fake `navigator.usb`. A few
 * calls the mock cannot serve (an image write, a patch, identifying the
 * firmware) are replaced on `App11.prototype`, to reach the question the page
 * asks around them. What no state here reaches (the language menu opened,
 * a live board's own errors, the browser's own error text) is listed in
 * README.md, "Checking a language by hand".
 */

import { createRequire } from 'node:module';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type * as LanguagesModule from './languages';

vi.mock('./languages', async (importOriginal) => {
  const actual = await importOriginal<typeof LanguagesModule>();
  const { en } = await import('./locales/en');
  const { pseudoDictionary } = await import('./test-pseudo');
  const pseudo = pseudoDictionary(en);
  return {
    ...actual,
    LANGUAGES: [
      /* The real Polish, once it exists, steps aside: its words would read as leftover English. */
      ...actual.LANGUAGES.filter((language) => language.code !== 'pl'),
      /* `pl`, so the plural rules pick among one, few, many and other. */
      { code: 'pl', name: '⟦Ƥšéüðö Б⟧', load: () => Promise.resolve(pseudo) },
    ],
  };
});

import { LANGUAGES } from './languages';
import { en } from './locales/en';
import { pseudoText } from './test-pseudo';
import { patchOptions } from '../../shared/patches.ts';

type Shared = typeof import('../../shared/index.ts');
type FakeBoard = { productId: number; flash: Uint8Array; commands: string[] };

/* ------------------------------------------------------------------------ */
/* What stays English on purpose. Each entry is removed from the text before
 * the check; keep them narrow, and give every one its reason. */

/** Text matched exactly, longest first, so a name inside a longer one does not split it. */
/** The line under Read: the read's sentence, then the plain-LPC4330 images' one, as `commands:read.withPlain` joins them. */
function withPlain(read: 'read.done' | 'read.partial', plain: 'read.plainUnknown' | 'read.plainFailed'): string {
  return pseudoText(en.commands['read.withPlain'])
    .replace('{result}', pseudoText(en.commands[read]))
    .replace('{plain}', pseudoText(en.core[plain]));
}

function exactly(names: readonly string[]): RegExp {
  const escaped = [...names]
    .sort((a, b) => b.length - a.length)
    .map((name) => name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'));
  return new RegExp(`(?<![A-Za-z])(?:${escaped.join('|')})(?![A-Za-z])`, 'g');
}

const STAYS_ENGLISH: readonly { readonly pattern: RegExp; readonly why: string }[] = [
  {
    pattern: exactly(LANGUAGES.map((language) => language.name)),
    why: "the switcher's language names, each in its own language",
  },
  {
    pattern: /[^\s"'(),:;“”]*\.(?:bin|zip|json|txt|md)\b/g,
    why: 'file names the page saves, reads or names (backup-flash-….bin, read-….zip, a chosen file)',
  },
  { pattern: /\b0x[0-9A-Fa-f]+\b/g, why: 'hex: addresses, status words' },
  { pattern: /\bcafe:[0-9a-f]{4}\b/g, why: 'USB ids the page names (cafe:4101, cafe:4111)' },
  { pattern: /\b[0-9A-Fa-f]{8,}\b/g, why: 'CRCs and SHA-256 digests, as hex' },
  {
    pattern: exactly(
      Object.values(patchOptions).flatMap((entry) =>
        Object.values(entry.tests ?? {}).flatMap((status) => (status.camera ? [status.camera] : [])),
      ),
    ),
    why: 'the camera a variant was tested on (`HT-18 bench board`, host/shared patch-options.json `tests`): data',
  },
  {
    pattern: /\b\d+(?:\.\d+){2,3}\b/g,
    why: 'firmware versions (`3.10.1.25`): data, the CLI prints them too',
  },
  { pattern: /\bLPC4330\b/g, why: 'the chip: the heading and its name in a sentence' },
  {
    pattern: exactly(['WebUSB', 'Chrome', 'Edge', 'Android', 'HTTPS', 'USB', 'macOS', 'Windows', 'Linux']),
    why: 'names of technologies and programs',
  },
  {
    pattern: /\bUnexpected command: [\w-]+/g,
    why: "what the mock board throws for a command it does not serve: an error with no code shows as it is (README, 'What stays English')",
  },
  {
    pattern: /\berror: [a-z]+(?: [a-z]+)*/g,
    why: 'what the device itself replies (`error: image validation 0x…`) shows as it is inside a translated sentence',
  },
  { pattern: exactly(['yrambler2001']), why: "the author's handle (`app:header.byline`'s param)" },
  {
    pattern: exactly(['TX', 'RX']),
    why: "the USB console's traffic counters, as its log rows say TX and RX",
  },
  {
    pattern: /\b(?:KiB|MiB|KB|MB)\b/g,
    why: 'units: the English says KiB/MiB, a language writes KB/MB (README)',
  },
  /* Not text for a reader, so `exactly()` is kept off these: */
  { pattern: /\bB\b/g, why: 'the byte unit of the traffic counters' },
];

/** A text with every STAYS_ENGLISH match taken out. */
function withoutAllowed(text: string): string {
  return STAYS_ENGLISH.reduce((rest, { pattern }) => rest.replace(pattern, ' '), text);
}

/** ASCII words of two letters or more: what a dictionary entry never leaves. */
const ENGLISH_WORD = /[A-Za-z]{2,}/;

/*
 * Left out of the walk, each for its reason:
 * - the USB console's log (`role="log"`): its lines stay English (README, "What stays English");
 * - `.identity`: "WebUSB bulk VID PID", the identity line of the board, a technical term kept as it is;
 * - `.brand strong`: the app's own name, `app`;
 * - `.language-name`: the switcher's pill shows the language's own name;
 * - `.letters-label`, `.letters-counts`: a capture letter row's label and counts, data from the firmware work
 *   (host/shared patch-options.json `letters`), in English like the docs and `app patch list --letters`;
 * - script, style: not text.
 */
const SKIPPED =
  '[role="log"], .identity, .brand strong, .platform-notes pre, .letters-label, .letters-counts, script, style';
const ATTRIBUTES = ['title', 'aria-label', 'placeholder', 'alt'] as const;

/** Every text a reader meets in `root` that still has English in it, with where it was. */
function leftovers(root: ParentNode, where: string): string[] {
  const found: string[] = [];
  const check = (text: string, at: string): void => {
    const trimmed = text.replace(/\s+/g, ' ').trim();
    if (trimmed === '' || !ENGLISH_WORD.test(withoutAllowed(trimmed))) return;
    found.push(`${where} ${at}: ${JSON.stringify(trimmed)}`);
  };
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
  for (let node = walker.nextNode(); node !== null; node = walker.nextNode()) {
    const parent = node.parentElement;
    if (parent === null || parent.closest(SKIPPED) !== null) continue;
    check(node.textContent ?? '', `<${parent.tagName.toLowerCase()}>`);
  }
  for (const element of root.querySelectorAll<HTMLElement>(
    ATTRIBUTES.map((name) => `[${name}]`).join(','),
  )) {
    if (element.closest(SKIPPED) !== null) continue;
    for (const name of ATTRIBUTES) {
      const value = element.getAttribute(name);
      if (value !== null) check(value, `[${name}]`);
    }
  }
  return found;
}

/* ------------------------------------------------------------------------ */
/* The page, with a fake USB behind it. */

const require = createRequire(import.meta.url);
const { snapshotBoard } = require('../../tests/snapshot-board.cjs') as {
  snapshotBoard: (checksum: (data: Uint8Array) => string, productId?: number) => FakeBoard;
};

interface Environment {
  /** Whether the page is in a secure context with `navigator.usb`. */
  readonly usb?: boolean;
  readonly secure?: boolean;
  /** The board the browser's chooser hands out. */
  readonly bootloader?: boolean;
}

interface Page {
  readonly shared: Shared;
  readonly board: FakeBoard;
}

/** Everything the audit found, over every state of the test. */
let problems: string[] = [];
let spies: { mockRestore: () => void }[] = [];

function expectNone(): void {
  expect([...new Set(problems)], 'text left in English in the pseudo language').toEqual([]);
}

/** Records what is left in English on the page now (dialogs included), and in `document.title`. */
function audit(where: string): void {
  problems.push(...leftovers(document.body, where));
  if (ENGLISH_WORD.test(withoutAllowed(document.title))) {
    problems.push(`${where} document.title: ${JSON.stringify(document.title)}`);
  }
}

/**
 * jsdom has no modal dialogs (`showModal`), no object URLs, and an anchor's `click()` would try to
 * navigate: the page's own calls to them need an answer.
 */
function patchDom(): void {
  const dialog = HTMLDialogElement.prototype as unknown as Record<string, unknown>;
  dialog.showModal = function showModal(this: HTMLDialogElement) {
    this.setAttribute('open', '');
  };
  dialog.close = function close(this: HTMLDialogElement, value?: string) {
    if (value !== undefined) this.returnValue = value;
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
  URL.createObjectURL = () => 'blob:pseudo';
  URL.revokeObjectURL = () => undefined;
  HTMLAnchorElement.prototype.click = () => undefined;
}

/**
 * Opens a fresh page: the modules are loaded again so `supported` (session.ts, decided when the module loads)
 * reads this environment, then the pseudo language is switched on.
 */
async function open({
  usb = true,
  secure = true,
  bootloader = false,
}: Environment = {}): Promise<Page> {
  vi.resetModules();
  patchDom();
  document.body.innerHTML = '<div id="root"></div>';
  document.title = '';
  Object.defineProperty(window, 'isSecureContext', { value: secure, configurable: true });
  const shared = await import('../../shared/index.ts');
  const board = snapshotBoard(
    shared.crc32,
    bootloader ? shared.bootloaderProductId : shared.productId,
  );
  Object.defineProperty(navigator, 'usb', {
    value: usb
      ? {
          requestDevice: () => Promise.resolve(board),
          addEventListener: () => undefined,
          removeEventListener: () => undefined,
        }
      : undefined,
    configurable: true,
  });
  await import('@/main');
  const store = await import('./store');
  await store.setLanguage('pl');
  await until(
    () => document.getElementById('connect') !== null && document.documentElement.lang === 'pl',
  );
  return { shared, board };
}

const IDLE = pseudoText(en.shared['activity.idle']);

function element<T extends Element = HTMLElement>(selector: string): T {
  const found = document.querySelector<T>(selector);
  if (found === null) throw new Error(`the page has no ${selector}`);
  return found;
}

/** Lets timers and React's scheduler run. The page is not under `act`: its state arrives as it would in a browser. */
function tick(ms = 5): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function until(predicate: () => boolean, ms = 20_000): Promise<void> {
  const deadline = Date.now() + ms;
  while (!predicate()) {
    if (Date.now() > deadline) {
      const where = ['#notice', '#activity', '#log'].map(
        (id) => `${id}: ${document.querySelector(id)?.textContent?.slice(-300) ?? '-'}`,
      );
      throw new Error(`timed out waiting for ${predicate.toString()}\n${where.join('\n')}`);
    }
    await tick();
  }
}

async function idle(): Promise<void> {
  await tick();
  await until(() => document.getElementById('activity')?.textContent === IDLE);
}

async function press(selector: string): Promise<void> {
  element<HTMLButtonElement>(selector).click();
  await tick();
}

async function openTab(id: string): Promise<void> {
  await press(`nav [aria-controls="${id}"]`);
}

async function connect(): Promise<void> {
  await press('#connect');
  await until(() => element('#status').textContent === pseudoText(en.app['status.connected']));
  await idle();
}

/** Types a line into the USB console's prompt and sends it. */
async function command(text: string): Promise<void> {
  element<HTMLInputElement>('#command').value = text;
  element('#prompt').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await tick();
}

/** Puts `file` in the form's file input and submits the form. */
async function submitFile(form: string, file: File): Promise<void> {
  const box = element<HTMLFormElement>(form);
  Object.defineProperty(box.querySelector('input[type="file"]'), 'files', {
    value: [file],
    configurable: true,
  });
  box.dispatchEvent(new Event('submit', { bubbles: true, cancelable: true }));
  await tick();
}

async function choose(selector: string, value: string): Promise<void> {
  const select = element<HTMLSelectElement>(selector);
  select.value = value;
  select.dispatchEvent(new Event('change', { bubbles: true }));
  await tick();
}

/** Waits for the confirm dialog, audits the page with it open, answers it. */
async function question(where: string, answer: 'ok' | 'cancel' = 'cancel'): Promise<void> {
  const dialog = element<HTMLDialogElement>('#confirm');
  await until(() => dialog.hasAttribute('open'));
  await tick();
  audit(where);
  dialog.close(answer);
  await tick();
}

function file(name: string, size: number): File {
  return new File([new Uint8Array(size)], name);
}

beforeEach(() => {
  (globalThis as unknown as { IS_REACT_ACT_ENVIRONMENT: boolean }).IS_REACT_ACT_ENVIRONMENT = false;
  problems = [];
  spies = [];
});

afterEach(() => {
  for (const spy of spies) spy.mockRestore();
  document.body.innerHTML = '';
});

describe('the audit itself', () => {
  it('flags English and passes a dictionary entry, a hex value and a file name', () => {
    const page = document.createElement('div');
    page.innerHTML =
      '<p>Write the block</p><p>⟦Ŵřîţé Б⟧ 0x14030000 cafe:4101 3.8.1.24 8->32 backup-flash-2026.bin</p><button title="Copy log">⟦Çöþý Б⟧</button>';
    expect(leftovers(page, 'control')).toEqual([
      'control <p>: "Write the block"',
      'control [title]: "Copy log"',
    ]);
  });
});

describe('the page in the pseudo language', { timeout: 60_000 }, () => {
  it('the shell with no device, and the notices a click or a typed line makes', async () => {
    await open();
    audit('no device');
    expect(document.documentElement.lang).toBe('pl');
    expect(document.querySelectorAll('nav button')).toHaveLength(6);
    for (const id of ['commands', 'images', 'settings', 'flash', 'patch', 'bootloader']) {
      await openTab(id);
      audit(`no device, ${id} tab`);
    }
    /* Reset and boot-firmware say "connect first"; a bad flash offset is a core sentence. */
    await openTab('commands');
    await command('reset');
    expect(element('#notice').textContent).toContain(
      pseudoText(en.commands['notice.connectFirst']),
    );
    audit('notice: connect first');
    await command('read zz');
    audit('notice: core flash.address.invalid');
    await command('crc 14000001');
    audit('notice: core flash.address.range');
    expect(element('#notice').textContent).not.toBe('');
    await command('encode-settings 2');
    audit('encode-settings');
    await command('nonsense');
    audit('unknown command');
    expectNone();
  });

  it('an unsupported browser: no WebUSB, and an insecure address', async () => {
    await open({ usb: false });
    audit('no WebUSB');
    expect(element('#notice').textContent).toContain(pseudoText(en.shared['unsupported.noWebusb']));
    expectNone();
    problems = [];
    await open({ usb: false, secure: false });
    audit('insecure');
    expect(element('#notice').textContent).toContain(pseudoText(en.shared['unsupported.insecure']));
    expectNone();
  });

  it('the connected app, a quick read with its progress lines, and the settings it detected', async () => {
    const { shared } = await open();
    await connect();
    expect(element('#status').textContent).toBe(pseudoText(en.app['status.connected']));
    audit('connected');
    /* The real read, its progress lines recorded: each is a core message the page says in the language in use. */
    const { coreText } = await import('@/lib/core-text');
    const { App11 } = shared;
    const real = App11.prototype.readSnapshot;
    const codes = new Set<string>();
    spies.push(
      vi.spyOn(App11.prototype, 'readSnapshot').mockImplementation(function (
        this: InstanceType<typeof App11>,
        progress,
      ) {
        return real.call(this, (text, message) => {
          if (message !== undefined) {
            codes.add(message.code);
            problems.push(
              ...leftovers(
                document.createRange().createContextualFragment(`<p>${coreText(message)}</p>`),
                'read progress',
              ),
            );
          }
          progress?.(text, message);
        });
      }),
    );
    await command('read');
    await idle();
    expect([...codes].sort()).toEqual([
      'progress.decoding',
      'progress.decodingSettings',
      'progress.readingBlock',
    ]);
    audit('after the read');
    /* The mock board's firmware is not a known version: the line says so after the read's own sentence. */
    expect(element('#read-progress').textContent).toBe(withPlain('read.done', 'read.plainUnknown'));
    await openTab('settings');
    expect(element('#settings-result').textContent).not.toBe('');
    audit('settings detected');
    for (const id of ['commands', 'images', 'flash', 'patch', 'bootloader']) {
      await openTab(id);
      audit(`connected, ${id} tab`);
    }
    expectNone();
  });

  it('a read some parts of which failed', async () => {
    const { shared } = await open();
    await connect();
    const failed = shared.RESULT_WORDS.readFailed(
      'firmware',
      new shared.DeviceError('error: image validation 0x00000202'),
    );
    const settings = shared.RESULT_WORDS.readSettingsFailed(
      new shared.DeviceError(shared.ERROR_WORDS.settingsEmpty()),
    );
    spies.push(
      vi.spyOn(shared.App11.prototype, 'readSnapshot').mockResolvedValue({
        files: [['flash.bin', new Uint8Array(4)]],
        errors: [failed.text, settings.text],
        errorMessages: [failed, settings],
        variant: undefined,
        plain: shared.RESULT_WORDS.plainFailed(),
      }),
    );
    await command('read');
    await idle();
    expect(element('#read-progress').textContent).toBe(withPlain('read.partial', 'read.plainFailed'));
    audit('partial read');
    expectNone();
  });

  it('the questions: reset, boot firmware, a backup, a block, a restore, an image, a backed-up bootloader', async () => {
    const { shared, board } = await open();
    await connect();
    await press('[data-command="reset"]');
    await question('ask: reset');
    await idle();
    await press('[data-command="boot-firmware"]');
    await question('ask: boot firmware');
    await idle();

    /* Replace one block (the mock serves its flash map and CRC): the question, then the wrong size. */
    await openTab('flash');
    await choose('#block', '14010000');
    await submitFile('#block-form', file('replacement.bin', 65536));
    await question('ask: replace a block');
    await idle();
    await submitFile('#block-form', file('replacement.bin', 100));
    await idle();
    audit('notice: core write.fileSize');
    expect(element('#notice').textContent).not.toBe('');
    /* The first and the last flash block are the bootloader's: a second question after the first. */
    await choose('#block', '14000000');
    await submitFile(
      '#block-form',
      new File([new Uint8Array(65536).fill(0x77)], 'replacement.bin'),
    );
    await question('ask: replace the bootloader block', 'ok');
    await question('ask: boot review');
    await idle();

    /* Restore a whole flash: a file the size of the board's, one block changed. */
    const changed = new Uint8Array(board.flash);
    changed.fill(0x5a, 0x20000, 0x30000);
    await submitFile('#write-flash-form', new File([changed], 'restore.bin'));
    await question('ask: restore');
    await idle();
    expect(element('#flash-progress').textContent).toBe(
      pseudoText(en.core['result.cancelled'] as string),
    );
    audit('restore cancelled');
    await submitFile('#write-flash-form', file('short.bin', 100));
    await idle();
    audit('notice: core restore.fileSize');
    expect(element('#notice').textContent).not.toBe('');

    /* The calls the mock cannot serve: the question around them is the page's. */
    spies.push(
      vi
        .spyOn(shared.App11.prototype, 'writeImage')
        .mockImplementation(async (_target, _file, format, confirm, saveBackup) => {
          const details = { addr: '14030000', boot: true, crc: 'c0ffee00', name: 'Firmware 1' };
          await confirm({ ...details, trailer: format === 'encoded' ? null : '0x3fc0' });
          await saveBackup(['backup-0x14030000', new Uint8Array(4)]);
        }),
      vi
        .spyOn(shared.App11.prototype, 'backupBootloader')
        .mockImplementation(async (confirm, saveBackup) => {
          await confirm({ source: '14000000', addr: '143f0000', crc: 'c0ffee00' });
          await saveBackup(['backup-0x143f0000', new Uint8Array(4)]);
        }),
    );
    await openTab('images');
    await choose('#write-target', 'firmware');
    await choose('#write-image-format', 'plaintext');
    await submitFile('#write-image-form', file('image.bin', 4096));
    await question('ask: write an image, with a trailer', 'ok');
    await question('ask: review the boot block', 'ok');
    await question('ask: backup before a write');
    await idle();
    await choose('#write-image-format', 'encoded');
    await submitFile('#write-image-form', file('image.bin', 4096));
    await question('ask: write an image', 'ok');
    await question('ask: review the boot block (2)', 'ok');
    await question('ask: backup before a write (2)');
    await idle();
    await press('#backup-bootloader');
    await question('ask: back up the bootloader', 'ok');
    await question('ask: backup after the bootloader');
    await idle();
    await openTab('settings');
    await choose('#write-settings-format', 'encoded');
    await submitFile('#write-settings-form', file('settings.bin', 128));
    await question('ask: write settings', 'ok');
    await question('ask: review the boot block (settings)', 'ok');
    await question('ask: backup before a settings write');
    await idle();
    audit('settings write');
    expectNone();
  });

  it('the Patch tab: nothing identified, identified (stock, a variant, unknown), its options, the compare table and its questions', async () => {
    const { shared } = await open();
    await connect();
    await openTab('patch');
    audit('patch: not identified');
    const identify = vi.spyOn(shared.App11.prototype, 'identifyFirmware');
    spies.push(identify);
    const change = vi
      .spyOn(shared.App11.prototype, 'changeFirmwareVariant')
      .mockImplementation(async (_table, _version, _target, confirm, saveBackup) => {
        await confirm({
          addr: '14030000',
          boot: false,
          crc: 'c0ffee00',
          name: 'Firmware 1',
          trailer: null,
        });
        await saveBackup(['backup-0x14030000', new Uint8Array(4)]);
        return null;
      });
    spies.push(change);
    for (const [where, match] of [
      ['stock', { version: '14.12.1.24', variant: 'stock' }],
      ['variant', { version: '3.10.1.25', variant: 'rate=18,temp-every=0.5s' }],
      ['unknown', {}],
    ] as const) {
      identify.mockResolvedValue({ ...match, digest: 'ab'.repeat(32), length: 1000 } as never);
      await press('#identify-firmware');
      await idle();
      audit(`patch: ${where}`);
      if (where === 'unknown') continue;
      if (where === 'variant') {
        await press('[data-choice="temp-every=1s"]');
        audit('patch: another choice');
        await press('[data-choice="rate=14"]');
        audit('patch: a choice not available yet');
        await press('[data-choice="rate=18"]');
        await press('#patch-compare');
        audit('patch: the compare table');
        await press('#patch-compare-dialog form button');
        await press('#patch-restore');
        await question('ask: restore stock', 'ok');
        await question('ask: restore stock: backup');
        await idle();
        /* the backup question declined: the write stops, and the firmware is identified again */
        await press('#identify-firmware');
        await idle();
      }
      await press('#patch-apply');
      await question('ask: apply', 'ok');
      await question('ask: apply: backup');
      await idle();
    }
    expectNone();
  });

  it('the bootloader: connecting it, its tabs, starting the app and what comes after', async () => {
    const { shared } = await open({ bootloader: true });
    await openTab('bootloader');
    audit('bootloader: not connected');
    await press('#connect-bootloader');
    await idle();
    expect(element('#status').textContent).toBe(pseudoText(en.app['status.bootloader']));
    audit('bootloader connected');
    for (const id of ['commands', 'images', 'settings', 'flash', 'patch']) {
      await openTab(id);
      audit(`bootloader, ${id} tab`);
    }
    await command('ping');
    await openTab('bootloader');
    spies.push(
      vi.spyOn(shared.Bootloader.prototype, 'startApp').mockResolvedValue(undefined as never),
    );
    await press('#start-app');
    await question('ask: start the app', 'ok');
    await idle();
    audit('after starting the app');
    expect(element('#notice').textContent).not.toBe('');
    expectNone();
  });

  it('the core sentences no flow above reaches: results, progress lines and errors with their params', async () => {
    const { shared } = await open();
    const { coreText } = await import('@/lib/core-text');
    const { ERROR_WORDS, PROGRESS_WORDS, RESULT_WORDS, DeviceError, UsbError } = shared;
    const skipped = RESULT_WORDS.skippedApp('14360000');
    const messages = [
      PROGRESS_WORDS.writingBlock(3, 12, '14030000'),
      PROGRESS_WORDS.decoding('main-bootloader'),
      RESULT_WORDS.written(63, 64, skipped),
      RESULT_WORDS.allMatch(skipped),
      RESULT_WORDS.readFailed('firmware', new UsbError(ERROR_WORDS.usbTimeout())),
      RESULT_WORDS.readSettingsFailed(new DeviceError(ERROR_WORDS.settingsEmpty())),
      ERROR_WORDS.imageSettingsBlock('1', 128),
      ERROR_WORDS.imageSettingsBlock('2', 64),
      ERROR_WORDS.patchVerifyFailed('14030000'),
    ];
    for (const message of messages) {
      const shown = coreText(message);
      expect(shown, message.code).not.toBe(message.text);
      problems.push(
        ...leftovers(
          document.createRange().createContextualFragment(`<p>${shown}</p>`),
          message.code,
        ),
      );
    }
    expectNone();
  });

  it('a read that stops, and an error with no code, show their line and the error as it is', async () => {
    const { shared } = await open();
    await connect();
    spies.push(
      vi
        .spyOn(shared.App11.prototype, 'readSnapshot')
        .mockRejectedValue(new shared.DeviceError(shared.ERROR_WORDS.usbTimeout())),
    );
    await command('read');
    await idle();
    expect(element('#read-progress').textContent).toBe(pseudoText(en.commands['read.stopped']));
    audit('read stopped');
    spies.pop()?.mockRestore();
    /* The mock board throws for a command it does not serve: no code, so the notice is that text. */
    await press('[data-command="uptime"]');
    await idle();
    expect(element('#notice').textContent).toBe('Unexpected command: uptime');
    audit('error with no code');
    expectNone();
  });

  it('a failing USB call closes the session with a coded sentence', async () => {
    const { shared } = await open();
    await connect();
    spies.push(
      vi
        .spyOn(shared.App11.prototype, 'command')
        .mockRejectedValue(new shared.UsbError(shared.ERROR_WORDS.usbTimeout())),
    );
    await command('ping');
    await idle();
    audit('USB timeout');
    expect(element('#notice').textContent).not.toBe('');
    expectNone();
  });
});
