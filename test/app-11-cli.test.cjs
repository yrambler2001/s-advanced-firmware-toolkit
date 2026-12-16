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

const { usbPort } = require("./mock-usb.cjs");

function board(deviceAddress, idProduct = 0x4111) {
    return {
        deviceDescriptor: { idVendor: 0xcafe, idProduct },
        busNumber: 1, deviceAddress,
        interface(index) {
            assert.equal(index, 0);
            return { endpoints: [{}, {}] };
        },
    };
}

function bulk(...responses) {
    const port = usbPort();
    port.packets = responses.map(chunk => Buffer.from(chunk));
    const binding = {
        port,
        boards: [board(1, 0x4011), board(5)],
        getDeviceList() { return this.boards; },
        WebUSBDevice: {
            async createInstance(device, detach) {
                assert.equal(detach, false);
                binding.path = `${device.busNumber}:${device.deviceAddress}`;
                return port;
            },
        },
    };
    return binding;
}

const version = "app-11 0.5\r\n";
const checksum = data => crc32(data).toString(16).padStart(8, "0");
const header = data => `data ${data.length} ${checksum(data)}\r\n`;

test("dump-main-bootloader requests the main image and writes only decoded bytes", async context => {
    const output = workspace(context)("main.bin");
    const payload = Buffer.alloc(512, 0x53);
    const binding = bulk(version, header(payload), payload);
    await main(["dump-main-bootloader", output], binding, () => {});
    assert.deepEqual(readFileSync(output), payload);
    assert.deepEqual(binding.port.writes.map(data => Buffer.from(data).toString()), ["version\n", "dump-main-bootloader\n"]);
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
    const binding = bulk(...responses);
    await main(["dump-flash", output], binding, () => {});
    assert.deepEqual(binding.port.writes.map(data => Buffer.from(data).toString()), commands);
    assert.deepEqual(readFileSync(output), expected);
    await assert.rejects(main(["dump-flash", output], binding), /overwrite/);
});

test("dump-flash stops on a corrupt block without saving a partial file", async context => {
    const output = workspace(context)("bad.bin");
    const chunks = Array(4).fill(Buffer.alloc(16384, 0x77));
    const bad = ["data 65536 00000000\r\n", ...chunks];
    const binding = bulk(version, "data 65536 08be029c\r\n", ...chunks, ...bad, ...bad, ...bad);
    const logs = [];
    await assert.rejects(main(["dump-flash", output], binding, line => logs.push(line)), /CRC mismatch at 0x14010000/);
    assert.equal(existsSync(output), false);
    assert.equal(binding.port.opened, false);
    assert.deepEqual(binding.port.writes.map(chunk => Buffer.from(chunk).toString()),
        ["version\n", "read 14000000\n", ...Array(3).fill("read 14010000\n")]);
    assert.equal(logs.length, 2);
    assert.match(logs[1], /Retrying \(3\/3\)/);
});

test("CLI reads exactly one flash block and refuses bad offsets and existing output", async context => {
    const path = workspace(context);
    const data = Buffer.alloc(65536, 0x77);
    const chunks = [0, 16384, 32768, 49152].map(offset => data.subarray(offset, offset + 16384));
    const binding = bulk(version, "data 65536 08be029c\r\n", ...chunks);
    await assert.rejects(main(["read", "0x400000", path("bad")], binding), /aligned/);
    assert.equal(binding.path, undefined);
    const args = ["read", "0", path("block.bin")];
    await main(args, binding, () => {});
    assert.deepEqual(readFileSync(args[2]), data);
    assert.equal(Buffer.from(binding.port.writes[1]).toString(), "read 14000000\n");
    await assert.rejects(main(args, binding), /overwrite/);
});

test("CLI requires both confirmations for boot blocks, unlocks once and verifies", async context => {
    const path = workspace(context);
    const data = Buffer.alloc(65536, 0x77);
    writeFileSync(path("block.bin"), data);
    const layout = "active 143e0000 boot 14000000 14330000 14340000\r\n";
    const args = ["write", "340000", path("block.bin")];
    const locked = bulk(version, layout, "crc 00000000\r\n");
    await assert.rejects(main(args, locked), /--yes/);
    assert.equal(locked.path, undefined);
    await assert.rejects(main([...args, "--yes"], locked, () => {}), /--unlock/);
    assert.equal(locked.port.writes.length, 3);
    const binding = bulk(version, layout, "crc 00000000\r\n", "ok: unlocked: next command\r\n",
        "ready\r\n", "ok: wrote 65536 bytes at 0x14340000, crc 08be029c\r\n", "crc 08be029c\r\n");
    await main([...args, "--yes", "--unlock"], binding, () => {});
    assert.deepEqual(binding.port.writes.map(chunk => chunk.length === 16384 ? Buffer.from(chunk) : Buffer.from(chunk).toString()),
        ["version\n", "flash-map\n", "crc 14340000\n", "unlock\n", "program 14340000 08be029c\n",
            ...Array(4).fill(data.subarray(0, 16384)), "crc 14340000\n"]);
    assert.equal(binding.port.opened, false);
});

test("CLI discovers app-11 and prints all status lines without the handshake", async () => {
    const lines = ["before", "requested", "readback", "current"];
    const binding = bulk(version, lines.join("\r\n") + "\r\n");
    const output = [];
    await main(["status"], binding, line => output.push(line));
    assert.equal(binding.path, "1:5");
    assert.deepEqual(output, lines);
    assert.deepEqual(binding.port.writes.map(bytes => Buffer.from(bytes).toString()), ["version\n", "status\n"]);
    assert.equal(binding.port.opened, false);
});

test("CLI lists only bulk boards, rejects ambiguity and honors --device", async () => {
    const binding = bulk(version);
    const output = [];
    binding.boards.push(board(8), board(9, 0x4101));
    await main(["--list"], binding, line => output.push(line));
    assert.deepEqual(output, ["1:5\tcafe:4111\tapp", "1:8\tcafe:4111\tapp", "1:9\tcafe:4101\tbootloader"]);
    await assert.rejects(main(["ping"], binding), /Multiple USB devices/);
    await assert.rejects(main(["--device", "1:1", "ping"], binding), /No matching USB device/);
    assert.equal(binding.path, undefined);
    await main(["--device", "1:8", "version"], binding, line => assert.equal(line, "app 0.5"));
    assert.equal(binding.path, "1:8");
    assert.equal(binding.port.writes.length, 1);
});

test("CLI verifies bootloader identity, requires confirmation and refuses app writes", async () => {
    const binding = bulk("bootloader-app 0.4\r\n", "ok: starting 0x143e0000\r\n");
    binding.boards = [board(9, 0x4101)];
    await assert.rejects(main(["start-app"], binding), /--yes/);
    await assert.rejects(main(["write", "0", "unused", "--yes"], binding), /No matching USB device/);
    assert.equal(binding.path, undefined);
    await main(["start-app", "--yes"], binding, () => {});
    assert.deepEqual(binding.port.writes.map(chunk => Buffer.from(chunk).toString()), ["version\n", "boot 0x143e0000\n"]);
    const impostor = bulk(version);
    impostor.boards = binding.boards;
    await assert.rejects(main(["start-app", "-y"], impostor), /bootloader version reply/);
    assert.equal(impostor.port.writes.length, 1);
});

test("CLI reads flash on the bootloader", async context => {
    const output = workspace(context)("erased.bin");
    const binding = bulk("bootloader-app 0.4\r\n", "data 65536 deab7e4e\r\n", ...Array(4).fill(Buffer.alloc(16384, 255)));
    binding.boards = [board(9, 0x4101)];
    await main(["read", "0", output], binding, () => {});
    assert.deepEqual(readFileSync(output), Buffer.alloc(65536, 255));
});

test("CLI checks confirmation and device identity before boot or reset", async () => {
    for (const command of ["reset", "boot-firmware"]) {
        const binding = bulk("app-2 0.1\r\n");
        await assert.rejects(main([command], binding), /--yes/);
        assert.equal(binding.path, undefined);
        await assert.rejects(main([command, "-y"], binding), /version reply/);
        assert.equal(binding.port.writes.length, 1);
        assert.equal(binding.port.opened, false);
        const correct = bulk(version, "ok\r\n");
        await main([command, "--yes"], correct, () => {});
        assert.equal(Buffer.from(correct.port.writes[1]).toString(), command + "\n");
    }
});

test("CLI reads settings into two distinct files without overwriting", async context => {
    const path = workspace(context);
    const data = Buffer.from(Array.from({ length: 128 }, (_, index) => index));
    const binding = bulk(version, header(data), data);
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
    const broken = bulk(version, ...Array(3).fill(["ready 4\r\n", "data 512 00000000\r\n"]).flat());
    await assert.rejects(main(args, broken), /download size/);
    assert.equal(existsSync(path("out.bin")), false);
    const binding = bulk(version, "ready 4\r\n", header(result), result);
    await main(args, binding, () => {});
    assert.equal(Buffer.from(binding.port.writes[1]).toString(), `encode-update 4 ${checksum(input)}\n`);
    assert.deepEqual(Buffer.from(binding.port.writes[2]), input);
    assert.deepEqual(readFileSync(path("out.bin")), result);
});
