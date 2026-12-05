/*
 * Loader lives in the first 64 KB of the SPIFI flash.
 *
 * It is linked at the absolute SPIFI address 0x14000000 (not at the
 * 0x00000000 shadow) on purpose: the boot ROM jumps to the reset vector
 * value, so the loader then runs from 0x140xxxxx, and re-pointing the
 * shadow (CREG->M4MEMMAP) cannot pull the code out from under the PC.
 */
MEMORY
{
  FLASH (rx)  : ORIGIN = 0x14000000, LENGTH = 64K
  RAM   (rwx) : ORIGIN = 0x10000000, LENGTH = 128K
}

ENTRY(Reset_Handler)
_estack = ORIGIN(RAM) + LENGTH(RAM);

SECTIONS
{
  .text :
  {
    KEEP(*(.vectors))
    *(.text*)
    *(.rodata*)
  } > FLASH

  /* There is no .data/.bss start-up code: refuse to link if any is needed. */
  .data (NOLOAD) : { *(.data*) } > RAM
  .bss  (NOLOAD) : { *(.bss*) *(COMMON) } > RAM
  ASSERT(SIZEOF(.data) == 0 && SIZEOF(.bss) == 0,
         "bl: loader must stay stateless (no .data/.bss)")
}
