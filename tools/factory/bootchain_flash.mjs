#!/usr/bin/env node
// SPDX-License-Identifier: MIT
/* bootchain_flash.mjs — convert an attached device to the bl-jmp boot chain.
 *
 * Reads the device flash block 0 (0x14000000) to IDENTIFY the unit, then
 * saves the original block at 0x143f0000, then programs the three bl-jmp boot blocks:
 *
 *   0x14340000  BLAPP   build/bootloader-app.bin   (written FIRST)
 *   0x14330000  BLMAIN  build/blmain.bin
 *   0x14000000  stage-1 unit-matched image               (written LAST)
 *     device c1  -> tools/bootchain_images/device_c1_stage1.bin
 *     device b1  -> tools/bootchain_images/device_b1_stage1.bin
 *     device a   -> build/bl-14000000.bin (plaintext-vector unit)
 *
 * Identification (owner-approved rules, 2026-12-06):
 *   1. live first 64 bytes == tools/bootchain_refs/<unit>.factory_first64.bin
 *      -> that unit (device c1 / device b1 only; the encrypted container is
 *      Key1-dependent, so a first-64 match also proves the Key1 of the unit
 *      that PRODUCED the stage-1 image — no cross-unit flash is possible).
 *   2. device a: presence of plaintext reset vectors in flash — word0 = SP in
 *      0x10000000..0x10020000, word1 = Thumb reset vector pointing into the
 *      SPIFI XIP window. Owner directive 2026-12-06: STRUCTURAL ONLY, not a
 *      first-64 compare against known bytes; no reference bins are vendored
 *      for device a.
 *   3. otherwise STOP — nothing is written.
 *
 * Metadata preservation (owner requirement): the writer reads the CURRENT
 * block, overwrites "start of image until 64 bytes is FF" with 0xFF, pastes
 * the new image at offset 0 and keeps every byte from the preserved-tail
 * boundary onward (the factory `BOOT … 32K_43S30_Bootloader…` record at 0x3FC0
 * survives). Because the RPC commit erases the WHOLE 64 KB block, the
 * preserved tail is carried inside the staged image and re-programmed.
 *
 * PROCESS MODEL (matches the proven kit pattern): every RPC operation runs in
 * a FRESH node process, one commit per fresh power-cycled boot. A long-lived
 * process loses the device across a USB re-enumeration (LIBUSB_ERROR_NO_DEVICE
 * / stale libusb enumeration — measured 2026-12-06), while the kit's cycle-
 * owner + fresh rpc_flash_region.mjs process always worked. The parent
 * (this file without --child) power-cycles via board3, spawns
 *   node tools/factory/bootchain_flash.mjs --child read <region> <out>
 *   node tools/factory/bootchain_flash.mjs --child writeverify <region> <in> <rb-out>
 * and never touches USB itself. Writes are verified by a full-block readback
 * in the same child process ("RPC commit OK" is NOT a persistence proof —
 * 2026-11-13 lesson). Order BLAPP -> BLMAIN -> block 0: any failure before
 * the last write leaves the factory boot chain intact.
 *
 * Transports (--transport):
 *   rpc    USB RPC 82/80/81 (vendored lib/wire.mjs, proven flasher flow).
 *          Selectors from the reconstructed RPC command source (three
 *          firmware targets — identical switch):
 *            case 2   -> fw_spifi_xip_base = 0x14000000      (block 0)
 *            default  -> (selector + 5118) << 16
 *            53 -> 0x14330000 (BLMAIN), 54 -> 0x14340000 (BLAPP),
 *            47 -> 0x142D0000 (self-test / scratch window)
 *          regionAddr() asserts every selector against its intended address.
 *   jlink  SEGGER via this repo's proven tools/jlink/dump-flash.sh + tools/jlink/flash.sh
 *          (loadbin erases the touched 64 KB block — the composed FULL 64 KB
 *          image is what gets written, so the preserved tail survives too).
 *
 * Safety:
 *   - dry run by default; --write performs writes (typed confirmation unless
 *     --yes).
 *   - RPC --write starts with a self-test at 0x142D0000 (authorized scratch
 *     window): stage -> commit -> readback, each on its own fresh boot.
 *   - every unit instance check: live block-0 sha256 is compared against
 *     tools/bootchain_refs/pins.json (warn for siblings, matching first-64
 *     still gates the write).
 *   - recovery: the pre-write blocks and all composed blocks are saved under
 *     output/bootchain_<ts>/; restore with
 *       dd if=<unit dump> of=block0.bin bs=65536 count=1
 *       tools/usb/usb-flash.sh --unlock block0.bin 0x14000000     (bl-jmp chain)
 *     or tools/jlink/flash.sh block0.bin 0x14000000                 (J-Link).
 *     usbcmd.py carries no bootable/vector check (owner directive 2026-12-06):
 *     encrypted stage-1 containers (device c1/b1) program over the bl-jmp chain
 *     exactly like plaintext ones. First conversion 2026-12-06: device c1
 *     converted + verified; its block-0 tail was re-written over the bl-jmp
 *     chain to fix an in-place-preservation bug caught by the cross-transport
 *     read (cur.copy target-vs-source offset).
 *
 * Usage:
 *   node tools/factory/bootchain_flash.mjs                     # identify + plan (dry run)
 *   node tools/factory/bootchain_flash.mjs --write             # RPC transport, convert
 *   node tools/factory/bootchain_flash.mjs --write --transport jlink
 *   node tools/factory/bootchain_flash.mjs --expect-unit device_c1  # abort on any other unit
 *
 * Owner authorization 2026-12-06: block-0 / BLMAIN / BLAPP conversion writes
 * granted on the bench units as part of approving this tool.
 */

import { readFileSync, writeFileSync, mkdirSync, existsSync, appendFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import path from "node:path";
import readline from "node:readline";
import { OP, pickSingleDevice, sleep, describeDevice, die } from "./lib/wire.mjs";

const HERE = path.dirname(fileURLToPath(import.meta.url));
const TOOLS = path.dirname(HERE);
const ROOT = path.dirname(TOOLS);
const REFS = path.join(TOOLS, "bootchain_refs");
const LIB = path.join(HERE, "lib");
const OUTROOT = path.join(ROOT, "output");
const BLOCK = 0x10000;
const SELF = fileURLToPath(import.meta.url);

// ---- sha256 helpers -------------------------------------------------------
const sha256 = (b) => createHash("sha256").update(b).digest("hex");
const CRC_TABLE = (() => {
  const t = new Int32Array(256);
  for (let n = 0; n < 256; n++) {
    let c = n;
    for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
    t[n] = c;
  }
  return t;
})();
const crc32 = (buf) => {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) c = CRC_TABLE[(c ^ buf[i]) & 0xff] ^ (c >>> 8);
  return (c ^ 0xffffffff) >>> 0;
};

// ---- logging (console + run dir; children append to the parent's log) ------
let LOGPATH = process.env.BOOTCHAIN_RUNLOG || null;
function log(s = "") {
  console.log(s);
  if (LOGPATH) { try { appendFileSync(LOGPATH, s + "\n"); } catch {} }
}

// ---- args -------------------------------------------------------------------
const args = process.argv.slice(2);
const opt = (n, d = null) => { const i = args.indexOf(n); return i >= 0 ? args[i + 1] : d; };
const has = (n) => args.includes(n);
const CHILD = opt("--child", null);                    // read | writeverify
const TRANSPORT = opt("--transport", "rpc");           // rpc | jlink
const WRITE = has("--write");
const YES = has("--yes");
const NO_CYCLE = has("--no-cycle");
const SKIP_SELFTEST = has("--skip-selftest");
const EXPECT = opt("--expect-unit", null);
const CYCLE_MS = Number.parseInt(opt("--cycle-ms", "4000"), 10);
if (!["rpc", "jlink"].includes(TRANSPORT)) die("--transport must be rpc or jlink");

// ---- pins ------------------------------------------------------------------
const pins = JSON.parse(readFileSync(path.join(REFS, "pins.json"), "utf8"));
function pinnedFile(rel, sha) {
  if (/^bootloader-(jmp|main|app)\/[^/]+\.bin$/.test(rel))
    rel = path.join("build", path.basename(rel));
  const p = path.join(ROOT, rel);
  if (!existsSync(p)) die(`missing pinned file ${rel}`);
  const got = sha256(readFileSync(p));
  if (got !== sha)
    die(`sha256 drift in ${rel}\n  expected ${sha}\n  observed ${got}\n` +
        `update tools/bootchain_refs/pins.json consciously if this is a deliberate rebuild`);
  return p;
}

// ---- unit table -------------------------------------------------------------
const UNITS = {
  device_c1: { label: "device c1", stage1: pins.units.device_c1.stage1 },
  device_b1: { label: "device b1", stage1: pins.units.device_b1.stage1 },
  device_a:  { label: "device a (plaintext boot)", stage1: pins.units.device_a.stage1 },
};
const DESTS = [
  { addr: 0x14340000, region: 54, role: "BLAPP",  rel: pins.bootchain.blapp.path,  pin: pins.bootchain.blapp.sha256 },
  { addr: 0x14330000, role: "BLMAIN", region: 53, rel: pins.bootchain.blmain.path, pin: pins.bootchain.blmain.sha256 },
];

function regionAddr(r) {
  // rpc_cmds.c cmd_BeginFirmwareUpgrade: case 2 -> fw_spifi_xip_base (0x14000000),
  // default (34..65) -> (selector + 5118) << 16. Cross-checked in all three targets.
  //   2 -> 0x14000000, 47 -> 0x142D0000, 53 -> 0x14330000, 54 -> 0x14340000
  return r === 2 ? 0x14000000 : (((r + 5118) & 0xffff) << 16) >>> 0;
}
// hard gate: a selector that does not map to its intended address must never
// reach the wire (the 2026-12-06 dry-run caught 51/52 typed where 53/54 belong)
for (const d of DESTS)
  if (regionAddr(d.region) !== d.addr)
    die(`internal: selector ${d.region} maps to 0x${regionAddr(d.region).toString(16)}, expected 0x${d.addr.toString(16)}`);

// ---- first 64-byte FF run ----------------------------------------------------
function firstFF64Run(block) {
  for (let i = 0; i + 64 <= block.length; i++) {
    let ok = true;
    for (let j = 0; j < 64; j++) if (block[i + j] !== 0xff) { ok = false; break; }
    if (ok) return i;
  }
  return -1;
}

// ---- compose a target block ---------------------------------------------------
// Owner rule: read current block, 0xFF the "start of image until 64 bytes is
// FF" range, paste the image at offset 0, keep everything after the preserved-
// tail boundary verbatim. The boundary sits after BOTH the first 64-byte FF
// run and the pasted image, so metadata is never clobbered regardless of which
// is longer (an empty all-FF block has gap=0: the whole block is free).
function composeTarget(cur, image) {
  if (image.length > BLOCK) throw new Error("image larger than one 64 KB block");
  const gap = firstFF64Run(cur);
  if (gap < 0) throw new Error("no 64-byte 0xFF run in the current block — cannot establish the preserved-tail boundary");
  const tailStart = Math.max(gap, image.length);
  const target = Buffer.alloc(BLOCK, 0xff);
  image.copy(target, 0);
  cur.copy(target, tailStart, tailStart);      // preserved tail, byte-verbatim IN PLACE
  const preservedNonZero = (() => {
    let n = 0;
    for (let i = tailStart; i < BLOCK; i++) if (cur[i] !== 0xff) n++;
    return n;
  })();
  return { target, gap, tailStart, preservedNonZero };
}

// ---- identification -----------------------------------------------------------
// device a structural check (owner directive 2026-12-06: presence of plaintext
// reset vectors in the flash — never a byte compare against known flash).
// word0 = initial SP in internal SRAM, word1 = Thumb reset vector into the
// SPIFI XIP window (measured factory device a: SP=0x10020000, reset=0x14000371;
// bl-14000000.bin itself: SP=0x10020000, reset=0x14000021).
function hasPlaintextResetVectors(blk) {
  const sp = blk.readUInt32LE(0), rst = blk.readUInt32LE(4);
  const spOk = sp >= 0x10000000 && sp <= 0x10020000;
  const rstOk = (rst & 1) === 1 && rst >= 0x14000001 && rst <= 0x143fffff;
  return spOk && rstOk ? { sp, rst } : null;
}

function identify(block0) {
  const first64 = block0.subarray(0, 64);
  for (const unit of ["device_c1", "device_b1"]) {
    const ref = Buffer.from(readFileSync(path.join(REFS, `${unit}.factory_first64.bin`)));
    if (first64.equals(ref)) return { unit, how: "first-64 == factory reference (Key1-matched container)" };
  }
  // device a: presence of plaintext reset vectors (owner decision 2; structural
  // only per the 2026-12-06 directive — no reference bytes are vendored for it)
  const vec = hasPlaintextResetVectors(block0);
  if (vec)
    return { unit: "device_a", how: "plaintext reset vectors present (SP 0x" + vec.sp.toString(16) + ", reset 0x" + vec.rst.toString(16) + ")" };
  return null;
}

// ---- RPC primitives (proven flow of rpc_flash_region.mjs / cmdReadFlash) ------
function rpcStatusHint(st) {
  if (st === 0x00070000) return "BAD_IMAGE (checksum mismatch)";
  if ((st & 0x0003ff00) === 0x00030200) return "WRONG_FW_OP (descriptor not armed)";
  if ((st & 0xfff00000) === 0x00040000) return "FLASH_ERASE/PROGRAM failed";
  if (st === 0x00020000) return "WRITE_DISABLED (dest outside the XIP window)";
  return "";
}

async function rpcArm(w, region) {
  w.dev.timeout = 30000;
  await w.beginUpgrade(region);
  await sleep(50);
  let st = (await w.getErr()) >>> 0;
  if (st !== 0) {
    // measured session note: the 82 type u16 byte order is session-persistent and
    // can flip; probe the swapped form once before failing. A rejected value
    // never stages anything.
    const b = Buffer.alloc(2);
    b.writeUInt16BE(region & 0xffff, 0);
    await w.out(OP.UP, b);
    await sleep(50);
    st = (await w.getErr()) >>> 0;
    if (st !== 0)
      throw new Error(`wire 82 arm region ${region} rejected: GetErrorCode=0x${st.toString(16)} ${rpcStatusHint(st)} (both byte orders)`);
    log(`  note: arm accepted byte-swapped form (session quirk)`);
  }
}

// Owner directive (2026-12-06): read with 64-BYTE chunks and proceed — no
// retry machinery. The intermittent 0xFF00 (65280) read cap was observed with
// 256-B (multi-packet EP0 data stage) chunks; 64-B single-packet chunks
// completed the same window cleanly (measured 1020×64).
async function rpcReadBlock(w, region, outFile) {
  log(`arm read window: BeginFirmwareUpgrade(82) region=${region} -> 0x${regionAddr(region).toString(16)}`);
  await rpcArm(w, region);
  w.dev.timeout = 5000;
  const parts = []; let got = 0;
  while (got < BLOCK) {
    let blk;
    try { blk = await w.readChunk(Math.min(64, BLOCK - got)); }
    catch (e) { throw new Error(`wire 79 read stopped at ${got}/${BLOCK}: ${e.message}`); }
    if (!blk || blk.length === 0) throw new Error(`wire 79 read stopped at ${got}/${BLOCK}: empty reply`);
    parts.push(blk); got += blk.length;
  }
  const data = Buffer.concat(parts);
  if (data.length !== BLOCK) throw new Error(`short read: ${data.length}/${BLOCK} B`);
  if (outFile) writeFileSync(outFile, data);
  return data;
}

async function rpcWriteBlock(w, region, data, label) {
  if (data.length !== BLOCK) throw new Error(`stage must be exactly 65536 B (got ${data.length})`);
  const addr = regionAddr(region);
  log(`arm write window: BeginFirmwareUpgrade(82) region=${region} -> 0x${addr.toString(16)} (${label})`);
  await rpcArm(w, region);
  w.dev.timeout = 30000;
  for (let off = 0; off < data.length; off += 64) {
    await w.out(OP.SET_FFD, data.subarray(off, off + 64));
    const st = (await w.getErr()) >>> 0;
    if (st !== 0) throw new Error(`wire 80 stage failed at 0x${off.toString(16)}: 0x${st.toString(16)} ${rpcStatusHint(st)}`);
    if ((off & 0xfff) === 0) log(`  staged 0x${off.toString(16)}`);
  }
  const sum = data.reduce((a, x) => (a + x) & 0xffff, 0);
  const c = Buffer.alloc(2); c.writeUInt16LE(sum, 0);
  w.dev.timeout = 120000;                        // erase + program of 64 KB
  await w.out(OP.FINISH, c);
  const st = (await w.getErr()) >>> 0;
  if (st !== 0) throw new Error(`wire 81 commit failed: 0x${st.toString(16)} ${rpcStatusHint(st)}`);
  log(`  RPC commit OK; sum16=0x${sum.toString(16)} sha256=${sha256(data)}`);
}

async function rpcVerifyBlock(w, region, expected, outFile) {
  const back = await rpcReadBlock(w, region, outFile);
  if (!back.equals(expected)) {
    let diff = 0; for (let i = 0; i < BLOCK; i++) if (back[i] !== expected[i]) diff++;
    throw new Error(`READBACK MISMATCH at 0x${regionAddr(region).toString(16)}: ${diff} differing bytes — the commit did NOT persist correctly`);
  }
  log(`  readback verify OK (65536/65536 bytes, sha256=${sha256(back)})`);
}

// ---- child mode: one fresh process per RPC operation ---------------------------
if (CHILD) {
  const ca = args.slice(args.indexOf("--child") + 1);   // kind, region, out [, rb-out]
  const w = await pickSingleDevice(30000);
  log(`rpc device: ${describeDevice(w.dev)}`);
  try {
    if (CHILD === "read") {
      const region = Number.parseInt(ca[1], 10);
      const out = ca[2];
      if (!Number.isInteger(region) || !out) die(`usage: --child read <region> <outfile>`);
      const data = await rpcReadBlock(w, region, out);
      log(`read ${BLOCK} B -> ${out}; sha256=${sha256(data)}`);
      log(`first 64 B: ${data.subarray(0, 64).toString("hex")}`);
    } else if (CHILD === "writeverify") {
      const region = Number.parseInt(ca[1], 10);
      const infile = ca[2];
      const rbfile = ca[3];
      if (!Number.isInteger(region) || !infile || !rbfile) die(`usage: --child writeverify <region> <infile> <readback-outfile>`);
      const expected = readFileSync(infile);
      if (expected.length !== BLOCK) die(`stage file must be 65536 B: ${infile}`);
      await rpcWriteBlock(w, region, expected, path.basename(infile));
      await rpcVerifyBlock(w, region, expected, rbfile);
      log(`WRITEVERIFY PASS region=${region} sha256=${sha256(expected)}`);
    } else {
      die(`unknown --child kind: ${CHILD}`);
    }
  } finally {
    w.close();
  }
  process.exit(0);
}

// ---- bench helpers (parent never touches USB RPC) -------------------------------
function ioreg() {
  try { return execFileSync("ioreg", ["-p", "IOUSB", "-w0"], { encoding: "utf8" }); }
  catch { return ""; }
}
function deviceEnumerated() { return /PIR\d+/.test(ioreg()); }
function blappEnumerated() { return /LPC4330 bootloader/.test(ioreg()); }

async function poll(pred, timeoutMs) {
  const t0 = Date.now();
  while (Date.now() - t0 < timeoutMs) {
    if (pred()) return true;
    await sleep(500);
  }
  return false;
}

function ensureVenv() {
  const py = path.join(TOOLS, ".venv", "bin", "python");
  if (!existsSync(py)) {
    log("setting up tools/.venv with pyserial (first run) ...");
    execFileSync("python3", ["-m", "venv", path.join(TOOLS, ".venv")], { stdio: "inherit" });
    execFileSync(py, ["-m", "pip", "install", "-q", "--disable-pip-version-check", "pyserial"], { stdio: "inherit" });
  }
  return py;
}

function powerCycle() {
  log(`power cycle via board3 (device USB power, ${CYCLE_MS} ms off) ...`);
  try {
    execFileSync(ensureVenv(), [path.join(LIB, "power_cycle.py"), "--ms", String(CYCLE_MS)], { stdio: "inherit" });
  } catch (e) {
    log(`board3 power cycle unavailable (${e.message.split("\n")[0]}).`);
    if (!process.stdin.isTTY) die("no board3 switch and not a TTY — cycle the device manually and re-run with --no-cycle");
    const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
    return new Promise((res) => rl.question("power-cycle the device now (USB unplug/replug), then press Enter: ", () => { rl.close(); res(); }));
  }
  log("waiting for the device to enumerate ...");
  return poll(deviceEnumerated, 30000).then((ok) => {
    if (!ok) {
      if (blappEnumerated()) die("the device now enumerates as 'LPC4330 bootloader' (cafe:4101) — it is ALREADY converted; refusing.");
      die("device did not re-enumerate within 30 s");
    }
    return sleep(1500);                 // USB stack settle before the child opens it
  });
}

function runChild(childArgs) {
  // fresh process = fresh libusb enumeration, exactly like the proven kit flow
  execFileSync(process.execPath, [SELF, "--child", ...childArgs], {
    stdio: "inherit",
    env: { ...process.env, BOOTCHAIN_RUNLOG: LOGPATH },
  });
}

// ---- J-Link helpers -------------------------------------------------------------
function jlinkRead(addr, outFile) {
  execFileSync("bash", [path.join(TOOLS, "jlink", "dump-flash.sh"), outFile, `0x${addr.toString(16)}`, "0x10000"], { stdio: "inherit" });
  return readFileSync(outFile);
}
function jlinkWrite(file, addr) {
  execFileSync("bash", [path.join(TOOLS, "jlink", "flash.sh"), file, `0x${addr.toString(16)}`], { stdio: "inherit" });
}

// ---- main (parent) --------------------------------------------------------------
mkdirSync(OUTROOT, { recursive: true });
const TS = new Date().toISOString().replace(/[-:T]/g, "").slice(0, 14);
const RUNDIR = path.join(OUTROOT, `bootchain_${TS}`);
mkdirSync(RUNDIR, { recursive: true });
LOGPATH = path.join(RUNDIR, "run.log");
log(`==== bootchain_flash ${TRANSPORT} transport, ${WRITE ? "WRITE" : "dry run"} — ${new Date().toISOString()} ====`);
log(`run dir: ${RUNDIR}`);

// preflight: pinned binaries
for (const d of DESTS) pinnedFile(d.rel, d.pin);

if (TRANSPORT === "rpc") {
  const devs = ioreg().match(/PIR\d+/g) || [];
  if (devs.length === 0 && blappEnumerated())
    die("a 'LPC4330 bootloader' (cafe:4101) is enumerated and no PIR device — the attached unit looks ALREADY converted.");
  if (devs.length !== 1) die(`expected exactly one PIR device on USB, found ${devs.length} (${devs.join(", ") || "none"})`);
  log(`device: ${devs[0]}`);
} else {
  log("J-Link transport: identification reads flash via SWD (no RPC, no fresh-boot gate).");
  log("NOTE: the J-Link probe must be wired to the intended device.");
}

if (TRANSPORT === "rpc" && !NO_CYCLE) await powerCycle();
else log("skipping power cycle (--no-cycle or J-Link transport)");

// STEP: read block 0 + identify
log(`==== STEP 1: read flash block 0 (0x14000000) and identify the unit ====`);
const block0File = path.join(RUNDIR, "block0_factory.bin");
if (TRANSPORT === "rpc") runChild(["read", "2", block0File]);
else jlinkRead(0x14000000, block0File);
const block0 = readFileSync(block0File);
log(`block 0 sha256=${sha256(block0)}; first 64 B: ${block0.subarray(0, 64).toString("hex")}`);

const id = identify(block0);
if (!id) {
  log("STOP: block 0 matches no known unit and shows no plaintext vectors. NOTHING written.");
  log(`  add a reference: tools/bootchain_refs/<unit>.factory_first64.bin (see bootchain_refs/README.md)`);
  writeFileSync(path.join(RUNDIR, "plan.txt"), readFileSync(LOGPATH));
  process.exit(3);
}
const unit = id.unit, how = id.how;
log(`identified: ${UNITS[unit].label} — ${how}`);
if (EXPECT && EXPECT !== unit) die(`--expect-unit ${EXPECT} but identified ${unit} — aborting`);
const fullPin = pins.units[unit].block0_full_sha256;
if (sha256(block0) !== fullPin)
  log(`NOTE: live block 0 sha differs from the reference dump's block 0 (${fullPin}) — ` +
      `sibling unit or worn instance; the first-64 match above still gates the write.`);

// stage-1 image (pin-checked)
const stage1Path = pinnedFile(UNITS[unit].stage1.path, UNITS[unit].stage1.sha256);
const stage1 = readFileSync(stage1Path);
log(`stage-1 image: ${path.relative(ROOT, stage1Path)} (${stage1.length} B, sha256=${sha256(stage1)})`);

// STEP: read the two boot blocks + compose all three targets
log(`==== STEP 2: read BLMAIN/BLAPP blocks and compose the three 64 KB target images ====`);
const targets = [];
for (const d of DESTS) {
  const curFile = path.join(RUNDIR, `current_0x${d.addr.toString(16)}.bin`);
  if (TRANSPORT === "rpc") runChild(["read", String(d.region), curFile]);
  else jlinkRead(d.addr, curFile);
  const cur = readFileSync(curFile);
  const image = readFileSync(pinnedFile(d.rel, d.pin));
  const { target, gap, tailStart, preservedNonZero } = composeTarget(cur, image);
  if (preservedNonZero !== 0)
    die(`0x${d.addr.toString(16)} holds ${preservedNonZero} nonzero bytes after offset 0x${tailStart.toString(16)} — refusing to overwrite unknown data`);
  targets.push({ ...d, curFile, cur, target, gap, tailStart, preservedNonZero });
}
{
  const { target, gap, tailStart, preservedNonZero } = composeTarget(block0, stage1);
  targets.push({ addr: 0x14000000, region: 2, role: "STAGE1", curFile: block0File, cur: block0,
                 target, gap, tailStart, preservedNonZero, imageLen: stage1.length });
}
for (const t of targets) {
  const f = path.join(RUNDIR, `target_0x${t.addr.toString(16)}.bin`);
  writeFileSync(f, t.target);
  log(`  0x${t.addr.toString(16)} ${t.role.padEnd(6)} gap=0x${t.gap.toString(16)} tail@0x${t.tailStart.toString(16)}` +
      ` preserved-nonzero=${t.preservedNonZero} sha256=${sha256(t.target)} -> ${path.basename(f)}`);
}

// composed stage-1 verify (owner's verify spec)
{
  const t0 = targets.find((t) => t.role === "STAGE1");
  if (unit === "device_a") {
    // no reference bytes are vendored for device a (owner directive
    // 2026-12-06): the composed target must itself show plaintext reset
    // vectors, which are bl-14000000.bin's own (SP 0x10020000, reset 0x14000021)
    const vec = hasPlaintextResetVectors(t0.target);
    if (!vec)
      die(`composed stage-1 target shows no plaintext reset vectors — bl-14000000.bin drift`);
    log(`composed stage-1 target shows plaintext reset vectors ✓ (SP 0x${vec.sp.toString(16)}, reset 0x${vec.rst.toString(16)})`);
  } else {
    const ref = Buffer.from(readFileSync(path.join(REFS, `${unit}.flashed_first64.bin`)));
    if (!t0.target.subarray(0, 64).equals(ref))
      die(`composed stage-1 first 64 B != ${unit}.flashed_first64.bin — vendored image/reference drift`);
    log(`composed stage-1 first 64 B == ${unit}.flashed_first64.bin ✓`);
  }
}

// STEP: plan print / dry-run exit
log(`==== STEP 3: plan ====`);
log(`  write order: save block 0 at 0x143f0000 -> BLAPP (0x14340000) -> BLMAIN (0x14330000) -> STAGE1 (0x14000000, last)`);
log(`  transport: ${TRANSPORT === "rpc" ? "USB RPC 82/80/81 (selectors 54/53/2; case 2 = 0x14000000)" : "J-Link (tools/jlink/flash.sh, loadbin+verifybin)"}`);
if (TRANSPORT === "rpc")
  log(`  every write runs as a fresh process on its own fresh power-cycled boot` +
      (WRITE && !SKIP_SELFTEST ? `, preceded by a self-test at 0x142D0000 (region 47)` : ``));
log(`  consequence: after the STAGE1 commit + next reset the unit boots the bl-jmp chain`);
log(`               (cafe:4101 'LPC4330 bootloader'); the factory app stays in slot A but no`);
log(`               longer runs. Restore = rewrite block 0 from the unit's factory dump.`);
log(`  run artifacts: ${RUNDIR}`);
if (!WRITE) {
  log("DRY RUN — nothing written. Re-run with --write to perform the conversion.");
  writeFileSync(path.join(RUNDIR, "plan.txt"), readFileSync(LOGPATH));
  process.exit(0);
}

// confirmation
if (!YES && process.stdin.isTTY) {
  const rl = readline.createInterface({ input: process.stdin, output: process.stdout });
  const ans = await new Promise((res) => rl.question(`type ${unit.toUpperCase()} to flash this unit: `, res));
  rl.close();
  if (ans.trim().toUpperCase() !== unit.toUpperCase()) die("confirmation did not match — aborting, nothing written");
} else if (!YES) {
  die("refusing to write without a TTY confirmation or --yes");
}

// Preserve the complete original block before any conversion writes. If stage 1
// already matches, keep the existing backup instead of replacing it on a retry.
const stage1Target = targets.find((t) => t.role === "STAGE1");
if (!block0.equals(stage1Target.target)) {
  const backupAddr = 0x143f0000;
  const backupRegion = 65;
  if (regionAddr(backupRegion) !== backupAddr) die("internal: backup selector maps to the wrong address");
  const previousFile = path.join(RUNDIR, "previous_0x143f0000.bin");
  const readbackFile = path.join(RUNDIR, "readback_0x143f0000.bin");
  log("==== preserve original block 0 at 0x143f0000 ====");
  if (TRANSPORT === "rpc") {
    if (!NO_CYCLE) await powerCycle();
    runChild(["read", String(backupRegion), previousFile]);
    if (!readFileSync(previousFile).equals(block0)) {
      if (!NO_CYCLE) await powerCycle();
      runChild(["writeverify", String(backupRegion), block0File, readbackFile]);
    } else log("backup already matches block 0");
  } else {
    const previous = jlinkRead(backupAddr, previousFile);
    if (!previous.equals(block0)) {
      jlinkWrite(block0File, backupAddr);
      if (!jlinkRead(backupAddr, readbackFile).equals(block0)) die("bootloader backup readback mismatch");
    } else log("backup already matches block 0");
  }
  log(`original bootloader backup verified; previous destination saved at ${previousFile}`);
} else {
  log("stage 1 already matches; retaining the existing bootloader backup");
}

// STEP: self-test (rpc only) — its own fresh boot
if (TRANSPORT === "rpc" && !SKIP_SELFTEST) {
  log(`==== STEP 4: write-path self-test at 0x142D0000 (region 47, authorized scratch) ====`);
  const pat = Buffer.alloc(BLOCK, 0xff);
  pat.write(`BLJMP-SELFTEST ${TS}`, 0, "ascii");
  const patFile = path.join(RUNDIR, "selftest_pattern.bin");
  writeFileSync(patFile, pat);
  await powerCycle();
  runChild(["writeverify", "47", patFile, path.join(RUNDIR, "selftest_readback_0x142D0000.bin")]);
  log(`  self-test PASS (0x142D0000 now holds the pattern; the scratch window is re-writable)`);
}

// STEP: writes — one fresh process + one fresh boot per block
log(`==== STEP 5: program the boot chain (order BLAPP -> BLMAIN -> STAGE1) ====`);
for (const t of targets) {
  const label = `${t.role} @ 0x${t.addr.toString(16)}`;
  log(`---- ${label} ----`);
  if (readFileSync(t.curFile).equals(t.target)) { log(`  already in target state — skipping write`); continue; }
  if (TRANSPORT === "rpc") {
    const tgtFile = path.join(RUNDIR, `target_0x${t.addr.toString(16)}.bin`);
    const rbFile = path.join(RUNDIR, `readback_0x${t.addr.toString(16)}.bin`);
    let done = false;
    for (let attempt = 1; attempt <= 2 && !done; attempt++) {
      try {
        await powerCycle();
        runChild(["writeverify", String(t.region), tgtFile, rbFile]);
        done = true;
      } catch (e) {
        log(`  attempt ${attempt} FAILED: ${e.message.split("\n")[0]}`);
        if (attempt === 2) {
          log("ABORT: block write/verify failed twice. NOTHING further is written.");
          log(`  state: blocks BEFORE this one are programmed and verified; this block and everything`);
          log(`  after it is UNCHANGED factory content. Recovery: power cycle, re-run this tool`);
          log(`  (verified blocks are skipped), or J-Link restore from output/bootchain_*/current_*.bin`);
          writeFileSync(path.join(RUNDIR, "plan.txt"), readFileSync(LOGPATH));
          process.exit(4);
        }
      }
    }
  } else {
    jlinkWrite(path.join(RUNDIR, `target_0x${t.addr.toString(16)}.bin`), t.addr);
    const back = jlinkRead(t.addr, path.join(RUNDIR, `readback_0x${t.addr.toString(16)}.bin`));
    if (!back.equals(t.target)) {
      log("ABORT: J-Link readback mismatch.");
      writeFileSync(path.join(RUNDIR, "plan.txt"), readFileSync(LOGPATH));
      process.exit(4);
    }
    log(`  J-Link write + readback verify OK`);
  }
}

// STEP: end state
log(`==== STEP 6: end-state check ====`);
if (TRANSPORT === "rpc" && !NO_CYCLE) {
  log(`power cycling to boot the new chain ...`);
  await powerCycle();
} else {
  log(`cycle the device now to boot the bl-jmp chain (or let flash.sh's reset do it).`);
}
const ok = await poll(blappEnumerated, 30000, "LPC4330 bootloader");
if (!ok) {
  log(`WARN: 'LPC4330 bootloader' (cafe:4101) did not enumerate within 30 s.`);
  log(`  if the device re-enumerates as PIRxxx: the boot ROM still boots the factory chain —`);
  log(`  re-run this tool; the stage-1 readback had verified, so inspect before writing again.`);
} else {
  log(`'LPC4330 bootloader' (cafe:4101) enumerated ✓`);
}
if (blappEnumerated()) {
  const t0 = targets.find((t) => t.role === "STAGE1");
  const want = crc32(t0.target).toString(16).padStart(8, "0");
  log(`final verify: bootloader-app CRC-32 of block 0 (expected ${want}) ...`);
  let crcOk = false;
  for (let a = 1; a <= 6 && !crcOk; a++) {   // the cafe:4101 bulk interface registers a beat after the USB product string
    try {
      execFileSync("python3", [path.join(LIB, "blapp_crc.py"), want], { stdio: "inherit" });
      crcOk = true;
    } catch (e) {
      if (a < 6) { log(`  (attempt ${a}: USB interface not ready yet — retrying)`); await sleep(2000); }
    }
  }
  log(crcOk ? `CONVERSION VERIFIED: unit boots bootloader-app; block-0 CRC matches` : `WARN: CRC check did not complete — run tools/factory/lib/blapp_crc.py manually`);
}
log(`==== done ====`);
log(`artifacts: ${RUNDIR}`);
log(`upload an app with: tools/usb/upload-app.sh  (bootloader-app boots the app slot at 0x14350000)`);
log(`factory restore: dd if=<unit factory dump> of=/tmp/bl0.bin bs=65536 count=1 && tools/usb/usb-flash.sh --unlock /tmp/bl0.bin 0x14000000`);
writeFileSync(path.join(RUNDIR, "plan.txt"), readFileSync(LOGPATH));
