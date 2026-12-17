/*
 * bootloader-main: runs in place from its own 64 KB block. The Makefile passes
 * SELF_ORIGIN (BLMAIN_BASE from layout.mk).
 */
MEMORY
{
  FLASH (rx)  : ORIGIN = SELF_ORIGIN, LENGTH = 64K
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
    KEEP(*(.author))
  } > FLASH

  /* There is no .data/.bss start-up code: refuse to link if any is needed. */
  .data (NOLOAD) : { *(.data*) } > RAM
  .bss  (NOLOAD) : { *(.bss*) *(COMMON) } > RAM
  ASSERT(SIZEOF(.data) == 0 && SIZEOF(.bss) == 0,
         "bootloader-main: keep it stateless (no .data/.bss)")
  ASSERT(ADDR(.text) == ORIGIN(FLASH), "vector table must be at the image start")
}
