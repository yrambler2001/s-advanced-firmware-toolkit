import { blockSize, flashBase, flashSize, maxAttempts } from "./constants.ts";
import { crc32 } from "./crc32.ts";
import { DeviceError, errorMessage, ProtocolError, TransferTimeout, UploadMismatch } from "./errors.ts";
import type { BinaryFile, Bytes, Progress } from "./files.ts";
import { flashAddress } from "./flash.ts";
import type { WebUSBTransport } from "./transport.ts";

export type Log = (kind: "tx" | "rx" | "sys", message: string) => void;
export type Traffic = (direction: "tx" | "rx", length: number) => void;

export async function waitForTransfer<Result>(operation: Promise<Result>, timeoutMs = 30000) {
    let timer: ReturnType<typeof setTimeout> | undefined;
    const timeout = new Promise<never>((_, reject) => {
        timer = setTimeout(() => reject(new TransferTimeout("USB transfer timed out.")), timeoutMs);
    });
    try {
        return await Promise.race([operation, timeout]);
    } finally {
        clearTimeout(timer);
    }
}

export abstract class UsbSession {
    readonly transport: WebUSBTransport;
    log: Log;
    readonly traffic: Traffic;
    unplugged = false;
    private buffer: Uint8Array = new Uint8Array();
    protected readonly encoder = new TextEncoder();
    protected readonly decoder = new TextDecoder();

    constructor(transport: WebUSBTransport, log: Log = () => {}, traffic: Traffic = () => {}) {
        this.transport = transport;
        this.log = log;
        this.traffic = traffic;
    }

    protected abstract versionReply(reply: string): string;

    get detached() {
        return this.unplugged || this.transport.port.connected === false;
    }

    async open() {
        await this.waitFor(this.transport.open());
        return this.command("version");
    }

    close() {
        return this.transport.close();
    }

    async resync() {
        this.buffer = new Uint8Array();
        await this.waitFor(this.close());
        if (this.detached) throw new Error("USB device disconnected.");
        await this.waitFor(this.transport.open());
    }

    async retryRead<Result>(command: string, operation: () => Promise<Result>) {
        for (let attempt = 1; ; ++attempt) {
            try {
                return await operation();
            } catch (error) {
                if (attempt >= maxAttempts || this.detached || error instanceof ProtocolError ||
                    (error instanceof DeviceError && !(error instanceof UploadMismatch))) throw error;
                this.log("sys", `${command}: ${errorMessage(error)} Retrying (${attempt + 1}/${maxAttempts}).`);
                await this.resync();
            }
        }
    }

    waitFor = waitForTransfer;

    async write(bytes: Bytes) {
        await this.waitFor(this.transport.write(bytes));
        this.traffic("tx", bytes.length);
    }

    async fill() {
        if (this.buffer.length) return;
        const deadline = Date.now() + 30000;
        do {
            const remaining = deadline - Date.now();
            if (remaining <= 0) throw new TransferTimeout("USB transfer timed out.");
            this.buffer = await this.waitFor(this.transport.read(), remaining);
        } while (!this.buffer.length);
        this.traffic("rx", this.buffer.length);
    }

    async line(command = "") {
        const bytes: number[] = [];
        for (;;) {
            await this.fill();
            const end = this.buffer.indexOf(10);
            const count = end < 0 ? this.buffer.length : end;
            if (bytes.length + count > 1024) throw new Error("USB header too long.");
            bytes.push(...this.buffer.subarray(0, count));
            this.buffer = this.buffer.subarray(count + (end >= 0 ? 1 : 0));
            if (end >= 0) break;
        }
        if (bytes.pop() !== 13) throw new Error("Expected a CRLF line ending.");
        let reply = this.decoder.decode(new Uint8Array(bytes));
        if (!command.startsWith("echo ") && reply.startsWith("error:")) {
            if (reply === "error: upload CRC mismatch") throw new UploadMismatch(reply);
            throw new DeviceError(reply.replace(/\bapp-11\b/g, "app"));
        }
        if (command === "version") reply = this.versionReply(reply);
        this.log("rx", reply);
        return reply;
    }

    async command(command: string) {
        const bytes = this.encoder.encode(command + "\n");
        if (bytes.length > 128 || /[\r\n\0]/.test(command)) {
            throw new DeviceError("Use a single line of at most 127 UTF-8 bytes.");
        }
        const send = async () => {
            this.log("tx", command);
            await this.write(bytes);
            const first = await this.line(command);
            if (command === "jtag-status" || command === "status") {
                for (let index = 1; index < 4; index++) await this.line();
            }
            return first;
        };
        const readOnly = ["version", "ping", "uptime", "help", "flash-map", "flashinfo", "jtag-status", "status"];
        return readOnly.includes(command) ? this.retryRead(command, send) : send();
    }

    async receiveData(header: string, command: string, expectedSize?: number) {
        if (/^data \d+$/.test(header)) {
            throw new ProtocolError("Missing transfer CRC32. Update the device app to 0.5 or newer.");
        }
        const match = /^data (\d+) ([0-9a-f]{8})$/.exec(header);
        const size = match && Number(match[1]);
        if (!size || (expectedSize ? size !== expectedSize : size > 0x20000 || size % 512)) {
            throw new Error("Unexpected download size or CRC32 header.");
        }
        const data = await this.readBytes(size, command);
        if (crc32(data) !== match[2]) {
            const where = command.startsWith("read ") ? `at 0x${command.slice(5)}` : `for ${command}`;
            throw new Error(`CRC mismatch ${where}.`);
        }
        return data;
    }

    async readBytes(size: number, command: string) {
        const result = new Uint8Array(size);
        let received = 0;
        while (received < size) {
            try {
                await this.fill();
            } catch (error) {
                if (error instanceof TransferTimeout) {
                    throw new TransferTimeout(`${command} timed out after ${received} of ${size} bytes.`);
                }
                throw error;
            }
            const count = Math.min(this.buffer.length, size - received);
            result.set(this.buffer.subarray(0, count), received);
            this.buffer = this.buffer.subarray(count);
            received += count;
        }
        return result;
    }

    async readFlashBlock(addr: string) {
        return this.download(`read ${addr}`);
    }

    async download(command: string, expectedSize?: number) {
        const addr = command.startsWith("read ") ? command.slice(5) : null;
        if (!addr && !command.startsWith("dump-")) throw new DeviceError("Expected a read command.");
        return this.retryRead(command, async () =>
            this.receiveData(await this.command(command), command, addr ? blockSize : expectedSize));
    }

    async readBlock(value: string): Promise<BinaryFile[]> {
        const addr = flashAddress(value);
        return [[`flash-0x${addr}`, await this.readFlashBlock(addr)]];
    }

    async blockCrc(value: string) {
        const command = `crc ${flashAddress(value)}`;
        return this.retryRead(command, async () => {
            const match = /^crc ([0-9a-f]{8})$/.exec(await this.command(command));
            if (!match) throw new Error("Unexpected flash CRC reply.");
            return match[1];
        });
    }

    async readFlash(progress: Progress = () => {}) {
        const image = new Uint8Array(flashSize);
        for (let offset = 0; offset < flashSize; offset += blockSize) {
            const addr = (flashBase + offset).toString(16);
            progress(`Reading block ${offset / blockSize + 1} of ${flashSize / blockSize} · 0x${addr}`);
            image.set(await this.readFlashBlock(addr), offset);
        }
        return image;
    }
}
