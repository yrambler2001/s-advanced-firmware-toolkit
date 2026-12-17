import { blockSize, flashBase } from "./constants.ts";
import { DeviceError } from "./errors.ts";
import type { Bytes } from "./files.ts";
import type { BlockWrite } from "./flash.ts";
import type { TargetId } from "./message.ts";
import { ERROR_WORDS } from "./words.ts";

export interface ImageWrite extends BlockWrite {
    name: string;
    trailer: string | null;
}

export type SettingsVariant = "1" | "2";
export type ImageFormat = "plaintext" | "encoded";

interface Target {
    name: string;
    addr: string;
    magic?: string;
    metadata?: string;
    encoder?: string;
    size?: number;
}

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

export const imageTargets: Record<string, Target> & Record<SettingsVariant, Target & { size: number }> = {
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
export const trailerOffset = (length: number) => Math.ceil(length / trailerSpan) * trailerSpan - trailerSize;

export function imageBlock(target: string, data: Bytes) {
    const { magic, metadata, size } = imageTargets[target];
    if (size) {
        if (data.length !== blockSize || data.subarray(size).some(byte => byte !== 0xff) ||
            data.subarray(size - 64, size).every(byte => byte === 0xff)) {
            throw new DeviceError(ERROR_WORDS.imageSettingsBlock(target as TargetId, size));
        }
        return data;
    }
    if (data.subarray(0, 16).every(byte => byte === 0xff)) {
        throw new DeviceError(ERROR_WORDS.imageHeaderBlank());
    }
    if (!magic || !metadata) throw new DeviceError(ERROR_WORDS.imageMetadataMissing());
    const tag = new TextEncoder().encode(magic);
    const validLength = (length: number) => length >= 528 && length <= 65040 && (length - 16) % 512 === 0;
    if (data.length === blockSize) {
        const view = new DataView(data.buffer, data.byteOffset, data.byteLength);
        for (let offset = trailerSpan - trailerSize; offset < blockSize; offset += trailerSpan) {
            const length = view.getUint32(offset + 4, true);
            if (validLength(length) && trailerOffset(length) === offset &&
                tag.every((byte, index) => byte === data[offset + index])) return data;
        }
        throw new DeviceError(ERROR_WORDS.imageTrailerExpected(magic));
    }
    if (!validLength(data.length)) throw new DeviceError(ERROR_WORDS.imageEncodedExpected());
    const block = new Uint8Array(blockSize).fill(0xff);
    const offset = trailerOffset(data.length);
    block.set(data);
    block.set(tag, offset);
    new DataView(block.buffer).setUint32(offset + 4, data.length, true);
    block.set(metadata.match(/../g)!.map(pair => parseInt(pair, 16)), offset + 8);
    return block;
}
