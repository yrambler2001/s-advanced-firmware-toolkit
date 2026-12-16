#!/usr/bin/env node
"use strict";

const { existsSync, openAsBlob, writeFileSync } = require("node:fs");
const { resolve } = require("node:path");
const { parseArgs } = require("node:util");
const { App11, Bootloader, WebUSBTransport, vendorId, productId, bootloaderProductId, flashAddress } = require("./app-11/usb.js");

const usage = `Device console by yrambler2001

Usage: npm run --silent app -- [--device BUS:ADDRESS] COMMAND [ARGS]
       npm run --silent app -- --list

  ping | version | uptime | help | jtag-status | status
  echo TEXT
  dump-firmware OUTPUT
  dump-bootloader OUTPUT             Decode backed-up bootloader (0x143f0000)
  dump-main-bootloader OUTPUT        Decode main bootloader (0x14000000)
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

  flashinfo | start-app --yes         Bootloader only

  -d, --device BUS:ADDRESS  Select a specific USB device from --list
  -l, --list                List USB bootloaders and apps without opening them
  -y, --yes         Confirm flash write, boot or reset
      --unlock      Also allow a boot block write (can disable USB recovery)
  -h, --help        Show this help without a device

ADDR is a hex offset 0x000000..0x3f0000 or CPU address 0x14000000..0x143f0000
aligned to 0x10000. The running app block is read-only.
Output files must not already exist.`;

function devices(binding) {
    return binding.getDeviceList().filter(({ deviceDescriptor: descriptor }) =>
        descriptor.idVendor === vendorId && [productId, bootloaderProductId].includes(descriptor.idProduct));
}

function address(device) {
    return `${device.busNumber}:${device.deviceAddress}`;
}

function parseCommand([command, ...args], confirmed) {
    if (command === "echo") return { text: [command, ...args].join(" ") };
    if (["ping", "version", "uptime", "help", "jtag-status", "status", "reset", "boot-firmware", "flash-map", "flashinfo", "start-app"].includes(command)) {
        if (args.length) throw new Error(`${command} takes no arguments.`);
        if (!confirmed && ["reset", "boot-firmware", "start-app"].includes(command)) {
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
            device: { type: "string", short: "d" },
            list: { type: "boolean", short: "l" },
            yes: { type: "boolean", short: "y" },
            unlock: { type: "boolean" },
            help: { type: "boolean", short: "h" },
        },
    });
    if (values.help || (!values.list && !positionals.length)) return print(usage);
    const command = values.list ? null : parseCommand(positionals, values.yes);
    binding ??= require("usb");
    const boards = devices(binding);
    if (values.list) {
        for (const board of boards) {
            const pid = board.deviceDescriptor.idProduct;
            print(`${address(board)}\tcafe:${pid.toString(16)}\t${pid === productId ? "app" : "bootloader"}`);
        }
        return;
    }
    const bootOnly = ["start-app", "flashinfo"].includes(command.text);
    const either = ["ping", "version", "uptime", "help", "reset", "echo"].includes(positionals[0]) ||
        (command.addr && !command.input) || command.target === "flash";
    const matches = boards.filter(board => (!values.device || values.device === address(board)) &&
        (either || board.deviceDescriptor.idProduct === (bootOnly ? bootloaderProductId : productId)));
    if (!matches.length) throw new Error("No matching USB device. Check --list and the installed firmware.");
    if (matches.length > 1) throw new Error("Multiple USB devices. Use --device with one of: " + matches.map(address).join(", "));
    const input = command.input == null ? null : await openAsBlob(command.input);
    const board = matches[0];
    const port = await binding.WebUSBDevice.createInstance(board, false);
    const transport = new WebUSBTransport(port, () => {
        for (const endpoint of board.interface(0).endpoints) endpoint.timeout = 25000;
    });
    const Session = board.deviceDescriptor.idProduct === bootloaderProductId ? Bootloader : App11;
    let showReplies = false;
    const device = new Session(transport, (kind, line) => {
        if (kind === "sys" || (showReplies && kind === "rx")) print(line);
    }, () => {});
    try {
        const version = await device.open();
        if (command.text === "version") return print(version);
        if (command.text) {
            showReplies = true;
            if (command.text === "start-app") await device.startApp();
            else await device.command(command.text);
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
        const files = command.target === "flash" ? [["flash", await device.readFlash()]]
            : command.addr ? await device.readBlock(command.addr)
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
