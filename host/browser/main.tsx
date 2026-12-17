import { memo, useLayoutEffect, useRef } from "react";
import { createRoot } from "react-dom/client";
import { appAddress, bootloaderProductId, productId, vendorId } from "../shared/index.ts";
import { useConsole, type ConsoleProps } from "./console.ts";
import { supported } from "./session.ts";
import { Icon } from "./controls.tsx";
import { Images, Settings } from "./images.tsx";
import { Flash, Patch } from "./flash.tsx";
import "./style.css";

const tabs = [
    ["commands", "terminal", "Commands"], ["images", "chip", "Images"], ["settings", "sliders", "Settings"],
    ["flash", "folder", "Flash"], ["patch", "patch-icon", "Patch"], ["bootloader", "play", "Bootloader"],
] as const;

function Header({ model }: ConsoleProps) {
    const { device, bootloader, busy, activity, connect, testUsb, repick, pickAgain, notice } = model;
    const guide = useRef<HTMLDialogElement>(null);
    const status = bootloader ? "Bootloader connected" : device ? "Connected" : activity === "Connecting" ? "Connecting…" : "Disconnected";
    const pid = device ? device.transport.productId.toString(16) : [productId, bootloaderProductId].map(id => id.toString(16)).join(" / ");
    return <>
        <header>
            <div className="wrap row">
                <span className="logo"><Icon name="pulse" /></span>
                <div className="brand"><strong>app</strong><span className="subtitle">Device console</span> <span className="byline">by yrambler2001</span></div>
                <button id="guide" className="plain" onClick={() => guide.current?.showModal()}><Icon name="book" />Connection guide</button>
            </div>
        </header>
        <dialog ref={guide} id="instructions">
            <h2>Connection guide</h2>
            <ol>
              <li>Use USB bulk bootloader 0.4 and app 0.5 or newer. Image and settings transfers require the new CRC32 format. Older USB serial devices won't appear in the picker.</li>
              <li>Close other USB clients. Use <b>WebUSB</b> in Chrome or Edge on desktop, or Chrome over HTTPS on Android.</li>
              <li>Choose <b>Connect device</b> and select the board. After a reset, it appears as the USB bootloader (<code>cafe:4101</code>). The console checks the version and opens <b>Bootloader</b> automatically.</li>
              <li>If the bootloader is connected, choose <b>Start app</b> and confirm. Wait for USB to reconnect, then use <b>Connect device</b> to select the app (<code>cafe:4111</code>).</li>
            </ol>
            <p>Reads, encodes and backups download automatically. Check that each backup was saved before continuing. Raw block writes also download the previous block before programming.</p>
            <p>Reads and encodes get up to three attempts. If a write acknowledgement is lost, the console checks the block CRC instead of writing again. If it cannot verify the block, check it before confirming another write.</p>
            <form method="dialog"><button className="primary">Got it</button></form>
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
                        <Icon name="plug" /><span>{device ? "Disconnect" : "Connect device"}</span>
                    </button>
                    <button id="test" disabled={busy || !supported || !!device} onClick={testUsb}
                        title={device ? "Disconnect first to run the USB test" : "Choose a device and run usb_transfer_clr.mjs with default settings"}>
                        <Icon name="play" />test
                    </button>
                    {repick && <button id="repick" className="primary" disabled={!supported} onClick={pickAgain}>
                        <Icon name="plug" />Select device
                    </button>}
                </div>
            </section>
            <p id="notice" role="alert" hidden={!notice}>{notice}</p>
        </div>
    </>;
}

function Commands({ model }: ConsoleProps) {
    const { tab, device, execute, disabled, prompt, progress } = model;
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
        <h2>Quick commands</h2>
        <div className="grid quick">
            {quick("ping", "pulse", "Ping")}
            {quick("version", "info", "Version")}
            {quick("uptime", "clock", "Uptime")}
            {quick("jtag-status", "chip", "JTAG status")}
            <button id="echo" disabled={disabled} onClick={echo}><Icon name="chat-icon" />Echo</button>
            {quick("help", "help", "Help")}
            {quick("read", "download", "Read")}
        </div>
        <small id="read-detail">Download a timestamped ZIP with the original 4 MiB flash and decoded firmware, main bootloader and auto-detected settings.</small>
        <small id="read-progress" role="status">{progress}</small>
        <hr />
        <h2>Device actions</h2>
        <div className="grid actions">
            {quick("boot-firmware", "play", "Boot firmware", true)}
            {quick("reset", "reset", "Reset", true)}
        </div>
    </div>;
}

function BootloaderTab({ model }: ConsoleProps) {
    const { tab, bootloader, device, busy, connect, startApp } = model;
    const status = bootloader ? "Bootloader detected. Start the installed app to use the other tools."
        : device ? "The app is running. Use Commands → Reset to return to the bootloader."
        : "After a reset, select LPC4330 bootloader in the device picker.";
    return <div id="bootloader" className="pane" hidden={tab !== "bootloader"}>
        <h2>USB bootloader · <code>cafe:4101</code></h2>
        <small id="boot-status" role="status">{status}</small>
        <button id="connect-bootloader" hidden={!!device} disabled={busy || !supported || !!device} onClick={() => connect(true)}>
            <Icon name="plug" />Connect bootloader
        </button>
        <hr />
        <h2>Installed app · <code id="app-address">{appAddress}</code></h2>
        <button id="start-app" className="primary" disabled={busy || !bootloader} onClick={startApp}><Icon name="play" />Start app</button>
        <small>Starts the image in this slot without writing flash. After USB reconnects, choose <b>Connect device</b> and select the app (<code>cafe:4111</code>).</small>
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
    return <section className="monitor panel" aria-label="USB console">
        <div className="bar row">
            <Icon name="terminal" /><h2>USB console</h2>
            <button className="plain" id="copy" aria-label="Copy log" title="Copy log" onClick={copy}><Icon name="copy-icon" /></button>
            <button className="plain" id="clear" aria-label="Clear log" title="Clear log" onClick={clear}><Icon name="trash" /></button>
        </div>
        <Log rows={rows} />
        <form id="prompt" className="row" onSubmit={event => {
            event.preventDefault();
            if (prompt.current) execute(prompt.current.value.trimStart());
        }}>
            <span aria-hidden="true">›</span>
            <input id="command" ref={prompt} aria-label="Command" placeholder="Enter a command…" autoComplete="off"
                spellCheck={false} required disabled={!supported || bootloader} />
            <button aria-label="Send command" title="Send command" disabled={disabled}><Icon name="arrow" /></button>
        </form>
        <div className="stats row">
            <span id="activity">{activity}</span>
            <span>↑ TX <b id="tx">{totals.tx.toLocaleString()} B</b></span>
            <span>↓ RX <b id="rx">{totals.rx.toLocaleString()} B</b></span>
        </div>
    </section>;
}

function App() {
    const model = useConsole();
    const { tab, setTab, dialog, question, answer } = model;
    return <>
        <Header model={model} />
        <main className="wrap">
            <div className="workspace">
                <section className="panel controls" aria-label="Device controls">
                    <nav aria-label="Tools">
                        {tabs.map(([id, icon, name]) =>
                            <button key={id} aria-controls={id} aria-pressed={tab === id} onClick={() => setTab(id)}>
                                <Icon name={icon} />{name}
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
            <h2>{question?.title}?</h2><p>{question?.detail}</p>
            <form method="dialog" className="row">
                <button value="cancel">Cancel</button><button value="ok" className="primary">{question?.title}</button>
            </form>
        </dialog>
    </>;
}

createRoot(document.getElementById("root")!).render(<App />);
