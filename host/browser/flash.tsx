import { useMemo, useRef } from "react";
import { blockSize, flashBase, flashSize, imageTargets, patchMap, patchNames } from "../shared/index.ts";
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

const seconds = (value: number) => value.toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 });

export function Patch({ model }: ConsoleProps) {
    const { tab, disabled, activity, device, match, showMatch, run, ask, backup } = model;
    const { t, rich } = useT();
    const firmware = targetNameRef("firmware");
    const result = activity === "Checking firmware" ? t("patch:result.checking", { target: firmware })
        : !match ? t("patch:result.identify")
        : match.id ? t(match.patched ? "patch:result.patched" : "patch:result.stock", { patch: patchNames[match.id] })
        : t("patch:result.unknown");

    // a stock image another patch also starts from (patch-map "2" and "3") can take either patch
    function rowMatches(id: string) {
        return !!match && (id === match.id || (match.patched === false && patchMap[id].stockSha256 === match.digest));
    }

    function identify() {
        run("Checking firmware", async active => showMatch(await active.identifyFirmware(patchMap)));
    }

    function change(id: string, unpatch: boolean) {
        if (!device || !rowMatches(id) || match?.patched !== unpatch) return;
        run("Checking firmware", async active => {
            const result = await active.changeFirmwarePatch(patchMap, id, unpatch, ({ addr, crc }) =>
                unpatch
                    ? ask(t("patch:unpatch.title"), t("patch:unpatch.confirm", { patch: patchNames[id], addr, crc, target: firmware }))
                    : ask(t("patch:patch.title"), t("patch:patch.confirm", { patch: patchNames[id], addr, crc, target: firmware })), backup);
            if (result) showMatch(result);
        });
    }

    return <div id="patch" className="pane" hidden={tab !== "patch"}>
        <h2>{rich("patch:title", {
            params: { target: targetName("firmware") },
            slots: { address: () => <code id="patch-address">0x{imageTargets.firmware.addr}</code> },
        })}</h2>
        <button id="identify-firmware" disabled={disabled} onClick={identify}><Icon name="info" />{t("common:identify")}</button>
        <small id="patch-result" role="status">{result}</small>
        {Object.entries(patchMap).map(([id, patch]) => {
            const matches = rowMatches(id);
            const detail = !match ? t("patch:row.size", { size: patch.length.toLocaleString() })
                : !matches ? t("patch:row.noMatch") : match.patched ? t("patch:row.patched") : t("patch:row.stock");
            const locked = disabled || !device || !matches;
            return <div className="patch-row" key={id} data-patch={id} role="group" aria-labelledby={"patch-name-" + id}>
                <div><b id={"patch-name-" + id}>{patchNames[id]}</b><small>{detail}</small>
                    {patch.temperatureFrameEvery && patch.temperatureFrameSeconds && patch.stockTemperatureFrameEvery &&
                        patch.stockTemperatureFrameSeconds ? <small className="patch-temperature">{t("patch:row.temperature", {
                            every: patch.temperatureFrameEvery, seconds: seconds(patch.temperatureFrameSeconds),
                            stockEvery: patch.stockTemperatureFrameEvery, stockSeconds: seconds(patch.stockTemperatureFrameSeconds),
                        })}</small> : null}</div>
                <button data-action="patch" disabled={locked || match?.patched !== false} onClick={() => change(id, false)}>{t("patch:patch.button")}</button>
                <button data-action="unpatch" disabled={locked || match?.patched !== true} onClick={() => change(id, true)}>{t("patch:unpatch.button")}</button>
            </div>;
        })}
        <small>{t("patch:detail")}</small>
    </div>;
}
