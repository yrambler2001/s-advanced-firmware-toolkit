import { bootloaderProductId, bulkSize, productId, vendorId } from "./constants.ts";
import type { Bytes } from "./files.ts";

export function usbFilters(products: number[] = [productId, bootloaderProductId]) {
    return products.map(productId => ({ vendorId, productId }));
}

export class WebUSBTransport {
    readonly port: USBDevice & { readonly connected?: boolean };
    private readonly bulk: Pick<USBDevice, "transferIn" | "transferOut">;
    private generation = 0;

    constructor(port: USBDevice, bulk: Pick<USBDevice, "transferIn" | "transferOut"> = port) {
        this.port = port;
        this.bulk = bulk;
    }

    get productId() {
        return this.port.productId;
    }

    async open() {
        if (!this.port.opened) await this.port.open();
        if (!this.port.configuration) await this.port.selectConfiguration(1);
        const interfaces = this.port.configuration?.interfaces ?? [];
        const iface = interfaces[0];
        const endpoints = iface?.alternate.endpoints ?? [];
        const hasEndpoint = (direction: USBDirection) => endpoints.some(endpoint =>
            endpoint.type === "bulk" && endpoint.direction === direction && endpoint.endpointNumber === 1);
        if (interfaces.length !== 1 || iface.interfaceNumber !== 0 || iface.alternate.interfaceClass !== 0xff ||
            endpoints.length !== 2 || !hasEndpoint("in") || !hasEndpoint("out")) {
            throw new Error("Expected vendor interface 0 with bulk endpoints 01 and 81.");
        }
        await this.port.claimInterface(0);
        const token = crypto.getRandomValues(new Uint8Array(8));
        const result = await this.port.controlTransferOut({
            requestType: "vendor", recipient: "interface", request: 2, value: 0, index: 0,
        }, token);
        if (result.status !== "ok" || result.bytesWritten !== token.length) {
            throw new Error("Could not start USB session.");
        }
        for (let attempt = 0; attempt < 3; ++attempt) {
            const packet = await this.read();
            const tail = packet.subarray(-token.length);
            if (token.every((byte, index) => tail[index] === byte)) return;
        }
        throw new Error("USB session synchronization failed.");
    }

    async read() {
        const { data, status } = await this.bulk.transferIn(1, bulkSize);
        if (status !== "ok" || !data) throw new Error(`USB read failed: ${status}.`);
        return new Uint8Array(data.buffer, data.byteOffset, data.byteLength);
    }

    async write(bytes: Bytes) {
        const generation = this.generation;
        for (let offset = 0; offset < bytes.length; offset += bulkSize) {
            if (generation !== this.generation) throw new Error("USB upload cancelled.");
            const chunk = bytes.subarray(offset, offset + bulkSize);
            const result = await this.bulk.transferOut(1, chunk);
            if (result.status !== "ok" || result.bytesWritten !== chunk.length) {
                throw new Error(`USB write failed: ${result.bytesWritten} of ${chunk.length} bytes (${result.status}).`);
            }
        }
    }

    async close() {
        ++this.generation;
        if (this.port.opened) await this.port.close();
    }
}
