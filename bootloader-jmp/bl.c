/*
 * bootloader-jmp: stage 1 for the LPC4330, booted from SPIFI flash.
 *
 *   Boot ROM --> 0x14000000  this: jump to the next stage's reset handler
 *                    |
 *                    +-----> 0x142E0000  bootloader-main vector table; word 1
 *                                        (0x142E0004) = its reset handler
 *
 * This stage sets nothing up. Stack pointer, VTOR, etc. are the next stage's
 * job. It is meant to be written once and never touched again.
 */
#include <stdint.h>

#ifndef TARGET_OFFSET
#define TARGET_OFFSET   0x002E0000u
#endif
#define TARGET_BASE     (0x14000000u + TARGET_OFFSET)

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
