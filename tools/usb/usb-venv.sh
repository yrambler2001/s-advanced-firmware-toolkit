venv=${BL_VENV:-$here/../.venv}
if ! "$venv/bin/python" -c 'import usb.core, serial' 2>/dev/null; then
    echo "setting up $venv with PyUSB and pyserial ..." >&2
    if [ ! -x "$venv/bin/python" ]; then
        python3 -m venv "$venv"
    fi
    "$venv/bin/python" -m pip install -q --disable-pip-version-check pyusb pyserial
fi
