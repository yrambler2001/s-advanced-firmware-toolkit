import { bootloaderProductId, productId, vendorId, WebUSBTransport, type TransferDevice } from "../shared/index.ts";

export interface Board extends TransferDevice {
    readonly bus: string;
    readonly address: number;
}

export interface DeviceSource {
    getDevices(): Promise<Board[]>;
}

export type Mode = "app" | "bootloader" | "either";

export function address(board: Board) {
    return `${board.bus}:${board.address}`;
}

export function mode(board: Board) {
    if (board.vendorId === vendorId && board.productId === productId) return "app";
    if (board.vendorId === vendorId && board.productId === bootloaderProductId) return "bootloader";
    return "other";
}

export async function allDevices(source?: DeviceSource): Promise<Board[]> {
    const binding = source ?? (await import("usb")).usb;
    return binding.getDevices();
}

export async function devices(source?: DeviceSource) {
    return (await allDevices(source)).filter(board => mode(board) !== "other");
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
