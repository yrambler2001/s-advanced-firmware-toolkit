/**
 * Namespace `core`, Deutsch (de), translated from the English source: sentences that host/shared makes and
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
 *   device replied (the page shows the device's `error: …` replies as they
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
  'flash.address.invalid':
    'Geben Sie einen hexadezimalen Flash-Offset oder eine Flash-Adresse ein.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Verwenden Sie einen auf 64 KB ausgerichteten Offset von 0x000000 bis 0x3f0000 oder die zugehörige Flash-Adresse.',
  'flash.crcReply': 'Unerwartete Flash-CRC-Antwort.',
  'flash.mapUnexpected': 'Unerwartete Flash-Map.',
  'flash.mapInvalid': 'Ungültige Flash-Map.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Eine Bootloader-Versionsantwort wurde erwartet.',
  'bootloader.startUnconfirmed': 'Unerwartete Antwort. Der Start der App wurde nicht bestätigt.',
  'app.versionReply': 'Eine App-Versionsantwort wurde erwartet.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    'Für {target:acc} ist ein 64-KB-Block mit {size} kodierten Bytes und 0xff-Auffüllung nötig.',
  'image.headerBlank': 'Der Header des kodierten Images ist leer.',
  'image.metadataMissing': 'Image-Metadaten fehlen.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Für dieses Image wird ein {magic}-Trailer erwartet. Prüfen Sie Ziel und Datei.',
  'image.encodedExpected': 'Ein kodiertes Image oder ein vollständiger 64-KB-Block wurde erwartet.',
  'image.destination': 'Wählen Sie ein Schreibziel.',
  'image.backupRequired': 'Zum Schreiben eines Images ist eine Sicherung nötig.',
  'image.fileSize': 'Wählen Sie eine Datei mit 1 bis 65.536 Bytes.',
  'image.format': 'Wählen Sie ein Eingabeformat.',
  'image.type': 'Wählen Sie einen Image-Typ.',
  'image.encodeSize': 'Wählen Sie ein Image mit 1 bis 65.024 Bytes.',
  'image.variantSize': 'Variante {variant} erfordert genau {size} Bytes.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'USB-Gerät getrennt.',
  'usb.timeout': 'Zeitüberschreitung bei der USB-Übertragung.',
  'usb.headerTooLong': 'USB-Header zu lang.',
  'usb.lineEnding': 'Ein CRLF-Zeilenende wurde erwartet.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Erwartet wurde die Vendor-Schnittstelle 0 mit den Bulk-Endpunkten 01 und 81.',
  'usb.sessionStart': 'USB-Sitzung konnte nicht gestartet werden.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Synchronisierung der USB-Sitzung fehlgeschlagen.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'USB-Lesen fehlgeschlagen: {status}.',
  'usb.uploadCancelled': 'USB-Upload abgebrochen.',
  'usb.writeFailed': 'USB-Schreiben fehlgeschlagen: {written} von {length} Bytes ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': 'Zeitüberschreitung bei {command} nach {received} von {size} Bytes.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Verwenden Sie eine einzelne Zeile mit höchstens 127 UTF-8-Bytes.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Übertragungs-CRC32 fehlt. Aktualisieren Sie die App auf dem Gerät auf Version 0.5 oder neuer.',
  'download.header': 'Unerwartete Download-Größe oder unerwarteter CRC32-Header.',
  'download.crcAt': 'CRC-Abweichung bei 0x{addr}.',
  'download.crcFor': 'CRC-Abweichung bei {command}.',
  'download.readCommand': 'Ein Lesebefehl wurde erwartet.',
  'upload.command': 'Ein Kodierbefehl wurde erwartet.',
  'upload.size': 'Unerwartete Upload-Größe.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Wählen Sie eine Datei mit genau 65.536 Bytes.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Der Block der laufenden App ist schreibgeschützt.',
  'write.incomplete': 'Unvollständiger Flash-Block.',
  'write.disconnected': 'Das Gerät wurde vor dem Schreiben getrennt.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Das Entsperren des Boot-Blocks ist fehlgeschlagen.',
  'write.notReady': 'Vor dem Flash-Upload wurde „ready“ erwartet.',
  'write.notAcknowledged': 'Unerwartete Schreibbestätigung.',
  'write.uploadCrc':
    '0x{addr}: Upload-CRC stimmt vor dem Löschen nicht überein. Bestätigen Sie erneut, um es noch einmal zu versuchen.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Das Schreiben nach 0x{addr} wurde nicht bestätigt. Prüfen Sie CRC {crc}, bevor Sie es erneut versuchen. {error}',
  'write.verifyFailed':
    'Verifizierung des Flash-Schreibens bei 0x{addr} fehlgeschlagen: erwartet {crc}, erhalten {actual}. Prüfen Sie den Block und bestätigen Sie, bevor Sie es erneut versuchen.',
  'write.bootLayout': 'Unerwartetes Layout der Boot-Kette. Schreiben abgebrochen.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Wählen Sie ein rohes Flash-Image mit genau 4 MB (4.194.304 Bytes).',
  'restore.incomplete': 'Unvollständiges Flash-Image.',
  'restore.bootLayout': 'Unerwartetes Layout der Boot-Kette.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped':
    'Bei 0x{addr} angehalten, nachdem {index} von {total} Blöcken verifiziert wurden. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Unerwartetes Layout der Boot-Kette. Sicherung abgebrochen.',
  'backup.headerBlank': 'Der Header des Haupt-Bootloaders ist leer. Sicherung abgebrochen.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Ungültige Patch-Bytes.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'Abweichung der Firmware-Änderung bei {offset}. Es wurde kein Schreiben versucht.',
  'patch.decodedMismatch':
    'Die dekodierte Firmware stimmt nicht mit dem Image bei 0x{addr} überein. Patchen deaktiviert.',
  'patch.changed':
    'Die Firmware hat sich geändert oder stimmt nicht überein. Erkennen Sie sie erneut.',
  'patch.shaFailed':
    'Das Patch-Ergebnis hat die SHA-256-Prüfung nicht bestanden. Es wurde kein Schreiben versucht.',
  'patch.changedBeforeBackup':
    'Die Firmware hat sich vor der Sicherung geändert. Erkennen Sie sie erneut.',
  'patch.changedDuringConfirm':
    'Die Firmware hat sich während der Bestätigung geändert. Erkennen Sie sie erneut.',
  'patch.verifyFailed':
    'Firmware-Verifizierung bei 0x{addr} fehlgeschlagen. Prüfen Sie den Block, bevor Sie es erneut versuchen.',

  /* ---- settings ---- */
  'settings.empty': 'Der Einstellungsblock ist leer. Variante unverändert.',
  'settings.layout': 'Unbekanntes Einstellungslayout. Variante unverändert.',
  'settings.select': 'Wählen Sie eine Einstellungsvariante.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Block {number} von {total} wird gelesen · 0x{addr}',
  'progress.writingBlock': 'Block {number} von {total} wird geschrieben · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': '{target:nom} wird dekodiert …',
  'progress.decodingSettings': 'Einstellungen werden dekodiert …',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Abgebrochen. Keine Blöcke geschrieben.',
  'result.skippedApp': 'Laufende App bei 0x{active} übersprungen.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Alle übrigen Blöcke stimmen bereits überein. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Geschrieben und verifiziert: {count} von {total} Blöcken. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Einstellungen: {error}',
  'read.plainAdded': 'Images für einen einfachen LPC4330 mit Firmware {version} hinzugefügt (plain-lpc4330/ in der ZIP).',
  'read.plainUnknown': 'Keine Images für einen einfachen LPC4330: unbekannte Firmware.',
  'read.plainFailed': 'Images für einen einfachen LPC4330 nicht erstellt. Siehe notes.txt in der ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Diese Variante ist noch nicht verfügbar. Es wurde nichts geschrieben.',
  'patchOption.rate': 'Bildrate',
  'patchOption.tempEvery': 'Temperaturbild alle',
  'patchOption.tempFrom': 'Temperaturbild aus',
  'patchChoice.fps': '{value} fps',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 Aufnahme',
  'patchChoice.captures': '{value} Aufnahmen',
  'patchChoice.stock': 'Original: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Original-Firmware',
  'patchEffect.rate': 'Ein Bild alle {ms} ms ({fps} pro Sekunde) zwischen den Temperaturbildern.',
  'patchEffect.rateOnly': 'Ein Bild alle {ms} ms ({fps} pro Sekunde).',
  'patchEffect.temperature': 'Ein Temperaturbild alle {seconds} s, aus {captures} von je {loop} Aufnahmen. Es wird nicht angezeigt: etwa {lost} Bilder pro Sekunde weniger.',
  'patchEffect.stockTiming': 'Original-Aufnahmetakt: kein Temperaturversatz.',
  'patchEffect.offset3101': 'Temperaturen werden etwa 0,9 °C höher als im Original gemessen. Gemessen an einer HT-201: Mit einer kürzeren Pause vor jeder Aufnahme fällt die Eigentemperaturmessung der Kamera niedriger aus. Welche Messung stimmt, ist nicht bekannt.',
  'patchEffect.offset141224': 'Temperaturen werden etwa 0,4 °C höher als im Original gemessen. Gemessen an einer Testplatine mit der Kalibrierung einer Seek Scan; an einer HT-18 nicht gemessen.',
  'patchEffect.shutterLess': 'Verschlusskalibrierungen kommen etwas seltener (nach 49/113/177/273 statt 33/97/161/257 Aufnahmen; z. B. alle 4,45 s statt 3,82 s bei 25 fps in den ersten Minuten).',
  'patchEffect.fetchWindow': 'Die App hat weniger Zeit, jedes Bild abzuholen (etwa 7 ms statt etwa 15 ms), daher verliert ein ausgelastetes Telefon oder ein ausgelasteter Computer etwas mehr Bilder (am Test-Mac 5–9 von 800).',
  'patchEffect.oneCapture': 'Ein Bild mehr pro Temperaturbild; etwas stärker verrauschte Temperaturen (das Original verwendet für die meisten Pixel bereits eine einzige Aufnahme).',
  'patchNote.sdk1412': 'Auf einer echten HT-18 nimmt das SDK jede Temperatur aus den Temperaturbildern (ihre Werkseinstellung im Flash bei 0x14020440 ist 5).',
  'patchStatus.unavailable': 'Noch nicht verfügbar',
  'patchStatus.both': 'Im Emulator und auf einer Kamera getestet ({camera})',
  'patchStatus.emulator': 'Im Emulator getestet, noch nicht auf einer Kamera',
  'patchStatus.camera': 'Auf einer Kamera getestet ({camera})',
  'patchStatus.untested': 'Noch nicht getestet',
} as const satisfies Translation<'core', 'de'>;
