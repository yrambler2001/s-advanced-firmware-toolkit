/* ==================================================================== *
 * npm run patch-lock -- <directory> [--check]
 *
 * Writes host/shared/patch-lock.json from host/shared/patch-options.json and the stock decrypted firmware
 * images in <directory> (any file names: each is matched by its SHA-256; the images stay out of the repo).
 * Every variant whose groups are all built is applied to its version's stock image; the lock keeps the
 * result's SHA-256, a CRC-32 of its edits, and the SHA-256 of the same firmware with the version's
 * plain-LPC4330 edits (plain4330-map.json). Pending variants get no entry and stay "not available yet".
 * With --check it writes nothing and fails if the file would change.
 * ==================================================================== */
import { readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import {
    buildFirmwareTable, editFirmware, editsFingerprint, firmwareDigest, patchOptions, plainMap,
    type Bytes, type LockData, type OptionsData,
} from "../shared/index.ts";

const lockPath = new URL("../shared/patch-lock.json", import.meta.url);

export async function makeLock(options: OptionsData, images: Map<string, Bytes>) {
    const table = buildFirmwareTable(options, {});
    const lock: LockData = {};
    for (const [version, firmware] of Object.entries(table)) {
        const stock = images.get(firmware.stockSha256);
        if (!stock) throw new Error(`No stock ${version} image (SHA-256 ${firmware.stockSha256}) in the directory.`);
        const plain = plainMap[version];
        const plainDigest = async (data: Bytes) => plain ? await firmwareDigest(editFirmware(data, plain.edits, false)) : undefined;
        const entries: LockData[string] = {
            stock: { sha256: firmware.stockSha256, edits: editsFingerprint([]), plain: await plainDigest(stock) },
        };
        for (const variant of firmware.variants) {
            if (variant.pending.length) continue;
            const output = editFirmware(stock, variant.edits, false);
            entries[variant.key] = {
                sha256: await firmwareDigest(output), edits: editsFingerprint(variant.edits), plain: await plainDigest(output),
            };
        }
        lock[version] = entries;
    }
    return JSON.stringify(lock, null, 2) + "\n";
}

async function images(directory: string) {
    const found = new Map<string, Bytes>();
    const lengths = new Set(Object.values(patchOptions).map(entry => entry.length));
    for (const name of readdirSync(directory)) {
        const path = join(directory, name);
        if (!statSync(path).isFile() || !lengths.has(statSync(path).size)) continue;
        const data = new Uint8Array(readFileSync(path));
        found.set(await firmwareDigest(data), data);
    }
    return found;
}

if (import.meta.main) {
    const [directory, flag] = process.argv.slice(2);
    if (!directory) {
        console.error("usage: npm run patch-lock -- <directory with the stock decrypted firmware images> [--check]");
        process.exit(2);
    }
    const text = await makeLock(patchOptions, await images(directory));
    const old = readFileSync(lockPath, "utf8");
    if (flag === "--check") {
        if (text !== old) {
            console.error("patch-lock.json is out of date: run npm run patch-lock -- <directory>.");
            process.exit(1);
        }
        console.log("patch-lock.json matches.");
    } else {
        writeFileSync(lockPath, text);
        console.log(text === old ? "patch-lock.json unchanged." : "patch-lock.json written.");
    }
}
