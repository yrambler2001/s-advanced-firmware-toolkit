/* Link address from -Wl,--defsym=APP_ORIGIN=...; stack top from PROBE_STACK
 * (default 0x10010000, which differs from the loaders' stack on purpose). */
_estack = DEFINED(PROBE_STACK) ? PROBE_STACK : 0x10010000;

SECTIONS
{
  . = APP_ORIGIN;
  .text : { KEEP(*(.vectors)) *(.text*) *(.rodata*) }
  /DISCARD/ : { *(.data*) *(.bss*) *(COMMON) }
}
