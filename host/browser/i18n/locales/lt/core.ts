/**
 * Namespace `core`, Lietuvių (lt), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Įveskite šešioliktainį flash atminties poslinkį arba adresą.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Naudokite 64 KB išlygiuotą poslinkį nuo 0x000000 iki 0x3f0000 arba atitinkamą flash atminties adresą.',
  'flash.crcReply': 'Netikėtas flash atminties CRC atsakas.',
  'flash.mapUnexpected': 'Netikėtas flash atminties žemėlapis.',
  'flash.mapInvalid': 'Netinkamas flash atminties žemėlapis.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Tikėtasi paleidyklės versijos atsako.',
  'bootloader.startUnconfirmed': 'Netikėtas atsakas. Programėlės paleidimas nepatvirtintas.',
  'app.versionReply': 'Tikėtasi programėlės versijos atsako.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target}: reikalingas 64 KB blokas su {size} B užkoduotų duomenų ir 0xff užpildu.',
  'image.headerBlank': 'Užkoduoto atvaizdo antraštė tuščia.',
  'image.metadataMissing': 'Trūksta atvaizdo metaduomenų.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Šiam atvaizdui tikėtasi pabaigos žymės {magic}. Patikrinkite paskirtį ir failą.',
  'image.encodedExpected': 'Tikėtasi užkoduoto atvaizdo arba pilno 64 KB bloko.',
  'image.destination': 'Pasirinkite įrašymo paskirtį.',
  'image.backupRequired': 'Atvaizdo įrašymui reikalinga atsarginė kopija.',
  'image.fileSize': 'Pasirinkite 1–65 536 baitų failą.',
  'image.format': 'Pasirinkite įvesties formatą.',
  'image.type': 'Pasirinkite atvaizdo tipą.',
  'image.encodeSize': 'Pasirinkite 1–65 024 baitų atvaizdą.',
  'image.variantSize': 'Variantui {variant} reikia lygiai {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'USB įrenginys atjungtas.',
  'usb.timeout': 'USB perdavimo laikas baigėsi.',
  'usb.headerTooLong': 'USB antraštė per ilga.',
  'usb.lineEnding': 'Tikėtasi CRLF eilutės pabaigos.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Tikėtasi gamintojo sąsajos 0 su bulk galiniais taškais 01 ir 81.',
  'usb.sessionStart': 'Nepavyko pradėti USB seanso.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'USB seanso sinchronizavimas nepavyko.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'USB nuskaitymas nepavyko: {status}.',
  'usb.uploadCancelled': 'USB įkėlimas atšauktas.',
  'usb.writeFailed': 'USB įrašymas nepavyko: {written} iš {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: baigėsi laikas po {received} iš {size} B.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Naudokite vieną iki 127 UTF-8 baitų eilutę.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Trūksta perdavimo CRC32. Atnaujinkite įrenginio programėlę iki 0.5 ar naujesnės versijos.',
  'download.header': 'Netikėtas atsisiuntimo dydis arba CRC32 antraštė.',
  'download.crcAt': 'CRC nesutampa adresu 0x{addr}.',
  'download.crcFor': 'CRC nesutampa komandai {command}.',
  'download.readCommand': 'Tikėtasi nuskaitymo komandos.',
  'upload.command': 'Tikėtasi užkodavimo komandos.',
  'upload.size': 'Netikėtas įkėlimo dydis.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Pasirinkite lygiai 65 536 baitų failą.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Veikiančios programėlės blokas skirtas tik skaitymui.',
  'write.incomplete': 'Nepilnas flash atminties blokas.',
  'write.disconnected': 'Įrenginys atjungtas prieš įrašymą.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Nepavyko atrakinti paleidimo bloko.',
  'write.notReady': 'Prieš įkeliant į flash atmintį tikėtasi parengties.',
  'write.notAcknowledged': 'Netikėtas įrašymo patvirtinimas.',
  'write.uploadCrc':
    '0x{addr}: įkėlimo CRC nesutampa prieš ištrinant. Norėdami bandyti dar kartą, patvirtinkite iš naujo.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Įrašymas adresu 0x{addr} nepatvirtintas. Prieš bandydami dar kartą patikrinkite CRC {crc}. {error}',
  'write.verifyFailed':
    'Flash atminties įrašymo patikra adresu 0x{addr} nepavyko: tikėtasi {crc}, gauta {actual}. Patikrinkite bloką ir prieš bandydami dar kartą patvirtinkite.',
  'write.bootLayout': 'Netikėta paleidimo grandinės struktūra. Įrašymas atšauktas.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize':
    'Pasirinkite neapdorotą flash atminties atvaizdą, kurio dydis lygiai 4 MB (4 194 304 baitai).',
  'restore.incomplete': 'Nepilnas flash atminties atvaizdas.',
  'restore.bootLayout': 'Netikėta paleidimo grandinės struktūra.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Sustota adresu 0x{addr}; patikrinta blokų: {index} iš {total}. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout':
    'Netikėta paleidimo grandinės struktūra. Atsarginės kopijos kūrimas atšauktas.',
  'backup.headerBlank':
    'Pagrindinės paleidyklės antraštė tuščia. Atsarginės kopijos kūrimas atšauktas.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Netinkami pataisos baitai.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch': 'Mikroprogramos pakeitimas adresu {offset} nesutampa. Įrašymas nebandytas.',
  'patch.decodedMismatch':
    'Dekoduota mikroprograma neatitinka atvaizdo adresu 0x{addr}. Pataisymas išjungtas.',
  'patch.changed': 'Mikroprograma pasikeitė arba neatitinka. Atpažinkite ją iš naujo.',
  'patch.shaFailed': 'Pataisos rezultatas neišlaikė SHA-256 patikros. Įrašymas nebandytas.',
  'patch.changedBeforeBackup':
    'Mikroprograma pasikeitė prieš kuriant atsarginę kopiją. Atpažinkite ją iš naujo.',
  'patch.changedDuringConfirm':
    'Mikroprograma pasikeitė patvirtinimo metu. Atpažinkite ją iš naujo.',
  'patch.verifyFailed':
    'Mikroprogramos patikra adresu 0x{addr} nepavyko. Prieš bandydami dar kartą patikrinkite bloką.',

  /* ---- settings ---- */
  'settings.empty': 'Nustatymų blokas tuščias. Variantas nepakeistas.',
  'settings.layout': 'Neatpažinta nustatymų struktūra. Variantas nepakeistas.',
  'settings.select': 'Pasirinkite nustatymų variantą.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Skaitomas blokas {number} iš {total} · 0x{addr}',
  'progress.writingBlock': 'Įrašomas blokas {number} iš {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Dekoduojama: {target:nom}…',
  'progress.decodingSettings': 'Dekoduojami nustatymai…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Atšaukta. Nė vienas blokas neįrašytas.',
  'result.skippedApp': 'Veikianti programėlė adresu 0x{active} praleista.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Visi kiti blokai jau sutampa. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Įrašyta ir patikrinta: {count} iš {total} blokų. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Nustatymai: {error}',
  'read.plainAdded': 'Pridėti atvaizdai paprastam LPC4330 su mikroprograma {version} (ZIP faile: plain-lpc4330/).',
  'read.plainUnknown': 'Atvaizdų paprastam LPC4330 nėra: nežinoma mikroprograma.',
  'read.plainFailed': 'Atvaizdai paprastam LPC4330 nesukurti. Žr. notes.txt ZIP faile.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Šis variantas dar nepasiekiamas. Nieko neįrašyta.',
  'patchOption.rate': 'Kadrų dažnis',
  'patchOption.tempEvery': 'Temperatūros kadras kas',
  'patchOption.tempFrom': 'Temperatūros kadras iš',
  'patchChoice.fps': '{value} kadr./s',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 fiksavimo',
  'patchChoice.captures': '{value} fiksavimų',
  'patchChoice.stock': 'originalas: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Originali mikroprograma',
  'patchEffect.rate': 'Vaizdas kas {ms} ms ({fps} per sekundę) tarp temperatūros kadrų.',
  'patchEffect.rateOnly': 'Vaizdas kas {ms} ms ({fps} per sekundę).',
  'patchEffect.temperature': 'Temperatūros kadras kas {seconds} s, iš {captures} kiekvienų {loop} fiksavimų. Jis nerodomas: maždaug {lost} vaizdo per sekundę mažiau.',
  'patchEffect.stockTiming': 'Originalus fiksavimo laikas: temperatūra nepasislenka.',
  'patchEffect.offset3101': 'Temperatūra rodoma maždaug 0,9 °C aukštesnė nei su originalu. Išmatuota vienoje HT-201: su trumpesne pauze prieš kiekvieną fiksavimą kameros pačios temperatūros rodmuo būna mažesnis. Kuris rodmuo teisingas, nežinoma.',
  'patchEffect.offset141224': 'Temperatūra rodoma maždaug 0,4 °C aukštesnė nei su originalu. Išmatuota bandomojoje plokštėje su Seek Scan kalibravimu; HT-18 nematuota.',
  'patchEffect.shutterLess': 'Kalibravimai užraktu vyksta šiek tiek rečiau (po 49/113/177/273 fiksavimų vietoj 33/97/161/257; pvz., kas 4,45 s vietoj 3,82 s esant 25 kadr./s pirmosiomis minutėmis).',
  'patchEffect.fetchWindow': 'Programa turi mažiau laiko paimti kiekvieną kadrą (apie 7 ms vietoj apie 15 ms), todėl apkrautas telefonas ar kompiuteris praranda šiek tiek daugiau kadrų (bandymų „Mac“ – 5–9 iš 800).',
  'patchEffect.oneCapture': 'Vienu vaizdu daugiau kiekvienam temperatūros kadrui; temperatūra šiek tiek triukšmingesnė (originalas daugumai pikselių jau naudoja vieną fiksavimą).',
  'patchNote.sdk1412': 'Tikroje HT-18 SDK kiekvieną temperatūrą ima iš temperatūros kadrų (jos gamyklinis nustatymas „flash“ atmintyje adresu 0x14020440 yra 5).',
  'patchStatus.unavailable': 'Dar nepasiekiama',
  'patchStatus.both': 'Išbandyta emuliatoriuje ir kameroje ({camera})',
  'patchStatus.emulator': 'Išbandyta emuliatoriuje, kameroje dar ne',
  'patchStatus.camera': 'Išbandyta kameroje ({camera})',
  'patchStatus.untested': 'Dar neišbandyta',
} as const satisfies Translation<'core', 'lt'>;
