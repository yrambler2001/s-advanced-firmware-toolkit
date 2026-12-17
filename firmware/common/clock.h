#ifndef CLOCK_H_
#define CLOCK_H_

#include <stdint.h>

#define CPU_HZ  96000000u   /* core clock after clock_init() */

/* 24 MHz crystal -> CPU 96 MHz (PLL1), USB0 480 MHz (PLL0USB), USB0 PHY on. */
void clock_init(void);

/* Back to the 12 MHz IRC with PLLs and USB off, before starting another image. */
void clock_deinit(void);

/* 1 ms SysTick; millis() counts from here. */
void systick_init(void);
uint32_t millis(void);

#endif
