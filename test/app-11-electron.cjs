"use strict";

const { app, BrowserWindow } = require("electron");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const { mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { parseArgs } = require("node:util");
const { vendorId, productId, bootloaderProductId } = require("../tools/app-11/usb.js");
const patchMap = require("../tools/app-11/patch-map.js");

const sha256 = data => createHash("sha256").update(data).digest("hex");
const profile = mkdtempSync(join(tmpdir(), "bl-jmp-electron-"));
app.setPath("userData", profile);
app.dock?.hide();
app.on("quit", () => rmSync(profile, { recursive: true, force: true }));

async function connectPage() {
    await connect.onclick();
    if (!device) throw new Error(logView.innerText || "No device selected");
    window.retries = [];
    const logMessage = device.log;
    device.log = (kind, line) => {
        logMessage(kind, line);
        if (kind === "sys" && line.includes("Retrying")) window.retries.push(line);
    };
    return device.command("version");
}

async function checkRecovery() {
    const original = device.readBytes.bind(device);
    let attempts = 0;
    device.readBytes = async (size, command) => {
        attempts++;
        if (attempts === 1) await device.waitFor(new Promise(() => {}), 50);
        const data = await original(size, command);
        if (attempts === 2) data[0] ^= 1;
        return data;
    };
    try {
        const block = await device.readFlashBlock("14000000");
        if (crc32(block) !== await device.blockCrc("0")) throw new Error("Recovered block mismatch");
        return { attempts, retries: window.retries.splice(0) };
    } finally {
        delete device.readBytes;
    }
}

async function checkSettings() {
    const variant = await device.identifySettings();
    const [[, decoded]] = await device.dump(variant);
    const original = device.write.bind(device);
    device.write = async bytes => {
        if (bytes.length === decoded.length) {
            delete device.write;
            bytes = bytes.slice();
            bytes[0] ^= 1;
        }
        await original(bytes);
    };
    const encoded = await device.encodeData(variant, new Blob([decoded]));
    const raw = await device.readFlashBlock(imageTargets[variant].addr);
    if (!encoded.every((byte, index) => byte === raw[index])) throw new Error("Settings round trip failed");
    return window.retries.splice(0);
}

async function readFlash() {
    const data = await device.readFlash();
    const digest = await crypto.subtle.digest("SHA-256", data);
    const hash = Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, "0")).join("");
    return { hash, ping: await device.command("ping"), retries: window.retries.splice(0) };
}

async function clickRead() {
    document.querySelector("[data-command=read]").click();
    while (busy) await new Promise(resolve => setTimeout(resolve, 100));
    const status = byId("read-progress").textContent;
    if (status !== "ZIP download requested.") throw new Error(status + " " + byId("notice").textContent);
    return window.retries.splice(0);
}

async function checkPatchTab() {
    document.querySelector('nav [aria-controls="patch"]').click();
    const enabled = () => Array.from(document.querySelectorAll("#patch [data-action]:enabled"),
        button => [button.closest("[data-patch]").dataset.patch, button.dataset.action]);
    if (byId("patch").hidden || enabled().length) throw new Error("Invalid initial patch controls");
    await byId("identify-firmware").onclick();
    if (!byId("notice").hidden) throw new Error(byId("notice").textContent);
    return { enabled: enabled(), status: byId("patch-result").textContent };
}

async function checkSnapshot(contents, run, expected) {
    const destination = join(profile, "snapshot.zip");
    const download = new Promise((resolve, reject) => {
        contents.session.once("will-download", (event, item) => {
            item.setSavePath(destination);
            item.once("done", (event, state) => {
                if (state === "completed") resolve(item.getFilename());
                else reject(new Error("ZIP download " + state));
            });
        });
    });
    const [name, retries] = await Promise.all([download, run(clickRead)]);
    assert.match(name, /^read-\d{4}-\d\d-\d\dT\d\d-\d\d-\d\d-\d{3}Z\.zip$/);
    execFileSync("unzip", ["-tqq", destination]);
    const entry = filename => execFileSync("unzip", ["-p", destination, filename], { maxBuffer: 5 * 1024 * 1024 });
    assert.equal(sha256(entry("flash.bin")), expected);
    for (const filename of ["firmware.bin", "main-bootloader.bin"]) {
        const size = entry(filename).length;
        assert(size > 0 && size % 512 === 0, "Invalid decoded image: " + filename);
    }
    const variant = await run(() => byId("variant").value);
    assert.match(variant, /^[12]$/);
    for (const kind of ["decoded", "processed"]) {
        assert.equal(entry("settings-" + variant + "-" + kind + ".bin").length, variant === "1" ? 128 : 64);
    }
    console.log("PASS: timestamped snapshot, ZIP CRCs, flash hash and decoded files", retries);
    const digest = sha256(entry("firmware.bin"));
    const actions = [];
    for (const [id, patch] of Object.entries(patchMap)) {
        if (digest === patch.stockSha256) actions.push([id, "patch"]);
        if (digest === patch.patchedSha256) actions.push([id, "unpatch"]);
    }
    const result = await run(checkPatchTab);
    assert.deepEqual(result.enabled, actions);
    console.log("PASS: read-only Patch tab identification", result.status);
}

async function main() {
    const { values, positionals } = parseArgs({
        args: process.argv.slice(2), allowPositionals: true,
        options: { bootloader: { type: "boolean" }, reads: { type: "string", default: "2" } },
    });
    const reads = Number(values.reads);
    assert(positionals.length === 1 && Number.isSafeInteger(reads) && reads > 0,
        "Usage: npm run test:electron -- REFERENCE.bin [--bootloader] [--reads N]");
    const reference = readFileSync(positionals[0]);
    assert.equal(reference.length, 0x400000, "Expected a current 4 MiB reference dump");
    const expected = sha256(reference);
    const pid = values.bootloader ? bootloaderProductId : productId;
    console.log("Electron", process.versions.electron, "reference SHA-256", expected);
    const win = new BrowserWindow({ show: false, webPreferences: { backgroundThrottling: false } });
    const contents = win.webContents;
    contents.session.on("select-usb-device", (event, details, choose) => {
        event.preventDefault();
        const matches = details.deviceList.filter(board => board.vendorId === vendorId && board.productId === pid);
        if (matches.length !== 1) console.error("Expected exactly one matching USB board, found", matches.length);
        choose(matches.length === 1 ? matches[0].deviceId : "");
    });
    const run = operation => {
        deadline.refresh();
        return contents.executeJavaScript("(" + operation + ")()", true);
    };
    await win.loadFile(join(__dirname, "../tools/app-11/index.html"));
    const version = await run(connectPage);
    console.log(version);
    assert.match(version, values.bootloader ? /^bootloader-app / : /^app /);
    const recovery = await run(checkRecovery);
    assert.equal(recovery.attempts, 3);
    assert.match(recovery.retries[0], /timed out.*2\/3/);
    assert.match(recovery.retries[1], /CRC mismatch.*3\/3/);
    console.log("PASS: interrupted read and corrupted download recovered", recovery.retries);
    if (!values.bootloader) {
        const retries = await run(checkSettings);
        assert.equal(retries.length, 1);
        assert.match(retries[0], /upload CRC mismatch.*2\/3/);
        console.log("PASS: bad upload rejected, settings round trip verified", retries);
    }
    for (let count = 1; count <= reads; count++) {
        const start = Date.now();
        const result = await run(readFlash);
        assert.equal(result.hash, expected);
        assert.equal(result.ping, "pong");
        console.log("PASS: read", count, "of", reads, (Date.now() - start) / 1000, "s", result.retries);
        if (count === Math.floor(reads / 2)) {
            console.log("Planned reconnect");
            await run(() => connect.onclick());
            assert.equal(await run(connectPage), version);
        }
    }
    if (!values.bootloader) await checkSnapshot(contents, run, expected);
    await run(() => connect.onclick());
    assert.equal(await run(() => document.querySelectorAll("#patch [data-action]:enabled").length), 0);
}

const deadline = setTimeout(() => {
    console.error("Electron hardware test timed out");
    app.exit(2);
}, 120000);
app.whenReady().then(main).then(() => {
    clearTimeout(deadline);
    app.exit(0);
}).catch(error => {
    console.error(error);
    app.exit(1);
});
