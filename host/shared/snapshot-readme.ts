import type { BinaryFile } from "./files.ts";

export function snapshotReadme(files: BinaryFile[]): string {
    const description = (name: string): string => {
        if (name === "flash.bin") return "The original 4 MiB flash contents, read block by block and checked with CRC-32. Keep this camera-specific backup.";
        if (name === "firmware.bin") return "The firmware payload decoded by the device.";
        if (name === "main-bootloader.bin") return "The main bootloader payload decoded by the device.";
        if (/^settings-[12]-decoded\.bin$/.test(name)) return "The decoded settings for the detected variant. Use this file when encoding the original settings.";
        if (/^settings-[12]-processed\.bin$/.test(name)) return "The settings after firmware processing. Some fields are modified, so this is not a replacement for the decoded settings.";
        if (name === "errors.txt") return "Decode or settings identification failures. This is a partial snapshot; files that failed are absent.";
        if (name === "notes.txt") return "Why the optional plain-LPC4330 images could not be built. This does not by itself make the snapshot partial.";
        if (name === "plain-lpc4330/README.txt") return "Details, hashes and flashing instructions for the plain-LPC4330 images.";
        if (/^plain-lpc4330\/.*-stock\.bin$/.test(name)) return "A camera-specific flash image with stock firmware for a replacement plain LPC4330.";
        if (/^plain-lpc4330\/.*-patch-.*\.bin$/.test(name)) return "A camera-specific flash image with patched firmware for a replacement plain LPC4330.";
        return "An additional file produced by the snapshot.";
    };
    return [
        "# Flash snapshot",
        "",
        "This archive contains a backup and decoded data from one camera. Keep it private and retain the original files.",
        "",
        "## Files",
        "",
        "- `README.md`: This file.",
        ...files.map(([name]) => `- \`${name}\`: ${description(name)}`),
        "",
        "The plain-LPC4330 images, when present, are for this camera's board after replacing its LPC43S30 processor. See their README before using them.",
        "",
        "Toolkit: https://github.com/yrambler2001/s-advanced-firmware-toolkit",
        "",
    ].join("\n");
}
