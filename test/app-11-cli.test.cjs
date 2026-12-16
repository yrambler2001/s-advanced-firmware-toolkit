const test = require("node:test");
const assert = require("node:assert/strict");
const { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { crc32 } = require("node:zlib");
const { main } = require("../tools/app-11.js");

function workspace(context) {
    const dir = mkdtempSync(join(tmpdir(), "app-11-"));
    context.after(() => rmSync(dir, { recursive: true, force: true }));
    return name => join(dir, name);
}

function serial(...responses) {
    const port = {
        writes: [],
        async set(flags) { assert.equal(flags.dtr, true); },
        async write(bytes) { this.writes.push(bytes); },
        async read(buffer, offset, length) {
            const chunk = Buffer.from(responses.shift());
            assert.ok(chunk.length <= length);
            return { bytesRead: chunk.copy(buffer, offset), buffer };
        },
        async close() { this.isOpen = false; },
    };
    return {
        port,
        ports: [{ path: "COM1" }, { path: "COM5", vendorId: "CAFE", productId: "4011" }],
        async list() { return this.ports; },
        async open(options) {
            assert.equal(options.baudRate, 9600);
            this.path = options.path;
            port.isOpen = true;
            return port;
        },
    };
}

const version = "app-11 0.1\r\n";

test("dump-main-bootloader requests the main image and writes only decoded bytes", async context => {
    const output = workspace(context)("main.bin");
    const payload = Buffer.alloc(512, 0x53);
    const binding = serial("app-11 0.3\r\n", "data 512\r\n", payload);
    await main(["dump-main-bootloader", output], binding, () => {});
    assert.deepEqual(readFileSync(output), payload);
    assert.deepEqual(binding.port.writes.map(data => data.toString()), ["version\n", "dump-main-bootloader\n"]);
    await assert.rejects(main(["encode-main-bootloader", output, "out.bin"], binding), /Unknown command/);
});

test("dump-flash stitches all 64 verified blocks into one raw file in address order", async context => {
    const path = workspace(context);
    const output = path("flash.bin");
    const expected = Buffer.alloc(0x400000);
    const responses = [version];
    const commands = ["version\n"];
    for (let index = 0; index < 64; ++index) {
        const offset = index * 65536;
        const block = expected.subarray(offset, offset + 65536).fill(index);
        commands.push(`read ${(0x14000000 + offset).toString(16)}\n`);
        responses.push(`data 65536 ${crc32(block).toString(16).padStart(8, "0")}\r\n`);
        for (let start = 0; start < block.length; start += 16384) {
            responses.push(block.subarray(start, start + 16384));
        }
    }
    const binding = serial(...responses);
    await main(["dump-flash", output], binding, () => {});
    assert.deepEqual(binding.port.writes.map(data => data.toString()), commands);
    assert.deepEqual(readFileSync(output), expected);
    await assert.rejects(main(["dump-flash", output], binding), /overwrite/);
});

test("dump-flash stops on a corrupt block without saving a partial file", async context => {
    const output = workspace(context)("bad.bin");
    const chunks = Array(4).fill(Buffer.alloc(16384, 0x77));
    const binding = serial(version, "data 65536 08be029c\r\n", ...chunks, "data 65536 00000000\r\n", ...chunks);
    await assert.rejects(main(["dump-flash", output], binding), /CRC mismatch at 0x14010000/);
    assert.equal(existsSync(output), false);
    assert.equal(binding.port.isOpen, false);
    assert.equal(binding.port.writes.length, 3);
});

test("CLI reads exactly one flash block and refuses bad offsets and existing output", async context => {
    const path = workspace(context);
    const data = Buffer.alloc(65536, 0x77);
    const chunks = [0, 16384, 32768, 49152].map(offset => data.subarray(offset, offset + 16384));
    const binding = serial(version, "data 65536 08be029c\r\n", ...chunks);
    await assert.rejects(main(["read", "0x400000", path("bad")], binding), /aligned/);
    assert.equal(binding.path, undefined);
    const args = ["read", "0", path("block.bin")];
    await main(args, binding, () => {});
    assert.deepEqual(readFileSync(args[2]), data);
    assert.equal(binding.port.writes[1].toString(), "read 14000000\n");
    await assert.rejects(main(args, binding), /overwrite/);
});

test("CLI requires both confirmations for boot blocks, unlocks once and verifies", async context => {
    const path = workspace(context);
    const data = Buffer.alloc(65536, 0x77);
    writeFileSync(path("block.bin"), data);
    const layout = "active 143e0000 boot 14000000 14330000 14340000\r\n";
    const args = ["write", "340000", path("block.bin")];
    const locked = serial(version, layout, "crc 00000000\r\n");
    await assert.rejects(main(args, locked), /--yes/);
    assert.equal(locked.path, undefined);
    await assert.rejects(main([...args, "--yes"], locked, () => {}), /--unlock/);
    assert.equal(locked.port.writes.length, 3);
    const binding = serial(version, layout, "crc 00000000\r\n", "ok: unlocked: next command\r\n",
        "ready\r\n", "ok: wrote 65536 bytes at 0x14340000, crc 08be029c\r\n", "crc 08be029c\r\n");
    await main([...args, "--yes", "--unlock"], binding, () => {});
    assert.deepEqual(binding.port.writes.map(chunk => chunk.length === 65536 ? chunk : chunk.toString()),
        ["version\n", "flash-map\n", "crc 14340000\n", "unlock\n", "program 14340000 08be029c\n", data, "crc 14340000\n"]);
    assert.equal(binding.port.isOpen, false);
});

test("CLI discovers app-11 and prints all status lines without the handshake", async () => {
    const lines = ["before", "requested", "readback", "current"];
    const binding = serial(version, lines.join("\r\n") + "\r\n");
    const output = [];
    await main(["status"], binding, line => output.push(line));
    assert.equal(binding.path, "COM5");
    assert.deepEqual(output, lines);
    assert.deepEqual(binding.port.writes.map(bytes => bytes.toString()), ["version\n", "status\n"]);
    assert.equal(binding.port.isOpen, false);
});

test("CLI lists without opening, rejects ambiguous devices and honors --port", async () => {
    const binding = serial(version);
    const output = [];
    binding.ports.push({ path: "COM8", vendorId: "cafe", productId: "4011" });
    await main(["--list"], binding, line => output.push(line));
    assert.ok(output.some(line => line.includes("COM8")));
    await assert.rejects(main(["ping"], binding), /Multiple app devices/);
    binding.ports = [];
    await assert.rejects(main(["ping"], binding), /No app device/);
    assert.equal(binding.path, undefined);
    await main(["--port", "COM8", "version"], binding, line => assert.equal(line, "app 0.1"));
    assert.equal(binding.path, "COM8");
    assert.equal(binding.port.writes.length, 1);
});

test("CLI checks confirmation and device identity before boot or reset", async () => {
    for (const command of ["reset", "boot-firmware"]) {
        const binding = serial("app-2 0.1\r\n");
        await assert.rejects(main([command], binding), /--yes/);
        assert.equal(binding.path, undefined);
        await assert.rejects(main([command, "-y"], binding), /version reply/);
        assert.equal(binding.port.writes.length, 1);
        assert.equal(binding.port.isOpen, false);
        const correct = serial(version, "ok\r\n");
        await main([command, "--yes"], correct, () => {});
        assert.equal(correct.port.writes[1].toString(), command + "\n");
    }
});

test("CLI reads settings into two distinct files without overwriting", async context => {
    const path = workspace(context);
    const data = Buffer.from(Array.from({ length: 128 }, (_, index) => index));
    const binding = serial(version, "data 128\r\n", data);
    const args = ["dump-settings", "2", path("raw.bin"), path("processed.bin")];
    await assert.rejects(main([...args.slice(0, 3), path("raw.bin")], binding), /distinct/);
    await main(args, binding, () => {});
    assert.deepEqual(readFileSync(path("raw.bin")), data.subarray(0, 64));
    assert.deepEqual(readFileSync(path("processed.bin")), data.subarray(64));
    await assert.rejects(main(args, binding), /overwrite/);
    assert.equal(binding.port.writes.length, 2);
});

test("CLI encodes an image using its exact size and writes only complete replies", async context => {
    const path = workspace(context);
    const input = Buffer.from([0, 13, 10, 255]);
    const result = Buffer.alloc(528, 0xfe);
    writeFileSync(path("in.bin"), input);
    const args = ["encode-update", path("in.bin"), path("out.bin")];
    const broken = serial(version, "ready 4\r\n", "data 512\r\n");
    await assert.rejects(main(args, broken), /download size/);
    assert.equal(existsSync(path("out.bin")), false);
    const binding = serial(version, "ready 4\r\n", "data 528\r\n", result);
    await main(args, binding, () => {});
    assert.equal(binding.port.writes[1].toString(), "encode-update 4\n");
    assert.deepEqual(binding.port.writes[2], input);
    assert.deepEqual(readFileSync(path("out.bin")), result);
});
