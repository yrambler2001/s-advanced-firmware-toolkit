/**
 * The Patch tab's options with and without a camera: the version on view, its controls, description,
 * letter rows and compare table render with no device; Apply is off until Identify finds a camera running
 * that version, with a line that says why; identifying switches the view to the camera's version.
 */
import { act } from 'react';
import { createRoot, type Root } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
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
    expect($$('#patch-compare-dialog tbody tr').length).toBe(4);
    expect($$('#patch [data-action]').length).toBeGreaterThan(0);
    expect($$('#patch [data-action]:enabled')).toEqual([]);
    expect($('#patch-reason')?.textContent).toBe('Connect a camera and click Identify to apply.');
    expect($$('.camera-dot')).toEqual([]);
  });

  it('browses another version, choices included, and remembers it', async () => {
    await show(null, false);
    await pick('14.12.1.24');
    expect(viewed()).toBe('14.12.1.24');
    expect($$('#patch-compare-dialog tbody tr').length).toBe(8);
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
