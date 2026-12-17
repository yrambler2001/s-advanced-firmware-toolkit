import { useState } from "react";
import { imageTargets, flashBase, type ImageFormat } from "../shared/index.ts";
import type { ConsoleProps } from "./console.ts";
import { Icon, Submit, submitFile } from "./controls.tsx";
import { useT } from "./i18n";
import { targetName, targetNameRef, targetWordsRef, type TargetId } from "./lib/target-names";

const mainAddress = imageTargets["main-bootloader"].addr;
const destinations = Object.entries(imageTargets).filter(([, target]) => target.magic);

function WriteForm({ model, settings = false }: ConsoleProps & { settings?: boolean }) {
    const { disabled, variant, writeImage } = model;
    const { t } = useT();
    const [destination, setDestination] = useState("");
    const [format, setFormat] = useState<ImageFormat | "">("");
    const target = settings ? variant : destination;
    const subject = settings ? "settings" : "image";
    const { addr, size } = imageTargets[variant];
    return <form id={`write-${subject}-form`} onSubmit={submitFile(file => {
        if (target && format) writeImage(target, file, format);
    })}>
        <h2>{settings ? t("settings:write.heading") : t("images:write.heading")}</h2>
        {!settings && <select id="write-target" aria-label={t("images:write.destination")} required disabled={disabled}
            value={destination} onChange={event => setDestination(event.target.value)}>
            <option value="" disabled>{t("images:write.chooseDestination")}</option>
            {destinations.map(([id, target]) =>
                <option key={id} value={id}>{t("images:write.destinationOption", { target: targetName(id as TargetId), addr: target.addr })}</option>)}
        </select>}
        <select id={`write-${subject}-format`} aria-label={settings ? t("settings:write.formatLabel") : t("images:write.formatLabel")} required disabled={disabled}
            value={format} onChange={event => setFormat(event.target.value as ImageFormat)}>
            <option value="" disabled>{t("images:write.chooseFormat")}</option>
            <option value="plaintext">{settings ? t("settings:write.plaintext") : t("images:write.plaintext")}</option>
            <option value="encoded">{settings ? t("settings:write.encoded") : t("images:write.encoded")}</option>
        </select>
        <input aria-label={settings ? t("settings:write.file") : t("images:write.file")} type="file" required disabled={disabled} />
        {settings
            ? <small id="write-settings-detail">{t("settings:write.detail", { target: targetName(variant), addr, size })}</small>
            : <small>{t("images:write.detail", { main: targetNameRef("main-bootloader"), backedUp: targetNameRef("bootloader") })}</small>}
        <Submit disabled={disabled} label={settings ? t("settings:write.submit") : t("images:write.submit")} />
    </form>;
}

export function Images({ model }: ConsoleProps) {
    const { tab, disabled, imageType, setImageType, dump, encode, run, ask, backup } = model;
    const { t } = useT();
    function backupBootloader() {
        run("Comparing", active => active.backupBootloader(
            ({ source, addr, crc }) => ask(t("images:backup.button"), t("images:backup.confirm", { source, addr, crc })),
            backup
        ));
    }
    return <div id="images" className="pane" hidden={tab !== "images"}>
        <h2>{t("images:read.title")}</h2>
        <div className="image-reads">
            {["firmware", "main-bootloader", "bootloader"].map(id =>
                <button key={id} data-dump={id} disabled={disabled} onClick={() => dump(id)}>
                    <Icon name="download" />{id === "firmware" ? t("images:read.firmware") : t("images:read.bootloader", { target: targetWordsRef(id as TargetId) })}
                    <code>0x{imageTargets[id].addr}</code>
                </button>)}
        </div>
        <small id="image-read-detail">
            {t("images:read.detail", {
                addr: imageTargets.firmware.addr, main: mainAddress, flash: t("app:tab.flash"),
                second: imageTargets["firmware-2"].addr, third: imageTargets["firmware-3"].addr,
            })}
        </small>
        <hr />
        <button id="backup-bootloader" disabled={disabled} onClick={backupBootloader}><Icon name="copy-icon" />{t("images:backup.button")}</button>
        <small id="backup-detail">{t("images:backup.detail", { main: mainAddress, backup: imageTargets.bootloader.addr })}</small>
        <hr />
        <form id="image-form" onSubmit={submitFile(file => encode(imageType, file))}>
            <label htmlFor="image-type">{t("images:encode.label")}</label>
            <select id="image-type" disabled={disabled} value={imageType} onChange={event => setImageType(event.target.value)}>
                <option value="firmware">{t("images:encode.firmware")}</option>
                <option value="update">{t("images:encode.update")}</option>
                <option value="bootloader">{t("images:encode.bootloader")}</option>
            </select>
            <input aria-label={t("images:encode.file")} type="file" required disabled={disabled} />
            <small>{t("images:encode.detail")}</small>
            <Submit disabled={disabled} label={t("images:encode.submit")} />
        </form>
        <hr />
        <WriteForm model={model} />
    </div>;
}

export function Settings({ model }: ConsoleProps) {
    const { tab, disabled, variant, showSettings, settingsResult, dump, encode, run } = model;
    const { t } = useT();
    const { addr } = imageTargets[variant];
    const offset = (parseInt(addr, 16) - flashBase).toString(16).padStart(6, "0");
    function identify() {
        run("Identifying", async active => showSettings(await active.identifySettings(), true));
    }
    return <div id="settings" className="pane" hidden={tab !== "settings"}>
        <label htmlFor="variant">{t("settings:variant.label")}</label>
        <select id="variant" aria-describedby="settings-location" disabled={disabled} value={variant}
            onChange={event => showSettings(event.target.value === "1" ? "1" : "2")}>
            <option value="1">{t("settings:variant.option", { variant: 1, size: imageTargets["1"].size })}</option>
            <option value="2">{t("settings:variant.option", { variant: 2, size: imageTargets["2"].size })}</option>
        </select>
        <small id="settings-location">{t("settings:location", { offset, addr })}</small>
        <div className="grid">
            <button id="identify-settings" disabled={disabled} onClick={identify}><Icon name="info" />{t("common:identify")}</button>
            <button data-dump="settings" disabled={disabled} onClick={() => dump(variant)}><Icon name="download" />{t("settings:read.button")}</button>
        </div>
        <small id="settings-result" role="status">{settingsResult && t("settings:result.detected", { variant: settingsResult, size: imageTargets[settingsResult].size })}</small>
        <small>{t("settings:read.detail", { identify: t("common:identify"), read: t("settings:read.button") })}</small>
        <hr />
        <form id="settings-form" onSubmit={submitFile(file => encode(variant, file))}>
            <label htmlFor="settings-file">{t("settings:encode.label")}</label>
            <input id="settings-file" type="file" required disabled={disabled} />
            <small>{t("settings:encode.detail")}</small>
            <Submit disabled={disabled} label={t("settings:encode.submit")} />
        </form>
        <hr />
        <WriteForm model={model} settings />
    </div>;
}
