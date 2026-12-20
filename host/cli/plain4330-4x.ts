// Plain-LPC4330 images of an AES 3.x firmware (3.9.2.0) on a 4.x Compact PRO's flash read:
//   node host/cli/plain4330-4x.ts <4 MiB read.bin> <firmware.bin> <output folder>
// Writes <version>-stock.bin, <version>-patch-<id>.bin and README.txt (host/shared/plain4330-4x.ts says how).
// The same inputs give byte-identical files. A read or firmware it cannot use is refused with the reason (exit 1).
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { buildPlainFrom4x, Refusal } from "../shared/plain4330-4x.ts";

const [readPath, firmwarePath, outDir] = process.argv.slice(2);
if (!readPath || !firmwarePath || !outDir) {
    console.error("usage: node host/cli/plain4330-4x.ts <4 MiB read.bin> <firmware.bin> <output folder>");
    process.exit(2);
}
const load = (path: string) => Uint8Array.from(readFileSync(path));
try {
    const result = await buildPlainFrom4x(load(readPath), load(firmwarePath), basename(readPath));
    console.log(`firmware ${result.version} on ${result.read.buildName}, serial ${result.read.serial}`);
    for (const item of result.read.items) {
        console.log(`  ${item.status.padEnd(11)} ${item.item}\n              ${item.from} -> ${item.to}: ${item.conversion}`);
    }
    for (const note of result.read.notes) console.log(`  note: ${note}`);
    console.log("  constructed CODE trailer:");
    for (const field of result.trailer) console.log(`    ${field}`);
    mkdirSync(outDir, { recursive: true });
    for (const [name, data] of result.files) writeFileSync(join(outDir, name), data);
    for (const image of result.images) console.log(`${image.file}  image ${image.image}  firmware ${image.firmware}`);
} catch (error) {
    if (!(error instanceof Refusal)) throw error;
    console.error(`refused: ${error.message}`);
    process.exit(1);
}
