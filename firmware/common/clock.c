/*
 * Clock set-up for an LPC4330 with a 24 MHz crystal (shared by both apps):
 *   CPU   (BASE_M4_CLK)   96 MHz  <- PLL1     <- crystal
 *   USB0  (BASE_USB0_CLK) 480 MHz <- PLL0USB  <- crystal
 *   SPIFI (BASE_SPIFI_CLK) 12 MHz <- IRC  (see step 1)
 *
 * Register layout from the LPC43xx user manual (UM10503), CGU chapter.
 * Untested on hardware: if the device never enumerates, check this first.
 */
#include "clock.h"

#define REG(a)              (*(volatile uint32_t *)(a))

#define CGU_BASE            0x40050000u
#define XTAL_OSC_CTRL       REG(CGU_BASE + 0x018u)
#define PLL0USB_STAT        REG(CGU_BASE + 0x01Cu)
#define PLL0USB_CTRL        REG(CGU_BASE + 0x020u)
#define PLL0USB_MDIV        REG(CGU_BASE + 0x024u)
#define PLL0USB_NP_DIV      REG(CGU_BASE + 0x028u)
#define PLL1_STAT           REG(CGU_BASE + 0x040u)
#define PLL1_CTRL           REG(CGU_BASE + 0x044u)
#define BASE_USB0_CLK       REG(CGU_BASE + 0x060u)
#define BASE_M4_CLK         REG(CGU_BASE + 0x06Cu)
#define BASE_SPIFI_CLK      REG(CGU_BASE + 0x070u)

#define CCU1_CLK_M4_USB0    REG(0x40051428u)   /* USB0 register/DMA bus clock */
#define CCU1_CLK_USB0       REG(0x40051800u)   /* USB0 480 MHz branch         */
#define CREG0               REG(0x40043004u)
#define CREG0_USB0PHY_PD    (1u << 5)          /* 1 = USB0 PHY powered down   */

/* CLK_SEL values (bits 28:24 of PLL and base-clock registers) */
#define SRC_IRC             0x01u
#define SRC_XTAL            0x06u
#define SRC_PLL0USB         0x07u
#define SRC_PLL1            0x09u
#define CLK_SEL(src)        ((uint32_t)(src) << 24)
#define AUTOBLOCK           (1u << 11)         /* glitch-free source switch   */
#define PD                  (1u << 0)          /* power down                  */

#define XTAL_PD             (1u << 0)          /* "ENABLE" bit: 1 = off       */
#define XTAL_BYPASS         (1u << 1)
#define XTAL_HF             (1u << 2)          /* 15-25 MHz crystal range     */

#define PLL1_LOCK           (1u << 0)
#define PLL1_FBSEL          (1u << 6)          /* integer mode                */
#define PLL1_PSEL(p)        ((uint32_t)(p) << 8)
#define PLL1_NSEL(n)        ((uint32_t)(n) << 12)
#define PLL1_MSEL(m)        ((uint32_t)(m) << 16)

#define PLL0USB_LOCK        (1u << 0)
/* DIRECTI | DIRECTO | CLKEN, plus bits 13/14 as in NXP LPCOpen's USB PLL setup */
#define PLL0USB_CTRL_RUN    (0x0000601Cu | CLK_SEL(SRC_XTAL))
/* M = 10: Fout = Fcco = 2 * M * 24 MHz = 480 MHz. MDEC = 0xFF, SELP = 6,
 * SELI = 12, SELR = 0. The same formula gives NXP's 0x06167FFA (M = 20)
 * for a 12 MHz crystal. */
#define PLL0USB_MDIV_24MHZ  0x030C00FFu

static void spin(uint32_t n)
{
    while (n--)
        __asm volatile("nop");
}

void clock_init(void)
{
    /* 1. Run CPU and SPIFI from the internal 12 MHz IRC while PLL1 is
     *    rebuilt. We execute from SPIFI, so its clock must not come from PLL1
     *    while PLL1 restarts. A lower SPIFI clock is always safe for the
     *    flash; raise it later (e.g. via an IDIV from PLL1) if you need
     *    faster execute-in-place. */
    BASE_SPIFI_CLK = CLK_SEL(SRC_IRC) | AUTOBLOCK;
    BASE_M4_CLK    = CLK_SEL(SRC_IRC) | AUTOBLOCK;

    /* 2. Start the 24 MHz crystal. BYPASS and ENABLE must not change in the
     *    same write. Then wait for it to settle (>250 us at any CPU clock). */
    XTAL_OSC_CTRL &= ~XTAL_BYPASS;
    XTAL_OSC_CTRL = (XTAL_OSC_CTRL & ~XTAL_PD) | XTAL_HF;
    spin(100000);

    /* 3. PLL1 = 96 MHz, integer mode: Fout = M * Fin / N = 4 * 24 / 1,
     *    Fcco = 2 * P * Fout = 192 MHz (must be 156-320 MHz). */
    PLL1_CTRL |= PD;
    PLL1_CTRL = CLK_SEL(SRC_XTAL) | AUTOBLOCK | PLL1_FBSEL |
                PLL1_MSEL(4 - 1) | PLL1_NSEL(1 - 1) | PLL1_PSEL(0);
    while (!(PLL1_STAT & PLL1_LOCK))
        ;
    BASE_M4_CLK = CLK_SEL(SRC_PLL1) | AUTOBLOCK;

    /* 4. PLL0USB = 480 MHz for the USB0 high-speed PHY. */
    PLL0USB_CTRL   = PLL0USB_CTRL_RUN | PD;
    PLL0USB_MDIV   = PLL0USB_MDIV_24MHZ;
    PLL0USB_NP_DIV = 0;                      /* N and P bypassed (DIRECTI/O) */
    PLL0USB_CTRL   = PLL0USB_CTRL_RUN;
    while (!(PLL0USB_STAT & PLL0USB_LOCK))
        ;

    /* 5. USB0 clocks on, then power up the PHY. The branch clocks are on
     *    after reset; set them anyway in case the boot ROM turned them off. */
    BASE_USB0_CLK = CLK_SEL(SRC_PLL0USB) | AUTOBLOCK;
    CCU1_CLK_M4_USB0 |= 1u;
    CCU1_CLK_USB0    |= 1u;
    CREG0 &= ~CREG0_USB0PHY_PD;
}

void clock_deinit(void)
{
    /* Undo clock_init() before handing over to another image, so it starts
     * close to post-reset state: CPU on the 12 MHz IRC, PLLs and USB off.
     * The crystal keeps running (harmless); SPIFI stays on the IRC. */
    CREG0 |= CREG0_USB0PHY_PD;
    BASE_USB0_CLK = CLK_SEL(SRC_PLL0USB) | AUTOBLOCK | PD;
    PLL0USB_CTRL |= PD;
    BASE_M4_CLK = CLK_SEL(SRC_IRC) | AUTOBLOCK;
    PLL1_CTRL |= PD;
}

/* ------------------------------------------------------------------ */

#define SYST_CSR    REG(0xE000E010u)
#define SYST_RVR    REG(0xE000E014u)
#define SYST_CVR    REG(0xE000E018u)

static volatile uint32_t ms_ticks;

void systick_init(void)
{
    SYST_RVR = CPU_HZ / 1000u - 1u;
    SYST_CVR = 0;
    SYST_CSR = 7u;                  /* core clock, interrupt, enable */
}

void SysTick_Handler(void)
{
    ms_ticks++;
}

uint32_t millis(void)
{
    return ms_ticks;
}
