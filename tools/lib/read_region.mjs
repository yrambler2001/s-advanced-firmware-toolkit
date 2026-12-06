// SPDX-License-Identifier: MIT
/* read_region.mjs - read a 64 KB flash region from the attached device
 * over the USB RPC path (82 arm -> 79 chunk reads). READ-ONLY.
 *
 *   node tools/lib/read_region.mjs <region> <outfile> [--addr N] [--len N]
 *
 * <region> is the firmware's data-type selector (0 = 0x14000000 block 0,
 * 47 = 0x142D0000, ...). Default len 65536. Prints the sha256 + first 64 B
 * so bootchain_flash.mjs's identification can be checked by eye.
 * Uses the same transport as probe_device.mjs (vendored in ./wire.mjs).
 */

import { writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { pickSingleDevice, sleep } from "./wire.mjs";

const args = process.argv.slice(2);
const region = Number.parseInt(args[0] ?? "", 0);
const outfile = args[1];
const opt = (n, d) => { const i = args.indexOf(n); return i >= 0 ? Number.parseInt(args[i + 1], 0) : d; };
const len = opt("--len", 0x10000);
const chunkOpt = opt("--chunk", 64);   // 64-B default (owner directive 2026-12-06): 64-B single-packet EP0 data stages are robust; 256-B multi-packet chunking hit an intermittent 0xFF00 read cap
const addrOpt = opt("--addr", null);
if (!Number.isInteger(region) || !outfile)
  console.error("usage: node tools/lib/read_region.mjs <region> <outfile> [--addr N] [--len N]") ||
  process.exit(2);

const w = await pickSingleDevice();
console.log("device: attached (single VID device)");
try {
  console.log(`arming read window: BeginFirmwareUpgrade(82) region=${region}`);
  await w.beginUpgrade(region);
  await sleep(20);
  const err = (await w.getErr()) >>> 0;
  if (err) {
    console.error(`region select rejected: GetErrorCode=0x${err.toString(16)}`);
    process.exit(3);
  }
  const parts = [];
  let got = 0;
  while (got < len) {
    let blk;
    try {
      blk = await w.readChunk(Math.min(chunkOpt, len - got));
    } catch (e) {
      process.stderr.write(`WARN: read stopped at ${got}/${len}: ${e.message}\n`);
      break;
    }
    if (!blk || blk.length === 0) break;
    parts.push(blk);
    got += blk.length;
  }
  const data = Buffer.concat(parts);
  writeFileSync(outfile, data);
  console.log(`read ${data.length}/${len} B -> ${outfile}`);
  console.log(`sha256 ${createHash("sha256").update(data).digest("hex")}`);
  console.log(`first 64 B: ${data.slice(0, 64).toString("hex")}`);
} finally {
  w.close();
}
