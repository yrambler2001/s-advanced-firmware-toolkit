import { useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import {
    blockSize, choiceLabel, currentChoices, describeVariant, findVariant, firmwareTable, flashBase, flashSize, imageTargets,
    letterMarks, lettersCounts, optionName, optionStock, PATCH_WORDS, variantKey, variantSummary,
    type FirmwareOptions, type Letters, type Variant,
} from "../shared/index.ts";
import type { ConsoleProps } from "./console.ts";
import { Icon, Submit, submitFile } from "./controls.tsx";
import { listComma, t, useT } from "./i18n";
import { targetName, targetNameRef, type TargetId } from "./lib/target-names";
import { progressLine, useLine } from "./session.ts";
import { coreText } from "./lib/core-text";

/** The 64 blocks as the choice lists them; named in the language in use. */
function blockOptions() {
    const labels = new Map(Object.entries(imageTargets).filter(([, target]) => target.magic)
        .map(([id, { addr }]) => [addr, id === "main-bootloader" ? t("flash:block.bootloader") : targetName(id as TargetId)]));
    return Array.from({ length: flashSize / blockSize }, (_, index) => {
        const offset = index * blockSize;
        const addr = (flashBase + offset).toString(16);
        const label = labels.get(addr);
        const location = `0x${offset.toString(16).padStart(6, "0")} / 0x${addr}`;
        return <option key={addr} value={addr}>{label ? t("flash:block.labelled", { location, label }) : location}</option>;
    });
}

export function Flash({ model }: ConsoleProps) {
    const { tab, disabled, block, setBlock, run, dump, readBlock, checkBlock, ask, reviewBoot, backup, step } = model;
    const { t, lang } = useT();
    const select = useRef<HTMLSelectElement>(null);
    const [progress, setProgress] = useLine();
    const blocks = useMemo(blockOptions, [lang]);

    function restore(file: File) {
        run("Comparing", async active => {
            setProgress("");
            try {
                const result = await active.writeFlashMessage(file, async ({ active, count, boot }) => {
                    setProgress(() => t("flash:restore.compared"));
                    const detail = t("flash:restore.confirm", { count, file: file.name, active });
                    if (!await ask(t("flash:restore.title"), detail)) return false;
                    return !boot.length || ask(t("flash:restore.bootTitle"),
                        t("flash:restore.bootConfirm", { addresses: listComma(boot.map(addr => "0x" + addr)) }));
                }, backup, progressLine(setProgress));
                setProgress(() => coreText(result));
                model.monitor.log("sys", result.text);
            } catch (error) {
                setProgress(() => t("flash:restore.stopped"));
                throw error;
            }
        });
    }

    function replace(file: File) {
        if (!select.current?.reportValidity()) return;
        const target = select.current.selectedOptions[0].text;
        run("Reviewing", active => active.writeBlock(block, file, async ({ addr, boot, crc }) => {
            const detail = t("flash:replace.confirm", { block: target, file: file.name, crc });
            if (!await ask(t("flash:replace.title"), detail)) return false;
            if (boot && !await reviewBoot(addr)) return false;
            step("Backing up");
            return true;
        }, backup));
    }

    return <div id="flash" className="pane" hidden={tab !== "flash"}>
        <button data-dump="flash" disabled={disabled} onClick={() => dump("flash")}><Icon name="download" />{t("flash:readAll.button")}</button>
        <small>{t("flash:readAll.detail")}</small>
        <hr />
        <form id="write-flash-form" onSubmit={submitFile(restore)}>
            <label htmlFor="flash-file">{t("flash:restore.label")}</label>
            <input id="flash-file" type="file" required disabled={disabled} />
            <small>{t("flash:restore.detail")}</small>
            <Submit disabled={disabled} label={t("flash:restore.submit")} />
            <small id="flash-progress" role="status">{progress}</small>
        </form>
        <hr />
        <label htmlFor="block">{t("flash:block.label")}</label>
        <select id="block" ref={select} required disabled={disabled} value={block} onChange={event => setBlock(event.target.value)}>
            <option value="" disabled>{t("flash:block.choose")}</option>
            {blocks}
        </select>
        <div className="grid">
            <button id="read-block" disabled={disabled} onClick={() => select.current?.reportValidity() && readBlock(block)}>
                <Icon name="download" />{t("flash:block.read")}
            </button>
            <button id="block-crc" disabled={disabled} onClick={() => select.current?.reportValidity() && checkBlock(block)}>
                <Icon name="info" />{t("flash:block.crc")}
            </button>
        </div>
        <small>{t("flash:block.detail")}</small>
        <hr />
        <form id="block-form" onSubmit={submitFile(replace)}>
            <label htmlFor="block-file">{t("flash:replace.label")}</label>
            <input id="block-file" type="file" required disabled={disabled} />
            <small>{t("flash:replace.detail")}</small>
            <Submit disabled={disabled} label={t("flash:replace.submit")} />
        </form>
    </div>;
}

/** The window of steady captures every row shows, and the px between captures below which a capture is a mark. */
const WINDOW = 2;
const LETTER_PX = 7;

/** What each letter means, in the tooltip. */
const LETTER_WORDS = {
    P: "patch:letter.picture", p: "patch:letter.pictureNext", T: "patch:letter.temperature", t: "patch:letter.temperatureNext",
    S: "patch:letter.shutter", s: "patch:letter.shutterNext", c: "patch:letter.adjust", x: "patch:letter.unused",
} as const;

/**
 * The time span the rows of one view share: from the earliest shutter capture to at least 2.0 s. Every row of
 * the view fills the same width with it, so 2.0 s is the same width in every row.
 */
function viewSpan(firmware: FirmwareOptions, variants: Variant[]): [number, number] {
    let start = 0;
    let end = WINDOW;
    const rows = [[firmware.stockLetters, firmware.timing.captureMs] as const,
        ...variants.map(item => [item.letters, item.timing.captureMs] as const)];
    for (const [row, captureMs] of rows) {
        if (!row) continue;
        const period = (row.captureMs ?? captureMs) / 1000;
        for (const mark of letterMarks(row, captureMs)) {
            start = Math.min(start, mark.time);
            end = Math.max(end, mark.time + period);
        }
    }
    return [start, end];
}

/**
 * A capture letter row on a true time scale that fits its width: positions are fractions of the view's span, so
 * the rows of one view share px per second (the row's width over the span). The shutter group is shaded before
 * 0, the steady part's passes banded. Where captures come closer than LETTER_PX, each is a thin mark instead
 * of a letter. Pointing at the row (mouse or touch) or the arrow keys after focusing it name the nearest capture.
 */
export function LetterRow({ row, captureMs, span }: { row: Letters; captureMs: number; span: [number, number] }) {
    const { t } = useT();
    const box = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    const [active, setActive] = useState<number | null>(null);
    useLayoutEffect(() => {
        const element = box.current;
        if (!element) return;
        const measure = () => setWidth(element.clientWidth);
        measure();
        if (typeof ResizeObserver === "undefined") return;
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => observer.disconnect();
    }, []);
    const marks = letterMarks(row, captureMs);
    const period = (row.captureMs ?? captureMs) / 1000;
    const [start, end] = span;
    const share = (time: number) => (time - start) / (end - start) * 100;
    const dense = width > 0 && period * width / (end - start) < LETTER_PX;
    const passes = new Map<number, [number, number]>();
    for (const mark of marks) {
        const range = passes.get(mark.pass) ?? [mark.time, mark.time];
        passes.set(mark.pass, [Math.min(range[0], mark.time), Math.max(range[1], mark.time + period)]);
    }
    const ticks = [];
    for (let tick = Math.ceil(start * 2) / 2; tick <= end + 1e-9; tick += 0.5) ticks.push(tick);
    const nearest = (clientX: number) => {
        const rect = box.current!.getBoundingClientRect();
        const time = start + (clientX - rect.left) / (rect.width || 1) * (end - start);
        return marks.reduce((best, mark, index) => Math.abs(mark.time - time) < Math.abs(marks[best].time - time) ? index : best, 0);
    };
    const tip = active === null ? null : marks[active];
    const tipText = tip ? t("patch:letters.at", {
        seconds: Number(tip.time.toFixed(2)), meaning: t(LETTER_WORDS[tip.letter as keyof typeof LETTER_WORDS] ?? LETTER_WORDS.x),
    }) : "";
    return <div className="letters-row">
        {row.label ? <small className="letters-label">{row.label}</small> : null}
        <div ref={box} className={dense ? "letters dense" : "letters"} tabIndex={0} aria-label={tipText || t("patch:letters.legend")}
            onPointerMove={event => setActive(nearest(event.clientX))} onPointerDown={event => setActive(nearest(event.clientX))}
            onPointerLeave={() => setActive(null)} onFocus={() => setActive(index => index ?? 0)} onBlur={() => setActive(null)}
            onKeyDown={event => {
                const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : 0;
                if (event.key === "Escape") setActive(null);
                if (!step) return;
                event.preventDefault();
                setActive(index => Math.min(marks.length - 1, Math.max(0, (index ?? -step) + step)));
            }}>
            {[...passes].map(([pass, [from, to]]) => <span key={pass} aria-hidden="true"
                className={pass < 0 ? "letters-band shutter" : pass % 2 ? "letters-band odd" : "letters-band"}
                style={{ left: `${share(from)}%`, width: `${share(to) - share(from)}%` }} />)}
            {ticks.map(tick => <span key={tick} aria-hidden="true" className={tick === 0 ? "letters-tick zero" : "letters-tick"} style={{ left: `${share(tick)}%` }}>
                <span>{t("patch:letters.tick", { seconds: Number(tick.toFixed(1)) })}</span>
            </span>)}
            {marks.map((mark, index) => <span key={index} aria-hidden="true"
                className={`letter letter-${mark.letter.toLowerCase()}${mark.letter === mark.letter.toUpperCase() ? " sent" : ""}${index === active ? " active" : ""}`}
                style={{ left: `${share(mark.time)}%` }}>{dense ? null : mark.letter}</span>)}
            {tip ? <span className="letters-tip" role="tooltip">{tipText}</span> : null}
        </div>
        <small className="letters-counts">{lettersCounts(row)}</small>
    </div>;
}

/** The choices to show: what the user picked, else what the camera holds, else the first available variant's. */
function startChoices(firmware: FirmwareOptions, variant: string) {
    return currentChoices(firmware, variant) ?? { ...(firmware.variants.find(item => item.available) ?? firmware.variants[0]).choices };
}

/** The version the options show with no camera: the last one viewed, else 3.10.1.25. */
const VIEW_KEY = "patch.version";
const DEFAULT_VERSION = "3.10.1.25";
function lastViewed() {
    try {
        const saved = localStorage.getItem(VIEW_KEY);
        if (saved && Object.hasOwn(firmwareTable, saved)) return saved;
    } catch { /* no storage: the default */ }
    return DEFAULT_VERSION;
}

export function Patch({ model }: ConsoleProps) {
    const { tab, disabled, activity, device, match, showMatch, keepMatch, run, ask, backup } = model;
    const { t, rich } = useT();
    const firmwareName = targetNameRef("firmware");
    const [viewed, setViewed] = useState(lastViewed);
    function view(version: string) {
        setViewed(version);
        try { localStorage.setItem(VIEW_KEY, version); } catch { /* the view still changes */ }
    }
    // Identify switches the view to the camera's version.
    useEffect(() => { if (match?.version) view(match.version); }, [match?.version, match?.digest]);
    const firmware = firmwareTable[viewed] ?? firmwareTable[DEFAULT_VERSION];
    /** A camera is identified and runs the version on view: only then can a variant be written. */
    const here = !!match?.version && match.version === firmware.version;
    const pickKey = `${firmware.version}|${here ? match.digest : ""}`;
    const [picked, setPicked] = useState<{ key: string; choices: Record<string, string> } | null>(null);
    const compare = useRef<HTMLDialogElement>(null);
    const chosen = picked?.key === pickKey ? picked.choices : startChoices(firmware, here ? match.variant! : "");
    const variant = findVariant(firmware, variantKey(firmware.options, chosen));
    /** What the camera holds, as a variant key ("stock" when it is the stock image). */
    const onCamera = here ? match.variant : undefined;
    const holds = (item: Variant) => item.key === onCamera || (item.stock && onCamera === "stock");
    const summary = (key: string) => coreText(variantSummary(firmware!, key));
    const result = activity === "Checking firmware" ? t("patch:result.checking", { target: firmwareName })
        : !match ? t("patch:result.identify")
        : !match.version ? t("patch:result.unknown")
        : match.variant === "stock" ? t("patch:result.stock", { version: match.version })
        : t("patch:result.variant", { version: match.version, variant: summary(match.variant!) });

    function identify() {
        run("Checking firmware", async active => showMatch(await active.identifyFirmware(firmwareTable)));
    }

    function change(target: string) {
        if (!device || !here) return;
        const version = firmware.version;
        const before = match;
        run("Checking firmware", async active => {
            const result = await active.changeFirmwareVariant(firmwareTable, version, target, ({ addr, crc }) =>
                target === "stock"
                    ? ask(t("patch:restore.title"), t("patch:restore.confirm", { version, addr, crc, target: firmwareName }))
                    : ask(t("patch:apply.title"), t("patch:apply.confirm", { version, variant: summary(target), addr, crc, target: firmwareName })), backup);
            // A cancelled write leaves the firmware as it was identified.
            if (result) showMatch(result);
            else keepMatch(before);
        });
    }

    const locked = disabled || !device || !here;
    // Why Apply is off: no camera identified, or one that runs another version (unknown firmware: the result line says it).
    const reason = here || (match && !match.version) ? null
        : match?.version ? t("patch:reason.otherVersion", { version: match.version }) : t("patch:reason.identify", { identify: t("common:identify") });
    const canApply = (item: Variant | undefined) => !locked && !!item?.available && !holds(item);
    const description = (item: Variant) => describeVariant(firmware!, item).map(line => coreText(line.message)).join(" ");
    const mainSpan = viewSpan(firmware, variant ? [variant] : []);
    const compareSpan = viewSpan(firmware, firmware.variants);
    const legend = <small className="letters-legend">{t("patch:letters.legend")}</small>;

    return <div id="patch" className="pane" hidden={tab !== "patch"}>
        <h2>{rich("patch:title", {
            params: { target: targetName("firmware") },
            slots: { address: () => <code id="patch-address">0x{imageTargets.firmware.addr}</code> },
        })}</h2>
        <button id="identify-firmware" disabled={disabled} onClick={identify}><Icon name="info" />{t("common:identify")}</button>
        <small id="patch-result" role="status">{result}</small>
        <div className="patch-options" data-version={firmware.version}>
            <div className="patch-option patch-version">
                <label htmlFor="patch-version">{t("patch:version.label")}</label>
                <select id="patch-version" value={firmware.version} onChange={event => view(event.target.value)}>
                    {Object.keys(firmwareTable).map(version => <option key={version} value={version}>
                        {match?.version === version ? `${version} ● ${t("patch:choice.onCamera")}` : version}</option>)}
                </select>
            </div>
            {firmware.options.map(option => {
                const stock = optionStock(option);
                return <div className="patch-option" key={option.key} role="group" aria-labelledby={"patch-option-" + option.key}>
                    <div><b id={"patch-option-" + option.key}>{coreText(optionName(option))}</b>{stock ? <small>{coreText(stock)}</small> : null}</div>
                    <div className="segmented">
                        {option.choices.map(choice => {
                            const next = { ...chosen, [option.key]: choice.key };
                            const other = findVariant(firmware, variantKey(firmware.options, next))!;
                            const effects = describeVariant(firmware, other).filter(line => line.options.includes(option.key))
                                .map(line => coreText(line.message));
                            if (!other.available) effects.push(coreText(PATCH_WORDS.unavailable()));
                            const current = here && currentChoices(firmware, match.variant!)?.[option.key] === choice.key;
                            return <button key={choice.key} data-choice={`${option.key}=${choice.key}`} aria-pressed={chosen[option.key] === choice.key}
                                className={[other.available ? "" : "unavailable", current ? "on-camera" : ""].join(" ").trim() || undefined}
                                title={effects.join(" ")} disabled={disabled}
                                onClick={() => setPicked({ key: pickKey, choices: next })}>
                                {coreText(choiceLabel(choice.label))}
                                {current ? <span className="camera-dot" title={t("patch:choice.onCamera")} aria-label={t("patch:choice.onCamera")}>●</span> : null}
                            </button>;
                        })}
                    </div>
                </div>;
            })}
            {variant ? <div id="patch-description" className="patch-description">
                <p>{description(variant)}</p>
                {variant.available ? null : <small className="patch-status unavailable">{coreText(PATCH_WORDS.unavailable())}</small>}
                {variant.letters ? <>
                    {firmware.stockLetters ? <LetterRow row={firmware.stockLetters} captureMs={firmware.timing.captureMs} span={mainSpan} /> : null}
                    <LetterRow row={variant.letters} captureMs={variant.timing.captureMs} span={mainSpan} />
                    {legend}
                </> : null}
            </div> : null}
            <div className="row patch-actions">
                <button id="patch-apply" data-action="apply" className="primary" disabled={!canApply(variant)} onClick={() => variant && change(variant.key)}>
                    {t("patch:apply.button")}</button>
                <button id="patch-restore" data-action="restore" disabled={locked || onCamera === "stock"} onClick={() => change("stock")}>
                    {t("patch:restore.button")}</button>
                <button id="patch-compare" className="plain" onClick={() => compare.current?.showModal()}>
                    {t("patch:compare.button")}</button>
            </div>
            {reason ? <small id="patch-reason">{reason}</small> : null}
        </div>
        <small>{t("patch:detail")}</small>
        <dialog ref={compare} id="patch-compare-dialog" aria-labelledby="patch-compare-title">
            {firmware ? <>
                <h2 id="patch-compare-title">{t("patch:compare.title", { version: firmware.version })}</h2>
                <div className="compare-scroll"><table className="compare">
                    <thead><tr>
                        <th>{t("patch:compare.description")}</th>
                        {firmware.options.map(option => <th key={option.key}>{t("patch:compare.change", {
                            choice: coreText(choiceLabel(option.choices[1].label)), other: coreText(choiceLabel(option.choices[0].label)),
                        })}</th>)}
                        <th />
                    </tr></thead>
                    <tbody>{firmware.variants.map(item => <tr key={item.key} data-variant={item.key} className={holds(item) ? "current" : undefined}>
                        <td>
                            {holds(item) ? <b className="compare-current">{t("patch:choice.onCamera")}</b> : null}
                            <span>{description(item)}</span>
                            {item.letters ? <LetterRow row={item.letters} captureMs={item.timing.captureMs} span={compareSpan} /> : null}
                        </td>
                        {firmware.options.map(option => {
                            const ticked = item.choices[option.key] === option.choices[1].key;
                            return <td key={option.key} className={ticked ? "check ticked" : "check"}>{ticked ? <>✓<span className="check-name">{t("patch:compare.change", {
                                choice: coreText(choiceLabel(option.choices[1].label)), other: coreText(choiceLabel(option.choices[0].label)),
                            })}</span></> : ""}</td>;
                        })}
                        <td><button data-action="apply" disabled={!canApply(item)} onClick={() => {
                            compare.current?.close();
                            setPicked({ key: pickKey, choices: { ...item.choices } });
                            change(item.key);
                        }}>{t("patch:apply.button")}</button></td>
                    </tr>)}</tbody>
                </table></div>
                {firmware.stockLetters ? <LetterRow row={firmware.stockLetters} captureMs={firmware.timing.captureMs} span={compareSpan} /> : null}
                {legend}
            </> : null}
            <form method="dialog"><button className="primary">{t("patch:compare.close")}</button></form>
        </dialog>
    </div>;
}
