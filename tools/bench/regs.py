#!/usr/bin/env python3
"""Read the LPC4330's clock and capture-pacing registers over J-Link, without halting.

    tools/bench/.venv/bin/python tools/bench/regs.py [--out regs.json]

Reads only (never writes). By default the CGU (PLLs, dividers, base clocks) and the
HT-201 firmware's RAM copies of its settings pages, which are safe while it streams.
With --only: CCU1 branch status (only branches whose base clock runs), the SCU clock-pin
functions, and SGPIO, SCT, TIMER0-3, RITIMER, PININT (only when their branch clock runs;
read twice 40 ms apart so running counters show). A stuck debug read stopped this
firmware's stream once (see SAFE below): read one new block at a time.
Register map: NXP UM10503 (LPC43xx user manual).
"""
from __future__ import annotations

import argparse
import json
import sys
import time

from benchlib import JLinkSession

CGU = 0x40050000
CGU_REGS = {  # offset: name
    0x014: "FREQ_MON", 0x018: "XTAL_OSC_CTRL", 0x01C: "PLL0USB_STAT", 0x020: "PLL0USB_CTRL",
    0x024: "PLL0USB_MDIV", 0x028: "PLL0USB_NP_DIV", 0x02C: "PLL0AUDIO_STAT", 0x030: "PLL0AUDIO_CTRL",
    0x034: "PLL0AUDIO_MDIV", 0x038: "PLL0AUDIO_NP_DIV", 0x03C: "PLL0AUDIO_FRAC", 0x040: "PLL1_STAT",
    0x044: "PLL1_CTRL", 0x048: "IDIVA_CTRL", 0x04C: "IDIVB_CTRL", 0x050: "IDIVC_CTRL", 0x054: "IDIVD_CTRL",
    0x058: "IDIVE_CTRL", 0x05C: "BASE_SAFE_CLK", 0x060: "BASE_USB0_CLK", 0x064: "BASE_PERIPH_CLK",
    0x068: "BASE_USB1_CLK", 0x06C: "BASE_M4_CLK", 0x070: "BASE_SPIFI_CLK", 0x074: "BASE_SPI_CLK",
    0x078: "BASE_PHY_RX_CLK", 0x07C: "BASE_PHY_TX_CLK", 0x080: "BASE_APB1_CLK", 0x084: "BASE_APB3_CLK",
    0x088: "BASE_LCD_CLK", 0x08C: "BASE_ADCHS_CLK", 0x090: "BASE_SDIO_CLK", 0x094: "BASE_SSP0_CLK",
    0x098: "BASE_SSP1_CLK", 0x09C: "BASE_UART0_CLK", 0x0A0: "BASE_UART1_CLK", 0x0A4: "BASE_UART2_CLK",
    0x0A8: "BASE_UART3_CLK", 0x0AC: "BASE_OUT_CLK", 0x0C0: "BASE_AUDIO_CLK", 0x0C4: "BASE_CGU_OUT0_CLK",
    0x0C8: "BASE_CGU_OUT1_CLK",
}
CLK_SEL = {0x00: "32k", 0x01: "IRC", 0x02: "ENET_RX", 0x03: "ENET_TX", 0x04: "GP_CLKIN", 0x06: "XTAL",
           0x07: "PLL0USB", 0x08: "PLL0AUDIO", 0x09: "PLL1", 0x0C: "IDIVA", 0x0D: "IDIVB", 0x0E: "IDIVC",
           0x0F: "IDIVD", 0x10: "IDIVE"}
CCU1 = 0x40051000
BRANCH_STAT = {  # CFG offset + 4
    "M4_SCT": 0x46C, "M4_TIMER0": 0x524, "M4_TIMER1": 0x52C, "M4_RITIMER": 0x604, "M4_TIMER2": 0x61C,
    "M4_TIMER3": 0x624, "M4_SSP0": 0x51C, "M4_SSP1": 0x62C, "APB1_I2C0": 0x214, "APB3_I2C1": 0x10C,
    "PERIPH_SGPIO": 0x71C, "M4_GPIO": 0x414, "M4_SCU": 0x534, "M4_USB0": 0x42C, "M4_DMA": 0x444,
}
PERIPH = {
    "SGPIO": (0x40101000, "PERIPH_SGPIO",
              [(f"OUT_MUX_CFG{i}", 0x000 + 4 * i) for i in range(16)] + [(f"SGPIO_MUX_CFG{i}", 0x040 + 4 * i) for i in range(16)]
              + [(f"SLICE_MUX_CFG{i}", 0x080 + 4 * i) for i in range(16)] + [(f"PRESET{i}", 0x140 + 4 * i) for i in range(16)]
              + [(f"COUNT{i}", 0x180 + 4 * i) for i in range(16)] + [(f"POS{i}", 0x1C0 + 4 * i) for i in range(16)]
              + [("GPIO_INREG", 0x210), ("GPIO_OENREG", 0x218), ("CTRL_ENABLE", 0x21C), ("CTRL_DISABLE", 0x220),
                 ("ENABLE_CLR_0", 0xF00 + 0x08), ("STATUS_0", 0xF00 + 0x0C), ("ENABLE_CLR_1", 0xF20 + 0x08),
                 ("STATUS_1", 0xF20 + 0x0C), ("ENABLE_CLR_2", 0xF40 + 0x08), ("STATUS_2", 0xF40 + 0x0C),
                 ("ENABLE_CLR_3", 0xF60 + 0x08), ("STATUS_3", 0xF60 + 0x0C)]),
    "SCT": (0x40000000, "M4_SCT", [("CONFIG", 0x000), ("CTRL", 0x004), ("LIMIT", 0x008), ("HALT", 0x00C),
                                   ("STOP", 0x010), ("START", 0x014), ("COUNT", 0x040), ("STATE", 0x044),
                                   ("INPUT", 0x048), ("OUTPUT", 0x050)]
            + [(f"MATCH{i}", 0x100 + 4 * i) for i in range(8)] + [(f"MATCHREL{i}", 0x200 + 4 * i) for i in range(8)]),
}
TIMER_REGS = [("IR", 0x00), ("TCR", 0x04), ("TC", 0x08), ("PR", 0x0C), ("PC", 0x10), ("MCR", 0x14), ("MR0", 0x18),
              ("MR1", 0x1C), ("MR2", 0x20), ("MR3", 0x24), ("CCR", 0x28), ("CR0", 0x2C), ("CR1", 0x30), ("EMR", 0x3C),
              ("CTCR", 0x70)]
for name, base, branch in (("TIMER0", 0x40084000, "M4_TIMER0"), ("TIMER1", 0x40085000, "M4_TIMER1"),
                           ("TIMER2", 0x400C3000, "M4_TIMER2"), ("TIMER3", 0x400C4000, "M4_TIMER3")):
    PERIPH[name] = (base, branch, TIMER_REGS)
PERIPH["RITIMER"] = (0x400C0000, "M4_RITIMER", [("COMPVAL", 0x0), ("MASK", 0x4), ("CTRL", 0x8), ("COUNTER", 0xC)])
PERIPH["PININT"] = (0x40087000, "M4_GPIO", [("ISEL", 0x00), ("IENR", 0x04), ("IENF", 0x10), ("RISE", 0x1C),
                                           ("FALL", 0x20), ("IST", 0x24)])
SCU = [("SFSCLK0", 0x40086C00), ("SFSCLK1", 0x40086C04), ("SFSCLK2", 0x40086C08), ("SFSCLK3", 0x40086C0C),
       ("PINTSEL0", 0x40086E00), ("PINTSEL1", 0x40086E04)]
RAM = [("g_settings_pages", 0x10003C24, 128), ("image_stage_c_pattern_stored", 0x10009AA0, 64),
       ("g_rate_epoch", 0x10003C08, 8)]


def decode_cgu(c: dict, xtal_hz: float) -> dict:
    """Frequencies from the CGU words (PLL1 integer mode; IDIV chains)."""
    f = {"XTAL": xtal_hz, "IRC": 12e6, "32k": 32768.0}
    p1 = c["PLL1_CTRL"]
    if not p1 & 1:
        src = f.get(CLK_SEL.get((p1 >> 24) & 0x1F, ""), 0.0)
        m, n, p = ((p1 >> 16) & 0xFF) + 1, ((p1 >> 12) & 3) + 1, 2 ** (((p1 >> 8) & 3) + 1)
        direct, fbsel = (p1 >> 7) & 1, (p1 >> 6) & 1
        fcco = src * m / n * (1 if fbsel else (1 if direct else p))
        f["PLL1"] = src * m / n if (direct or fbsel) else src * m / (n * p)
        f["PLL1_detail"] = {"M": m, "N": n, "P": p, "DIRECT": direct, "FBSEL": fbsel, "src": CLK_SEL.get((p1 >> 24) & 0x1F)}
    f["PLL0USB"] = 480e6 if c["PLL0USB_STAT"] & 1 else 0.0
    for i, nm in enumerate("ABCDE"):
        v = c[f"IDIV{nm}_CTRL"]
        if v & 1:
            continue
        width = 2 if nm == "A" else (8 if nm == "E" else 4)
        src = f.get(CLK_SEL.get((v >> 24) & 0x1F, ""), 0.0)
        f[f"IDIV{nm}"] = src / (((v >> 2) & ((1 << width) - 1)) + 1)
        f[f"IDIV{nm}_detail"] = {"div": ((v >> 2) & ((1 << width) - 1)) + 1, "src": CLK_SEL.get((v >> 24) & 0x1F)}
    for k in [k for k in CGU_REGS.values() if k.startswith("BASE_")]:
        v = c[k]
        f[k] = None if v & 1 else (CLK_SEL.get((v >> 24) & 0x1F, f"sel{(v >> 24) & 0x1F:#x}"),
                                   f.get(CLK_SEL.get((v >> 24) & 0x1F, ""), None))
    return f


# On the HT-201 (2026-12-17) a read of a CCU1 register whose base clock is powered down
# (CLK_APB3_I2C1, BASE_APB3_CLK off) failed and left the debug bus stuck: every later read
# failed and the firmware's stream stopped until a power cycle. So the default is the CGU
# (always clocked) and RAM; CCU1 branches are read only when their base clock runs.
SAFE = ["CGU", "RAM"]
BRANCH_BASE = {"APB1_I2C0": "BASE_APB1_CLK", "APB3_I2C1": "BASE_APB3_CLK", "PERIPH_SGPIO": "BASE_PERIPH_CLK"}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--out", help="JSON file")
    ap.add_argument("--xtal-mhz", type=float, default=12.0, help="crystal frequency (default 12)")
    ap.add_argument("--only", default=",".join(SAFE),
                    help=f"blocks to read, comma-separated (default {','.join(SAFE)}; also {','.join(PERIPH)}). "
                         "A peripheral is read only when its CCU1 branch clock runs; even so, read one new "
                         "peripheral at a time: a debugger read of a stalled peripheral hung this firmware once")
    args = ap.parse_args()
    only = [b.strip() for b in args.only.split(",") if b.strip()]
    R: dict = {"t_mono_ns": time.monotonic_ns()}

    def hx(v):
        if isinstance(v, int):
            return f"0x{v:08X}"
        if isinstance(v, list):
            return " -> ".join(f"0x{x:08X}" for x in v)
        return v

    def show(name, d):
        print(f"{name}: " + ", ".join(f"{k}={hx(v)}" for k, v in d.items() if v != 0), flush=True)

    with JLinkSession() as s:
        def rd(a):
            try:
                return s.read32(a)
            except Exception as e:
                return f"read failed ({type(e).__name__})"
        R["CGU"] = {n: rd(CGU + o) for o, n in CGU_REGS.items()}
        R["CCU1_STAT"] = {}
        if "CCU1_STAT" in only or any(p in only for p in PERIPH):
            for n, o in BRANCH_STAT.items():
                base = R["CGU"].get(BRANCH_BASE.get(n, "BASE_M4_CLK"))
                if not isinstance(base, int) or base & 1:
                    R["CCU1_STAT"][n] = "not read: base clock powered down"
                else:
                    R["CCU1_STAT"][n] = rd(CCU1 + o)
        if "CGU" in only:
            show("CGU", R["CGU"])
        if "CCU1_STAT" in only:
            show("CCU1_STAT", R["CCU1_STAT"])
        if "SCU" in only:
            R["SCU"] = {n: rd(a) for n, a in SCU}
            show("SCU", R["SCU"])
        if "RAM" in only:
            R["RAM"] = {n: s.read8(a, k).hex() for n, a, k in RAM}
            for n, h in R["RAM"].items():
                print(f"{n}: {h}", flush=True)
        for name, (base, branch, regs) in PERIPH.items():
            if name not in only:
                continue
            st = R["CCU1_STAT"].get(branch)
            if not isinstance(st, int) or not st & 1:
                R[name] = f"skipped: branch clock {branch} off ({hx(st)})"
                print(f"{name}: {R[name]}", flush=True)
                continue
            print(f"{name}: reading ...", flush=True)
            snap = []
            for _ in range(2):
                snap.append({n: rd(base + o) for n, o in regs})
                time.sleep(0.04)
            R[name] = {n: (snap[0][n] if snap[0][n] == snap[1][n] else [snap[0][n], snap[1][n]]) for n, _ in regs}
            show(name, R[name])
        R["halted"] = s.halted()
    if all(isinstance(v, int) for v in R["CGU"].values()):
        R["freq"] = decode_cgu(R["CGU"], args.xtal_mhz * 1e6)
        print("freq: " + ", ".join(f"{k}={v / 1e6:.4f} MHz" if isinstance(v, float) else f"{k}={v}"
                                   for k, v in R["freq"].items()))
    print(f"core halted: {R['halted']}")
    if args.out:
        with open(args.out, "w") as f:
            json.dump(R, f, indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
