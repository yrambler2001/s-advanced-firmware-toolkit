# Translations (host/browser/i18n)

The page's text lives in dictionaries, one file per namespace per language. English is the source: it is bundled, it defines every key, and every other language is checked against it. The page is English-only until a language is registered. Nothing else changes until then.

> **Ported from seek.** This folder is seek's translation system (`packages/web/src/i18n`) in this repo's WebUSB console, kept as close to seek's files as the two domains allow, so that a change made in one can be synced to the other by diffing files. Where seek says _bank_ or _slot_ (a firmware slot), this app says _image target_ (Firmware 1 to 3, Main bootloader, Backed-up bootloader, Settings variant 1 and 2: `imageTargets` in `host/shared/images.ts`); in this app "slot 1" and "slot 2" are _key_ slots. A translator starts with the header of `locales/en/common.ts` and "How to add a language" below.

```
host/browser/i18n/
  index.ts        public API: t, rich, useT, useLanguage, setLanguage, ...
  store.ts        the language in use, t(), loading and switching
  rich.tsx        rich(): mini-markup and slots to React nodes
  react.ts        useT(), useLanguage(), useLanguageSwitch()
  detect.ts       ?lang= → saved choice → navigator.languages → en
  format.ts       {param} and {param:case} interpolation, Intl.PluralRules
  names.ts        the page params that carry an image target name (the ones a case may go on)
  languages.ts    the registry (the switcher's list and order)
  types.ts        key, param and translation types derived from English
  locales/en/<namespace>.ts
```

## Using it

```tsx
import { useT } from '@/i18n';

export function Header(): ReactElement {
  const { t, rich } = useT();
  return (
    <>
      <button>{t('app:connect.connect')}</button>
      <li>
        {rich('app:guide.step3', {
          params: {
            connect: t('app:connect.connect'),
            id: 'cafe:4101',
            bootloaderTab: t('app:tab.bootloader'),
          },
        })}
      </li>
    </>
  );
}
```

- `t(key, params?)` returns a string. Use it for attributes (`title`, `aria-label`), button labels, and anything that is not a sentence with markup in it.
- `rich(key, { params?, slots? })` returns React nodes with the markup rendered. Put the result inside the element that holds the sentence: `<li>{rich('app:guide.step2')}</li>`.
- Keys are typed. A key that does not exist, a missing param or an unknown param is a compile error.

## Adding a key

1. Add the English string to `locales/en/<your namespace>.ts`, near the keys for the same part of the page.
2. Use it with `t('<namespace>:<key>')` or `rich(...)`.
3. Keep the English text exactly as it was. The tests and the Electron harness (`npm run test:browser`) assert English. Paste the old text into the dictionary. Don't reword it while you move it.

Key names:

- Use dotted, camelCase segments named for the place on the page and the meaning, e.g. `connect.disconnect`, `guide.step3`, `monitor.copy`. Don't name a key after its English words.
- Don't put `:` in a key.
- Give one sentence or label one key. Split a paragraph into one key per `<p>`. Never build a sentence from fragments (`t('a') + name + t('b')`): use a param instead.
- If the same English word means two different things, use two keys (a "Copy" button and the noun "copy" may be different words in other languages).

## Namespaces and owners

Agents run one at a time, each on the previous one's work. Edit your own namespace files and the source files assigned to you. Any agent may **add** a shared word to `common` (a button word, a size, a count) when several areas need it; never rename, reword or remove a key that is there, since other areas use it. `app` belongs to phase 1: leave it alone unless the shell itself changes.

The page is one screen, so the namespaces follow its parts. All of them exist as files in `locales/en/` (the ones not yet filled are empty and say which phase fills them).

| Namespace    | Owner                                 | Source files                                                                                                                                                                                                                                                           |
| ------------ | ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `common`     | phase 1; any agent adds, none renames | shared words: Cancel, Start app, counts, lists, the image target names (`target.*`)                                                                                                                                                                                    |
| `app`        | phase 1                               | `main.tsx` (`App`, `Header` with the connection guide, status line and connect button, the tab names, the confirm dialog's own words, the `Monitor` panel's labels), `components/LanguageSwitch.tsx`                                                                   |
| `shared`     | phase 2                               | what several tabs share: the status and notice sentences `session.ts` makes (`unsupported`, the activity names shown in the console's status line, the sentences `ask()` is given), `controls.tsx` has no text of its own: each tab names its `Submit` labels          |
| `commands`   | phase 2                               | the `Commands` tab in `main.tsx` (quick commands, device actions, the read description) and the command help and messages of `console.ts` (`execute`)                                                                                                                  |
| `images`     | phase 2                               | `images.tsx`: `Images` (read image buttons, backup bootloader, encode, write image) and the `WriteForm`'s labels and confirmations (the image half; the settings half is in `settings`)                                                                                |
| `settings`   | phase 2                               | `images.tsx`: `Settings` (variant choice, decoded-pages read, encode, write settings)                                                                                                                                                                                  |
| `flash`      | phase 2                               | `flash.tsx`: `Flash` (read all flash, restore, block read/CRC/replace and their confirmations)                                                                                                                                                                         |
| `patch`      | phase 2                               | `flash.tsx`: `Patch` (identify, the result line, patch and unpatch, their confirmations)                                                                                                                                                                               |
| `bootloader` | phase 2                               | the `BootloaderTab` in `main.tsx` (its status line, connect bootloader, start app and their text)                                                                                                                                                                      |
| `core`       | phase 3 (agent 3)                     | sentences `host/shared` makes (`DeviceError`, `ProtocolError`, `Error`) and the page shows, keyed by message code. The English must render to the message's `text`: `core-messages.test.ts` checks every key. The CLI, `host/tests` and the harness keep that English. |

A new namespace needs a file in `locales/en/` and a line in `locales/en/index.ts`. Ask the integrator before you add one.

What stays English here (README, "What stays English", below, has the rest): the USB console log lines (`monitor.log(...)`, `session.ts`'s `log(...)`), everything the device replies, the copied log, the CLI, hex values, addresses, CRCs, USB ids (`cafe:4101`), versions, file names, and the command names typed into the console (`ping`, `flash-map`). The activity values (`Idle`, `Connecting`, `Checking firmware`, ...) are state that code compares and the Electron harness waits for: they stay English as values, and are translated where they are shown.

## Params and plurals

Placeholders are named, in braces: `{count}`, `{target}`, `{addr}`. The types read the names from the English string.

```ts
// locales/en/flash.ts
'replace.confirm': 'Erase {block} and replace all 65,536 bytes with “{file}” (CRC {crc}). …',
// locales/en/common.ts
'count.blocks': { one: '{count} block', other: '{count} blocks' },

t('flash:replace.confirm', { block: label, file: name, crc: '1234abcd' });
t('common:count.blocks', { count: blocks.length }); // count is required for a plural
```

- A number is inserted as `String(n)`, with no grouping and no locale formatting. Format hex values, sizes and versions yourself and pass the string.
- An English plural has `one` and `other`. A translation gives the forms its language needs: ru/uk/pl/cs/sk/lt `one, few, many, other`; es/fr/it/pt `one, many, other` (`many` is for millions); ro `one, few, other` (`few` is 0, 2–19 and any number ending in 01–19, `other` is 20 and up: "20 de blocuri"); sr `one, few, other`; sl `one, two, few, other`; lv `zero, one, other`; de/et/hu/bg `one, other`; zh-Hans `other` only (the notes under "How to add a language" say which numbers each form gets). The forms are chosen with `Intl.PluralRules`. A form that is missing falls back to the same language's `other`.
- A translated file names its language, `satisfies Translation<'common', 'lv'>`, and its plural entries must then give exactly that language's categories (`PluralCategoriesOf` in `types.ts`): a missing `zero` in Latvian, or a `few` Latvian never picks, does not compile. The parity test reports both too.
- Don't put a literal `{` or `}` in a string: pass it as a param.

## Cases

An image target ("firmware 1", "main bootloader", "settings variant 2") goes into many sentences, and Polish, Russian, Ukrainian and German say it differently after "from", "in", "with", "to"; Hungarian and Estonian say "in", "into", "from", "with" with a suffix on the noun itself. A translation asks for the form it needs in the placeholder: `{target:gen}`, `{target:ins}`, `{target:ill}`. English never does; it has no case forms.

The selectors (`CASES` in `format.ts`). Each language uses the ones its grammar has and leaves the rest alone; the meanings say what the case is for, not a word to translate:

| Selector | Case         | Meaning                                                                    | Example (main bootloader; Polish _główny bootloader_, Hungarian _a fő bootloader_, Estonian _alglaadur_) |
| -------- | ------------ | -------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------- |
| `:nom`   | nominative   | the subject inside a sentence, where it differs from the plain form        | Hungarian **a fő bootloader** üres; Bulgarian **фърмуерът 1** (firmware 1)                               |
| `:gen`   | genitive     | of, from; Estonian's possessor and finished object                         | Polish z **głównego bootloadera**; Estonian **alglaaduri**                                               |
| `:dat`   | dative       | to, for (the receiver)                                                     | Polish **głównemu bootloaderowi**; Hungarian **a fő bootloadernek**                                      |
| `:acc`   | accusative   | the direct object                                                          | Polish na **główny bootloader**; Hungarian **a fő bootloadert**                                          |
| `:ins`   | instrumental | with, by means of; under (Slavic); Hungarian "with" (-val/-vel)            | Polish z **głównym bootloaderem**; Hungarian **a fő bootloaderrel**                                      |
| `:loc`   | locative     | in, on, about, after a preposition (Slavic)                                | Polish w **głównym bootloaderze**                                                                        |
| `:ine`   | inessive     | in                                                                         | Hungarian a fő bootloader**ben**; Estonian alglaaduri**s**                                               |
| `:ill`   | illative     | into                                                                       | Hungarian a fő bootloader**be**; Estonian alglaaduri**sse**                                              |
| `:ela`   | elative      | out of; about                                                              | Hungarian a fő bootloader**ből**; Estonian alglaaduri**st**                                              |
| `:sup`   | superessive  | on (Hungarian)                                                             | a fő bootloader**en**                                                                                    |
| `:sub`   | sublative    | onto (Hungarian)                                                           | a fő bootloader**re**                                                                                    |
| `:del`   | delative     | off, from the surface of; about (Hungarian)                                | a fő bootloader**ről**                                                                                   |
| `:ade`   | adessive     | at, by; Estonian also "on" and "has"                                       | Hungarian a fő bootloader**nél**; Estonian alglaaduri**l**                                               |
| `:all`   | allative     | to, towards                                                                | Hungarian a fő bootloader**hez**; Estonian alglaaduri**le**                                              |
| `:abl`   | ablative     | from, away from                                                            | Hungarian a fő bootloader**től**; Estonian alglaaduri**lt**                                              |
| `:tra`   | translative  | into a state, becoming ("turns into")                                      | Hungarian a fő bootloader**ré**; Estonian alglaaduri**ks**                                               |
| `:ter`   | terminative  | until, as far as                                                           | Hungarian a fő bootloader**ig**; Estonian alglaaduri**ni**                                               |
| `:ess`   | essive       | as, in the role of                                                         | Hungarian a fő bootloader**ként**; Estonian alglaaduri**na**                                             |
| `:com`   | comitative   | with, together with (Estonian; Hungarian uses `:ins`)                      | Estonian alglaaduri**ga**                                                                                |
| `:abe`   | abessive     | without (Estonian)                                                         | Estonian alglaaduri**ta**                                                                                |
| `:par`   | partitive    | Estonian's object of an unfinished action, after a number, with some words | Estonian alglaadurit                                                                                     |
| `:cau`   | causal-final | for, for the sake of (Hungarian -ért)                                      | a fő bootloader**ért**                                                                                   |

How it works:

- **The param is a name, not text.** The page passes a `NameValue`: `targetWordsRef(id)` ("firmware 1", inside a sentence), `targetNameRef(id)` ("Firmware 1", the label), `targetListRef(ids, join?)` (a list, "firmware 1, firmware 2 and main bootloader"), or `{ text }` for a phrase that cannot be declined. A `NameRef` is the name's dictionary key and that key's params (`{ name: 'common:target.firmwareInSentence', params: { number: 1 } }`); the helpers are in `lib/target-names.ts`. Core's image target params (`targetParam` in `host/shared/message.ts`) become names in `coreText`. No sentence of this page passes a list today; the machinery is there for one.
- **The forms live with the name**, as optional keys next to it in the language's own file: `'target.mainBootloaderInSentence:loc': 'głównym bootloaderze'` in `common`. Only names have forms: `common:target.*` (`NameKey`), the label keys (`target.firmware`, `target.settings`, `target.mainBootloader`, `target.backedUpBootloader`) and their `…InSentence` twins.
- **A missing form falls back to the plain form of the same language**, never to English. English and Chinese write no forms at all; German gives only the ones it needs.
- **A list** gets the case on each name, joined with the language's `common:list.*`: `{targets:loc}` is "w firmware 1, w firmware 2 i w głównym bootloaderze" if the language says it so. A language whose grammar puts the case only on the last name says so in its registry entry, `listCase` (`ListCase` in `types.ts`): `'last'` (for a language that says the shared noun once, as Hungarian does in "a fő és a másolt bootloaderbe"; the names before the last are said in `:nom`, or the plain form when the language gives no `:nom`), or `{ lastOnly, before }` for some cases only (Estonian: `{ lastOnly: ['ter', 'ess', 'abe', 'com'], before: 'gen' }`, the others reach each name). Without `listCase`, every name takes the case, as today.
- **A form for one number.** Where the words around a name's number change with the number (Hungarian "az 1-es firmware" but "a 2-es firmware"), give the case form for that number as well: `'target.firmwareInSentence:nom#1': 'az {number}-es firmware'` next to `'target.firmwareInSentence:nom': 'a {number}-es firmware'`. The number's form comes first, then the case form, then the plain form. Only the numbered names (`target.firmware` with 1 to 3, `target.settings` with 1 and 2, and their `…InSentence` twins) have a `{number}`; the numbers are `1`, `2` and `3`.
- **Nested core messages** work at any depth: each template says its own params in the case it asks for.

What is checked:

- A case form whose case is not in `CASES`, a number form for a number no target has, or a case form of a key that is not a name, does not compile (`Translation<N>`); `locales.test.ts` reports it too, and a case form whose `{params}` differ from its name's.
- `locales.test.ts` fails on `{x:case}` with an unknown case, or on a page param that `names.ts` does not list as a name. `core-messages.test.ts` fails on `{x:case}` in a core template whose param core does not pass as an image target or a list of them in every sample.
- A page param that `names.ts` lists must be passed a `NameValue`, and any other param must not be: both are compile errors, so a sentence cannot lose its name to a string already formatted.

Why optional per-language forms and not English-mirrored keys (`target.mainBootloaderInSentence.gen` in English, required everywhere): English, Chinese and most others have no cases, and a copy of every name per case in each of them would be noise that a translator must still fill and keep in step. The types still catch a typo, because the optional keys are typed from the name keys and `GrammaticalCase`, and the parity test checks the rest.

### Romance languages: articles and contractions

French, Italian, Spanish and Portuguese have no cases, but a name inside a sentence needs its article, and the article contracts with the preposition before it (French _du_, _au_; Italian _dello_, _nel_; Spanish _del_, _al_; Portuguese _do_, _ao_, _no_). The five selectors carry the article and the preposition, so the contraction is written once, with the name, and a template never builds it:

| Selector | Romance meaning                                                       | French (firmware 1, main bootloader, settings variant 1)                              |
| -------- | --------------------------------------------------------------------- | ------------------------------------------------------------------------------------- |
| `:acc`   | definite article + name (subject or object)                           | le firmware 1, le bootloader principal, la variante de paramètres 1                   |
| `:gen`   | "of / from" + article                                                 | du firmware 1, du bootloader principal, de la variante de paramètres 1                |
| `:dat`   | "to / at" + article                                                   | au firmware 1, au bootloader principal, à la variante de paramètres 1                 |
| `:loc`   | "in / into" + article                                                 | dans le firmware 1 (Italian _nel_, Portuguese _no_), dans la variante de paramètres 1 |
| `:ins`   | the `:acc` form with a capital letter, for a name starting a sentence | Le firmware 1, La variante de paramètres 1                                            |

- **Give all five forms on every name**: `common:target.firmware`, `target.settings`, `target.mainBootloader`, `target.backedUpBootloader` and their `…InSentence` twins (the label and the sentence keys get the same case forms: the page passes either, and only the plain form differs, capital or lower case).
- **In a template**, write the selector the grammar needs: `'Lire {target:acc}'`, `'Extraction de {target:gen}…'`, `'le reprogramme {target:dat}'`, `'Ce qui change {target:loc}'`, `'{target:ins} est vide : …'`. Write the plain `{target}` only where the name stands alone: a table cell, a row value, a heading (`'{target} — non choisi'`), after a colon or in a list introduced by one.
- **`:ins` is for one name only.** On a list it would capitalise every name; start such a sentence another way.
- **A param that is not a name** takes no selector (`core-messages.test.ts` reports "is not a name" or "is not always a name"): `{error}` (a nested sentence, or the browser's own text), `{skipped}`, addresses, counts. Put the plain value after a colon: `'{target} : {error}'`.
- **A text passed as a name** (`{ text }` in the page's code, a phrase that cannot be declined) is the same in every case. Where a text may stand in for the name, write the preposition outside the param (`'dans {target:acc}'` rather than `'{target:loc}'`).
- **An initial that elides.** A name that starts with a vowel in your language elides the article (French _l’image_): the five forms of that name write it out (`:acc` _l’…_, `:gen` _de l’…_, `:dat` _à l’…_, `:loc` _dans l’…_); the template stays the same. A language whose names differ in gender writes each name's forms out in full for the same reason.
- **A preposition the five selectors do not carry** (Italian _da_ → _dal_, _su_ → _sul_; Portuguese _por_ → _pelo_) cannot be written outside the param either, since the article must contract with it. Turn the sentence so one of the five fits: Italian says "in firmware 1" as _nel firmware 1_ (`{target:loc}`) and "that of firmware 1" as _quello del firmware 1_ (`{target:gen}`).

### Romanian: the article on the noun, and the genitive-dative

Romanian puts the definite article at the end of the noun ("firmware-ul 1") and has a genitive-dative ("firmware-ului 1"), but no preposition contracts with the article: "din firmware-ul 1", "în firmware-ul 1", "pe firmware-ul 1", "cu firmware-ul 1" all take the same form. The selectors carry the article and the case:

| Selector | Romanian meaning                                                                        | Romanian (firmware 1, settings variant 1, main bootloader)        |
| -------- | --------------------------------------------------------------------------------------- | ----------------------------------------------------------------- |
| `:acc`   | the name with its article: subject, object, and after any preposition (din, în, pe, cu) | firmware-ul 1, varianta de setări 1, bootloader-ul principal      |
| `:gen`   | genitive-dative                                                                         | firmware-ului 1, variantei de setări 1, bootloader-ului principal |
| `:dat`   | the same form as `:gen`                                                                 | firmware-ului 1, variantei de setări 1                            |
| `:loc`   | "în" + the `:acc` form                                                                  | în firmware-ul 1                                                  |
| `:ins`   | the `:acc` form with a capital letter, for one name starting a sentence                 | Firmware-ul 1, Varianta de setări 1                               |

- **The plain name is the bare name** ("Firmware 1", "Bootloader principal"): a table cell, a heading, a name before a colon. The forms carry the article. Templates write `:acc` where the name is a subject or an object, so the grammar shows in the template.
- **"al/a/ai/ale" belongs to the template.** A genitive right after a noun with its article needs nothing ("imaginea {target:gen}" → "imaginea firmware-ului 1"); after an adjective or a noun without its article, the template writes the possessive article that agrees with that noun ("blocul de 64 KB al {target:gen}").
- **A list in `:gen`** repeats the case on each name ("firmware-ului 1 și bootloader-ului principal"). `:ins` is for one name only, as in the Romance languages: a plural sentence starts another way.
- **A param that is not a name** (an error text, a count) goes after a colon: `'{target}: {error}'`.

### Hungarian: the article and the suffix belong to the name

Hungarian says "in", "into", "from", "with" as a suffix on the noun, and the article before a name depends on how its first word is said ("az 1-es firmware", "a 2-es firmware"). Both live in the name's case forms, so a template only names the case:

| Selector | Hungarian meaning              | main bootloader    |
| -------- | ------------------------------ | ------------------ |
| `:nom`   | subject, possessor             | a fő bootloader    |
| `:acc`   | object                         | a fő bootloadert   |
| `:ine`   | in                             | a fő bootloaderben |
| `:ill`   | into                           | a fő bootloaderbe  |
| `:ela`   | out of, from (booting from)    | a fő bootloaderből |
| `:all`   | to, for                        | a fő bootloaderhez |
| `:ade`   | at; "than" after a comparative | a fő bootloadernél |
| `:ins`   | with                           | a fő bootloaderrel |

- **The plain name has no article** ("Fő bootloader", "Firmware 1"): a table cell, a heading, a name before a colon or in a list after one. Every case form starts with a lower-case article, so a sentence never starts with a declined name; the template puts a word before it ("Üres a fő bootloader", "Most a fő bootloaderből indul").
- **The number has its own forms** where the article changes with it: 1 takes "az", 2 and 3 take "a" (`'target.firmwareInSentence:nom#1': 'az {number}-es firmware'` next to `'target.firmwareInSentence:nom': 'a {number}-es firmware'`); the main and backed-up bootloader have no number and need none.
- **Lists:** each name takes the case (the default `'each'`), since every name says its noun: "a fő bootloaderbe és a mentett bootloaderbe".
- **Numbers, versions, sizes and file names** take no suffix and no article in a template (both depend on how the value is read): they go after a colon or in brackets. A unit the template writes itself takes its suffix after a hyphen ("64 KB-os").

### Bulgarian: the full and the short article

Bulgarian has no cases, but the definite article sits on the noun and has two forms for a masculine noun: the full article for a subject, the short one everywhere else. Prepositions stay in the template and do not change the name ("във фърмуера 1", "от фърмуера 1"):

| Selector | Bulgarian meaning                                                | firmware 1  |
| -------- | ---------------------------------------------------------------- | ----------- |
| `:nom`   | full article: the subject                                        | фърмуерът 1 |
| `:acc`   | short article: an object, and after any preposition              | фърмуера 1  |
| `:ins`   | the `:nom` form with a capital, for one name starting a sentence | Фърмуерът 1 |

- **The plain name has no article**: "Фърмуер 1" (the label), "фърмуер 1" (inside a sentence), for a table cell, a heading, a name before a colon or in a list after one. The label forms (`target.firmware`, …) carry the same lower-case `:nom`/`:acc` forms as the sentence forms.
- **`:ins` is for one name only**, as in the Romance languages; a plural sentence starts another way.
- **A param that is not a name** stays plain, after a colon ("{target}: {error}").

A new page sentence with an image target in it: list the key's name params in `names.ts`, and pass the names with the `…Ref` helpers. Use `targetWords`/`targetName`/`targetList` (strings) only where the name stands alone (a table cell, a label).

## Markup and slots

Strings keep the mini-markup of `lib/rich-text.tsx`: `**bold**`, `*em*`, `` `code` ``. `t()` returns the markup unchanged, for `<Rich>`/`<RichParagraphs>` or `plainText()`. `rich()` renders it.

To put a link or a component inside a sentence, use a slot: `<name>text</name>` wraps the text, and `<name/>` places an element on its own. The translator can move the slot anywhere in the sentence.

```tsx
// 'Installed app · <address/>'
rich('bootloader:app.title', {
  slots: { address: () => <code id="app-address">{appAddress}</code> },
});
// '{target} · <address/>'
rich('patch:title', {
  params: { target: targetName('firmware') },
  slots: { address: () => <code id="patch-address">0x{imageTargets.firmware.addr}</code> },
});
```

Rules:

- The markup is parsed before the params are filled in, so a param value is always plain text. A file name with `*` in it stays as it is.
- Markup inside a slot's text works. Markup that crosses a slot's edge, nested slots, and nested markup do not.
- If a slot is not passed, its text is rendered without the wrapper.
- Name slots after their role (`address`, `link`, `button`), not by number.

## `t` outside React

Hooks and libs import the plain function: `import { t } from '@/i18n'`. It reads the language in use when it is called.

- Call it when the text is about to be shown, not once at module load. `const LABEL = t('…')` at the top of a module is fixed in English forever. Use a function, like `blockOptions()` in `flash.tsx` or `unsupportedText()` in `session.ts`.
- App re-renders the whole page on a switch, so `t()` called during render is always current. A string stored in React state stays in the language it was made in. Store the key and params (or the data) and translate at render time when that matters, or accept it for short-lived messages.
- Memoised text needs the language in its deps: `const lang = useLanguage(); useMemo(() => build(), [data, lang])`.

### Patterns that work

- **Text kept in state** (the notice, a progress line, the Flash restore progress). `useLine()` in `session.ts` is `useState` for text: `setNotice(() => t('commands:notice.connectFirst'))` stores a function that says the text in the language in use each time the page renders, so a language switch changes it; a plain string (a device's message, `errorMessage(error)`) stays as it is. Data that is not text is stored as data and said at render (`settingsResult` is the variant; the Settings tab says "Detected variant 2 · 64 bytes in flash." from it). A dialog's title and detail (`ask(title, detail)`) are said when it opens and stay in that language: it is modal, so no switch happens meanwhile.
- **Activity names.** `activity` holds English values (code compares them, the Electron harness waits for `Idle`); `activityText(activity)` in `session.ts` says one in the language in use, in the console's status line only.
- **Status lines.** The Read button's line (`commands:read.*`), the Flash restore's progress line (`flash:restore.*`, then core's `result.*`) and the Settings result are text kept in state (`useLine`, `setProgress(() => t('…'))`) or data said at render: they follow a language switch until the next run replaces them.
- **Module-level tables.** Make them a function called at render, or hold keys and say them at render: `blockOptions()` in `flash.tsx` (the 64 block options, memoised with the language in its deps), `activityKeys` in `session.ts` (activity value to key).
- **Shown and logged.** When the same sentence goes on the page and into the USB console's log, keep one entry and pass the translate function: `unsupportedText(translate)` in `session.ts` (the notice says it with `t`, the console's first line with `tEnglish`), the Start app notice (`next(tEnglish)` goes to the log, `next(t)` to the page) and `settings:result.detected` (logged with `tEnglish`, shown with `t`). `tEnglish(key, params)` is `t` in English whatever the language; `Translate` is its type.
- **A `DeviceError` made by the page.** Its message is English (it is logged) and it carries a code: `new DeviceError(RESULT_WORDS.cancelled())`; the page shows it with `coreText(errorCoreMessage(error) ?? errorMessage(error))`.
- **Lists of names.** `listAnd(names)` joins with `common:list.and` (`{first} and {second}`, pairwise), so English stays "A and B and C"; `listComma` and `listThen` are the plain and the ordered lists; `targetList(ids)` in `lib/target-names.ts` names image targets inside a sentence ("firmware 1, firmware 2 and main bootloader"); as a param, pass `targetListRef(ids)` so the language can decline each name (see "Cases"). `listSemicolon(clauses)` joins clauses with `common:list.semicolon` ("; " in English): the partial read's notice. Don't join a list shown on the page with `join(', ')` or `join('; ')`.
- **Code, hex, file names inside a sentence.** Pass them as params inside `code` markup: ``'USB bootloader · `{id}`'``.
- **Variants, not suffixes.** "Partial ZIP download requested. See errors.txt." (`commands:read.partial`) is its own key next to `commands:read.done`, and `images:write.confirmTrailer` next to `images:write.confirm`; never append `' (partial)'`.
- **Core's sentences.** `host/shared` keeps its English (the CLI and the USB console's log print it) and gives the sentences the page shows a `CoreMessage` too: `{ code, params, text }` (`host/shared/message.ts`, the same file as seek's `message.ts` with image targets for banks). The builders are in `host/shared/words.ts`: `ERROR_WORDS` (the thrown sentences: `throw new DeviceError(ERROR_WORDS.flashAddressInvalid())`; the error keeps `message` as the English and carries `coreMessage`, `errorCoreMessage(error)`), `PROGRESS_WORDS` (the status lines a `Progress` callback gets as `progress(text, message)`) and `RESULT_WORDS` (how a run ends, the parts of a partial quick read that failed). A sentence that is also a result in text (`writeFlash`) has a `…Message` twin next to it (`writeFlashMessage`) that returns the message; the string one returns its `text`, so the CLI and the tests are unchanged. Show a message with `coreText(message)` from `lib/core-text.ts`, which renders `core:<code>` with each param translated (a nested message, an image target via `common:target.*`, a list via `common:list.*`); `coreTexts(messages, texts)` takes a message list with its English fallback (`readSnapshot`'s `errorMessages` beside `errors`), `recordedCoreText(message, text)` and `recordedText(message, text)` a saved sentence. A plain string passes through as it is. Show any caught error with `coreText(errorCoreMessage(error) ?? errorMessage(error))`, set as a function (`setNotice(() => …)`) so it follows a language switch; a progress callback goes through `progressLine(setLine)` (session.ts). To give a sentence a code: add its builder to `words.ts` without changing `text`, its template to `locales/en/core.ts` and a sample to `core-messages.test.ts` (it fails on any drift, on a template no sample reaches, on a code `words.ts` makes that no sample reaches, on a builder nothing uses and on a thrown sentence in `host/shared` that has no code). Not given a code, on purpose: what the device replies (`error: …`), what the browser or the USB stack says (shown as it is, or inside a sentence as `{error}`), the USB console's log lines and the CLI's own sentences. Where the page still shows core English, a `// i18n: core message` comment marks it: `grep -rn "i18n: core message" host/browser` is the to-do list (none left after phase 3).

## What stays English

Keep these in English, in every language:

- hex values, addresses, CRC and SHA-256 values, USB ids (`cafe:4101`), versions, file names;
- the USB console's log lines (`monitor.log(...)`, `log(...)` in `session.ts`) and the copied log;
- what the device replies (`error: …`, `pong`), and a browser's or the USB stack's own error text;
- the command names typed into the console (`ping`, `read`, `crc`, `flash-map`), the activity values (`Idle`, `Connecting`, …: state that code compares) and the names of the patches (`3.8.1.24 8->32`);
- the chip name (`LPC4330`), the identity line (`WebUSB bulk VID PID`), the app's own name `app`, the log row kinds (`RX`, `TX`, `SYS`, `ERR`) and the traffic counters' `TX` and `RX`;
- the CLI.

Translate the UI labels around them. Don't put the values in the dictionary at all: pass them as params (``'USB bootloader · `{id}`'``). If an English-only program is named in the text (J-Link, Chrome), keep its name in English. Explain such cases in a comment above the key.

There is no "machine translation" label and no English shown under translated text: the owner declined both.

## How to add a language

Written for the agent that translates one language. You work from the English dictionaries alone; the code is there when a comment is not enough. The comments above the keys (`/** … */`) say what a key is, what its params are and what a word refers to: read them, and read the header of `locales/en/common.ts` first, it explains the words the whole page uses ("slot 1" and "slot 2" are key slots, not firmware slots).

1. **Copy English.** `cp -R host/browser/i18n/locales/en host/browser/i18n/locales/<code>` (none yet: only English is registered; the other 19 languages are planned entries in `languages.ts`: `cs`, `de`, `et`, `es`, `fr`, `it`, `lv`, `lt`, `hu`, `pl`, `pt`, `ro`, `sk`, `sl`, `sr`, `bg`, `ru`, `uk`, `zh-Hans`).
2. **Translate each namespace file.** Change the type line and translate every value; keep every key and every comment's meaning (you may translate the comments or leave them):
   ```ts
   import type { Translation } from '../../types';
   export default {
     'connect.connect': 'Gerät verbinden' /* every key */,
   } satisfies Translation<'app', 'de'>;
   ```
   A missing key, an extra key, or a string where English has plural forms is a compile error.
3. **`locales/<code>/index.ts`:**
   ```ts
   import type { Dictionary } from '../../types';
   // the same imports as en/index.ts
   const de: Dictionary = {
     common,
     app,
     core,
     shared,
     commands,
     images,
     settings,
     flash,
     patch,
     bootloader,
   };
   export default de;
   ```
4. **Register it**, in the same commit as your dictionaries (the types accept only a complete language):
   - **`languages.ts`:** add the code to `LanguageCode` (it is there already for the planned ones), and replace the language's commented entry in `LANGUAGES` with the real one, at its place in the switcher (below): `{ code: 'cs', name: 'Čeština', load: () => import('./locales/cs').then((m) => m.default) }`. Serbian has `htmlLang: 'sr-Latn'` (the page is in Latin script) and Portuguese `htmlLang: 'pt-PT'`; a `listCase` says how a case asked of a list reaches its names: Hungarian has none (each name takes the case, see "Hungarian"), Estonian `listCase: { lastOnly: ['ter', 'ess', 'abe', 'com'], before: 'gen' }` (see "Cases"). The planned entries are already commented in `languages.ts` with these options.
   - **`<html lang>`** and each switcher option's `lang` come from `htmlLang`, else the code: nothing more to do.
   - **Detection:** nothing to do. `?lang=`, the kept choice and `navigator.languages` match the registry exactly, then by primary subtag: `cs-CZ` → `cs`, `sl-SI` → `sl`, and `sr`, `sr-RS`, `sr-Latn-RS`, `sr-Cyrl-RS` all → `sr` (`languages.test.tsx`).
   - **Switcher position:** where the rule puts it. The rule is English first, then the native names in Latin script in alphabetical order, then Cyrillic, then Chinese: English, Čeština, Deutsch, Eesti, Español, Français, Italiano, Latviešu, Lietuvių, Magyar, Polski, Português, Română, Slovenčina, Slovenščina, Srpski, Български, Русский, Українська, 简体中文. `languages.test.tsx` checks the order from the names.
   - **Plural categories:** `PluralCategoriesOf` in `types.ts` already has the twenty planned languages, each with the categories its `Intl.PluralRules` uses; your files name the language (`Translation<'<ns>', '<code>'>`).
   - **Tests and the Electron harness that list or read languages:** nothing to edit but one. `locales.test.ts` and `core-messages.test.ts` cover every registered language; `pseudo-locale.test.tsx` renders the page in a pseudo language it registers itself (as `pl`, replacing a real Polish for that test); the Electron harness (`npm run test:browser`, `tests/electron/app.cjs`) opens the page at 360 px in every language the switcher offers (it reads them from `#language-switch`), so a new language is covered with no edit, and `--langs de,fr` limits a run (`npm run test:electron:run -- --mock --langs de`); `languages.test.tsx` already lists the twenty languages in the switcher's order (nothing to add for a planned one); `i18n.test.tsx` uses its own fake registry.
   - **The language sentences:** add your language, in the switcher's order, to the root `README.md`'s language line and to step 1 above (the integrator does the root `README.md` at the end).
5. **Check it:** `npm run check`, then `npm test` (`locales.test.ts` checks every registered language against English: keys, plural forms, `{params}` and `<slots>`), then `npm run build`, then `npm run test:browser` (the narrow layout of your language: no tab, button or notice sticks out of its panel at 360 px; a failure lists the language, state, element and widths, and the fix is a shorter word, not a smaller font). Run prettier with seek's config (`prettier.config.mjs` in the seek repo) on your files: the dictionaries keep seek's formatting (single quotes, 2 spaces), not this repo's 4-space style.

The language loads only when someone picks it (a dynamic `import()`, its own chunk in `dist/web`; the standalone `dist/app.html` has them all inline), so a new language adds nothing to the English page.

### Conventions

- **Plain words.** The page is for people who flash boards, not firmware engineers. Say it the way a careful manual in your language would. Keep sentences short, as the English does.
- **Key slots are not firmware slots.** "slot 1" and "slot 2" in "Firmware · Key A (slot 1)" and "Settings variant · Key B (slot 2)" are the two places the device keeps its hardware AES keys: Key A in slot 1, Key B in slot 2. Translate "slot" there as a place a key is kept, never as a firmware slot or bank, and keep "Key A", "Key B" and the digits. This app has no firmware slots in the sense of the sibling page (slot A, B, recovery R): its three firmware images are "Firmware 1", "Firmware 2" and "Firmware 3", and if you know the sibling page, do not use its word for a slot here.
- **Image target names:** `common:target.*` builds them (Firmware 1 to 3, Main bootloader, Backed-up bootloader, Settings variant 1 and 2); keep the Latin digit (`{number}`). These are the names a language declines ("Write {target}", "from {target}"): see "Cases".
- **Units:** the English here writes **KiB and MiB** ("64 KiB block", "4 MiB flash"); write sizes as KB and MB, never the KiB/MiB style, in the translation (a namespace comment that says KiB/MiB stay is overruled by this line). Write them in your language's usual form: Russian and Ukrainian **КБ/МБ** (never КиБ/МиБ), French **Ko/Mo**, every other language KB/MB. The English writes "bytes" as a word ("{size} bytes", "exactly 65,536 bytes"): where a number that varies stands before it (`settings:variant.option`, `settings:result.detected`, `patch:row.size`) and the noun changes with the number in your language, use the unit's abbreviation (Russian and Ukrainian **Б**, French **o**, every other language **B**) so one string fits every count: these keys are not plural entries. A number the dictionary inserts as `{size}` or `{count}` is inserted as it is (no grouping): don't add separators around it. The numbers the English writes by hand inside a sentence ("65,536", "1–65,024") take your language's own grouping.
- **Keep as they are:** hex values (`0x…`), CRC and SHA-256 values, versions, file names and paths (`errors.txt`), USB ids (`cafe:4101`, `cafe:4111`), command names typed into the console (`ping`, `read`, `crc`, `flash-map`), checksum and format names (CRC, CRC32, SHA-256, UTF-8, CRLF, ZIP), product and program names (LPC4330, J-Link, JTAG, WebUSB, Chrome, Edge, Android), and anything in `` `code` ``.
- **Buttons the text names.** When a sentence names a button ("choose _Connect device_"), use the button's own translation from `app`/`common`/`commands`, word for word: the page passes it in as a param (`{connect}`, `{identify}`, `{flash}`, `{commands}`, `{reset}`, `{startApp}`), so it is already the same words.
- **Capitals:** keep the English's. A value that starts lower case is said inside another sentence or after a label; one that starts upper case stands alone.
- **Plurals:** give the forms your language uses (`Intl.PluralRules` categories): ru/uk/pl/cs/sk/lt `one, few, many, other`; es/fr/it/pt `one, many, other`; ro `one, few, other`; sr `one, few, other`; sl `one, two, few, other`; lv `zero, one, other`; de/et/hu/bg `one, other`; zh-Hans `other` only. Only a few keys have plural forms (`common:count.blocks`, `flash:restore.confirm`); the English of `flash:restore.confirm` says "1 changed 64 KiB blocks" for one block too: give each count its right form.
- **Cases** (Polish, Russian, Ukrainian, German; see "Cases" above; French, Italian, Spanish and Portuguese use the same selectors for the article and its contraction, see "Romance languages"; Romanian for the article and the genitive-dative, see "Romanian"). An image target inside a sentence can be asked for in a case: `{target:gen}`, `{target:dat}`, `{target:acc}`, `{target:ins}`, `{target:loc}`, and the others in the table under "Cases" (`{target:ill}`, `{main:com}`, …). Two steps:
  1. Give your forms once, next to the plain one, for each name: in `common.ts`, `'target.mainBootloaderInSentence:gen': 'głównego bootloadera'`, `'target.mainBootloaderInSentence:loc': 'głównym bootloaderze'` (and `target.mainBootloader:*` for the label forms, which `images:write.detail`, `patch:patch.confirm` and `core:read.failed` use as names), and so on for each of the four names. Write only the cases your language uses; a case you leave out is said in the plain form.
  2. In a sentence, write the case the grammar needs: `'Zapisz w {target:loc}'`, `'Kopiuj z {main:gen}'`. Don't work round a case with a colon or brackets ("z: {target}") any more.

  Which params are names: the `{target}`, `{main}` and `{backedUp}` of the keys `names.ts` lists (page namespaces; `images:write.title`, `images:read.bootloader`, `images:write.detail`, `patch:result.checking`, `patch:patch.confirm`, `patch:unpatch.confirm`), and in `core` the params its header lists as an image target. A param that is sometimes a whole sentence takes no case: turn the sentence so the plain form fits. A case on any other param fails `locales.test.ts` or `core-messages.test.ts`; if a sentence needs a case on a page param that is not listed, ask the integrator (the code must pass a name there).

- **Params** arrive either already translated (another key, an image target, a list) or as data that stays as it is (hex, sizes, versions, file names). The comment above a key says which when it matters; the `core` namespace lists them all at its top.
- **What stays English** whatever the language: the USB console's log lines, the copied log, the CLI, what the device itself replies (`error: …`), and a browser's or the USB stack's own error text inside a translated sentence. See "What stays English" above.
- **Length.** The tab names, the button labels and the dialog buttons must be about as short as the English: the page is checked at 360 px wide with six tabs in one row, and the Electron harness fails on text that does not fit. A key note that says "length-sensitive" means it. If a natural word is long, take a shorter one (a verb for a button, an abbreviation people know), or reword the label.

### Notes for the languages added after Romanian

Czech, Estonian, Latvian, Lithuanian, Hungarian, Slovak, Slovenian, Serbian and Bulgarian. Each translator adds a section like "Romanian" above for their language when its selectors need explaining.

- **Plural forms, which numbers get which.** cs, sk: `one` 1, `few` 2–4, `many` a fraction ("1,5 souboru"), `other` 0 and 5 up. lt: `one` 1, 21, 31 … (not 11), `few` 2–9, 22–29 … (not 12–19), `many` a fraction, `other` 0, 10–20, 30 …. lv: `zero` 0, 10–20, 30, 40 … ("0 failu"), `one` 1, 21, 31 … (not 11), `other` the rest. sl: `one` 1, 101 …, `two` 2, 102 … (the dual), `few` 3, 4, 103, 104 … and fractions, `other` the rest. sr: `one` 1, 21 … (not 11), `few` 2–4, 22–24 … (not 12–14), `other` the rest. et, hu, bg: `one` 1, `other` the rest. Hungarian says the noun after a number in the singular ("3 blokk"), so its `one` and `other` often read the same; Estonian puts it in the partitive singular ("2 plokki", "5 plokki"), in the `other` form.
- **Czech, Slovak, Slovenian, Serbian, Lithuanian, Latvian** decline the name like Polish: give `gen`, `dat`, `acc`, `ins`, `loc` forms ("v hlavním bootloaderu", "s hlavním bootloaderem"). No language here needs the vocative for a name. Czech and Slovak also give `nom`, the lower-case subject form ("Změní se jen {target:nom}", "Zmení sa iba {target:nom}"): a page template that receives the label form (capital, `patch:patch.confirm`) must not put a plain `{target}` in a sentence. Where two nouns of one sentence could swap roles (Czech and Slovak neuter nouns have one form for nominative and accusative: "Soubor … zakóduje zařízení" reads as "the file encodes the device"), use the passive ("bude zakódován zařízením").
- **Hungarian:** the suffix follows the noun's vowels, not the number's ("a fő bootloaderben", "az 1-es firmware"). The article is "az" before a vowel sound: 1 (_egy_) takes "az", 2 (_kettő_) and 3 (_három_) take "a". Put the article in the names' case forms and give the number 1 its own form (`'target.firmwareInSentence:nom#1': 'az {number}-es firmware'`); never write "a" or "az" before a name param in a template. Each name in a list takes the case (no `listCase`): every name says its noun, and standard Hungarian then repeats the suffix ("a fő bootloaderbe és a mentett bootloaderbe"; only a shared noun said once takes it once). Hungarian has no gender and uses `:ins` for "with". The section "Hungarian" above has the rest.
- **Estonian:** the case is a suffix on the noun, as in Hungarian, with `:gen` and `:par` doing much of the work: a finished object in the genitive, an unfinished one, a negated one and a counted noun in the partitive. Firmware is "püsivara" and the ending lands on that noun, with the number after it: püsivara 1, püsivaras 1 (in), püsivarasse 1 (into), püsivarast 1 (from), püsivaraga 1 (with); its nominative, genitive and partitive are all "püsivara". The label forms carry a lower-case `:nom` and lower-case case forms, so a name inside a sentence is lower case; a declined name never opens a sentence. `listCase` puts the terminative, essive, abessive and comitative on the last name only, with the names before it in the genitive.
- **Latvian:** no article. Firmware is "aparātprogrammatūra" (aparātprogrammatūra 1, aparātprogrammatūrā 1 in the locative, aparātprogrammatūru 1 in the accusative). "Into" is the locative ("ierakstīt aparātprogrammatūrā 1"). The instrumental is "ar" + the accusative in the singular, so `:ins` is that whole phrase ("ar aparātprogrammatūru 1"). The label forms carry a lower-case `:nom` for a name inside a sentence. Plurals are `zero` (0, 10–20, 30 …: the genitive plural), `one` (1, 21 …) and `other`.
- **Serbian:** Latin script only (č, ć, đ, š, ž), never Cyrillic: the registry says `htmlLang: 'sr-Latn'`, and a browser set to Serbian Cyrillic gets this page too. Use the ekavian standard of Serbia. Every name is masculine inanimate or feminine, so the plain accusative of "firmver 1" and "glavni butloder" equals the nominative; the forms are given all the same (`nom gen dat acc ins loc`). Thousands are grouped with a dot (65.536) and the number is joined to its unit with a no-break space; a count that ends in 2 to 4 takes "bajta" ("65.024 bajta"), so a counted param uses "B". A button is pressed ("Pritisnite {connect}") and the board or app is chosen with its own verb ("i izaberite ploču").
- **Portuguese:** European Portuguese spelling and vocabulary (pt-PT), not Brazilian: the registry says `htmlLang: 'pt-PT'`, and a browser set to `pt-BR` gets this page too (`pt-BR` → `pt`). Write _ficheiro_ (not _arquivo_), as seek's `pt` does, and the pt-PT form of the progressive (_a ler_, not _lendo_).
- **Lithuanian:** "in" is the locative with no preposition (`{target:loc}`); "into" is "į" + `{target:acc}`: no illative. The label forms carry a lower-case `:nom` for a subject inside a sentence. A name never starts a sentence in a case form: the template puts another word first.
- **Slovenian:** a negated verb takes the genitive; the dual has its own plural form (`two`: 2, 102 …) and binds the verb. Firmware is "vdelana programska oprema". The four names are feminine except the main bootloader (`nom gen dat acc ins loc`: "vdelano programsko opremo 1" `acc`/`ins`, "vdelani programski opremi 1" `dat`/`loc`); a counted noun is acc after a verb (`one` "spremenjeni blok", `two` "spremenjena bloka", `few` "spremenjene bloke", `other` "spremenjenih blokov"); a byte count that could end in 3 or 4 is written "B" (4 194 304 B), because the noun then takes the nominative plural. A one-letter preposition or conjunction (v, k, h, s, z, o, a, i) is joined to the next word with a no-break space. A button is pressed ("Pritisnite {connect}", as seek's sl) and the board or app is chosen with its own verb ("in izberite ploščo"); a limit after "do" takes the genitive, so "največ trije poskusi", not "do trije".
- **Bulgarian:** no noun cases, but the definite article sits on the noun, as in Romanian: the full article for a subject (`:nom`), the short article as an object and after a preposition (`:acc`); the plain `{target}` is the label without an article. Sizes in Cyrillic like Russian and Ukrainian: **КБ, МБ, Б**. The names give `nom`, `acc`, `ins` on all eight keys (the label forms too); "във" is needed before a word that starts with в or ф, so a template that must work for every name puts "на" before it ("Запис на {target:acc}", "Проверка на {target:acc}"). The settings variant is "вариант 1 на настройките" (the number follows the noun, the article lands on it: "вариантът 1 на настройките"). A button is pressed ("Натиснете {connect}", as seek's bg) and the board or app is chosen with its own verb ("и изберете платката"). USB recovery "аварийно възстановяване през USB" and the flash Restore "възстановяване" share a root, told apart by "аварийно" (seek's bg uses the same root for its recovery slot).
- **Fonts:** the page uses the system's own fonts (`font: … -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif` for text, `--mono` `"SFMono-Regular", Consolas, "Liberation Mono", monospace` for the console), which cover every letter these languages use (ő ű, č ď ě ň ř ů ľ ĺ ŕ, ā ē ī ū ģ ķ ļ ņ ė į ų õ, đ ć, Cyrillic, Chinese). Nothing to do.
- **Chinese:** Simplified, with Chinese full-width punctuation (，。：); follow seek's `zh-Hans` for the spacing around Latin words and numbers.

### Words to reuse from the sibling page (seek)

This page and the Seek firmware backup page (`packages/web/src/i18n/locales/<code>/` in the seek repo) are meant to read alike. Before you translate a word, look at how seek's translation of the same language says it, and use the same word:

| Word here                                        | Seek key to look up (its `en` is the same word)                                       |
| ------------------------------------------------ | ------------------------------------------------------------------------------------- |
| Connect device                                   | `app:connect.connect`                                                                 |
| Cancel                                           | `common:cancel`                                                                       |
| Language                                         | `app:language.label`                                                                  |
| Bootloader                                       | `shared:deviceInfo.bootloader`                                                        |
| Version                                          | `shared:deviceInfo.version`                                                           |
| Key A, Key B ("Key" translated, the letter kept) | `core:keyName.keyA`, `core:keyName.keyB`                                              |
| backup (the file saved before a write)           | `shared:backup.downloadNote`, `core:backup.*`                                         |
| read, dump (copy from the device to a file)      | `slots:actions.read`, `slots:table.dump`                                              |
| write / flash (program flash)                    | `slots:table.flashPlain`                                                              |
| firmware, plaintext/decrypted image, checksum    | `core:restore.warn.otherFirmware`, `slots:table.flashPlain`, `slots:preview.checksum` |

Seek's page says "decrypted" and "encrypted" for the same AES step this page calls "decoded" and "encoded". Translate what this page says: your language's usual word for encode and decode (as the board's `encode-…` commands are named), not seek's encrypt/decrypt. Seek's word for a firmware slot or bank is not this page's "slot" (see Conventions).

### Glossary

| English                                | Means                                                                                                                                          |
| -------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------- |
| bootloader                             | the small program the device starts first; the USB bootloader (`cafe:4101`) is the mode the console talks to to start the app                  |
| main bootloader / backed-up bootloader | the bootloader at the start of flash (`0x14000000`) / a copy of it kept at `0x143f0000` as a spare                                             |
| firmware, Firmware 1 to 3              | the device's firmware images in flash; Firmware 1 (`0x14030000`) is the one the Patch tab works on                                             |
| flash block                            | 64 KiB of flash: the unit that is read, checked and written (the device's flash is 64 of them)                                                 |
| boot block, boot chain                 | the blocks the device starts through; writing one wrongly can stop USB recovery and need J-Link                                                |
| settings variant 1 / 2                 | the two layouts of the device's settings block (128 or 64 bytes)                                                                               |
| encode / decode, encoded / decoded     | to encrypt a plaintext file into the image the board boots (with a hardware key) / the reverse; say encode/decode, as the English does         |
| plaintext                              | a readable, not yet encoded, file (an image the console encodes for you)                                                                       |
| Key A, Key B, key slot 1, key slot 2   | the device's hardware AES keys: Key A is kept in slot 1, Key B in slot 2; translate "key" and "slot" (a key slot), keep the letters and digits |
| CRC, CRC32                             | the checksum of a block or a transfer; the name stays                                                                                          |
| jump stub                              | the small piece of code that starts the installed app; the backed-up bootloader may be replaced by one                                         |
| trailer                                | the tag at the end of an encoded image (`CODE` for firmware, `BOOT` for a bootloader)                                                          |
| J-Link                                 | SEGGER's hardware programmer, the last resort when USB recovery is lost; the name stays                                                        |
| backup                                 | the file the page downloads before it writes anything; the previous block or the whole flash                                                   |
| read / dump                            | copy from the device into a file (Read, Read all flash, Read block, Read settings)                                                             |
| write / flash                          | program the device's flash (Write block, Write all flash, Write image); asks first                                                             |
| restore                                | write a whole 4 MiB flash backup back, skipping the running app and the blocks that already match                                              |
| patch / unpatch                        | apply or remove an edit of the installed firmware (`3.8.1.24 8->32`: the patch's name stays)                                                   |
| stock / patched                        | the firmware is the original / has a patch applied                                                                                             |
| the running app                        | the app the device is running now: its block is never written                                                                                  |

### Checking a language by hand

`pseudo-locale.test.tsx` renders the real page (`main.tsx`) in a pseudo language and fails on any English left outside a short, commented allowlist. The board is the Electron harness's mock (`host/tests/snapshot-board.cjs`) behind a fake `navigator.usb`, so the whole page runs: no device with every tab and a notice made by a typed line (a bad flash offset, Reset with nothing connected, an unknown command); an unsupported browser and an insecure address; the connected app, a quick read with each of its progress lines and the settings it detected, and a read some parts of which failed; every confirm dialog the page asks (Reset, Boot firmware, a block replacement and the boot-block review, a restore and its cancellation, an image write with and without a trailer, the backup question, backing up the bootloader, a settings write, Patch and Unpatch, Start app); the Patch tab not identified, stock, patched and unknown; the bootloader connected, then Start app and its notice; a block file of the wrong size, a restore file of the wrong size, a USB timeout, a read that stops, an error with no code (the mock board's `Unexpected command: …`, which shows as it is and is the one allowlisted English) and a handful of core sentences with params. Calls the mock board cannot serve (an image write, a patch, identifying the firmware) are replaced on `App11.prototype` to reach the question around them. It cannot reach, so check these by hand with `npm run dev` and `?lang=<code>`: the language menu opened; a live board's own errors (a stall, an `error: …` reply, a browser's `DOMException`); the Flash restore's write progress lines after the confirmation (the mock has no writable flash); the Images tab's real encode and write outcome; the copy-log button's clipboard result. Where the page shows core text, the drift test (`core-messages.test.ts`) proves every core code has a template. The Electron harness (`npm run test:browser`) checks the 360 px layout of every registered language, with every tab, the connection guide, a notice and a confirm dialog; it needs no hand check beyond a look at the result.

## How the language is chosen

The first match wins:

1. `?lang=xx` in the URL, for that visit only. For example `…/?lang=ru`.
2. The choice saved from the switcher (`localStorage['bl-jmp:lang']`; storage that throws counts as no choice).
3. The first entry in `navigator.languages` whose primary subtag matches (`zh-TW` → `zh-Hans`, `pt-BR` → `pt`, `ro-MD` → `ro`; once registered, `sr-Cyrl-RS` → `sr`, `cs-CZ` → `cs`).
4. English.

`main.tsx` awaits `initI18n()` before the first render, so English never flashes first. A switch loads the language first, then re-renders. `<html lang>` always matches the language in use: its code, or the more specific tag its registry entry names (`htmlLang`: `pt` is `pt-PT`), which hyphenation and screen-reader voices key on. A pick in the switcher is saved and removes `?lang=` from the address bar. A pick in one tab is followed by the page's other open tabs (`followLanguageChoice()`, called by `main.tsx`), which also drop their own `?lang=`.

## Tests

- `npm test` runs the node tests of `host/tests` and, in jsdom, every `*.test.ts(x)` under `host/browser` (`host/vitest.config.ts`: two projects, `host` and `browser`; `@/` is `host/browser`).
- `test-setup.ts` calls `resetI18n()` before every browser test, so every test runs in English whatever the machine's locale. Existing tests assert the English text and keep doing so: you don't need to change a test when you move its text into a dictionary. If one fails, the English changed.
- To test another language, mock the registry the way `i18n.test.tsx` does (`vi.mock('./languages', …)` with a fake dictionary), then `await act(async () => { await setLanguage('ru'); })`.
- `pseudo-locale.test.tsx` imports the real `main.tsx` into jsdom, with the Electron harness's mock board behind a fake `navigator.usb`, in a pseudo language: see "Checking a language by hand". `key-usage.test.ts` fails on a key nothing names (its `PENDING` list says why the one left stays) and on a key the source names that does not exist.
- `tests/electron/app.cjs` loads the built page with `?lang=en`, so a machine in another language cannot break it, and then opens it at 360 px in every language the switcher offers (`?lang=<code>`: each tab, the connection guide, a notice and a confirm dialog, with and without a connected mock board). Run it with `npm run test:browser` (and `npm run test:electron:run -- --mock --bootloader` for the bootloader mock) after any change to `main.tsx`, `session.ts`, `console.ts` or the tabs.
- Run `npm run check`, `npm test`, `npm run build` and `npm run test:browser`, then prettier on the ported files (below).
