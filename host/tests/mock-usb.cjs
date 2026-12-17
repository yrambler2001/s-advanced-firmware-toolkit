const assert = require("node:assert/strict");

function usbPort(packetSize = 512) {
    const interfaces = [
        { interfaceNumber: 0, alternate: { interfaceClass: 0xff, endpoints: [
            { type: "bulk", direction: "in", endpointNumber: 1, packetSize },
            { type: "bulk", direction: "out", endpointNumber: 1, packetSize },
        ] } },
    ];
    return {
        claims: [], writes: [], stale: [], packets: [Buffer.from("app-11 0.5\r\n")],
        async open() { this.opened = true; },
        async selectConfiguration(value) {
            assert.equal(value, 1);
            this.configuration = { interfaces };
        },
        async claimInterface(index) { this.claims.push(index); },
        async controlTransferOut(setup, token) {
            assert.equal(this.claims.at(-1), 0);
            assert.deepEqual(setup, {
                requestType: "vendor", recipient: "interface", request: 2, index: 0, value: 0,
            });
            assert.equal(token.length, 8);
            this.packets.unshift(...this.stale, token);
            return { status: "ok", bytesWritten: token.length };
        },
        async transferIn(endpoint, length) {
            assert.equal(endpoint, 1);
            assert.equal(length, 16384);
            const chunk = this.packets.shift();
            assert.ok(chunk && chunk.length <= length);
            return { status: "ok", data: new DataView(chunk.buffer, chunk.byteOffset, chunk.byteLength) };
        },
        async transferOut(endpoint, data) {
            assert.equal(endpoint, 1);
            assert.ok(data.length <= 16384);
            this.writes.push(data);
            return { status: "ok", bytesWritten: data.length };
        },
        async close() { this.opened = false; },
    };
}

module.exports = { usbPort };
