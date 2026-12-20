/**
 * Names in grammatical cases (`{target:gen}`): a fake Polish with case forms for firmware 1 and only some
 * forms for the main bootloader, against the real English; a fake Hungarian and a fake Estonian for the
 * local cases and for a list whose case only its last name takes. None of these strings is the real
 * translation.
 *
 * Most sentences are inline templates; the real keys of the page that take a name
 * (`t('images:write.title', { target })`, names.ts) are in "a name in a real key". The tests that need a core
 * message with a name come with core's messages (phase 3).
 */

import { act } from 'react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { targetListRef, targetNameRef, targetWordsRef } from '@/lib/target-names';
import { render } from '@/test-helpers';
import { interpolate } from './format';
import type * as LanguagesModule from './languages';
import type { LanguageCode } from './languages';
import { renderMarkup } from './rich';
import { currentSayer, listItemCase, nameText, resetI18n, setLanguage, t, tEnglish } from './store';
import type { Dictionary, GrammaticalCase, NameRef, Translation } from './types';

vi.mock('./languages', async (importOriginal) => {
  const actual = await importOriginal<typeof LanguagesModule>();
  const { en } = await import('./locales/en');
  const pl = {
    ...en,
    common: {
      ...en.common,
      'list.and': '{first} i {second}',
      'target.firmware': 'Oprogramowanie {number}',
      'target.firmwareInSentence': 'oprogramowanie {number}',
      'target.firmwareInSentence:gen': 'oprogramowania {number}',
      'target.firmwareInSentence:dat': 'oprogramowaniu {number}',
      'target.firmwareInSentence:acc': 'oprogramowanie {number}',
      'target.firmwareInSentence:ins': 'oprogramowaniem {number}',
      'target.firmwareInSentence:loc': 'oprogramowaniu {number}',
      'target.mainBootloaderInSentence': 'główny bootloader',
      'target.mainBootloaderInSentence:gen': 'głównego bootloadera',
    },
    images: {
      ...en.images,
      'write.title': 'Zapisz {target:ins}',
      'read.bootloader': 'Odczytaj {target:acc}',
    },
    patch: { ...en.patch, 'result.checking': 'Sprawdzanie {target:gen}…' },
  } as unknown as Dictionary;
  /* Hungarian: the suffix on the noun, the number first ("1 fwba"), and one suffix closing a list. */
  const hu = {
    ...en,
    common: {
      ...en.common,
      'list.and': '{first} és {second}',
      'target.firmware': '{number} fw',
      'target.firmware:ine': '{number} fwban',
      'target.firmwareInSentence': '{number} fw',
      'target.firmwareInSentence:ine': '{number} fwban',
      'target.firmwareInSentence:ill': '{number} fwba',
      'target.firmwareInSentence:ela': '{number} fwből',
      'target.firmwareInSentence:sup': '{number} fwen',
      'target.firmwareInSentence:sub': '{number} fwre',
      'target.firmwareInSentence:del': '{number} fwről',
      'target.firmwareInSentence:ade': '{number} fwnél',
      'target.firmwareInSentence:all': '{number} fwhez',
      'target.firmwareInSentence:abl': '{number} fwtől',
      'target.firmwareInSentence:tra': '{number} fwvé',
      'target.firmwareInSentence:ter': '{number} fwig',
      'target.firmwareInSentence:ess': '{number} fwként',
      'target.firmwareInSentence:ins': '{number} fwvel',
      'target.firmwareInSentence:cau': '{number} fwért',
      'target.firmwareInSentence:acc': '{number} fwt',
      'target.firmwareInSentence:dat': '{number} fwnek',
      'target.mainBootloaderInSentence': 'főbetöltő',
      'target.mainBootloaderInSentence:ill': 'főbetöltőbe',
      'target.firmwareInSentence:nom': 'az {number} fw',
      'target.firmwareInSentence:nom#2': 'a {number} fw',
      'target.mainBootloaderInSentence:nom': 'a főbetöltő',
    },
    images: { ...en.images, 'write.title': 'Írás {target:ill}' },
  } as unknown as Dictionary;
  /* Estonian: each name takes the case, but the comitative (and ter/ess/abe) only on the last name, the
   * names before it in the genitive. */
  const et = {
    ...en,
    common: {
      ...en.common,
      'list.and': '{first} ja {second}',
      'target.firmwareInSentence': '{number}-püsivara',
      'target.firmwareInSentence:gen': '{number}-püsivara gen',
      'target.firmwareInSentence:ine': '{number}-püsivaras',
      'target.firmwareInSentence:com': '{number}-püsivaraga',
      'target.firmwareInSentence:par': '{number}-püsivara par',
      'target.mainBootloaderInSentence': 'põhilaadur',
      'target.mainBootloaderInSentence:gen': 'põhilaadur gen',
      'target.mainBootloaderInSentence:ine': 'põhilaaduris',
      'target.mainBootloaderInSentence:com': 'põhilaaduriga',
    },
  } as unknown as Dictionary;
  return {
    ...actual,
    LANGUAGES: [
      // The fakes replace the real entries of the same code (Polish, and Hungarian once it is registered).
      ...actual.LANGUAGES.filter((language) => !['pl', 'hu', 'et'].includes(language.code)),
      { code: 'pl', name: 'Polski', load: () => Promise.resolve(pl) },
      {
        code: 'hu' as LanguageCode,
        name: 'Magyar',
        listCase: 'last',
        load: () => Promise.resolve(hu),
      },
      {
        code: 'et' as LanguageCode,
        name: 'Eesti',
        listCase: { lastOnly: ['ter', 'ess', 'abe', 'com'], before: 'gen' },
        load: () => Promise.resolve(et),
      },
    ],
  };
});

async function inPolish(): Promise<void> {
  await act(async () => {
    await setLanguage('pl');
  });
}

async function inLanguage(code: string): Promise<void> {
  await act(async () => {
    await setLanguage(code as LanguageCode);
  });
}

afterEach(() => {
  resetI18n();
});

const FIRMWARE_1 = targetWordsRef('firmware');

describe('a name in a case', () => {
  it('says the plain form where the template asks for no case', async () => {
    await inPolish();
    expect(interpolate('Zrzut {target} ...', { target: FIRMWARE_1 }, currentSayer())).toBe(
      'Zrzut oprogramowanie 1 ...',
    );
    expect(nameText(targetNameRef('firmware-2'))).toBe('Oprogramowanie 2');
  });

  it('says each case the language gives', async () => {
    await inPolish();
    const forms: Readonly<Partial<Record<GrammaticalCase, string>>> = {
      gen: 'oprogramowania 1',
      dat: 'oprogramowaniu 1',
      acc: 'oprogramowanie 1',
      ins: 'oprogramowaniem 1',
      loc: 'oprogramowaniu 1',
    };
    for (const [gramCase, form] of Object.entries(forms)) {
      expect(interpolate(`{target:${gramCase}}`, { target: FIRMWARE_1 }, currentSayer())).toBe(
        form,
      );
      expect(nameText(FIRMWARE_1, t, gramCase as GrammaticalCase)).toBe(form);
    }
    expect(interpolate('Kopiuj do {target:gen}', { target: FIRMWARE_1 }, currentSayer())).toBe(
      'Kopiuj do oprogramowania 1',
    );
  });

  it('falls back to the same language’s plain form when a form is missing', async () => {
    await inPolish();
    const bootloader = targetWordsRef('main-bootloader');
    expect(nameText(bootloader, t, 'gen')).toBe('głównego bootloadera');
    expect(nameText(bootloader, t, 'loc')).toBe('główny bootloader');
    /* A name no entry says, and a case on a plain string, stay as they are. */
    expect(
      interpolate('Kopiuj do {target:gen}', { target: { text: 'Target 7' } }, currentSayer()),
    ).toBe('Kopiuj do Target 7');
    expect(interpolate('{target:gen}', { target: 'firmware 1' }, currentSayer())).toBe(
      'firmware 1',
    );
  });

  it('changes nothing in English, which has no case forms', async () => {
    expect(interpolate('Copy to {target:gen}', { target: FIRMWARE_1 }, currentSayer())).toBe(
      'Copy to firmware 1',
    );
    expect(interpolate('{target:loc} {target}', { target: FIRMWARE_1 }, currentSayer())).toBe(
      'firmware 1 firmware 1',
    );
    await inPolish();
    expect(nameText(FIRMWARE_1, tEnglish, 'gen')).toBe('firmware 1');
    expect(nameText(targetNameRef('main-bootloader'), tEnglish)).toBe('Main bootloader');
  });

  it('puts every name of a list in the case', async () => {
    await inPolish();
    const targets = targetListRef(['firmware', 'firmware-2', 'main-bootloader']);
    expect(interpolate('Nic w {targets:loc}.', { targets }, currentSayer())).toBe(
      'Nic w oprogramowaniu 1, oprogramowaniu 2 i główny bootloader.',
    );
    expect(nameText(targets, t, 'gen')).toBe(
      'oprogramowania 1, oprogramowania 2 i głównego bootloadera',
    );
    expect(nameText(targetListRef(['firmware-2'], 'and'), t, 'ins')).toBe('oprogramowaniem 2');
  });

  it('says the local cases of Hungarian and Estonian', async () => {
    await inLanguage('hu');
    const forms: Readonly<Partial<Record<GrammaticalCase, string>>> = {
      ine: '1 fwban',
      ill: '1 fwba',
      ela: '1 fwből',
      sup: '1 fwen',
      sub: '1 fwre',
      del: '1 fwről',
      ade: '1 fwnél',
      all: '1 fwhez',
      abl: '1 fwtől',
      tra: '1 fwvé',
      ter: '1 fwig',
      ess: '1 fwként',
      ins: '1 fwvel',
      cau: '1 fwért',
      acc: '1 fwt',
      dat: '1 fwnek',
    };
    for (const [gramCase, form] of Object.entries(forms)) {
      expect(interpolate(`{target:${gramCase}}`, { target: FIRMWARE_1 }, currentSayer())).toBe(
        form,
      );
    }
    expect(interpolate('Másolás {target:ill}', { target: FIRMWARE_1 }, currentSayer())).toBe(
      'Másolás 1 fwba',
    );
    /* A form the language leaves out is its plain form. */
    expect(nameText(FIRMWARE_1, t, 'com')).toBe('1 fw');
    expect(nameText(targetWordsRef('main-bootloader'), t, 'ine')).toBe('főbetöltő');
    await inLanguage('et');
    expect(nameText(FIRMWARE_1, t, 'par')).toBe('1-püsivara par');
    expect(nameText(FIRMWARE_1, t, 'com')).toBe('1-püsivaraga');
  });

  it('reaches a new case through every name helper', async () => {
    await inLanguage('hu');
    expect(nameText(targetNameRef('firmware-2'), t, 'ine')).toBe('2 fwban');
    expect(nameText(targetWordsRef('firmware-2'), t, 'ill')).toBe('2 fwba');
    expect(nameText({ text: 'a name no entry says' }, t, 'ela')).toBe('a name no entry says');
  });

  it('puts a list’s case on each name, or only on the last, as the language says', async () => {
    const targets = targetListRef(['firmware', 'firmware-2', 'main-bootloader']);
    await inPolish();
    expect(nameText(targets, t, 'loc')).toBe(
      'oprogramowaniu 1, oprogramowaniu 2 i główny bootloader',
    );
    await inLanguage('hu');
    expect(interpolate('Semmi sem került {targets:ill}.', { targets }, currentSayer())).toBe(
      'Semmi sem került az 1 fw, a 2 fw és főbetöltőbe.',
    );
    expect(nameText(targetListRef(['firmware', 'firmware-2'], 'and'), t, 'ine')).toBe(
      'az 1 fw és 2 fwban',
    );
    expect(nameText(targetListRef(['firmware-2'], 'and'), t, 'ine')).toBe('2 fwban');
    await inLanguage('et');
    /* Estonian: the inessive on each name, the comitative only on the last, the others in the genitive. */
    expect(nameText(targets, t, 'ine')).toBe('1-püsivaras, 2-püsivaras ja põhilaaduris');
    expect(nameText(targets, t, 'com')).toBe('1-püsivara gen, 2-püsivara gen ja põhilaaduriga');
    expect(nameText(targets)).toBe('1-püsivara, 2-püsivara ja põhilaadur');
  });

  it('takes a form given for the name’s own number first (the Hungarian article)', async () => {
    await inLanguage('hu');
    expect(nameText(targetWordsRef('firmware'), t, 'nom')).toBe('az 1 fw');
    expect(nameText(targetWordsRef('firmware-2'), t, 'nom')).toBe('a 2 fw');
    expect(nameText(targetWordsRef('main-bootloader'), t, 'nom')).toBe('a főbetöltő');
    /* No number form for this case: the case form, then the plain form. */
    expect(nameText(targetWordsRef('firmware-2'), t, 'ill')).toBe('2 fwba');
    expect(nameText(targetWordsRef('firmware-2'))).toBe('2 fw');
    expect(nameText(targetListRef(['firmware', 'firmware-2']), t, 'nom')).toBe('az 1 fw és a 2 fw');
  });

  it('picks the case of each name in a list from the rule', () => {
    const estonian = { lastOnly: ['ter', 'ess', 'abe', 'com'], before: 'gen' } as const;
    expect(listItemCase('each', 'ine', false)).toBe('ine');
    expect(listItemCase('last', 'ine', false)).toBe('nom');
    expect(listItemCase('last', 'ine', true)).toBe('ine');
    expect(listItemCase(estonian, 'com', false)).toBe('gen');
    expect(listItemCase(estonian, 'com', true)).toBe('com');
    expect(listItemCase(estonian, 'ine', false)).toBe('ine');
    expect(listItemCase({ lastOnly: ['com'] }, 'com', false)).toBe('nom');
    expect(listItemCase('last', undefined, false)).toBeUndefined();
  });

  it('renders a case inside rich text', async () => {
    await inPolish();
    const { container } = render(
      <p>{renderMarkup('Zapisz w `{target:loc}`…', { target: FIRMWARE_1 })}</p>,
    );
    expect(container.textContent).toBe('Zapisz w oprogramowaniu 1…');
  });
});

describe('a name in a real key', () => {
  it('says English as it always did, whatever case the language would ask', () => {
    expect(t('images:write.title', { target: FIRMWARE_1 })).toBe('Write firmware 1');
    expect(t('images:read.bootloader', { target: targetWordsRef('main-bootloader') })).toBe(
      'Read main bootloader',
    );
    expect(t('patch:result.checking', { target: targetNameRef('firmware') })).toBe(
      'Checking Firmware 1…',
    );
  });

  it('puts the name in the case the language’s sentence asks for', async () => {
    await inPolish();
    expect(t('images:write.title', { target: FIRMWARE_1 })).toBe('Zapisz oprogramowaniem 1');
    /* A form the language leaves out is its plain form; the English logger is not affected. */
    expect(t('images:read.bootloader', { target: targetWordsRef('main-bootloader') })).toBe(
      'Odczytaj główny bootloader',
    );
    expect(t('patch:result.checking', { target: targetNameRef('firmware') })).toBe(
      'Sprawdzanie Oprogramowanie 1…',
    );
    expect(tEnglish('images:write.title', { target: FIRMWARE_1 })).toBe('Write firmware 1');
    await inLanguage('hu');
    expect(t('images:write.title', { target: FIRMWARE_1 })).toBe('Írás 1 fwba');
    expect(t('images:write.title', { target: targetWordsRef('main-bootloader') })).toBe(
      'Írás főbetöltőbe',
    );
  });
});

describe('the types', () => {
  it('want a name where names.ts lists one, and text where it does not', () => {
    // @ts-expect-error -- `target` carries a name here
    t('images:write.title', { target: 'firmware 1' });
    // @ts-expect-error -- `version` is plain text
    t('patch:compare.title', { version: FIRMWARE_1 });
    expect(t('patch:compare.title', { version: '3.10.1.25' })).toBe('All variants of 3.10.1.25');
  });

  it('take a case form only of a name, in a known case', () => {
    const ref: NameRef = { name: 'common:target.mainBootloader' };
    // @ts-expect-error -- only an image target is a name
    const notNameKey: NameRef = { name: 'app:language.label' };
    const forms: Partial<Translation<'common'>> = {
      'target.firmware:loc': 'slocie {number}',
      'target.firmware:ine': '{number} slotban',
      'target.mainBootloaderInSentence:cau': 'főbetöltőért',
      'target.firmwareInSentence:nom#2': 'a {number} slot',
    };
    // @ts-expect-error -- a form for a number no target has
    const badNumber: Partial<Translation<'common'>> = { 'target.firmware:nom#4': 'x' };
    // @ts-expect-error -- `voc` is not a case the page knows
    const badCase: Partial<Translation<'common'>> = { 'target.firmware:voc': 'x' };
    // @ts-expect-error -- only a name entry has case forms
    const notNameForm: Partial<Translation<'common'>> = { 'list.and:gen': 'x' };
    expect([ref, notNameKey, forms, badCase, notNameForm, badNumber]).toHaveLength(6);
  });
});
