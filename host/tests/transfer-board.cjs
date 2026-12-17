"use strict";

function transferBoard(board, disconnect) {
    const writes = [];
    const frames = [
        new Uint8Array(6),
        new Uint8Array([0xff, 0x5a, 0, 12, 0x80, 7, 0, 0, 20, 1, 2, 253]),
        new Uint8Array([0xff, 0x5a, 0, 9, 0x40, 1, 0, 0, 93]),
        new Uint8Array([0xff, 0x5a, 0, 16, 0x40, 2, 1, 1, 83, 0x40, 0x40, 0, 6, 0, 1, 121]),
    ];
    const port = {
        ...board, writes,
        async transferIn(endpoint, length) {
            if (endpoint !== 1 || length !== 512) throw new Error("Unexpected test read");
            return { status: "ok", data: new DataView(frames.shift().buffer) };
        },
        async controlTransferOut(setup, bytes) {
            writes.push([setup.request, ...bytes]);
            return { status: "ok", bytesWritten: bytes.length };
        },
        async transferOut(endpoint, bytes) {
            if (endpoint !== 1) throw new Error("Unexpected test write");
            writes.push(Array.from(bytes, b => b.toString(16).padStart(2, "0")).join(""));
            if (writes.length === 7) disconnect(port);
            return { status: "ok", bytesWritten: bytes.length };
        },
    };
    return port;
}

// Default packets from usb_transfer_clr.mjs --dry, plus setup and sync.
const expectedTransfers = [
    [60, 1, 0], [84, 3, 0], "000000000000", "ff5a000cc0000700d40102fd",
    "ff5a001040010101544040000600007a", "ff5a0009400102005b", "ff5a0014400202014e4040000a00020000000074",
];

module.exports = { transferBoard, expectedTransfers };
