/**
 * Namespace `flash`, 简体中文 (zh-Hans), translated from the English source: the Flash tab.
 *
 * Owner: phase 2. Covers `Flash` in flash.tsx.
 *
 * For translators: see the header of common.ts for the words used all over the page. This tab works on the
 * device's whole flash memory (4 MiB = 64 blocks of 64 KiB): "block" is always a 64 KiB flash block. The
 * "running app" is the app the device is running now: its block is never written. Write sizes in KB/MB.
 */

import type { Translation } from '../../types';

export default {
  /* ---- read all ---- */
  /** Button: reads the whole flash into one file. Length-sensitive. */
  'readAll.button': '读取全部闪存（4 MB）',
  /** The text under the button. "CRC-checked": each block is verified with its checksum. */
  'readAll.detail': '把全部 64 个块（包括正在运行的应用）保存为一个经 CRC 校验的文件。',

  /* ---- restore ---- */
  /** Label of the file input: a raw 4 MiB flash image to restore (write back) into the device. */
  'restore.label': '还原原始 4 MB 镜像',
  /**
   * The text under the input. "Boot blocks" are the blocks the device starts through; "settings" the settings block. "A backup from this device" is a file made by Read all flash on this device.
   */
  'restore.detail':
    '会跳过正在运行的应用和内容相同的块。其余部分（包括设置和启动块）都可能被替换。请使用来自本设备的备份。',
  /** Button: starts the restore (it compares first, then asks). Length-sensitive. */
  'restore.submit': '写入全部闪存（4 MB）',
  /** A status line while the comparison is finished and the confirm dialog is waiting. */
  'restore.compared': '比较完成，等待确认。',
  /** A status line after the restore stopped on an error shown in the notice. */
  'restore.stopped': '还原已停止，详情见错误信息。',
  /** The confirm dialog's heading (with a question mark) and confirm button for the restore. Length-sensitive. */
  'restore.title': '写入全部闪存',
  /**
   * The confirm dialog's text. `{count}` is how many blocks change; the English reads "1 changed 64 KiB blocks" for one block too, give each count its form. `{file}` is the file name in quotes, `{active}` a hex address (the part after "0x" stays as it is).
   */
  'restore.confirm': {
    other:
      '用“{file}”替换 {count} 个有变化的 64 KB 块？0x{active} 处正在运行的应用会保留。文件中即使是空白块，也会替换现有数据。写入前会先下载完整备份。请保持供电。更改无法自动回滚。',
  },
  /** The confirm dialog's heading and confirm button for the extra question about boot blocks. Length-sensitive. */
  'restore.bootTitle': '解锁启动块',
  /**
   * `{addresses}` is a list of hex addresses, already joined in your language. "USB recovery" is the way back over USB; "J-Link" a hardware programmer: keep the name.
   */
  'restore.bootConfirm':
    '这还会替换 {addresses}。镜像有误或写入中断可能导致 USB 恢复失效，并需要使用 J-Link。',

  /* ---- one block ---- */
  /**
   * Label of the block choice. "offset / CPU address": each option shows the block's offset in flash and the address the CPU sees; the unit is KB in your language.
   */
  'block.label': '64 KB 块 · 偏移 / CPU 地址',
  /** The first option of the block choice (a prompt, not selectable). */
  'block.choose': '选择闪存块',
  /** The label of the block that holds the main bootloader, in the block list (the other labelled blocks use the image targets' names). One word. */
  'block.bootloader': '引导程序',
  /** An option: `{location}` is the hex offset and address, `{label}` what the block holds (an image target's name or `block.bootloader`). */
  'block.labelled': '{location} · {label}',
  /** Button: reads the chosen block. Length-sensitive. */
  'block.read': '读取块',
  /** Button: asks the device for the checksum (CRC) of the chosen block. "CRC" stays. Length-sensitive. */
  'block.crc': '校验 CRC',
  /** The text under the block buttons: the previous block is saved before a write; the running app's block cannot be written. */
  'block.detail': '写入前会先下载当前块。正在运行的应用所在的块为只读。',

  /* ---- replace a block ---- */
  /** Label of the file input: a file that replaces the chosen block entirely. */
  'replace.label': '替换整个块',
  /** The comma in "65,536" is the English thousands separator: use your language's. */
  'replace.detail': '必须恰好为 65,536 字节。在校验完成之前，请保持供电。',
  /** Button: reviews the write (opens the confirm dialog; nothing is written yet). Length-sensitive. */
  'replace.submit': '检查写入',
  /** The confirm dialog's heading and confirm button. Length-sensitive. */
  'replace.title': '写入块',
  /**
   * The confirm dialog's text. `{block}` is the chosen option's text as the block list shows it (hex offset and address, perhaps with a name): keep it as it is. `{file}` the file's name, `{crc}` a checksum.
   */
  'replace.confirm':
    '擦除 {block}，并用“{file}”替换全部 65,536 字节（CRC {crc}）。写入前会先下载当前块的备份。请保持供电。',
} as const satisfies Translation<'flash', 'zh-Hans'>;
