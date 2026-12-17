/* Stage 1 for local SRAM: something else copies it to 0x10000000 and starts
 * it there, with the SPIFI flash already readable (memory mode). */
BL_ORIGIN = 0x10000000;
INCLUDE bl.ld
