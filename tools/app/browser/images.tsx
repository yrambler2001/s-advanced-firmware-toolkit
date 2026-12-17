import { useState } from "react";
import { imageTargets, flashBase, type ImageFormat } from "../shared/index.ts";
import type { ConsoleProps } from "./console.ts";
import { Icon, Submit, submitFile } from "./controls.tsx";

const mainAddress = imageTargets["main-bootloader"].addr;
const destinations = Object.entries(imageTargets).filter(([, target]) => target.magic);

function WriteForm({ model, settings = false }: ConsoleProps & { settings?: boolean }) {
    const { disabled, variant, writeImage } = model;
    const [destination, setDestination] = useState("");
    const [format, setFormat] = useState<ImageFormat | "">("");
    const target = settings ? variant : destination;
    const subject = settings ? "settings" : "image";
    const label = settings ? "Settings" : "Image";
    const { name, addr, size } = imageTargets[variant];
    return <form id={`write-${subject}-form`} onSubmit={submitFile(file => {
        if (target && format) writeImage(target, file, format);
    })}>
        <h2>Write {subject}</h2>
        {!settings && <select id="write-target" aria-label="Write destination" required disabled={disabled}
            value={destination} onChange={event => setDestination(event.target.value)}>
            <option value="" disabled>Choose a destination</option>
            {destinations.map(([id, target]) =>
                <option key={id} value={id}>{target.name} · 0x{target.addr}</option>)}
        </select>}
        <select id={`write-${subject}-format`} aria-label={label + " input format"} required disabled={disabled}
            value={format} onChange={event => setFormat(event.target.value as ImageFormat)}>
            <option value="" disabled>Choose an input format</option>
            <option value="plaintext">{settings ? "Decoded pages" : "Plaintext"} · encode on this device</option>
            <option value="encoded">{settings ? "Encoded 64 KiB settings block" : "Encoded image or full 64 KiB block"}</option>
        </select>
        <input aria-label={label + " to write"} type="file" required disabled={disabled} />
        {settings
            ? <small id="write-settings-detail">{name} · 0x{addr}. Use {size} decoded bytes or a block encoded for this device and variant.</small>
            : <small>Main bootloader replaces the active boot block. A bad write can disable USB recovery. Backed-up bootloader only replaces the backup. Use files for this device and destination, not firmware updates.</small>}
        <Submit disabled={disabled} label={`Review ${subject} write`} />
    </form>;
}

export function Images({ model }: ConsoleProps) {
    const { tab, disabled, imageType, setImageType, dump, encode, run, ask, backup } = model;
    function backupBootloader() {
        run("Comparing", active => active.backupBootloader(
            ({ source, addr, crc }) => ask("Back up bootloader",
                `Copy all 64 KiB from 0x${source} to 0x${addr} (CRC ${crc})? ` +
                "This may replace the original factory bootloader backup with a jump stub. " +
                "The previous backup will download before writing. Keep power connected."),
            backup
        ));
    }
    return <div id="images" className="pane" hidden={tab !== "images"}>
        <h2>Read image · automatically decoded</h2>
        <div className="image-reads">
            {["firmware", "main-bootloader", "bootloader"].map(id =>
                <button key={id} data-dump={id} disabled={disabled} onClick={() => dump(id)}>
                    <Icon name="download" />Read {id === "firmware" ? id : imageTargets[id].name.toLowerCase()}
                    <code>0x{imageTargets[id].addr}</code>
                </button>)}
        </div>
        <small id="image-read-detail">
            Firmware scans from 0x{imageTargets.firmware.addr}, then falls back to 0x{mainAddress}.
            Use Flash for raw blocks, including plaintext bootloaders and firmware 2 (0x{imageTargets["firmware-2"].addr}) and 3 (0x{imageTargets["firmware-3"].addr}).
        </small>
        <hr />
        <button id="backup-bootloader" disabled={disabled} onClick={backupBootloader}><Icon name="copy-icon" />Back up bootloader</button>
        <small id="backup-detail">Copy the full 64 KiB block from 0x{mainAddress} to 0x{imageTargets.bootloader.addr} without decoding. This replaces the existing backup.</small>
        <hr />
        <form id="image-form" onSubmit={submitFile(file => encode(imageType, file))}>
            <label htmlFor="image-type">Encode image</label>
            <select id="image-type" disabled={disabled} value={imageType} onChange={event => setImageType(event.target.value)}>
                <option value="firmware">Firmware · Key A (slot 1)</option>
                <option value="update">Firmware update · Key B (slot 2)</option>
                <option value="bootloader">Bootloader · Key A (slot 1)</option>
            </select>
            <input aria-label="Plaintext image" type="file" required disabled={disabled} />
            <small>Choose a plaintext file of 1–65,024 bytes.</small>
            <Submit disabled={disabled} label="Encode image" />
        </form>
        <hr />
        <WriteForm model={model} />
    </div>;
}

export function Settings({ model }: ConsoleProps) {
    const { tab, disabled, variant, showSettings, settingsResult, dump, encode, run } = model;
    const { addr } = imageTargets[variant];
    const offset = (parseInt(addr, 16) - flashBase).toString(16).padStart(6, "0");
    function identify() {
        run("Identifying", async active => showSettings(await active.identifySettings(), true));
    }
    return <div id="settings" className="pane" hidden={tab !== "settings"}>
        <label htmlFor="variant">Settings variant · Key B (slot 2)</label>
        <select id="variant" aria-describedby="settings-location" disabled={disabled} value={variant}
            onChange={event => showSettings(event.target.value === "1" ? "1" : "2")}>
            <option value="1">Variant 1 · 128 bytes</option>
            <option value="2">Variant 2 · 64 bytes</option>
        </select>
        <small id="settings-location">Flash offset 0x{offset} · CPU address 0x{addr}</small>
        <div className="grid">
            <button id="identify-settings" disabled={disabled} onClick={identify}><Icon name="info" />Identify</button>
            <button data-dump="settings" disabled={disabled} onClick={() => dump(variant)}><Icon name="download" />Read settings</button>
        </div>
        <small id="settings-result" role="status">{settingsResult}</small>
        <small>Identify selects the variant from flash. Read settings downloads raw and firmware-processed files separately. Allow multiple downloads if prompted.</small>
        <hr />
        <form id="settings-form" onSubmit={submitFile(file => encode(variant, file))}>
            <label htmlFor="settings-file">Encode settings</label>
            <input id="settings-file" type="file" required disabled={disabled} />
            <small>Use the raw file to reproduce the original settings block.</small>
            <Submit disabled={disabled} label="Encode settings" />
        </form>
        <hr />
        <WriteForm model={model} settings />
    </div>;
}
