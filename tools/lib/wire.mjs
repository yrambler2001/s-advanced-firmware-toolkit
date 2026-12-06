// SPDX-License-Identifier: MIT

const VID = 0x289d;
const USB_TIMEOUT = 5000;

export const OP = {
  GET_ERR: 53,
  GET_ID: 54,
  GET_FW: 78,
  GET_FFD: 79,
  SET_FFD: 80,
  FINISH: 81,
  UP: 82,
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
  // when one is passed (DEP0168 hang);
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
    return (await this.inn(OP.GET_ERR, 4)).readUInt32LE(0);
  }
  async getChipID() {
    return this.inn(OP.GET_ID, 12);
  }
  async beginUpgrade(region) {
    const b = Buffer.alloc(2);
    b.writeUInt16LE(region & 0xffff, 0);
    await this.out(OP.UP, b);
  }
  async readChunk(n) {
    return this.inn(OP.GET_FFD, n);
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
          die(`Device found but open failed: ${e.message}`, 1);
      }
    } else if (Date.now() - t0 >= timeoutMs) {
      die(`no device found (VID 0x${VID.toString(16)}) - is the device attached?`, 1);
    }
    await sleep(1000);
  }
}
