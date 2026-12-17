/**
 * Namespace `images`, 简体中文 (zh-Hans), translated from the English source: the Images tab.
 *
 * Owner: phase 2. Covers `Images` in images.tsx and the WriteForm's labels and confirmations shared with Settings (the settings words are in `settings`).
 *
 * For translators: see the header of common.ts for the words used all over the page. In this namespace the
 * options "Firmware · Key A (slot 1)" and the like name the HARDWARE KEY an image is encoded with: "slot 1" and
 * "slot 2" are KEY slots, never firmware slots. Keep "Key A" / "Key B" and the digits.
 */

import type { Translation } from '../../types';

export default {
  /* ---- read ---- */
  /** Heading of the group of read buttons. "decoded" means the image is decoded (decrypted) when read, so the file is readable. */
  'read.title': '读取镜像 · 自动解码',
  /**
   * Button: reads the firmware image; the hex address of Firmware 1 follows the label in a `code` tag. Length-sensitive: it shares a row with the two other read buttons on a phone.
   */
  'read.firmware': '读取固件',
  /**
   * Button, like `read.firmware`: `{target}` is the main bootloader or the backed-up bootloader in its sentence form ("main bootloader"), already in your language; give it the case a verb "read" takes. Length-sensitive.
   */
  'read.bootloader': '读取{target}',
  /**
   * The text under the read buttons. `{flash}` is the tab's own name, word for word. "Firmware scans from 0x… then falls back to 0x…": the console looks for a firmware image at the first address and, if there is none, at the second. "plaintext bootloaders" are bootloaders stored unencoded. "firmware 2" and "3" are image targets.
   */
  'read.detail':
    '固件从 0x{addr} 开始扫描，找不到时再回退到 0x{main}。如需读取原始块（包括明文引导程序，以及固件 2（0x{second}）和固件 3（0x{third}）），请使用“{flash}”标签页。',

  /* ---- back up the bootloader ---- */
  /** Button, and the confirm dialog's heading and confirm button: copies the main bootloader onto the backed-up bootloader's block. Length-sensitive. */
  'backup.button': '备份引导程序',
  /** The text under the button. `{main}` and `{backup}` are hex addresses (the two blocks): keep them. "without decoding" means the copy is the raw block. */
  'backup.detail': '不经解码，把完整的 64 KB 块从 0x{main} 复制到 0x{backup}。这会替换现有的备份。',
  /**
   * The confirm dialog's text (the question). `{source}`, `{addr}` are hex addresses and `{crc}` a checksum: keep them. A "jump stub" is the small piece of code in the backed-up bootloader's place that starts the installed app; "the original factory bootloader backup" is what would be replaced.
   */
  'backup.confirm':
    '把全部 64 KB 从 0x{source} 复制到 0x{addr}（CRC {crc}）？这可能会用跳转桩替换出厂引导程序的原始备份。写入前会先下载之前的备份。请保持供电。',

  /* ---- encode ---- */
  /** Label of the choice list: what kind of image to encode. */
  'encode.label': '编码镜像',
  /**
   * An option: a firmware image encoded with Key A, kept in key slot 1 (the number in brackets is the KEY slot). Translate "Firmware" and "Key" ("slot" as a key slot); keep "A" and "1". Length-sensitive: an option in a narrow list.
   */
  'encode.firmware': '固件 · 密钥 A（密钥槽 1）',
  /** An option: a firmware update image, encoded with Key B, kept in key slot 2. Same rules as the one above. Length-sensitive. */
  'encode.update': '固件更新 · 密钥 B（密钥槽 2）',
  /** An option: a bootloader image encoded with Key A (key slot 1). Same rules. Length-sensitive. */
  'encode.bootloader': '引导程序 · 密钥 A（密钥槽 1）',
  /** Not visible: the screen-reader name of the file input. A plaintext image is a readable, not yet encoded, image file. */
  'encode.file': '明文镜像',
  /** Text under the file input: the allowed file size, 1 to 65,024 bytes (the comma is the English thousands separator: use your language's). */
  'encode.detail': '请选择 1–65,024 字节的明文文件。',
  /** Button. A verb: turns the chosen plaintext file into an encoded image and downloads it. */
  'encode.submit': '编码镜像',

  /* ---- write (the form is shared with Settings) ---- */
  /** Heading of the write form. */
  'write.heading': '写入镜像',
  /** Not visible: the screen-reader name of the destination choice. */
  'write.destination': '写入目标',
  /** The first option of the destination choice (a prompt, not selectable). */
  'write.chooseDestination': '选择目标',
  /**
   * An option of the destination choice. `{target}` is an image target's label form ("Firmware 1", "Main bootloader"), already in your language; `{addr}` is a hex address.
   */
  'write.destinationOption': '{target} · 0x{addr}',
  /** Not visible: the screen-reader name of the input-format choice. */
  'write.formatLabel': '镜像输入格式',
  /** The first option of the format choice (a prompt, not selectable). */
  'write.chooseFormat': '选择输入格式',
  /** An option: the file is plaintext and the console encodes it before writing (on this device, i.e. the connected device does the encoding). */
  'write.plaintext': '明文 · 由本设备编码',
  /** An option: the file is already encoded, or is a whole 64 KiB flash block. */
  'write.encoded': '已编码镜像或完整的 64 KB 块',
  /** Not visible: the screen-reader name of the file input. */
  'write.file': '要写入的镜像',
  /**
   * `{main}` and `{backedUp}` are the two bootloader targets' labels, already in your language; each starts its sentence in English, so give them the nominative. "USB recovery" is the way back into the bootloader over USB.
   */
  'write.detail':
    '写入{main}会替换当前的启动块，写入出错可能导致 USB 恢复失效。写入{backedUp}只会替换备份。请使用适用于本设备和该目标的文件，而不是固件更新。',
  /** Button: reviews the write (it opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'write.submit': '检查镜像写入',
  /**
   * The confirm dialog's heading (with a question mark added) and its confirm button. `{target}` is where the file goes (an image or a settings target): a name a language may decline, give it the case "write" takes. Length-sensitive: it is a button.
   */
  'write.title': '写入{target}',
  /** The word for `{source}` in `write.confirm`: the file was encoded by the connected device. An adjective for "file". */
  'write.sourceDevice': '由设备编码的',
  /** The word for `{source}`: the file was already encoded. An adjective for "file". */
  'write.sourcePre': '预先编码的',
  /**
   * The confirm dialog's text. `{source}` is one of the two words above ("Device-encoded"/"Pre-encoded"): if it must agree with "file", rewrite the sentence around it. `{file}` is the chosen file's name in quotes: keep it. `{addr}` hex address, `{crc}` checksum.
   */
  'write.confirm':
    '{source}文件：“{file}”。将替换 0x{addr} 处整个 64 KB 的块（CRC {crc}）。写入前会先下载当前块的备份。请保持供电。',
  /**
   * The same text for an encoded file with a trailer. `{trailer}` is CODE (firmware) or BOOT (bootloader) as the device names it: keep it. The trailer is the tag at the end of the image; "reference metadata" is fixed metadata the console puts in the trailer (it is not read from the device).
   */
  'write.confirmTrailer':
    '{source}文件：“{file}”。将替换 0x{addr} 处整个 64 KB 的块（CRC {crc}）。{trailer} 尾部标记使用参考元数据。写入前会先下载当前块的备份。请保持供电。',
  /**
   * The confirm dialog's heading and confirm button for the extra question before a boot block is written. "Unlock" = allow writing a block that is part of the boot chain. Length-sensitive.
   */
  'boot.title': '解锁启动块',
  /**
   * `{addr}` is a hex address. "The active boot chain" is the blocks the device starts through; "USB recovery" the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'boot.detail': '0x{addr} 属于当前的启动链。写入出错可能导致 USB 恢复失效，并需要使用 J-Link。',
} as const satisfies Translation<'images', 'zh-Hans'>;
