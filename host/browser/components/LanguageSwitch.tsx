/**
 * The language switch, beside the connection guide button in the header.
 *
 * A native `<select>`: the phone's own picker on Android, the keyboard and
 * screen-reader behaviour of a real form control everywhere, and nothing to
 * position. It sits invisible over a pill drawn like the header's other
 * buttons — the translate icon, the language's own name from 591 px up, a
 * caret — so the header keeps one look; on a phone the pill is the icon
 * alone, which keeps the header's row inside 360 px (style.css, `.language`). Its `<label>` (screen-reader only) says "Language" in the
 * language in use, and each option is the language's own name, marked with its
 * own `lang` so a screen reader pronounces it right. No flags: a flag is a
 * country, not a language.
 *
 * A pick loads the language first and then switches (src/i18n/store.ts), and is
 * kept in localStorage. A language that fails to load leaves the page as it was.
 * While a pick loads, the select shows the pick, not the language in use, so
 * picking the old language back during a slow load is a change event, and that
 * later pick wins (store.ts drops the overtaken load).
 */

import { useState, type ChangeEvent, type ReactElement } from 'react';
import { Icon } from '../controls';
import { useLanguageSwitch, useT, type LanguageCode } from '@/i18n';

export function LanguageSwitch(): ReactElement {
  const { t } = useT();
  const { lang, languages, choose } = useLanguageSwitch();
  const [pending, setPending] = useState<LanguageCode | null>(null);
  const current = languages.find((entry) => entry.code === lang);

  const onChange = (event: ChangeEvent<HTMLSelectElement>): void => {
    const picked = languages.find((entry) => entry.code === event.target.value);
    if (picked === undefined) return;
    setPending(picked.code);
    choose(picked.code)
      .catch(() => {
        /* The chunk could not be fetched (offline): the page stays as it was. */
      })
      .finally(() => {
        setPending((shown) => (shown === picked.code ? null : shown));
      });
  };

  return (
    <span className="language">
      <Icon name="languages" />
      <span aria-hidden="true" className="language-name">
        {current?.name ?? lang}
      </span>
      <Icon name="chevron-down" />
      <label htmlFor="language-switch">{t('app:language.label')}</label>
      <select
        id="language-switch"
        title={t('app:language.label')}
        value={pending ?? lang}
        onChange={onChange}
      >
        {languages.map((entry) => (
          <option key={entry.code} value={entry.code} lang={entry.htmlLang ?? entry.code}>
            {entry.name}
          </option>
        ))}
      </select>
    </span>
  );
}
