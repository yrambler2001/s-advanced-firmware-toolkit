import { test, vi } from "vitest";
import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, writeFileSync, rmSync, existsSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join } from "node:path";
import { crc32 } from "node:zlib";
import { usbPort } from "./mock-usb.cjs";
import { snapshotBoard } from "./snapshot-board.cjs";
import { transferBoard, expectedTransfers } from "./transfer-board.cjs";
import { createZip, transferBlocks } from "../shared/index.ts";
import { main as cli } from "../cli/main.ts";

function main(args, source, print = () => {}, diagnostic = () => {}) {
    return cli(args, source, print, diagnostic);
}

function workspace(context) {
    const dir = mkdtempSync(join(tmpdir(), "app-"));
    context.onTestFinished(() => rmSync(dir, { recursive: true, force: true }));
    return name => join(dir, name);
}

function board(address, productId = 0x4111) {
    return { vendorId: 0xcafe, bus: "1", address, productId };
}

function bulk(...responses) {
    const port = usbPort();
    port.packets = responses.map(chunk => Buffer.from(chunk));
    const binding = {
        port,
        boards: [board(1, 0x4011), board(5)],
        async getDevices() {
            return this.boards.map(details => ({
                ...port, ...details,
                async open() {
                    binding.path = `${this.bus}:${this.address}`;
                    binding.port = this;
                    await port.open.call(this);
                },
            }));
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
    await assert.rejects(main(["dump-flash", output], binding, undefined, line => { if (line.includes("Retrying")) logs.push(line); }), /CRC mismatch at 0x14010000/);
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
    await assert.rejects(main([...args, "--json"], locked), /--yes/);
    assert.equal(locked.path, undefined);
    await assert.rejects(main([...args, "--yes"], locked, () => {}), /--unlock/);
    assert.equal(locked.port.writes.length, 3);
    const previous = Buffer.alloc(65536, 255);
    const binding = bulk(version, layout, "crc deab7e4e\r\n", header(previous),
        ...Array(4).fill(previous.subarray(0, 16384)), "ok: unlocked: next command\r\n",
        "ready\r\n", "ok: wrote 65536 bytes at 0x14340000, crc 08be029c\r\n", "crc 08be029c\r\n");
    const backups = path("backups");
    await main([...args, "--yes", "--unlock", "--backup-dir", backups], binding);
    const files = readdirSync(backups);
    assert.equal(files.length, 1);
    assert.match(files[0], /^backup-0x14340000-.*\.bin$/);
    assert.deepEqual(readFileSync(join(backups, files[0])), previous);
    assert.deepEqual(binding.port.writes.map(chunk => chunk.length === 16384 ? Buffer.from(chunk) : Buffer.from(chunk).toString()),
        ["version\n", "flash-map\n", "crc 14340000\n", "read 14340000\n", "unlock\n", "program 14340000 08be029c\n",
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
    await assert.rejects(main(["start-app", "--json"], binding), /--yes/);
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
        await assert.rejects(main([command, "--json"], binding), /--yes/);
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

function snapshot() {
    const device = snapshotBoard(checksum);
    return { device, async getDevices() { return [device]; } };
}

test("USB v3 keeps leading zeros in bus IDs and bounds both bulk directions", async () => {
    const source = snapshot();
    const send = vi.spyOn(source.device, "transferOut");
    const receive = vi.spyOn(source.device, "transferIn");
    await assert.rejects(main(["--device", "1:3", "ping"], source), /No matching/);
    assert.equal(send.mock.calls.length, 0);
    await main(["ping", "--device", "01:3"], source, reply => assert.equal(reply, "pong"));
    assert.equal(send.mock.calls.length, 2);
    assert.equal(receive.mock.calls.length, 3);
    for (const [endpoint, , timeout] of [...send.mock.calls, ...receive.mock.calls]) {
        assert.equal(endpoint, 1);
        assert.equal(timeout, 25000);
    }
    assert.equal(source.device.opened, false);
});

test("read downloads a timestamped ZIP, reports partial snapshots and protects existing files", async context => {
    const path = workspace(context);
    const source = snapshot();
    const results = [];
    const errors = [];
    const run = (...flags) => main(["read", "--output-dir", path("."), "--json", "--quiet", ...flags],
        source, line => results.push(JSON.parse(line)), line => errors.push(line));
    assert.equal(await run(), 0);
    const [result] = results;
    assert.match(basename(result.path), /^read-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-\d{3}Z\.zip$/);
    assert.equal(result.variant, "2");
    assert.deepEqual(errors, []);
    const zip = readFileSync(result.path);
    assert.equal(zip.length, result.bytes);
    for (const name of ["flash", "firmware", "main-bootloader", "settings-2-decoded", "settings-2-processed"]) {
        assert.ok(zip.includes(name + ".bin"));
    }
    assert.equal(source.device.commands.filter(line => line.startsWith("read ")).length, 64);
    await assert.rejects(run("--output", result.path), /overwrite/);
    source.device.flash.fill(255, 0x1c0000, 0x1d0000);
    assert.equal(await run("-o", "partial.zip"), 2);
    assert.equal(results[1].path, path("partial.zip"));
    assert.match(errors[0], /Partial ZIP: Settings: .*empty/);
    assert.ok(readFileSync(results[1].path).includes("errors.txt"));
    assert.equal(source.device.opened, false);
});

test("settings identify and read select the layout and keep USB tracing off stdout", async context => {
    const path = workspace(context);
    const source = snapshot();
    const results = [];
    const logs = [];
    const run = (...flags) => main(["--json", "--verbose", "settings", ...flags], source,
        line => results.push(JSON.parse(line)), line => logs.push(line));
    await run("identify");
    assert.deepEqual(results, [{ variant: "2", addr: "141c0000", size: 64 }]);
    assert.ok(logs.includes("TX  read 141c0000"));
    logs.length = 0;
    await run("read", "--output-dir", path("."), "--quiet");
    assert.equal(logs.length, 0);
    assert.equal(results[1].files.length, 2);
    assert.equal(readFileSync(results[1].files[1].path)[0], 64);
    assert.deepEqual(source.device.commands.slice(-3), ["version", "read 141c0000", "dump-settings 2"]);
});

test("patch list works offline; an unmatched firmware cannot be modified", async context => {
    const source = snapshot();
    const lines = [];
    await main(["patch", "list", "--json"], source, line => lines.push(JSON.parse(line)));
    const { versions } = lines[0];
    assert.deepEqual(versions.map(item => item.version), ["3.8.1.24", "3.9.2.0", "3.10.1.25", "14.12.1.24"]);
    const byVersion = Object.fromEntries(versions.map(item => [item.version, item]));
    assert.deepEqual(byVersion["3.8.1.24"].aliases, { 1: "rate=32" });
    assert.deepEqual(byVersion["3.9.2.0"].aliases, { 5: "rate=18" });
    assert.deepEqual(byVersion["3.10.1.25"].aliases, {});
    assert.deepEqual(byVersion["3.10.1.25"].options.map(option => [option.key, option.choices.map(choice => choice.label)]),
        [["rate", ["14 fps", "18 fps"]], ["temp-every", ["~0.5 s", "~1 s"]]]);
    assert.deepEqual(byVersion["3.10.1.25"].variants.map(variant => [variant.key, variant.available]), [
        ["rate=14,temp-every=0.5s", true], ["rate=14,temp-every=1s", true],
        ["rate=18,temp-every=0.5s", true], ["rate=18,temp-every=1s", true],
    ]);
    assert.equal(byVersion["14.12.1.24"].variants.length, 8);
    assert.ok(byVersion["14.12.1.24"].variants.every(variant => variant.available && !("status" in variant) && !("tests" in variant)));
    const d9 = byVersion["3.10.1.25"].variants[2];
    assert.match(d9.description, /^A picture every 56\.4 ms \(17\.7 a second\) between temperature frames\. A temperature frame every 0\.5 s, from 1 of every 9 captures\. It is not shown: about 2\.0 fewer pictures a second\. Temperatures read about 0\.9 °C higher than stock\./);
    assert.match(byVersion["14.12.1.24"].variants[0].description, /every 0\.6 s, from 2 of every 16 captures.*about 3\.2 fewer/);
    const text = [];
    await main(["patch", "list"], source, line => text.push(line));
    assert.ok(text.includes("  Frame rate (stock: 7 fps): --rate 14 (14 fps) | --rate 18 (18 fps)"));
    assert.ok(text.includes("  Temperature frame every (stock: 0.6 s): --temp-every 0.5s (~0.5 s) | --temp-every 1s (~1 s)"));
    assert.ok(text.includes("  rate=14,temp-every=0.5s"));
    assert.match(byVersion["14.12.1.24"].variants[1].description, /every 1\.3 s, from 2 of every 32 captures\. It is not shown: about 1\.6 fewer pictures a second\.$/);
    assert.match(byVersion["14.12.1.24"].variants[4].description, /about 4\.0 fewer pictures a second\. Temperatures read about 0\.4 °C higher than stock\.$/);
    assert.match(byVersion["3.10.1.25"].variants[0].description, /about 2\.0 fewer pictures a second\.$/);
    assert.ok(!text.some(line => /Tested|tested|Note:|Measured|Stock capture timing|Shutter calibrations|about 7 ms/.test(line)));
    assert.ok(!text.some(line => line.includes("[xxsssScsssSSSxx]")));
    const letters = [];
    await main(["patch", "list", "--letters"], source, line => letters.push(line));
    assert.ok(letters.includes("      [xxsssScsssSSSxx] tTPPPPPPPPPPPPPP tTPPPPPPPPPPPPPP tTPPPPPPPPPPPPPP tTP"));
    assert.ok(letters.includes("      2.0 s: 43 P from 43, 4 T from 8 | shutter: 4 S from 10, 1 c, 4 x"));
    assert.ok(letters.includes("      [xxSSSxx] TPPPPPP TPPPPPP TPPPPPP TPPPPPP"));
    // 3.8.1.24 and 3.9.2.0: stock and the one variant each, with no temperature frame.
    assert.ok(letters.includes("      [xxsssScsssSSxx] " + Array(16).fill("pppP").join(" ")));
    assert.ok(letters.includes("      [xxsssScsssSSxx] " + Array(64).fill("P").join(" ")));
    assert.ok(letters.includes("      2.0 s: 16 P from 64 | shutter: 3 S from 9, 1 c, 4 x"));
    assert.ok(letters.includes("      [xxSxSxSxx] P " + Array(17).fill("xP").join(" ")));
    assert.ok(letters.includes("      [xxSxSxSxxx] " + Array(35).fill("P").join(" ")));
    assert.ok(letters.includes("      18 fps — shutter (10 captures) + 2.0 s (35 captures)"));
    assert.equal(source.device.commands.length, 0);
    await main(["patch", "identify", "--json"], source, line => lines.push(JSON.parse(line)));
    assert.equal(lines[1].state, "unknown");
    assert.match(lines[1].digest, /^[0-9a-f]{64}$/);
    for (const args of [["apply", "1"], ["apply", "--rate", "18"], ["restore"], ["revert", "1"]]) {
        await assert.rejects(main(["patch", ...args, "-y"], source), /does not match any known firmware/);
    }
    assert.ok(source.device.commands.every(line => ["version", "read 14030000", "dump-firmware"].includes(line)));
    const zip = workspace(context)("read.zip");
    writeFileSync(zip, new Uint8Array(await createZip([["flash.bin", new Uint8Array(16)], ["firmware.bin", new Uint8Array(512)]]).arrayBuffer()));
    await assert.rejects(main(["patch", "plain", zip, "rate=18"], source), /not a known firmware version/);
});

test("write-all previews changed blocks while skipping the active app and never writes on dry run", async context => {
    const path = workspace(context);
    const source = snapshot();
    const input = source.device.flash.slice();
    for (const offset of [0, 0x30000, 0x3e0000]) input[offset] ^= 1;
    writeFileSync(path("flash.bin"), input);
    const lines = [];
    await main(["flash", "write-all", path("flash.bin"), "--dry-run", "--yes", "--json",
        "--backup-dir", path("backup")], source, line => lines.push(JSON.parse(line)));
    assert.deepEqual(lines, [{ status: "dry-run", change: { count: 2, active: "143e0000", boot: ["14000000"] } }]);
    assert.ok(!existsSync(path("backup")));
    assert.equal(source.device.commands.length, 66);
    assert.ok(!source.device.commands.some(line => /^(unlock|program)/.test(line)));
});

test("failed backup stops a confirmed write before unlocking or programming", async context => {
    const path = workspace(context);
    const source = snapshot();
    writeFileSync(path("block.bin"), Buffer.alloc(65536, 98));
    await assert.rejects(main(["flash", "write", "0", path("block.bin"), "--yes", "--unlock",
        "--backup-dir", path("block.bin")], source), /EEXIST|ENOTDIR/);
    assert.deepEqual(source.device.commands, ["version", "flash-map", "crc 14000000", "read 14000000"]);
    assert.equal(source.device.opened, false);
});

test("image and settings writes require an explicit input format and honor dry-run", async context => {
    const path = workspace(context);
    const source = snapshot();
    const input = path("encoded.bin");
    const args = ["image", "write", "firmware-2", input, "--yes"];
    await assert.rejects(main(args, source), /exactly one/);
    await assert.rejects(main([...args, "--encoded", "--plaintext"], source), /exactly one/);
    await assert.rejects(main(["settings", "write", input, "--encoded", "--yes"], source), /variant/);
    assert.equal(source.device.commands.length, 0);
    writeFileSync(input, Buffer.alloc(528, 98));
    await main([...args, "--encoded", "--dry-run"], source);
    assert.deepEqual(source.device.commands, ["version", "flash-map", "crc 14050000"]);
    writeFileSync(input, source.device.flash.slice(0x1c0000, 0x1d0000));
    const results = [];
    await main(["settings", "write", input, "--variant", "2", "--encoded", "--yes", "--json"],
        source, line => results.push(JSON.parse(line)));
    assert.deepEqual(results, [{ status: "unchanged" }]);
    assert.deepEqual(source.device.commands.slice(-3), ["version", "flash-map", "crc 141c0000"]);
});

test("grouped bootloader and reset dry runs check identity but do not send state-changing commands", async () => {
    for (const args of [["bootloader", "start-app"], ["reset"]]) {
        const binding = bulk("bootloader-app 0.4\r\n");
        binding.boards = [board(9, 0x4101)];
        await main([...args, "--dry-run", "--yes"], binding);
        assert.deepEqual(binding.port.writes.map(bytes => Buffer.from(bytes).toString()), ["version\n"]);
        assert.equal(binding.port.opened, false);
    }
});

test("test previews the default packets without USB access", async () => {
    const source = { getDevices: () => assert.fail("Unexpected USB discovery") };
    const lines = [];
    await main(["test", "--dry-run"], source, line => lines.push(line));
    assert.deepEqual(lines, ["m0", "ack", "m2"].map((tag, i) => tag + " " + expectedTransfers.at(-3 + i)));
});

test("test uses the browser exchange and watches only the selected USB device", async () => {
    const other = board(7);
    const port = transferBoard({ ...usbPort(), ...board(3, 0x1234) }, () => { source.getDevices = async () => [other]; }, transferBlocks);
    const source = { getDevices: async () => [port, other] };
    const lines = [];
    await main(["list", "--all"], source, line => lines.push(line));
    assert.deepEqual(lines, ["1:3\tcafe:1234\tother", "1:7\tcafe:4111\tapp"]);
    await assert.rejects(main(["test"], source), /Multiple USB/);
    await assert.rejects(main(["test", "--device", "1:3", "--pid", "0x4111"], source), /No matching/);
    assert.deepEqual(port.writes, []);
    await main(["test", "--device", "1:3", "--vid", "0xcafe", "--pid", "0x1234", "--json"], source,
        line => assert.deepEqual(JSON.parse(line), {
            status: "finished", address: "1:3", outcome: "bootloader", disconnected: true,
            matched: ["bootloader-app", "app-10", "app-11"], flashed: [],
        }));
    assert.deepEqual(port.writes, expectedTransfers);
    assert.deepEqual(port.claims, [0]);
    assert.equal(port.opened, false);
});

test("test closes the port on timeout without queuing overlapping reads", async () => {
    const port = transferBoard({ ...usbPort(), ...board(3) }, () => {}, transferBlocks);
    port.transferIn = vi.fn(() => new Promise(() => {}));
    vi.useFakeTimers();
    try {
        const result = assert.rejects(main(["test", "--vid", "0xcafe"], { getDevices: async () => [port] }), /timed out/);
        await vi.runAllTimersAsync();
        await result;
        assert.equal(port.transferIn.mock.calls.length, 1);
        assert.equal(port.opened, false);
    } finally {
        vi.useRealTimers();
    }
});
