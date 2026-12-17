# i18n: plan and handoff

Working file for the translation work on branch `i18n`. Every agent reads it first and updates it last. The integrator deletes it when the work is merged.

## Goal

Port the seek page's translation system into this repo's WebUSB console (`host/browser`), **as close to seek as possible**, so later changes can be synced between the two by diffing files. Then translate the console into the same 19 languages as seek.

Seek: `/Users/yrambler2001/things/a.noindex/seek/seek-thermal-firmware-backup` at commit `4d9ab30`. **Read-only**: never edit, commit, install or build there. Reading files and running its `node_modules/.bin/prettier` is fine.

Seek sources to port (read `packages/web/src/i18n/README.md` first; it is the spec):

| Seek                                                                                                          | Here (proposed)                                                                                                                         |
| ------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/web/src/i18n/*` (store, format, rich, react, detect, languages, types, names, index, test-pseudo, tests, README) | `host/browser/i18n/*`, same file names                                                                                                                                           |
| `packages/web/src/i18n/locales/en/*`                                                                          | `host/browser/i18n/locales/en/*`, this app's namespaces                                                                                                                              |
| `packages/web/src/lib/rich-text.tsx`, `lib/core-text.ts`, `lib/bank-names.ts`                                  | `host/browser/lib/rich-text.tsx`, `lib/core-text.ts`, `lib/<this app's names>.ts`                                                                                                   |
| `packages/web/src/components/LanguageSwitch.tsx`                                                              | `host/browser/components/LanguageSwitch.tsx`, in this app's look (plain CSS in `style.css`, the `<Icon>` sprite in `index.html`; no Tailwind, lucide or radix)                       |
| `packages/core/src/message.ts`                                                                                | `host/shared/message.ts` (CoreMessage: code + params + the English `text`)                                                                                                         |
| `packages/web/src/test-setup.ts` (the `resetI18n()` part), `packages/web/vitest.config.ts`                     | a jsdom test setup for the i18n tests; `npm test` runs them with the existing node tests                                                                                           |

## Owner decisions (2026-12-17)

- The **whole** seek system: typed dictionaries, params, plurals, the **grammatical cases system** (kept even where this app does not need it yet), rich markup and slots, the **full core-messages machinery** with its drift test, `tEnglish`, detection, lazy locale chunks, the switcher, the parity, key-usage, cases, languages and pseudo-locale tests, the README. One system, kept in step with seek.
- Languages: the same as seek, in seek's switcher order: English, Čeština (cs), Deutsch (de), Eesti (et), Español (es), Français (fr), Italiano (it), Latviešu (lv), Lietuvių (lt), Magyar (hu), Polski (pl), Português (pt, `htmlLang: 'pt-PT'`), Română (ro), Slovenčina (sk), Slovenščina (sl), Srpski (sr, `htmlLang: 'sr-Latn'`), Български (bg), Русский (ru), Українська (uk), 简体中文 (zh-Hans).
- **Stays English**, as in seek: the USB console log lines (`monitor.log(...)`) and anything the device replies, the copied log, the CLI, hex values, addresses, CRCs, USB IDs (`cafe:4101`), versions, file names, command names typed into the console (`ping`, `flash-map`). The console's own labels and buttons are translated.
- Agents: Sonnet, **one at a time**, soft cap of **200 tool calls** each, handing off through this file.
- Local branch `i18n` only. Never push, never switch branches, never touch `main`.

## Sync rules (every agent)

1. **Copy seek's file first, then adapt.** Keep its formatting (prettier, 2 spaces, single quotes; format ported files with `/Users/yrambler2001/things/a.noindex/seek/seek-thermal-firmware-backup/node_modules/.bin/prettier --config /Users/yrambler2001/things/a.noindex/seek/seek-thermal-firmware-backup/prettier.config.mjs --write <files>`), its names, its comments, its function order. `diff -u <seek file> <ported file>` must show only real adaptations. Don't restyle ported files to this repo's 4-space style.
2. **Generic machinery stays identical; domain data is replaced.** Seek's banks (slot A/B, recovery R), key names, namespaces, `names.ts` lists and glossary become this app's equivalents. Where a generic file hardcodes seek's domain (e.g. `NameKey` in `types.ts`, `BANK_WORDS` in `message.ts`), keep the shape and swap the names. Don't delete a generic feature because this app does not use it yet; if a test of it needs seek's domain, adapt the test's data, not the feature.
3. **Code you add to this repo's existing files** (`main.tsx`, `flash.tsx`, `session.ts`, `host/shared/*.ts`, …) follows their style (4 spaces, double quotes).
4. **Imports.** Inside `host/browser`, ported files may keep seek's style (extensionless relative imports, and the `@/` alias if you add it to `host/tsconfig.json` `paths`, `host/vite.config.ts` and the vitest config, pointing at `host/browser`). `host/shared` is also run by Node's type stripping for the CLI (`node host/cli/main.ts`), so files there import with explicit `.ts` extensions and must not import from `host/browser`.
5. TypeScript here is 7.0.2 (seek 5.9), with `erasableSyntaxOnly` and `verbatimModuleSyntax`. React 19.3, Vite 8, Vitest 5. New devDependencies are pinned exactly, as the others are (`jsdom`: use the version seek resolves, `node_modules/jsdom/package.json` there).

## Things in this app to watch

- **`activity` is state and label at once** (`session.ts`: "Idle", "Connecting", "Checking firmware", "Comparing", "Writing", …). Code compares the values (`activity === "Checking firmware"` in `flash.tsx` and `console.ts`) and `tests/electron/app.cjs` waits for `"Idle"`. Keep the values English; translate where they are shown.
- **Thrown errors in `host/shared`** (`DeviceError`, `ProtocolError`, `Error`) reach the page through `setNotice`, the progress lines and the log. They are this app's core messages: their English `text` must stay exactly as it is (the CLI tests, `host/tests/usb.test.js` and the Electron harness assert it), with a code and params next to it.
- **Image target names and patch names** live in `host/shared` (`imageTargets[...].name`, `patchNames`) and are used by the CLI too: the page names them through its dictionaries (this app's counterpart of seek's bank and key names, and where the cases system applies: "Write {target:acc}", "from {target:gen}").
- **The Electron harness** (`tests/electron/app.cjs`) loads `dist/app.html` and asserts English. Once detection exists, pin English there (`win.loadFile(path, { query: { lang: 'en' } })` or equivalent) so a non-English machine cannot break it.
- **The standalone build** (`vite-plugin-singlefile`, `dist/app.html`) inlines every language; the Pages build (`dist/web`) gets one chunk per language. Both must build.
- `host/browser/index.html` has `<html lang="en">` and a `<title>`: `<html lang>` follows the language (seek's store does it); translate the title if seek does.
- `toLocaleString()` is used for byte counts in a few places: seek inserts numbers as `String(n)`; decide per place, and keep what the tests assert.

## Checks (every commit leaves these green)

```sh
cd /Users/yrambler2001/things/a.noindex/seek/bl-jmp
npm run check          # tsc -p host
npm test               # vitest: host/tests and the i18n tests
npm run build          # check + both web builds
npm run test:browser   # Electron + mock WebUSB (end of each phase, and after any change to main.tsx, session.ts, console.ts or the tabs)
```

Baseline on 2026-12-17 (branch point `f3677b7`): all green, 71 tests, Electron PASS on every check.

## Agent rules

- **Budget: 200 tool calls**, counting every call (parallel calls count one each). Keep a running count. At about **170**, start no new work: finish the current unit so the checks pass (or revert the unfinished part), commit, update **Status**, **Next agent starts here** and **Agent log** below, commit that, and stop. Never go past 200. Ending early when the phase is done is fine.
- One meaningful step per commit, messages like seek's (`i18n: …`), ending with:

  ```
  Co-Authored-By: Claude Sonnet 5.5 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01XmyUFFuHTyVD7B7aELSQjs
  ```

- Don't spawn agents. Don't push. Don't commit anything outside this repo. Use the scratchpad `/private/tmp/claude-501/s/579781259433/scratchpad` for temporary files.
- Not sure about a product decision? Pick the option closest to seek, write it under **Open questions**, and carry on.
- Your final message to the integrator: commits (hash + subject), tool calls used, check results with numbers, deviations from seek, open questions.

## Phases

1. **Infrastructure.** The machinery ported (see Goal), `en/common.ts` and `en/app.ts` with the shell (header, connection guide, status, connect button, notice, tab names, USB console panel, confirm dialog), the switcher in the header, `initI18n()` awaited before the first render, `<html lang>`, the jsdom test setup, the generic tests ported (`i18n`, `languages`, `locales`, `cases`, `key-usage` as far as the shell goes), English pinned in the Electron harness, the README ported with this app's namespace/owner table. English text on the page unchanged.
2. **Page strings.** Every remaining user-visible string in `host/browser` (`console.ts`, `session.ts`, `controls.tsx`, `images.tsx`, `flash.tsx`, the Commands/Bootloader/Monitor parts of `main.tsx`) into its namespace. English unchanged. Log lines stay English (`tEnglish` where a sentence is both shown and logged).
3. **Core messages.** `host/shared/message.ts`; each sentence `host/shared` makes that the page shows gets a code and params next to its unchanged English; the `core` namespace; `lib/core-text.ts`; `core-messages.test.ts` (every code's English template renders to the code's `text`, every template reached). The CLI prints the same English as before.
4. **Pre-translation audit.** `pseudo-locale.test.tsx` (the page and each tab rendered in a pseudo language, failing on leftover English outside a short commented allowlist), `key-usage.test.ts` complete, translator notes on unclear keys, README "How to add a language", conventions and a glossary for this app (and the per-language notes from seek that still apply).
5. **Translations**, about four languages per agent, in seek's order: (a) zh-Hans, de, pl, uk; (b) ru, fr, it, es; (c) pt, ro, cs, sk; (d) et, lv, lt, hu; (e) sl, sr, bg. Each language registered in the same commit as its dictionaries. Reuse seek's words for the same things (`locales/<code>/` there: "Connect device", firmware, bootloader, backup, slot, key, the units rule KB/MB, КБ/МБ, Ko/Mo) so the two pages read alike.
6. **Review passes**, a fresh agent per batch (not the translator): grammar, cases, plurals, button names quoted word for word, terminology against seek, layout at a narrow width.
7. **Integrator**: final checks, the root README's language line, delete this file.

## Status

| Phase | State |
| ----- | ----- |
| 1 Infrastructure | done (agent 1) |
| 2 Page strings | not started |
| 3 Core messages | not started |
| 4 Audit | not started |
| 5 Translations | not started |
| 6 Reviews | not started |
| 7 Integrator | not started |

## Next agent starts here

Phase 2 (page strings). Phase 1 is committed; `npm run check`, `npm test` (133 tests: 71 host + 62 i18n), `npm run build` and `npm run test:browser` (also `--mock --bootloader`) are green.

What exists (read `host/browser/i18n/README.md` first):

- `host/browser/i18n/*`: seek's machinery, English only registered (`languages.ts` has the other 19 as commented "planned" entries; uncomment each with its `locales/<code>/` in phase 5). `@/` is `host/browser` (tsconfig `paths`, `vite.config.ts`, `host/vitest.config.ts`). `npm test` = `vitest run --config host/vitest.config.ts`: project `host` (node, `host/tests`) and project `browser` (jsdom, `host/browser/**/*.test.ts(x)`, setup `host/browser/test-setup.ts`). jsdom 29.1.1 is the only new devDependency.
- Domain swap: seek's bank (slot A/B, recovery R) is the image target; `{letter}` is `{number}`; `BankLetter` is `TargetNumber` (`'1'|'2'|'3'`); `{bank}` is `{target}`; `common:bank.*` is `common:target.*` (`target.firmware`, `settings`, `mainBootloader`, `backedUpBootloader`, each with `InSentence`); `lib/bank-names.ts` is `lib/target-names.ts` (`targetName/Words/List`, `…Ref`, taking `imageTargets` ids: `firmware`, `firmware-2`, `firmware-3`, `bootloader`, `main-bootloader`, `1`, `2`). `NameKey` is `common:target.*` only (no `core:keyName.*`, no `shared:deviceInfo.otherBank`). `LANG_KEY` is `bl-jmp:lang`. Note `imageTargets.firmware.name` is "Firmware 1" but the Images tab says "Read firmware" (the id): keep that English exactly (a separate key or word).
- Namespaces: `common`, `app` (filled: header, guide, status, connect/disconnect, tab names, nav/controls labels, USB console labels, `confirm.title` = `{title}?`, `documentTitle`, `language.label`), and empty planned files `core`, `shared`, `commands`, `images`, `settings`, `flash`, `patch`, `bootloader` (owner table in the README). Use them as planned; fill each with its tab.
- `main.tsx`: `await initI18n(); followLanguageChoice();` before the render (no StrictMode, as before). `App` and the other shell components call `useT()`, so a language switch re-renders the page; `document.title` follows in an effect. The tab components (`Commands`, `Images`, ...) re-render because `App` does; they still hold English literals.
- Shown-but-not-yet-translated shell bits left English on purpose for you: the activity text in the console's stats line (`{activity}`; the values stay English, translate at the display with a map), the notice text, the confirm dialog's action title (the button label and the `{title}` come from `ask(title, detail)`), `LPC4330`, `WebUSB bulk VID PID` identity line (technical terms), the brand `app`.
- Tests that still need real keys: `NAME_PARAMS` in `names.ts` is empty; when the first sentence with a target arrives, add it there, and restore in `locales.test.ts` the dropped-slot check (needs a key with `<slot>`) and a case on a real name param, and in `cases.test.tsx` use real keys instead of inline templates (and the `@ts-expect-error` checks `t('<key>', { target: 'text' })`). `key-usage.test.ts` has a `PENDING` list (`common:count.blocks`, for the Flash restore confirmation "Replace {count} changed 64 KiB blocks"): remove it from the list when you use it. `DYNAMIC` there lists the tabs and target kinds.
- Sentences with markup: the guide uses `**bold**` (renders `<strong>`), where the old JSX had `<b>`; `style.css` scopes the brand's big `strong` to `.brand strong` so nothing looks different. Verified: the page's text, attributes (`aria-label`, `title`, `placeholder`, ids) are identical to before the port, apart from the added language switcher (a DOM dump of the old and new `dist/app.html` in Electron).
- The switcher (`components/LanguageSwitch.tsx`, `.language` in `style.css`, `languages`/`chevron-down` sprite symbols) is a native `<select>` over a pill; the name hides at 590 px and below.
- Electron harness loads the page with `?lang=en`. Build: top-level `await` in `main.tsx` builds fine with Vite 8 in both modes.
- Prettier for ported files: `P=/Users/yrambler2001/things/a.noindex/seek/seek-thermal-firmware-backup; $P/node_modules/.bin/prettier --config $P/prettier.config.mjs --write <files>`. Files that are this repo's own (`main.tsx`, `flash.tsx`, `vitest.config.ts`, ...) stay 4-space, double quotes.
- Ported but unused until later: `i18n/test-pseudo.ts` (phase 4), not ported yet: `lib/core-text.ts`, `core-messages.test.ts`, `pseudo-locale.test.tsx`, `host/shared/message.ts`.

## Open questions

- The README sections from "Cases" to the glossary are seek's text with identifiers renamed (bank to target); their examples (slot A, Key A) are rewritten in phase 4. Decided to leave them as they are in phase 1.
- Patch names ("3.8.1.24 8->32") are data and have no `common:patch.*` name entries; add them (and to `NameKey`) only if a language needs to decline them.
- The `useReporter` test of seek's `i18n.test.tsx` is left out (this app has no such hook); `shared:status.*` patterns from seek's README ("Patterns that work") apply when phase 2 makes the session's status lines translatable.
- The language switcher shows with a single language (English) until phase 5, as it would in seek at the same stage; say if it should be hidden until a second language is registered.

## Agent log

| # | Phase | Commits | Tool calls | Notes |
| - | ----- | ------- | ---------- | ----- |
| 1 | 1 Infrastructure | machinery and shell; README; handoff | about 62 | owner dropped the "Synced from seek" table mid-run: removed from the README and this file |
