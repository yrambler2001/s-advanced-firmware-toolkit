/**
 * Namespace `core`, Slovak (sk), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Zadajte hexadecimálny offset alebo adresu vo flash.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Použite offset zarovnaný na 64 KB od 0x000000 do 0x3f0000 alebo zodpovedajúcu adresu vo flash.',
  'flash.crcReply': 'Neočakávaná odpoveď s CRC flash.',
  'flash.mapUnexpected': 'Neočakávaná mapa flash.',
  'flash.mapInvalid': 'Neplatná mapa flash.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Očakávala sa odpoveď s verziou bootloadera.',
  'bootloader.startUnconfirmed': 'Neočakávaná odpoveď. Spustenie aplikácie nebolo potvrdené.',
  'app.versionReply': 'Očakávala sa odpoveď s verziou aplikácie.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    'Pre {target:acc} je potrebný blok 64 KB so {size} B zakódovaných údajov a výplňou 0xff.',
  'image.headerBlank': 'Hlavička zakódovaného obrazu je prázdna.',
  'image.metadataMissing': 'Chýbajú metadáta obrazu.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Pre tento obraz sa očakávala koncová značka {magic}. Skontrolujte cieľ a súbor.',
  'image.encodedExpected': 'Očakával sa zakódovaný obraz alebo celý blok 64 KB.',
  'image.destination': 'Vyberte cieľ zápisu.',
  'image.backupRequired': 'Zápis obrazu vyžaduje zálohu.',
  'image.fileSize': 'Vyberte súbor s veľkosťou 1 až 65 536 bajtov.',
  'image.format': 'Vyberte vstupný formát.',
  'image.type': 'Vyberte typ obrazu.',
  'image.encodeSize': 'Vyberte obraz s veľkosťou 1 až 65 024 bajtov.',
  'image.variantSize': 'Variant {variant} vyžaduje presne {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'Zariadenie USB bolo odpojené.',
  'usb.timeout': 'Prenos USB vypršal.',
  'usb.headerTooLong': 'Hlavička USB je príliš dlhá.',
  'usb.lineEnding': 'Očakával sa koniec riadka CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Očakávalo sa rozhranie vendor 0 s koncovými bodmi bulk 01 a 81.',
  'usb.sessionStart': 'Reláciu USB sa nepodarilo spustiť.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Synchronizácia relácie USB zlyhala.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Čítanie cez USB zlyhalo: {status}.',
  'usb.uploadCancelled': 'Odosielanie cez USB bolo zrušené.',
  'usb.writeFailed': 'Zápis cez USB zlyhal: {written} z {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: vypršal čas po {received} z {size} B.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Použite jediný riadok s najviac 127 bajtmi UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Chýba CRC32 prenosu. Aktualizujte aplikáciu zariadenia na verziu 0.5 alebo novšiu.',
  'download.header': 'Neočakávaná veľkosť sťahovania alebo hlavička CRC32.',
  'download.crcAt': 'Nezhoda CRC na 0x{addr}.',
  'download.crcFor': 'Nezhoda CRC pre {command}.',
  'download.readCommand': 'Očakával sa príkaz čítania.',
  'upload.command': 'Očakával sa príkaz kódovania.',
  'upload.size': 'Neočakávaná veľkosť odosielania.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Vyberte súbor s veľkosťou presne 65 536 bajtov.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Blok bežiacej aplikácie je len na čítanie.',
  'write.incomplete': 'Neúplný blok flash.',
  'write.disconnected': 'Zariadenie bolo pred zápisom odpojené.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Odomknutie štartovacieho bloku zlyhalo.',
  'write.notReady': 'Pred odoslaním do flash sa očakával stav „pripravený“.',
  'write.notAcknowledged': 'Neočakávané potvrdenie zápisu.',
  'write.uploadCrc':
    '0x{addr}: nezhoda CRC odosielania pred vymazaním. Pre nový pokus potvrďte znova.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Zápis na 0x{addr} nebol potvrdený. Pred ďalším pokusom overte CRC {crc}. {error}',
  'write.verifyFailed':
    'Overenie zápisu do flash na 0x{addr} zlyhalo: očakávané {crc}, zistené {actual}. Skontrolujte blok a pred ďalším pokusom potvrďte.',
  'write.bootLayout': 'Neočakávané usporiadanie štartovacieho reťazca. Zápis bol zrušený.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize':
    'Vyberte nespracovaný obraz flash s veľkosťou presne 4 MB (4 194 304 bajtov).',
  'restore.incomplete': 'Neúplný obraz flash.',
  'restore.bootLayout': 'Neočakávané usporiadanie štartovacieho reťazca.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Prerušené na 0x{addr} po {index} z {total} overených blokov. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Neočakávané usporiadanie štartovacieho reťazca. Záloha bola zrušená.',
  'backup.headerBlank': 'Hlavička hlavného bootloadera je prázdna. Záloha bola zrušená.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Neplatné bajty záplaty.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch': 'Úprava firmvéru na {offset} nezodpovedá. Nebol vykonaný pokus o zápis.',
  'patch.decodedMismatch':
    'Dekódovaný firmvér nezodpovedá obrazu na 0x{addr}. Záplatovanie je vypnuté.',
  'patch.changed': 'Firmvér sa zmenil alebo nezodpovedá. Rozpoznajte ho znova.',
  'patch.shaFailed': 'Výsledok záplaty neprešiel overením SHA-256. Nebol vykonaný pokus o zápis.',
  'patch.changedBeforeBackup': 'Firmvér sa zmenil pred zálohou. Rozpoznajte ho znova.',
  'patch.changedDuringConfirm': 'Firmvér sa zmenil počas potvrdzovania. Rozpoznajte ho znova.',
  'patch.verifyFailed':
    'Overenie firmvéru na 0x{addr} zlyhalo. Pred ďalším pokusom skontrolujte blok.',

  /* ---- settings ---- */
  'settings.empty': 'Blok nastavení je prázdny. Variant zostal bez zmeny.',
  'settings.layout': 'Nerozpoznané usporiadanie nastavení. Variant zostal bez zmeny.',
  'settings.select': 'Vyberte variant nastavení.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Čítanie bloku {number} z {total} · 0x{addr}',
  'progress.writingBlock': 'Zápis bloku {number} z {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Dekódovanie {target:gen}…',
  'progress.decodingSettings': 'Dekódovanie nastavení…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Zrušené. Žiadny blok nebol zapísaný.',
  'result.skippedApp': 'Bežiaca aplikácia na 0x{active} bola preskočená.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Všetky ostatné bloky už zodpovedajú. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Zapísané a overené: {count} z {total} blokov. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Nastavenia: {error}',
  'read.plainAdded': 'Obrazy pre bežný LPC4330 s firmvérom {version} boli pridané (plain-lpc4330/ v ZIP).',
  'read.plainUnknown': 'Žiadne obrazy pre bežný LPC4330: neznámy firmvér.',
  'read.plainFailed': 'Obrazy pre bežný LPC4330 neboli vytvorené. Pozrite notes.txt v ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Táto varianta zatiaľ nie je k dispozícii. Nič sa nezapísalo.',
  'patchOption.rate': 'Snímková frekvencia',
  'patchOption.tempEvery': 'Teplotná snímka každých',
  'patchOption.tempFrom': 'Teplotná snímka zo',
  'patchChoice.fps': '{value} fps',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 zachytenia',
  'patchChoice.captures': '{value} zachytení',
  'patchChoice.stock': 'pôvodne: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Pôvodný firmvér',
  'patchEffect.rate': 'Obraz každých {ms} ms ({fps} za sekundu) medzi teplotnými snímkami.',
  'patchEffect.rateOnly': 'Obraz každých {ms} ms ({fps} za sekundu).',
  'patchEffect.temperature': 'Teplotná snímka každých {seconds} s, zo {captures} z každých {loop} zachytení. Nezobrazuje sa: asi o {lost} obrazu za sekundu menej.',
  'patchEffect.stockTiming': 'Pôvodné časovanie zachytení: bez posunu teploty.',
  'patchEffect.offset3101': 'Teploty vychádzajú asi o 0,9 °C vyššie ako s pôvodným firmvérom. Namerané na jednej HT-201: s kratšou pauzou pred každým zachytením vychádza vlastná teplota kamery nižšia. Ktoré meranie je správne, nie je známe.',
  'patchEffect.offset141224': 'Teploty vychádzajú asi o 0,4 °C vyššie ako s pôvodným firmvérom. Namerané na testovacej doske s kalibráciou Seek Scan; na HT-18 nemerané.',
  'patchEffect.shutterLess': 'Kalibrácie uzávierkou prichádzajú o niečo menej často (po 49/113/177/273 zachyteniach namiesto 33/97/161/257; napr. každých 4,45 s namiesto 3,82 s pri 25 fps v prvých minútach).',
  'patchEffect.fetchWindow': 'Aplikácia má menej času na stiahnutie každej snímky (asi 7 ms namiesto asi 15 ms), takže vyťažený telefón alebo počítač stratí o niečo viac snímok (na testovacom Macu 5 – 9 z 800).',
  'patchEffect.oneCapture': 'O jeden obraz viac na každú teplotnú snímku; teploty o niečo viac šumia (pôvodný firmvér už pri väčšine pixelov používa jediné zachytenie).',
  'patchNote.sdk1412': 'Na skutočnej HT-18 berie SDK každú teplotu z teplotných snímok (jej výrobné nastavenie vo flash na 0x14020440 je 5).',
  'patchStatus.unavailable': 'Zatiaľ nie je k dispozícii',
  'patchStatus.both': 'Testované v emulátore a na kamere ({camera})',
  'patchStatus.emulator': 'Testované v emulátore, zatiaľ nie na kamere',
  'patchStatus.camera': 'Testované na kamere ({camera})',
  'patchStatus.untested': 'Zatiaľ netestované',
} as const satisfies Translation<'core', 'sk'>;
