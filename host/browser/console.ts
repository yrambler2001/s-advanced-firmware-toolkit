import { useRef, useState } from "react";
import {
    App11, DeviceError, createZip, errorCoreMessage, errorMessage, flashAddress, imageTargets, timestamp,
    type FirmwareIdentification, type ImageFormat, type SettingsVariant,
} from "../shared/index.ts";
import { progressLine, supported, useLine, useSession } from "./session.ts";
import { listSemicolon, t, tEnglish } from "./i18n";
import { coreText, coreTexts } from "./lib/core-text";
import { targetWordsRef, type TargetId } from "./lib/target-names";

const commands = ["ping", "version", "uptime", "help", "jtag-status", "status", "echo", "flash-map"];

function actionText(command: "boot-firmware" | "reset") {
    return command === "reset"
        ? [t("commands:action.reset.title"), t("commands:action.reset.detail")]
        : [t("commands:quick.bootFirmware"), t("commands:action.bootFirmware.detail")];
}
type Match = Pick<FirmwareIdentification, "version" | "variant" | "digest">;

export function useConsole() {
    const [block, setBlock] = useState("");
    const [imageType, setImageType] = useState("firmware");
    const [variant, setVariant] = useState<SettingsVariant>("1");
    const [settingsResult, setSettingsResult] = useState<SettingsVariant | null>(null);
    const [match, setMatch] = useState<Match | null>(null);
    const [progress, setProgress] = useLine();
    const prompt = useRef<HTMLInputElement>(null);
    const session = useSession(activity => {
        const invalidate = activity === "Closing" || activity === "Connecting" || activity === "Writing";
        if (invalidate || activity === "Identifying") setSettingsResult(null);
        if (invalidate || activity === "Checking firmware") setMatch(null);
    });
    const { ask, backup, step, setNotice, run, setTab, monitor: { log } } = session;

    function showSettings(next: SettingsVariant, detected = false) {
        setVariant(next);
        setSettingsResult(detected ? next : null);
        if (detected) log("sys", tEnglish("settings:result.detected", { variant: next, size: imageTargets[next].size }));
    }

    function showMatch({ version, variant, digest, length }: FirmwareIdentification) {
        setMatch({ version, variant, digest });
        log("sys", `Firmware · ${length} bytes · SHA-256 ${digest}`);
    }

    async function snapshot(active: App11) {
        const date = new Date();
        try {
            const { files, errors, errorMessages, variant, plain } = await active.readSnapshot(progressLine(setProgress));
            if (variant) showSettings(variant, true);
            const prefix = errors.length ? "read-partial" : "read";
            session.download(`${prefix}-${timestamp(date)}.zip`, createZip(files, date));
            const result = () => t(errors.length ? "commands:read.partial" : "commands:read.done");
            if (plain) log("sys", plain.text);
            setProgress(plain ? () => t("commands:read.withPlain", { result: result(), plain: coreText(plain) }) : result);
            if (errors.length) {
                setNotice(() => t("commands:read.partialNotice", { errors: listSemicolon(coreTexts(errorMessages, errors)) }));
                for (const error of errors) log("err", error);
            }
        } catch (error) {
            setProgress(() => t("commands:read.stopped"));
            throw error;
        }
    }

    function dump(target: string) {
        return run("Receiving", active => active.dump(target));
    }

    function encode(target: string, file: File) {
        return run("Encoding", active => active.encode(target, file));
    }

    function reviewBoot(addr: string) {
        return ask(t("images:boot.title"), t("images:boot.detail", { addr }));
    }

    function writeImage(target: string, file: File, format: ImageFormat) {
        return run("Preparing", active => active.writeImage(target, file, format, async ({ addr, boot, crc, trailer }) => {
            const source = t(format === "plaintext" ? "images:write.sourceDevice" : "images:write.sourcePre");
            const params = { source, file: file.name, addr, crc };
            const detail = trailer ? t("images:write.confirmTrailer", { ...params, trailer }) : t("images:write.confirm", params);
            if (!await ask(t("images:write.title", { target: targetWordsRef(target as TargetId) }), detail)) return false;
            if (boot && !await reviewBoot(addr)) return false;
            step("Backing up");
            return true;
        }, backup));
    }

    function readBlock(addr: string) {
        return run("Reading", active => active.readBlock(addr));
    }

    function checkBlock(addr: string) {
        return run("Checking", active => active.blockCrc(addr));
    }

    function execute(command: string) {
        if (session.busy || session.bootloader || !supported) return;
        if (command === "boot-firmware" || command === "reset") {
            if (!session.device) return setNotice(() => t("commands:notice.connectFirst"));
            run("Reviewing", async active => {
                const [title, detail] = actionText(command);
                if (!await ask(title, detail)) return;
                step("Sending");
                try {
                    await active.command(command);
                    await session.disconnect("USB session ended.");
                } catch (error) {
                    if (error instanceof DeviceError || !active.detached) throw error;
                    await session.disconnect("USB disconnected before the device confirmed the command.");
                }
            });
        } else if (commands.includes(command) || command.startsWith("echo ")) {
            run("Sending", active => active.command(command));
        } else if (command === "read") {
            run("Reading", snapshot);
        } else if (/^(read|crc|write|program) /.test(command)) {
            const [action, value] = command.split(" ");
            let addr: string;
            try {
                addr = flashAddress(value);
            } catch (error) {
                return setNotice(() => coreText(errorCoreMessage(error) ?? errorMessage(error)));
            }
            setBlock(addr);
            setTab("flash");
            if (action === "read") readBlock(addr);
            else if (action === "crc") checkBlock(addr);
            else log("sys", "Choose a 64 KiB file in Flash and review the write.");
        } else if (/^dump-(flash|firmware|main-bootloader|bootloader|settings [12])$/.test(command)) {
            dump(command.startsWith("dump-settings ") ? command.slice(-1) : command.slice(5));
        } else if (/^encode-(firmware|bootloader|update)( \d+)?$/.test(command)) {
            setTab("images");
            setImageType(command.slice(7).split(" ")[0]);
            log("sys", "Choose an image in the Images tab. The file determines the upload length.");
        } else if (/^encode-settings( [12])?$/.test(command)) {
            setTab("settings");
            showSettings(command.includes(" ") ? command.endsWith("2") ? "2" : "1" : variant);
            log("sys", "Choose the settings file in the Settings tab.");
        } else {
            log("err", "Unknown command. Use help to list app commands.");
            return;
        }
        if (prompt.current) prompt.current.value = "";
    }

    return {
        ...session, execute, prompt, progress, dump, encode, writeImage, readBlock, checkBlock, reviewBoot,
        block, setBlock, imageType, setImageType, variant, showSettings, settingsResult, match, showMatch, keepMatch: setMatch,
    };
}

export type ConsoleProps = { model: ReturnType<typeof useConsole> };
