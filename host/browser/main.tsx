import { memo, useEffect, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { appAddress, bootloaderProductId, productId, vendorId } from "../shared/index.ts";
import { useConsole, type ConsoleProps } from "./console.ts";
import { activityText, supported } from "./session.ts";
import { Icon } from "./controls.tsx";
import { Images, Settings } from "./images.tsx";
import { Flash, Patch } from "./flash.tsx";
import { LanguageSwitch } from "./components/LanguageSwitch";
import { followLanguageChoice, initI18n, useT } from "./i18n";
import "./style.css";

const tabs = [
    ["commands", "terminal"], ["images", "chip"], ["settings", "sliders"],
    ["flash", "folder"], ["patch", "patch-icon"], ["bootloader", "play"],
] as const;

function Header({ model }: ConsoleProps) {
    const { device, bootloader, busy, activity, connect, testUsb, repick, pickAgain, notice } = model;
    const { t, rich } = useT();
    const guide = useRef<HTMLDialogElement>(null);
    const status = bootloader ? t("app:status.bootloader") : device ? t("app:status.connected")
        : activity === "Connecting" ? t("app:status.connecting") : t("app:status.disconnected");
    const pid = device ? device.transport.productId.toString(16) : [productId, bootloaderProductId].map(id => id.toString(16)).join(" / ");
    return <>
        <header>
            <div className="wrap row">
                <span className="logo"><Icon name="pulse" /></span>
                <div className="brand"><strong>app</strong><span className="subtitle">{t("app:header.subtitle")}</span> <span className="byline">{t("app:header.byline", { author: "yrambler2001" })}</span></div>
                <button id="guide" className="plain" onClick={() => guide.current?.showModal()}><Icon name="book" />{t("app:header.guide")}</button>
                <LanguageSwitch />
            </div>
        </header>
        <dialog ref={guide} id="instructions" aria-labelledby="guide-title">
            <h2 id="guide-title">{t("app:guide.title")}</h2>
            <p>{t("app:guide.retry")}</p>
            <ol>
              <li>{rich("app:guide.step1", { params: { test: t("app:usbTest.label"), select: t("app:usbTest.selectDevice") } })}</li>
              <li>{rich("app:guide.step2", { params: { connect: t("app:connect.connect"), bootloader: t("app:tab.bootloader"), start: t("common:startApp") } })}</li>
              <li>{rich("app:guide.step3", { params: { connect: t("app:connect.connect") } })}</li>
              <li>{rich("app:guide.step4", { params: { read: t("commands:quick.read") } })}</li>
              <li>{rich("app:guide.step5", { params: { tab: t("app:tab.patch"), identify: t("common:identify"), patch: t("patch:patch.button"), unpatch: t("patch:unpatch.button") } })}</li>
            </ol>
            <section className="platform-notes" aria-labelledby="platform-title">
              <h3 id="platform-title">{t("app:platform.title")}</h3>
              <p>{t("app:platform.browser")}</p>
              <h4>macOS</h4><p>{rich("app:platform.macos")}</p>
              <h4>Windows</h4><p>{rich("app:platform.windows", { slots: { zadig: text => <a href="https://zadig.akeo.ie/" target="_blank" rel="noopener noreferrer">{text}</a> } })}</p>
              <p>{t("app:platform.windowsModes")}</p>
              <h4>Linux</h4><p>{rich("app:platform.linux.access")}</p>
              <pre><code>{'# /etc/udev/rules.d/70-seek-thermal.rules\nSUBSYSTEM=="usb", ATTR{idVendor}=="289d", MODE="0666", TAG+="uaccess"\nSUBSYSTEM=="usb", ATTR{idVendor}=="cafe", ATTR{idProduct}=="4101", MODE="0666", TAG+="uaccess"\nSUBSYSTEM=="usb", ATTR{idVendor}=="cafe", ATTR{idProduct}=="4111", MODE="0666", TAG+="uaccess"\n\nsudo udevadm control --reload-rules && sudo udevadm trigger'}</code></pre>
              <p>{rich("app:platform.linux.sandbox")}</p>
              <h4>Android</h4><p>{rich("app:platform.android")}</p>
              <h4>{t("app:platform.ios.name")}</h4><p>{t("app:platform.ios")}</p>
            </section>
            <form method="dialog"><button className="primary">{t("app:guide.close")}</button></form>
        </dialog>
        <div className="wrap">
            <section className="hero panel">
                <div className="row">
                    <h1>LPC4330</h1>
                    <span id="status" role="status" className={device ? "online" : ""}>{status}</span>
                </div>
                <div className="identity">
                    WebUSB bulk <span>VID <b>{vendorId.toString(16).toUpperCase()}</b></span> <span>PID <b id="pid">{pid}</b></span>
                </div>
                <div className="row connection">
                    <button className="primary" id="connect" disabled={busy || !supported} onClick={() => connect()}>
                        <Icon name="plug" /><span>{device ? t("app:connect.disconnect") : t("app:connect.connect")}</span>
                    </button>
                    <button id="test" disabled={busy || !supported || !!device} onClick={testUsb}
                        title={device ? t("app:usbTest.disconnectFirst") : t("app:usbTest.description")}>
                        <Icon name="play" />{t("app:usbTest.label")}
                    </button>
                    {repick && <button id="repick" className="primary" disabled={!supported} onClick={pickAgain}>
                        <Icon name="plug" />{t("app:usbTest.selectDevice")}
                    </button>}
                </div>
            </section>
            <p id="notice" role="alert" hidden={!notice}>{notice}</p>
        </div>
    </>;
}

function Commands({ model }: ConsoleProps) {
    const { tab, device, execute, disabled, prompt, progress } = model;
    const { t } = useT();
    function quick(command: string, icon: string, label: string, action = false) {
        return <button data-command={command} disabled={disabled || (action && !device)}
            aria-describedby={command === "read" ? "read-detail" : undefined} onClick={() => execute(command)}>
            <Icon name={icon} />{label}
        </button>;
    }
    function echo() {
        if (!prompt.current) return;
        prompt.current.value = "echo ";
        prompt.current.focus();
    }
    return <div id="commands" className="pane" hidden={tab !== "commands"}>
        <h2>{t("commands:quick.title")}</h2>
        <div className="grid quick">
            {quick("ping", "pulse", t("commands:quick.ping"))}
            {quick("version", "info", t("commands:quick.version"))}
            {quick("uptime", "clock", t("commands:quick.uptime"))}
            {quick("jtag-status", "chip", t("commands:quick.jtagStatus"))}
            <button id="echo" disabled={disabled} onClick={echo}><Icon name="chat-icon" />{t("commands:quick.echo")}</button>
            {quick("help", "help", t("commands:quick.help"))}
            {quick("read", "download", t("commands:quick.read"))}
        </div>
        <small id="read-detail">{t("commands:quick.readDetail")}</small>
        <small id="read-progress" role="status">{progress}</small>
        <hr />
        <h2>{t("commands:actions.title")}</h2>
        <div className="grid actions">
            {quick("boot-firmware", "play", t("commands:quick.bootFirmware"), true)}
            {quick("reset", "reset", t("commands:quick.reset"), true)}
        </div>
    </div>;
}

function BootloaderTab({ model }: ConsoleProps) {
    const { tab, bootloader, device, busy, connect, startApp } = model;
    const { t, rich } = useT();
    const status = bootloader ? t("bootloader:status.bootloader")
        : device ? t("bootloader:status.app", { commands: t("app:tab.commands"), reset: t("commands:quick.reset") })
        : t("bootloader:status.none");
    return <div id="bootloader" className="pane" hidden={tab !== "bootloader"}>
        <h2>{rich("bootloader:title", { params: { id: "cafe:4101" } })}</h2>
        <small id="boot-status" role="status">{status}</small>
        <button id="connect-bootloader" hidden={!!device} disabled={busy || !supported || !!device} onClick={() => connect(true)}>
            <Icon name="plug" />{t("bootloader:connect")}
        </button>
        <hr />
        <h2>{rich("bootloader:app.title", { slots: { address: () => <code id="app-address">{appAddress}</code> } })}</h2>
        <button id="start-app" className="primary" disabled={busy || !bootloader} onClick={startApp}><Icon name="play" />{t("common:startApp")}</button>
        <small>{rich("bootloader:app.detail", { params: { connect: t("app:connect.connect"), id: "cafe:4111" } })}</small>
    </div>;
}

const Log = memo(function Log({ rows }: Pick<ConsoleProps["model"]["monitor"], "rows">) {
    const view = useRef<HTMLDivElement>(null);
    useLayoutEffect(() => {
        if (view.current) view.current.scrollTop = view.current.scrollHeight;
    }, [rows]);
    return <div id="log" role="log" tabIndex={0} ref={view}>
        {rows.map(({ id, kind, time, message }) =>
            <div key={id} className={kind}><time>{time}</time><b>{kind.toUpperCase()}</b><span>{message}</span></div>)}
    </div>;
});

function Monitor({ model }: ConsoleProps) {
    const { execute, disabled, bootloader, activity, prompt, monitor: { copy, clear, rows, totals } } = model;
    const { t } = useT();
    return <section className="monitor panel" aria-label={t("app:monitor.title")}>
        <div className="bar row">
            <Icon name="terminal" /><h2>{t("app:monitor.title")}</h2>
            <button className="plain" id="copy" aria-label={t("app:monitor.copy")} title={t("app:monitor.copy")} onClick={copy}><Icon name="copy-icon" /></button>
            <button className="plain" id="clear" aria-label={t("app:monitor.clear")} title={t("app:monitor.clear")} onClick={clear}><Icon name="trash" /></button>
        </div>
        <Log rows={rows} />
        <form id="prompt" className="row" onSubmit={event => {
            event.preventDefault();
            if (prompt.current) execute(prompt.current.value.trimStart());
        }}>
            <span aria-hidden="true">›</span>
            <input id="command" ref={prompt} aria-label={t("app:monitor.command")} placeholder={t("app:monitor.placeholder")} autoComplete="off"
                spellCheck={false} required disabled={!supported || bootloader} />
            <button aria-label={t("app:monitor.send")} title={t("app:monitor.send")} disabled={disabled}><Icon name="arrow" /></button>
        </form>
        <div className="stats row">
            <span id="activity">{activityText(activity)}</span>
            <span>↑ TX <b id="tx">{totals.tx.toLocaleString()} B</b></span>
            <span>↓ RX <b id="rx">{totals.rx.toLocaleString()} B</b></span>
        </div>
    </section>;
}

function App() {
    const model = useConsole();
    const { tab, setTab, dialog, question, answer } = model;
    const { t, lang } = useT();
    useEffect(() => {
        document.title = t("app:documentTitle");
    }, [lang]);
    return <>
        <Header model={model} />
        <main className="wrap">
            <div className="workspace">
                <section className="panel controls" aria-label={t("app:controls.label")}>
                    <nav aria-label={t("app:nav.label")}>
                        {tabs.map(([id, icon]) =>
                            <button key={id} aria-controls={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
                                <Icon name={icon} />{t(`app:tab.${id}`)}
                            </button>)}
                    </nav>
                    <Commands model={model} />
                    <Images model={model} />
                    <Settings model={model} />
                    <Flash model={model} />
                    <Patch model={model} />
                    <BootloaderTab model={model} />
                </section>
                <Monitor model={model} />
            </div>
        </main>
        <dialog id="confirm" ref={dialog} onClose={answer}>
            <h2>{t("app:confirm.title", { title: question?.title ?? "" })}</h2><p>{question?.detail}</p>
            <form method="dialog" className="row">
                <button value="cancel">{t("common:cancel")}</button><button value="ok" className="primary">{question?.title}</button>
            </form>
        </dialog>
    </>;
}

/* The language is picked and loaded before the first render (i18n), so a page opened in another language
   never shows English first. A language that fails to load leaves English; initI18n never rejects. */
await initI18n();
/* A language picked in another tab of the page applies here too. */
followLanguageChoice();

createRoot(document.getElementById("root")!).render(<App />);
