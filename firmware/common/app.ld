/*
 * Shared linker script for bootloader-app and both apps. Each runs in place
 * from a 64 KB flash block; the Makefile passes its address as
 * --defsym=APP_ORIGIN=... (from layout.mk).
 */
MEMORY
{
  FLASH (rx)  : ORIGIN = APP_ORIGIN, LENGTH = 64K
  RAM   (rwx) : ORIGIN = 0x10000000, LENGTH = 128K      /* local SRAM bank 1 */
  RAM2  (rw)  : ORIGIN = 0x10080000, LENGTH = 72K       /* local SRAM bank 2 */
}

ENTRY(Reset_Handler)
_estack = ORIGIN(RAM) + LENGTH(RAM);
__app_start = ORIGIN(FLASH);

SECTIONS
{
  .text :
  {
    KEEP(*(.vectors))
    *(.text*)
    *(.rodata*)
    KEEP(*(.author))
    . = ALIGN(4);
  } > FLASH

  /* Unwind tables some libgcc helpers carry. */
  .ARM.exidx : { *(.ARM.exidx* .gnu.linkonce.armexidx.*) } > FLASH

  /* .data, plus .ramfunc: code that must run from RAM (copied with .data). */
  .data :
  {
    . = ALIGN(4);
    _sdata = .;
    *(.ramfunc*)
    *(.data*)
    . = ALIGN(4);
    _edata = .;
  } > RAM AT > FLASH
  _sidata = LOADADDR(.data);

  .bss (NOLOAD) :
  {
    . = ALIGN(4);
    _sbss = .;
    *(.bss*)
    *(COMMON)
    . = ALIGN(4);
    _ebss = .;
  } > RAM

  /* Big buffers that don't need zeroing (e.g. bootloader-app's 64 KB). */
  .ram2 (NOLOAD) : { *(.ram2*) } > RAM2

  ASSERT(ADDR(.text) == ORIGIN(FLASH), "vector table must be at the image start")
  ASSERT(_ebss + 8192 <= _estack, "less than 8 KiB left for the stack")
}
