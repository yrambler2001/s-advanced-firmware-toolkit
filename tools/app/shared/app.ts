import { blockSize, flashBase, flashSize, maxAttempts } from "./constants.ts";
import { crc32 } from "./crc32.ts";
import { DeviceError, errorMessage, ProtocolError, UploadMismatch } from "./errors.ts";
import type { BinaryFile, Bytes, Confirm, Progress, SaveBackup } from "./files.ts";
import { flashAddress, type BlockWrite, type BootloaderBackup, type FlashLayout, type FlashWrite } from "./flash.ts";
import { imageBlock, imageTargets, trailerOffset, type ImageFormat, type ImageWrite, type SettingsVariant } from "./images.ts";
import { editFirmware, firmwareDigest, type FirmwareIdentification, type PatchMap } from "./patches.ts";
import { UsbSession } from "./session.ts";

export class App11 extends UsbSession {
    versionReply(reply: string) {
        if (!reply.startsWith("app-11 ")) throw new ProtocolError("Expected an app version reply.");
        return reply.replace(/^app-11 /, "app ");
    }

    async upload(command: string, input: Bytes, expectedSize: number) {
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

    async writeBlock(value: string, file: Blob, confirm: Confirm<BlockWrite>, saveBackup?: SaveBackup) {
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
        if (saveBackup) await saveBackup([`backup-0x${addr}`, await this.readFlashBlock(addr)]);
        await this.#programBlock(layout, addr, data, crc);
    }

    async #programBlock(layout: FlashLayout, addr: string, data: Bytes, crc: string) {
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
                this.log("sys", `0x${addr}: ${errorMessage(error)} Checking flash without repeating the write.`);
                resyncNeeded = true;
            }
            break;
        }
        let actual;
        try {
            if (resyncNeeded) await this.resync();
            actual = await this.blockCrc(addr);
        } catch (error) {
            throw new Error(`Write to 0x${addr} unconfirmed. Verify CRC ${crc} before retrying. ${errorMessage(error)}`);
        }
        if (actual !== crc) {
            throw new Error(`Flash write verification failed at 0x${addr}: expected ${crc}, got ${actual}. Check the block and confirm before retrying.`);
        }
        this.log("sys", `Verified 0x${addr} · CRC ${crc}.`);
    }

    async writeFlash(file: Blob, confirm: Confirm<FlashWrite>, saveBackup: SaveBackup, progress: Progress = () => {}) {
        if (file.size !== flashSize) throw new DeviceError("Choose a raw flash image of exactly 4 MiB (4,194,304 bytes).");
        const image = new Uint8Array(await file.arrayBuffer());
        if (image.length !== flashSize) throw new DeviceError("Incomplete flash image.");
        const layout = await this.flashMap();
        if (layout.boot[0] !== flashBase.toString(16)) throw new DeviceError("Unexpected boot chain layout.");
        const backup = await this.readFlash(progress);
        const changes = new Map<string, Bytes>();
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
            const data = changes.get(addr)!;
            progress(`Writing block ${index + 1} of ${order.length} · 0x${addr}`);
            try {
                await this.#programBlock(layout, addr, data, crc32(data));
            } catch (error) {
                const message = `Stopped at 0x${addr} after ${index} of ${order.length} blocks verified. ${errorMessage(error)}`;
                throw error instanceof DeviceError ? new DeviceError(message) : new Error(message);
            }
        }
        return `Written and verified: ${order.length} of ${flashSize / blockSize} blocks. ${skipped}`;
    }

    async writeImage(target: string, file: Blob, format: ImageFormat, confirm: Confirm<ImageWrite>, saveBackup: SaveBackup) {
        if (!Object.hasOwn(imageTargets, target)) throw new DeviceError("Select a write destination.");
        if (typeof saveBackup !== "function") throw new DeviceError("An image write requires a backup.");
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
        const trailer = data.length < blockSize ? destination.magic ?? null : null;
        await this.writeBlock(destination.addr, new Blob([block]), async ({ addr, boot, crc }) => {
            if (boot !== (target === "main-bootloader")) {
                throw new DeviceError("Unexpected boot chain layout. Write cancelled.");
            }
            return confirm({ addr, boot, crc, name: destination.name, trailer });
        }, saveBackup);
    }

    async backupBootloader(confirm: Confirm<BootloaderBackup>, saveBackup: SaveBackup) {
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

    async dump(target: string): Promise<BinaryFile[]> {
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

    async identifyFirmware(patches: PatchMap): Promise<FirmwareIdentification> {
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

    async changeFirmwarePatch(patches: PatchMap, id: string, unpatch: boolean, confirm: Confirm<ImageWrite>, saveBackup: SaveBackup) {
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

    settingsVariant(data: Uint8Array): SettingsVariant {
        const { size } = imageTargets["1"];
        const pageSize = imageTargets["2"].size;
        const first = data.subarray(0, pageSize);
        const second = data.subarray(pageSize, size);
        const erased = (page: Uint8Array) => page.every(byte => byte === 0xff);
        if (erased(data)) throw new DeviceError("The settings block is empty. Variant unchanged.");
        if (erased(first) || !erased(data.subarray(size)) ||
            first.every(byte => byte === 0) || second.every(byte => byte === 0)) {
            throw new DeviceError("Unrecognized settings layout. Variant unchanged.");
        }
        return erased(second) ? "2" : "1";
    }

    async readSnapshot(progress: Progress = () => {}) {
        const flash = await this.readFlash(progress);
        const files: BinaryFile[] = [["flash.bin", flash]];
        const errors: string[] = [];
        let variant: SettingsVariant | undefined;
        for (const target of ["firmware", "main-bootloader", "settings"]) {
            const label = imageTargets[target]?.name ?? "Settings";
            progress(`Decoding ${label.toLowerCase()}…`);
            try {
                let source = target;
                if (target === "settings") {
                    const offset = parseInt(imageTargets["1"].addr, 16) - flashBase;
                    variant = this.settingsVariant(flash.subarray(offset, offset + blockSize));
                    source = variant;
                }
                const decoded = await this.dump(source);
                for (const [name, data] of decoded) files.push([`${name}.bin`, data]);
            } catch (error) {
                if (!(error instanceof DeviceError)) throw error;
                errors.push(`${label}: ${errorMessage(error)}`);
            }
        }
        if (errors.length) files.push(["errors.txt", this.encoder.encode(errors.join("\n") + "\n")]);
        return { files, errors, variant };
    }

    settingsSize(variant: string) {
        if (variant === "1" || variant === "2") return imageTargets[variant].size;
        throw new DeviceError("Select a settings variant.");
    }

    async encode(target: string, file: Blob): Promise<BinaryFile[]> {
        const data = await this.encodeData(target, file);
        const name = target === "1" || target === "2" ? `settings-${target}` : target;
        return [[`${name}-encoded`, data]];
    }

    async encodeData(target: string, file: Blob) {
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
