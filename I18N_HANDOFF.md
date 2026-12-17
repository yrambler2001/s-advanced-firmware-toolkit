# i18n: plan and handoff

Working file for the translation work on branch `i18n`. Every agent reads it first and updates it last. The integrator deletes it when the work is merged.

## Goal

Port the seek page's translation system into this repo's WebUSB console (`host/browser`), **as close to seek as possible**, so later changes can be synced between the two by diffing files. Then translate the console into the same 19 languages as seek.

Seek: `/Users/yrambler2001/things/a.noindex/seek/seek-thermal-firmware-backup` at commit `4d9ab30`. **Read-only**: never edit, commit, install or build there. Reading files and running its `node_modules/.bin/prettier` is fine.

Seek sources to port (read `packages/web/src/i18n/README.md` first; it is the spec):

| Seek                                                                                                                       | Here (proposed)                                                                                                                                                |
| -------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `packages/web/src/i18n/*` (store, format, rich, react, detect, languages, types, names, index, test-pseudo, tests, README) | `host/browser/i18n/*`, same file names                                                                                                                         |
| `packages/web/src/i18n/locales/en/*`                                                                                       | `host/browser/i18n/locales/en/*`, this app's namespaces                                                                                                        |
| `packages/web/src/lib/rich-text.tsx`, `lib/core-text.ts`, `lib/bank-names.ts`                                              | `host/browser/lib/rich-text.tsx`, `lib/core-text.ts`, `lib/<this app's names>.ts`                                                                              |
| `packages/web/src/components/LanguageSwitch.tsx`                                                                           | `host/browser/components/LanguageSwitch.tsx`, in this app's look (plain CSS in `style.css`, the `<Icon>` sprite in `index.html`; no Tailwind, lucide or radix) |
| `packages/core/src/message.ts`                                                                                             | `host/shared/message.ts` (CoreMessage: code + params + the English `text`)                                                                                     |
| `packages/web/src/test-setup.ts` (the `resetI18n()` part), `packages/web/vitest.config.ts`                                 | a jsdom test setup for the i18n tests; `npm test` runs them with the existing node tests                                                                       |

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

| Phase            | State          |
| ---------------- | -------------- |
| 1 Infrastructure | done (agent 1) |
| 2 Page strings   | done (agent 2) |
| 3 Core messages  | done (agent 3) |
| 4 Audit          | done (agent 4) |
| 5 Translations   | not started    |
| 6 Reviews        | not started    |
| 7 Integrator     | not started    |

## Next agent starts here

Phase 5 (translations), batch (a): **zh-Hans, de, pl, uk**, one agent, one commit per language (its dictionaries and its registration together; never commit half a language: the types accept only a complete one). Phase 4 is committed: `npm run check`, `npm test` (173 tests: 71 host + 102 i18n/page), `npm run build` and `npm run test:browser` (also `--mock --bootloader`) are green with English only.

Read first: `host/browser/i18n/README.md` ("How to add a language", "Conventions", "Cases" with the section for your language's family, "Notes for the languages added after Romanian", the "Words to reuse from the sibling page" table, the Glossary), then the header of `locales/en/common.ts` (the domain traps: **"slot 1" and "slot 2" are KEY slots, not firmware slots**; the image targets Firmware 1 to 3, Main bootloader, Backed-up bootloader, Settings variant 1 and 2 are the names a language declines), then the header of `locales/en/core.ts`. Every key whose meaning is not obvious has a `/** … */` note above it: read them, a translator works from these files alone.

What a translator agent does per language `<code>` (about 35 tool calls each; four languages fit in the budget, stop after a complete one at about 170 calls):

1. Look up how seek's `packages/web/src/i18n/locales/<code>/` (read-only) says the words in the README's reuse table (Connect device, Cancel, Bootloader, Version, Key A/B, backup, read/dump, write/flash, firmware, checksum) and use the same words. This page's encode/decode is translated as encode/decode (the language's usual words), not as seek's encrypt/decrypt (integrator's decision, README "Words to reuse"). Seek's word for a firmware slot or bank is NOT this page's "slot".
2. `cp -R host/browser/i18n/locales/en host/browser/i18n/locales/<code>`; in each of the ten namespace files (`common`, `app`, `core`, `shared`, `commands`, `images`, `settings`, `flash`, `patch`, `bootloader`) change `satisfies NamespaceMessages` to `satisfies Translation<'<ns>', '<code>'>` (import `Translation` from `'../../types'`) and translate every value. Keys, `{params}`, `<slots/>`, markup, hex, ids, file names and command names stay. `core.ts` is 77 sentences (its header has the rules). The notes above the keys may be translated or left in English.
3. `locales/<code>/index.ts`: `const <code>: Dictionary = { common, app, core, shared, commands, images, settings, flash, patch, bootloader }`.
4. Plurals: only `common:count.blocks` and `flash:restore.confirm` have plural entries; give exactly the language's categories (de `one, other`; pl and uk `one, few, many, other`; zh-Hans `other`). Cases (de, pl, uk; zh-Hans has none): give `:gen :dat :acc :ins :loc` (the ones the language uses) to the eight name keys in `common.ts` (`target.*` and `target.*InSentence`), and write the case in the templates of the keys `names.ts` lists and of `core` (`{target:gen}`, `{main:loc}`; `core-messages.test.ts` checks them).
5. Register in the same commit: in `languages.ts` replace the planned comment with its entry (`LanguageCode`, `PluralCategoriesOf` and `languages.test.tsx` already have all twenty; nothing else to edit). `pseudo-locale.test.tsx` steps a real `pl` aside for its pseudo `pl`, so registering Polish needs no edit there.
6. Prettier with seek's config on your files (below), then `npm run check`, `npm test` (`locales.test.ts` and `core-messages.test.ts` check every registered language: keys, plurals, params, slots, cases), `npm run build`, `npm run test:browser` (opens the page at 360 px in every registered language: with six tabs in a row a long word overflows; shorten the word, not the layout). Also `npm run test:electron:run -- --mock --bootloader` once per batch.
7. Commit `i18n: <Language> (<code>)` with the trailers. After the batch: Status, this section, Agent log.

Reading order of the keys with the most traps: `common:target.*` (names and forms), `app:tab.*` (length), `images:encode.*` and `settings:variant.label` (key slots), `flash:restore.confirm` (plural; the English says "1 changed 64 KiB blocks"), `patch:*` (stock/patched), `core:*` (device errors, params).

What phase 4 added (everything below is committed):

- `host/browser/i18n/pseudo-locale.test.tsx` (11 tests): the real page (`main.tsx` imported into jsdom, no page code changed) with the Electron harness's mock board (`host/tests/snapshot-board.cjs`) behind a fake `navigator.usb`, in a pseudo language registered as `pl`; every text node and `title`/`aria-label`/`placeholder`/`alt` must hold no ASCII word, outside `STAYS_ENGLISH` (11 commented entries). It reaches: no device (every tab), notices (connect first, bad flash offset, offset range, unknown command), an unsupported browser and an insecure address, the connected app, a quick read with its three kinds of progress line and the settings it detected, a partial read, a stopped read, every confirm dialog (Reset, Boot firmware, block replace and boot review, restore and its cancelled result, image write with and without a trailer, backup question, back up the bootloader, settings write, Patch, Unpatch, Start app), Patch not identified/stock/patched/unknown, the bootloader connected, wrong-size block and restore files, a USB timeout, an error with no code, a few core sentences with params. It cannot reach: the language menu opened, the Flash restore's write progress after confirmation, a real encode/write outcome, the copy-log clipboard result, a live board's own errors (README, "Checking a language by hand"). Calls the mock cannot serve (`writeImage`, `backupBootloader`, `identifyFirmware`, `changeFirmwarePatch`, `readSnapshot` for the partial and stopped cases, `Bootloader.startApp`) are replaced with `vi.spyOn` on the prototype. It found no leftover English: phase 2 had moved every string (mutation-checked: a hard-coded English sentence in a tab fails it).
- `tests/electron/app.cjs`: after "all six tabs fit a narrow window" (mock runs), the page is reloaded with `?lang=<code>` for every `#language-switch option` (or `--langs de,fr`), the harness is installed again (the vite bundle of `host/shared` is built once), and `checkLanguageLayout` (runs in the page) checks each tab without a device and connected, the connection guide, a notice and the confirm dialog (Reset, or Start app on the bootloader mock): no page overflow, nothing past the edge or cut off by its `.panel`/dialog, no label wider than its box, no two controls overlapping, `<html lang>` equal to the switcher's tag for the language. English passes; a 300 px window fails with a list (checked). A second language was tried with a temporary copy of English registered as `de` (not committed): the loop, the lang tags and both mock runs passed.
- `key-usage.test.ts`: `PENDING` keeps only `common:count.blocks` with its reason, plus a test that `PENDING` names keys that exist; every other key is used.
- Translator notes (`/** … */`) on every unclear key of the ten files, and "For translators" headers: `common.ts` (the domain: key slots, image targets, flash block, boot chain, jump stub, encode/decode, trailer, stock/patched, read/dump/write), the other namespaces point to it. Dictionary values are byte-for-byte unchanged (checked by stripping comments before and after).
- README rewritten for this app (sections "Cases" to the glossary, "How to add a language", "Conventions", "Notes for the languages added after Romanian", "Words to reuse from the sibling page" (new), "Glossary", "Checking a language by hand", "What stays English", "Patterns that work", "Tests"); every file, command and helper it names was checked to exist here. Stale seek wording in comments of `types.ts`, `names.ts`, `test-pseudo.ts`, `lib/core-text.ts` fixed.

Prettier for ported files: `P=/Users/yrambler2001/things/a.noindex/seek/seek-thermal-firmware-backup; $P/node_modules/.bin/prettier --config $P/prettier.config.mjs --write <files>`. Files that are this repo's own (`host/shared/words.ts`, `errors.ts`, `main.tsx`, `session.ts`, `console.ts`, `images.tsx`, `flash.tsx`, `vitest.config.ts`, `tests/electron/app.cjs`, ...) stay 4-space, double quotes. The dictionaries, the `i18n/*.test.*` files, `host/shared/message.ts` and `README.md` are seek-formatted.

The English-unchanged check (reuse it): scripts in the scratchpad `/private/tmp/claude-501/s/579781259433/scratchpad` (`scenario.cjs`, `cmp.sh`; they may be gone, rewrite from this description). Build `main` in a detached worktree (`git worktree add --detach $S/main-wt main`, symlink `node_modules`, `npm run build`), run one Electron script against both `dist/app.html` files (the app mock and the `--bootloader` mock), dumping the DOM at every tab and after scripted actions (connect, read with every progress line seen by a MutationObserver, each confirm dialog read and cancelled, restore and its cancel, block write, settings, patch, start app) and the notices of the error paths the mock reaches (bad offset, wrong-size restore/block/image/encode file, the running block, wrong trailer), then diff the two dumps (normalize clock times and backup timestamps; the language switcher is new since `main`). Phase 3's run: identical, 49 sections app mock, 7 bootloader mock. Remove the worktree with `git worktree remove` when done.

## Open questions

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

- (Phase 4) `common:count.blocks` stays unused on the page (listed in `key-usage.test.ts` `PENDING`; the generic plural tests use it as their plural key, so dropping it means changing about 40 lines of ported tests). A translator translates it with a note that says so. If the owner accepts "1 changed 64 KiB block", change `one` in `flash:restore.confirm` and the English of the page changes for one block.
- (Phase 4, changed by the integrator) This page's "encode/decode" is the AES step seek calls encrypt/decrypt. Translations say encode/decode, as the English and the board's `encode-…` commands do, not seek's encrypt/decrypt. Owner: say if you would rather have seek's word.
- (Phase 4) Units: the English here says KiB/MiB (64 KiB block, 4 MiB flash); the README keeps seek's rule that translations write KB/MB (КБ/МБ, Ko/Mo). The English stays as it is.
- (Phase 4) The Electron layout check does less than seek's phone e2e: no screenshots, no report of buttons that wrap to two lines (it fails only on overflow, clipping, overlap and wrong `<html lang>`). Say if the wrapped-label list is wanted.
- (Phase 4) The README's "Words to reuse from the sibling page" points at the seek repo's `locales/<code>/`; once this branch is merged a reader without the seek checkout needs its URL (the integrator may add it).
- (Phase 4) `pseudo-locale.test.tsx` imports the real `main.tsx` (no export added, no page code touched) and reloads the modules for each state (`vi.resetModules()`), because `supported` in `session.ts` is decided when the module loads.

## Agent log

| #   | Phase            | Commits                                                                                                                                                                                                                                                                                                                                                                                                       | Tool calls | Notes                                                                                                                                                                              |
| --- | ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | 1 Infrastructure | machinery and shell; README; handoff                                                                                                                                                                                                                                                                                                                                                                          | about 62   | owner dropped the "Synced from seek" table mid-run: removed from the README and this file                                                                                          |
| 2   | 2 Page strings   | `i18n: move the page's strings into their namespaces`; handoff                                                                                                                                                                                                                                                                                                                                                | about 45   | English check: Electron DOM and scripted-dialog dump of old (`main`) and new `dist/app.html`, app and bootloader mock, identical apart from the switcher                           |
| 3   | 3 Core messages  | `i18n: core messages: code and params beside the English of every sentence host/shared makes`; handoff                                                                                                                                                                                                                                                                                                        | about 62   | English check: Electron DOM, scripted-dialog and error-path dump of `main` and the new `dist/app.html`, app and bootloader mock, identical apart from the switcher and clock times |
| 4   | 4 Audit          | `i18n: pseudo-locale test: the real page in a pseudo language, every state the mock board reaches`; `i18n: Electron harness: the narrow layout in every language the switcher offers`; `i18n: translator notes on the unclear keys (key slots are not firmware slots); key-usage justified`; `i18n: README for this app: …`; `i18n: pseudo-locale test: a stopped read and an error with no code; …`; handoff | about 95   | no page code changed, so no English-unchanged dump; dictionary values compared with comments stripped before and after the notes: identical                                        |
