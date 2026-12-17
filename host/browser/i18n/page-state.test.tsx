/**
 * Text the page keeps in state follows a language switch when it was set as a function (`useLine`), and the
 * activity names are shown in the language in use while their values stay English (session.ts). A fake
 * Polish, none of its strings is a real translation.
 */

import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { activityText, useLine } from '../session';
import { renderHook } from '@/test-helpers';
import { useLanguage } from './react';
import { resetI18n, setLanguage, t } from './store';
import type * as LanguagesModule from './languages';
import type { Dictionary } from './types';

vi.mock('./languages', async (importOriginal) => {
  const actual = await importOriginal<typeof LanguagesModule>();
  const { en } = await import('./locales/en');
  const pl = {
    ...en,
    shared: {
      ...en.shared,
      'activity.idle': 'Bezczynny',
      'activity.checkingFirmware': 'Sprawdzanie',
    },
    commands: { ...en.commands, 'read.done': 'Pobieranie ZIP zażądane.' },
  } as unknown as Dictionary;
  return {
    ...actual,
    LANGUAGES: [
      ...actual.LANGUAGES.filter((language) => language.code !== 'pl'),
      { code: 'pl', name: 'Polski', load: () => Promise.resolve(pl) },
    ],
  };
});

afterEach(() => {
  resetI18n();
});

describe('the activity text', () => {
  it('is English by default, and in the language in use when shown', async () => {
    expect(activityText('Idle')).toBe('Idle');
    expect(activityText('Checking firmware')).toBe('Checking firmware');
    await act(async () => {
      await setLanguage('pl');
    });
    expect(activityText('Idle')).toBe('Bezczynny');
    expect(activityText('Checking firmware')).toBe('Sprawdzanie');
    /* A value the page does not name passes through, and the value itself never changes. */
    expect(activityText('Something else')).toBe('Something else');
  });
});

describe('useLine', () => {
  it('keeps a string as it is and a function in the language in use', async () => {
    const { result } = renderHook(() => {
      useLanguage();
      return useLine();
    });
    expect(result.current[0]).toBe('');
    act(() => {
      result.current[1](() => t('commands:read.done'));
    });
    expect(result.current[0]).toBe('ZIP download requested.');
    await act(async () => {
      await setLanguage('pl');
    });
    expect(result.current[0]).toBe('Pobieranie ZIP zażądane.');
    act(() => {
      result.current[1]('A device message');
    });
    expect(result.current[0]).toBe('A device message');
    await act(async () => {
      await setLanguage('en');
    });
    expect(result.current[0]).toBe('A device message');
  });

  it('starts from a function too', () => {
    const { result } = renderHook(() => useLine(() => t('shared:activity.idle')));
    expect(result.current[0]).toBe('Idle');
  });
});
