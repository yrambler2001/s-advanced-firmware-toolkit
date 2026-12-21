/**
 * Namespace `core`, Latviešu (lv), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Ievadiet zibatmiņas nobīdi vai adresi heksadecimālā formātā.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Izmantojiet uz 64 KB izlīdzinātu nobīdi no 0x000000 līdz 0x3f0000 vai tai atbilstošu zibatmiņas adresi.',
  'flash.crcReply': 'Neparedzēta zibatmiņas CRC atbilde.',
  'flash.mapUnexpected': 'Neparedzēts zibatmiņas sadalījums.',
  'flash.mapInvalid': 'Nederīgs zibatmiņas sadalījums.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Tika gaidīta sāknētāja versijas atbilde.',
  'bootloader.startUnconfirmed': 'Neparedzēta atbilde. Lietotnes palaišana netika apstiprināta.',
  'app.versionReply': 'Tika gaidīta lietotnes versijas atbilde.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target}: nepieciešams 64 KB bloks, kurā ir {size} B kodētu datu un 0xff aizpildījums.',
  'image.headerBlank': 'Kodētā attēla galvene ir tukša.',
  'image.metadataMissing': 'Trūkst attēla metadatu.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Šim attēlam tika gaidīta beigu atzīme {magic}. Pārbaudiet mērķi un failu.',
  'image.encodedExpected': 'Tika gaidīts kodēts attēls vai pilns 64 KB bloks.',
  'image.destination': 'Izvēlieties ierakstīšanas mērķi.',
  'image.backupRequired': 'Attēla ierakstīšanai nepieciešama rezerves kopija.',
  'image.fileSize': 'Izvēlieties failu no 1 līdz 65 536 baitiem.',
  'image.format': 'Izvēlieties ievades formātu.',
  'image.type': 'Izvēlieties attēla veidu.',
  'image.encodeSize': 'Izvēlieties attēlu no 1 līdz 65 024 baitiem.',
  'image.variantSize': 'Variantam {variant} nepieciešami tieši {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'USB ierīce tika atvienota.',
  'usb.timeout': 'USB pārsūtīšanai beidzies laiks.',
  'usb.headerTooLong': 'USB galvene ir pārāk gara.',
  'usb.lineEnding': 'Tika gaidīts CRLF rindas beigu simbols.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Tika gaidīts ražotāja interfeiss 0 ar bulk galapunktiem 01 un 81.',
  'usb.sessionStart': 'Neizdevās sākt USB sesiju.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'USB sesijas sinhronizācija neizdevās.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'USB nolasīšana neizdevās: {status}.',
  'usb.uploadCancelled': 'USB augšupielāde atcelta.',
  'usb.writeFailed': 'USB ierakstīšana neizdevās: {written} no {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: beidzies laiks pēc {received} no {size} B.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Izmantojiet vienu rindu ar ne vairāk kā 127 UTF-8 baitiem.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Trūkst pārsūtīšanas CRC32. Atjauniniet ierīces lietotni uz versiju 0.5 vai jaunāku.',
  'download.header': 'Neparedzēts lejupielādes izmērs vai CRC32 galvene.',
  'download.crcAt': 'CRC nesakrīt adresē 0x{addr}.',
  'download.crcFor': 'CRC nesakrīt komandai {command}.',
  'download.readCommand': 'Tika gaidīta nolasīšanas komanda.',
  'upload.command': 'Tika gaidīta kodēšanas komanda.',
  'upload.size': 'Neparedzēts augšupielādes izmērs.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Izvēlieties failu ar tieši 65 536 baitiem.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Darbojošās lietotnes bloks ir tikai lasāms.',
  'write.incomplete': 'Nepilns zibatmiņas bloks.',
  'write.disconnected': 'Ierīce tika atvienota pirms ierakstīšanas.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Sāknēšanas bloka atbloķēšana neizdevās.',
  'write.notReady': 'Pirms augšupielādes zibatmiņā tika gaidīta gatavība.',
  'write.notAcknowledged': 'Neparedzēts ieraksta apstiprinājums.',
  'write.uploadCrc':
    '0x{addr}: augšupielādes CRC nesakrīt pirms dzēšanas. Lai veiktu jaunu mēģinājumu, apstipriniet vēlreiz.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Ierakstīšana adresē 0x{addr} netika apstiprināta. Pirms jauna mēģinājuma pārbaudiet CRC {crc}. {error}',
  'write.verifyFailed':
    'Zibatmiņas ieraksta pārbaude adresē 0x{addr} neizdevās: gaidīts {crc}, iegūts {actual}. Pārbaudiet bloku un pirms jauna mēģinājuma apstipriniet.',
  'write.bootLayout': 'Neparedzēts sāknēšanas ķēdes izkārtojums. Ierakstīšana atcelta.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Izvēlieties neapstrādātu zibatmiņas attēlu ar tieši 4 MB (4 194 304 baiti).',
  'restore.incomplete': 'Nepilns zibatmiņas attēls.',
  'restore.bootLayout': 'Neparedzēts sāknēšanas ķēdes izkārtojums.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Apturēts adresē 0x{addr}; pārbaudīti {index} no {total} blokiem. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout':
    'Neparedzēts sāknēšanas ķēdes izkārtojums. Rezerves kopijas izveide atcelta.',
  'backup.headerBlank': 'Galvenā sāknētāja galvene ir tukša. Rezerves kopijas izveide atcelta.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Nederīgi ielāpa baiti.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'Aparātprogrammatūras izmaiņa adresē {offset} nesakrīt. Ierakstīšana netika mēģināta.',
  'patch.decodedMismatch':
    'Dekodētā aparātprogrammatūra neatbilst attēlam adresē 0x{addr}. Ielāpošana atspējota.',
  'patch.changed': 'Aparātprogrammatūra ir mainījusies vai neatbilst. Nosakiet to vēlreiz.',
  'patch.shaFailed': 'Ielāpa rezultāts neizturēja SHA-256 pārbaudi. Ierakstīšana netika mēģināta.',
  'patch.changedBeforeBackup':
    'Aparātprogrammatūra mainījās pirms rezerves kopijas izveides. Nosakiet to vēlreiz.',
  'patch.changedDuringConfirm':
    'Aparātprogrammatūra mainījās apstiprināšanas laikā. Nosakiet to vēlreiz.',
  'patch.verifyFailed':
    'Aparātprogrammatūras pārbaude adresē 0x{addr} neizdevās. Pirms jauna mēģinājuma pārbaudiet bloku.',

  /* ---- settings ---- */
  'settings.empty': 'Iestatījumu bloks ir tukšs. Variants nav mainīts.',
  'settings.layout': 'Neatpazīts iestatījumu izkārtojums. Variants nav mainīts.',
  'settings.select': 'Izvēlieties iestatījumu variantu.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Nolasa bloku {number} no {total} · 0x{addr}',
  'progress.writingBlock': 'Ieraksta bloku {number} no {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Dekodē {target:acc}…',
  'progress.decodingSettings': 'Dekodē iestatījumus…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Atcelts. Neviens bloks netika ierakstīts.',
  'result.skippedApp': 'Darbojošā lietotne adresē 0x{active} tika izlaista.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Visi pārējie bloki jau sakrīt. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Ierakstīti un pārbaudīti: {count} no {total} blokiem. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Iestatījumi: {error}',
  'read.plainAdded': 'Pievienoti attēli parastam LPC4330 ar aparātprogrammatūru {version} (ZIP failā: plain-lpc4330/).',
  'read.plainUnknown': 'Nav attēlu parastam LPC4330: nezināma aparātprogrammatūra.',
  'read.plainFailed': 'Attēli parastam LPC4330 netika izveidoti. Skatiet notes.txt ZIP failā.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Šis variants vēl nav pieejams. Nekas netika ierakstīts.',
  'patchOption.rate': 'Kadru ātrums',
  'patchOption.tempEvery': 'Temperatūras kadrs ik pēc',
  'patchOption.tempFrom': 'Temperatūras kadrs no',
  'patchChoice.fps': '{value} kadri/s',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 uzņēmuma',
  'patchChoice.captures': '{value} uzņēmumiem',
  'patchChoice.stock': 'oriģināls: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Oriģinālā programmaparatūra',
  'patchEffect.rate': 'Attēls ik pēc {ms} ms ({fps} sekundē) starp temperatūras kadriem.',
  'patchEffect.rateOnly': 'Attēls ik pēc {ms} ms ({fps} sekundē).',
  'patchEffect.temperature': 'Temperatūras kadrs ik pēc {seconds} s, no {captures} uzņēmumiem katros {loop}. Tas netiek rādīts: aptuveni par {lost} attēliem sekundē mazāk.',
  'patchEffect.stockTiming': 'Oriģinālais uzņemšanas ritms: temperatūras nobīdes nav.',
  'patchEffect.offset3101': 'Temperatūra tiek nolasīta aptuveni par 0,9 °C augstāka nekā ar oriģinālu. Mērīts vienai HT-201: ar īsāku pauzi pirms katra uzņēmuma kameras pašas temperatūras rādījums ir zemāks. Kurš rādījums ir pareizs, nav zināms.',
  'patchEffect.offset141224': 'Temperatūra tiek nolasīta aptuveni par 0,4 °C augstāka nekā ar oriģinālu. Mērīts testa platē ar Seek Scan kalibrāciju; HT-18 nav mērīts.',
  'patchEffect.shutterLess': 'Kalibrēšana ar slēdzi notiek nedaudz retāk (pēc 49/113/177/273 uzņēmumiem 33/97/161/257 vietā; piem., ik pēc 4,45 s 3,82 s vietā pie 25 kadriem/s pirmajās minūtēs).',
  'patchEffect.fetchWindow': 'Lietotnei ir mazāk laika katra kadra saņemšanai (aptuveni 7 ms aptuveni 15 ms vietā), tāpēc noslogots tālrunis vai dators zaudē nedaudz vairāk kadru (testa Mac datorā 5–9 no 800).',
  'patchEffect.oneCapture': 'Par vienu attēlu vairāk katram temperatūras kadram; temperatūra nedaudz trokšņaināka (oriģināls lielākajai daļai pikseļu jau izmanto vienu uzņēmumu).',
  'patchNote.sdk1412': 'Īstai HT-18 SDK katru temperatūru ņem no temperatūras kadriem (tās rūpnīcas iestatījums zibatmiņā adresē 0x14020440 ir 5).',
  'patchStatus.unavailable': 'Vēl nav pieejams',
  'patchStatus.both': 'Pārbaudīts emulatorā un kamerā ({camera})',
  'patchStatus.emulator': 'Pārbaudīts emulatorā, vēl ne kamerā',
  'patchStatus.camera': 'Pārbaudīts kamerā ({camera})',
  'patchStatus.untested': 'Vēl nav pārbaudīts',
} as const satisfies Translation<'core', 'lv'>;
