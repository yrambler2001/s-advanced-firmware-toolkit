"use strict";

function transferBoard(board, disconnect, blocks = [], onReset = null) {
    const writes = [];
    const regions = new Map();
    for (const block of blocks) {
        const data = new Uint8Array(65536);
        data.fill(0xff);
        data.set(block.image, 0);
        regions.set(block.region, data);
    }
    let armed = 0;
    let offset = 0;
    const staged = [];
    const frames = [
        new Uint8Array([0xff, 0x55, 0x02, 0x00, 0xee, 0x10]),
        new Uint8Array([0xff, 0x5a, 0, 12, 0x80, 7, 0, 0, 20, 1, 2, 253]),
        new Uint8Array([0xff, 0x5a, 0, 9, 0x40, 1, 0, 0, 93]),
        new Uint8Array([0xff, 0x5a, 0, 16, 0x40, 2, 1, 1, 83, 0x40, 0x40, 0, 6, 0xaa, 0x01, 0xcf]),
    ];
    const ok = length => ({ status: "ok", bytesWritten: length });
    const port = {
        ...board, writes, connected: true,
        async open() {
            if (port.connected === false) throw new Error("USB device is not connected.");
            port.opened = true;
        },
        async close() {
            port.opened = false;
        },
        async transferIn(endpoint, length) {
            if (endpoint !== 1 || length !== 512) throw new Error("Unexpected test read");
            const frame = frames.shift();
            if (!frame) throw new Error("Unexpected test read");
            return { status: "ok", data: new DataView(frame.buffer, frame.byteOffset, frame.byteLength) };
        },
        async controlTransferIn(setup, length) {
            if (setup.request === 0x35) {
                return { status: "ok", data: new DataView(new Uint8Array(4).buffer) };
            }
            if (setup.request === 0x4f) {
                if (!armed) throw new Error("Read before arming a region");
                let data = regions.get(armed);
                if (!data) {
                    data = new Uint8Array(65536);
                    data.fill(0xff);
                    regions.set(armed, data);
                }
                const chunk = data.slice(offset, offset + length);
                offset += chunk.length;
                return { status: "ok", data: new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength) };
            }
            throw new Error(`Unexpected control read ${setup.request}`);
        },
        async controlTransferOut(setup, bytes) {
            writes.push([setup.request, ...bytes]);
            if (setup.request === 0x59) {
                port.connected = false;
                if (onReset) onReset(port);
                throw new Error("transfer cancelled");
            }
            if (setup.request === 0x52) {
                armed = bytes[0] | (bytes[1] << 8);
                offset = 0;
                staged.length = 0;
            } else if (setup.request === 0x50) {
                staged.push(Uint8Array.from(bytes));
            } else if (setup.request === 0x51) {
                const data = new Uint8Array(65536);
                data.fill(0xff);
                let at = 0;
                for (const part of staged) {
                    data.set(part, at);
                    at += part.length;
                }
                regions.set(armed, data);
                staged.length = 0;
            }
            return ok(bytes.length);
        },
        async transferOut(endpoint, bytes) {
            if (endpoint !== 1) throw new Error("Unexpected test write");
            writes.push(Array.from(bytes, b => b.toString(16).padStart(2, "0")).join(""));
            if (bytes.length > 100) disconnect(port);
            return ok(bytes.length);
        },
    };
    return port;
}

const expectedTransfers = [
    [82, 54, 0], [82, 63, 0], [82, 64, 0],
    [60, 1, 0], [84, 3, 0], "ff550200ee10",
    "ff5a000cc0000700d40102fd",
    "ff5a0010400101015440400006aa00d0",
    "ff5a0009400102005b",
    "ff5a007840020201ea4040006eaa020068000040044805490860054aaa20552110601160fbe700bf0df0dec000f00020080008406162636465666768696a6b6c6d6e6f707172737475767778797a1d003d147f808182838485868788898a8b8c8d8e8f909192939495969798999a9b9c9d9e9fa0a1a2a32e",
];

module.exports = { transferBoard, expectedTransfers };
