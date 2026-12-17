"use strict";

class DeviceError extends Error {}
class TransferTimeout extends Error {}
class UploadMismatch extends DeviceError {}
class ProtocolError extends Error {}

const maxAttempts = 3;
const vendorId = 0xcafe;
const productId = 0x4111;
const bootloaderProductId = 0x4101;
const appAddress = "0x143e0000";
const flashBase = 0x14000000;
const flashSize = 0x400000;
const blockSize = 0x10000;
const bulkSize = 16384;

const firmwareImage = {
    encoder: "firmware", magic: "CODE",
    metadata: "7e0e685d030a01194b5f34335333305f535441525445525f" +
        "4b49542d434d2d414c542d4d495845447905ffffffffffffffffffffffffffff",
};

const bootloaderImage = {
    encoder: "bootloader", magic: "BOOT",
    metadata: "fe061f5f030a011933324b5f34335333305f426f6f746c6f" +
        "616465725f332e302e322e312d696d007905ffffffffffffffffffffffffffff",
};

const imageTargets = {
    firmware: { ...firmwareImage, name: "Firmware 1", addr: "14030000" },
    "firmware-2": { ...firmwareImage, name: "Firmware 2", addr: "14050000" },
    "firmware-3": { ...firmwareImage, name: "Firmware 3", addr: "14070000" },
    bootloader: { ...bootloaderImage, name: "Backed-up bootloader", addr: "143f0000" },
    "main-bootloader": { ...bootloaderImage, name: "Main bootloader", addr: flashBase.toString(16) },
    "1": { name: "Settings variant 1", addr: "141c0000", size: 128 },
    "2": { name: "Settings variant 2", addr: "141c0000", size: 64 },
};

const trailerSpan = 0x4000;
const trailerSize = 64;
const trailerOffset = length => Math.ceil(length / trailerSpan) * trailerSpan - trailerSize;

function imageBlock(target, data) {
    const { magic, metadata, size, name } = imageTargets[target];
    if (size) {
        if (data.length !== blockSize || data.subarray(size).some(byte => byte !== 0xff) ||
            data.subarray(size - 64, size).every(byte => byte === 0xff)) {
            throw new DeviceError(`${name} requires a 64 KiB block with ${size} encoded bytes and 0xff padding.`);
        }
        return data;
    }
    if (data.subarray(0, 16).every(byte => byte === 0xff)) {
        throw new DeviceError("The encoded image header is blank.");
    }
    const tag = new TextEncoder().encode(magic);
    const validLength = length => length >= 528 && length <= 65040 && (length - 16) % 512 === 0;
    if (data.length === blockSize) {
        const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
        for (let offset = trailerSpan - trailerSize; offset < blockSize; offset += trailerSpan) {
            const length = view.getUint32(offset + 4, true);
            if (validLength(length) && trailerOffset(length) === offset &&
                tag.every((byte, index) => byte === data[offset + index])) return data;
        }
        throw new DeviceError(`Expected a ${magic} trailer for this image. Check the destination and file.`);
    }
    if (!validLength(data.length)) throw new DeviceError("Expected an encoded image or a full 64 KiB block.");
    const block = new Uint8Array(blockSize).fill(0xff);
    const offset = trailerOffset(data.length);
    block.set(data);
    block.set(tag, offset);
    new DataView(block.buffer).setUint32(offset + 4, data.length, true);
    block.set(metadata.match(/../g).map(pair => parseInt(pair, 16)), offset + 8);
    return block;
}

async function firmwareDigest(data) {
    const digest = await crypto.subtle.digest("SHA-256", data);
    return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
}

function editFirmware(data, edits, unpatch) {
    const output = new Uint8Array(data);
    const bytes = hex => {
        if (!/^(?:[0-9a-f]{2})+$/i.test(hex)) throw new DeviceError("Invalid patch bytes.");
        return Uint8Array.from(hex.match(/../g), pair => parseInt(pair, 16));
    };
    for (const edit of edits) {
        const offset = Number(edit.offset);
        const from = bytes(unpatch ? edit.after : edit.before);
        const to = bytes(unpatch ? edit.before : edit.after);
        if (!Number.isSafeInteger(offset) || offset < 0 || offset + from.length > output.length ||
            from.length !== to.length || from.some((byte, index) => byte !== output[offset + index])) {
            throw new DeviceError(`Firmware edit mismatch at ${edit.offset}. No write attempted.`);
        }
        output.set(to, offset);
    }
    return output;
}

function flashAddress(value) {
    if (!/^(?:0x)?[0-9a-f]{1,8}$/i.test(value)) throw new DeviceError("Enter a hex flash offset or address.");
    const parsed = parseInt(value, 16);
    const offset = parsed >= flashBase ? parsed - flashBase : parsed;
    if (offset >= flashSize || offset % blockSize) {
        throw new DeviceError("Use a 64 KiB-aligned offset from 0x000000 to 0x3f0000 or its flash address.");
    }
    return (flashBase + offset).toString(16);
}

function crc32(data) {
    let crc = 0xffffffff;
    for (const byte of data) {
        crc ^= byte;
        for (let bit = 0; bit < 8; ++bit) crc = (crc >>> 1) ^ ((crc & 1) ? 0xedb88320 : 0);
    }
    return (~crc >>> 0).toString(16).padStart(8, "0");
}

class WebUSBTransport {
    static async request(products = [productId, bootloaderProductId]) {
        const filters = products.map(productId => ({ vendorId, productId }));
        return new WebUSBTransport(await navigator.usb.requestDevice({ filters }));
    }

    get productId() {
        return this.port.productId;
    }

    constructor(port, onOpen = () => {}) {
        this.port = port;
        this.onOpen = onOpen;
        this.generation = 0;
    }

    async open() {
        if (!this.port.opened) await this.port.open();
        if (!this.port.configuration) await this.port.selectConfiguration(1);
        this.onOpen();
        const { interfaces } = this.port.configuration;
        const iface = interfaces[0];
        const endpoints = iface?.alternate.endpoints ?? [];
        const hasEndpoint = direction => endpoints.some(endpoint =>
            endpoint.type === "bulk" && endpoint.direction === direction && endpoint.endpointNumber === 1);
        if (interfaces.length !== 1 || iface.interfaceNumber !== 0 || iface.alternate.interfaceClass !== 0xff ||
            endpoints.length !== 2 || !hasEndpoint("in") || !hasEndpoint("out")) {
            throw new Error("Expected vendor interface 0 with bulk endpoints 01 and 81.");
        }
        await this.port.claimInterface(0);
        const token = crypto.getRandomValues(new Uint8Array(8));
        const result = await this.port.controlTransferOut({
            requestType: "vendor", recipient: "interface", request: 2, value: 0, index: 0,
        }, token);
        if (result.status !== "ok" || result.bytesWritten !== token.length) {
            throw new Error("Could not start USB session.");
        }
        for (let attempt = 0; attempt < 3; ++attempt) {
            const packet = await this.read();
            const tail = packet.subarray(-token.length);
            if (token.every((byte, index) => tail[index] === byte)) return;
        }
        throw new Error("USB session synchronization failed.");
    }

    async read() {
        const { data, status } = await this.port.transferIn(1, bulkSize);
        if (status !== "ok") throw new Error(`USB read failed: ${status}.`);
        return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    }

    async write(bytes) {
        const generation = this.generation;
        for (let offset = 0; offset < bytes.length; offset += bulkSize) {
            if (generation !== this.generation) throw new Error("USB upload cancelled.");
            const chunk = bytes.subarray(offset, offset + bulkSize);
            const result = await this.port.transferOut(1, chunk);
            if (result.status !== "ok" || result.bytesWritten !== chunk.length) {
                throw new Error(`USB write failed: ${result.bytesWritten} of ${chunk.length} bytes (${result.status}).`);
            }
        }
    }

    async close() {
        ++this.generation;
        if (this.port.opened) await this.port.close();
    }
}

class UsbSession {
    constructor(transport, log, traffic) {
        this.transport = transport;
        this.log = log;
        this.traffic = traffic;
        this.buffer = new Uint8Array();
        this.encoder = new TextEncoder();
        this.decoder = new TextDecoder();
    }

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

    async retryRead(command, operation) {
        for (let attempt = 1; ; ++attempt) {
            try {
                return await operation();
            } catch (error) {
                if (attempt >= maxAttempts || this.detached || error instanceof ProtocolError ||
                    (error instanceof DeviceError && !(error instanceof UploadMismatch))) throw error;
                this.log("sys", `${command}: ${error.message} Retrying (${attempt + 1}/${maxAttempts}).`);
                await this.resync();
            }
        }
    }

    async waitFor(operation, timeoutMs = 30000) {
        let timer;
        const timeout = new Promise((resolve, reject) => {
            timer = setTimeout(() => reject(new TransferTimeout("USB transfer timed out.")), timeoutMs);
        });
        try {
            return await Promise.race([operation, timeout]);
        } finally {
            clearTimeout(timer);
        }
    }

    async write(bytes) {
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
        const bytes = [];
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

    async command(command) {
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

    async receiveData(header, command, expectedSize) {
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

    async readBytes(size, command) {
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

    async readFlashBlock(addr) {
        return this.download(`read ${addr}`);
    }

    async download(command, expectedSize) {
        const addr = command.startsWith("read ") ? command.slice(5) : null;
        if (!addr && !command.startsWith("dump-")) throw new DeviceError("Expected a read command.");
        return this.retryRead(command, async () =>
            this.receiveData(await this.command(command), command, addr ? blockSize : expectedSize));
    }

    async readBlock(value) {
        const addr = flashAddress(value);
        return [[`flash-0x${addr}`, await this.readFlashBlock(addr)]];
    }

    async blockCrc(value) {
        const command = `crc ${flashAddress(value)}`;
        return this.retryRead(command, async () => {
            const match = /^crc ([0-9a-f]{8})$/.exec(await this.command(command));
            if (!match) throw new Error("Unexpected flash CRC reply.");
            return match[1];
        });
    }

    async readFlash(progress = () => {}) {
        const image = new Uint8Array(flashSize);
        for (let offset = 0; offset < flashSize; offset += blockSize) {
            const addr = (flashBase + offset).toString(16);
            progress(`Reading block ${offset / blockSize + 1} of ${flashSize / blockSize} · 0x${addr}`);
            image.set(await this.readFlashBlock(addr), offset);
        }
        return image;
    }
}

class Bootloader extends UsbSession {
    versionReply(reply) {
        if (!reply.startsWith("bootloader-app ")) throw new ProtocolError("Expected a bootloader version reply.");
        return reply;
    }

    async startApp() {
        const reply = await this.command(`boot ${appAddress}`);
        if (reply.toLowerCase() !== `ok: starting ${appAddress}`) {
            throw new Error("Unexpected reply. App startup was not confirmed.");
        }
    }
}

class App11 extends UsbSession {
    versionReply(reply) {
        if (!reply.startsWith("app-11 ")) throw new ProtocolError("Expected an app version reply.");
        return reply.replace(/^app-11 /, "app ");
    }

    async upload(command, input, expectedSize) {
        if (!command.startsWith("encode-")) throw new DeviceError("Expected an encode command.");
        const request = `${command} ${crc32(input)}`;
        return this.retryRead(command, async () => {
            const header = await this.command(request);
            if (header !== `ready ${input.length}`) throw new ProtocolError("Unexpected upload size.");
            await this.write(input);
            this.log("tx", `${input.length} bytes sent`);
            return this.receiveData(await this.line(), command, expectedSize);
        });
    }

    async flashMap() {
        const layout = await this.command("flash-map");
        const match = /^active ([0-9a-f]{8}) boot ([0-9a-f]{8} [0-9a-f]{8} [0-9a-f]{8})$/.exec(layout);
        if (!match) throw new Error("Unexpected flash map.");
        const active = match[1];
        const boot = match[2].split(" ");
        const addresses = [active, ...boot];
        if (new Set(addresses).size !== addresses.length || addresses.some(addr => flashAddress(addr) !== addr)) {
            throw new DeviceError("Invalid flash map.");
        }
        return { active, boot };
    }

    async writeBlock(value, file, confirm) {
        const addr = flashAddress(value);
        if (file.size !== blockSize) throw new DeviceError("Choose a file of exactly 65,536 bytes.");
        const layout = await this.flashMap();
        if (addr === layout.active) throw new DeviceError("The running app block is read-only.");
        const data = new Uint8Array(await file.arrayBuffer());
        if (data.length !== blockSize) throw new DeviceError("Incomplete flash block.");
        const crc = crc32(data);
        if (await this.blockCrc(addr) === crc) {
            this.log("sys", `0x${addr} already matches CRC ${crc}. No write needed.`);
            return;
        }
        if (!await confirm({ addr, boot: layout.boot.includes(addr), crc })) return;
        await this.#programBlock(layout, addr, data, crc);
    }

    async #programBlock(layout, addr, data, crc) {
        if (addr === layout.active) throw new DeviceError("The running app block is read-only.");
        if (this.detached) throw new Error("Device disconnected before write.");
        const boot = layout.boot.includes(addr);
        if (boot && !(await this.command("unlock")).startsWith("ok: unlocked:")) {
            throw new Error("Boot block unlock failed.");
        }
        let resyncNeeded = false;
        for (let attempt = 1; ; ++attempt) {
            if (await this.command(`program ${addr} ${crc}`) !== "ready") {
                throw new Error("Expected ready before flash upload.");
            }
            try {
                await this.write(data);
                this.log("tx", `${data.length} bytes sent`);
                const reply = await this.line();
                if (reply !== `ok: wrote ${blockSize} bytes at 0x${addr}, crc ${crc}`) {
                    throw new Error("Unexpected write acknowledgement.");
                }
            } catch (error) {
                if (error instanceof UploadMismatch) {
                    if (boot || attempt >= maxAttempts) {
                        throw new DeviceError(`0x${addr}: upload CRC mismatch before erase. Confirm again to retry.`);
                    }
                    this.log("sys", `0x${addr}: upload CRC mismatch before erase. Retrying (${attempt + 1}/${maxAttempts}).`);
                    continue;
                }
                if (error instanceof DeviceError) throw error;
                this.log("sys", `0x${addr}: ${error.message} Checking flash without repeating the write.`);
                resyncNeeded = true;
            }
            break;
        }
        let actual;
        try {
            if (resyncNeeded) await this.resync();
            actual = await this.blockCrc(addr);
        } catch (error) {
            throw new Error(`Write to 0x${addr} unconfirmed. Verify CRC ${crc} before retrying. ${error.message}`);
        }
        if (actual !== crc) {
            throw new Error(`Flash write verification failed at 0x${addr}: expected ${crc}, got ${actual}. Check the block and confirm before retrying.`);
        }
        this.log("sys", `Verified 0x${addr} · CRC ${crc}.`);
    }

    async writeFlash(file, confirm, saveBackup, progress = () => {}) {
        if (file.size !== flashSize) throw new DeviceError("Choose a raw flash image of exactly 4 MiB (4,194,304 bytes).");
        const image = new Uint8Array(await file.arrayBuffer());
        if (image.length !== flashSize) throw new DeviceError("Incomplete flash image.");
        const layout = await this.flashMap();
        if (layout.boot[0] !== flashBase.toString(16)) throw new DeviceError("Unexpected boot chain layout.");
        const backup = await this.readFlash(progress);
        const changes = new Map();
        for (let offset = 0; offset < flashSize; offset += blockSize) {
            const addr = (flashBase + offset).toString(16);
            if (addr === layout.active) continue;
            const data = image.subarray(offset, offset + blockSize);
            if (data.some((byte, index) => byte !== backup[offset + index])) changes.set(addr, data);
        }
        const skipped = `Skipped running app at 0x${layout.active}.`;
        if (!changes.size) return `All other blocks already match. ${skipped}`;
        const boot = layout.boot.filter(addr => changes.has(addr)).reverse();
        const order = [...changes.keys()].filter(addr => !layout.boot.includes(addr)).concat(boot);
        if (!await confirm({ active: layout.active, count: order.length, boot })) {
            return "Cancelled. No blocks written.";
        }
        await saveBackup(["backup-flash", backup]);
        for (const [index, addr] of order.entries()) {
            const data = changes.get(addr);
            progress(`Writing block ${index + 1} of ${order.length} · 0x${addr}`);
            try {
                await this.#programBlock(layout, addr, data, crc32(data));
            } catch (error) {
                const message = `Stopped at 0x${addr} after ${index} of ${order.length} blocks verified. ${error.message}`;
                throw error instanceof DeviceError ? new DeviceError(message) : new Error(message);
            }
        }
        return `Written and verified: ${order.length} of ${flashSize / blockSize} blocks. ${skipped}`;
    }

    async writeImage(target, file, format, confirm, saveBackup) {
        if (!Object.hasOwn(imageTargets, target)) throw new DeviceError("Select a write destination.");
        const destination = imageTargets[target];
        let data;
        if (format === "plaintext") {
            data = await this.encodeData(destination.encoder ?? target, file);
        } else if (format === "encoded") {
            if (!file.size || file.size > blockSize) throw new DeviceError("Select a file of 1 to 65,536 bytes.");
            data = new Uint8Array(await file.arrayBuffer());
        } else {
            throw new DeviceError("Select an input format.");
        }
        const block = imageBlock(target, data);
        const trailer = data.length < blockSize ? destination.magic : null;
        await this.writeBlock(destination.addr, new Blob([block]), async ({ addr, boot, crc }) => {
            if (boot !== (target === "main-bootloader")) {
                throw new DeviceError("Unexpected boot chain layout. Write cancelled.");
            }
            if (!await confirm({ addr, boot, crc, name: destination.name, trailer })) return false;
            const backup = await this.readFlashBlock(addr);
            await saveBackup([`backup-0x${addr}`, backup]);
            return true;
        });
    }

    async backupBootloader(confirm, saveBackup) {
        const source = imageTargets["main-bootloader"].addr;
        const { addr } = imageTargets.bootloader;
        const layout = await this.flashMap();
        if (layout.boot[0] !== source || layout.boot.includes(addr) || layout.active === addr) {
            throw new DeviceError("Unexpected boot chain layout. Backup cancelled.");
        }
        const data = await this.readFlashBlock(source);
        const header = data.subarray(0, 16);
        if (header.every(byte => byte === 0xff) || header.every(byte => byte === 0)) {
            throw new DeviceError("The main bootloader header is blank. Backup cancelled.");
        }
        const previous = await this.readFlashBlock(addr);
        if (data.every((byte, index) => byte === previous[index])) {
            this.log("sys", "The backed-up bootloader already matches the main bootloader. No write needed.");
            return;
        }
        const crc = crc32(data);
        if (!await confirm({ source, addr, crc })) return;
        await saveBackup([`backup-0x${addr}`, previous]);
        await this.#programBlock(layout, addr, data, crc);
    }

    async dump(target) {
        if (target === "flash") return [["flash", await this.readFlash()]];
        if (target === "firmware" || target === "bootloader" || target === "main-bootloader") {
            const name = target === "bootloader" ? "backed-up-bootloader" : target;
            return [[name, await this.download(`dump-${target}`)]];
        }
        const size = this.settingsSize(target);
        const data = await this.download(`dump-settings ${target}`, size * 2);
        return [
            [`settings-${target}-decoded`, data.slice(0, size)],
            [`settings-${target}-processed`, data.slice(size)],
        ];
    }

    async identifyFirmware(patches) {
        const { addr, magic } = imageTargets.firmware;
        const block = await this.readFlashBlock(addr);
        const data = await this.download("dump-firmware");
        const digest = await firmwareDigest(data);
        const match = Object.entries(patches).find(([, patch]) => patch.length === data.length &&
            (patch.stockSha256 === digest || patch.patchedSha256 === digest));
        if (!match) return { digest, length: data.length };

        const [id, patch] = match;
        const encoded = await this.encodeData("firmware", new Blob([data]));
        const offset = trailerOffset(encoded.length);
        const view = new DataView(block.buffer, block.byteOffset, block.byteLength);
        if (this.decoder.decode(block.subarray(offset, offset + 4)) !== magic ||
            view.getUint32(offset + 4, true) !== encoded.length ||
            encoded.some((byte, index) => byte !== block[index])) {
            throw new DeviceError(`Decoded firmware does not match the image at 0x${addr}. Patching disabled.`);
        }
        return { id, patched: digest === patch.patchedSha256, digest, length: data.length, data, block };
    }

    async changeFirmwarePatch(patches, id, unpatch, confirm, saveBackup) {
        const current = await this.identifyFirmware(patches);
        if (!current.id || current.id !== id || current.patched !== unpatch) {
            throw new DeviceError("Firmware changed or does not match. Identify again.");
        }
        const patch = patches[id];
        const output = editFirmware(current.data, patch.edits, unpatch);
        const expected = unpatch ? patch.stockSha256 : patch.patchedSha256;
        if (await firmwareDigest(output) !== expected) {
            throw new DeviceError("Patch result failed SHA-256 verification. No write attempted.");
        }
        const encoded = await this.encodeData("firmware", new Blob([output]));
        const block = current.block.slice();
        block.set(encoded);
        const { addr } = imageTargets.firmware;
        let approved = false;
        await this.writeImage("firmware", new Blob([block]), "encoded", async details => {
            approved = await confirm(details);
            return approved;
        }, async backup => {
            if (backup[1].some((byte, index) => byte !== current.block[index])) {
                throw new DeviceError("Firmware changed before backup. Identify again.");
            }
            await saveBackup(backup);
            if (await this.blockCrc(addr) !== crc32(current.block)) {
                throw new DeviceError("Firmware changed during confirmation. Identify again.");
            }
        });
        if (!approved) return null;
        const result = await this.identifyFirmware(patches);
        if (result.digest !== expected || result.block?.some((byte, index) => byte !== block[index])) {
            throw new DeviceError(`Firmware verification failed at 0x${addr}. Check the block before retrying.`);
        }
        return result;
    }

    async identifySettings() {
        return this.settingsVariant(await this.readFlashBlock(imageTargets["1"].addr));
    }

    settingsVariant(data) {
        const { size } = imageTargets["1"];
        const pageSize = imageTargets["2"].size;
        const first = data.subarray(0, pageSize);
        const second = data.subarray(pageSize, size);
        const erased = page => page.every(byte => byte === 0xff);
        if (erased(data)) throw new DeviceError("The settings block is empty. Variant unchanged.");
        if (erased(first) || !erased(data.subarray(size)) ||
            first.every(byte => byte === 0) || second.every(byte => byte === 0)) {
            throw new DeviceError("Unrecognized settings layout. Variant unchanged.");
        }
        return erased(second) ? "2" : "1";
    }

    async readSnapshot(progress = () => {}) {
        const flash = await this.readFlash(progress);
        const files = [["flash.bin", flash]];
        const errors = [];
        let variant;
        for (const target of ["firmware", "main-bootloader", "settings"]) {
            const label = imageTargets[target]?.name ?? "Settings";
            progress(`Decoding ${label.toLowerCase()}…`);
            try {
                if (target === "settings") {
                    const offset = parseInt(imageTargets["1"].addr, 16) - flashBase;
                    variant = this.settingsVariant(flash.subarray(offset, offset + blockSize));
                }
                const decoded = await this.dump(target === "settings" ? variant : target);
                for (const [name, data] of decoded) files.push([`${name}.bin`, data]);
            } catch (error) {
                if (!(error instanceof DeviceError)) throw error;
                errors.push(`${label}: ${error.message}`);
            }
        }
        if (errors.length) files.push(["errors.txt", this.encoder.encode(errors.join("\n") + "\n")]);
        return { files, errors, variant };
    }

    settingsSize(variant) {
        if (variant === "1" || variant === "2") return imageTargets[variant].size;
        throw new DeviceError("Select a settings variant.");
    }

    async encode(target, file) {
        const data = await this.encodeData(target, file);
        const name = target === "1" || target === "2" ? `settings-${target}` : target;
        return [[`${name}-encoded`, data]];
    }

    async encodeData(target, file) {
        const settings = target === "1" || target === "2";
        if (settings && file.size !== this.settingsSize(target)) {
            throw new DeviceError(`Variant ${target} requires exactly ${this.settingsSize(target)} bytes.`);
        }
        if (!settings && !["firmware", "bootloader", "update"].includes(target)) {
            throw new DeviceError("Select an image type.");
        }
        if (file.size < 1 || file.size > 65024) {
            throw new DeviceError("Choose an image of 1 to 65,024 bytes.");
        }
        const input = new Uint8Array(await file.arrayBuffer());
        const args = settings ? `settings ${target}` : `${target} ${input.length}`;
        const expected = settings ? input.length : 16 + Math.ceil(input.length / 512) * 512;
        const encoded = await this.upload(`encode-${args}`, input, expected);
        if (!settings) return encoded;
        const block = new Uint8Array(blockSize).fill(0xff);
        block.set(encoded);
        return block;
    }
}

if (typeof module !== "undefined") {
    module.exports = { App11, Bootloader, DeviceError, WebUSBTransport, vendorId, productId, bootloaderProductId, flashAddress };
}
