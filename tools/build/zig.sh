#!/usr/bin/env bash
# Zig 0.17.1 (clang 22.1.8), the compiler bootloader-jmp is built with; it is
# pinned so the bytes come out the same everywhere. Runs the ziglang package
# from the private venv tools/.venv (installed on first use).
#
#   tools/build/zig.sh version
#   tools/build/zig.sh cc --version
set -euo pipefail
here=$(cd "$(dirname "$0")" && pwd)
venv=${BL_VENV:-$here/../.venv}
version=0.17.1

if ! "$venv/bin/python" -c "import importlib.metadata as m, sys
sys.exit(m.version('ziglang') != '$version')" 2>/dev/null; then
    echo "setting up $venv with ziglang==$version ..." >&2
    [ -x "$venv/bin/python" ] || python3 -m venv "$venv"
    "$venv/bin/pip" install -q --disable-pip-version-check "ziglang==$version"
fi
exec "$venv/bin/python" -m ziglang "$@"
