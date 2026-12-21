"use strict";
/*
 * Screenshots of the Patch tab for a design review: the built app (dist/app.html) with the mock camera of
 * app.cjs, at a desktop, a wide and a phone size, light and dark. Writes PNGs outside the repo:
 *
 *   npm run build && npx --yes electron@44.5.1 tests/electron/screenshots.cjs -- --round r1 [--only main,compare]
 *
 * into ~/Downloads/patch-ui-screenshots/<round>/ (or --out DIR). A file is <theme>-<width>-<scene>.png; a scene
 * of the tab is cropped to its panel at the page's full height, a dialog is the window as it shows.
 */
const { app, BrowserWindow, nativeTheme } = require("electron");
const { mkdirSync, mkdtempSync, rmSync, writeFileSync } = require("node:fs");
const { homedir, tmpdir } = require("node:os");
const { join } = require("node:path");
const { parseArgs } = require("node:util");
const { productId } = require("../../host/shared/index.ts");
const { snapshotBoard } = require("../../host/tests/snapshot-board.cjs");

const profile = mkdtempSync(join(tmpdir(), "patch-shots-"));
app.setPath("userData", profile);
app.dock?.hide();
app.on("quit", () => rmSync(profile, { recursive: true, force: true }));

const SIZES = { desktop: [1440, 900], wide: [1920, 1080], phone: [375, 812] };

/* Page-side helpers, sent as source. */
const PAGE = `
    window.sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
    window.byId = id => document.getElementById(id);
    window.frame = () => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve)));
    window.patchModel = () => {
        const element = byId("patch");
        let fiber = element[Object.keys(element).find(key => key.startsWith("__reactFiber$"))];
        while (fiber && !fiber.memoizedProps?.model) fiber = fiber.return;
        return fiber.memoizedProps.model;
    };
    window.openPatch = async () => { document.querySelector('nav [aria-controls="patch"]').click(); await frame(); };
    window.setVersion = async version => {
        const select = byId("patch-version");
        select.value = version;
        select.dispatchEvent(new Event("change", { bubbles: true }));
        await frame();
    };
    window.choose = async (...choices) => {
        for (const choice of choices) { document.querySelector('[data-choice="' + choice + '"]').click(); await frame(); }
    };
    window.hover = async (selector, index, letterIndex) => {
        const row = document.querySelectorAll(selector)[index];
        const letters = row.querySelectorAll(".letter");
        const letter = letters[Math.min(letterIndex, letters.length - 1)];
        const box = letter.getBoundingClientRect();
        row.dispatchEvent(new PointerEvent("pointermove", { bubbles: true, clientX: box.left + box.width / 2, clientY: box.top + 4 }));
        await frame();
    };
    void 0;
`;

async function main() {
    const { values } = parseArgs({
        args: process.argv.slice(2).filter(arg => arg !== "--"), allowPositionals: true,
        options: { round: { type: "string", default: "r1" }, out: { type: "string" }, only: { type: "string", default: "" },
            sizes: { type: "string", default: "desktop,wide,phone" }, themes: { type: "string", default: "light,dark" } },
    });
    const out = values.out ?? join(homedir(), "Downloads", "patch-ui-screenshots", values.round);
    mkdirSync(out, { recursive: true });
    const only = values.only.split(",").filter(Boolean);
    const win = new BrowserWindow({ show: false, webPreferences: { backgroundThrottling: false, offscreen: true } });
    win.webContents.setFrameRate(30);
    const contents = win.webContents;
    contents.session.on("select-usb-device", (event, details, choose) => { event.preventDefault(); choose(""); });
    const run = source => contents.executeJavaScript(`(async () => { ${source} })()`, true);
    const files = [];

    async function load() {
        await win.loadFile(join(__dirname, "../../dist/app.html"), { query: { lang: "en" } });
        await run(PAGE);
        await run(`
            const crc = bytes => { let c = ~0; for (const b of bytes) { c ^= b; for (let k = 0; k < 8; k++) c = c & 1 ? (c >>> 1) ^ 0xedb88320 : c >>> 1; } return ~c >>> 0; };
            window.mockBoard = (${snapshotBoard})(crc, ${productId});
            navigator.usb.requestDevice = async () => window.mockBoard;
            navigator.usb.getDevices = async () => [];
            await openPatch();
        `);
        try { await run(`localStorage.clear()`); } catch { /* none */ }
    }

    /**
     * The panel that holds `selector`, at the page's full height; the window as it is (`whole` true); or the whole
     * page at its full height (`whole` "page").
     */
    async function capture(name, selector, whole) {
        await run(`await frame(); await sleep(60);`);
        let image;
        if (whole === "page") {
            const [width, height] = win.getContentSize();
            const full = await run(`return Math.ceil(document.scrollingElement.scrollHeight)`);
            win.setContentSize(width, Math.max(height, full));
            await run(`await frame(); await sleep(150);`);
            image = await contents.capturePage();
            win.setContentSize(width, height);
        } else if (whole) {
            image = await contents.capturePage();
        } else {
            const [width, height] = win.getContentSize();
            const full = await run(`return Math.ceil(document.scrollingElement.scrollHeight)`);
            if (full > height) win.setContentSize(width, full);
            await run(`await frame(); await sleep(120);`);
            const rect = await run(`const box = document.querySelector(${JSON.stringify(selector)}).getBoundingClientRect();
                return { x: Math.max(0, Math.floor(box.left - 8)), y: Math.max(0, Math.floor(box.top + scrollY - 8)),
                    width: Math.ceil(box.width + 16), height: Math.ceil(box.height + 16) };`);
            rect.width = Math.min(rect.width, width - rect.x);
            image = await contents.capturePage(rect);
            win.setContentSize(width, height);
            await run(`await frame();`);
        }
        const file = join(out, name + ".png");
        writeFileSync(file, image.toPNG());
        files.push(file);
    }

    const scenes = [
        ["main-3824", `await setVersion("3.8.1.24");`],
        ["compare-3824", `await setVersion("3.8.1.24"); byId("patch-compare").click();`, true],
        ["main-3920", `await setVersion("3.9.2.0");`],
        ["compare-3920", `await setVersion("3.9.2.0"); byId("patch-compare").click();`, true],
        // A tooltip in each of the two new versions' rows: 3.8.1.24's patched row, 3.9.2.0's stock row.
        ["hover-3824", `await setVersion("3.8.1.24"); byId("patch-compare").click(); await frame();
            await hover("#patch-compare-dialog .letters", 1, 20);`, true],
        ["hover-3920", `await setVersion("3.9.2.0"); byId("patch-compare").click(); await frame();
            await hover("#patch-compare-dialog .letters", 0, 12);`, true],
        ["main-3101", `await setVersion("3.10.1.25");`],
        ["main-3101-18fps-1s", `await setVersion("3.10.1.25"); await choose("rate=18", "temp-every=1s");`],
        ["main-14122", `await setVersion("14.12.1.24");`],
        ["main-14122-32fps-1cap-1s", `await setVersion("14.12.1.24"); await choose("rate=32", "temp-from=1", "temp-every=1s");`],
        ["compare-3101", `await setVersion("3.10.1.25"); byId("patch-compare").click();`, true],
        ["compare-14122", `await setVersion("14.12.1.24"); byId("patch-compare").click();`, true],
        ["compare-14122-detail", `await setVersion("14.12.1.24"); byId("patch-compare").click(); await frame();
            document.querySelectorAll("#patch-compare-dialog .compare-more")[5].click(); await frame();
            await hover("#patch-compare-dialog .letters", 3, 30);`, true],
        // The last row's tooltip, in the compare table scrolled to its end.
        ["hover-last-compare", `await setVersion("14.12.1.24"); byId("patch-compare").click(); await frame();
            const list = document.querySelector("#patch-compare-dialog .compare-scroll"); list.scrollTop = list.scrollHeight; await frame();
            const rows = document.querySelectorAll("#patch-compare-dialog .letters"); const last = rows[rows.length - 1];
            await hover("#patch-compare-dialog .letters", rows.length - 1, last.querySelectorAll(".letter").length - 3);`, true],
        ["camera-14122", `byId("connect").click(); for (let i = 0; i < 200 && byId("connect").disabled !== false; i++) await sleep(30);
            await sleep(300); await openPatch(); patchModel().keepMatch({ version: "14.12.1.24", variant: "rate=25,temp-from=2,temp-every=0.5s", digest: "ab" });
            await frame(); await choose("rate=32");`],
    ].filter(([name]) => !only.length || only.some(prefix => name.startsWith(prefix)));

    for (const theme of values.themes.split(",")) {
        nativeTheme.themeSource = theme;
        for (const sizeName of values.sizes.split(",")) {
            const [width, height] = SIZES[sizeName];
            win.setContentSize(width, height);
            for (const [scene, setup, whole] of scenes) {
                // Dark: the views that matter for parity only.
                if (theme === "dark" && !/^(main-14122$|compare-14122$|compare-3824$|compare-3920$|hover)/.test(scene)) continue;
                await load();
                try {
                    await run(setup);
                } catch (error) {
                    throw new Error(`${theme} ${width} ${scene}: ${error.message}`);
                }
                await capture(`${theme}-${width}-${scene}`, ".controls", whole);
            }
        }
    }
    console.log(files.join("\n"));
}

app.whenReady().then(main).then(() => app.exit(0)).catch(error => {
    console.error(error);
    app.exit(1);
});
