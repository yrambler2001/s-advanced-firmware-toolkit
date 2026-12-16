#!/usr/bin/env node
"use strict";

const { existsSync, openAsBlob, writeFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { parseArgs } = require("node:util");
const { App11, vendorId, productId, flashAddress } = require("./app-11/serial.js");

const usage = `Usage: npm run --silent app -- [--port PATH] COMMAND [ARGS]
       npm run --silent app -- --list

  ping | version | uptime | help | jtag-status | status
  echo TEXT
  dump-firmware OUTPUT
  dump-bootloader OUTPUT             Decode backed-up bootloader (0x143f0000)
  dump-main-bootloader OUTPUT        Decode main bootloader (0x14000000, app 0.3+)
  dump-settings 1|2 DECODED_OUTPUT PROCESSED_OUTPUT
  encode-firmware INPUT OUTPUT
  encode-bootloader INPUT OUTPUT
  encode-update INPUT OUTPUT
  encode-settings 1|2 INPUT OUTPUT
  flash-map
  dump-flash OUTPUT                  Read all 64 blocks into one 4 MiB file
  read ADDR OUTPUT
  crc ADDR
  write ADDR INPUT --yes [--unlock]   Replace exactly one 64 KiB block
  boot-firmware --yes
  reset --yes

  -p, --port PATH   Use a specific serial port instead of detecting cafe:4011
  -l, --list        List serial ports without opening them
  -y, --yes         Confirm flash write, boot or reset
      --unlock      Also allow a boot block write (can disable USB recovery)
  -h, --help        Show this help without a device

ADDR is a hex offset 0x000000..0x3f0000 or CPU address 0x14000000..0x143f0000
aligned to 0x10000. The running app block is read-only.
Start the app first. Output files must not already exist.`;

class NodeSerialTransport {
    constructor(binding, path) {
        this.binding = binding;
        this.path = path;
        this.buffer = Buffer.alloc(16384);
    }

    async open() {
        // The serial API requires baudRate, but the app ignores it.
        // USB bulk transfers handle backpressure; DTR signals a connected host.
        this.port = await this.binding.open({ path: this.path, baudRate: 9600 });
        await this.port.set({ dtr: true, rts: false });
    }

    async read() {
        const { bytesRead } = await this.port.read(this.buffer, 0, this.buffer.length);
        if (!bytesRead) throw new Error("Device disconnected during transfer.");
        return this.buffer.subarray(0, bytesRead);
    }

    write(bytes) {
        return this.port.write(Buffer.from(bytes));
    }

    async close() {
        if (this.port?.isOpen) await this.port.close();
    }
}

async function detectPort(binding) {
    const matches = (await binding.list()).filter(port =>
        parseInt(port.vendorId, 16) === vendorId && parseInt(port.productId, 16) === productId);
    if (!matches.length) throw new Error("No app device (cafe:4011) found. Start the app or specify --port PATH.");
    if (matches.length > 1) {
        throw new Error("Multiple app devices. Use --port with one of: " + matches.map(port => port.path).join(", "));
    }
    return matches[0].path;
}

function parseCommand([command, ...args], confirmed) {
    if (command === "echo") return { text: [command, ...args].join(" ") };
    if (["ping", "version", "uptime", "help", "jtag-status", "status", "reset", "boot-firmware", "flash-map"].includes(command)) {
        if (args.length) throw new Error(`${command} takes no arguments.`);
        if (!confirmed && ["reset", "boot-firmware"].includes(command)) {
            throw new Error(`Run ${command} with --yes to confirm disconnection.`);
        }
        return { text: command };
    }
    if (["read", "crc", "write", "program"].includes(command)) {
        if (args.length !== (command === "crc" ? 1 : 2)) throw new Error("Use --help for flash command usage.");
        const addr = flashAddress(args[0]);
        if (command === "crc") return { addr };
        if (command === "read") {
            const path = resolve(args[1]);
            if (existsSync(path)) throw new Error(`Refusing to overwrite ${path}`);
            return { addr, outputs: [path] };
        }
        if (!confirmed) throw new Error(`Run with --yes to confirm replacing the flash block at 0x${addr}.`);
        return { addr, input: args[1] };
    }
    const match = /^(dump|encode)-(firmware|bootloader|main-bootloader|update|settings|flash)$/.exec(command);
    if (!match || command === "dump-update" || command === "encode-flash" || command === "encode-main-bootloader") {
        throw new Error("Unknown command. Use --help for usage.");
    }
    const settings = match[2] === "settings";
    const target = settings ? args.shift() : match[2];
    if (settings && !["1", "2"].includes(target)) throw new Error("Settings variant must be 1 or 2.");
    const encode = match[1] === "encode";
    if (args.length !== (encode || settings ? 2 : 1)) {
        throw new Error(`Wrong number of file paths for ${command}. Use --help for usage.`);
    }
    const input = encode ? args.shift() : null;
    const outputs = args.map(path => resolve(path));
    if (new Set(outputs).size !== outputs.length) throw new Error("Choose distinct output paths.");
    for (const path of outputs) {
        if (existsSync(path)) throw new Error(`Refusing to overwrite ${path}`);
    }
    return { target, input, outputs };
}

async function main(args, binding, print = console.log) {
    const { values, positionals } = parseArgs({
        args, allowPositionals: true,
        options: {
            port: { type: "string", short: "p" },
            list: { type: "boolean", short: "l" },
            yes: { type: "boolean", short: "y" },
            unlock: { type: "boolean" },
            help: { type: "boolean", short: "h" },
        },
    });
    if (values.help || (!values.list && !positionals.length)) return print(usage);
    const command = values.list ? null : parseCommand(positionals, values.yes);
    binding ??= require("@serialport/bindings-cpp").autoDetect();
    if (values.list) {
        for (const port of await binding.list()) {
            print(`${port.path}\t${port.vendorId ?? "----"}:${port.productId ?? "----"}`);
        }
        return;
    }
    const input = command.input == null ? null : await openAsBlob(command.input);
    const transport = new NodeSerialTransport(binding, values.port ?? await detectPort(binding));
    let showReplies = false;
    const device = new App11(transport, (kind, line) => {
        if (showReplies && (kind === "rx" || kind === "sys")) print(line);
    }, () => {});
    try {
        const version = await device.open();
        if (command.text === "version") return print(version);
        if (command.text) {
            showReplies = true;
            await device.command(command.text);
            return;
        }
        if (command.addr && input) {
            showReplies = true;
            await device.writeBlock(command.addr, input, ({ boot }) => {
                if (boot && !values.unlock) throw new Error("Boot block: also pass --unlock. A bad write can disable USB recovery.");
                return true;
            });
            return;
        }
        if (command.addr && !command.outputs) return print("crc " + await device.blockCrc(command.addr));
        const files = command.addr ? await device.readBlock(command.addr)
            : input ? await device.encode(command.target, input) : await device.dump(command.target);
        for (const [index, [, data]] of files.entries()) {
            const path = command.outputs[index];
            writeFileSync(path, data, { flag: "wx" });
            print(`${path} (${data.length} bytes)`);
        }
    } finally {
        await device.close();
    }
}

if (require.main === module) {
    main(process.argv.slice(2)).catch(error => {
        console.error(`app: ${error.message}`);
        process.exitCode = 1;
    });
}

module.exports = { main };
