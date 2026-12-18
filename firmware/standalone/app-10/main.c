/* app-10: defer the camera RPC handoff out of USB interrupt context.
 *
 * Experimental branch (v17). Diff vs the committed Route-A twin is commented
 * line-by-line: every changed line carries a trailing comment that says what
 * it does and why. v17 = v16 + the Route-A USB teardown restored verbatim in
 * launcher_prepare (the v11 diagnostic cut is undone; that cut is the prime
 * suspect for BLAPP's usbcdc_idle wfi hang with no cafe:4001). */
#include <stdint.h>
#include "boot_common.h"

#define REG(a) (*(volatile uint32_t *)(uintptr_t)(a))
#define ICSR REG(0xE000ED04u)
#define VTOR REG(0xE000ED08u)
#define SHPR3 REG(0xE000ED20u)
#define SCB_SCR REG(0xE000ED10u)
#define SYST_CSR REG(0xE000E010u)
#define USB_CMD REG(0x40006140u)

extern uint32_t _estack;
static void launcher_pendsv(void);
static void transition(void); /* fwd: naked Reset_Handler asm takes this address; body below */

/* REGFILE GPREG1 progress codes (battery domain; survive any reset):
 *   0xCAFE0001 entered from the overflow, own SP set
 *   0xCAFE0002 PendSV armed + pended, returning to the interrupted code
 *   0xCAFE0003 launcher_prepare entered
 *   0xCAFE0004 launcher_prepare done
 *   0xCAFE0005 launcher_thread reached (BLAPP handoff begins)
 *   0xCAFE0006 BLAPP not bootable
 *   0xCAFE0007 start_image returned (BLAPP refused to start)
 * AHB SRAM 0x2000F000 = 0xC0DEF00D is the immediate, RAM-visible arrival
 * marker (gone on reset, so it only proves the latest entry). */

/* The saved return address enters here with NO argument contract: r0-r3 are
 * whatever the overflow leaves behind (measured live: r2 = 0x10000000, r3 =
 * junk) and the very first store through them bus-faults. So this prologue
 * touches no inherited register as memory: write the arrival marker, write
 * GPREG1, install our own SP, then hand the argument-free state to C. */
__attribute__((naked, noreturn)) void Reset_Handler(void) /* was: int Reset_Handler(uint32_t, uint32_t, uint32_t *out, uint16_t *len) — the 4-arg ABI is a fiction for the AA02 jump */
{
    __asm volatile(
        "ldr  r0, =0x2000F000   \n" /* r0 = AHB marker address — a literal load, not an inherited register */
        "ldr  r1, =0xC0DEF00D   \n" /* r1 = arrival magic */
        "str  r1, [r0]          \n" /* RAM-visible "we got here"; dies on reset, so it dates the latest attempt */
        "ldr  r0, =0x40041004   \n" /* r0 = REGFILE GPREG1 (battery domain — survives reset, unlike AHB) */
        "ldr  r1, =0xCAFE0001   \n" /* code 1 = entered, before anything risky */
        "str  r1, [r0]          \n" /* first durable checkpoint: a reset finding only 0001 means the entry itself failed */
        "ldr  r0, =_estack      \n" /* r0 = this image's top-of-stack (0x10020000, from app.ld) */
        "mov  sp, r0            \n" /* install OUR stack — the SP the overflow left is mid-camera-frame; from here C calls are safe. Replaces (void)ignored0; (void)ignored1; */
        "ldr  r0, =transition   \n" /* r0 = the C function below */
        "bx   r0                \n"); /* tail-jump, no BL, no return address pushed — the old LR (camera code) is abandoned. Replaces *out=0x10080dc0 / *len=2 (the bus-fault stores) and the old entry's image_bootable+SHPR3 (moved into transition) */
}

/* Measured: a plain C return resumes comm_fsm_step with r4-r9 still holding
 * the overflow bytes (the pop {r4-r9,pc} never ran) and the camera resets.
 * And staying here does not work either: the whole hijack runs inside the
 * camera's SysTick handler, PendSV at priority 0xE0 cannot preempt a running
 * exception, and while we sit here nothing feeds the watchdog - the WWDT
 * resets the chip first (measured: parked at the WFI with PendSV pended,
 * PENDSTSET live, and the chip still rebooted).
 * So: raise PendSV above the running SysTick, pend it, and return to the
 * payload's own watchdog-feed loop (0x100811C9, the proven parking address).
 * PendSV preempts immediately (priority 0x00 over SysTick's 0x60), and the
 * handoff runs in PendSV context. launcher_prepare no longer requires
 * VECTACTIVE == 0: it never does, because we deliberately preempt SysTick.
 * The original wait was "wait until the camera's own exceptions have
 * unwound" - we cannot wait for that, we are inside one, and the cameras
 * USB/SysTick chain does not need to unwind for the handoff to work. */
#define PAYLOAD_PARK 0x100811C9u /* the proven nochin park address: payload+1, the RX-buffer feed loop that keeps WWDT fed */
__attribute__((noinline, used)) static void transition(void) /* new function — "used" keeps it in the binary (asm calls it), "noinline" pins one address */
{
    if (!image_bootable(BLAPP_BASE, FLASH_BLOCK)) { /* same guard as the old entry, but we now own the stack and can record the verdict */
        REG(0x40041004u) = 0xCAFE0006u; /* code 6 = BLAPP vectors not bootable — splits "jump never ran" from "jump ran, target refused" (old code did `return 1`) */
        for (;;) /* park forever so a debugger can halt us and read the code */
            ;
    }
    SHPR3 = (SHPR3 & ~(0xffu << 16)) | (0x00u << 16); /* LOAD-BEARING: PendSV 0xE0 → 0x00. Old value made PendSV wait for every other exception; we are INSIDE one (SysTick) and will never finish it, so it must preempt us instead */
    *(volatile uint32_t *)(uintptr_t)(VTOR + 0x38u) = (uint32_t)(uintptr_t)launcher_pendsv; /* unchanged in effect: vector 14 (offset 0x38) → our PendSV, patched through the camera's VTOR rather than re-pointing the whole table */
    __asm volatile("dsb\n\tisb" ::: "memory"); /* unchanged: barrier so priority+vector writes are visible before the pend takes */
    ICSR = 1u << 28; /* unchanged: PENDSVSET — with priority now 0x00 over SysTick's 0x60 this preempts immediately instead of waiting forever */
    REG(0x40041004u) = 0xCAFE0002u; /* code 2 = PendSV armed and pended — last write before control leaves this function (old code did `return 0`) */
    register void (*park)(void) = (void (*)(void))PAYLOAD_PARK; /* feed-loop address in a register — GCC emits blx, Thumb bit from the |1 in the address itself (C9 is odd) */
    park(); /* run the payload feed loop. We do NOT return into comm_fsm_step (r4-r9 still overflow → reset); we park in proven code and let PendSV preempt */
}

__attribute__((used, section(".vectors")))
const uintptr_t vectors[] = { (uintptr_t)&_estack, (uintptr_t)Reset_Handler }; /* unchanged line — word1 now automatically points at the new naked entry */

/* Called in PendSV, preempting the camera's SysTick handler by design. */ /* was: "Only begin teardown once all other exceptions have unwound" — inverted on purpose */
__attribute__((used, noinline)) static void launcher_prepare(void)
{
    REG(0x40041004u) = 0xCAFE0003u; /* code 3 = PendSV entered, prepare started — proves the preempt path fired (old code's first statement was the VECTACTIVE wait, now gone) */
    /* Camera firmware sets SLEEPONEXIT. Leaving it set can sleep forever on
     * exception return and prevents the bootloader's foreground USB task. */
    SCB_SCR = 0; /* unchanged: clear SLEEPONEXIT */
    SYST_CSR = 0; /* unchanged: SysTick off */
    for (unsigned i = 0; i < 8; ++i) { /* unchanged: all NVIC IRQs */
        REG(0xE000E180u + i * 4u) = 0xffffffffu; /* ICER: disable */
        REG(0xE000E280u + i * 4u) = 0xffffffffu; /* ICPR: clear pending */
    }
    ICSR = (1u << 25) | (1u << 27); /* unchanged: un-pend SysTick and PendSV */

    /* Stop DMA only if its bus clock is running. */
    if (REG(0x40051444u) & 1u) { /* unchanged: DMA clock-gate check */
        for (unsigned i = 0; i < 8; ++i)
            REG(0x40002110u + i * 0x20u) &= ~1u; /* DMA channel disable */
        REG(0x40002030u) = 0; /* DMA master off */
    }

    /* USB teardown, verbatim Route A (proven to cafe:4001 on this rig).
     * Measured with this block in place: CAFE0004 + USB_CMD=0x00080000
     * (reset done, controller stopped) and the host still on the camera.
     * The exception return never completed into launcher_thread. v11 cut the
     * block to see whether start_image itself is reachable; it is (v15/v16
     * land in BLAPP usbcdc_idle), but BLAPP then sits in `wfi` with the USB
     * IRQs it waits on still ICER'd and a half-alive controller — no
     * cafe:4001. v10 already proved this block RUNS and is NOT the
     * CAFE0004→CAFE0005 blocker, so the cut bought nothing and is undone:
     * the controller must be cleanly stopped and the host must see the
     * detach before bootloader-app re-inits the bus. */
    if (REG(0x4005142cu) & 1u) { /* USB clock-gate on? touch the controller only if it is clocked */
        REG(0x40006148u) = 0; /* USBINTR = 0 — no USB interrupt while we own the core */
        USB_CMD &= ~1u; /* clear RUN — controller stops processing the bus */
        unsigned timeout = 1000000u; /* the Route-A bounded waits; a hang here means the core never quiesced */
        while (REG(0x400061b0u) && --timeout) ; /* wait ENDPTPRIME == 0 — all primed endpoints drained */
        if (!timeout) /* ENDPTPRIME never cleared */
            for (;;) ; /* park so a debugger can halt us and see the stuck prime */
        REG(0x400061b4u) = 0xffffffffu; /* ENDPTFLUSH = all — drop every endpoint FIFO */
        timeout = 1000000u;
        while (REG(0x400061b4u) && --timeout) ; /* wait ENDPTFLUSH == 0 — FIFOs actually empty */
        if (!timeout) /* ENDPTFLUSH never cleared */
            for (;;) ; /* park: flush stuck */
        /* Keep the controller stopped until the host sees the detach. */
        for (volatile unsigned i = 0; i < 300000u; ++i) ; /* ~detach window so the host emits the unplug event */
        USB_CMD |= 2u; /* controller reset */
        timeout = 1000000u;
        while ((USB_CMD & 2u) && --timeout) ; /* wait reset self-clear */
        if (!timeout) /* reset never completed */
            for (;;) ; /* park: reset stuck */
    }
    __asm volatile("dsb\n\tisb" ::: "memory"); /* unchanged */
    /* LOAD-BEARING (measured 2026-12-12): we are now INSIDE PendSV at
     * priority 0x00. USB0's IRQ is also 0x00 (BLAPP never sets IPR[8]), so
     * it can neither preempt this handler nor wake a wfi in it — the v17
     * bench hung in BLAPP with USBINTR armed, USBSTS events uncleared
     * (0x1C4) and no cafe:4001, while a clean J-Link boot of the same
     * bootloader-app enumerated. Drop PendSV to 0xE0 so USB (0x00) and
     * SysTick (0x60, re-armed by BLAPP's systick_init) can preempt the
     * handoff loop. The running exception's priority is read from SHPR3
     * live, so this takes effect on the next IRQ, including one already
     * pended. */
    SHPR3 = (SHPR3 & ~(0xffu << 16)) | (0xE0u << 16); /* PendSV 0x00 → 0xE0: yield the CPU to USB and SysTick */
    REG(0x40041004u) = 0xCAFE0004u; /* code 4 = prepare finished — last word seen on every variant before the handoff */
}

__attribute__((used, noinline, noreturn)) static void launcher_thread(void)
{
    REG(0x40041004u) = 0xCAFE0005u; /* code 5 = exception return survived, BLAPP handoff begins — never appeared in v8-v14, which is how we know the return path was the blocker */
    start_image(BLAPP_BASE, FLASH_BLOCK); /* unchanged */
    REG(0x40041004u) = 0xCAFE0007u; /* code 7 = start_image RETURNED — BLAPP vectors were valid at check time but the jump failed; distinct from code 6 */
    for (;;) ; /* unchanged */
}

/* Measured: the hand-built exception return (mvn lr,#6; bx lr -> 0xFFFFFFF9) from
 * PendSV never reaches launcher_thread - the camera resets before CAFE0005, on
 * every variant (FPCA cleared, explicit bx r1, v12-v14). This Cortex-M4 r0p1
 * chip was entered from an exception context the overflow corrupted, and the
 * return path is the one thing we cannot get clean from here.
 * So do not return: run the handoff directly in PendSV context. start_image
 * re-disables everything and bc_jump re-initializes MSP/CONTROL before the
 * first instruction of bootloader-app runs; IPSR stays 14, which that
 * foreground USB-polling loop never observes (it uses no interrupts). */
__attribute__((naked, noreturn)) static void launcher_pendsv(void)
{
    __asm volatile(
        "cpsid i\n" /* unchanged: enter prepare with interrupts masked */
        "mrs  r1, control\n" /* NEW: read CONTROL — we need to clear the FP-context-active bit */
        "bic  r1, r1, #4\n" /* NEW: FPCA=0 so any return-frame discipline is basic 8-word, not FP-extended 26-word (wrong size would pop garbage) */
        "msr  control, r1\n" /* NEW: write it back before any frame math matters */
        "bl launcher_prepare\n" /* unchanged */
        "ldr r0, =_estack\n" /* unchanged: r0 = 0x10020000 */
        "sub r0, r0, #32\n" /* unchanged: r0 = frame base (8 words) */
        "mov sp, r0\n" /* NEW: SP at the frame being built — old code never moved SP, and the C call below (which pushes) would smash the camera's live stack. Replaces nothing in the old code (old code did msr msp,r0 later, for the exception return only) */
        "movs r1, #0\n" /* unchanged: r1 = 0 for the five zero stores */
        "str r1, [r0, #0]\n" /* unchanged: r0 = 0 */
        "str r1, [r0, #4]\n" /* unchanged: r1 = 0 */
        "str r1, [r0, #8]\n" /* unchanged: r2 = 0 */
        "str r1, [r0, #12]\n" /* unchanged: r3 = 0 */
        "str r1, [r0, #16]\n" /* unchanged: r12 = 0 */
        "mvns r1, r1\n" /* unchanged: r1 = 0xFFFFFFFF */
        "str r1, [r0, #20]\n" /* unchanged: lr = 0xFFFFFFFF */
        "ldr r1, =launcher_thread\n" /* unchanged: r1 = handler address */
        "bic r1, r1, #1\n" /* unchanged: strip Thumb for the frame's PC slot (exception return uses the xPSR T-bit instead) */
        "str r1, [r0, #24]\n" /* unchanged: pc = launcher_thread */
        "movs r1, #1\n" /* unchanged */
        "lsls r1, r1, #24\n" /* unchanged: r1 = 0x01000000 */
        "str r1, [r0, #28]\n" /* unchanged: xPSR = clean Thumb */
        "ldr r0, =%0\n" /* NEW: r0 = BLAPP_BASE (0x14340000) — first arg of start_image; %0 is the compile-time constant from the "i" operand below. Replaces "msr msp, r0" */
        "ldr r1, =0x00010000\n" /* NEW: r1 = FLASH_BLOCK (64 KB) — second arg (bootability-check size). Replaces "ldr lr, =0xfffffff9" */
        "bl %1\n" /* NEW: call start_image(BLAPP_BASE, FLASH_BLOCK) DIRECTLY in PendSV context — no exception return, no thread-mode hop; bc_jump inside it sets MSP/CONTROL itself before the first BLAPP instruction. Replaces "bx lr" */
        "b .\n" /* NEW: if start_image ever returns (BLAPP refused), park here forever */
        :                     /* no outputs */
        : "i"(BLAPP_BASE),    /* NEW operand: bind BLAPP_BASE as an immediate into the literal pool */
        "i"(start_image));    /* NEW operand: bind start_image's address the same way (bl through a literal, not a raw relocation) */
}
