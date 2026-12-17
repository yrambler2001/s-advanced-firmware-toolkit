/*
 * Shared by every build of stage 1. bl-<ADDR>.ld sets BL_ORIGIN, the address
 * the loader is linked at and runs from, then includes this file. (Zig's cc
 * driver doesn't pass --defsym through to the linker.)
 *
 * The flash build is linked at the absolute SPIFI address 0x14000000, not at
 * the 0x00000000 shadow, on purpose: the boot ROM jumps to the reset vector
 * value, so the loader then runs from 0x140xxxxx, and re-pointing the shadow
 * (CREG->M4MEMMAP) cannot pull the code out from under the PC.
 */
MEMORY
{
  IMAGE (rx)  : ORIGIN = BL_ORIGIN,  LENGTH = 64K
  RAM   (rwx) : ORIGIN = 0x10000000, LENGTH = 128K
}

ENTRY(Reset_Handler)
_estack = ORIGIN(RAM) + LENGTH(RAM);

SECTIONS
{
  /DISCARD/ : { *(.ARM.exidx*) *(.ARM.extab*) }

  .text :
  {
    KEEP(*(.vectors))
    *(.text*)
    *(.rodata*)
    KEEP(*(.author))
  } > IMAGE

  /* There is no .data/.bss start-up code: refuse to link if any is needed. */
  .data (NOLOAD) : { *(.data*) } > RAM
  .bss  (NOLOAD) : { *(.bss*) *(COMMON) } > RAM
  ASSERT(SIZEOF(.data) == 0 && SIZEOF(.bss) == 0,
         "bl: loader must stay stateless (no .data/.bss)")
}
