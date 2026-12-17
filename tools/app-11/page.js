"use strict";

const byId = id => document.getElementById(id);
const connect = byId("connect");
const promptInput = byId("command");
const logView = byId("log");
const statusLabel = byId("status");
const connectBootloader = byId("connect-bootloader");
const startApp = byId("start-app");
byId("app-address").textContent = appAddress;
const counters = { rx: 0, tx: 0 };
const supported = window.isSecureContext && !!navigator.usb?.requestDevice;
const commands = ["ping", "version", "uptime", "help", "jtag-status", "status", "echo", "flash-map"];
const blockSelect = byId("block");
const settingsResult = byId("settings-result");
const patchRows = document.querySelectorAll("[data-patch]");
const patchName = id => byId(`patch-name-${id}`).textContent;
byId("patch-address").textContent = `0x${imageTargets.firmware.addr}`;
let patchMatch = null;
const blockLabels = new Map();
for (const [target, { name, addr, magic }] of Object.entries(imageTargets)) {
    if (!magic) continue;
    blockLabels.set(addr, target === "main-bootloader" ? "Bootloader" : name);
    byId("write-target").add(new Option(`${name} · 0x${addr}`, target));
}
for (const button of document.querySelectorAll(".image-reads button")) {
    button.querySelector("code").textContent = `0x${imageTargets[button.dataset.dump].addr}`;
}
byId("image-read-detail").textContent =
    `Firmware scans from 0x${imageTargets.firmware.addr}, then falls back to 0x${imageTargets["main-bootloader"].addr}. ` +
    `Use Flash for raw blocks, including plaintext bootloaders and firmware 2 (0x${imageTargets["firmware-2"].addr}) and 3 (0x${imageTargets["firmware-3"].addr}).`;
byId("backup-detail").textContent =
    `Copy the full 64 KiB block from 0x${imageTargets["main-bootloader"].addr} to 0x${imageTargets.bootloader.addr} without decoding. This replaces the existing backup.`;
function updateSettingsDetail() {
    settingsResult.textContent = "";
    const { name, addr, size } = imageTargets[byId("variant").value];
    const offset = (parseInt(addr, 16) - flashBase).toString(16).padStart(6, "0");
    byId("settings-location").textContent = `Flash offset 0x${offset} · CPU address 0x${addr}`;
    byId("write-settings-detail").textContent =
        `${name} · 0x${addr}. Use ${size} decoded bytes or a block encoded for this device and variant.`;
}
byId("variant").onchange = updateSettingsDetail;
updateSettingsDetail();

for (let offset = 0; offset < flashSize; offset += blockSize) {
    const addr = (flashBase + offset).toString(16);
    const label = blockLabels.get(addr);
    const location = `0x${offset.toString(16).padStart(6, "0")} / 0x${addr}`;
    blockSelect.add(new Option(label ? `${location} · ${label}` : location, addr));
}
const actions = {
    "boot-firmware": ["Boot firmware", "This disconnects the app and starts the installed firmware."],
    reset: ["Reset device", "This disconnects the app and returns the board to the bootloader."],
};
let device = null;
let busy = false;

function log(kind, message) {
    const row = document.createElement("div");
    row.className = kind;
    const time = document.createElement("time");
    time.textContent = new Date().toTimeString().slice(0, 8);
    const label = document.createElement("b");
    label.textContent = kind.toUpperCase();
    const content = document.createElement("span");
    content.textContent = message;
    row.append(time, label, content);
    logView.append(row);
    if (logView.childElementCount > 500) logView.firstChild.remove();
    logView.scrollTop = logView.scrollHeight;
}

function notice(message = "") {
    byId("notice").hidden = !message;
    byId("notice").textContent = message;
}

let trafficFrame;
function traffic(direction, length) {
    counters[direction] += length;
    if (trafficFrame) return;
    trafficFrame = requestAnimationFrame(() => {
        trafficFrame = null;
        for (const [name, count] of Object.entries(counters)) {
            byId(name).textContent = count.toLocaleString() + " B";
        }
    });
}

function setBusy(activity) {
    if (!device || activity === "Identifying" || activity === "Writing") settingsResult.textContent = "";
    if (!device || activity === "Writing" || activity === "Checking firmware") patchMatch = null;
    busy = !!activity;
    byId("activity").textContent = activity || "Idle";
    statusLabel.classList.toggle("online", !!device);
    const bootloader = device instanceof Bootloader;
    statusLabel.textContent = bootloader ? "Bootloader connected" : device ? "Connected" : activity === "Connecting" ? "Connecting…" : "Disconnected";
    byId("pid").textContent = device ? device.transport.productId.toString(16) : "4111 / 4101";
    connect.querySelector("span").textContent = device ? "Disconnect" : "Connect device";
    connect.disabled = busy || !supported;
    for (const control of document.querySelectorAll(".pane button, .pane input, .pane select, #prompt button")) {
        control.disabled = busy || !supported || bootloader || (!device && control.closest(".actions") !== null);
    }
    updatePatchRows(activity);
    promptInput.disabled = !supported || bootloader;
    connectBootloader.hidden = !!device;
    startApp.disabled = busy || !bootloader;
    byId("boot-status").textContent = bootloader ? "Bootloader detected. Start the installed app to use the other tools."
        : device ? "The app is running. Use Commands → Reset to return to the bootloader."
        : "After a reset, select LPC4330 bootloader in the device picker.";
}

async function disconnect(message) {
    const active = device;
    device = null;
    if (!active) return;
    setBusy("Closing");
    try {
        await active.close();
    } catch (error) {
        if (!active.detached) log("err", error.message);
    }
    log("sys", message);
}

async function openDevice(products) {
    setBusy("Connecting");
    let connection;
    try {
        connection = await WebUSBTransport.request(products);
    } catch (error) {
        if (error.name !== "NotFoundError") throw error;
        log("sys", "No device selected.");
        return;
    }
    const bootloader = connection.productId === bootloaderProductId;
    const Session = bootloader ? Bootloader : App11;
    const candidate = new Session(connection, log, traffic);
    try {
        await candidate.open();
    } catch (error) {
        await candidate.close().catch(() => {});
        throw error;
    }
    device = candidate;
    if (bootloader) showPane("bootloader");
    else if (!byId("bootloader").hidden) showPane("commands");
    log("sys", `Connected to the ${bootloader ? "bootloader" : "app"} via WebUSB.`);
}

function timestamp(date = new Date()) {
    return date.toISOString().replace(/[:.]/g, "-");
}

function downloadFile([name, data], stamp = timestamp()) {
    const filename = `${name}-${stamp}.bin`;
    download(filename, new Blob([data], { type: "application/octet-stream" }));
    return filename;
}

function download(filename, blob) {
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = filename;
    try {
        link.click();
    } finally {
        setTimeout(() => URL.revokeObjectURL(link.href), 60000);
    }
    log("sys", `Download requested: ${filename} · ${blob.size.toLocaleString()} B`);
}

async function downloadBackup(backup) {
    const filename = downloadFile(backup);
    setBusy("Reviewing");
    if (!await ask("Continue writing", `Check that “${filename}” finished downloading. Cancel if the backup was blocked or not saved.`)) {
        throw new DeviceError("Cancelled. No blocks written.");
    }
    setBusy("Writing");
}

async function run(activity, operation, mode = App11) {
    if (busy || !supported) return;
    notice();
    try {
        if (!device) await openDevice(mode === Bootloader ? [bootloaderProductId] : undefined);
        if (!(device instanceof mode) || !operation) return;
        setBusy(activity);
        const result = await operation(device);
        if (Array.isArray(result)) {
            const stamp = timestamp();
            result.forEach(file => downloadFile(file, stamp));
        }
    } catch (error) {
        log("err", error.message);
        notice(error.message);
        if (!(error instanceof DeviceError)) {
            await disconnect("Connection closed. Reconnect and verify any interrupted write before retrying.");
        }
    } finally {
        if (device?.detached) await disconnect("USB device disconnected.");
        setBusy();
    }
}

function showPane(id) {
    for (const button of document.querySelectorAll("nav button")) {
        const target = button.getAttribute("aria-controls");
        button.setAttribute("aria-pressed", String(target === id));
        byId(target).hidden = target !== id;
    }
}

function ask(title, detail) {
    const dialog = byId("confirm");
    dialog.querySelector("h2").textContent = title + "?";
    dialog.querySelector("p").textContent = detail;
    dialog.querySelector(".primary").textContent = title;
    dialog.returnValue = "";
    return new Promise(resolve => {
        dialog.onclose = () => resolve(dialog.returnValue === "ok");
        dialog.showModal();
    });
}

function confirmBootWrite(addr) {
    return ask("Unlock boot block",
        `0x${addr} is part of the active boot chain. A bad write can disable USB recovery and require J-Link.`);
}

async function downloadSnapshot(active) {
    const status = byId("read-progress");
    const date = new Date();
    try {
        const { files, errors, variant } = await active.readSnapshot(message => { status.textContent = message; });
        if (variant) showSettingsVariant(variant);
        const prefix = errors.length ? "read-partial" : "read";
        const archive = createZip(files, date);
        download(`${prefix}-${timestamp(date)}.zip`, archive);
        status.textContent = errors.length ? "Partial ZIP download requested. See errors.txt." : "ZIP download requested.";
        if (errors.length) {
            notice(`Partial ZIP: ${errors.join("; ")}`);
            for (const error of errors) log("err", error);
        }
    } catch (error) {
        status.textContent = "Read stopped. No ZIP created.";
        throw error;
    }
}

function execute(command) {
    if (busy || !supported) return;
    if (Object.hasOwn(actions, command)) {
        if (!device) {
            notice("Connect to the app first.");
            return;
        }
        ask(...actions[command]).then(confirmed => {
            if (!confirmed || !device) return;
            run("Sending", async active => {
                try {
                    await active.command(command);
                    await disconnect("USB session ended.");
                } catch (error) {
                    if (error instanceof DeviceError || !active.detached) throw error;
                    await disconnect("USB disconnected before the device confirmed the command.");
                }
            });
        });
    } else if (commands.includes(command) || command.startsWith("echo ")) {
        run("Sending", active => active.command(command));
    } else if (command === "read") {
        run("Reading", downloadSnapshot);
    } else if (/^(read|crc|write|program) /.test(command)) {
        const [action, value] = command.split(" ");
        try {
            blockSelect.value = flashAddress(value);
        } catch (error) {
            notice(error.message);
            return;
        }
        showPane("flash");
        if (action === "read") byId("read-block").click();
        else if (action === "crc") byId("block-crc").click();
        else log("sys", "Choose a 64 KiB file in Flash and review the write.");
    } else if (/^dump-(flash|firmware|main-bootloader|bootloader|settings [12])$/.test(command)) {
        const target = command.startsWith("dump-settings ") ? command.at(-1) : command.slice(5);
        run("Receiving", active => active.dump(target));
    } else if (/^encode-(firmware|bootloader|update)( \d+)?$/.test(command)) {
        showPane("images");
        byId("image-type").value = command.slice(7).split(" ")[0];
        log("sys", "Choose an image in the Images tab. The file determines the upload length.");
    } else if (/^encode-settings( [12])?$/.test(command)) {
        showPane("settings");
        if (command.includes(" ")) byId("variant").value = command.at(-1);
        updateSettingsDetail();
        log("sys", "Choose the settings file in the Settings tab.");
    } else {
        log("err", "Unknown command. Use help to list app commands.");
        return;
    }
    promptInput.value = "";
}

connect.onclick = async () => {
    if (!device) return run();
    await disconnect("Disconnected.");
    setBusy();
};
connectBootloader.onclick = () => run("Connecting", null, Bootloader);
startApp.onclick = () => {
    if (!(device instanceof Bootloader)) return;
    return run("Reviewing", async active => {
        if (!await ask("Start app", `Run the image installed at ${appAddress}? USB will disconnect. No flash will be written.`)) return;
        if (active.detached) return;
        setBusy("Starting app");
        let message = "Bootloader accepted the start command.";
        try {
            await active.startApp();
        } catch (error) {
            if (error instanceof DeviceError || !active.detached) throw error;
            message = "USB disconnected before startup was confirmed.";
        }
        const next = message + " Wait for USB to reconnect, then choose Connect device and select the app (cafe:4111).";
        await disconnect(next);
        showPane("commands");
        notice(next);
    }, Bootloader);
};
async function onDisconnect(event) {
    if (!device || (event.device ?? event.target) !== device.transport.port) return;
    device.unplugged = true;
    if (busy) return;
    await disconnect("USB device disconnected.");
    setBusy();
}
if (supported) navigator.usb.addEventListener("disconnect", onDisconnect);
byId("guide").onclick = () => byId("instructions").showModal();
for (const button of document.querySelectorAll("nav button")) {
    button.onclick = () => showPane(button.getAttribute("aria-controls"));
}
for (const button of document.querySelectorAll("[data-command]")) {
    button.onclick = () => execute(button.dataset.command);
}
byId("echo").onclick = () => {
    promptInput.value = "echo ";
    promptInput.focus();
};
byId("prompt").onsubmit = event => {
    event.preventDefault();
    execute(promptInput.value.trimStart());
};
function showSettingsVariant(variant) {
    byId("variant").value = variant;
    updateSettingsDetail();
    const { size } = imageTargets[variant];
    settingsResult.textContent = `Detected variant ${variant} · ${size} bytes in flash.`;
    log("sys", settingsResult.textContent);
}
byId("identify-settings").onclick = () => run("Identifying", async active => {
    showSettingsVariant(await active.identifySettings());
});

function updatePatchRows(activity) {
    byId("patch-result").textContent = activity === "Checking firmware" ? "Checking Firmware 1…"
        : !patchMatch ? "Identify the installed firmware to check both patches."
        : patchMatch.id ? `${patchName(patchMatch.id)} · ${patchMatch.patched ? "Patched" : "Stock"} firmware verified.`
        : "Unknown firmware. Neither patch matches.";
    for (const row of patchRows) {
        const id = row.dataset.patch;
        const matches = id === patchMatch?.id;
        row.querySelector("small").textContent = !patchMatch ? `${patchMap[id].length.toLocaleString()} bytes`
            : !matches ? "No match" : patchMatch.patched ? "Patched" : "Stock";
        for (const button of row.querySelectorAll("button")) {
            button.disabled = busy || !supported || !(device instanceof App11) || !matches ||
                patchMatch.patched !== (button.dataset.action === "unpatch");
        }
    }
}

function showPatchResult({ id, patched, digest, length }) {
    patchMatch = { id, patched };
    log("sys", `Firmware · ${length} bytes · SHA-256 ${digest}`);
}

byId("identify-firmware").onclick = () => run("Checking firmware", async active => {
    showPatchResult(await active.identifyFirmware(patchMap));
});
for (const row of patchRows) {
    const id = row.dataset.patch;
    for (const button of row.querySelectorAll("button")) {
        const unpatch = button.dataset.action === "unpatch";
        button.onclick = () => run("Checking firmware", async active => {
            const result = await active.changeFirmwarePatch(patchMap, id, unpatch, ({ addr, crc }) => {
                setBusy("Reviewing");
                return ask(unpatch ? "Unpatch firmware" : "Patch firmware",
                    `${unpatch ? "Remove" : "Apply"} ${patchName(id)} at 0x${addr} (CRC ${crc})? ` +
                    "Only Firmware 1 will change. A backup will download before writing. Keep power connected.");
            }, downloadBackup);
            if (result) showPatchResult(result);
        });
    }
}

for (const button of document.querySelectorAll("[data-dump]")) {
    button.onclick = () => {
        const target = button.dataset.dump === "settings" ? byId("variant").value : button.dataset.dump;
        run("Receiving", active => active.dump(target));
    };
}
byId("backup-bootloader").onclick = () => run("Comparing", active => active.backupBootloader(
    ({ source, addr, crc }) => ask("Back up bootloader",
        `Copy all 64 KiB from 0x${source} to 0x${addr} (CRC ${crc})? ` +
        "This may replace the original factory bootloader backup with a jump stub. " +
        "The previous backup will download before writing. Keep power connected."),
    downloadBackup
));
for (const form of document.querySelectorAll("#image-form, #settings-form")) {
    form.onsubmit = event => {
        event.preventDefault();
        const target = byId(form.id === "image-form" ? "image-type" : "variant").value;
        const file = form.querySelector("input").files[0];
        run("Encoding", active => active.encode(target, file));
    };
}
for (const form of document.querySelectorAll("#write-image-form, #write-settings-form")) {
    form.onsubmit = event => {
        event.preventDefault();
        const image = form.id === "write-image-form";
        const target = byId(image ? "write-target" : "variant").value;
        const format = byId(image ? "write-image-format" : "write-settings-format").value;
        const file = form.querySelector("input").files[0];
        run("Preparing", active => active.writeImage(target, file, format, async ({ name, addr, boot, crc, trailer }) => {
            const source = format === "plaintext" ? "Device-encoded" : "Pre-encoded";
            const detail = `${source} file: “${file.name}”. Replace the entire 64 KiB block at 0x${addr} (CRC ${crc}). ` +
                (trailer ? `The ${trailer} trailer uses reference metadata. ` : "") +
                "A backup of the current block will download before writing. Keep power connected.";
            if (!await ask(`Write ${name.toLowerCase()}`, detail)) return false;
            if (boot && !await confirmBootWrite(addr)) return false;
            setBusy("Backing up");
            return true;
        }, downloadBackup));
    };
}
byId("write-flash-form").onsubmit = event => {
    event.preventDefault();
    const file = byId("flash-file").files[0];
    const status = byId("flash-progress");
    run("Comparing", async active => {
        status.textContent = "";
        try {
            const result = await active.writeFlash(file, async ({ active, count, boot }) => {
                setBusy("Reviewing");
                status.textContent = "Comparison complete. Waiting for confirmation.";
                const detail = `Replace ${count} changed 64 KiB blocks with “${file.name}”? ` +
                    `The running app at 0x${active} will be preserved. Even blank blocks in the file will replace existing data. ` +
                    "A full backup will download before writing. Keep power connected. Changes cannot be rolled back automatically.";
                if (!await ask("Write all flash", detail)) return false;
                if (boot.length && !await ask("Unlock boot blocks",
                    `This will also replace ${boot.map(addr => "0x" + addr).join(", ")}. A bad image or interrupted write can disable USB recovery and require J-Link.`)) return false;
                return true;
            }, downloadBackup, message => { status.textContent = message; });
            status.textContent = result;
            log("sys", result);
        } catch (error) {
            status.textContent = "Restore stopped. See the error for details.";
            throw error;
        }
    });
};
byId("read-block").onclick = () => {
    if (blockSelect.reportValidity()) run("Reading", active => active.readBlock(blockSelect.value));
};
byId("block-crc").onclick = () => {
    if (blockSelect.reportValidity()) run("Checking", active => active.blockCrc(blockSelect.value));
};
byId("block-form").onsubmit = event => {
    event.preventDefault();
    if (!blockSelect.reportValidity()) return;
    const file = byId("block-file").files[0];
    const target = blockSelect.selectedOptions[0].text;
    run("Reviewing", active => active.writeBlock(blockSelect.value, file, async ({ addr, boot, crc }) => {
        const detail = `Erase ${target} and replace all 65,536 bytes with “${file.name}” (CRC ${crc}).`;
        if (!await ask("Write block", detail)) return false;
        if (boot && !await confirmBootWrite(addr)) return false;
        setBusy("Writing");
        return true;
    }));
};
byId("clear").onclick = () => logView.replaceChildren();
byId("copy").onclick = async () => {
    try {
        await navigator.clipboard.writeText([...logView.children].map(row =>
            [...row.children].map(cell => cell.textContent).join("  ")
        ).join("\n"));
        log("sys", "Log copied.");
    } catch {
        log("err", "Clipboard unavailable. Select and copy the log manually.");
    }
};

setBusy();
if (supported) {
    log("sys", `WebUSB ready.`);
    log("sys", "Connect the app or USB bootloader to begin.");
} else {
    const message = window.isSecureContext
        ? "WebUSB is unavailable. Try Chrome on Android or Chrome or Edge on desktop."
        : "USB access requires HTTPS or localhost. On Android, open the HTTPS page in Chrome.";
    notice(message);
    log("err", message);
}
