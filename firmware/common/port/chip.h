/*
 * Minimal stand-in for NXP LPCOpen's chip.h: only what TinyUSB's
 * portable/chipidea/ci_hs/ci_hs_lpc18_43.h uses.
 */
#ifndef CHIP_H_
#define CHIP_H_

#include <stdint.h>

#define LPC_USB0_BASE   0x40006000u
#define LPC_USB1_BASE   0x40007000u

typedef enum {
    USB0_IRQn = 8,
    USB1_IRQn = 9,
} IRQn_Type;

#define NVIC_ISER(n)    (*(volatile uint32_t *)(0xE000E100u + 4u * (n)))
#define NVIC_ICER(n)    (*(volatile uint32_t *)(0xE000E180u + 4u * (n)))

static inline void NVIC_EnableIRQ(IRQn_Type irq)
{
    NVIC_ISER((uint32_t)irq >> 5) = 1u << ((uint32_t)irq & 31u);
}

static inline void NVIC_DisableIRQ(IRQn_Type irq)
{
    NVIC_ICER((uint32_t)irq >> 5) = 1u << ((uint32_t)irq & 31u);
    __asm volatile("dsb\n\tisb" ::: "memory");
}

#endif
