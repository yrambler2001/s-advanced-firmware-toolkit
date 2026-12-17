import { bootloaderProductId, productId, vendorId, WebUSBTransport } from "../shared/index.ts";

export interface Board extends USBDevice {
    readonly bus: string;
    readonly address: number;
    transferIn(endpoint: number, length: number, timeout?: number): Promise<USBInTransferResult>;
    transferOut(endpoint: number, data: BufferSource, timeout?: number): Promise<USBOutTransferResult>;
}

export interface DeviceSource {
    getDevices(): Promise<Board[]>;
}

export type Mode = "app" | "bootloader" | "either";

export function address(board: Board) {
    return `${board.bus}:${board.address}`;
}

export function mode(board: Board) {
    return board.productId === productId ? "app" : "bootloader";
}

export async function devices(source?: DeviceSource) {
    const binding = source ?? (await import("usb")).usb;
    return (await binding.getDevices()).filter(board => board.vendorId === vendorId &&
        (board.productId === productId || board.productId === bootloaderProductId));
}

export function selectBoard(boards: Board[], required: Mode, selector?: string) {
    const matches = boards.filter(board => (selector === undefined || selector === address(board)) &&
        (required === "either" || required === mode(board)));
    if (!matches.length) throw new Error("No matching USB device. Check app list and the installed firmware.");
    if (matches.length > 1) {
        throw new Error("Multiple USB devices. Use --device with one of: " + matches.map(address).join(", "));
    }
    return matches[0];
}

const nativeTimeoutMs = 25_000;

export function transport(board: Board) {
    return new WebUSBTransport(board, {
        transferIn: (endpoint, length) => board.transferIn(endpoint, length, nativeTimeoutMs),
        transferOut: (endpoint, data) => board.transferOut(endpoint, data, nativeTimeoutMs),
    });
}
