"use strict";

const { app, BrowserWindow } = require("electron");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const { mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { parseArgs } = require("node:util");
const { vendorId, productId, bootloaderProductId, patchMap, crc32 } = require("../../host/shared/index.ts");
const { snapshotBoard } = require("../../host/tests/snapshot-board.cjs");
const { transferBoard, expectedTransfers } = require("../../host/tests/transfer-board.cjs");

const sha256 = data => createHash("sha256").update(data).digest("hex");
const profile = mkdtempSync(join(tmpdir(), "bl-jmp-electron-"));
app.setPath("userData", profile);
app.dock?.hide();
app.on("quit", () => rmSync(profile, { recursive: true, force: true }));

async function installHarness(contents, mock, pid) {
    const { build } = await import("vite");
    const [bundle] = await build({
        configFile: false, logLevel: "error",
        build: {
            lib: { entry: join(__dirname, "../../host/shared/index.ts"), formats: ["iife"], name: "testUsb" },
            write: false, minify: false,
        },
    });
    await contents.executeJavaScript(bundle.output[0].code + `
        window.testUsb = testUsb;
        window.byId = id => document.getElementById(id);
        window.idle = async () => {
            const deadline = Date.now() + 90000;
            do {
                await new Promise(resolve => setTimeout(resolve, 30));
                if (Date.now() > deadline) throw new Error("UI did not return to idle");
            } while (byId("activity")?.textContent !== "Idle");
            const notice = byId("notice");
            if (notice && !notice.hidden && notice.textContent) throw new Error(notice.textContent);
        };
        void 0;
    `);
    if (mock) {
        await contents.executeJavaScript(`
            window.transferBoard = ${transferBoard};
            window.mockBoard = (${snapshotBoard})(window.testUsb.crc32, ${pid});
            window.mockDevices = [];
            navigator.usb.requestDevice = async () => window.mockBoard;
            navigator.usb.getDevices = async () => window.mockDevices;
            void 0;
        `);
    }
}

async function connectSession() {
    const { usbFilters, App11, Bootloader, WebUSBTransport, bootloaderProductId } = window.testUsb;
    const port = await navigator.usb.requestDevice({ filters: usbFilters() });
    const Session = port.productId === bootloaderProductId ? Bootloader : App11;
    window.retries = [];
    window.device = new Session(new WebUSBTransport(port), (kind, line) => {
        if (kind === "sys" && line.includes("Retrying")) window.retries.push(line);
    });
    return device.open();
}

async function checkTransferButton() {
    const pick = navigator.usb.requestDevice;
    const button = byId("test");
    const port = window.transferBoard(window.mockBoard, device => setTimeout(() => {
        window.mockDevices = [];
        navigator.usb.dispatchEvent(Object.assign(new Event("disconnect"), { device }));
    }, 10), window.testUsb.transferBlocks);
    window.mockDevices = [port];
    try {
        navigator.usb.requestDevice = async () => { throw new DOMException("Cancelled", "NotFoundError"); };
        button.click();
        await idle();
        if (!byId("log").textContent.includes("No device selected.")) throw new Error("Picker cancellation failed");
        navigator.usb.requestDevice = async () => port;
        button.click();
        await idle();
        if (port.opened || button.disabled || !byId("log").textContent.includes("USB test finished. Device left the bus for the bootloader.")) {
            throw new Error("USB test did not finish cleanly");
        }
        return port.writes;
    } finally {
        navigator.usb.requestDevice = pick;
        window.mockDevices = [];
    }
}

async function checkTransferFlashButton() {
    const pick = navigator.usb.requestDevice;
    let resets = 0;
    let current = null;
    function send(type, device) {
        navigator.usb.dispatchEvent(Object.assign(new Event(type), { device }));
    }
    function makePort() {
        const port = window.transferBoard(window.mockBoard, device => {
            setTimeout(() => {
                window.mockDevices = [];
                send("disconnect", device);
            }, 10);
        }, [], previous => {
            resets += 1;
            previous.connected = false;
            window.mockDevices = [];
            send("disconnect", previous);
            setTimeout(() => {
                const next = makePort();
                current = next;
                window.mockDevices = [next];
                send("connect", next);
            }, 20);
        });
        return port;
    }
    current = makePort();
    window.mockDevices = [current];
    navigator.usb.requestDevice = async () => current;
    try {
        byId("test").click();
        await idle();
        return {
            resets,
            log: byId("log").textContent,
            opened: current.opened,
            disabled: byId("test").disabled,
        };
    } finally {
        navigator.usb.requestDevice = pick;
        window.mockDevices = [];
    }
}

async function checkTransferRepickButton() {
    const pick = navigator.usb.requestDevice;
    const get = navigator.usb.getDevices;
    const button = byId("test");
    let resets = 0;
    let current = null;
    function send(type, device) {
        navigator.usb.dispatchEvent(Object.assign(new Event(type), { device }));
    }
    function makePort() {
        return window.transferBoard(window.mockBoard, device => {
            setTimeout(() => send("disconnect", device), 10);
        }, [], previous => {
            resets += 1;
            previous.connected = false;
            send("disconnect", previous);
            setTimeout(() => {
                const next = makePort();
                current = next;
                navigator.usb.requestDevice = async () => next;
                send("connect", next);
            }, 20);
        });
    }
    current = makePort();
    navigator.usb.getDevices = async () => [];
    navigator.usb.requestDevice = async () => current;
    let clicked = 0;
    const timer = setInterval(() => {
        const repick = document.getElementById("repick");
        if (repick) {
            clicked += 1;
            repick.click();
        }
    }, 30);
    try {
        button.click();
        await idle();
        return {
            resets, clicked,
            log: byId("log").textContent,
            opened: current.opened,
            disabled: button.disabled,
        };
    } finally {
        clearInterval(timer);
        navigator.usb.getDevices = get;
        navigator.usb.requestDevice = pick;
    }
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
        if (testUsb.crc32(block) !== await device.blockCrc("0")) throw new Error("Recovered block mismatch");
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
    const raw = await device.readFlashBlock(testUsb.imageTargets[variant].addr);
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
    await idle();
    const status = byId("read-progress").textContent;
    if (status !== "ZIP download requested.") throw new Error(status + " " + byId("notice").textContent);
    return byId("log").textContent.includes("Retrying");
}

async function checkPatchTab() {
    document.querySelector('nav [aria-controls="patch"]').click();
    await idle();
    const enabled = () => Array.from(document.querySelectorAll("#patch [data-action]:enabled"),
        button => [button.closest("[data-patch]").dataset.patch, button.dataset.action]);
    if (byId("patch").hidden || enabled().length) throw new Error("Invalid initial patch controls");
    byId("identify-firmware").click();
    await idle();
    const digest = /SHA-256 ([0-9a-f]{64})/.exec(byId("log").textContent)?.[1];
    return { enabled: enabled(), status: byId("patch-result").textContent, digest };
}

async function checkMobileTabs() {
    const tabs = document.querySelectorAll("nav [aria-controls]");
    for (const tab of tabs) {
        tab.click();
        await idle();
        const pane = byId(tab.getAttribute("aria-controls"));
        if (pane.hidden || document.documentElement.scrollWidth > innerWidth) {
            throw new Error("Mobile layout failed for " + pane.id);
        }
    }
    return tabs.length;
}

async function cancelMockAction() {
    const board = window.mockBoard;
    if (!board?.opened) throw new Error("Expected an open mock board");
    const start = board.commands.length;
    if (board.productId === testUsb.bootloaderProductId) {
        byId("start-app").click();
    } else {
        document.querySelector('nav [aria-controls="flash"]').click();
        await idle();
        const block = byId("block");
        if (block.options.length !== 65) throw new Error("Missing flash blocks");
        block.value = "14010000";
        block.dispatchEvent(new Event("change", { bubbles: true }));
        const upload = new DataTransfer();
        upload.items.add(new File([new Uint8Array(65536)], "replacement.bin"));
        byId("block-file").files = upload.files;
        byId("block-file").dispatchEvent(new Event("change", { bubbles: true }));
        await idle();
        byId("block-form").requestSubmit();
    }
    const deadline = Date.now() + 3000;
    while (!byId("confirm")?.open) {
        if (Date.now() > deadline) throw new Error("No confirmation dialog: " + byId("log").innerText);
        await new Promise(resolve => setTimeout(resolve, 20));
    }
    if (!byId("connect").disabled) throw new Error("Device controls not locked");
    byId("confirm").querySelector('[value="cancel"]').click();
    await idle();
    return board.commands.slice(start);
}

async function checkSnapshot(contents, run, expected, cliArchive) {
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
    const entry = (filename, file = destination) => execFileSync("unzip", ["-p", file, filename], { maxBuffer: 5 * 1024 * 1024 });
    const names = file => execFileSync("unzip", ["-Z1", file], { encoding: "utf8" }).trim().split("\n").sort();
    assert.deepEqual(names(destination), names(cliArchive));
    for (const filename of names(destination)) assert.equal(sha256(entry(filename)), sha256(entry(filename, cliArchive)), filename);
    console.log("PASS: CLI and browser ZIP contents match");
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
    console.log("PASS: timestamped snapshot, ZIP CRCs, flash hash and decoded files; retried:", retries);
    const digest = sha256(entry("firmware.bin"));
    const actions = [];
    for (const [id, patch] of Object.entries(patchMap)) {
        if (digest === patch.stockSha256) actions.push([id, "patch"]);
        if (digest === patch.patchedSha256) actions.push([id, "unpatch"]);
    }
    const result = await run(checkPatchTab);
    assert.equal(result.digest, digest);
    assert.deepEqual(result.enabled, actions);
    console.log("PASS: read-only Patch tab identification", result.status);
}

async function main() {
    const { values, positionals } = parseArgs({
        args: process.argv.slice(2), allowPositionals: true,
        options: { bootloader: { type: "boolean" }, reads: { type: "string", default: "2" }, mock: { type: "boolean" } },
    });
    const reads = Number(values.reads);
    assert(positionals.length === (values.mock ? 0 : 1) && Number.isSafeInteger(reads) && reads > 0,
        "Usage: npm run test:electron -- REFERENCE.bin|--mock [--bootloader] [--reads N]");
    const pid = values.bootloader ? bootloaderProductId : productId;
    const mock = values.mock && snapshotBoard(crc32, pid);
    const reference = mock ? mock.flash : readFileSync(positionals[0]);
    assert.equal(reference.length, 0x400000, "Expected a current 4 MiB reference dump");
    const expected = sha256(reference);
    console.log("Electron", process.versions.electron, "reference SHA-256", expected);
    const win = new BrowserWindow({ show: false, webPreferences: { backgroundThrottling: false } });
    const contents = win.webContents;
    contents.session.on("select-usb-device", (event, details, choose) => {
        event.preventDefault();
        if (mock) return choose("");
        const matches = details.deviceList.filter(board => board.vendorId === vendorId && board.productId === pid);
        if (matches.length !== 1) console.error("Expected exactly one matching USB board, found", matches.length);
        choose(matches.length === 1 ? matches[0].deviceId : "");
    });
    const run = operation => {
        deadline.refresh();
        return contents.executeJavaScript("(" + operation + ")()", true);
    };
    await win.loadFile(join(__dirname, "../../dist/app.html"));
    assert.equal(await run(() => document.querySelectorAll("script[src],link[rel=stylesheet]").length), 0);
    await installHarness(contents, mock, pid);
    const version = await run(connectSession);
    console.log(version);
    assert.match(version, values.bootloader ? /^bootloader-app / : /^app /);
    const recovery = await run(checkRecovery);
    assert.equal(recovery.attempts, 3);
    assert.match(recovery.retries[0], /timed out.*2\/3/);
    assert.match(recovery.retries[1], /CRC mismatch.*3\/3/);
    console.log("PASS: interrupted read and corrupted download recovered", recovery.retries);
    if (!values.bootloader && !mock) {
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
            await run(() => device.close());
            assert.equal(await run(connectSession), version);
        }
    }
    await run(() => device.close());
    const cliArchive = join(profile, "cli.zip");
    if (!values.bootloader) {
        const { main: cli } = await import("../../host/cli/main.ts");
        const source = mock ? { getDevices: async () => [mock] } : undefined;
        assert.equal(await cli(["read", "--output", cliArchive, "--quiet"], source), 0);
    }
    const toggle = async () => {
        byId("connect").click();
        await idle();
        return byId("status").textContent;
    };
    assert.equal(await run(toggle), values.bootloader ? "Bootloader connected" : "Connected");
    assert.equal(await run(() => byId("test").disabled), true);
    if (!values.bootloader) await checkSnapshot(contents, run, expected, cliArchive);
    else assert.equal(await run(() => byId("start-app").disabled), false);
    if (mock) {
        const commands = await run(cancelMockAction);
        assert.deepEqual(commands, values.bootloader ? [] : ["flash-map", "crc 14010000"]);
        console.log("PASS: cancellation leaves the mock device unchanged");
    }
    assert.equal(await run(toggle), "Disconnected");
    assert.equal(await run(() => document.querySelectorAll("#patch [data-action]:enabled").length), 0);
    if (mock) {
        assert.deepEqual(await run(checkTransferButton), expectedTransfers);
        console.log("PASS: USB test button cancellation, embedded block check, default packets and departure");
        const flashed = await run(checkTransferFlashButton);
        assert.equal(flashed.resets, 3);
        assert.match(flashed.log, /after writing app-11: device reconnected/);
        assert.match(flashed.log, /USB test finished. Device left the bus for the bootloader/);
        assert.equal(flashed.opened, false);
        assert.equal(flashed.disabled, false);
        console.log("PASS: USB test button flashes mismatched blocks, resets and reconnects");
        const repicked = await run(checkTransferRepickButton);
        assert.equal(repicked.resets, 3);
        assert.ok(repicked.clicked >= 3);
        assert.match(repicked.log, /Click Select device to choose it again/);
        assert.match(repicked.log, /after writing app-11: device reconnected/);
        assert.match(repicked.log, /USB test finished. Device left the bus for the bootloader/);
        assert.equal(repicked.opened, false);
        assert.equal(repicked.disabled, false);
        console.log("PASS: USB test re-pick button reconnects after every reset");
        win.setContentSize(360, 800);
        assert.equal(await run(checkMobileTabs), 6);
        console.log("PASS: all six tabs fit a narrow window");
    }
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
