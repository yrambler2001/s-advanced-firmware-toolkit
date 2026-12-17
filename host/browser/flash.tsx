import { useRef, useState } from "react";
import { blockSize, flashBase, flashSize, imageTargets, patchMap, patchNames } from "../shared/index.ts";
import type { ConsoleProps } from "./console.ts";
import { Icon, Submit, submitFile } from "./controls.tsx";

const labels = new Map(Object.entries(imageTargets).filter(([, target]) => target.magic)
    .map(([id, { addr, name }]) => [addr, id === "main-bootloader" ? "Bootloader" : name]));
const blocks = Array.from({ length: flashSize / blockSize }, (_, index) => {
    const offset = index * blockSize;
    const addr = (flashBase + offset).toString(16);
    const label = labels.get(addr);
    const location = `0x${offset.toString(16).padStart(6, "0")} / 0x${addr}`;
    return <option key={addr} value={addr}>{label ? `${location} · ${label}` : location}</option>;
});

export function Flash({ model }: ConsoleProps) {
    const { tab, disabled, block, setBlock, run, dump, readBlock, checkBlock, ask, reviewBoot, backup, step } = model;
    const select = useRef<HTMLSelectElement>(null);
    const [progress, setProgress] = useState("");

    function restore(file: File) {
        run("Comparing", async active => {
            setProgress("");
            try {
                const result = await active.writeFlash(file, async ({ active, count, boot }) => {
                    setProgress("Comparison complete. Waiting for confirmation.");
                    const detail = `Replace ${count} changed 64 KiB blocks with “${file.name}”? ` +
                        `The running app at 0x${active} will be preserved. Even blank blocks in the file will replace existing data. ` +
                        "A full backup will download before writing. Keep power connected. Changes cannot be rolled back automatically.";
                    if (!await ask("Write all flash", detail)) return false;
                    return !boot.length || ask("Unlock boot blocks",
                        `This will also replace ${boot.map(addr => "0x" + addr).join(", ")}. A bad image or interrupted write can disable USB recovery and require J-Link.`);
                }, backup, setProgress);
                setProgress(result);
                model.monitor.log("sys", result);
            } catch (error) {
                setProgress("Restore stopped. See the error for details.");
                throw error;
            }
        });
    }

    function replace(file: File) {
        if (!select.current?.reportValidity()) return;
        const target = select.current.selectedOptions[0].text;
        run("Reviewing", active => active.writeBlock(block, file, async ({ addr, boot, crc }) => {
            const detail = `Erase ${target} and replace all 65,536 bytes with “${file.name}” (CRC ${crc}). ` +
                "A backup of the current block will download before writing. Keep power connected.";
            if (!await ask("Write block", detail)) return false;
            if (boot && !await reviewBoot(addr)) return false;
            step("Backing up");
            return true;
        }, backup));
    }

    return <div id="flash" className="pane" hidden={tab !== "flash"}>
        <button data-dump="flash" disabled={disabled} onClick={() => dump("flash")}><Icon name="download" />Read all flash (4 MiB)</button>
        <small>Save all 64 blocks, including the running app, as one CRC-checked file.</small>
        <hr />
        <form id="write-flash-form" onSubmit={submitFile(restore)}>
            <label htmlFor="flash-file">Restore a raw 4 MiB image</label>
            <input id="flash-file" type="file" required disabled={disabled} />
            <small>Skips the running app and matching blocks. Everything else, including settings and boot blocks, can be replaced. Use a backup from this device.</small>
            <Submit disabled={disabled} label="Write all flash (4 MiB)" />
            <small id="flash-progress" role="status">{progress}</small>
        </form>
        <hr />
        <label htmlFor="block">64 KiB block · offset / CPU address</label>
        <select id="block" ref={select} required disabled={disabled} value={block} onChange={event => setBlock(event.target.value)}>
            <option value="" disabled>Choose a flash block</option>
            {blocks}
        </select>
        <div className="grid">
            <button id="read-block" disabled={disabled} onClick={() => select.current?.reportValidity() && readBlock(block)}>
                <Icon name="download" />Read block
            </button>
            <button id="block-crc" disabled={disabled} onClick={() => select.current?.reportValidity() && checkBlock(block)}>
                <Icon name="info" />Check CRC
            </button>
        </div>
        <small>The current block downloads before writing. The running app block is read-only.</small>
        <hr />
        <form id="block-form" onSubmit={submitFile(replace)}>
            <label htmlFor="block-file">Replace entire block</label>
            <input id="block-file" type="file" required disabled={disabled} />
            <small>Requires exactly 65,536 bytes. Keep power connected until verification finishes.</small>
            <Submit disabled={disabled} label="Review write" />
        </form>
    </div>;
}

export function Patch({ model }: ConsoleProps) {
    const { tab, disabled, activity, device, match, showMatch, run, ask, backup } = model;
    const result = activity === "Checking firmware" ? "Checking Firmware 1…"
        : !match ? "Identify the installed firmware to check both patches."
        : match.id ? `${patchNames[match.id]} · ${match.patched ? "Patched" : "Stock"} firmware verified.`
        : "Unknown firmware. Neither patch matches.";

    function identify() {
        run("Checking firmware", async active => showMatch(await active.identifyFirmware(patchMap)));
    }

    function change(id: string, unpatch: boolean) {
        if (!device || match?.id !== id || match.patched !== unpatch) return;
        run("Checking firmware", async active => {
            const result = await active.changeFirmwarePatch(patchMap, id, unpatch, ({ addr, crc }) =>
                ask(unpatch ? "Unpatch firmware" : "Patch firmware",
                    `${unpatch ? "Remove" : "Apply"} ${patchNames[id]} at 0x${addr} (CRC ${crc})? ` +
                    "Only Firmware 1 will change. A backup will download before writing. Keep power connected."), backup);
            if (result) showMatch(result);
        });
    }

    return <div id="patch" className="pane" hidden={tab !== "patch"}>
        <h2>Firmware 1 · <code id="patch-address">0x{imageTargets.firmware.addr}</code></h2>
        <button id="identify-firmware" disabled={disabled} onClick={identify}><Icon name="info" />Identify</button>
        <small id="patch-result" role="status">{result}</small>
        {Object.entries(patchMap).map(([id, patch]) => {
            const matches = id === match?.id;
            const detail = !match ? `${patch.length.toLocaleString()} bytes` : !matches ? "No match" : match.patched ? "Patched" : "Stock";
            const locked = disabled || !device || !matches;
            return <div className="patch-row" key={id} data-patch={id} role="group" aria-labelledby={"patch-name-" + id}>
                <div><b id={"patch-name-" + id}>{patchNames[id]}</b><small>{detail}</small></div>
                <button data-action="patch" disabled={locked || match?.patched !== false} onClick={() => change(id, false)}>Patch</button>
                <button data-action="unpatch" disabled={locked || match?.patched !== true} onClick={() => change(id, true)}>Unpatch</button>
            </div>;
        })}
        <small>Only an exact SHA-256 match enables a change. The app encodes the modified firmware automatically. Save the original block before confirming the write.</small>
    </div>;
}
