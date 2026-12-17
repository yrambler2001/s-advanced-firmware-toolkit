import { blockSize, flashBase, flashSize } from "./constants.ts";
import { DeviceError } from "./errors.ts";

export interface FlashLayout {
    active: string;
    boot: string[];
}

export interface BlockWrite {
    addr: string;
    boot: boolean;
    crc: string;
}

export interface FlashWrite extends FlashLayout {
    count: number;
}

export interface BootloaderBackup {
    source: string;
    addr: string;
    crc: string;
}

export function flashAddress(value: string) {
    if (!/^(?:0x)?[0-9a-f]{1,8}$/i.test(value)) throw new DeviceError("Enter a hex flash offset or address.");
    const parsed = parseInt(value, 16);
    const offset = parsed >= flashBase ? parsed - flashBase : parsed;
    if (offset >= flashSize || offset % blockSize) {
        throw new DeviceError("Use a 64 KiB-aligned offset from 0x000000 to 0x3f0000 or its flash address.");
    }
    return (flashBase + offset).toString(16);
}
