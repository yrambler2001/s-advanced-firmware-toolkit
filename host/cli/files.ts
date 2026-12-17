import { existsSync, mkdirSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";
import { createInterface } from "node:readline/promises";
import { timestamp, type BinaryFile, type BlockWrite, type BootloaderBackup, type FlashWrite, type ImageWrite } from "../shared/index.ts";

export interface Options {
    device?: string;
    yes?: boolean;
    unlock?: boolean;
    dryRun?: boolean;
    backupDir: string;
    outputDir: string;
    json?: boolean;
    quiet?: boolean;
    verbose?: boolean;
    list?: boolean;
}

export function outputs(directory: string, ...names: string[]) {
    const paths = names.map(name => resolve(directory, name));
    if (new Set(paths).size !== paths.length) throw new Error("Choose distinct output paths.");
    for (const path of paths) {
        if (existsSync(path)) throw new Error(`Refusing to overwrite ${path}`);
    }
    return paths;
}

export function save(directory: string, files: BinaryFile[], paths?: string[]) {
    const stamp = timestamp();
    paths ??= outputs(directory, ...files.map(([name]) => `${name}-${stamp}.bin`));
    if (paths.length !== files.length) throw new Error("Wrong number of output paths.");
    mkdirSync(directory, { recursive: true });
    return files.map(([, data], index) => {
        const path = paths[index];
        writeFileSync(path, data, { flag: "wx", mode: 0o600, flush: true });
        return { path, bytes: data.length };
    });
}

export function requireConsent(options: Options) {
    if (!options.dryRun && !options.yes && (!process.stdin.isTTY || !process.stderr.isTTY || options.json)) {
        throw new Error("Run with --yes to confirm this operation.");
    }
}

export async function approve(options: Options, detail: string) {
    if (options.dryRun) return false;
    if (options.yes) return true;
    const prompt = createInterface({ input: process.stdin, output: process.stderr });
    try {
        const answer = await prompt.question(detail + "\nProceed? [y/N] ");
        if (!/^y(es)?$/i.test(answer.trim())) throw new Error("Cancelled. No changes made.");
        return true;
    } finally {
        prompt.close();
    }
}

type Change = BlockWrite | ImageWrite | BootloaderBackup | FlashWrite;

export function writeReview(options: Options, label: string, log: (message: string) => void) {
    let change: Change | undefined;
    let backup: string | undefined;
    let summary = "Already matches. No changes needed.";

    async function confirm(details: Change) {
        change = details;
        const boot = "active" in details ? details.boot : "boot" in details && details.boot ? [details.addr] : [];
        if (boot.length && !options.unlock && !options.dryRun) {
            throw new Error("Boot blocks require --unlock. A bad write can disable USB recovery.");
        }
        summary = "active" in details
            ? `Replace ${details.count} changed blocks (including erased data). Skip running app at 0x${details.active}.`
            : `Replace 64 KiB at 0x${details.addr}, CRC ${details.crc}.`;
        if ("source" in details) summary += ` Copy from 0x${details.source}; this may replace a factory backup with a jump stub.`;
        if ("trailer" in details && details.trailer) summary += ` Add ${details.trailer} trailer with reference metadata.`;
        if (boot.length) summary += ` Boot blocks: ${boot.map(addr => "0x" + addr).join(", ")}. USB recovery may be lost.`;
        return approve(options, `${label}\n${summary}\nBackup directory: ${resolve(options.backupDir)}. Keep power connected.`);
    }

    function saveBackup(file: BinaryFile) {
        if (!change || options.dryRun) throw new Error("Unexpected write attempt.");
        backup = save(options.backupDir, [file])[0].path;
        log("Backup saved: " + backup);
    }

    function result() {
        const status = !change ? "unchanged" : options.dryRun ? "dry-run" : "verified";
        const message = options.dryRun ? "Dry run: " + summary + " No flash modified."
            : backup ? `Verified. Backup: ${backup}` : summary;
        return { message, data: { status, change, backup } };
    }

    return { confirm, saveBackup, result };
}
