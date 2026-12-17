"use strict";

function snapshotBoard(checksum, productId = 0x4111) {
    const encoder = new TextEncoder();
    const decoder = new TextDecoder();
    const packets = [];
    const flash = new Uint8Array(0x400000);
    for (let index = 0; index < 64; ++index) {
        flash.fill(index, index * 65536, (index + 1) * 65536);
    }
    flash.fill(255, 0x1c0040, 0x1d0000);
    const send = line => packets.push(encoder.encode(line + "\r\n"));
    function payload(data) {
        send(`data ${data.length} ${checksum(data)}`);
        for (let offset = 0; offset < data.length; offset += 16384) {
            packets.push(data.slice(offset, offset + 16384));
        }
    }
    return {
        vendorId: 0xcafe, productId, bus: "01", address: 3,
        flash, opened: false, commands: [],
        configuration: { interfaces: [{ interfaceNumber: 0, alternate: {
            interfaceClass: 255,
            endpoints: ["in", "out"].map(direction => ({ direction, type: "bulk", endpointNumber: 1 })),
        } }] },
        async open() { this.opened = true; },
        async close() { this.opened = false; },
        async claimInterface() {},
        async controlTransferOut(setup, token) {
            packets.length = 0;
            packets.push(token);
            return { status: "ok", bytesWritten: token.length };
        },
        async transferOut(endpoint, bytes) {
            const command = decoder.decode(bytes).trim();
            this.commands.push(command);
            if (command === "version") send(productId === 0x4111 ? "app-11 0.5" : "bootloader-app 0.4");
            else if (command === "ping") send("pong");
            else if (command === "flash-map") send("active 143e0000 boot 14000000 14330000 14340000");
            else if (/^(read|crc) 14[0-3][0-9a-f]0000$/.test(command)) {
                const offset = parseInt(command.split(" ")[1], 16) - 0x14000000;
                const block = flash.subarray(offset, offset + 65536);
                if (command.startsWith("read")) payload(block);
                else send("crc " + checksum(block));
            } else if (command === "dump-firmware") payload(new Uint8Array(1024).fill(123));
            else if (command === "dump-main-bootloader") payload(new Uint8Array(512).fill(45));
            else if (command === "dump-settings 2") payload(Uint8Array.from({ length: 128 }, (_, index) => index));
            else throw new Error("Unexpected command: " + command);
            return { status: "ok", bytesWritten: bytes.length };
        },
        async transferIn() {
            const bytes = packets.shift();
            if (!bytes) throw new Error("Unexpected USB read");
            return { status: "ok", data: new DataView(bytes.buffer, bytes.byteOffset, bytes.length) };
        },
    };
}

module.exports = { snapshotBoard };
