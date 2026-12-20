import { blockSize, flashBase, flashSize, maxAttempts } from "./constants.ts";
import { crc32 } from "./crc32.ts";
import { DeviceError, errorMessage, ProtocolError, UploadMismatch, UsbError } from "./errors.ts";
import type { BinaryFile, Bytes, Confirm, Progress, SaveBackup } from "./files.ts";
import { flashAddress, type BlockWrite, type BootloaderBackup, type FlashLayout, type FlashWrite } from "./flash.ts";
import { imageBlock, imageTargets, trailerOffset, type ImageFormat, type ImageWrite, type SettingsVariant } from "./images.ts";
import { findVariant, firmwareDigest, firmwareFor, identifyDigest, type FirmwareIdentification, type FirmwareTable } from "./patches.ts";
import { buildPlainImages, plainNotes, type PlainBuilder } from "./plain4330.ts";
import { UsbSession } from "./session.ts";
import { snapshotReadme } from "./snapshot-readme.ts";
import { ERROR_WORDS, PROGRESS_WORDS, RESULT_WORDS } from "./words.ts";
import type { CoreMessage, TargetId } from "./message.ts";

export class App11 extends UsbSession {
    versionReply(reply: string) {
        if (!reply.startsWith("app-11 ")) throw new ProtocolError(ERROR_WORDS.appVersionReply());
        return reply.replace(/^app-11 /, "app ");
    }

    async upload(command: string, input: Bytes, expectedSize: number) {
        if (!command.startsWith("encode-")) throw new DeviceError(ERROR_WORDS.uploadCommand());
        const request = `${command} ${crc32(input)}`;
        return this.retryRead(command, async () => {
            const header = await this.command(request);
            if (header !== `ready ${input.length}`) throw new ProtocolError(ERROR_WORDS.uploadSize());
            await this.write(input);
            this.log("tx", `${input.length} bytes sent`);
            return this.receiveData(await this.line(), command, expectedSize);
        });
    }

    async flashMap() {
        const layout = await this.command("flash-map");
        const match = /^active ([0-9a-f]{8}) boot ([0-9a-f]{8} [0-9a-f]{8} [0-9a-f]{8})$/.exec(layout);
        if (!match) throw new UsbError(ERROR_WORDS.flashMapUnexpected());
        const active = match[1];
        const boot = match[2].split(" ");
        const addresses = [active, ...boot];
        if (new Set(addresses).size !== addresses.length || addresses.some(addr => flashAddress(addr) !== addr)) {
            throw new DeviceError(ERROR_WORDS.flashMapInvalid());
        }
        return { active, boot };
    }

    async writeBlock(value: string, file: Blob, confirm: Confirm<BlockWrite>, saveBackup?: SaveBackup) {
        const addr = flashAddress(value);
        if (file.size !== blockSize) throw new DeviceError(ERROR_WORDS.blockFileSize());
        const layout = await this.flashMap();
        if (addr === layout.active) throw new DeviceError(ERROR_WORDS.blockActiveReadOnly());
        const data = new Uint8Array(await file.arrayBuffer());
        if (data.length !== blockSize) throw new DeviceError(ERROR_WORDS.blockIncomplete());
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
        if (addr === layout.active) throw new DeviceError(ERROR_WORDS.blockActiveReadOnly());
        if (this.detached) throw new UsbError(ERROR_WORDS.writeDisconnected());
        const boot = layout.boot.includes(addr);
        if (boot && !(await this.command("unlock")).startsWith("ok: unlocked:")) {
            throw new UsbError(ERROR_WORDS.writeUnlockFailed());
        }
        let resyncNeeded = false;
        for (let attempt = 1; ; ++attempt) {
            if (await this.command(`program ${addr} ${crc}`) !== "ready") {
                throw new UsbError(ERROR_WORDS.writeNotReady());
            }
            try {
                await this.write(data);
                this.log("tx", `${data.length} bytes sent`);
                const reply = await this.line();
                if (reply !== `ok: wrote ${blockSize} bytes at 0x${addr}, crc ${crc}`) {
                    throw new UsbError(ERROR_WORDS.writeNotAcknowledged());
                }
            } catch (error) {
                if (error instanceof UploadMismatch) {
                    if (boot || attempt >= maxAttempts) {
                        throw new DeviceError(ERROR_WORDS.writeUploadCrc(addr));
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
            throw new UsbError(ERROR_WORDS.writeUnconfirmed(addr, crc, error));
        }
        if (actual !== crc) {
            throw new UsbError(ERROR_WORDS.writeVerifyFailed(addr, crc, actual));
        }
        this.log("sys", `Verified 0x${addr} · CRC ${crc}.`);
    }

    async writeFlash(file: Blob, confirm: Confirm<FlashWrite>, saveBackup: SaveBackup, progress: Progress = () => {}) {
        return (await this.writeFlashMessage(file, confirm, saveBackup, progress)).text;
    }

    /** `writeFlash`, giving the result as a message too (the page shows it in the language in use). */
    async writeFlashMessage(file: Blob, confirm: Confirm<FlashWrite>, saveBackup: SaveBackup, progress: Progress = () => {}) {
        if (file.size !== flashSize) throw new DeviceError(ERROR_WORDS.restoreFileSize());
        const image = new Uint8Array(await file.arrayBuffer());
        if (image.length !== flashSize) throw new DeviceError(ERROR_WORDS.restoreIncomplete());
        const layout = await this.flashMap();
        if (layout.boot[0] !== flashBase.toString(16)) throw new DeviceError(ERROR_WORDS.restoreBootLayout());
        const backup = await this.readFlash(progress);
        const changes = new Map<string, Bytes>();
        for (let offset = 0; offset < flashSize; offset += blockSize) {
            const addr = (flashBase + offset).toString(16);
            if (addr === layout.active) continue;
            const data = image.subarray(offset, offset + blockSize);
            if (data.some((byte, index) => byte !== backup[offset + index])) changes.set(addr, data);
        }
        const skipped = RESULT_WORDS.skippedApp(layout.active);
        if (!changes.size) return RESULT_WORDS.allMatch(skipped);
        const boot = layout.boot.filter(addr => changes.has(addr)).reverse();
        const order = [...changes.keys()].filter(addr => !layout.boot.includes(addr)).concat(boot);
        if (!await confirm({ active: layout.active, count: order.length, boot })) {
            return RESULT_WORDS.cancelled();
        }
        await saveBackup(["backup-flash", backup]);
        for (const [index, addr] of order.entries()) {
            const data = changes.get(addr)!;
            const step = PROGRESS_WORDS.writingBlock(index + 1, order.length, addr);
            progress(step.text, step);
            try {
                await this.#programBlock(layout, addr, data, crc32(data));
            } catch (error) {
                const message = ERROR_WORDS.restoreStopped(addr, index, order.length, error);
                throw error instanceof DeviceError ? new DeviceError(message) : new UsbError(message);
            }
        }
        return RESULT_WORDS.written(order.length, flashSize / blockSize, skipped);
    }

    async writeImage(target: string, file: Blob, format: ImageFormat, confirm: Confirm<ImageWrite>, saveBackup: SaveBackup) {
        if (!Object.hasOwn(imageTargets, target)) throw new DeviceError(ERROR_WORDS.imageDestination());
        if (typeof saveBackup !== "function") throw new DeviceError(ERROR_WORDS.imageBackupRequired());
        const destination = imageTargets[target];
        let data;
        if (format === "plaintext") {
            data = await this.encodeData(destination.encoder ?? target, file);
        } else if (format === "encoded") {
            if (!file.size || file.size > blockSize) throw new DeviceError(ERROR_WORDS.imageFileSize());
            data = new Uint8Array(await file.arrayBuffer());
        } else {
            throw new DeviceError(ERROR_WORDS.imageFormat());
        }
        const block = imageBlock(target, data);
        const trailer = data.length < blockSize ? destination.magic ?? null : null;
        await this.writeBlock(destination.addr, new Blob([block]), async ({ addr, boot, crc }) => {
            if (boot !== (target === "main-bootloader")) {
                throw new DeviceError(ERROR_WORDS.bootLayoutWrite());
            }
            return confirm({ addr, boot, crc, name: destination.name, trailer });
        }, saveBackup);
    }

    async backupBootloader(confirm: Confirm<BootloaderBackup>, saveBackup: SaveBackup) {
        const source = imageTargets["main-bootloader"].addr;
        const { addr } = imageTargets.bootloader;
        const layout = await this.flashMap();
        if (layout.boot[0] !== source || layout.boot.includes(addr) || layout.active === addr) {
            throw new DeviceError(ERROR_WORDS.backupBootLayout());
        }
        const data = await this.readFlashBlock(source);
        const header = data.subarray(0, 16);
        if (header.every(byte => byte === 0xff) || header.every(byte => byte === 0)) {
            throw new DeviceError(ERROR_WORDS.backupHeaderBlank());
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

    /** Firmware 1's version and variant ("stock" or a key of patches.ts), checked against the raw slot. */
    async identifyFirmware(table: FirmwareTable): Promise<FirmwareIdentification> {
        const { addr, magic } = imageTargets.firmware;
        const block = await this.readFlashBlock(addr);
        const data = await this.download("dump-firmware");
        const digest = await firmwareDigest(data);
        const match = identifyDigest(table, data.length, digest);
        if (!match) return { digest, length: data.length };

        const encoded = await this.encodeData("firmware", new Blob([data]));
        const offset = trailerOffset(encoded.length);
        const view = new DataView(block.buffer, block.byteOffset, block.byteLength);
        if (this.decoder.decode(block.subarray(offset, offset + 4)) !== magic ||
            view.getUint32(offset + 4, true) !== encoded.length ||
            encoded.some((byte, index) => byte !== block[index])) {
            throw new DeviceError(ERROR_WORDS.patchDecodedMismatch(addr));
        }
        return { ...match, digest, length: data.length, data, block };
    }

    /**
     * Writes `target` ("stock" or a variant key of `version`) in one write: the camera's firmware, identified
     * again, is reverted to stock in memory and the target's edits applied; the result must have the
     * hash-locked SHA-256. Returns the new identification, the current one if the camera already holds the
     * target, or null if the write was not confirmed.
     */
    async changeFirmwareVariant(table: FirmwareTable, version: string, target: string, confirm: Confirm<ImageWrite>, saveBackup: SaveBackup) {
        const current = await this.identifyFirmware(table);
        if (!current.version || current.version !== version) throw new DeviceError(ERROR_WORDS.patchChanged());
        const goal = findVariant(table[version], target)?.stock ? "stock" : target;
        if (current.variant === goal) return current;
        const { output, expected } = await firmwareFor(table[version], current.data, current.variant, goal);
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
                throw new DeviceError(ERROR_WORDS.patchChangedBeforeBackup());
            }
            await saveBackup(backup);
            if (await this.blockCrc(addr) !== crc32(current.block)) {
                throw new DeviceError(ERROR_WORDS.patchChangedDuringConfirm());
            }
        });
        if (!approved) return null;
        const result = await this.identifyFirmware(table);
        if (result.digest !== expected || result.block?.some((byte, index) => byte !== block[index])) {
            throw new DeviceError(ERROR_WORDS.patchVerifyFailed(addr));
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
        if (erased(data)) throw new DeviceError(ERROR_WORDS.settingsEmpty());
        if (erased(first) || !erased(data.subarray(size)) ||
            first.every(byte => byte === 0) || second.every(byte => byte === 0)) {
            throw new DeviceError(ERROR_WORDS.settingsLayout());
        }
        return erased(second) ? "2" : "1";
    }

    // `plain` builds the plain-LPC4330 images (host/shared/plain4330.ts); tests pass their own.
    async readSnapshot(progress: Progress = () => {}, plain: PlainBuilder = buildPlainImages) {
        const flash = await this.readFlash(progress);
        const files: BinaryFile[] = [["flash.bin", flash]];
        const errors: string[] = [];
        const errorMessages: CoreMessage[] = [];
        let variant: SettingsVariant | undefined;
        for (const target of ["firmware", "main-bootloader", "settings"]) {
            const named = target === "settings" ? undefined : target as TargetId;
            const label = imageTargets[target]?.name ?? "Settings";
            const step = named ? PROGRESS_WORDS.decoding(named) : PROGRESS_WORDS.decodingSettings();
            progress(step.text, step);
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
                const failed = named ? RESULT_WORDS.readFailed(named, error) : RESULT_WORDS.readSettingsFailed(error);
                errors.push(failed.text);
                errorMessages.push(failed);
            }
        }
        const plainMessage = await this.#plainImages(files, flash, variant, plain);
        if (errors.length) files.push(["errors.txt", this.encoder.encode(errors.join("\n") + "\n")]);
        files.unshift(["README.md", this.encoder.encode(snapshotReadme(files))]);
        return { files, errors, errorMessages, variant, plain: plainMessage };
    }

    // Known firmware adds plain-lpc4330/; unknown firmware adds nothing. A failure never fails the read: notes.txt says why.
    async #plainImages(files: BinaryFile[], flash: Bytes, variant: SettingsVariant | undefined, plain: PlainBuilder) {
        const file = (name: string) => files.find(([filename]) => filename === name)?.[1];
        let reason;
        try {
            const result = await plain({
                flash, firmware: file("firmware.bin"), variant,
                settings: variant && file(`settings-${variant}-decoded.bin`),
            });
            if (result.status === "unknown") return RESULT_WORDS.plainUnknown();
            if (result.status === "built") {
                files.push(...result.files);
                return RESULT_WORDS.plainAdded(result.version);
            }
            reason = `firmware ${result.version}: ${result.reason}`;
        } catch (error) {
            reason = errorMessage(error);
        }
        files.push([plainNotes, this.encoder.encode(`Plain-LPC4330 images were not built: ${reason}\n`)]);
        return RESULT_WORDS.plainFailed();
    }

    settingsSize(variant: string) {
        if (variant === "1" || variant === "2") return imageTargets[variant].size;
        throw new DeviceError(ERROR_WORDS.settingsSelect());
    }

    async encode(target: string, file: Blob): Promise<BinaryFile[]> {
        const data = await this.encodeData(target, file);
        const name = target === "1" || target === "2" ? `settings-${target}` : target;
        return [[`${name}-encoded`, data]];
    }

    async encodeData(target: string, file: Blob) {
        const settings = target === "1" || target === "2";
        if (settings && file.size !== this.settingsSize(target)) {
            throw new DeviceError(ERROR_WORDS.variantSize(target, this.settingsSize(target)));
        }
        if (!settings && !["firmware", "bootloader", "update"].includes(target)) {
            throw new DeviceError(ERROR_WORDS.imageType());
        }
        if (file.size < 1 || file.size > 65024) {
            throw new DeviceError(ERROR_WORDS.imageEncodeSize());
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
