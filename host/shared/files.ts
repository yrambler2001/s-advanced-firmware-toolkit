import type { CoreMessage } from "./message.ts";

export type Bytes = Uint8Array<ArrayBuffer>;
export type BinaryFile = [name: string, data: Bytes];
export type SaveBackup = (backup: BinaryFile) => void | Promise<void>;
export type Confirm<Details> = (details: Details) => boolean | Promise<boolean>;
export type Progress = (text: string, message?: CoreMessage) => void;

export function timestamp(date = new Date()) {
    return date.toISOString().replace(/[:.]/g, "-");
}
