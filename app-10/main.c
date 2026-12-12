/* app-10: defer the camera RPC handoff out of USB interrupt context. */
#include <stdint.h>
#include "boot_common.h"

#define REG(a) (*(volatile uint32_t *)(uintptr_t)(a))
#define ICSR REG(0xE000ED04u)
#define VTOR REG(0xE000ED08u)
#define SHPR3 REG(0xE000ED20u)
#define SCB_SCR REG(0xE000ED10u)
#define SYST_CSR REG(0xE000E010u)
#define USB_CMD REG(0x40006140u)

extern uint32_t _estack;
static void launcher_pendsv(void);

/* The RPC stub tail-branches here with its original r2/r3 output arguments.
 * Schedule the transition at lowest exception priority, then return normally
 * so USB and any pre-empted exception can unwind. */
int Reset_Handler(uint32_t ignored0, uint32_t ignored1, uint32_t *out, uint16_t *len)
{
    (void)ignored0; (void)ignored1;
    *out = 0x10080dc0u;
    *len = 2;
    if (!image_bootable(BLAPP_BASE, FLASH_BLOCK))
        return 1;
    SHPR3 = (SHPR3 & ~(0xffu << 16)) | (0xffu << 16);
    *(volatile uint32_t *)(uintptr_t)(VTOR + 0x38u) = (uint32_t)(uintptr_t)launcher_pendsv;
    __asm volatile("dsb\n\tisb" ::: "memory");
    ICSR = 1u << 28;
    return 0;
}

__attribute__((used, section(".vectors")))
const uintptr_t vectors[] = { (uintptr_t)&_estack, (uintptr_t)Reset_Handler };

/* Called in PendSV. Only begin teardown once all other exceptions have
 * unwound. The frame below returns to a fresh thread-mode stack. */
__attribute__((used, noinline)) static void launcher_prepare(void)
{
    if (!(ICSR & (1u << 11)))
        for (;;) ;
    /* Camera firmware sets SLEEPONEXIT. Leaving it set can sleep forever on
     * exception return and prevents the bootloader's foreground USB task. */
    SCB_SCR = 0;
    SYST_CSR = 0;
    for (unsigned i = 0; i < 8; ++i) {
        REG(0xE000E180u + i * 4u) = 0xffffffffu;
        REG(0xE000E280u + i * 4u) = 0xffffffffu;
    }
    ICSR = (1u << 25) | (1u << 27);

    /* Stop DMA only if its bus clock is running. */
    if (REG(0x40051444u) & 1u) {
        for (unsigned i = 0; i < 8; ++i)
            REG(0x40002110u + i * 0x20u) &= ~1u;
        REG(0x40002030u) = 0;
    }

    /* Reset USB while its clock is available. */
    if (REG(0x4005142cu) & 1u) {
        REG(0x40006148u) = 0; /* USBINTR */
        USB_CMD &= ~1u;
        unsigned timeout = 1000000u;
        while (REG(0x400061b0u) && --timeout) ; /* ENDPTPRIME */
        if (!timeout)
            for (;;) ;
        REG(0x400061b4u) = 0xffffffffu; /* ENDPTFLUSH */
        timeout = 1000000u;
        while (REG(0x400061b4u) && --timeout) ;
        if (!timeout)
            for (;;) ;
        /* Keep the controller stopped until the host sees the detach. */
        for (volatile unsigned i = 0; i < 300000u; ++i) ;
        USB_CMD |= 2u;
        timeout = 1000000u;
        while ((USB_CMD & 2u) && --timeout) ;
        if (!timeout)
            for (;;) ;
    }
    __asm volatile("dsb\n\tisb" ::: "memory");
}

__attribute__((used, noinline, noreturn)) static void launcher_thread(void)
{
    start_image(BLAPP_BASE, FLASH_BLOCK);
    for (;;) ;
}

__attribute__((naked, noreturn)) static void launcher_pendsv(void)
{
    __asm volatile(
        "cpsid i\n"
        "bl launcher_prepare\n"
        "ldr r0, =_estack\n"
        "sub r0, r0, #32\n"
        "movs r1, #0\n"
        "str r1, [r0, #0]\n"
        "str r1, [r0, #4]\n"
        "str r1, [r0, #8]\n"
        "str r1, [r0, #12]\n"
        "str r1, [r0, #16]\n"
        "mvns r1, r1\n"
        "str r1, [r0, #20]\n"
        "ldr r1, =launcher_thread\n"
        "bic r1, r1, #1\n"
        "str r1, [r0, #24]\n"
        "movs r1, #1\n"
        "lsls r1, r1, #24\n"
        "str r1, [r0, #28]\n"
        "msr msp, r0\n"
        "ldr lr, =0xfffffff9\n"
        "bx lr\n");
}
