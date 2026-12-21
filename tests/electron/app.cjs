"use strict";

const { app, BrowserWindow } = require("electron");
const assert = require("node:assert/strict");
const { execFileSync } = require("node:child_process");
const { createHash } = require("node:crypto");
const { mkdtempSync, readFileSync, rmSync } = require("node:fs");
const { tmpdir } = require("node:os");
const { join } = require("node:path");
const { parseArgs } = require("node:util");
const { vendorId, productId, bootloaderProductId, firmwareTable, identifyDigest, crc32 } = require("../../host/shared/index.ts");
const { snapshotBoard } = require("../../host/tests/snapshot-board.cjs");
const { transferBoard, expectedTransfers } = require("../../host/tests/transfer-board.cjs");

const sha256 = data => createHash("sha256").update(data).digest("hex");
const profile = mkdtempSync(join(tmpdir(), "bl-jmp-electron-"));
app.setPath("userData", profile);
app.dock?.hide();
app.on("quit", () => rmSync(profile, { recursive: true, force: true }));

let harnessBundle;

async function installHarness(contents, mock, pid) {
    // Built once: the per-language layout check below installs the harness on every page it loads.
    harnessBundle ??= (async () => {
        const { build } = await import("vite");
        const [bundle] = await build({
            configFile: false, logLevel: "error",
            build: {
                lib: { entry: join(__dirname, "../../host/shared/index.ts"), formats: ["iife"], name: "testUsb" },
                write: false, minify: false,
            },
        });
        return bundle.output[0].code;
    })();
    await contents.executeJavaScript(await harnessBundle + `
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
    if (!status.startsWith("ZIP download requested.")) throw new Error(status + " " + byId("notice").textContent);
    return byId("log").textContent.includes("Retrying");
}

async function checkPatchTab() {
    document.querySelector('nav [aria-controls="patch"]').click();
    await idle();
    const enabled = () => Array.from(document.querySelectorAll("#patch [data-action]:enabled"), button => button.dataset.action);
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

/*
 * One language of the page at 360 px, run in the page (self-contained: it is sent as source). Opens each tab, the
 * connection guide, a notice, and (connected to the mock) the confirm dialog, and returns every layout problem
 * as "state: kind: element: text".
 */
async function checkLanguageLayout(code, htmlLang) {
    const problems = [];
    const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    const until = async (condition, what) => {
        const end = Date.now() + 10000;
        while (!condition()) {
            if (Date.now() > end) throw new Error(code + ": timed out waiting for " + what);
            await sleep(20);
        }
    };
    await until(() => document.querySelectorAll("nav [aria-controls]").length === 6, "the tabs");
    if (document.documentElement.lang !== htmlLang) {
        problems.push("<html lang> is " + document.documentElement.lang + ", the switcher says " + htmlLang);
    }
    if (document.getElementById("language-switch").value !== code) problems.push("the page is not in " + code);
    const text = element => element.textContent.replace(/\s+/g, " ").trim().slice(0, 60);
    const name = element => element.tagName.toLowerCase() + (element.id ? "#" + element.id : "");
    const check = state => {
        const add = (kind, element, detail) => problems.push(state + ": " + kind + ": " + name(element) + " " + JSON.stringify(text(element)) + detail);
        const width = document.documentElement.clientWidth;
        if (document.scrollingElement.scrollWidth > width + 1) {
            problems.push(state + ": the page scrolls sideways: " + document.scrollingElement.scrollWidth + " > " + width);
        }
        const modal = document.querySelector("dialog[open]");
        const visible = Array.from((modal ?? document.body).querySelectorAll("*")).filter(element => {
            if (element.closest("svg, #log, .language label") || element.getClientRects().length === 0) return false;
            const style = getComputedStyle(element);
            return style.visibility !== "hidden" && style.opacity !== "0";
        });
        for (const element of visible) {
            const box = element.getBoundingClientRect();
            if (box.right > width + 1 || box.left < -1) add("past the viewport edge", element, " " + Math.round(box.left) + ".." + Math.round(box.right));
            // A .panel hides what leaves it: text cut off at its edge.
            const clip = element.parentElement?.closest(".panel, dialog");
            const edge = clip?.getBoundingClientRect();
            if (edge && (box.right > edge.right + 1 || box.left < edge.left - 1) && element.getClientRects().length) {
                add("cut off by its panel", element, " " + Math.round(box.left) + ".." + Math.round(box.right) + " in " + Math.round(edge.left) + ".." + Math.round(edge.right));
            }
            if (element.matches("button, label, h1, h2, #status, nav button") && element.scrollWidth > element.clientWidth + 1) {
                add("text spills out of its box", element, " " + element.scrollWidth + " > " + element.clientWidth);
            }
            if (element.matches("button") && element.scrollHeight > element.clientHeight + 2) {
                add("text spills out of its box (height)", element, " " + element.scrollHeight + " > " + element.clientHeight);
            }
        }
        const controls = visible.filter(element => element.matches("button, select, input"));
        // What shows of a control in a list that scrolls up and down (the compare table): the part inside the list.
        const shown = element => {
            const box = element.getBoundingClientRect();
            let top = box.top, bottom = box.bottom;
            for (let parent = element.parentElement; parent; parent = parent.parentElement) {
                if (!/auto|scroll/.test(getComputedStyle(parent).overflowY)) continue;
                const edge = parent.getBoundingClientRect();
                top = Math.max(top, edge.top);
                bottom = Math.min(bottom, edge.bottom);
            }
            return { left: box.left, right: box.right, top, bottom };
        };
        controls.forEach((first, index) => controls.slice(index + 1).forEach(second => {
            if (first.contains(second) || second.contains(first)) return;
            const [a, b] = [shown(first), shown(second)];
            if (Math.min(a.right, b.right) - Math.max(a.left, b.left) > 1 && Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top) > 1) {
                add("controls overlap", first, " / " + JSON.stringify(text(second)));
            }
        }));
    };
    const tabs = () => Array.from(document.querySelectorAll("nav [aria-controls]"));
    const eachTab = async state => {
        for (const tab of tabs()) {
            tab.click();
            await sleep(30);
            if (document.getElementById(tab.getAttribute("aria-controls")).hidden) problems.push(state + ": " + tab.getAttribute("aria-controls") + " did not open");
            check(state + ", " + tab.getAttribute("aria-controls") + " tab");
        }
    };
    await eachTab("no device");
    // The Patch tab's compare dialog: a card per variant.
    tabs()[4].click();
    document.getElementById("patch-compare").click();
    await sleep(60);
    check("compare dialog");
    document.getElementById("patch-compare-dialog").close();
    const guide = document.getElementById("instructions");
    document.getElementById("guide").click();
    if (guide.scrollTop !== 0) problems.push("connection guide: did not open at the top");
    check("connection guide");
    guide.scrollTop = guide.scrollHeight;
    guide.close();
    document.getElementById("guide").click();
    if (guide.scrollTop !== 0) problems.push("connection guide: did not reopen at the top");
    guide.close();
    // A notice that needs no device: an invalid flash offset typed into the console.
    tabs()[0].click();
    document.getElementById("command").value = "crc zz";
    document.getElementById("prompt").requestSubmit();
    await until(() => !document.getElementById("notice").hidden, "the notice");
    check("notice");
    if (window.mockBoard) {
        const boot = window.mockBoard.productId === window.testUsb.bootloaderProductId;
        document.getElementById("connect").click();
        await until(() => !document.getElementById("pid").textContent.includes("/") && !document.getElementById("connect").disabled, "the connected board");
        await eachTab("connected");
        tabs()[boot ? 5 : 0].click();
        document.querySelector(boot ? "#start-app" : '[data-command="reset"]').click();
        await until(() => document.getElementById("confirm").open, "the confirm dialog");
        check("confirm dialog");
        document.getElementById("confirm").querySelector('[value="cancel"]').click();
        await sleep(30);
    }
    return problems;
}

/*
 * The Patch tab as it renders, at the window's size, run in the page: the main view has no timeline and points to
 * the compare dialog; each interval button says the interval its own description states. In the dialog every
 * capture is a letter, at least 7 px from the next; every line of every row has one scale and the same ticks at
 * the same x; one line a row at desktop sizes, a card per variant on a phone; no axis label is crossed by its tick
 * or crowds another; the table is sized to its content; the last row's tooltip stays inside the viewport and the
 * dialog and scrolls nothing. Returns every problem as "where: what".
 *
 * With `window.noResizeObserver`, every timeline mounts afresh with a ResizeObserver that never calls back, as in
 * a window that makes no frames (a hidden one under Xvfb, where CI found rows drawn as one unwrapped line): the
 * layout must not wait for one.
 */
async function checkPatchViews() {
    const problems = [];
    const observer = window.ResizeObserver;
    if (window.noResizeObserver) window.ResizeObserver = class { observe() {} unobserve() {} disconnect() {} };
    // Until the dialog's lines and axes, and its mode, stay the same for three polls.
    const steady = async root => {
        let last = "";
        for (let same = 0, tries = 0; same < 3 && tries < 80; tries++) {
            await new Promise(resolve => setTimeout(resolve, 50));
            const now = root.className + Array.from(root.querySelectorAll(".letters, .time-axis"),
                element => (element.dataset.line ?? "") + ":" + element.getBoundingClientRect().width.toFixed(1)).join(",");
            same = now === last ? same + 1 : 0;
            last = now;
        }
    };
    const settle = () => new Promise(resolve => setTimeout(resolve, 120));
    const shown = element => element.getClientRects().length > 0;
    const middle = element => { const box = element.getBoundingClientRect(); return box.left + box.width / 2; };
    const contentWidth = element => {
        const range = document.createRange();
        range.selectNodeContents(element);
        return range.getBoundingClientRect().width;
    };
    const wide = innerWidth >= 1200;
    function checkTimelines(where, root) {
        const lines = Array.from(root.querySelectorAll(".letters")).filter(shown);
        const axes = Array.from(root.querySelectorAll(".time-axis")).filter(shown);
        if (!lines.length) problems.push(where + ": no timeline");
        for (const line of lines) {
            const letters = Array.from(line.querySelectorAll(".letter"));
            if (letters.some(letter => !/^[PpTtSscx]$/.test(letter.textContent))) problems.push(where + ": a capture without its letter");
            const xs = letters.map(middle).sort((a, b) => a - b);
            const closest = Math.min(...xs.slice(1).map((x, index) => x - xs[index]));
            if (closest < 6.95) problems.push(where + ": letters " + closest.toFixed(2) + " px apart");
        }
        const steps = [];
        const byTick = new Map();
        for (const element of [...lines, ...axes]) {
            const ticks = Array.from(element.querySelectorAll("[data-seconds]"));
            const xs = ticks.map(middle);
            xs.slice(1).forEach((x, index) => steps.push(x - xs[index]));
            ticks.forEach((tick, index) => {
                const key = "line " + element.dataset.line + ", " + tick.dataset.seconds + " s";
                byTick.set(key, [...byTick.get(key) ?? [], xs[index]]);
            });
        }
        if (steps.length && Math.max(...steps) - Math.min(...steps) > 1) {
            problems.push(where + ": 0.5 s is " + Math.round(Math.min(...steps)) + " to " + Math.round(Math.max(...steps)) + " px wide on different lines");
        }
        for (const [key, xs] of byTick) {
            if (Math.max(...xs) - Math.min(...xs) > 1) problems.push(where + ": the tick at " + key + " is at x " + xs.map(Math.round).join(", "));
        }
        for (const axis of axes) {
            const edge = axis.getBoundingClientRect();
            let previous = null;
            for (const tick of axis.querySelectorAll(".axis-tick")) {
                const label = tick.querySelector(".axis-label");
                if (!label) continue;
                const line = tick.getBoundingClientRect().left + 0.5;
                const box = label.getBoundingClientRect();
                const text = JSON.stringify(label.textContent);
                if (box.left <= line && box.right >= line) problems.push(where + ": the tick line crosses its label " + text);
                if (box.left < edge.left - 1 || box.right > edge.right + 1) problems.push(where + ": the label " + text + " leaves the axis");
                if (previous && box.left < previous.right + 8) problems.push(where + ": the label " + text + " is less than 8 px from the one before it");
                previous = box;
            }
        }
        return lines;
    }
    document.querySelector('nav [aria-controls="patch"]').click();
    await settle();
    const select = byId("patch-version");
    if (window.noResizeObserver) {
        // The compare table is keyed by version: another version unmounts every timeline, to mount them again with
        // the observer that never calls back.
        select.value = "3.8.1.24";
        select.dispatchEvent(new Event("change", { bubbles: true }));
        await settle();
    }
    // An option's buttons: the outer corners of its group are rounded, the inner ones square; a lone button is rounded all round.
    for (const version of Array.from(select.options, item => item.value)) {
        select.value = version;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        await settle();
        for (const group of byId("patch").querySelectorAll(".segmented")) {
            const buttons = Array.from(group.querySelectorAll("button"));
            buttons.forEach((button, index) => {
                const style = getComputedStyle(button);
                const corners = [style.borderTopLeftRadius, style.borderTopRightRadius, style.borderBottomRightRadius, style.borderBottomLeftRadius].map(parseFloat);
                const want = [index === 0, index === buttons.length - 1, index === buttons.length - 1, index === 0];
                if (corners.some((radius, corner) => (radius > 0) !== want[corner])) {
                    problems.push(version + ": the button " + JSON.stringify(button.textContent.trim()) + " has corners " + corners.join("/"));
                }
            });
        }
    }
    // Every version has timelines now (3.8.1.24 and 3.9.2.0 since their letter rows came): each one's dialog is checked.
    for (const version of ["3.8.1.24", "3.9.2.0", "3.10.1.25", "14.12.1.24"]) {
        select.value = version;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        await settle();
        if (document.querySelector(".patch-options .letters, .patch-options .time-axis")) problems.push(version + ": a timeline in the main view");
        if (!byId("patch-compare-hint")?.textContent.includes(byId("patch-compare").textContent)) problems.push(version + ": no line pointing to the compare dialog");
        // Every combination of the other options: each interval button names the interval its description states.
        const others = Array.from(byId("patch").querySelectorAll(".patch-option[role=group]"))
            .filter(group => !group.querySelector('[data-choice^="temp-every="]'))
            .map(group => Array.from(group.querySelectorAll("[data-choice]"), button => button.dataset.choice));
        const combinations = others.reduce((all, choices) => all.flatMap(picked => choices.map(choice => [...picked, choice])), [[]]);
        for (const combination of combinations) {
            for (const choice of combination) document.querySelector('[data-choice="' + choice + '"]').click();
            await settle();
            for (const button of document.querySelectorAll('[data-choice^="temp-every="]')) {
                const stated = /every ([\d.]+) s\b/.exec(button.title)?.[1];
                if (button.textContent.trim() !== stated + " s") {
                    problems.push(version + " " + combination.join(" ") + ": the button " + JSON.stringify(button.textContent) + " says another interval than its description: " + stated);
                }
            }
            const pressed = document.querySelector('[data-choice^="temp-every="][aria-pressed=true]');
            if (!pressed) continue; // no temperature-frame option (3.8.1.24, 3.9.2.0)
            const described = /every ([\d.]+) s\b/.exec(byId("patch-description").querySelector("p").textContent)?.[1];
            if (pressed.textContent.trim() !== described + " s") problems.push(version + " " + combination.join(" ") + ": the description says " + described + " s");
        }
        byId("patch-compare").click();
        const dialog = byId("patch-compare-dialog");
        await steady(dialog);
        const where = version + " compare";
        // Opening it points at nothing: Close has the focus and no tooltip shows until the pointer or the arrow keys ask.
        if (dialog.querySelector(".letters-tip")) problems.push(where + ": a tooltip is open as the dialog opens");
        if (document.activeElement !== byId("patch-compare-close")) problems.push(where + ": the focus is on " + (document.activeElement?.className || document.activeElement?.tagName) + ", not Close");
        const cards = dialog.classList.contains("cards");
        if (cards === wide) problems.push(where + ": " + (cards ? "cards" : "a table") + " at " + innerWidth + " px");
        const lines = checkTimelines(where, dialog);
        const rows = Array.from(dialog.querySelectorAll("tbody tr[data-variant]"));
        if (rows[0]?.dataset.variant !== "stock" || !rows[0].querySelector(".letters")) problems.push(where + ": stock is not the first row with its timeline");
        const counts = new Set(rows.map(row => Array.from(row.querySelectorAll(".letters")).filter(shown).length));
        if (counts.size !== 1 || counts.has(0)) problems.push(where + ": the rows have " + [...counts].join(", ") + " lines");
        if (wide && lines.some(line => line.dataset.line !== "0")) problems.push(where + ": a row wraps at " + innerWidth + " px");
        if (dialog.scrollWidth > dialog.clientWidth + 1) problems.push(where + ": the dialog scrolls sideways");
        const list = dialog.querySelector(".compare-scroll");
        if (list.scrollWidth > list.clientWidth + 1) problems.push(where + ": the table scrolls sideways");
        if (!cards) {
            const table = dialog.querySelector("table.compare");
            const tableBox = table.getBoundingClientRect();
            const head = Array.from(table.querySelectorAll("thead th")).filter(shown);
            const cells = Array.from(table.querySelectorAll("tbody tr:not(.compare-detail) > *"));
            for (const th of head) {
                const box = th.getBoundingClientRect();
                if (th.classList.contains("c-time")) {
                    if (box.width < tableBox.width * 0.35) problems.push(where + ": the timeline column is only " + Math.round(box.width) + " of " + Math.round(tableBox.width) + " px");
                    continue;
                }
                const inside = cells.filter(cell => { const b = cell.getBoundingClientRect(); return b.left >= box.left - 1 && b.right <= box.right + 1; });
                const need = Math.max(contentWidth(th), ...inside.map(contentWidth));
                if (box.width - 18 > need + 24) problems.push(where + ": the column " + JSON.stringify(th.textContent) + " is " + Math.round(box.width) + " px for " + Math.round(need) + " px of content");
                if (!th.classList.contains("c-act") && inside.every(cell => !cell.textContent.trim())) problems.push(where + ": the column " + JSON.stringify(th.textContent) + " is empty");
            }
        }
        // The last row's tooltip, with the list scrolled to its end: inside the viewport and the dialog, scrolling nothing.
        list.scrollTop = list.scrollHeight;
        await settle();
        const sizes = () => [dialog, list, document.scrollingElement].flatMap(element => [element.scrollHeight, element.scrollWidth]).join(" ");
        const before = sizes();
        const rowLines = Array.from(rows[rows.length - 1].querySelectorAll(".letters")).filter(shown);
        const target = rowLines[rowLines.length - 1];
        const letters = target.querySelectorAll(".letter");
        const letter = letters[letters.length - 2];
        target.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: middle(letter), clientY: letter.getBoundingClientRect().top + 4 }));
        await settle();
        const tip = dialog.querySelector(".letters-tip");
        if (!tip) problems.push(where + ": no tooltip on the last row");
        else {
            const box = tip.getBoundingClientRect();
            const frame = dialog.getBoundingClientRect();
            const at = " (" + [box.left, box.top, box.right, box.bottom].map(Math.round).join(", ") + ")";
            if (box.left < 0 || box.top < 0 || box.right > innerWidth || box.bottom > innerHeight) problems.push(where + ": the tooltip leaves the viewport" + at);
            if (box.left < frame.left || box.top < frame.top || box.right > frame.right || box.bottom > frame.bottom) problems.push(where + ": the tooltip leaves the dialog" + at);
            if (sizes() !== before) problems.push(where + ": the tooltip changes the scroll sizes from " + before + " to " + sizes());
        }
        target.dispatchEvent(new PointerEvent("pointerout", { bubbles: true, relatedTarget: document.body }));
        await settle();
        if (dialog.querySelector(".letters-tip")) problems.push(where + ": the tooltip stays after the pointer leaves");
        dialog.close();
        await settle();
    }
    window.ResizeObserver = observer;
    window.noResizeObserver = false;
    return problems;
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
    const known = identifyDigest(firmwareTable, entry("firmware.bin").length, digest);
    const result = await run(checkPatchTab);
    assert.equal(result.digest, digest);
    // Unknown firmware (the mock board's) enables nothing; a known one names its version.
    if (known) assert.ok(result.status.includes(known.version), result.status);
    else assert.deepEqual(result.enabled, []);
    console.log("PASS: read-only Patch tab identification", result.status);
}

async function main() {
    const { values, positionals } = parseArgs({
        args: process.argv.slice(2), allowPositionals: true,
        options: {
            bootloader: { type: "boolean" }, reads: { type: "string", default: "2" }, mock: { type: "boolean" },
            langs: { type: "string", default: "" },
        },
    });
    const reads = Number(values.reads);
    assert(positionals.length === (values.mock ? 0 : 1) && Number.isSafeInteger(reads) && reads > 0,
        "Usage: npm run test:electron -- REFERENCE.bin|--mock [--bootloader] [--reads N] [--langs de,fr]");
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
    // A window resize lands later than setContentSize returns (under Xvfb): wait until the page has the new width.
    const resize = async (width, height) => {
        win.setContentSize(width, height);
        const end = Date.now() + 10000;
        while (await contents.executeJavaScript("innerWidth") !== width) {
            if (Date.now() > end) throw new Error("The page did not become " + width + " px wide");
            await new Promise(resolve => setTimeout(resolve, 50));
        }
    };
    // The page follows the machine's language; the checks below read English.
    await win.loadFile(join(__dirname, "../../dist/app.html"), { query: { lang: "en" } });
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
        // The last pass: as in a window that makes no frames, no ResizeObserver callback.
        for (const [width, height, observer] of [[1440, 900, true], [1920, 1080, true], [375, 812, true], [375, 812, false]]) {
            await resize(width, height);
            if (!observer) await run(() => { window.noResizeObserver = true; });
            const problems = await run(checkPatchViews);
            assert.deepEqual(problems, [], "Patch tab at " + width + " px" + (observer ? "" : " without ResizeObserver") + ":\n" + problems.join("\n"));
        }
        console.log("PASS: Patch tab (3.8.1.24, 3.9.2.0, 3.10.1.25, 14.12.1.24): no main-view timeline, interval labels, the compare dialog's letters, scale, lines, axis labels, table and tooltip at 1440, 1920 and 375 px, and at 375 px without ResizeObserver");
        await resize(360, 800);
        assert.equal(await run(checkMobileTabs), 6);
        console.log("PASS: all six tabs fit a narrow window");
        // Every language the switcher offers (read from it, so a registered language is covered at once).
        const only = values.langs.split(",").filter(Boolean);
        const languages = (await run(() => Array.from(document.querySelectorAll("#language-switch option"),
            option => [option.value, option.lang]))).filter(([code]) => !only.length || only.includes(code));
        assert(languages.length > 0, "The language switcher offers no language");
        const failures = [];
        for (const [code, htmlLang] of languages) {
            await win.loadFile(join(__dirname, "../../dist/app.html"), { query: { lang: code } });
            await installHarness(contents, mock, pid);
            deadline.refresh();
            const problems = await contents.executeJavaScript(`(${checkLanguageLayout})(${JSON.stringify(code)}, ${JSON.stringify(htmlLang)})`, true);
            failures.push(...problems.map(problem => code + " · " + problem));
        }
        assert.deepEqual(failures, [], "Narrow layout problems:\n" + failures.join("\n"));
        console.log("PASS: the narrow layout in every language:", languages.map(([code]) => code).join(", "));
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
