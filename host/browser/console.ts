import { useRef, useState } from "react";
import {
    App11, DeviceError, createZip, errorMessage, flashAddress, imageTargets, timestamp,
    type FirmwareIdentification, type ImageFormat, type SettingsVariant,
} from "../shared/index.ts";
import { supported, useSession } from "./session.ts";

const commands = ["ping", "version", "uptime", "help", "jtag-status", "status", "echo", "flash-map"];
const actions = {
    "boot-firmware": ["Boot firmware", "This disconnects the app and starts the installed firmware."],
    reset: ["Reset device", "This disconnects the app and returns the board to the bootloader."],
};
type Match = Pick<FirmwareIdentification, "id" | "patched">;

export function useConsole() {
    const [block, setBlock] = useState("");
    const [imageType, setImageType] = useState("firmware");
    const [variant, setVariant] = useState<SettingsVariant>("1");
    const [settingsResult, setSettingsResult] = useState("");
    const [match, setMatch] = useState<Match | null>(null);
    const [progress, setProgress] = useState("");
    const prompt = useRef<HTMLInputElement>(null);
    const session = useSession(activity => {
        const invalidate = activity === "Closing" || activity === "Connecting" || activity === "Writing";
        if (invalidate || activity === "Identifying") setSettingsResult("");
        if (invalidate || activity === "Checking firmware") setMatch(null);
    });
    const { ask, backup, step, setNotice, run, setTab, monitor: { log } } = session;

    function showSettings(next: SettingsVariant, detected = false) {
        setVariant(next);
        const result = detected ? `Detected variant ${next} · ${imageTargets[next].size} bytes in flash.` : "";
        setSettingsResult(result);
        if (result) log("sys", result);
    }

    function showMatch({ id, patched, digest, length }: FirmwareIdentification) {
        setMatch({ id, patched });
        log("sys", `Firmware · ${length} bytes · SHA-256 ${digest}`);
    }

    async function snapshot(active: App11) {
        const date = new Date();
        try {
            const { files, errors, variant } = await active.readSnapshot(setProgress);
            if (variant) showSettings(variant, true);
            const prefix = errors.length ? "read-partial" : "read";
            session.download(`${prefix}-${timestamp(date)}.zip`, createZip(files, date));
            setProgress(errors.length ? "Partial ZIP download requested. See errors.txt." : "ZIP download requested.");
            if (errors.length) {
                setNotice(`Partial ZIP: ${errors.join("; ")}`);
                for (const error of errors) log("err", error);
            }
        } catch (error) {
            setProgress("Read stopped. No ZIP created.");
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
        return ask("Unlock boot block",
            `0x${addr} is part of the active boot chain. A bad write can disable USB recovery and require J-Link.`);
    }

    function writeImage(target: string, file: File, format: ImageFormat) {
        return run("Preparing", active => active.writeImage(target, file, format, async ({ name, addr, boot, crc, trailer }) => {
            const source = format === "plaintext" ? "Device-encoded" : "Pre-encoded";
            const detail = `${source} file: “${file.name}”. Replace the entire 64 KiB block at 0x${addr} (CRC ${crc}). ` +
                (trailer ? `The ${trailer} trailer uses reference metadata. ` : "") +
                "A backup of the current block will download before writing. Keep power connected.";
            if (!await ask(`Write ${name.toLowerCase()}`, detail)) return false;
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
            if (!session.device) return setNotice("Connect to the app first.");
            run("Reviewing", async active => {
                const [title, detail] = actions[command];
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
                return setNotice(errorMessage(error));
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
        block, setBlock, imageType, setImageType, variant, showSettings, settingsResult, match, showMatch,
    };
}

export type ConsoleProps = { model: ReturnType<typeof useConsole> };
