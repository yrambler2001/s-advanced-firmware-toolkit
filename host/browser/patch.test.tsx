/**
 * The Patch tab's options with and without a camera: the version on view, its controls, description,
 * letter rows and compare table render with no device; Apply is off until Identify finds a camera running
 * that version, with a line that says why; identifying switches the view to the camera's version.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { descriptionText, firmwareTable, lettersRate } from '../shared/index.ts';
import type { ConsoleProps } from './console.ts';
import { Patch } from './flash.tsx';

type Match = { version?: string; variant?: string; digest: string };
let root: Root;
let host: HTMLDivElement;

function model(match: Match | null, device = true): ConsoleProps['model'] {
  const noop = () => {};
  return {
    tab: 'patch', disabled: false, activity: 'Idle', device: device ? {} : null, match,
    showMatch: noop, keepMatch: noop, run: noop, ask: noop, backup: noop,
  } as unknown as ConsoleProps['model'];
}

async function show(match: Match | null, device = true) {
  await act(async () => root.render(<Patch model={model(match, device)} />));
}

const $ = <T extends Element = HTMLElement>(selector: string) => host.querySelector<T>(selector);
const $$ = (selector: string) => [...host.querySelectorAll<HTMLButtonElement>(selector)];
const viewed = () => $('.patch-options')?.getAttribute('data-version');
async function pick(version: string) {
  const select = $<HTMLSelectElement>('#patch-version')!;
  await act(async () => {
    select.value = version;
    select.dispatchEvent(new Event('change', { bubbles: true }));
  });
}

beforeEach(() => {
  localStorage.clear();
  host = document.createElement('div');
  document.body.append(host);
  root = createRoot(host);
});
afterEach(async () => {
  await act(async () => root.unmount());
  host.remove();
});

describe('the Patch tab without a camera', () => {
  it('shows 3.10.1.25 by default: the version buttons, its options, description, letters and compare table', async () => {
    await show(null, false);
    expect([...$<HTMLSelectElement>('#patch-version')!.options].map((option) => option.value)).toEqual([
      '3.8.1.24', '3.9.2.0', '3.10.1.25', '14.12.1.24',
    ]);
    expect(host.textContent).not.toMatch(/[Tt]ested|Measured|SDK|Stock capture timing/);
    expect($$('.letters-scroll')).toEqual([]);
    expect(viewed()).toBe('3.10.1.25');
    expect($$('[data-choice]').map((button) => button.dataset.choice)).toEqual([
      'rate=14', 'rate=18', 'temp-every=0.5s', 'temp-every=1s',
    ]);
    expect($('#patch-description')?.textContent).toMatch(/A picture every .* ms .* A temperature frame every/);
    expect($$('.letters').length).toBeGreaterThan(0);
    expect($$('#patch-compare-dialog tbody tr').map((row) => row.dataset.variant)).toEqual([
      'stock', 'rate=14,temp-every=0.5s', 'rate=14,temp-every=1s', 'rate=18,temp-every=0.5s', 'rate=18,temp-every=1s',
    ]);
    expect($$('#patch [data-action]').length).toBeGreaterThan(0);
    expect($$('#patch [data-action]:enabled')).toEqual([]);
    expect($('#patch-reason')?.textContent).toBe('Connect a camera and click Identify to apply.');
    expect($$('.camera-dot')).toEqual([]);
  });

  it('browses another version, choices included, and remembers it', async () => {
    await show(null, false);
    await pick('14.12.1.24');
    expect(viewed()).toBe('14.12.1.24');
    expect($$('#patch-compare-dialog tbody tr').length).toBe(9);
    await act(async () => $$('[data-choice="rate=32"]')[0].click());
    expect($$('[data-choice="rate=32"]')[0].getAttribute('aria-pressed')).toBe('true');
    expect($('#patch-description')?.textContent).toMatch(/about 0\.4 °C higher/);
    expect($('#patch-apply')?.hasAttribute('disabled')).toBe(true);
    await act(async () => root.unmount());
    root = createRoot(host);
    await show(null, false);
    expect(viewed()).toBe('14.12.1.24');
  });
});

describe('the Patch tab\'s words', () => {
  const intervals = () => $$('[data-choice^="temp-every="]').map((button) => button.textContent);
  it('names each interval button by the interval it gives at the chosen rate, as its description says', async () => {
    await show(null, false);
    expect(intervals()).toEqual(['0.5 s', '1 s']);
    await pick('14.12.1.24');
    expect(intervals()).toEqual(['0.6 s', '1.3 s']);
    expect($$('.patch-option small').map((small) => small.textContent)).toContain('stock: 0.6 s');
    await act(async () => $$('[data-choice="rate=32"]')[0].click());
    expect(intervals()).toEqual(['0.5 s', '1 s']);
    await act(async () => $$('[data-choice="rate=25"]')[0].click());
    await act(async () => $$('[data-choice="temp-from=1"]')[0].click());
    expect(intervals()).toEqual(['0.6 s', '1.2 s']);
    for (const button of $$('[data-choice^="temp-every="]')) {
      expect(button.title).toContain(`A temperature frame every ${button.textContent}`);
    }
  });

  it('keeps the timelines in the compare dialog: the main view points to it; plain labels, no engineering notes', async () => {
    await show(null, false);
    await pick('14.12.1.24');
    expect($$('#patch-description .letters, #patch-description .time-axis, #patch-description .letters-legend')).toEqual([]);
    expect($('#patch-compare')?.textContent).toBe('Compare all variants');
    expect($('#patch-compare-hint')?.textContent).toBe(
      'To see how each variant uses the sensor’s captures over time, open Compare all variants.',
    );
    expect($('#patch-compare-dialog .letters-legend')?.textContent).toBe(
      'PpictureTtemperature frameSshutter framepgoes into the next onecsensor adjustxunusedshutter closed',
    );
    expect(host.textContent).not.toMatch(/capture loop|captures a picture|\d P from|shutter:|One letter per capture/);
    const stock = $('#patch-compare-dialog tr[data-variant="stock"]')!;
    expect(stock.querySelector('th')?.textContent).toBe('Stock');
    expect(stock.querySelectorAll('.letters').length).toBe(1);
    const row = $('#patch-compare-dialog tr[data-variant="rate=32,temp-from=1,temp-every=1s"]')!;
    expect([...row.querySelectorAll('.c-opt, .c-num')].map((cell) => cell.textContent)).toEqual([
      '32 fps', '1 capture', '1 s', '31.2', '1.0', '+0.4 °C',
    ]);
    expect($$('#patch-compare-dialog p').length).toBe(0);
    await act(async () => row.querySelector<HTMLButtonElement>('.compare-more')!.click());
    expect($('#patch-compare-dialog .compare-detail')?.textContent).toMatch(/^A picture every 31\.1 ms .* about 0\.4 °C higher than stock\. One more picture/);
  });
});

describe('the compare table\'s numbers', () => {
  it('shows the pictures sent a second, net of temperature frames: with Lost/s, the rate between them; stock from its letters', async () => {
    await show(null, false);
    const expected = {
      // No temperature frames: no Lost/s or offset column; stock sends every 4th / 2nd capture as a picture.
      '3.8.1.24': { fps: ['32.2'], stock: ['Stock', '8 fps', '8.0'] },
      '3.9.2.0': { fps: ['17.7'], stock: ['Stock', '9 fps', '8.9'] },
      '3.10.1.25': { fps: ['11.9', '12.9', '15.7', '16.7'], stock: ['Stock', '7 fps', '0.6 s', '7.0', '—', '—'] },
      '14.12.1.24': {
        fps: ['22.2', '23.8', '23.7', '24.6', '28.2', '30.2', '30.1', '31.2'],
        stock: ['Stock', '6 fps', '2 captures', '0.6 s', '6.3', '—', '—'],
      },
    } as const;
    for (const [version, want] of Object.entries(expected)) {
      await pick(version);
      const firmware = firmwareTable[version];
      const rows = $$('#patch-compare-dialog tbody tr[data-variant]');
      const cells = (row: Element, selector: string) => [...row.querySelectorAll(selector)].map((cell) => cell.textContent);
      expect(rows.slice(1).map((row) => cells(row, '.c-num')[0])).toEqual(want.fps);
      for (const row of rows.slice(1)) {
        const variant = firmware.variants.find((item) => item.key === row.dataset.variant)!;
        const [fps, lost] = cells(row, '.c-num').map((text) => Math.round(Number(text) * 10));
        const rate = /\((\d+\.\d) a second\)/.exec(descriptionText(firmware, variant))![1];
        expect((fps + (lost ?? 0)) / 10).toBe(Number(rate));
        // What the variant's letter row sends a second, within the rounding.
        expect(Math.abs(fps / 10 - lettersRate(variant.letters, variant.timing.captureMs)!)).toBeLessThanOrEqual(0.1);
      }
      // Stock, computed the same way: the pictures its letter row sends a second.
      expect(cells(rows[0], '.c-lead, .c-opt, .c-num')).toEqual(want.stock);
      expect(Math.abs(Number(cells(rows[0], '.c-num')[0]) - lettersRate(firmware.stockLetters, firmware.timing.captureMs)!)).toBeLessThan(0.05);
    }
  });
});

describe('the Patch tab with a camera', () => {
  it('switches to the identified version and enables Apply there only', async () => {
    await show(null);
    expect(viewed()).toBe('3.10.1.25');
    await show({ version: '14.12.1.24', variant: 'stock', digest: 'a' });
    expect(viewed()).toBe('14.12.1.24');
    expect($('#patch-reason')).toBeNull();
    expect($('#patch-apply')?.hasAttribute('disabled')).toBe(false);
    expect($('#patch-restore')?.hasAttribute('disabled')).toBe(true);
    expect($<HTMLSelectElement>('#patch-version')!.selectedOptions[0].textContent).toBe('14.12.1.24 ● On the camera');
    expect($$('#patch-compare-dialog [data-action="apply"]:enabled').length).toBe(8);
    await pick('3.10.1.25');
    expect(viewed()).toBe('3.10.1.25');
    expect($$('#patch [data-action]:enabled')).toEqual([]);
    expect($('#patch-reason')?.textContent).toBe('The camera runs 14.12.1.24; switch to 14.12.1.24 to apply.');
  });

  it('marks the camera\'s choices and keeps Apply off for the variant it already holds', async () => {
    await show({ version: '3.10.1.25', variant: 'rate=18,temp-every=1s', digest: 'b' });
    expect($$('[data-choice].on-camera').map((button) => button.dataset.choice)).toEqual(['rate=18', 'temp-every=1s']);
    expect($('#patch-apply')?.hasAttribute('disabled')).toBe(true);
    expect($('#patch-restore')?.hasAttribute('disabled')).toBe(false);
    await act(async () => $$('[data-choice="rate=14"]')[0].click());
    expect($('#patch-apply')?.hasAttribute('disabled')).toBe(false);
  });

  it('names the capture under the pointer, with its time, and shows the legend in the compare table', async () => {
    await show(null, false);
    const row = $$('.letters')[1];
    row.getBoundingClientRect = () => ({ left: 0, width: 100, right: 100, top: 0, bottom: 40, height: 40, x: 0, y: 0, toJSON() {} });
    await act(async () => row.dispatchEvent(new PointerEvent('pointermove', { bubbles: true, clientX: 99 })));
    expect($('.letters-tip')?.textContent).toMatch(/^\d+(\.\d+)? s: (Picture: sent and shown\.|Temperature frame: sent, not shown; used to measure temperature\.)$/);
    await act(async () => row.dispatchEvent(new PointerEvent('pointerout', { bubbles: true, relatedTarget: document.body })));
    expect($('.letters-tip')).toBeNull();
    expect($$('#patch-compare-dialog .letters-legend').length).toBe(1);
  });

  it('keeps the options browsable on unknown firmware, with Apply off and no extra line', async () => {
    await show({ digest: 'c' });
    expect(viewed()).toBe('3.10.1.25');
    expect($('#patch-result')?.textContent).toBe('Unknown firmware. It has no options here.');
    expect($('#patch-reason')).toBeNull();
    expect($$('#patch [data-action]:enabled')).toEqual([]);
  });
});
