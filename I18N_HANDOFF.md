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
| 2 Page strings | done (agent 2) |
| 3 Core messages | done (agent 3) |
| 4 Audit | not started |
| 5 Translations | not started |
| 6 Reviews | not started |
| 7 Integrator | not started |

## Next agent starts here

Phase 4 (pre-translation audit). Phase 3 is committed; `npm run check`, `npm test` (161 tests: 71 host + 90 i18n/page), `npm run build` and `npm run test:browser` (also `--mock --bootloader`) are green. Read `host/browser/i18n/README.md` first (its "Core's sentences" bullet now describes this repo's machinery), then this. Phase 4 per the plan: `pseudo-locale.test.tsx` (the page and each tab rendered in a pseudo language, failing on leftover English outside a short commented allowlist; seek's is `packages/web/src/i18n/pseudo-locale.test.tsx`, this repo already has `test-pseudo.ts`), `key-usage.test.ts` complete (its `PENDING` still lists `common:count.blocks`, see Open questions), translator notes on unclear keys, README "How to add a language", conventions and a glossary for this app (and the per-language notes from seek that still apply).

What phase 3 added (everything below is committed):

- `host/shared/message.ts`: seek's `message.ts` with the bank param replaced by `CoreTargetParam { target: TargetId; form?: 'name' }` (`targetParam(id, form?)`; `'name'` is the label form "Firmware 1", the default the sentence form "firmware 1"); `TARGET_NAMES` duplicates `imageTargets[id].name` (a test keeps them equal). Everything else (`coreMessage`, `capitalParam`, `listParam`, `isCoreMessage`, `paramText`, `recordedParam`) is seek's, prettier-formatted with seek's config (single quotes, 2 spaces; only the `.ts` import extensions and the comments differ).
- `host/shared/words.ts` (this repo's style): the builders. `ERROR_WORDS.*` (every thrown sentence), `PROGRESS_WORDS.*` (the `Progress` callback: `progress(text, message)`), `RESULT_WORDS.*` (how a run ends, the failed parts of a partial quick read). 77 codes in all (`flash.*`, `bootloader.*`, `app.versionReply`, `image.*`, `usb.*`, `command.*`, `download.*`, `upload.*`, `write.*`, `restore.*`, `backup.*`, `patch.*`, `settings.*`, `progress.*`, `result.*`, `read.*`).
- `host/shared/errors.ts`: `CoreError` (base of `DeviceError`, `TransferTimeout`, `ProtocolError`, the new `UsbError`) takes a string or a `CoreMessage` and carries `coreMessage`; `errorCoreMessage(error)`, `errorParam(error)` (seek's `errorParam`). `UsbError` is what used to be a plain `new Error(...)` (the page closes the session on any error that is not a `DeviceError`, as before). Errors the device itself reports (`error: …`) and what the browser or USB stack throws have no code and show as they are.
- Results as text: `writeFlashMessage(...)` returns the `CoreMessage`; `writeFlash(...)` is its `.text` (the CLI and `host/tests` unchanged). `readSnapshot` returns `errorMessages` beside `errors`. `Progress` is `(text, message?)`.
- `host/browser/i18n/locales/en/core.ts`: the 77 templates with the translator header (seek's conventions); `host/browser/lib/core-text.ts`: seek's file minus the profile/key helpers (`coreText`, `coreTexts`, `coreNameOf`, `coreParamText`, `knowsCoreCode`, `nullableCoreText`, `recordedCoreText`, `recordedText`); `lib/target-names.ts` re-exports `TargetId` from `host/shared`.
- The page: `setNotice(() => coreText(errorCoreMessage(error) ?? errorMessage(error)))` in `session.ts` (transaction) and `console.ts` (bad flash address); the page's own cancel is `new DeviceError(RESULT_WORDS.cancelled())`; `progressLine(setLine)` (session.ts) adapts a `Progress` to `useLine` (a message is said at render, so it follows a language switch); the Flash restore result is `setProgress(() => coreText(result))`; the partial-read notice is `listSemicolon(coreTexts(errorMessages, errors))`. No `// i18n: core message` mark is left (`grep -rn "i18n: core message" host/browser` finds only the README sentence).
- `host/browser/i18n/core-messages.test.ts`: every code's template renders exactly to its `text` (every builder has a sample, the type forces it; real throw sites are caught and checked too), every template is reached, case selectors only on name params (all languages, plus a Hungarian/Estonian-style fake), `coreText` with a recording translate, `recordedCoreText`, error helpers, and source scans: a code in `words.ts` no sample reaches, a builder nothing uses, or a `new …Error("literal")` in `host/shared` fails. `page-state.test.tsx` has a `progressLine` test.

For phase 4: the pseudo-locale test must also cover the sentences the page shows from core: trigger a notice (a bad flash offset typed into the command prompt shows `core:flash.address.range`; a too-small restore file shows `core:restore.fileSize`; a wrong-size block file shows `core:write.fileSize`), a Read progress line (`core:progress.readingBlock`, `core:progress.decoding`) and the Flash restore result (`core:result.cancelled`). The mock WebUSB in `tests/electron/app.cjs`/`host/tests/mock-usb.cjs` is not available to jsdom tests; call the builders from `host/shared/words.ts` and `setNotice`/`coreText` directly if a jsdom test cannot reach a flow. Device replies shown in notices (`Unexpected command: …`) and browser errors stay English: put them in the allowlist with that comment.

The English-unchanged check (reuse it): scripts in the scratchpad `/private/tmp/claude-501/s/579781259433/scratchpad` (`scenario.cjs`, `cmp.sh`; they may be gone, rewrite from this description). Build `main` in a detached worktree (`git worktree add --detach $S/main-wt main`, symlink `node_modules`, `npm run build`), run one Electron script against both `dist/app.html` files (the app mock and the `--bootloader` mock), dumping the DOM at every tab and after scripted actions (connect, read with every progress line seen by a MutationObserver, each confirm dialog read and cancelled, restore and its cancel, block write, settings, patch, start app) and the notices of the error paths the mock reaches (bad offset, wrong-size restore/block/image/encode file, the running block, wrong trailer), then diff the two dumps (normalize clock times and backup timestamps; the language switcher is new since `main`). Phase 3's run: identical, 49 sections app mock, 7 bootloader mock. Remove the worktree with `git worktree remove` when done.

Prettier for ported files: `P=/Users/yrambler2001/things/a.noindex/seek/seek-thermal-firmware-backup; $P/node_modules/.bin/prettier --config $P/prettier.config.mjs --write <files>`. Files that are this repo's own (`host/shared/words.ts`, `errors.ts`, `main.tsx`, `session.ts`, `console.ts`, `images.tsx`, `flash.tsx`, `vitest.config.ts`, ...) stay 4-space, double quotes. `host/shared/message.ts` is a ported file and is seek-formatted.

## Open questions

- The README sections from "Cases" to the glossary are seek's text with identifiers renamed (bank to target); their examples (slot A, Key A) are rewritten in phase 4. Decided to leave them as they are in phase 1.
- Patch names ("3.8.1.24 8->32") are data and have no `common:patch.*` name entries; add them (and to `NameKey`) only if a language needs to decline them.
- The `useReporter` test of seek's `i18n.test.tsx` is left out (this app has no such hook); `shared:status.*` patterns from seek's README ("Patterns that work") apply when phase 2 makes the session's status lines translatable.
- The language switcher shows with a single language (English) until phase 5, as it would in seek at the same stage; say if it should be hidden until a second language is registered.
- (Phase 2) The Flash restore confirmation says "Replace 1 changed 64 KiB blocks" for one block, as the English always did; `flash:restore.confirm` has identical `one` and `other` English so the page is unchanged, and `common:count.blocks` (phase 1's key for this) stays unused, listed in `key-usage.test.ts` `PENDING`. If the owner accepts "1 changed 64 KiB block", change `one` there and drop the key from `PENDING` or the dictionary.
- (Phase 2) `patch:row.size` ("{size} bytes") and the USB console's TX/RX totals still use `toLocaleString()`, which follows the browser's locale, not the page language; kept so the English is unchanged. Say if the page language should decide.
- (Phase 2) Not translated, on purpose: the `LPC4330` heading and the `WebUSB bulk VID PID` identity line (technical terms), the brand `app`, the log row kinds `RX/TX/SYS/ERR`, patch names. Sentences with several parts that name buttons pass the button's own words as params (`{connect}`, `{identify}`, `{flash}`, `{commands}`, `{reset}`), so a language changes them in one place.
- (Phase 2) `images:write.confirm` has two variants (with and without the trailer sentence) and `{source}` ("Device-encoded" / "Pre-encoded") as a translated word param; a language that must agree the word with "file" can rewrite the sentence around it.
- (Phase 3) A sentence the device replies (`error: …`, `UploadMismatch`) and a browser or USB stack error (DOMException) have no code and show as they are (the README's "Still English inside a translated sentence"). The USB console's log lines, and `CLI` sentences, stay English as decided.
- (Phase 3) `TARGET_NAMES` in `message.ts` duplicates `imageTargets[id].name` (seek does the same with `BANK_WORDS`); `core-messages.test.ts` fails if they differ.
- (Phase 3) A plain `Error` of the old code became `UsbError` (a `CoreError`, not a `DeviceError`) so it can carry a message; behaviour (retry, close the session) is unchanged. Say if a different name is wanted.
- (Phase 3) `writeFlash` keeps returning text and `writeFlashMessage` returns the message (seek's `…Message` next to the string one) rather than changing the return type, because `host/tests` and the CLI use the string.

## Agent log

| # | Phase | Commits | Tool calls | Notes |
| - | ----- | ------- | ---------- | ----- |
| 1 | 1 Infrastructure | machinery and shell; README; handoff | about 62 | owner dropped the "Synced from seek" table mid-run: removed from the README and this file |
| 2 | 2 Page strings | `i18n: move the page's strings into their namespaces`; handoff | about 45 | English check: Electron DOM and scripted-dialog dump of old (`main`) and new `dist/app.html`, app and bootloader mock, identical apart from the switcher |
| 3 | 3 Core messages | `i18n: core messages: code and params beside the English of every sentence host/shared makes`; handoff | about 62 | English check: Electron DOM, scripted-dialog and error-path dump of `main` and the new `dist/app.html`, app and bootloader mock, identical apart from the switcher and clock times |
