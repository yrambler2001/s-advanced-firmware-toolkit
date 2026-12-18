#!/usr/bin/env python3
"""Measure the LPC4330 core clock live, and read the interrupt priorities, over J-Link, without halting.

    tools/bench/.venv/bin/python tools/bench/cpuclk.py [--seconds 20] [--out cpuclk.json]

- The core clock, two ways, against the host's monotonic clock:
  - SysTick (the one to trust): the firmware runs SysTick on the core clock (CSR = 7, CLKSOURCE = 1;
    FW-V1 helpers.c systick_start) with RVR + 1 = SystemCoreClock / 100. SysTick keeps counting while
    the core sleeps in WFI. CVR is read back to back (~0.2 ms a read) for --seconds and the elapsed
    cycles are summed modulo RVR + 1 over the steps shorter than 2 ms (a longer host gap could hide a
    whole SysTick period and is left out, cycles and time alike).
  - DWT CYCCNT (for comparison): it stops while the core sleeps, so it gives the awake share only. If
    DEMCR.TRCENA or DWT_CTRL.CYCCNTENA is off, it is switched on (debug registers only).
- The clock words: CGU PLL1_CTRL/STAT, BASE_M4_CLK, BASE_USB0_CLK, the IDIVs and PLL0USB (reads only).
- The NVIC: ISER0-1 (enabled IRQs), IPR0-13 (the priority bytes), SCB SHPR1-3, AIRCR and VTOR (reads only).
  The SysTick control word is not read: reading it clears COUNTFLAG.
No CCU, timer or other peripheral block is read.
"""
from __future__ import annotations

import argparse
import json
import sys
import time

from benchlib import JLinkSession

DEMCR, DWT_CTRL, DWT_CYCCNT = 0xE000EDFC, 0xE0001000, 0xE0001004
CGU = 0x40050000
CGU_WORDS = {"PLL0USB_STAT": 0x1C, "PLL0USB_CTRL": 0x20, "PLL0USB_MDIV": 0x24, "PLL0USB_NP_DIV": 0x28,
             "PLL1_STAT": 0x40, "PLL1_CTRL": 0x44, "IDIVA_CTRL": 0x48, "IDIVB_CTRL": 0x4C, "IDIVC_CTRL": 0x50,
             "IDIVD_CTRL": 0x54, "IDIVE_CTRL": 0x58, "BASE_USB0_CLK": 0x60, "BASE_PERIPH_CLK": 0x64,
             "BASE_M4_CLK": 0x6C, "BASE_SPIFI_CLK": 0x70}
CLK_SEL = {0x00: "32k", 0x01: "IRC", 0x04: "GP_CLKIN", 0x06: "XTAL", 0x07: "PLL0USB", 0x08: "PLL0AUDIO",
           0x09: "PLL1", 0x0C: "IDIVA", 0x0D: "IDIVB", 0x0E: "IDIVC", 0x0F: "IDIVD", 0x10: "IDIVE"}
# LPC43xx Cortex-M4 IRQ numbers (UM10503 table 'Connection of interrupt sources to the NVIC')
IRQ = {0: "DAC", 1: "M0APP", 2: "DMA", 4: "FLASH_EEPROM", 5: "ETHERNET", 6: "SDIO", 7: "LCD", 8: "USB0",
       9: "USB1", 10: "SCT", 11: "RITIMER", 12: "TIMER0", 13: "TIMER1", 14: "TIMER2", 15: "TIMER3", 16: "MCPWM",
       17: "ADC0", 18: "I2C0", 19: "I2C1", 20: "SPI", 21: "ADC1", 22: "SSP0", 23: "SSP1", 24: "USART0",
       25: "UART1", 26: "USART2", 27: "USART3", 28: "I2S0", 29: "I2S1", 30: "SPIFI", 31: "SGPIO",
       32: "PIN_INT0", 33: "PIN_INT1", 34: "PIN_INT2", 35: "PIN_INT3", 36: "PIN_INT4", 37: "PIN_INT5",
       38: "PIN_INT6", 39: "PIN_INT7", 40: "GINT0", 41: "GINT1", 42: "EVENTROUTER", 43: "C_CAN1",
       45: "ADCHS", 46: "ATIMER", 47: "RTC", 49: "WWDT", 50: "M0SUB", 51: "C_CAN0", 52: "QEI"}


def main() -> int:
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    ap.add_argument("--seconds", type=float, default=20)
    ap.add_argument("--out", help="write the result as JSON here")
    args = ap.parse_args()
    R: dict = {}
    with JLinkSession() as s:
        if s.halted():
            raise SystemExit("cpuclk: the core is halted; not measuring")
        R["cgu"] = {k: f"0x{s.read32(CGU + o):08x}" for k, o in CGU_WORDS.items()}
        R["base_m4_src"] = CLK_SEL.get((int(R["cgu"]["BASE_M4_CLK"], 16) >> 24) & 0x1F, "?")
        demcr, ctrl = s.read32(DEMCR), s.read32(DWT_CTRL)
        R["dwt_before"] = {"DEMCR": f"0x{demcr:08x}", "DWT_CTRL": f"0x{ctrl:08x}"}
        if not demcr & (1 << 24):
            s.jl.memory_write32(DEMCR, [demcr | (1 << 24)])
        ctrl = s.read32(DWT_CTRL)
        if not ctrl & 1:
            s.jl.memory_write32(DWT_CTRL, [ctrl | 1])
        R["dwt_after"] = {"DEMCR": f"0x{s.read32(DEMCR):08x}", "DWT_CTRL": f"0x{s.read32(DWT_CTRL):08x}"}
        samples = []  # (host mid-time ns, read duration ns, unwrapped count)
        last = None
        acc = 0
        end = time.monotonic() + args.seconds
        while time.monotonic() < end:
            t0 = time.monotonic_ns()
            c = s.read32(DWT_CYCCNT)
            t1 = time.monotonic_ns()
            if last is not None:
                acc += (c - last) & 0xFFFFFFFF
            last = c
            samples.append(((t0 + t1) // 2, t1 - t0, acc))
            time.sleep(0.25)
        # SysTick: back-to-back reads of CVR
        rvr = s.read32(0xE000E014)
        period = rvr + 1
        cyc = dt_sum = 0
        steps = dropped = 0
        end = time.monotonic() + args.seconds
        t0 = time.monotonic_ns(); prev = s.read32(0xE000E018); t1 = time.monotonic_ns()
        prev_t = (t0 + t1) // 2
        while time.monotonic() < end:
            t0 = time.monotonic_ns(); cur = s.read32(0xE000E018); t1 = time.monotonic_ns()
            t = (t0 + t1) // 2
            if t - prev_t < 2_000_000 and t1 - t0 < 1_000_000:
                cyc += (prev - cur) % period
                dt_sum += t - prev_t
                steps += 1
            else:
                dropped += 1
            prev, prev_t = cur, t
        R["systick"] = {"RVR_plus_1": period, "steps": steps, "dropped": dropped, "seconds_used": round(dt_sum / 1e9, 3),
                        "core_hz": round(cyc / (dt_sum / 1e9)), "implied_SystemCoreClock_belief_hz": period * 100}
        # CYCCNT: least squares on the samples with the shortest read round trip (the least host jitter)
        good = sorted(samples, key=lambda x: x[1])[: max(8, len(samples) * 3 // 4)]
        n = len(good)
        mx = sum(g[0] for g in good) / n
        my = sum(g[2] for g in good) / n
        slope = sum((g[0] - mx) * (g[2] - my) for g in good) / sum((g[0] - mx) ** 2 for g in good)
        R["cyccnt"] = {"samples": len(samples), "used": n, "span_s": round((samples[-1][0] - samples[0][0]) / 1e9, 3),
                       "first_to_last_hz": round((samples[-1][2] - samples[0][2]) / ((samples[-1][0] - samples[0][0]) / 1e9)),
                       "fit_hz": round(slope * 1e9), "read_rtt_us_median": sorted(x[1] for x in samples)[len(samples) // 2] / 1000}
        iser = [s.read32(0xE000E100 + 4 * i) for i in range(2)]
        ipr = b"".join(s.read32(0xE000E400 + 4 * i).to_bytes(4, "little") for i in range(14))
        R["nvic_enabled"] = {IRQ.get(i, str(i)): {"irq": i, "prio_byte": f"0x{ipr[i]:02x}", "prio": ipr[i] >> 5}
                             for i in range(53) if iser[i // 32] >> (i % 32) & 1}
        R["nvic_nonzero_prio_disabled"] = {IRQ.get(i, str(i)): f"0x{ipr[i]:02x}" for i in range(53)
                                           if ipr[i] and not iser[i // 32] >> (i % 32) & 1}
        R["scb"] = {"AIRCR": f"0x{s.read32(0xE000ED0C):08x}", "VTOR": f"0x{s.read32(0xE000ED08):08x}",
                    "SHPR1": f"0x{s.read32(0xE000ED18):08x}", "SHPR2": f"0x{s.read32(0xE000ED1C):08x}",
                    "SHPR3": f"0x{s.read32(0xE000ED20):08x}", "SYST_RVR": f"0x{s.read32(0xE000E014):08x}",
                    "BASEPRI_note": "BASEPRI/PRIMASK are core registers: not readable without a halt"}
    print(json.dumps(R, indent=1))
    if args.out:
        with open(args.out, "w") as f:
            json.dump(R, f, indent=1)
    return 0


if __name__ == "__main__":
    sys.exit(main())
