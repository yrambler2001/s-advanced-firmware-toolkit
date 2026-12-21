/**
 * Namespace `core`, 简体中文 (zh-Hans), translated from the English source: sentences that host/shared makes and
 * the page shows. A key is a core message code (host/shared/message.ts):
 * host/shared gives the page `{ code, params, text }` (the builders are in
 * host/shared/words.ts), and `coreText()` (lib/core-text.ts) renders
 * `core:<code>` with the params. English must render to the `text` word for
 * word: i18n/core-messages.test.ts renders every key here for representative
 * inputs and compares, so the CLI and the page keep saying the same thing in
 * English. Don't reword a template here without rewording host/shared/words.ts,
 * and the other way round.
 *
 * For translators (the `core` namespace):
 * - Every value here is a sentence the CLI also prints in English, and it is
 *   what the page shows as a notice (a refused or failed action), a status
 *   line under a run, or the result of a restore. Translate the sentence;
 *   keep its `{params}`.
 * - Params that arrive ALREADY TRANSLATED:
 *   - an image target: `{target}`. Where the English starts a sentence or
 *     names a row ("Firmware 1", "Main bootloader") it is the label form
 *     (common:target.*); inside a sentence ("Decoding firmware 1…") it is the
 *     sentence form (common:target.*InSentence).
 *   - a nested sentence: `{skipped}` (result.skippedApp) and `{error}`
 *     (the reason a step failed: another key of this namespace when the
 *     failure has a code, else an English message, see below). Each is
 *     already in your language.
 * - Params that stay AS THEY ARE: hex values and addresses (`{addr}`, `{active}`), CRC32
 *   values (`{crc}`, `{actual}`), a byte or block count (`{size}`, `{count}`,
 *   `{total}`, `{index}`, `{number}`, `{received}`, `{length}`, `{written}`), a
 *   variant number (`{variant}`), the image tag (`{magic}`, "CODE" or
 *   "BOOT"), a firmware edit offset (`{offset}`), a USB transfer status
 *   (`{status}`) and a command (`{command}`).
 * - Still English inside a translated sentence: `{error}` when the failure is
 *   a browser or USB stack message (the browser's own text), and what the
 *   device replied (the page shows the device's `error: …` replies as they
 *   are, with no key here).
 * - Capitals: keep the English's. A template that starts lower case is said
 *   inside another sentence; one that starts upper case stands alone.
 * - Names stay English: command names (`read`, `crc`), "CRC32", "SHA-256",
 *   "UTF-8", "CRLF"; the units "KiB" and "MiB" follow the language's own
 *   unit words, as elsewhere on the page.
 *
 * Owner: phase 3 (core messages).
 *
 * See the header of common.ts for the words used all over the page. In this namespace "boot chain" is
 * the blocks the device starts through, "boot block" one of them, "the running app" the app the
 * device is running now (its block is never written), "backup" a file downloaded before a write, and
 * "J-Link" the hardware programmer. There are no firmware slots in this page: "slot 1/2" elsewhere are key slots.
 */

import type { Translation } from '../../types';

export default {
  /* ---- flash: offsets and addresses (flash.ts), the flash map and CRC replies ---- */
  'flash.address.invalid': '请输入十六进制的闪存偏移或地址。',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range': '请使用 64 KB 对齐的偏移（0x000000 到 0x3f0000）或其对应的闪存地址。',
  'flash.crcReply': '收到意外的闪存 CRC 应答。',
  'flash.mapUnexpected': '收到意外的闪存映射。',
  'flash.mapInvalid': '闪存映射无效。',

  /* ---- bootloader ---- */
  'bootloader.versionReply': '应为引导程序版本应答。',
  'bootloader.startUnconfirmed': '收到意外的应答，应用启动未得到确认。',
  'app.versionReply': '应为应用版本应答。',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target}需要一个 64 KB 的块，其中有 {size} 字节已编码数据，其余用 0xff 填充。',
  'image.headerBlank': '已编码镜像的头部为空白。',
  'image.metadataMissing': '缺少镜像元数据。',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected': '此镜像应带有 {magic} 尾部标记。请检查目标和文件。',
  'image.encodedExpected': '应为已编码的镜像或完整的 64 KB 块。',
  'image.destination': '请选择写入目标。',
  'image.backupRequired': '写入镜像需要先备份。',
  'image.fileSize': '请选择 1 到 65,536 字节的文件。',
  'image.format': '请选择输入格式。',
  'image.type': '请选择镜像类型。',
  'image.encodeSize': '请选择 1 到 65,024 字节的镜像。',
  'image.variantSize': '变体 {variant} 必须恰好为 {size} 字节。',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'USB 设备已断开连接。',
  'usb.timeout': 'USB 传输超时。',
  'usb.headerTooLong': 'USB 头部过长。',
  'usb.lineEnding': '应为 CRLF 行尾。',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': '应为带有批量端点 01 和 81 的厂商接口 0。',
  'usb.sessionStart': '无法启动 USB 会话。',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'USB 会话同步失败。',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'USB 读取失败：{status}。',
  'usb.uploadCancelled': 'USB 上传已取消。',
  'usb.writeFailed': 'USB 写入失败：已写入 {written}/{length} 字节（{status}）。',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command} 超时，已收到 {received}/{size} 字节。',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': '请使用单行，最多 127 个 UTF-8 字节。',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc': '缺少传输 CRC32。请把设备上的应用更新到 0.5 或更新版本。',
  'download.header': '下载大小或 CRC32 头部不符合预期。',
  'download.crcAt': '0x{addr} 处 CRC 不匹配。',
  'download.crcFor': '{command} 的 CRC 不匹配。',
  'download.readCommand': '应为读取命令。',
  'upload.command': '应为编码命令。',
  'upload.size': '上传大小不符合预期。',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': '请选择恰好 65,536 字节的文件。',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': '正在运行的应用所在的块为只读。',
  'write.incomplete': '闪存块不完整。',
  'write.disconnected': '写入之前设备已断开连接。',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': '启动块解锁失败。',
  'write.notReady': '闪存上传之前应先收到就绪应答。',
  'write.notAcknowledged': '收到意外的写入确认。',
  'write.uploadCrc': '0x{addr}：擦除之前上传的 CRC 不匹配。请再次确认以重试。',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed': '对 0x{addr} 的写入未得到确认。重试之前请先核对 CRC {crc}。{error}',
  'write.verifyFailed':
    '0x{addr} 处的闪存写入验证失败：应为 {crc}，实际为 {actual}。请先检查该块，再确认重试。',
  'write.bootLayout': '启动链布局不符合预期，写入已取消。',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': '请选择恰好 4 MB（4,194,304 字节）的原始闪存镜像。',
  'restore.incomplete': '闪存镜像不完整。',
  'restore.bootLayout': '启动链布局不符合预期。',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': '在 0x{addr} 处停止，已验证 {index}/{total} 个块。{error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': '启动链布局不符合预期，备份已取消。',
  'backup.headerBlank': '主引导程序的头部为空白，备份已取消。',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': '补丁字节无效。',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch': '{offset} 处的固件修改不匹配，没有尝试写入。',
  'patch.decodedMismatch': '解码后的固件与 0x{addr} 处的镜像不匹配，补丁已停用。',
  'patch.changed': '固件已改变或不匹配，请重新识别。',
  'patch.shaFailed': '补丁结果未通过 SHA-256 验证，没有尝试写入。',
  'patch.changedBeforeBackup': '备份之前固件已改变，请重新识别。',
  'patch.changedDuringConfirm': '确认期间固件已改变，请重新识别。',
  'patch.verifyFailed': '0x{addr} 处的固件验证失败。重试之前请先检查该块。',

  /* ---- settings ---- */
  'settings.empty': '设置块为空，变体保持不变。',
  'settings.layout': '无法识别设置布局，变体保持不变。',
  'settings.select': '请选择设置变体。',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': '正在读取第 {number}/{total} 个块 · 0x{addr}',
  'progress.writingBlock': '正在写入第 {number}/{total} 个块 · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': '正在解码{target}…',
  'progress.decodingSettings': '正在解码设置…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': '已取消，没有写入任何块。',
  'result.skippedApp': '已跳过 0x{active} 处正在运行的应用。',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': '其余块都已一致。{skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': '已写入并验证：{count}/{total} 个块。{skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}：{error}',
  'read.settingsFailed': '设置：{error}',
  'read.plainAdded': '已添加适用于固件 {version} 的普通 LPC4330 镜像（ZIP 中的 plain-lpc4330/）。',
  'read.plainUnknown': '没有普通 LPC4330 镜像：固件未知。',
  'read.plainFailed': '未生成普通 LPC4330 镜像，详见 ZIP 中的 notes.txt。',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': '该变体尚不可用。未写入任何内容。',
  'patchOption.rate': '帧率',
  'patchOption.tempEvery': '温度帧间隔',
  'patchOption.tempFrom': '温度帧来源',
  'patchChoice.fps': '{value} fps',
  'patchChoice.seconds': '约 {value} 秒',
  'patchChoice.oneCapture': '1 次采集',
  'patchChoice.captures': '{value} 次采集',
  'patchChoice.stock': '原厂：{choice}',
  'patchVariant.pick': '{option}：{choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': '原厂固件',
  'patchEffect.rate': '温度帧之间每 {ms} 毫秒一幅画面（每秒 {fps} 幅）。',
  'patchEffect.rateOnly': '每 {ms} 毫秒一幅画面（每秒 {fps} 幅）。',
  'patchEffect.temperature': '每 {seconds} 秒一个温度帧，由每 {loop} 次采集中的 {captures} 次构成。它不显示：每秒约少 {lost} 幅画面。',
  'patchEffect.stockTiming': '原厂采集时序：无温度偏差。',
  'patchEffect.offset3101': '温度读数比原厂高约 0.9 °C。在一台 HT-201 上测得：每次采集前的停顿更短时，相机自身温度的读数更低。哪个读数正确尚不清楚。',
  'patchEffect.offset141224': '温度读数比原厂高约 0.4 °C。在使用 Seek Scan 校准数据的测试板上测得；未在 HT-18 上测量。',
  'patchEffect.shutterLess': '快门校准稍少一些（在 49/113/177/273 次采集之后，而非 33/97/161/257；例如在 25 fps 的最初几分钟内每 4.45 秒一次，而非 3.82 秒）。',
  'patchEffect.fetchWindow': '应用获取每帧的时间更短（约 7 毫秒，而非约 15 毫秒），因此繁忙的手机或电脑会多丢几帧（在测试台的 Mac 上，800 帧中丢 5–9 帧）。',
  'patchEffect.oneCapture': '每个温度帧多一幅画面；温度噪声略大（原厂固件对大多数像素本来就只用一次采集）。',
  'patchNote.sdk1412': '在真正的 HT-18 上，SDK 的每个温度都取自温度帧（其闪存 0x14020440 处的出厂设置为 5）。',
  'patchStatus.unavailable': '尚不可用',
  'patchStatus.both': '已在模拟器和相机上测试（{camera}）',
  'patchStatus.emulator': '已在模拟器中测试，尚未在相机上测试',
  'patchStatus.camera': '已在相机上测试（{camera}）',
  'patchStatus.untested': '尚未测试',
} as const satisfies Translation<'core', 'zh-Hans'>;
