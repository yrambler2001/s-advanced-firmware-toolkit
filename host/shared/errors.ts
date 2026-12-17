export class DeviceError extends Error {}
export class TransferTimeout extends Error {}
export class UploadMismatch extends DeviceError {}
export class ProtocolError extends Error {}

export function errorMessage(error: unknown) {
    return error instanceof Error ? error.message : String(error);
}
