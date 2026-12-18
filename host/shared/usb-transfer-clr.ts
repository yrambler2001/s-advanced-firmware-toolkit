import { TransferTimeout, errorMessage } from "./errors.ts";
import type { Bytes } from "./files.ts";
import { waitForTransfer, type Log, type Traffic } from "./session.ts";
import { transferBlocks } from "./transfer-images/index.ts";

export const transferVendorId = 0x289d;

const SYNC_FRAME = new Uint8Array([0xff, 0x55, 0x02, 0x00, 0xee, 0x10]);
const MSG_REQUEST = 0xaa00;
const MSG_REPLY = 0xaa01;
const MSG_FINAL = 0xaa02;
const CLAIM = 104;
const RETURN_OFFSET = 59;
const DEFAULT_TARGET = 0x143d001d;
const RETRIES = 10;
const SETTLE_SECONDS = 4;
const BLOCK_SIZE = 0x10000;
const CHUNK_SIZE = 64;
const OP_ERROR_CODE = 0x35;
const OP_READ_FIRMWARE = 0x4f;
const OP_SET_FIRMWARE_DATA = 0x50;
const OP_COMPLETE_UPGRADE = 0x51;
const OP_BEGIN_UPGRADE = 0x52;
const OP_RESET = 0x59;
const RESET_PAYLOAD = new Uint8Array([0, 0]);

function hexBytes(text: string): Bytes {
    const bytes = new Uint8Array(text.length / 2);
    for (let index = 0; index < bytes.length; index++) bytes[index] = parseInt(text.slice(index * 2, index * 2 + 2), 16);
    return bytes;
}

const STUB = hexBytes("044805490860054aaa20552110601160fbe700bf");

export function launchBody(target = DEFAULT_TARGET): Bytes {
    const bytes = new Uint8Array(100);
    for (let index = 0; index < 100; index++) bytes[index] = (0x40 + index) & 0xff;
    bytes.set(STUB, 1);
    const view = new DataView(bytes.buffer);
    view.setUint32(21, 0xc0def00d, true);
    view.setUint32(25, 0x2000f000, true);
    view.setUint32(29, 0x40080008, true);
    view.setUint32(RETURN_OFFSET, target >>> 0, true);
    return bytes;
}

function checksum(bytes: Uint8Array) {
    let total = 0;
    for (const byte of bytes) total += byte;
    return -total & 0xff;
}

function packet(control: number, seq: number, ack: number, session: number, data?: Uint8Array): Bytes {
    const length = 9 + (data?.length ? data.length + 1 : 0);
    const bytes = new Uint8Array(length);
    bytes.set([0xff, 0x5a, length >> 8, length & 0xff, control, seq, ack, session]);
    bytes[8] = checksum(bytes.subarray(0, 8));
    if (data?.length) {
        bytes.set(data, 9);
        bytes[length - 1] = checksum(data);
    }
    return bytes;
}

function controlMessage(msgId: number, body?: Uint8Array): Bytes {
    const total = 6 + (body?.length ?? 0);
    const bytes = new Uint8Array(total);
    bytes.set([0x40, 0x40, total >> 8, total & 0xff, msgId >> 8, msgId & 0xff]);
    if (body?.length) bytes.set(body, 6);
    return bytes;
}

function parsePacket(raw: Uint8Array) {
    if (raw.length < 9 || raw[0] !== 0xff || raw[1] !== 0x5a) return null;
    const end = Math.max(9, raw.length - 1);
    return {
        control: raw[4], seq: raw[5], ack: raw[6], session: raw[7],
        data: raw.length > 9 ? raw.subarray(9, end) : new Uint8Array(0),
    };
}

function finalData(body: Uint8Array): Bytes {
    if (body.length !== 100) throw new Error(`Expected a 100-byte body, got ${body.length}.`);
    const bytes = new Uint8Array(4 + body.length);
    bytes[0] = CLAIM >> 8;
    bytes[1] = CLAIM & 0xff;
    bytes.set(body, 4);
    return bytes;
}

const requestPacket = (seq: number) => packet(0x40, 1, seq, 1, controlMessage(MSG_REQUEST));
const ackPacket = (seq: number) => packet(0x40, 1, seq, 0);
const finalPacket = (seq: number, body: Uint8Array) => packet(0x40, 2, seq, 1, controlMessage(MSG_FINAL, finalData(body)));

export function previewTransferTest() {
    return { m0: requestPacket(1), ack: ackPacket(2), m2: finalPacket(2, launchBody()) };
}

function preview(bytes: Uint8Array) {
    return Array.from(bytes.subarray(0, 16), byte => byte.toString(16).padStart(2, "0")).join("");
}

const delay = (ms: number) => new Promise<void>(resolve => setTimeout(resolve, ms));

const sameBytes = (left: Uint8Array, right: Uint8Array) =>
    left.length === right.length && left.every((byte, index) => byte === right[index]);

export interface TransferDevice extends USBDevice {
    transferIn(endpoint: number, length: number, timeout?: number): Promise<USBInTransferResult>;
    transferOut(endpoint: number, data: BufferSource, timeout?: number): Promise<USBOutTransferResult>;
    controlTransferIn(setup: USBControlTransferParameters, length: number, timeout?: number): Promise<USBInTransferResult>;
    controlTransferOut(setup: USBControlTransferParameters, data: BufferSource, timeout?: number): Promise<USBOutTransferResult>;
}

export interface TestOptions {
    log: Log;
    traffic?: Traffic;
    isConnected: () => boolean | Promise<boolean>;
    reconnect?: (previous: TransferDevice, failed: ReadonlySet<TransferDevice>) => Promise<TransferDevice | null>;
    waitSeconds?: number;
}

export interface TestResult {
    outcome: "bootloader" | "rebooted" | "stayed";
    disconnected: boolean;
    matched: string[];
    flashed: string[];
}

function isSecurityError(error: unknown) {
    for (let at: unknown = error, depth = 0; at instanceof Error && depth < 8; depth++) {
        if (at.name === "SecurityError") return true;
        at = (at as { cause?: unknown }).cause;
    }
    return false;
}

function u16(value: number, little = true): Bytes {
    const bytes = new Uint8Array(2);
    new DataView(bytes.buffer).setUint16(0, value & 0xffff, little);
    return bytes;
}

function padBlock(image: Uint8Array): Bytes {
    if (image.length > BLOCK_SIZE) throw new Error(`Embedded image is ${image.length} bytes, larger than one 64 KiB block.`);
    const block = new Uint8Array(BLOCK_SIZE);
    block.fill(0xff);
    block.set(image, 0);
    return block;
}

export async function runTransferTest(initialPort: TransferDevice, options: TestOptions): Promise<TestResult> {
    const { log, traffic, isConnected, reconnect, waitSeconds = 40 } = options;
    if (!Number.isFinite(waitSeconds) || waitSeconds < 0) throw new Error("Expected a non-negative wait in seconds.");

    let device = initialPort;
    const body = launchBody();

    function setup(recipient: "device" | "interface", request: number): USBControlTransferParameters {
        return { requestType: "vendor", recipient, request, value: 0, index: 0 };
    }

    async function openDevice(target: TransferDevice) {
        await target.open();
        if (!target.configuration) await target.selectConfiguration(target.configurations?.[0]?.configurationValue ?? 1);
        const iface = target.configuration?.interfaces.find(item => item.interfaceNumber === 0);
        const hasEndpoint = (direction: USBDirection) => iface?.alternate.endpoints.some(endpoint =>
            endpoint.endpointNumber === 1 && endpoint.direction === direction);
        if (!hasEndpoint("in") || !hasEndpoint("out")) throw new Error("Expected USB endpoints 01 and 81 on interface 0.");
        await target.claimInterface(0);
    }

    async function closeDevice(target: TransferDevice) {
        try { if (target.opened) await target.close(); } catch { /* device may already be gone */ }
    }

    async function controlOutWith(recipient: "device" | "interface", request: number, data: Bytes, timeoutMs: number) {
        const result = await waitForTransfer(device.controlTransferOut(setup(recipient, request), data, timeoutMs), timeoutMs);
        if (result.status !== "ok" || result.bytesWritten !== data.length) {
            throw new Error(`control ${request} failed (${result.status}, ${result.bytesWritten ?? 0}/${data.length} bytes).`);
        }
        traffic?.("tx", data.length);
    }

    async function controlInWith(recipient: "device" | "interface", request: number, length: number, timeoutMs: number) {
        const result = await waitForTransfer(device.controlTransferIn(setup(recipient, request), length, timeoutMs), timeoutMs);
        if (result.status !== "ok") throw new Error(`control ${request} failed (${result.status}).`);
        const data = result.data
            ? new Uint8Array(result.data.buffer, result.data.byteOffset, result.data.byteLength)
            : new Uint8Array(0);
        traffic?.("rx", data.length);
        return data;
    }

    async function vendorOut(request: number, data: Bytes, timeoutMs = 5000) {
        try {
            await controlOutWith("interface", request, data, timeoutMs);
        } catch (first) {
            try {
                await controlOutWith("device", request, data, timeoutMs);
            } catch {
                throw first;
            }
        }
    }

    async function vendorIn(request: number, length: number, timeoutMs = 5000) {
        try {
            return await controlInWith("interface", request, length, timeoutMs);
        } catch (first) {
            try {
                return await controlInWith("device", request, length, timeoutMs);
            } catch {
                throw first;
            }
        }
    }

    async function resetDevice(): Promise<"sent" | "dropped" | "refused"> {
        try {
            const result = await waitForTransfer(device.controlTransferOut(setup("interface", OP_RESET), RESET_PAYLOAD, 3000), 3000);
            if (result.status !== "ok" || result.bytesWritten !== RESET_PAYLOAD.length) return "dropped";
            traffic?.("tx", RESET_PAYLOAD.length);
            return "sent";
        } catch (error) {
            return isSecurityError(error) ? "refused" : "dropped";
        }
    }

    async function waitForReconnect(previous: TransferDevice, label: string) {
        const deadline = Date.now() + 30000;
        const failed = new Set<TransferDevice>();
        let lastError: unknown;
        for (;;) {
            let next: TransferDevice | null = null;
            try {
                next = reconnect ? await reconnect(previous, failed) : previous;
            } catch (error) {
                lastError = error;
            }
            if (next && !failed.has(next)) {
                try {
                    await openDevice(next);
                    device = next;
                    log("sys", `${label}: device reconnected.`);
                    return;
                } catch (error) {
                    lastError = error;
                    failed.add(next);
                    await closeDevice(next);
                }
            }
            if (Date.now() >= deadline) {
                throw new Error(`${label}: device did not reconnect.${lastError ? " " + errorMessage(lastError) : ""}`);
            }
            await delay(500);
        }
    }

    async function reconnectAfterReset(label: string) {
        const outcome = await resetDevice();
        if (outcome === "refused") throw new Error(`${label}: the host refused the reset command; the device was not restarted.`);
        log("sys", `${label}: reset command ${outcome === "sent" ? "acknowledged" : "sent (connection dropped as expected)"}.`);
        const previous = device;
        await closeDevice(previous);
        const dropDeadline = Date.now() + 5000;
        while (Date.now() < dropDeadline) {
            try {
                if (!(await isConnected())) break;
            } catch { /* keep waiting */ }
            await delay(100);
        }
        await waitForReconnect(previous, label);
    }

    async function reconnectAfterReboot(label: string) {
        const previous = device;
        await closeDevice(previous);
        await waitForReconnect(previous, label);
    }

    async function getErrorCode() {
        const data = await vendorIn(OP_ERROR_CODE, 4, 5000);
        if (data.length < 4) throw new Error(`Short error-code reply (${data.length} bytes).`);
        return new DataView(data.buffer, data.byteOffset, data.byteLength).getUint32(0, true) >>> 0;
    }

    async function armWindow(region: number) {
        let failure: unknown;
        for (const [payload, note] of [[u16(region, true), ""], [u16(region, false), " (byte-swapped)"]] as const) {
            try {
                await vendorOut(OP_BEGIN_UPGRADE, payload, 5000);
                await delay(50);
                const status = await getErrorCode();
                if (status === 0) {
                    log("sys", `region ${region} armed${note}.`);
                    return;
                }
                failure = new Error(`status 0x${status.toString(16)}`);
            } catch (error) {
                failure = error;
            }
        }
        throw new Error(`region ${region} could not be armed: ${errorMessage(failure)}`);
    }

    async function readWindow(region: number): Promise<Bytes> {
        await armWindow(region);
        const block = new Uint8Array(BLOCK_SIZE);
        let received = 0;
        while (received < BLOCK_SIZE) {
            const want = Math.min(CHUNK_SIZE, BLOCK_SIZE - received);
            const chunk = await vendorIn(OP_READ_FIRMWARE, want, 5000);
            if (!chunk.length) throw new Error(`region ${region} read stopped at 0x${received.toString(16)}.`);
            const count = Math.min(chunk.length, want);
            block.set(chunk.subarray(0, count), received);
            received += count;
        }
        return block;
    }

    async function writeWindow(region: number, block: Bytes) {
        if (block.length !== BLOCK_SIZE) throw new Error("Expected one 64 KiB block.");
        await armWindow(region);
        for (let offset = 0; offset < BLOCK_SIZE; offset += CHUNK_SIZE) {
            await vendorOut(OP_SET_FIRMWARE_DATA, block.subarray(offset, offset + CHUNK_SIZE), 5000);
            const status = await getErrorCode();
            if (status !== 0) throw new Error(`region ${region} staging failed at 0x${offset.toString(16)}: status 0x${status.toString(16)}.`);
            if ((offset & 0xfff) === 0) log("sys", `region ${region}: staged 0x${offset.toString(16)}`);
        }
        let sum16 = 0;
        for (const byte of block) sum16 = (sum16 + byte) & 0xffff;
        log("sys", `region ${region}: committing 64 KiB.`);
        await vendorOut(OP_COMPLETE_UPGRADE, u16(sum16, true), 20000);
        await delay(200);
        const status = await getErrorCode();
        if (status !== 0) throw new Error(`region ${region} commit failed: status 0x${status.toString(16)}.`);
        log("sys", `region ${region}: committed.`);
    }

    async function writeVerifyWindow(region: number, expected: Bytes) {
        await writeWindow(region, expected);
        const back = await readWindow(region);
        let diff = 0;
        for (let index = 0; index < BLOCK_SIZE; index++) if (back[index] !== expected[index]) diff++;
        if (diff) throw new Error(`region ${region} readback mismatch: ${diff} byte(s) differ.`);
        log("sys", `region ${region}: readback verified (65536 bytes).`);
    }

    async function stageBlocks(): Promise<{ matched: string[]; flashed: string[] }> {
        const matched: string[] = [];
        const flashed: string[] = [];
        for (const item of transferBlocks) {
            const expected = padBlock(item.image);
            log("sys", `checking ${item.name} (region ${item.region}, 0x${item.address.toString(16)}).`);
            const current = await readWindow(item.region);
            let diff = 0;
            for (let index = 0; index < BLOCK_SIZE; index++) if (current[index] !== expected[index]) diff++;
            if (diff === 0) {
                matched.push(item.name);
                log("sys", `${item.name}: matches; no write needed.`);
                continue;
            }
            log("sys", `${item.name}: ${diff} byte(s) differ; writing region ${item.region}.`);
            await writeVerifyWindow(item.region, expected);
            flashed.push(item.name);
            await reconnectAfterReset(`after writing ${item.name}`);
        }
        return { matched, flashed };
    }

    async function sendControl(tag: string, request: number, data: Bytes) {
        log("tx", `${tag} ${preview(data)}`);
        const result = await waitForTransfer(device.controlTransferOut(setup("interface", request), data, 3000), 3000);
        if (result.status !== "ok" || result.bytesWritten !== data.length) {
            throw new Error(`${tag} failed (${result.status}, ${result.bytesWritten ?? 0}/${data.length} bytes).`);
        }
        traffic?.("tx", data.length);
    }

    async function send(tag: string, bytes: Bytes) {
        log("tx", `${tag} ${preview(bytes)}`);
        const result = await waitForTransfer(device.transferOut(1, bytes, 3000), 3000);
        if (result.status !== "ok" || result.bytesWritten !== bytes.length) {
            throw new Error(`${tag} failed (${result.status}, ${result.bytesWritten ?? 0}/${bytes.length} bytes).`);
        }
        traffic?.("tx", bytes.length);
    }

    async function receive(tag: string, matches: (bytes: Uint8Array) => boolean, tries = 12) {
        const deadline = Date.now() + tries * (1500 + 250);
        for (let index = 0; index < tries; index++) {
            const remaining = deadline - Date.now();
            if (remaining <= 0) break;
            try {
                const { status, data } = await waitForTransfer(device.transferIn(1, 512, 1500), remaining);
                if (status !== "ok" || !data) {
                    log("rx", `${tag} (${status})`);
                } else {
                    const bytes = new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
                    traffic?.("rx", bytes.length);
                    log("rx", `${tag} ${preview(bytes)}`);
                    if (matches(bytes)) return bytes;
                }
            } catch (error) {
                if (error instanceof TransferTimeout) throw error;
                log("rx", `${tag} (${errorMessage(error)})`);
            }
            if (!(await isConnected())) return null;
            if (index + 1 < tries) await delay(250);
        }
        return null;
    }

    async function exchange() {
        await sendControl("ctrl 60", 60, new Uint8Array([1, 0]));
        log("sys", "ctrl 60 sent");
        await sendControl("ctrl 84", 84, new Uint8Array([3, 0]));
        log("sys", "ctrl 84 sent");
        const sync = await receive("sync", bytes => sameBytes(bytes, SYNC_FRAME));
        if (!sync) throw new Error("NO SYNC FRAME - the link did not start");
        await send("echo", SYNC_FRAME);
        const synRaw = await receive("devSYN", bytes => {
            const parsed = parsePacket(bytes);
            return !!parsed && !!(parsed.control & 0x80);
        });
        if (!synRaw) {
            if (!(await isConnected())) return { echoReset: true as const };
            throw new Error("no SYN");
        }
        const syn = parsePacket(synRaw)!;
        await send("synack", packet(0xc0, 0, syn.seq, 0, syn.data));
        const ackRaw = await receive("linkACK", bytes => {
            const parsed = parsePacket(bytes);
            return !!parsed && !!(parsed.control & 0x40) && !(parsed.control & 0x80);
        });
        if (!ackRaw) throw new Error("no link ACK");
        const ack = parsePacket(ackRaw)!;
        await send("m0", requestPacket(ack.seq));
        const replyRaw = await receive("m1", bytes => {
            const parsed = parsePacket(bytes);
            return !!parsed && parsed.data.length >= 6 &&
                parsed.data[4] === (MSG_REPLY >> 8) && parsed.data[5] === (MSG_REPLY & 0xff);
        }, 6);
        if (!replyRaw) throw new Error("no AA01");
        const reply = parsePacket(replyRaw)!;
        log("sys", "AA01 received");
        await send("ack", ackPacket(reply.seq));
        await delay(300);
        await send("m2", finalPacket(reply.seq, body));
        return { echoReset: false as const };
    }

    async function watchAfterLaunch(): Promise<"bootloader" | "rebooted" | "stayed"> {
        const waitMs = waitSeconds * 1000;
        const settleMs = SETTLE_SECONDS * 1000;
        const grace = Math.min(settleMs, waitMs || settleMs);
        const deadline = Date.now() + waitMs;
        let leftAt: number | null = null;
        for (;;) {
            const present = await isConnected();
            const now = Date.now();
            if (!present) {
                if (leftAt === null) {
                    leftAt = now;
                    log("sys", "device left the bus after the final transfer.");
                } else if (now - leftAt >= grace) {
                    return "bootloader";
                }
            } else if (leftAt !== null) {
                log("sys", "device returned as the previous firmware after the final transfer.");
                return "rebooted";
            }
            if (now >= deadline) return leftAt !== null ? "bootloader" : "stayed";
            await delay(Math.min(250, deadline - now));
        }
    }

    log("sys", `USB test · ${initialPort.vendorId.toString(16)}:${initialPort.productId.toString(16).padStart(4, "0")}`);
    let matched: string[] = [];
    let flashed: string[] = [];
    try {
        await openDevice(device);
        const staged = await stageBlocks();
        matched = staged.matched;
        flashed = staged.flashed;
        for (let attempt = 0; ; attempt++) {
            const { echoReset } = await exchange();
            if (echoReset) {
                log("sys", "device left the bus after the DETECT echo.");
                if (attempt >= RETRIES) {
                    throw new Error("Device left the bus after the DETECT echo; the final message was not sent.");
                }
                log("sys", `re-firing after echo reset (${RETRIES - attempt} attempt(s) left).`);
                await reconnectAfterReboot("after echo reset");
                continue;
            }
            log("sys", `m2 sent. Watching up to ${waitSeconds} seconds for the device to leave.`);
            const outcome = await watchAfterLaunch();
            if (outcome === "bootloader") {
                return { outcome, disconnected: true, matched, flashed };
            }
            if (outcome === "rebooted" || outcome === "stayed") {
                if (attempt >= RETRIES) {
                    return { outcome, disconnected: false, matched, flashed };
                }
                log("sys", `${outcome === "rebooted" ? "device returned as previous firmware" : "device stayed connected"}; retrying (${RETRIES - attempt} attempt(s) left).`);
                if (outcome === "stayed") await reconnectAfterReset("before retry");
                else await reconnectAfterReboot("after reboot");
            }
        }
    } finally {
        await closeDevice(device);
    }
}
