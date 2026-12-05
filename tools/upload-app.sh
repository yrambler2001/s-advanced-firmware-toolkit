#!/usr/bin/env bash
# Upload an image into the app slot (APP_SLOT_BASE in layout.mk, 0x14350000)
# over USB, start it, and ask it for its version.
#
#   tools/upload-app.sh               # make app-1, upload app-1/app-1.bin
#   tools/upload-app.sh FILE          # any slot image linked for the app slot
#
# bootloader-app must be running: after a reset or power-up it always is.
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
root=$(dirname "$here")

if [ $# -eq 0 ]; then
    make -C "$root/app-1" > /dev/null
    file=$root/app-1/app-1.bin
else
    file=$1
fi

"$here/usb.sh" --write "$file" boot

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
