/*
 * bootloader-jmp: stage 1 for the LPC4330, booted from SPIFI flash.
 *
 *   Boot ROM --> 0x14000000  this: jump to the next stage's reset handler
 *                    |
 *                    +-----> BLMAIN_BASE  bootloader-main vector table; word 1
 *                                         (BLMAIN_BASE + 4) = its reset handler
 *
 * BLMAIN_BASE comes from layout.mk (0x14330000). This stage sets nothing up.
 * Stack pointer, VTOR, etc. are the next stage's job. It is meant to be
 * written once and rarely touched again.
 */
#include <stdint.h>

#ifndef BLMAIN_BASE
#error "BLMAIN_BASE missing: build through the Makefile (layout.mk)"
#endif
#define TARGET_BASE     BLMAIN_BASE

typedef void (*vec_t)(void);

void Reset_Handler(void)
{
    /* Erased flash reads 0xFFFFFFFF: the branch faults into Fault_Handler. */
    (*(const vec_t *)(TARGET_BASE + 4u))();
}

static void Fault_Handler(void)
{
    for (;;)
        ;
}

extern uint32_t _estack;

/* Only what the boot ROM reads (SP, PC), the fault vectors in case the jump
 * goes wrong, and the checksum slot at 0x1C. */
__attribute__((section(".vectors"), used))
static const vec_t vectors[8] = {
    (vec_t)&_estack,    /* any valid RAM; the next stage sets its own SP */
    Reset_Handler,
    Fault_Handler,      /* NMI        */
    Fault_Handler,      /* HardFault  */
    Fault_Handler,      /* MemManage  */
    Fault_Handler,      /* BusFault   */
    Fault_Handler,      /* UsageFault */
    0,                  /* checksum, filled in by tools/cksum.py */
};
