/*
 * Shared by bootloader-main, bootloader-app and app-1: flash layout, the
 * "is this image bootable" check, the reset-like handoff, and chip reset.
 */
#ifndef BOOT_COMMON_H_
#define BOOT_COMMON_H_

#include <stdint.h>

/* ---- Flash layout ------------------------------------------------------ */

/* The image addresses come from layout.mk; the Makefiles pass them with -D:
 *   BLMAIN_BASE    bootloader-main
 *   BLAPP_BASE     bootloader-app: always booted
 *   APP_SLOT_BASE  app slot: written and started over USB
 *   APP2_BASE     app-2 USB demo
 *   APP3_BASE     app-3 USB fixture
 *   APP4_BASE     app-4 bootloader dump
 *   APP5_BASE     app-5 firmware dump
 *   APP6_BASE     app-6 bootloader encoder
 *   APP7_BASE     app-7 firmware encoder
 *   APP8_BASE     app-8 settings decoder
 *   APP9_BASE     app-9 settings encoder
 *   APP10_BASE    app-10 JTAG control
 *   APP11_BASE    combined USB utility
 *   SPIFI_SIZE     size of the flash part (4 MB) */
#if !defined(BLMAIN_BASE) || !defined(BLAPP_BASE) || !defined(APP_SLOT_BASE) \
    || !defined(APP2_BASE) || !defined(APP3_BASE) || !defined(APP4_BASE) \
    || !defined(APP5_BASE) || !defined(APP6_BASE) || !defined(APP7_BASE) \
    || !defined(APP8_BASE) || !defined(APP9_BASE) || !defined(APP10_BASE) || !defined(APP11_BASE) \
    || !defined(SPIFI_SIZE)
#error "flash layout missing: build through the Makefiles (layout.mk)"
#endif

#define SPIFI_BASE      0x14000000u     /* SPIFI memory window               */
#define SPIFI_ALIAS     0x80000000u     /* second window onto the same flash */
#define FLASH_BLOCK     0x00010000u     /* 64 KB erase block; each image is one */
#define BLMAIN_SIZE     FLASH_BLOCK
#define BLAPP_SIZE      FLASH_BLOCK
#define APP_SLOT_SIZE   FLASH_BLOCK

/* Each image: a whole block of its own, not block 0 (bootloader-jmp). */
#define BC_BLOCK_OK(a)  ((a) % FLASH_BLOCK == 0 && (a) > SPIFI_BASE \
                         && (a) - SPIFI_BASE + FLASH_BLOCK <= SPIFI_SIZE)
_Static_assert(BC_BLOCK_OK(BLMAIN_BASE) && BC_BLOCK_OK(BLAPP_BASE)
               && BC_BLOCK_OK(APP_SLOT_BASE) && BC_BLOCK_OK(APP2_BASE)
               && BC_BLOCK_OK(APP3_BASE) && BC_BLOCK_OK(APP4_BASE)
               && BC_BLOCK_OK(APP5_BASE) && BC_BLOCK_OK(APP6_BASE) && BC_BLOCK_OK(APP7_BASE)
               && BC_BLOCK_OK(APP8_BASE) && BC_BLOCK_OK(APP9_BASE) && BC_BLOCK_OK(APP10_BASE)
               && BC_BLOCK_OK(APP11_BASE), "layout.mk: each image needs a 64 KB "
               "block of its own inside the flash, after block 0");
_Static_assert(BLMAIN_BASE != BLAPP_BASE && BLMAIN_BASE != APP_SLOT_BASE
               && BLAPP_BASE != APP_SLOT_BASE && APP2_BASE != BLMAIN_BASE
               && APP2_BASE != BLAPP_BASE && APP2_BASE != APP_SLOT_BASE
               && APP3_BASE != BLMAIN_BASE && APP3_BASE != BLAPP_BASE
               && APP3_BASE != APP_SLOT_BASE && APP3_BASE != APP2_BASE
               && APP4_BASE != BLMAIN_BASE && APP4_BASE != BLAPP_BASE
               && APP4_BASE != APP_SLOT_BASE && APP4_BASE != APP2_BASE && APP4_BASE != APP3_BASE
               && APP5_BASE != BLMAIN_BASE && APP5_BASE != BLAPP_BASE
               && APP5_BASE != APP_SLOT_BASE && APP5_BASE != APP2_BASE
               && APP5_BASE != APP3_BASE && APP5_BASE != APP4_BASE
               && APP6_BASE != BLMAIN_BASE && APP6_BASE != BLAPP_BASE
               && APP6_BASE != APP_SLOT_BASE && APP6_BASE != APP2_BASE
               && APP6_BASE != APP3_BASE && APP6_BASE != APP4_BASE && APP6_BASE != APP5_BASE
               && APP7_BASE != BLMAIN_BASE && APP7_BASE != BLAPP_BASE
               && APP7_BASE != APP_SLOT_BASE && APP7_BASE != APP2_BASE
               && APP7_BASE != APP3_BASE && APP7_BASE != APP4_BASE
               && APP7_BASE != APP5_BASE && APP7_BASE != APP6_BASE
               && APP8_BASE != BLMAIN_BASE && APP8_BASE != BLAPP_BASE
               && APP8_BASE != APP_SLOT_BASE && APP8_BASE != APP2_BASE
               && APP8_BASE != APP3_BASE && APP8_BASE != APP4_BASE
               && APP8_BASE != APP5_BASE && APP8_BASE != APP6_BASE && APP8_BASE != APP7_BASE
               && APP9_BASE != BLMAIN_BASE && APP9_BASE != BLAPP_BASE
               && APP9_BASE != APP_SLOT_BASE && APP9_BASE != APP2_BASE
               && APP9_BASE != APP3_BASE && APP9_BASE != APP4_BASE
               && APP9_BASE != APP5_BASE && APP9_BASE != APP6_BASE
               && APP9_BASE != APP7_BASE && APP9_BASE != APP8_BASE
               && APP10_BASE != BLMAIN_BASE && APP10_BASE != BLAPP_BASE
               && APP10_BASE != APP_SLOT_BASE && APP10_BASE != APP2_BASE
               && APP10_BASE != APP3_BASE && APP10_BASE != APP4_BASE
               && APP10_BASE != APP5_BASE && APP10_BASE != APP6_BASE
               && APP10_BASE != APP7_BASE && APP10_BASE != APP8_BASE && APP10_BASE != APP9_BASE
               && APP11_BASE != BLMAIN_BASE && APP11_BASE != BLAPP_BASE
               && APP11_BASE != APP_SLOT_BASE && APP11_BASE != APP2_BASE
               && APP11_BASE != APP3_BASE && APP11_BASE != APP4_BASE
               && APP11_BASE != APP5_BASE && APP11_BASE != APP6_BASE
               && APP11_BASE != APP7_BASE && APP11_BASE != APP8_BASE
               && APP11_BASE != APP9_BASE && APP11_BASE != APP10_BASE, "layout.mk: images overlap");

/* ---- Image check ------------------------------------------------------- */

/* Initial SP must be word aligned and point into (or at the top of) SRAM. */
static inline int stack_ok(uint32_t sp)
{
    if (sp & 3u)
        return 0;
    return (sp > 0x10000000u && sp <= 0x10020000u) ||   /* local SRAM 128 KB */
           (sp > 0x10080000u && sp <= 0x10092000u) ||   /* local SRAM  72 KB */
           (sp > 0x20000000u && sp <= 0x20010000u);     /* AHB SRAM    64 KB */
}

enum link { LINK_BAD, LINK_IN_PLACE, LINK_SHADOW };

/* Which address was the image at `base` linked for, judging by its reset
 * vector? In place (base or its 0x80000000 alias), the 0x0 shadow, or
 * something it can't run at. */
static inline enum link how_linked(uint32_t pc, uint32_t base, uint32_t size)
{
    if (!(pc & 1u))                                   /* must be Thumb */
        return LINK_BAD;
    pc &= ~1u;
    uint32_t alias = base - SPIFI_BASE + SPIFI_ALIAS;
    if (pc - base < size || pc - alias < size)
        return LINK_IN_PLACE;
    if (pc < size)
        return LINK_SHADOW;
    return LINK_BAD;
}

/* sp/pc are the image's first two vector-table words. */
static inline int vectors_bootable(uint32_t sp, uint32_t pc, uint32_t base, uint32_t size)
{
    return stack_ok(sp) && how_linked(pc, base, size) != LINK_BAD;
}

static inline int image_bootable(uint32_t base, uint32_t size)
{
    const volatile uint32_t *v = (const volatile uint32_t *)base;
    return vectors_bootable(v[0], v[1], base, size);
}

/* ---- Reset-like handoff ------------------------------------------------ */

#define BC_REG(a)           (*(volatile uint32_t *)(a))
#define BC_CREG_M4MEMMAP    BC_REG(0x40043100u)   /* base 0x00000000.. shadows */
#define BC_SCB_ICSR         BC_REG(0xE000ED04u)
#define BC_SCB_VTOR         BC_REG(0xE000ED08u)
#define BC_SYST_CSR         BC_REG(0xE000E010u)
#define BC_NVIC_ICER(n)     BC_REG(0xE000E180u + 4u * (n))
#define BC_NVIC_ICPR(n)     BC_REG(0xE000E280u + 4u * (n))

/* r0 = initial SP, r1 = reset handler. */
__attribute__((naked, noinline, noreturn, unused))
static void bc_jump(uint32_t sp, uint32_t pc)
{
    (void)sp; (void)pc;
    __asm volatile(
        "movs r2, #0        \n"
        "msr  control, r2   \n"   /* privileged, MSP, no FP context active */
        "isb                \n"
        "msr  msp, r0       \n"   /* image's initial stack pointer        */
        "mvn  lr, #0        \n"   /* LR = 0xFFFFFFFF, like after reset     */
        "bx   r1            \n");
}

/*
 * Start the image at `base` as if from reset: SysTick off, every interrupt
 * disabled and un-pended, VTOR (or the 0x0 shadow) pointed at the image,
 * MSP = word 0, CONTROL = 0, LR = 0xFFFFFFFF, jump to word 1.
 * Returns only if the image isn't bootable. The caller must not be running
 * from the 0x0 shadow (it may get re-pointed).
 */
__attribute__((unused))
static void start_image(uint32_t base, uint32_t size)
{
    const volatile uint32_t *img = (const volatile uint32_t *)base;
    uint32_t sp = img[0];
    uint32_t pc = img[1];
    enum link how = how_linked(pc, base, size);

    if (how == LINK_BAD || !stack_ok(sp))
        return;

    __asm volatile("cpsid i" ::: "memory");
    BC_SYST_CSR = 0;
    for (unsigned i = 0; i < 8; i++) {
        BC_NVIC_ICER(i) = 0xFFFFFFFFu;
        BC_NVIC_ICPR(i) = 0xFFFFFFFFu;
    }
    BC_SCB_ICSR = (1u << 25) | (1u << 27);    /* un-pend SysTick and PendSV */

    if (how == LINK_SHADOW) {
        BC_CREG_M4MEMMAP = base;              /* image expects to live at 0x0 */
        BC_SCB_VTOR      = 0;
    } else {
        BC_SCB_VTOR      = base;
    }
    __asm volatile("dsb\n\tisb\n\tcpsie i" ::: "memory");  /* PRIMASK=0, as at reset */

    bc_jump(sp, pc);
}

/* ---- Chip reset -------------------------------------------------------- */

/* Full chip reset via the watchdog: the boot ROM runs again, so the boot
 * chain comes back up in bootloader-app. Falls back to SYSRESETREQ. */
__attribute__((noreturn, unused))
static void chip_reset(void)
{
    __asm volatile("cpsid i" ::: "memory");
    BC_REG(0x40080000u) = 3u;                 /* WWDT MOD: WDEN | WDRESET */
    BC_REG(0x40080004u) = 0xFFu;              /* WWDT TC: shortest timeout */
    BC_REG(0x40080008u) = 0xAAu;              /* WWDT FEED sequence starts it */
    BC_REG(0x40080008u) = 0x55u;
    for (volatile uint32_t i = 0; i < 1000000u; i++)
        ;
    BC_REG(0xE000ED0Cu) = 0x05FA0004u;        /* AIRCR: SYSRESETREQ */
    for (;;)
        ;
}

#endif
