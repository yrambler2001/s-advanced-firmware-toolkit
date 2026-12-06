// SPDX-License-Identifier: MIT
/* wire.mjs - device USB RPC transport, vendored for bootchain_flash.mjs.
 *
 * Copied from the kit's proven tools/probe_device.mjs (wire id = RPC
 * dispatch index + 53; EP0 vendor control transfers 0xC1/0x41 with 0xC0/0x40
 * fallback). Only the read/upgrade surface bootchain needs is kept. Do not
 * "improve" the flow: arm -> GetErrorCode check -> chunked data -> checksum
 * commit is the sequence hardware-proven on the device c1 and device b1
 * b1 units (rpc_flash_region.mjs, 2026-12-05, 8/8 PASS).
 */

const VID = 0x289d;
const USB_TIMEOUT = 5000;

// wire id = RPC dispatch index + 53 (src/rpc_cmds.c g_rpc_method_table)
export const OP = {
  GET_ERROR_CODE: 53,
  GET_CHIP_ID: 54,
  GET_FIRMWARE_INFO: 78,
  GET_FEATURED_FIRMWARE_DATA: 79,
  SET_FEATURED_FIRMWARE_DATA: 80,
  COMPLETE_MEMORY_UPGRADE: 81,
  BEGIN_FIRMWARE_UPGRADE: 82,
};

const BMREQ_OUT_IF = 0x41;
const BMREQ_IN_IF = 0xc1;
const BMREQ_OUT_DEV = 0x40;
const BMREQ_IN_DEV = 0xc0;

export const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
export function die(msg, code = 2) {
  console.error("ERROR: " + msg);
  process.exit(code);
}

export async function loadUsb() {
  try {
    const mod = await import("usb");
    return mod.usb || mod.default || mod;
  } catch {
    die("the 'usb' package is not installed - run tools/npm_install.sh " +
        "(npm install usb; brew install libusb on macOS)");
  }
}

export function devices(usb) {
  const list = usb.getDeviceList ? usb.getDeviceList() : [];
  const hit = list.filter((d) => d.deviceDescriptor.idVendor === VID);
  if (hit.length) return hit;
  // CURRENT-SHIM FALLBACK (V1_WIDENING_1032.md): findByIds(-1, -1) can return
  // [] on some servers; ask once with the real VID:PID pairs instead.
  for (const pid of [0x0011, 0x0010]) {
    try {
      const d = usb.findByIds ? usb.findByIds(VID, pid) : undefined;
      if (d) return [d];
    } catch { /* no server / refused: keep looking */ }
  }
  return [];
}

export function describeDevice(dev) {
  const dd = dev.deviceDescriptor;
  return `bus ${dev.busNumber} addr ${dev.deviceAddress} ` +
    `VID=0x${dd.idVendor.toString(16).padStart(4, "0")} ` +
    `PID=0x${dd.idProduct.toString(16).padStart(4, "0")} ` +
    `class=0x${dd.bDeviceClass.toString(16).padStart(2, "0")}`;
}

async function openDevice(dev) {
  dev.open();
  dev.timeout = USB_TIMEOUT;
  try {
    dev.interface(0).claim();
  } catch {
    /* macOS often needs no explicit claim for control transfers */
  }
  return dev;
}

/** One control transfer; normalizes OUT results to an empty Buffer. */
function ctrl(dev, bmReqType, bRequest, dataOrLength) {
  const isIn = (bmReqType & 0x80) !== 0;
  // NOTE: no timeout arg - node-usb on macOS loses the completion callback
  // when one is passed (DEP0168 hang); matches fw_tool.mjs's ctrl
  return new Promise((resolve, reject) => {
    dev.controlTransfer(bmReqType, bRequest, 0, 0, dataOrLength, (err, data) => {
      if (err) return reject(err);
      if (!isIn || data == null) return resolve(Buffer.alloc(0));
      resolve(Buffer.isBuffer(data) ? data : Buffer.from(data.buffer ?? data));
    });
  });
}

export class Wire {
  constructor(dev) {
    this.dev = dev;
  }
  /** IN read trying both bmRequestType spellings. */
  async inn(op, length) {
    try {
      return await ctrl(this.dev, BMREQ_IN_IF, op, length);
    } catch (e1) {
      try {
        return await ctrl(this.dev, BMREQ_IN_DEV, op, length);
      } catch (e2) {
        throw e1;
      }
    }
  }
  /** OUT write trying both bmRequestType spellings. */
  async out(op, payload) {
    const buf = Buffer.from(payload);
    try {
      return await ctrl(this.dev, BMREQ_OUT_IF, op, buf);
    } catch (e1) {
      try {
        return await ctrl(this.dev, BMREQ_OUT_DEV, op, buf);
      } catch (e2) {
        throw e1;
      }
    }
  }
  async getErr() {
    return (await this.inn(OP.GET_ERROR_CODE, 4)).readUInt32LE(0);
  }
  async getChipID() {
    return this.inn(OP.GET_CHIP_ID, 12);
  }
  async beginUpgrade(region) {
    const b = Buffer.alloc(2);
    b.writeUInt16LE(region & 0xffff, 0);
    await this.out(OP.BEGIN_FIRMWARE_UPGRADE, b);
  }
  async readChunk(n) {
    return this.inn(OP.GET_FEATURED_FIRMWARE_DATA, n);
  }
  close() {
    try {
      this.dev.close();
    } catch {}
  }
}

/** Pick exactly one device (refuse on >1, like rpc_flash_region.mjs).
 * After a USB power cycle, IOKit (ioreg) sees the re-enumerated device before
 * libusb's device list does (measured 2026-12-06: a fresh node process ~2 s
 * after enumeration still got an empty list; pass timeoutMs to poll). */
export async function pickSingleDevice(timeoutMs = 0) {
  const usb = await loadUsb();
  const t0 = Date.now();
  for (;;) {
    const devs = devices(usb);
    if (devs.length > 1) {
      for (const d of devs) console.error("  " + describeDevice(d));
      die(`expected exactly one device, found ${devs.length} - attach only one`, 1);
    }
    if (devs.length === 1) {
      try {
        const dev = await openDevice(devs[0]);
        return new Wire(dev);
      } catch (e) {
        if (Date.now() - t0 >= timeoutMs)
          die(`device found but open failed: ${e.message}`, 1);
      }
    } else if (Date.now() - t0 >= timeoutMs) {
      die(`no device found (VID 0x${VID.toString(16)}) - is the device attached?`, 1);
    }
    await sleep(1000);
  }
}
