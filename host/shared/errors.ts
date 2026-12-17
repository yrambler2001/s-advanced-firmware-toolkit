import { recordedParam, type CoreMessage } from "./message.ts";

export interface CoreErrorOptions extends ErrorOptions {
    /** The message as a code + params, for the page (`message` stays the English). */
    coreMessage?: CoreMessage;
}

/** An error whose sentence the page can show in the reader's language: `message` is the English, `coreMessage` the code. */
export class CoreError extends Error {
    readonly coreMessage: CoreMessage | undefined;

    constructor(message: string | CoreMessage, options: CoreErrorOptions = {}) {
        super(typeof message === "string" ? message : message.text, options);
        this.coreMessage = typeof message === "string" ? options.coreMessage : message;
    }
}

export class DeviceError extends CoreError {}
export class TransferTimeout extends CoreError {}
export class UploadMismatch extends DeviceError {}
export class ProtocolError extends CoreError {}
/** A failure of the USB stack or of a reply's shape: not the device's own refusal (a `DeviceError`), so a session closes on it. */
export class UsbError extends CoreError {}

export function errorMessage(error: unknown) {
    return error instanceof Error ? error.message : String(error);
}

/** An error's message as a code + params, when it carries one. */
export function errorCoreMessage(error: unknown): CoreMessage | undefined {
    return error instanceof CoreError ? error.coreMessage : undefined;
}

/**
 * An error as a message param: its message while it still says the error's English, else the English.
 * A plain Error (a browser or USB stack error, a bug) is its English.
 */
export function errorParam(error: unknown): CoreMessage | string {
    return recordedParam(errorCoreMessage(error), errorMessage(error));
}
