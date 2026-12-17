import { crc32 } from "./crc32.ts";
import type { BinaryFile } from "./files.ts";

export function createZip(files: BinaryFile[], date = new Date()) {
    const time = (date.getHours() << 11) | (date.getMinutes() << 5) | (date.getSeconds() >> 1);
    const day = ((date.getFullYear() - 1980) << 9) | ((date.getMonth() + 1) << 5) | date.getDate();
    const encoder = new TextEncoder();
    const entries: BlobPart[] = [];
    const directory: BlobPart[] = [];
    let offset = 0;
    let directorySize = 0;
    for (const [filename, data] of files) {
        const name = encoder.encode(filename);
        const local = new DataView(new ArrayBuffer(30));
        local.setUint32(0, 0x04034b50, true);
        local.setUint16(4, 20, true);
        local.setUint16(6, 0x0800, true);
        local.setUint16(10, time, true);
        local.setUint16(12, day, true);
        local.setUint32(14, parseInt(crc32(data), 16), true);
        local.setUint32(18, data.length, true);
        local.setUint32(22, data.length, true);
        local.setUint16(26, name.length, true);
        entries.push(local, name, data);

        const central = new DataView(new ArrayBuffer(46));
        central.setUint32(0, 0x02014b50, true);
        central.setUint16(4, 20, true);
        new Uint8Array(central.buffer).set(new Uint8Array(local.buffer, 4), 6);
        central.setUint32(42, offset, true);
        directory.push(central, name);
        directorySize += central.byteLength + name.length;
        offset += local.byteLength + name.length + data.length;
    }
    const end = new DataView(new ArrayBuffer(22));
    end.setUint32(0, 0x06054b50, true);
    end.setUint16(8, files.length, true);
    end.setUint16(10, files.length, true);
    end.setUint32(12, directorySize, true);
    end.setUint32(16, offset, true);
    return new Blob([...entries, ...directory, end], { type: "application/zip" });
}
