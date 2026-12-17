#!/usr/bin/env bash
# What is the board doing? Reads it over J-Link without halting it.
#
#   tools/jlink/status.sh
#
# Shows which image is running (from VTOR), whether it's alive (its
# millisecond counter moves), core/fault state, flash mode, USB state and
# any breakpoints / vector catch left over from a debug session.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(cd "$here/../.." && pwd)
nm=${NM:-arm-none-eabi-nm}

ticks_addr() {          # address of ms_ticks in an ELF, or nothing
    [ -f "$1" ] && command -v "$nm" > /dev/null || return 0
    "$nm" "$1" | awk '$3 == "ms_ticks" { print "0x" $1 }'
}
lay() { awk -v k="$1" '$1 == k { print $3 }' "$root/firmware/layout.mk"; }
blmain_base=$(lay BLMAIN_BASE); blapp_base=$(lay BLAPP_BASE); slot_base=$(lay APP_SLOT_BASE)
app2_base=$(lay APP2_BASE)
blapp_ticks=$(ticks_addr "$root/build/bootloader-app.elf")
app2_ticks=$(ticks_addr "$root/build/app-2.elf")

# One mem32 per register: a block read that crosses a register that can't
# be read fails as a whole.
regs="0xE000ED08 0x40043100 0xE000EDF0 0xE000ED04 0xE000ED28 0xE000ED2C
      0x4000301C 0x4005001C 0x4005142C 0xE0002000 0xE0002008 0xE000200C
      0xE0002010 0xE0002014 0xE0002018 0xE000201C 0xE000EDFC"
cmds=()
for a in $regs; do cmds+=("mem32 $a,1"); done
for t in $blapp_ticks $app2_ticks; do cmds+=("mem32 $t,1"); done
cmds+=("sleep 250")
for t in $blapp_ticks $app2_ticks; do cmds+=("mem32 $t,1"); done
out=$("$here/jlink.sh" "${cmds[@]}")

# Value of register $1 (0x...), $2-th read of it (default 1st), or "".
val() {
    local key
    key=$(printf '%08X' $(($1)))
    printf '%s\n' "$out" | awk -v k="$key" -v n="${2:-1}" \
        '$1 == k && $2 == "=" && ++seen == n { print "0x" $3; exit }'
}
bit() { [ $(( (${1:-0} >> $2) & 1 )) -eq 1 ]; }

vtor=$(val 0xE000ED08)
case $(( ${vtor:-0} )) in
    $((blmain_base))) image="bootloader-main"; ticks= ;;
    $((blapp_base)))  image="bootloader-app";  ticks=$blapp_ticks ;;
    $((slot_base)))   image="app-1 (firmware loader)"; ticks= ;;
    $((app2_base)))   image="app-2 (USB demo)"; ticks=$app2_ticks ;;
    *)               image="unknown";         ticks= ;;
esac
echo "image     : $image (VTOR ${vtor:-?}, M4MEMMAP $(val 0x40043100))"

if [ -n "$ticks" ] && [ -n "$(val "$ticks" 2)" ]; then
    t1=$(val "$ticks" 1); t2=$(val "$ticks" 2)
    if [ $((t2)) -ne $((t1)) ]; then
        echo "alive     : yes, uptime $((t2)) ms"
    else
        echo "alive     : NO, ms counter stuck at $((t1)) ms"
    fi
fi

dhcsr=$(val 0xE000EDF0); icsr=$(val 0xE000ED04)
state=running
bit "$dhcsr" 18 && state="sleeping (WFI)"
bit "$dhcsr" 17 && state="halted by debugger"
bit "$dhcsr" 19 && state="LOCKUP"
vect=$(( icsr & 0x1FF ))
case $vect in
    0) ctx="thread mode" ;;
    3) ctx="in HardFault" ;;
    *) ctx="in exception $vect" ;;
esac
echo "core      : $state, $ctx"
cfsr=$(val 0xE000ED28); hfsr=$(val 0xE000ED2C)
if [ $((cfsr)) -ne 0 ] || [ $((hfsr)) -ne 0 ]; then
    echo "faults    : CFSR $cfsr HFSR $hfsr"
fi

stat=$(val 0x4000301C)
if bit "$stat" 0; then
    echo "flash     : memory mode (SPIFI STAT $stat)"
else
    echo "flash     : NOT in memory mode (SPIFI STAT $stat)"
fi

debug=
fpctrl=$(val 0xE0002000)
if bit "$fpctrl" 0; then
    for a in 0xE0002008 0xE000200C 0xE0002010 0xE0002014 0xE0002018 0xE000201C; do
        c=$(val $a)
        if bit "${c:-0}" 0; then
            debug="$debug breakpoint@$(printf '0x%08X' $(( (c & 0x1FFFFFFC) | ((c >> 31) & 1) * 2 )))"
        fi
    done
fi
demcr=$(val 0xE000EDFC)
[ $(( ${demcr:-0} & 0x7F1 )) -ne 0 ] && debug="$debug vector-catch(DEMCR $demcr)"
if [ -n "$debug" ]; then
    echo "debug     :$debug  <- run tools/jlink/clear-debug.sh"
fi

# USB registers only with the USB0 branch clock running: a read of a
# peripheral with its clock off can stall the bus.
pll=$(val 0x4005001C); usbclk=$(val 0x4005142C)
if bit "${usbclk:-0}" 0; then
    out=$("$here/jlink.sh" "mem32 0x40006140,1" "mem32 0x40006154,1" "mem32 0x40006184,1")
    cmd=$(val 0x40006140); addr=$(val 0x40006154); portsc=$(val 0x40006184)
    speeds=(full low high ?)
    line="controller $(bit "$cmd" 0 && echo running || echo stopped)"
    if bit "$portsc" 0; then
        line="$line, host connected at ${speeds[$(( (portsc >> 26) & 3 ))]} speed"
        line="$line, address $(( addr >> 25 ))"
        bit "$portsc" 7 && line="$line, suspended"
    else
        line="$line, no host"
    fi
    echo "usb       : $line (PLL0USB $(bit "$pll" 0 && echo locked || echo 'not locked'))"
else
    echo "usb       : clock off"
fi
