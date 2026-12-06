#!/usr/bin/env bash
# Upload and start the USB demo (app-2) by default. A supplied file goes
# into the primary app slot, APP_SLOT_BASE, and is started with `boot <addr>`.
#
# bootloader-app must be running: after a reset or power-up it always is.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(dirname "$here")

if [ $# -gt 0 ]; then
    app_base=$(awk '$1 == "APP_SLOT_BASE" { print $3 }' "$root/layout.mk")
    exec "$here/usb.sh" --write "$1" "boot $app_base"
fi

make -C "$root/app-2" > /dev/null
app2_base=$(awk '$1 == "APP2_BASE" { print $3 }' "$root/layout.mk")
"$here/usb-flash.sh" "$root/app-2/app-2.bin" "$app2_base"
"$here/boot-2.sh"

# The app brings up its own USB port; give it a moment to enumerate.
for _ in 1 2 3 4 5 6 7 8 9 10; do
    sleep 1
    reply=$("$here/usb.sh" version 2>/dev/null) || continue
    case $reply in
        ""|"(no reply"*|bootloader-app*) ;;       # not the app (yet)
        *) echo "$reply"; exit 0 ;;
    esac
done
echo "the app didn't answer on USB within 10 s (fine if it has no USB serial)" >&2
exit 1
