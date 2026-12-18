import { openAsBlob } from "node:fs";
import { Argument, Command, CommanderError, Option } from "commander";
import {
    App11, Bootloader, createZip, errorMessage, flashAddress, imageTargets, patchMap, patchNames,
    previewTransferTest, runTransferTest, temperatureText, timestamp, transferVendorId, vendorId,
    type BinaryFile, type ImageFormat, type Log,
} from "../shared/index.ts";
import { address, allDevices, devices, mode, selectBoard, transport, type DeviceSource, type Mode } from "./devices.ts";
import { approve, outputs, requireConsent, save, writeReview, type Options } from "./files.ts";

type Print = (line: string) => void;
type Session = App11 | Bootloader;
type FormatFlags = { plaintext?: boolean; encoded?: boolean };

function format(flags: FormatFlags): ImageFormat {
    if (!!flags.plaintext === !!flags.encoded) throw new Error("Choose exactly one of --plaintext or --encoded.");
    return flags.plaintext ? "plaintext" : "encoded";
}

function variantOption(required = false) {
    return new Option("--variant <number>", "settings layout").choices(["1", "2"]).makeOptionMandatory(required);
}

export async function main(args: string[], source?: DeviceSource, print: Print = console.log, diagnostic: Print = console.error) {
    let exitCode = 0;
    const program = new Command().name("app").description("Device console by yrambler2001")
        .configureHelp({ showGlobalOptions: true })
        .configureOutput({ writeOut: line => print(line.trimEnd()), writeErr: () => {} })
        .exitOverride().helpCommand(false)
        .option("-d, --device <bus:address>", "choose a board from app list")
        .option("-l, --list", "list USB devices")
        .option("-y, --yes", "confirm writes, reset and boot without prompting")
        .option("--unlock", "also permit boot block changes (can disable USB recovery)")
        .option("--dry-run", "review changes without writing flash, booting or resetting")
        .option("--backup-dir <path>", "directory for automatic pre-write backups", ".")
        .option("--output-dir <path>", "directory for downloaded files", ".")
        .option("--json", "emit one JSON result on stdout")
        .option("--verbose", "trace USB traffic on stderr")
        .option("--quiet", "suppress progress and trace output")
        .addHelpText("after", "\nUse app <group> --help for subcommands; app help queries the device.");
    const options = () => program.opts<Options>();
    const output = (message: string, data: unknown) => {
        if (options().json) print(JSON.stringify(data));
        else if (message) message.split("\n").forEach(line => print(line));
    };
    const progress = (line: string) => {
        if (!options().quiet) diagnostic(line);
    };

    async function list({ all = false } = {}) {
        const vendors = new Set([transferVendorId, vendorId]);
        const found = all
            ? (await allDevices(source)).filter(board => vendors.has(board.vendorId))
            : await devices(source);
        const boards = found.map(board => ({
            address: address(board), id: `${board.vendorId.toString(16)}:${board.productId.toString(16)}`, mode: mode(board),
        }));
        output(boards.map(board => `${board.address}\t${board.id}\t${board.mode}`).join("\n"), boards);
    }

    async function run(required: Mode, operation: (session: Session, replies: string[]) => Promise<void>) {
        const board = selectBoard(await devices(source), required, options().device);
        const replies: string[] = [];
        const log: Log = (kind, line) => {
            if (kind === "tx") replies.length = 0;
            if (kind === "rx") replies.push(line);
            if (kind === "sys" || options().verbose) progress(`${kind.toUpperCase()}  ${line}`);
        };
        const Device = mode(board) === "app" ? App11 : Bootloader;
        const session = new Device(transport(board), log);
        try {
            await session.open();
            await operation(session, replies);
        } finally {
            await session.close();
        }
    }

    function app(operation: (session: App11) => Promise<void>) {
        return run("app", async session => {
            if (!(session instanceof App11)) throw new Error("Expected the app.");
            await operation(session);
        });
    }

    function command(text: string, required: Mode = "either", changesState = false) {
        if (changesState) requireConsent(options());
        return run(required, async (session, replies) => {
            if (changesState && !await approve(options(), `${text} will disconnect USB.`)) {
                output(`Dry run: ${text} not sent.`, { status: "dry-run", command: text });
                return;
            }
            if (text !== "version") {
                if (text === "start-app" && session instanceof Bootloader) await session.startApp();
                else await session.command(text);
            }
            output(replies.join("\n"), { replies });
        });
    }

    function download(names: string[], operation: (session: Session) => Promise<BinaryFile[]>, required: Mode = "app") {
        const directory = options().outputDir;
        const paths = names.length ? outputs(directory, ...names) : undefined;
        return run(required, async session => {
            const files = save(directory, await operation(session), paths);
            output(files.map(file => `${file.path} (${file.bytes} bytes)`).join("\n"), { files });
        });
    }

    function write(label: string, operation: (session: App11, review: ReturnType<typeof writeReview>) => Promise<unknown>) {
        requireConsent(options());
        return app(async session => {
            const review = writeReview(options(), label, progress);
            await operation(session, review);
            const { message, data } = review.result();
            output(message, data);
        });
    }

    program.command("list").description("list USB bootloaders and apps")
        .option("--all", "include 289d devices for the transfer test").action(list);
    program.command("test").description("check and stage the embedded boot images, then run the transfer exchange")
        .option("--vid <id>", "filter by USB vendor ID (decimal or 0x-prefixed hex)", Number)
        .option("--pid <id>", "filter by USB product ID (decimal or 0x-prefixed hex)", Number)
        .option("--wait <seconds>", "time to watch for device departure after m2", Number, 40)
        .option("--dry", "preview packets without accessing USB (same as --dry-run)")
        .action(async ({ vid, pid, wait, dry }: { vid?: number; pid?: number; wait: number; dry?: boolean }) => {
            if (dry || options().dryRun) {
                const entries = Object.entries(previewTransferTest())
                    .map(([name, bytes]) => [name, Buffer.from(bytes).toString("hex")]);
                output(entries.map(pair => pair.join(" ")).join("\n"), { status: "dry-run", packets: Object.fromEntries(entries) });
                return;
            }
            const defaultVendors = new Set([transferVendorId, vendorId]);
            const candidates = (await allDevices(source)).filter(board =>
                (vid === undefined ? defaultVendors.has(board.vendorId) : board.vendorId === vid) &&
                (pid === undefined || board.productId === pid));
            const board = selectBoard(candidates, "either", options().device);
            const target = address(board);
            const result = await runTransferTest(board, {
                waitSeconds: wait,
                isConnected: async () => (await allDevices(source)).some(other =>
                    other.vendorId === board.vendorId && other.productId === board.productId),
                reconnect: async previous => (await allDevices(source)).find(other =>
                    other.vendorId === board.vendorId && other.productId === board.productId && other !== previous) ?? null,
                log(kind, line) {
                    if (kind === "sys" || options().verbose) progress(`${kind.toUpperCase()}  ${line}`);
                },
            });
            const message = result.outcome === "bootloader"
                ? "USB test finished. Device left the bus for the bootloader."
                : result.outcome === "rebooted"
                    ? "USB test finished. Device returned as the previous firmware."
                    : "USB test finished. Device stayed connected.";
            output(message, { status: "finished", address: target, ...result });
        });
    for (const text of ["ping", "version", "uptime", "help", "jtag-status", "status", "reset", "boot-firmware"]) {
        const required = ["jtag-status", "status", "boot-firmware"].includes(text) ? "app" : "either";
        program.command(text).action(() => command(text, required, text === "reset" || text === "boot-firmware"));
    }
    program.command("echo <text...>").action((words: string[]) => command("echo " + words.join(" ")));

    function readBlock(addr: string, path: string) {
        const target = flashAddress(addr);
        return download([path], session => session.readBlock(target), "either");
    }
    program.command("read [address] [file]").description("save a timestamped ZIP snapshot, or read one raw block")
        .option("-o, --output <path>", "explicit ZIP filename")
        .action(async (addr: string | undefined, path: string | undefined, flags: { output?: string }) => {
            if (addr !== undefined) {
                if (!path || flags.output) throw new Error("Use read ADDRESS FILE for a block, or read --output FILE for a ZIP.");
                return readBlock(addr, path);
            }
            const directory = options().outputDir;
            const paths = flags.output ? outputs(directory, flags.output) : undefined;
            await app(async session => {
                const date = new Date();
                const { files, errors, variant, plain } = await session.readSnapshot(progress);
                const zip = createZip(files, date);
                const prefix = errors.length ? "read-partial" : "read";
                const result = save(directory, [[prefix, new Uint8Array(await zip.arrayBuffer())]],
                    paths ?? outputs(directory, `${prefix}-${timestamp(date)}.zip`))[0];
                if (errors.length) {
                    exitCode = 2;
                    diagnostic("Partial ZIP: " + errors.join("; "));
                }
                output(`${result.path} (${result.bytes} bytes)\n${plain.text}`, { ...result, variant, errors, plain: plain.text });
            });
        });

    const legacy = (name: string) => program.command(name, { hidden: true });
    const flash = program.command("flash").description("raw flash, 64 KiB-aligned hex offsets or CPU addresses");
    const map = () => app(async session => {
        const layout = await session.flashMap();
        output(`active ${layout.active} boot ${layout.boot.join(" ")}`, layout);
    });
    function crc(value: string) {
        const addr = flashAddress(value);
        return run("either", async session => {
            const crc = await session.blockCrc(addr);
            output("crc " + crc, { addr, crc });
        });
    }
    const readAll = (path: string) => download([path], async session => [["flash", await session.readFlash(progress)]], "either");
    function writeBlock(value: string, path: string) {
        const addr = flashAddress(value);
        return write(`Write ${path}`, async (session, review) =>
            session.writeBlock(addr, await openAsBlob(path), review.confirm, review.saveBackup));
    }
    flash.command("map").action(map);
    flash.command("read <address> <file>").action(readBlock);
    flash.command("crc <address>").action(crc);
    flash.command("read-all <file>").action(readAll);
    flash.command("write <address> <file>").action(writeBlock);
    flash.command("write-all <file>").description("restore changed blocks except the running app")
        .action((path: string) => write(`Restore ${path}`, async (session, review) =>
            session.writeFlash(await openAsBlob(path), review.confirm, review.saveBackup, progress)));
    legacy("flash-map").action(map);
    legacy("crc <address>").action(crc);
    legacy("dump-flash <file>").action(readAll);
    legacy("write <address> <file>").alias("program").action(writeBlock);

    function dump(target: string | undefined, names: string[]) {
        return download(names, async session => {
            if (!(session instanceof App11)) throw new Error("Expected the app.");
            return session.dump(target ?? await session.identifySettings());
        });
    }
    function encode(target: string, path: string, destination?: string) {
        return download(destination ? [destination] : [], async session => {
            if (!(session instanceof App11)) throw new Error("Expected the app.");
            return session.encode(target, await openAsBlob(path));
        });
    }
    function writeImage(target: string, path: string, flags: FormatFlags) {
        const encoding = format(flags);
        return write(`Write ${encoding} ${path} to ${imageTargets[target].name}`, async (session, review) =>
            session.writeImage(target, await openAsBlob(path), encoding, review.confirm, review.saveBackup));
    }
    const image = program.command("image").description("decoded images, encoders and bootloader backup");
    const readable = ["firmware", "main-bootloader", "bootloader"];
    const encoders = ["firmware", "update", "bootloader"];
    const destinations = Object.keys(imageTargets).filter(target => imageTargets[target].magic);
    image.command("read").addArgument(new Argument("<target>", "image to decode").choices(readable)).argument("<output>")
        .action((target: string, path: string) => dump(target, [path]));
    image.command("encode").addArgument(new Argument("<target>", "image to encode").choices(encoders)).arguments("<input> <output>").action(encode);
    image.command("write").addArgument(new Argument("<target>", "destination").choices(destinations)).argument("<input>")
        .option("--plaintext", "encode on device").option("--encoded", "use encoded image or block").action(writeImage);
    image.command("backup-bootloader").description("copy the main block over the backed-up bootloader")
        .action(() => write("Back up bootloader", (session, review) =>
            session.backupBootloader(review.confirm, review.saveBackup)));
    for (const target of readable) legacy("dump-" + target + " <output>").action((path: string) => dump(target, [path]));
    for (const target of encoders) legacy("encode-" + target + " <input> <output>")
        .action((path: string, destination: string) => encode(target, path, destination));

    const settings = program.command("settings").description(`settings at 0x${imageTargets["1"].addr}`);
    settings.command("identify").action(() => app(async session => {
        const variant = await session.identifySettings();
        const { addr, size } = imageTargets[variant];
        output(`Variant ${variant} · ${size} bytes · 0x${addr}`, { variant, addr, size });
    }));
    settings.command("read [decoded] [processed]").addOption(variantOption())
        .action((decoded: string | undefined, processed: string | undefined, flags: { variant?: string }) => {
            if (!!decoded !== !!processed) throw new Error("Supply both settings paths or neither.");
            return dump(flags.variant, decoded && processed ? [decoded, processed] : []);
        });
    settings.command("encode <input> [output]").addOption(variantOption(true))
        .action((path: string, destination: string | undefined, flags: { variant: string }) => encode(flags.variant, path, destination));
    settings.command("write <input>").addOption(variantOption(true))
        .option("--plaintext", "encode decoded pages").option("--encoded", "use a full encoded settings block")
        .action((path: string, flags: FormatFlags & { variant: string }) => writeImage(flags.variant, path, flags));
    legacy("dump-settings").addArgument(new Argument("<variant>").choices(["1", "2"])).arguments("<decoded> <processed>")
        .action((variant: string, decoded: string, processed: string) => dump(variant, [decoded, processed]));
    legacy("encode-settings").addArgument(new Argument("<variant>").choices(["1", "2"])).arguments("<input> <output>").action(encode);

    const patches = program.command("patch").description("verified Firmware 1 changes");
    patches.command("list").action(() => output(Object.entries(patchNames).map(([id, name]) =>
        [id, name, temperatureText(patchMap[id])].filter(Boolean).join("\t")).join("\n"), patchNames));
    patches.command("identify").action(() => app(async session => {
        const { id, patched, length, digest } = await session.identifyFirmware(patchMap);
        const state = id ? patched ? "patched" : "stock" : "unknown";
        const name = id && patchNames[id];
        output(`Firmware 1 · ${length} bytes · SHA-256 ${digest}\n${name ?? "No match"} · ${state}`,
            { id, name, state, digest, length });
    }));
    for (const action of ["apply", "revert"]) {
        patches.command(action).addArgument(new Argument("<id>", "patch from app patch list").choices(Object.keys(patchMap)))
            .action((id: string) => write(`${action} ${patchNames[id]}`, (session, review) =>
                session.changeFirmwarePatch(patchMap, id, action === "revert", review.confirm, review.saveBackup)));
    }

    const boot = program.command("bootloader").description("USB bootloader commands");
    const info = () => command("flashinfo", "bootloader");
    const start = () => command("start-app", "bootloader", true);
    boot.command("info").action(info);
    boot.command("start-app").action(start);
    legacy("flashinfo").action(info);
    legacy("start-app").action(start);

    program.hook("preAction", (_, action) => {
        if (action !== program && options().list) throw new Error("Use --list without a command.");
    });
    for (const group of [program, flash, image, settings, patches, boot]) {
        group.allowExcessArguments().action(async () => {
            if (group.args.length) throw new Error(`Unknown command '${group.args[0]}'. Use --help for usage.`);
            if (options().list) await list();
            else group.outputHelp();
        });
    }
    try {
        await program.parseAsync(args, { from: "user" });
    } catch (error) {
        if (!(error instanceof CommanderError) || error.exitCode !== 0) throw error;
    }
    return exitCode;
}

if (import.meta.main) {
    main(process.argv.slice(2)).then(code => { process.exitCode = code; }).catch(error => {
        console.error("app: " + errorMessage(error));
        process.exitCode = 1;
    });
}
