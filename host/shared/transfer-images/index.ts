import type { Bytes } from "../files.ts";
import { block as bootloaderApp } from "./bootloader-app.ts";
import { block as app10 } from "./app-10.ts";
import { block as app11 } from "./app-11.ts";
import type { EncodedTransferBlock } from "./types.ts";

export interface TransferBlock {
    name: string;
    region: number;
    address: number;
    image: Bytes;
}

function decode(text: string): Bytes {
    const binary = atob(text);
    const bytes = new Uint8Array(binary.length);
    for (let index = 0; index < binary.length; index++) bytes[index] = binary.charCodeAt(index);
    return bytes;
}

function materialize(block: EncodedTransferBlock): TransferBlock {
    return {
        name: block.name,
        region: block.region,
        address: block.address,
        image: decode(block.base64),
    };
}

export const transferBlocks: readonly TransferBlock[] = [bootloaderApp, app10, app11].map(materialize);
