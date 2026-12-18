/*
 * plain-loader in SPIFI flash block 0 (see plain.c). The vector table is at
 * 0x14000000 and the code at +0x400: 0x20..0x3FF stays erased (the section's fill,
 * 0xFF), as the firmware reads 0x14000218 as its per-device key cell.
 */
MEMORY
{
  IMAGE (rx)  : ORIGIN = 0x14000000, LENGTH = 4K
  RAM   (rwx) : ORIGIN = 0x10080000, LENGTH = 72K
}

ENTRY(Reset_Handler)

SECTIONS
{
  /DISCARD/ : { *(.ARM.exidx*) *(.ARM.extab*) }

  .text :
  {
    KEEP(*(.vectors))
    . = ORIGIN(IMAGE) + 0x400;
    *(.text*)
    *(.rodata*)
    KEEP(*(.author))
  } > IMAGE =0xFFFFFFFF

  /* There is no .data/.bss start-up code: refuse to link if any is needed. */
  .data (NOLOAD) : { *(.data*) } > RAM
  .bss  (NOLOAD) : { *(.bss*) *(COMMON) } > RAM
  ASSERT(SIZEOF(.data) == 0 && SIZEOF(.bss) == 0,
         "plain-loader must stay stateless (no .data/.bss)")
}
