#!/usr/bin/env bash
# Reset the LPC4330 over J-Link and let it run (boot ROM -> bootloader-jmp
# -> bootloader-main -> bootloader-app).
#
#   tools/jlink/reset.sh
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)

"$here/jlink.sh" r g > /dev/null
echo "ok: reset, running"
