/* Plain-LPC4330 images of another known firmware on a Read's per-unit data (host/shared/plain4330-retarget.ts).
 *
 *   node host/cli/plain4330-retarget.ts <read.zip | extracted read folder> <firmware.bin> <output folder>
 *
 * Writes <version>-stock.bin, <version>-patch-<id>.bin and README.txt into the output folder (created if needed;
 * those files are replaced, nothing else is touched) and prints every check, conversion and substitution. A read
 * that cannot be converted is refused with the reason and exit code 1; nothing is written then. Two runs on the
 * same inputs write the same bytes. */
import { mkdirSync, readdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { join, relative, sep } from "node:path";
import { crc32, inflateRawSync } from "node:zlib";
import { buildRetargetImages, RetargetRefusal } from "../shared/plain4330-retarget.ts";
import type { Bytes } from "../shared/files.ts";

const bytes = (data: Uint8Array): Bytes => new Uint8Array(data);

/** A ZIP's files by name, each CRC-checked (stored or deflated entries, no ZIP64). */
export function unzip(zip: Uint8Array) {
    const view = new DataView(zip.buffer, zip.byteOffset, zip.byteLength);
    let end = zip.length - 22;
    while (end >= 0 && view.getUint32(end, true) !== 0x06054b50) end--;
    if (end < 0) throw new Error("not a ZIP file (no end of central directory)");
    const count = view.getUint16(end + 10, true);
    let entry = view.getUint32(end + 16, true);
    const files = new Map<string, Bytes>();
    for (let index = 0; index < count; index++) {
        if (view.getUint32(entry, true) !== 0x02014b50) throw new Error("the ZIP's central directory is damaged");
        const method = view.getUint16(entry + 10, true);
        const crc = view.getUint32(entry + 16, true);
        const packed = view.getUint32(entry + 20, true);
        const size = view.getUint32(entry + 24, true);
        const nameLength = view.getUint16(entry + 28, true);
        const extra = view.getUint16(entry + 30, true) + view.getUint16(entry + 32, true);
        const local = view.getUint32(entry + 42, true);
        const name = new TextDecoder().decode(zip.subarray(entry + 46, entry + 46 + nameLength));
        entry += 46 + nameLength + extra;
        if (name.endsWith("/")) continue;
        if (view.getUint32(local, true) !== 0x04034b50) throw new Error(`${name}: no local header`);
        const start = local + 30 + view.getUint16(local + 26, true) + view.getUint16(local + 28, true);
        const raw = zip.subarray(start, start + packed);
        const data = method === 0 ? bytes(raw) : method === 8 ? bytes(inflateRawSync(raw)) : null;
        if (!data) throw new Error(`${name}: compression method ${method} is not supported`);
        if (data.length !== size || crc32(data) !== crc) throw new Error(`${name}: CRC-32 or size check failed`);
        if (files.has(name)) throw new Error(`${name} is in the ZIP twice`);
        files.set(name, data);
    }
    return files;
}

/** An extracted read's files by their path inside the folder ("/"-separated, like the ZIP's names). */
function readFolder(folder: string) {
    const files = new Map<string, Bytes>();
    const walk = (path: string) => {
        for (const name of readdirSync(path).sort()) {
            const full = join(path, name);
            if (statSync(full).isDirectory()) walk(full);
            else files.set(relative(folder, full).split(sep).join("/"), bytes(readFileSync(full)));
        }
    };
    walk(folder);
    return files;
}

export async function main(args: string[], print = console.log) {
    if (args.length !== 3) {
        print("usage: node host/cli/plain4330-retarget.ts <read.zip | read folder> <firmware.bin> <output folder>");
        return 2;
    }
    const [readPath, firmwarePath, outPath] = args;
    const files = statSync(readPath).isDirectory() ? readFolder(readPath) : unzip(readFileSync(readPath));
    const firmware = bytes(readFileSync(firmwarePath));
    try {
        const result = await buildRetargetImages({ files, firmware });
        for (const line of result.log) print(line);
        mkdirSync(outPath, { recursive: true });
        for (const [name, data] of result.files) {
            writeFileSync(join(outPath, name), data);
            print(`wrote ${join(outPath, name)} (${data.length} bytes, SHA-256 ${createHash("sha256").update(data).digest("hex")})`);
        }
        return 0;
    } catch (error) {
        if (!(error instanceof RetargetRefusal)) throw error;
        print(`REFUSED: ${error.message}`);
        print("No image was written.");
        return 1;
    }
}

if (import.meta.main) process.exitCode = await main(process.argv.slice(2));
