/**
 * Namespace `core`, Magyar (hu), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Adjon meg hexadecimális flash-eltolást vagy -címet.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Használjon 64 KB-ra igazított eltolást 0x000000 és 0x3f0000 között, vagy az ennek megfelelő flash-címet.',
  'flash.crcReply': 'Váratlan flash-CRC-válasz.',
  'flash.mapUnexpected': 'Váratlan flash-térkép.',
  'flash.mapInvalid': 'Érvénytelen flash-térkép.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Bootloader-verzióválasz volt várható.',
  'bootloader.startUnconfirmed': 'Váratlan válasz. Az alkalmazás indítása nem lett megerősítve.',
  'app.versionReply': 'Alkalmazásverzió-válasz volt várható.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target}: 64 KB-os blokk szükséges {size} B kódolt adattal és 0xff kitöltéssel.',
  'image.headerBlank': 'A kódolt lemezkép fejléce üres.',
  'image.metadataMissing': 'Hiányoznak a lemezkép metaadatai.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Ehhez a lemezképhez {magic} záró jelölő volt várható. Ellenőrizze a célt és a fájlt.',
  'image.encodedExpected': 'Kódolt lemezkép vagy teljes 64 KB-os blokk volt várható.',
  'image.destination': 'Válassza ki az írás célját.',
  'image.backupRequired': 'A lemezkép írásához mentés szükséges.',
  'image.fileSize': 'Válasszon 1–65 536 bájt méretű fájlt.',
  'image.format': 'Válasszon bemeneti formátumot.',
  'image.type': 'Válasszon lemezképtípust.',
  'image.encodeSize': 'Válasszon 1–65 024 bájt méretű lemezképet.',
  'image.variantSize': '{variant}. változat: pontosan {size} B szükséges.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'Az USB-eszköz leválasztva.',
  'usb.timeout': 'Az USB-átvitel időtúllépés miatt megszakadt.',
  'usb.headerTooLong': 'Az USB-fejléc túl hosszú.',
  'usb.lineEnding': 'CRLF sorvégződés volt várható.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': '0-s gyártóspecifikus interfész volt várható 01-es és 81-es bulk végpontokkal.',
  'usb.sessionStart': 'Nem sikerült elindítani az USB-munkamenetet.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Az USB-munkamenet szinkronizálása nem sikerült.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Az USB-olvasás nem sikerült: {status}.',
  'usb.uploadCancelled': 'Az USB-feltöltés megszakítva.',
  'usb.writeFailed': 'Az USB-írás nem sikerült: {written} / {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: időtúllépés {received} / {size} B után.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Legfeljebb 127 UTF-8-bájtos, egysoros parancsot használjon.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Hiányzik az átvitel CRC32-értéke. Frissítse az eszköz alkalmazását 0.5-ös vagy újabb verzióra.',
  'download.header': 'Váratlan letöltési méret vagy CRC32-fejléc.',
  'download.crcAt': 'CRC-eltérés a 0x{addr} címen.',
  'download.crcFor': 'CRC-eltérés: {command}.',
  'download.readCommand': 'Olvasási parancs volt várható.',
  'upload.command': 'Kódolási parancs volt várható.',
  'upload.size': 'Váratlan feltöltési méret.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Pontosan 65 536 bájt méretű fájlt válasszon.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'A futó alkalmazás blokkja csak olvasható.',
  'write.incomplete': 'Hiányos flash-blokk.',
  'write.disconnected': 'Az eszköz leválasztva az írás előtt.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Az indítóblokk feloldása nem sikerült.',
  'write.notReady': 'A flash-feltöltés előtt „kész” jelzés volt várható.',
  'write.notAcknowledged': 'Váratlan írásnyugta.',
  'write.uploadCrc':
    '0x{addr}: a feltöltés CRC-je nem egyezik a törlés előtt. Az újrapróbáláshoz erősítse meg újra.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Az írás a 0x{addr} címre nincs megerősítve. Újrapróbálás előtt ellenőrizze a CRC-t: {crc}. {error}',
  'write.verifyFailed':
    'A flash-írás ellenőrzése a 0x{addr} címen nem sikerült: várt érték {crc}, kapott érték {actual}. Ellenőrizze a blokkot, és újrapróbálás előtt erősítse meg.',
  'write.bootLayout': 'Az indítási lánc elrendezése váratlan. Az írás megszakítva.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Válasszon pontosan 4 MB-os (4 194 304 bájt) nyers flash-lemezképet.',
  'restore.incomplete': 'Hiányos flash-lemezkép.',
  'restore.bootLayout': 'Az indítási lánc elrendezése váratlan.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Leállt a 0x{addr} címen; ellenőrzött blokkok: {index} / {total}. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Az indítási lánc elrendezése váratlan. A mentés megszakítva.',
  'backup.headerBlank': 'A fő bootloader fejléce üres. A mentés megszakítva.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Érvénytelen patchbájtok.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'A firmware-módosítás nem egyezik itt: {offset}. Írási kísérlet nem történt.',
  'patch.decodedMismatch':
    'A dekódolt firmware nem egyezik a lemezképpel a 0x{addr} címen. A patchelés letiltva.',
  'patch.changed': 'A firmware megváltozott, vagy nem egyezik. Azonosítsa újra.',
  'patch.shaFailed':
    'A patch eredménye nem felelt meg az SHA-256-ellenőrzésnek. Írási kísérlet nem történt.',
  'patch.changedBeforeBackup': 'A firmware megváltozott a mentés előtt. Azonosítsa újra.',
  'patch.changedDuringConfirm': 'A firmware megváltozott a megerősítés közben. Azonosítsa újra.',
  'patch.verifyFailed':
    'A firmware ellenőrzése a 0x{addr} címen nem sikerült. Újrapróbálás előtt ellenőrizze a blokkot.',

  /* ---- settings ---- */
  'settings.empty': 'A beállításblokk üres. A változat nem változott.',
  'settings.layout': 'Ismeretlen beállításelrendezés. A változat nem változott.',
  'settings.select': 'Válasszon beállításváltozatot.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Blokk olvasása: {number} / {total} · 0x{addr}',
  'progress.writingBlock': 'Blokk írása: {number} / {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Dekódolás: {target:nom}…',
  'progress.decodingSettings': 'Beállítások dekódolása…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Megszakítva. Egyetlen blokk sem íródott.',
  'result.skippedApp': 'A futó alkalmazás kihagyva a 0x{active} címen.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Az összes többi blokk már egyezik. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Megírva és ellenőrizve: {count} / {total} blokk. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Beállítások: {error}',
  'read.plainAdded': 'Sima LPC4330-hoz való lemezképek hozzáadva a(z) {version} firmware-hez (a ZIP-ben: plain-lpc4330/).',
  'read.plainUnknown': 'Nincsenek sima LPC4330-hoz való lemezképek: ismeretlen firmware.',
  'read.plainFailed': 'A sima LPC4330-hoz való lemezképek nem készültek el. Lásd a ZIP-ben a notes.txt fájlt.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Ez a változat még nem érhető el. Semmi sem lett írva.',
  'patchOption.rate': 'Képkockasebesség',
  'patchOption.tempEvery': 'Hőmérsékleti képkocka gyakorisága',
  'patchOption.tempFrom': 'Hőmérsékleti képkocka forrása',
  'patchChoice.fps': '{value} fps',
  'patchChoice.seconds': '~{value} mp',
  'patchChoice.oneCapture': '1 felvétel',
  'patchChoice.captures': '{value} felvétel',
  'patchChoice.stock': 'eredeti: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Eredeti firmware',
  'patchEffect.rate': 'Egy kép {ms} ms-onként (másodpercenként {fps}) a hőmérsékleti képkockák között.',
  'patchEffect.rateOnly': 'Egy kép {ms} ms-onként (másodpercenként {fps}).',
  'patchEffect.temperature': 'Egy hőmérsékleti képkocka {seconds} mp-enként, minden {loop} felvételből {captures} felvételből. Nem jelenik meg: másodpercenként kb. {lost} képpel kevesebb.',
  'patchEffect.stockTiming': 'Eredeti felvételi ütemezés: nincs hőmérséklet-eltolódás.',
  'patchEffect.offset3101': 'A hőmérséklet kb. 0,9 °C-kal magasabb, mint az eredetivel. Egy HT-201-en mérve: minden felvétel előtti rövidebb szünettel a kamera saját hőmérsékletének mért értéke alacsonyabb. Hogy melyik mérés a helyes, nem ismert.',
  'patchEffect.offset141224': 'A hőmérséklet kb. 0,4 °C-kal magasabb, mint az eredetivel. Egy Seek Scan kalibrációjával futó tesztpanelen mérve; HT-18-on nem mérték.',
  'patchEffect.shutterLess': 'A zárral végzett kalibrálások kicsit ritkábban jönnek (49/113/177/273 felvétel után 33/97/161/257 helyett; pl. 25 fps-nél az első percekben 4,45 mp-enként 3,82 mp helyett).',
  'patchEffect.fetchWindow': 'Az alkalmazásnak kevesebb ideje van minden képkocka lekérésére (kb. 7 ms kb. 15 ms helyett), ezért egy leterhelt telefon vagy számítógép valamivel több képkockát veszít (a teszt Macen 800-ból 5–9-et).',
  'patchEffect.oneCapture': 'Hőmérsékleti képkockánként egy képpel több; kissé zajosabb hőmérséklet (az eredeti a legtöbb képpontnál már egyetlen felvételt használ).',
  'patchNote.sdk1412': 'Valódi HT-18-on az SDK minden hőmérsékletet a hőmérsékleti képkockákból vesz (gyári beállítása a flash 0x14020440 címén 5).',
  'patchStatus.unavailable': 'Még nem érhető el',
  'patchStatus.both': 'Emulátorban és kamerán tesztelve ({camera})',
  'patchStatus.emulator': 'Emulátorban tesztelve, kamerán még nem',
  'patchStatus.camera': 'Kamerán tesztelve ({camera})',
  'patchStatus.untested': 'Még nincs tesztelve',
} as const satisfies Translation<'core', 'hu'>;
