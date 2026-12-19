import { DeviceError } from "./errors.ts";
import type { Bytes } from "./files.ts";
import { ERROR_WORDS } from "./words.ts";
import definitions from "./patch-map.json" with { type: "json" };

// Each edit's `comment` says what it changes and why (one line); editFirmware ignores it.
export type PatchEdit = { offset: string; before: string; after: string; comment?: string };
// The custom firmware's patches also say how often a type-0x25 (temperature reference) frame comes, patched and stock.
export type Patch = Omit<typeof definitions["1"], "edits"> & {
    edits: PatchEdit[];
    temperatureFrameEvery?: number;
    temperatureFrameSeconds?: number;
    stockTemperatureFrameEvery?: number;
    stockTemperatureFrameSeconds?: number;
};
export type PatchMap = Record<string, Patch>;

export const patchMap: PatchMap = definitions;
export const patchNames: Record<string, string> = {
    "1": "3.8.1.24 8->32",
    "2": "3.10.1.25 7->18 (temperature frame every 9th, 0.5 s)",
    "3": "3.10.1.25 7->18 (temperature frame every 18th, 1 s)",
    "4": "14.12.1.24 8->32",
    "5": "3.9.2.0 9->18",
};

/** Seconds as the patch rows show them: at most two decimals, no trailing zeros (0.5, 1, 0.57). */
const secondsText = (value: number) => String(Number(value.toFixed(2)));

/** The temperature-frame line in English (the CLI), or "" for a patch without one. */
export function temperatureText(patch: Patch) {
    if (!patch.temperatureFrameEvery || !patch.temperatureFrameSeconds) return "";
    const stock = patch.stockTemperatureFrameEvery && patch.stockTemperatureFrameSeconds
        ? `; stock: 1 in ${patch.stockTemperatureFrameEvery} (${secondsText(patch.stockTemperatureFrameSeconds)} s)` : "";
    return `1 frame in ${patch.temperatureFrameEvery} (${secondsText(patch.temperatureFrameSeconds)} s apart) is used to measure temperature and is not shown on screen, as it uses different calibration settings${stock}.`;
}

export type FirmwareIdentification = { digest: string; length: number } & (
    | { id: string; patched: boolean; data: Bytes; block: Bytes }
    | { id?: undefined; patched?: undefined; data?: undefined; block?: undefined }
);

export async function firmwareDigest(data: Bytes) {
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

export function editFirmware(data: Bytes, edits: Patch["edits"], unpatch: boolean) {
    const output = new Uint8Array(data);
    const bytes = (hex: string) => {
        if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) throw new DeviceError(ERROR_WORDS.patchBytes());
        return Uint8Array.from(hex.match(/../g)!, pair => parseInt(pair, 16));
    };
    for (const edit of edits) {
        const offset = Number(edit.offset);
        const from = bytes(unpatch ? edit.after : edit.before);
        const to = bytes(unpatch ? edit.before : edit.after);
        if (!Number.isSafeInteger(offset) || offset < 0 || offset + from.length > output.length ||
            from.length !== to.length || from.some((byte, index) => byte !== output[offset + index])) {
            throw new DeviceError(ERROR_WORDS.patchEditMismatch(edit.offset));
        }
        output.set(to, offset);
    }
    return output;
}
