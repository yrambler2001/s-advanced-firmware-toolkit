import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
    App11, Bootloader, DeviceError, WebUSBTransport, appAddress, bootloaderProductId,
    errorMessage, runTransferTest, timestamp, transferVendorId, usbFilters, vendorId,
    type BinaryFile, type Traffic, type TransferDevice,
} from "../shared/index.ts";

export type Tab = "commands" | "images" | "settings" | "flash" | "patch" | "bootloader";
type Device = App11 | Bootloader;
type Question = { title: string; detail: string; resolve: (answer: boolean) => void };
type Kind = "rx" | "tx" | "sys" | "err";

export const supported = window.isSecureContext && !!navigator.usb?.requestDevice;
const unsupported = window.isSecureContext
    ? "WebUSB is unavailable. Try Chrome on Android or Chrome or Edge on desktop."
    : "USB access requires HTTPS or localhost. On Android, open the HTTPS page in Chrome.";

function entry(id: number, kind: Kind, message: string) {
    return { id, time: new Date().toTimeString().slice(0, 8), kind, message };
}

function useMonitor() {
    const [rows, setRows] = useState(() => supported ? [
        entry(0, "sys", "WebUSB ready."), entry(1, "sys", "Connect the app or USB bootloader to begin."),
    ] : [entry(0, "err", unsupported)]);
    const sequence = useRef(2);
    const counters = useRef({ rx: 0, tx: 0 });
    const [totals, setTotals] = useState({ rx: 0, tx: 0 });
    const frame = useRef(0);

    function log(kind: Kind, message: string) {
        const row = entry(sequence.current++, kind, message);
        setRows(previous => [...previous.slice(-499), row]);
    }

    const traffic: Traffic = (direction, length) => {
        counters.current[direction] += length;
        if (!frame.current) frame.current = requestAnimationFrame(() => {
            frame.current = 0;
            setTotals({ ...counters.current });
        });
    };

    async function copy() {
        try {
            await navigator.clipboard.writeText(rows.map(({ time, kind, message }) =>
                [time, kind.toUpperCase(), message].join("  ")).join("\n"));
            log("sys", "Log copied.");
        } catch {
            log("err", "Clipboard unavailable. Select and copy the log manually.");
        }
    }

    return { rows, totals, log, copy, traffic, clear: () => setRows([]) };
}

export function useSession(invalidate: (activity: string) => void) {
    const monitor = useMonitor();
    const { log, traffic } = monitor;
    const [tab, setTab] = useState<Tab>("commands");
    const [notice, setNotice] = useState(supported ? "" : unsupported);
    const [activity, setActivity] = useState("Idle");
    const [device, setDevice] = useState<Device | null>(null);
    const session = useRef<Device | null>(null);
    const locked = useRef(false);
    const dialog = useRef<HTMLDialogElement>(null);
    const [question, setQuestion] = useState<Question | null>(null);
    const [repick, setRepick] = useState<{ vendorId: number; productId: number } | null>(null);
    const repickTarget = useRef<{ vendorId: number; productId: number } | null>(null);
    const pickedDevice = useRef<USBDevice | null>(null);

    useLayoutEffect(() => {
        if (!question || !dialog.current) return;
        dialog.current.returnValue = "";
        dialog.current.showModal();
    }, [question]);

    function ask(title: string, detail: string) {
        if (!session.current || session.current.detached) return Promise.resolve(false);
        step("Reviewing");
        return new Promise<boolean>(resolve => setQuestion({ title, detail, resolve }));
    }

    function answer() {
        const active = session.current;
        question?.resolve(!!active && !active.detached && dialog.current?.returnValue === "ok");
        setQuestion(null);
    }

    function step(activity: string) {
        invalidate(activity);
        setActivity(activity);
    }

    function download(filename: string, blob: Blob) {
        const link = document.createElement("a");
        link.href = URL.createObjectURL(blob);
        link.download = filename;
        try {
            link.click();
        } finally {
            setTimeout(() => URL.revokeObjectURL(link.href), 60000);
        }
        log("sys", `Download requested: ${filename} · ${blob.size.toLocaleString()} B`);
    }

    function downloadFile([name, data]: BinaryFile, stamp = timestamp()) {
        const filename = `${name}-${stamp}.bin`;
        download(filename, new Blob([data], { type: "application/octet-stream" }));
        return filename;
    }

    async function backup(file: BinaryFile) {
        const filename = downloadFile(file);
        if (!await ask("Continue writing", `Check that “${filename}” finished downloading. Cancel if the backup was blocked or not saved.`)) {
            throw new DeviceError("Cancelled. No blocks written.");
        }
        step("Writing");
    }

    async function disconnect(message: string) {
        const active = session.current;
        if (!active) return;
        session.current = null;
        setDevice(null);
        step("Closing");
        try {
            await active.close();
        } catch (error) {
            if (!active.detached) log("err", errorMessage(error));
        }
        log("sys", message);
    }

    async function pickDevice(filters: USBDeviceFilter[]) {
        try {
            return await navigator.usb.requestDevice({ filters });
        } catch (error) {
            if (!(error instanceof DOMException && error.name === "NotFoundError")) throw error;
            log("sys", "No device selected.");
        }
    }

    function requestRepick(vendorId: number, productId: number) {
        if (repickTarget.current) return;
        const target = { vendorId, productId };
        repickTarget.current = target;
        setRepick(target);
        log("sys", "Device restarted. Click Select device to choose it again.");
    }

    async function pickAgain() {
        const target = repickTarget.current;
        if (!target) return;
        try {
            pickedDevice.current = await navigator.usb.requestDevice({
                filters: [{ vendorId: target.vendorId, productId: target.productId }],
            });
        } catch (error) {
            if (error instanceof DOMException && error.name === "NotFoundError") log("sys", "No device selected.");
            else log("err", errorMessage(error));
        } finally {
            if (repickTarget.current === target) {
                repickTarget.current = null;
                setRepick(null);
            }
        }
    }

    function testUsb() {
        return transaction(async () => {
            if (session.current) return;
            step("Testing USB");
            const port = await pickDevice([{ vendorId: transferVendorId }, { vendorId }]);
            if (!port) return;
            const sameDevice = (device: USBDevice) =>
                device.vendorId === port.vendorId && device.productId === port.productId;
            const live = (device: USBDevice) => (device as USBDevice & { readonly connected?: boolean }).connected !== false;
            let connected = true;
            function unplug(event: USBConnectionEvent) {
                if (sameDevice(event.device)) connected = false;
            }
            function plug(event: USBConnectionEvent) {
                if (sameDevice(event.device)) connected = true;
            }
            navigator.usb.addEventListener("disconnect", unplug);
            navigator.usb.addEventListener("connect", plug);
            try {
                const result = await runTransferTest(port, {
                    log, traffic,
                    isConnected: async () => {
                        const listing = navigator.usb as USB & { getDevices?: () => Promise<USBDevice[]> };
                        if (typeof listing.getDevices === "function") {
                            try {
                                if ((await listing.getDevices()).some(device => sameDevice(device) && live(device))) return true;
                            } catch { /* fall back to connection events */ }
                        }
                        return connected;
                    },
                    reconnect: async (previous, failed) => {
                        const picked = pickedDevice.current;
                        if (picked) {
                            pickedDevice.current = null;
                            connected = true;
                            return picked as TransferDevice;
                        }
                        const listing = navigator.usb as USB & { getDevices?: () => Promise<USBDevice[]> };
                        if (typeof listing.getDevices === "function") {
                            try {
                                const match = (await listing.getDevices()).find(device =>
                                    sameDevice(device) && live(device) && !failed.has(device as TransferDevice));
                                if (match) {
                                    connected = true;
                                    return match as TransferDevice;
                                }
                            } catch { /* fall back to the previous handle or a pick */ }
                        }
                        if (!failed.has(previous)) {
                            connected = true;
                            return previous;
                        }
                        requestRepick(port.vendorId, port.productId);
                        return null;
                    },
                });
                const message = result.outcome === "bootloader"
                    ? "USB test finished. Device left the bus for the bootloader."
                    : result.outcome === "rebooted"
                        ? "USB test finished. Device returned as the previous firmware."
                        : "USB test finished. Device stayed connected.";
                log("sys", message);
            } finally {
                navigator.usb.removeEventListener("disconnect", unplug);
                navigator.usb.removeEventListener("connect", plug);
                repickTarget.current = null;
                pickedDevice.current = null;
                setRepick(null);
            }
        });
    }

    async function open(onlyBootloader: boolean) {
        step("Connecting");
        const port = await pickDevice(usbFilters(onlyBootloader ? [bootloaderProductId] : undefined));
        if (!port) return;
        const boot = port.productId === bootloaderProductId;
        const Session = boot ? Bootloader : App11;
        const candidate = new Session(new WebUSBTransport(port), log, traffic);
        session.current = candidate;
        try {
            await candidate.open();
        } catch (error) {
            await disconnect("Could not connect to device.");
            throw error;
        }
        if (candidate.detached) return;
        setDevice(candidate);
        setTab(previous => boot ? "bootloader" : previous === "bootloader" ? "commands" : previous);
        log("sys", `Connected to the ${boot ? "bootloader" : "app"} via WebUSB.`);
    }

    async function transaction(operation: () => Promise<void>) {
        if (locked.current || !supported) return;
        locked.current = true;
        setNotice("");
        try {
            await operation();
        } catch (error) {
            log("err", errorMessage(error));
            setNotice(errorMessage(error));
            if (!(error instanceof DeviceError)) {
                await disconnect("Connection closed. Reconnect and verify any interrupted write before retrying.");
            }
        } finally {
            if (session.current?.detached) await disconnect("USB device disconnected.");
            locked.current = false;
            setActivity("Idle");
        }
    }

    useEffect(() => {
        if (!supported) return;
        function unplug(event: USBConnectionEvent) {
            const active = session.current;
            if (!active || event.device !== active.transport.port) return;
            active.unplugged = true;
            if (locked.current) dialog.current?.close("cancel");
            else void transaction(() => disconnect("USB device disconnected."));
        }
        navigator.usb.addEventListener("disconnect", unplug);
        return () => navigator.usb.removeEventListener("disconnect", unplug);
    }, [device]);

    function connect(onlyBootloader = false) {
        return transaction(() => session.current ? disconnect("Disconnected.") : open(onlyBootloader));
    }

    function run(activity: string, operation: (active: App11) => Promise<BinaryFile[] | string | void>) {
        return transaction(async () => {
            if (!session.current) await open(false);
            const active = session.current;
            if (!(active instanceof App11) || active.detached) return;
            step(activity);
            const result = await operation(active);
            if (Array.isArray(result)) {
                const stamp = timestamp();
                result.forEach(file => downloadFile(file, stamp));
            }
        });
    }

    function startApp() {
        return transaction(async () => {
            const active = session.current;
            if (!(active instanceof Bootloader)) return;
            if (!await ask("Start app", `Run the image installed at ${appAddress}? USB will disconnect. No flash will be written.`)) return;
            step("Starting app");
            let message = "Bootloader accepted the start command.";
            try {
                await active.startApp();
            } catch (error) {
                if (error instanceof DeviceError || !active.detached) throw error;
                message = "USB disconnected before startup was confirmed.";
            }
            const next = message + " Wait for USB to reconnect, then choose Connect device and select the app (cafe:4111).";
            await disconnect(next);
            setTab("commands");
            setNotice(next);
        });
    }

    const bootloader = device instanceof Bootloader;
    const busy = activity !== "Idle";
    const disabled = busy || !supported || bootloader;
    return {
        activity, device, busy, disabled, bootloader, notice, setNotice, tab, setTab, monitor,
        dialog, question, answer, ask, step, connect, disconnect, run, startApp, testUsb, repick, pickAgain,
        download, backup,
    };
}
