import type { Bytes } from "./files.ts";
import { waitForTransfer, type Log, type Traffic } from "./session.ts";

// Default exchange from usb_transfer_clr.mjs. This device speaks a separate
// binary protocol, so opening a normal app session would send the wrong handshake.
const sync = new Uint8Array(6);
const m0 = new Uint8Array([0x40, 0x40, 0, 6, 0, 0]);
const m2 = new Uint8Array([0x40, 0x40, 0, 10, 0, 2, 0, 0, 0, 0]);

function checksum(bytes: Uint8Array) {
    return -bytes.reduce((sum, byte) => sum + byte, 0) & 0xff;
}

function packet(control: number, seq: number, ack: number, session: number, data?: Uint8Array) {
    const length = 9 + (data?.length ? data.length + 1 : 0);
    const bytes = new Uint8Array(length);
    bytes.set([0xff, 0x5a, length >> 8, length, control, seq, ack, session]);
    bytes[8] = checksum(bytes.subarray(0, 8));
    if (data?.length) {
        bytes.set(data, 9);
        bytes[length - 1] = checksum(data);
    }
    return bytes;
}

const requestPacket = (seq: number) => packet(0x40, 1, seq, 1, m0);
const ackPacket = (seq: number) => packet(0x40, 1, seq, 0);
const finalPacket = (seq: number) => packet(0x40, 2, seq, 1, m2);

export function previewTransferTest() {
    return { m0: requestPacket(1), ack: ackPacket(2), m2: finalPacket(2) };
}

function isPacket(bytes: Uint8Array) {
    return bytes.length >= 9 && bytes[0] === 0xff && bytes[1] === 0x5a;
}

function preview(bytes: Uint8Array) {
    return Array.from(bytes.subarray(0, 16), byte => byte.toString(16).padStart(2, "0")).join("");
}

const delay = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

// node-usb accepts native timeouts. Browser WebUSB ignores extra arguments,
// so waitForTransfer also enforces the same deadline in the browser.
export interface TransferDevice extends USBDevice {
    transferIn(endpoint: number, length: number, timeout?: number): Promise<USBInTransferResult>;
    transferOut(endpoint: number, data: BufferSource, timeout?: number): Promise<USBOutTransferResult>;
}

interface TestOptions {
    log: Log;
    traffic?: Traffic;
    isConnected: () => boolean | Promise<boolean>;
    waitSeconds?: number;
}

export async function runTransferTest(port: TransferDevice, options: TestOptions) {
    const { log, traffic, isConnected, waitSeconds = 40 } = options;
    if (!Number.isFinite(waitSeconds) || waitSeconds < 0) throw new Error("Expected a non-negative wait in seconds.");

    async function send(tag: string, bytes: Bytes, request?: number) {
        const transfer = request === undefined ? port.transferOut(1, bytes, 3000) : port.controlTransferOut({
            requestType: "vendor", recipient: "interface", request, value: 0, index: 0,
        }, bytes);
        const result = await waitForTransfer(transfer, 3000);
        if (result.status !== "ok" || result.bytesWritten !== bytes.length) {
            throw new Error(`${tag} failed (${result.status}, ${result.bytesWritten}/${bytes.length} bytes).`);
        }
        traffic?.("tx", bytes.length);
        log("tx", `${tag} ${preview(bytes)}`);
    }

    async function receive(tag: string, matches: (bytes: Uint8Array) => boolean, tries = 12) {
        // WebUSB can't cancel a single pending read. Give the stage the script's
        // full retry budget and close the port on timeout instead of stacking reads.
        const deadline = Date.now() + tries * (1500 + 250);
        for (let i = 0; i < tries; i++) {
            const remaining = deadline - Date.now();
            if (remaining <= 0) break;
            const { status, data } = await waitForTransfer(port.transferIn(1, 512, remaining), remaining);
            if (status !== "ok" || !data) throw new Error(`USB read failed during ${tag} (${status}).`);
            const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
            traffic?.("rx", bytes.length);
            log("rx", `${tag} ${preview(bytes)}`);
            if (matches(bytes)) return bytes;
            if (i + 1 < tries) await delay(250);
        }
        throw new Error(`No matching ${tag} frame.`);
    }

    log("sys", `USB test · ${port.vendorId.toString(16)}:${port.productId.toString(16).padStart(4, "0")}`);
    try {
        await port.open();
        if (!port.configuration) await port.selectConfiguration(port.configurations?.[0]?.configurationValue ?? 1);
        const iface = port.configuration?.interfaces.find(item => item.interfaceNumber === 0);
        const hasEndpoint = (direction: USBDirection) => iface?.alternate.endpoints.some(endpoint =>
            endpoint.endpointNumber === 1 && endpoint.direction === direction);
        if (!hasEndpoint("in") || !hasEndpoint("out")) throw new Error("Expected USB endpoints 01 and 81 on interface 0.");
        await port.claimInterface(0);
        await send("ctrl 60", new Uint8Array([1, 0]), 60);
        await send("ctrl 84", new Uint8Array([3, 0]), 84);
        await receive("sync", b => b.length === sync.length && b.every(byte => byte === 0));
        await send("echo", sync);
        const syn = await receive("devSYN", b => isPacket(b) && !!(b[4] & 0x80));
        await send("synack", packet(0xc0, 0, syn[5], 0, syn.subarray(9, -1)));
        const ack = await receive("linkACK", b => isPacket(b) && (b[4] & 0xc0) === 0x40);
        await send("m0", requestPacket(ack[5]));
        const reply = await receive("m1", b => isPacket(b) && b.length >= 16 && b[13] === 0 && b[14] === 1, 6);
        await send("ack", ackPacket(reply[5]));
        await delay(300);
        await send("m2", finalPacket(reply[5]));
        if (waitSeconds) log("sys", `m2 sent. Waiting up to ${waitSeconds} seconds for disconnect.`);
        const deadline = Date.now() + waitSeconds * 1000;
        while (await isConnected()) {
            const remaining = deadline - Date.now();
            if (remaining <= 0) return { disconnected: false };
            await delay(Math.min(250, remaining));
        }
        return { disconnected: true };
    } finally {
        // Closing also releases the interface and cancels outstanding transfers.
        if (port.opened) await port.close();
    }
}
