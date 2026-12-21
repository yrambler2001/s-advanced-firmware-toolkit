import { Fragment, useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type RefObject } from "react";
import {
    blockSize, choiceText, currentChoices, describeVariant, findVariant, firmwareTable, flashBase, flashSize, imageTargets,
    letterMarks, optionName, optionStock, PATCH_WORDS, sentIn, stockChoice, variantFacts, variantKey, variantSummary,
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

/**
 * The steady window every row shows, and the px one capture needs to show its letter (an 11 px monospace
 * letter is about 6.6 px wide); closer captures are thin marks instead.
 */
const WINDOW = 2;
const LETTER_PX = 6.5;

/** What each letter means, in the tooltip. */
const LETTER_WORDS = {
    P: "patch:letter.picture", p: "patch:letter.pictureNext", T: "patch:letter.temperature", t: "patch:letter.temperatureNext",
    S: "patch:letter.shutter", s: "patch:letter.shutterNext", c: "patch:letter.adjust", x: "patch:letter.unused",
} as const;

type TimelineRow = { row: Letters; captureMs: number };
/** The time span the rows of one view share, and their shortest capture period (s). */
type View = { start: number; end: number; period: number };
/** A view and its one display mode, letters or marks, with the callback each row reports its width to. */
type Scale = { view: View; dense: boolean; report: (key: string, width: number) => void };

/**
 * The view of a set of rows: from the earliest shutter capture to at least 2.0 s. Every row of the view fills the
 * same width with it, so 2.0 s is the same width in every row.
 */
function timelineView(rows: TimelineRow[]): View {
    let start = 0;
    let end = WINDOW;
    let period = Infinity;
    for (const { row, captureMs } of rows) {
        const each = (row.captureMs ?? captureMs) / 1000;
        period = Math.min(period, each);
        for (const mark of letterMarks(row, captureMs)) {
            start = Math.min(start, mark.time);
            end = Math.max(end, mark.time + each);
        }
    }
    return { start, end, period: Number.isFinite(period) ? period : 1 };
}

/** The width (px) at which every capture of a view has room for its letter. */
/** The compare table's horizontal cell padding (style.css), added to the timeline column's width. */
const CELL_PADDING = 18;
/** The narrowest the compare table's timeline column asks for: room for every axis label. */
const MIN_TIMELINE = 400;
const lettersWidth = (view: View) => Math.ceil((view.end - view.start) / view.period * LETTER_PX);
const share = (view: View, time: number) => (time - view.start) / (view.end - view.start) * 100;
/** The axis ticks: every 0.5 s inside the view. */
function ticksOf(view: View) {
    const ticks = [];
    for (let tick = Math.ceil(view.start * 2) / 2; tick <= view.end + 1e-9; tick += 0.5) ticks.push(Number(tick.toFixed(1)));
    return ticks;
}
/** Seconds as the axis and tooltips write them, with a real minus sign. */
const secondsText = (value: number) => String(Number(value.toFixed(2))).replace("-", "\u2212");

/**
 * One display mode for a whole view: every row reports its width, and the view shows letters only if the
 * narrowest row has room for a letter per capture of its fastest row, else marks in every row.
 */
function useScale(rows: TimelineRow[]): Scale {
    const view = timelineView(rows);
    const [widths, setWidths] = useState<Record<string, number>>({});
    const report = useCallback((key: string, width: number) =>
        setWidths(previous => previous[key] === width ? previous : { ...previous, [key]: width }), []);
    const measured = Object.values(widths).filter(width => width > 0);
    const dense = measured.length > 0 && view.period * Math.min(...measured) / (view.end - view.start) < LETTER_PX;
    return { view, dense, report };
}

/** An element's content width, kept up to date. */
function useWidth(box: RefObject<HTMLElement | null>, onWidth: (width: number) => void) {
    useLayoutEffect(() => {
        const element = box.current;
        if (!element) return;
        const measure = () => onWidth(element.clientWidth);
        measure();
        if (typeof ResizeObserver === "undefined") return () => onWidth(0);
        const observer = new ResizeObserver(measure);
        observer.observe(element);
        return () => {
            observer.disconnect();
            onWidth(0);
        };
    }, [box, onWidth]);
}

/**
 * A capture row on a true time scale that fits its width: positions are shares of the view's span, so the rows of
 * one view share px per second. Each capture fills its own slot (a letter, or a bar when the view is dense: tall
 * for a capture that completes a sent frame, short for one that goes into the next). The shutter group is
 * hatched before 0, the steady part's passes banded, the axis's ticks drawn through. Pointing at the row (mouse
 * or touch), or the arrow keys after focusing it, name the nearest capture in a tooltip.
 */
export function LetterRow({ row, captureMs, scale, id, label }: TimelineRow & { scale: Scale; id: string; label: string }) {
    const { t } = useT();
    const box = useRef<HTMLDivElement>(null);
    const [active, setActive] = useState<number | null>(null);
    const { view, dense, report } = scale;
    useWidth(box, useCallback((width: number) => report(id, width), [report, id]));
    const marks = letterMarks(row, captureMs);
    const period = (row.captureMs ?? captureMs) / 1000;
    const at = (time: number) => share(view, time);
    const passes = new Map<number, [number, number]>();
    for (const mark of marks) {
        const range = passes.get(mark.pass) ?? [mark.time, mark.time];
        passes.set(mark.pass, [Math.min(range[0], mark.time), Math.max(range[1], mark.time + period)]);
    }
    const nearest = (clientX: number) => {
        const rect = box.current!.getBoundingClientRect();
        const time = view.start + (clientX - rect.left) / (rect.width || 1) * (view.end - view.start) - period / 2;
        return marks.reduce((best, mark, index) => Math.abs(mark.time - time) < Math.abs(marks[best].time - time) ? index : best, 0);
    };
    const tip = active === null ? null : marks[active];
    const tipText = tip ? t("patch:letters.at", {
        seconds: secondsText(tip.time), meaning: t(LETTER_WORDS[tip.letter as keyof typeof LETTER_WORDS] ?? LETTER_WORDS.x),
    }) : "";
    const tipAt = tip ? at(tip.time + period / 2) : 0;
    // The tooltip starts just before its capture and stays inside the row (measured once it is drawn).
    const tipBox = useRef<HTMLSpanElement>(null);
    useLayoutEffect(() => {
        const element = tipBox.current;
        const width = box.current?.clientWidth ?? 0;
        if (!element || !width) return;
        element.style.left = `${Math.max(0, Math.min(tipAt / 100 * width - 12, width - element.offsetWidth))}px`;
    });
    return <div ref={box} className={dense ? "letters dense" : "letters"} tabIndex={0} aria-label={tipText || label}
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
            style={{ left: `${at(from)}%`, width: `${at(to) - at(from)}%` }} />)}
        {ticksOf(view).map(tick => <span key={tick} aria-hidden="true" data-seconds={tick}
            className={tick === 0 ? "letters-tick zero" : "letters-tick"} style={{ left: `${at(tick)}%` }} />)}
        {marks.map((mark, index) => <span key={index} aria-hidden="true"
            className={`letter letter-${mark.letter.toLowerCase()}${mark.letter === mark.letter.toUpperCase() ? " sent" : ""}${index === active ? " active" : ""}`}
            style={{ left: `${at(mark.time + period / 2)}%` }}>{dense ? null : mark.letter}</span>)}
        {tip ? <span ref={tipBox} className="letters-tip" role="tooltip" style={{ left: `${tipAt}%` }}>{tipText}</span> : null}
    </div>;
}

/**
 * The time axis under a view's rows: a short tick every 0.5 s, each label beside its tick (the last one before
 * it), so no line crosses a label. Where the row is too narrow for every label, a label that would touch its
 * neighbour is left out (its tick stays); the last one always shows.
 */
/** The least room between two axis labels (px). */
const LABEL_GAP = 12;

function TimeAxis({ view, className }: { view: View; className?: string }) {
    const { t } = useT();
    const box = useRef<HTMLDivElement>(null);
    const [width, setWidth] = useState(0);
    useWidth(box, setWidth);
    const ticks = ticksOf(view).map((tick, index, all) => {
        const at = share(view, tick);
        const text = t("patch:letters.tick", { seconds: secondsText(tick) });
        const end = index === all.length - 1 && at > 85;
        const x = at / 100 * width;
        const size = text.length * 6.2 + 2;
        return { tick, at, text, end, from: end ? x - 4 - size : x + 4, to: end ? x - 4 : x + 4 + size, label: true };
    });
    if (width > 0) {
        const last = ticks[ticks.length - 1];
        let edge = -Infinity;
        for (const item of ticks) {
            item.label = item === last || (item.from >= edge + LABEL_GAP && item.to <= last.from - LABEL_GAP);
            if (item.label) edge = item.to;
        }
    }
    return <div ref={box} className={className ? `time-axis ${className}` : "time-axis"} aria-hidden="true">
        {ticks.map(item => <span key={item.tick} data-seconds={item.tick} style={{ left: `${item.at}%` }}
            className={["axis-tick", item.tick === 0 ? "zero" : "", item.end ? "end" : ""].join(" ").trim()}>
            {item.label ? <span className="axis-label">{item.text}</span> : null}
        </span>)}
    </div>;
}

const LEGEND = [
    ["P", "patch:legend.picture"], ["T", "patch:legend.temperature"], ["S", "patch:legend.shutter"], ["p", "patch:legend.next"],
    ["c", "patch:legend.adjust"], ["x", "patch:legend.unused"],
] as const;

/** The legend: a coloured swatch per kind of capture, as the rows draw them (letters or marks). */
function Legend({ dense }: { dense: boolean }) {
    const { t } = useT();
    return <div className={dense ? "letters-legend dense" : "letters-legend"}>
        {LEGEND.map(([letter, key]) => <span className="legend-item" key={letter}>
            <i className={`swatch letter-${letter.toLowerCase()}${letter === "p" ? " next" : ""}`} aria-hidden="true">{letter}</i>{t(key)}</span>)}
        <span className="legend-item"><i className="swatch shaded" aria-hidden="true" />{t("patch:legend.shaded")}</span>
    </div>;
}

/** "In 2 s: 43 pictures, 4 temperature frames". */
function SentCount({ row, captureMs }: TimelineRow) {
    const { t } = useT();
    const { pictures, temperature } = sentIn(row, captureMs, WINDOW);
    return <span className="timeline-count">{temperature ? t("patch:letters.count", { pictures, temperature })
        : t("patch:letters.countPictures", { pictures })}</span>;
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

const stockRow = (firmware: FirmwareOptions): TimelineRow[] =>
    firmware.stockLetters ? [{ row: firmware.stockLetters, captureMs: firmware.timing.captureMs }] : [];
const variantRow = (item: Variant | undefined): TimelineRow[] => item?.letters ? [{ row: item.letters, captureMs: item.timing.captureMs }] : [];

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
    const [details, setDetails] = useState<string | null>(null);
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
    const mainScale = useScale([...stockRow(firmware), ...variantRow(variant)]);
    const compareScale = useScale([...stockRow(firmware), ...firmware.variants.flatMap(variantRow)]);
    const timelines = firmware.variants.some(item => item.letters);
    const facts = new Map(firmware.variants.map(item => [item.key, variantFacts(firmware, item)]));
    const stockFacts = variantFacts(firmware);
    const showLost = [...facts.values()].some(item => item.lost);
    const showOffset = [...facts.values()].some(item => item.offset);
    const columns = firmware.options.length + 3 + Number(showLost) + Number(showOffset) + Number(timelines);
    const numbers = (item: ReturnType<typeof variantFacts>) => <>
        <td className="c-num" data-label={t("patch:compare.fps")}>{item.fps}</td>
        {showLost ? <td className="c-num" data-label={t("patch:compare.lost")}>{item.lost ?? "—"}</td> : null}
        {showOffset ? <td className="c-num" data-label={t("patch:compare.offset")}>
            {item.offset ? t("patch:compare.offsetValue", { value: item.offset }) : "—"}</td> : null}
    </>;
    const cameraDot = <span className="camera-dot" title={t("patch:choice.onCamera")} aria-label={t("patch:choice.onCamera")}>●</span>;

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
                                {coreText(choiceText(firmware, other, option))}
                                {current ? cameraDot : null}
                            </button>;
                        })}
                    </div>
                </div>;
            })}
            {variant ? <div id="patch-description" className="patch-description">
                <p>{description(variant)}</p>
                {variant.available ? null : <small className="patch-status unavailable">{coreText(PATCH_WORDS.unavailable())}</small>}
                {variant.letters ? <figure className="timeline">
                    {stockRow(firmware).map(({ row, captureMs }) => <div className="timeline-row" key="stock" data-row="stock">
                        <div className="timeline-head"><b className="timeline-name">{t("patch:row.stock")}</b><SentCount row={row} captureMs={captureMs} /></div>
                        <LetterRow row={row} captureMs={captureMs} scale={mainScale} id="stock" label={t("patch:row.stock")} />
                    </div>)}
                    <div className="timeline-row" data-row="chosen">
                        <div className="timeline-head"><b className="timeline-name">{t("patch:row.chosen")}</b>
                            <SentCount row={variant.letters} captureMs={variant.timing.captureMs} /></div>
                        <LetterRow row={variant.letters} captureMs={variant.timing.captureMs} scale={mainScale} id="chosen" label={t("patch:row.chosen")} />
                    </div>
                    <TimeAxis view={mainScale.view} />
                    <Legend dense={mainScale.dense} />
                </figure> : null}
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
            <h2 id="patch-compare-title">{t("patch:compare.title", { version: firmware.version })}</h2>
            <div className="compare-scroll"><table className="compare">
                <thead><tr>
                    <th className="c-lead" />
                    {firmware.options.map(option => <th key={option.key} className="c-opt" scope="col">{coreText(optionName(option))}</th>)}
                    <th className="c-num" scope="col">{t("patch:compare.fps")}</th>
                    {showLost ? <th className="c-num" scope="col">{t("patch:compare.lost")}</th> : null}
                    {showOffset ? <th className="c-num" scope="col">{t("patch:compare.offset")}</th> : null}
                    {timelines ? <th className="c-time" style={{ width: Math.max(MIN_TIMELINE, lettersWidth(compareScale.view)) + CELL_PADDING }}><TimeAxis view={compareScale.view} /></th> : null}
                    <th className="c-act" />
                </tr></thead>
                <tbody>
                    <tr data-variant="stock" className={onCamera === "stock" ? "stock current" : "stock"}>
                        <th scope="row" className="c-lead">{t("patch:row.stock")}{onCamera === "stock" ? cameraDot : null}</th>
                        {firmware.options.map(option => {
                            const value = stockChoice(option);
                            return <td key={option.key} className="c-opt">{value ? coreText(value) : "—"}</td>;
                        })}
                        {numbers(stockFacts)}
                        {timelines ? <td className="c-time">{stockRow(firmware).map(({ row, captureMs }) => <Fragment key="stock">
                            <LetterRow row={row} captureMs={captureMs} scale={compareScale} id="stock" label={t("patch:row.stock")} />
                            <TimeAxis view={compareScale.view} className="phone-only" />
                        </Fragment>)}</td> : null}
                        <td className="c-act" />
                    </tr>
                    {firmware.variants.map(item => {
                        const open = details === `${firmware.version}|${item.key}`;
                        const name = summary(item.key);
                        return <Fragment key={item.key}>
                            <tr data-variant={item.key} className={holds(item) ? "current" : undefined}>
                                <td className="c-lead"><button className="compare-more" aria-expanded={open} aria-label={t("patch:compare.details")}
                                    title={t("patch:compare.details")} onClick={() => setDetails(open ? null : `${firmware.version}|${item.key}`)}>
                                    <Icon name="chevron-down" /></button></td>
                                {firmware.options.map((option, index) => {
                                    const value = <span className={item.choices[option.key] === option.choices[0].key ? undefined : "changed"}>
                                        {coreText(choiceText(firmware, item, option))}</span>;
                                    return index ? <td key={option.key} className="c-opt">{value}</td>
                                        : <th key={option.key} scope="row" className="c-opt">{value}{holds(item) ? cameraDot : null}</th>;
                                })}
                                {numbers(facts.get(item.key)!)}
                                {timelines ? <td className="c-time">{variantRow(item).map(({ row, captureMs }) => <Fragment key={item.key}>
                                    <LetterRow row={row} captureMs={captureMs} scale={compareScale} id={item.key} label={name} />
                                    <TimeAxis view={compareScale.view} className="phone-only" />
                                </Fragment>)}</td> : null}
                                <td className="c-act"><button data-action="apply" disabled={!canApply(item)} onClick={() => {
                                    compare.current?.close();
                                    setPicked({ key: pickKey, choices: { ...item.choices } });
                                    change(item.key);
                                }}>{t("patch:apply.button")}</button></td>
                            </tr>
                            {open ? <tr className="compare-detail"><td colSpan={columns}><div className="compare-detail-text"><span>
                                {description(item)}{item.available ? "" : " " + coreText(PATCH_WORDS.unavailable()) + "."}</span></div></td></tr> : null}
                        </Fragment>;
                    })}
                </tbody>
            </table></div>
            <div className="compare-footer">
                {timelines ? <Legend dense={compareScale.dense} /> : <span />}
                <form method="dialog"><button className="primary">{t("patch:compare.close")}</button></form>
            </div>
        </dialog>
    </div>;
}
