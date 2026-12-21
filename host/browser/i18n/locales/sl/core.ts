/**
 * Namespace `core`, Slovenščina (sl), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Vnesite šestnajstiški odmik ali naslov v bliskovnem pomnilniku.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Uporabite odmik, poravnan na 64 KB, od 0x000000 do 0x3f0000 ali ustrezen naslov v bliskovnem pomnilniku.',
  'flash.crcReply': 'Nepričakovan odgovor s CRC bliskovnega pomnilnika.',
  'flash.mapUnexpected': 'Nepričakovana razporeditev bliskovnega pomnilnika.',
  'flash.mapInvalid': 'Neveljavna razporeditev bliskovnega pomnilnika.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Pričakovan je bil odgovor z različico zagonskega nalagalnika.',
  'bootloader.startUnconfirmed': 'Nepričakovan odgovor. Zagon aplikacije ni bil potrjen.',
  'app.versionReply': 'Pričakovan je bil odgovor z različico aplikacije.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target}: potreben je blok 64 KB, ki vsebuje {size} B kodiranih podatkov in zapolnitev 0xff.',
  'image.headerBlank': 'Glava kodirane slike je prazna.',
  'image.metadataMissing': 'Manjkajo metapodatki slike.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Za to sliko je bila pričakovana končna oznaka {magic}. Preverite cilj in datoteko.',
  'image.encodedExpected': 'Pričakovana je bila kodirana slika ali celoten blok 64 KB.',
  'image.destination': 'Izberite cilj zapisa.',
  'image.backupRequired': 'Zapis slike zahteva varnostno kopijo.',
  'image.fileSize': 'Izberite datoteko velikosti od 1 do 65 536 bajtov.',
  'image.format': 'Izberite vhodno obliko.',
  'image.type': 'Izberite vrsto slike.',
  'image.encodeSize': 'Izberite sliko velikosti od 1 do 65 024 bajtov.',
  'image.variantSize': 'Varianta {variant} zahteva natanko {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'Naprava USB je bila odklopljena.',
  'usb.timeout': 'Časovna omejitev prenosa USB je potekla.',
  'usb.headerTooLong': 'Glava USB je predolga.',
  'usb.lineEnding': 'Pričakovan je bil konec vrstice CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Pričakovan je bil vmesnik vendor 0 s končnima točkama bulk 01 in 81.',
  'usb.sessionStart': 'Seje USB ni bilo mogoče začeti.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Sinhronizacija seje USB ni uspela.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Branje prek USB ni uspelo: {status}.',
  'usb.uploadCancelled': 'Nalaganje prek USB je bilo preklicano.',
  'usb.writeFailed': 'Zapis prek USB ni uspel: {written} od {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: časovna omejitev je potekla po {received} od {size} B.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Uporabite eno samo vrstico, dolgo največ 127 bajtov UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Manjka CRC32 prenosa. Posodobite aplikacijo naprave na različico 0.5 ali novejšo.',
  'download.header': 'Nepričakovana velikost prenosa ali glava CRC32.',
  'download.crcAt': 'Neujemanje CRC na 0x{addr}.',
  'download.crcFor': 'Neujemanje CRC za {command}.',
  'download.readCommand': 'Pričakovan je bil ukaz za branje.',
  'upload.command': 'Pričakovan je bil ukaz za kodiranje.',
  'upload.size': 'Nepričakovana velikost nalaganja.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Izberite datoteko velikosti natanko 65 536 bajtov.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Blok delujoče aplikacije je samo za branje.',
  'write.incomplete': 'Nepopoln blok bliskovnega pomnilnika.',
  'write.disconnected': 'Naprava je bila pred zapisom odklopljena.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Odklepanje zagonskega bloka ni uspelo.',
  'write.notReady': 'Pred nalaganjem v bliskovni pomnilnik je bila pričakovana pripravljenost.',
  'write.notAcknowledged': 'Nepričakovana potrditev zapisa.',
  'write.uploadCrc':
    '0x{addr}: neujemanje CRC nalaganja pred brisanjem. Za nov poskus znova potrdite.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Zapis na 0x{addr} ni potrjen. Pred novim poskusom preverite CRC {crc}. {error}',
  'write.verifyFailed':
    'Preverjanje zapisa v bliskovni pomnilnik pri 0x{addr} ni uspelo: pričakovano {crc}, dobljeno {actual}. Preverite blok in pred novim poskusom potrdite.',
  'write.bootLayout': 'Nepričakovana razporeditev zagonske verige. Zapis je bil preklican.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize':
    'Izberite neobdelano sliko bliskovnega pomnilnika velikosti natanko 4 MB (4 194 304 B).',
  'restore.incomplete': 'Nepopolna slika bliskovnega pomnilnika.',
  'restore.bootLayout': 'Nepričakovana razporeditev zagonske verige.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Prekinjeno pri 0x{addr} po {index} od {total} preverjenih blokov. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout':
    'Nepričakovana razporeditev zagonske verige. Varnostno kopiranje je bilo preklicano.',
  'backup.headerBlank':
    'Glava glavnega zagonskega nalagalnika je prazna. Varnostno kopiranje je bilo preklicano.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Neveljavni bajti popravka.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'Sprememba vdelane programske opreme pri {offset} se ne ujema. Poskus zapisa ni bil izveden.',
  'patch.decodedMismatch':
    'Dekodirana vdelana programska oprema se ne ujema s sliko pri 0x{addr}. Popravljanje je onemogočeno.',
  'patch.changed':
    'Vdelana programska oprema se je spremenila ali se ne ujema. Prepoznajte jo znova.',
  'patch.shaFailed':
    'Rezultat popravka ni prestal preverjanja SHA-256. Poskus zapisa ni bil izveden.',
  'patch.changedBeforeBackup':
    'Vdelana programska oprema se je spremenila pred varnostnim kopiranjem. Prepoznajte jo znova.',
  'patch.changedDuringConfirm':
    'Vdelana programska oprema se je spremenila med potrjevanjem. Prepoznajte jo znova.',
  'patch.verifyFailed':
    'Preverjanje vdelane programske opreme pri 0x{addr} ni uspelo. Pred novim poskusom preverite blok.',

  /* ---- settings ---- */
  'settings.empty': 'Blok nastavitev je prazen. Varianta je ostala nespremenjena.',
  'settings.layout': 'Neprepoznana razporeditev nastavitev. Varianta je ostala nespremenjena.',
  'settings.select': 'Izberite varianto nastavitev.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Branje bloka {number} od {total} · 0x{addr}',
  'progress.writingBlock': 'Zapisovanje bloka {number} od {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Dekodiranje {target:gen}…',
  'progress.decodingSettings': 'Dekodiranje nastavitev…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Preklicano. Noben blok ni bil zapisan.',
  'result.skippedApp': 'Delujoča aplikacija pri 0x{active} je bila preskočena.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Vsi drugi bloki se že ujemajo. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Zapisano in preverjeno: {count} od {total} blokov. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Nastavitve: {error}',
  'read.plainAdded': 'Dodane so slike za navaden LPC4330 z vdelano programsko opremo {version} (plain-lpc4330/ v ZIP).',
  'read.plainUnknown': 'Ni slik za navaden LPC4330: neznana vdelana programska oprema.',
  'read.plainFailed': 'Slike za navaden LPC4330 niso bile ustvarjene. Glejte notes.txt v ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Ta različica še ni na voljo. Nič ni bilo zapisano.',
  'patchOption.rate': 'Hitrost sličic',
  'patchOption.tempEvery': 'Temperaturna sličica vsakih',
  'patchOption.tempFrom': 'Temperaturna sličica iz',
  'patchChoice.fps': '{value} sl./s',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 zajema',
  'patchChoice.captures': '{value} zajemov',
  'patchChoice.stock': 'izvirno: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Izvirna vdelana programska oprema',
  'patchEffect.rate': 'Slika vsakih {ms} ms ({fps} na sekundo) med temperaturnimi sličicami.',
  'patchEffect.rateOnly': 'Slika vsakih {ms} ms ({fps} na sekundo).',
  'patchEffect.temperature': 'Temperaturna sličica vsakih {seconds} s, iz {captures} od vsakih {loop} zajemov. Ni prikazana: približno {lost} slike na sekundo manj.',
  'patchEffect.stockTiming': 'Izvirni ritem zajemanja: brez zamika temperature.',
  'patchEffect.offset3101': 'Temperature so odčitane približno 0,9 °C višje kot z izvirno opremo. Izmerjeno na eni HT-201: s krajšim premorom pred vsakim zajemom je odčitek lastne temperature kamere nižji. Kateri odčitek je pravilen, ni znano.',
  'patchEffect.offset141224': 'Temperature so odčitane približno 0,4 °C višje kot z izvirno opremo. Izmerjeno na preizkusni plošči s kalibracijo Seek Scan; na HT-18 ni izmerjeno.',
  'patchEffect.shutterLess': 'Kalibracije z zaklopom so nekoliko redkejše (po 49/113/177/273 zajemih namesto 33/97/161/257; npr. vsakih 4,45 s namesto 3,82 s pri 25 sl./s v prvih minutah).',
  'patchEffect.fetchWindow': 'Aplikacija ima manj časa za prevzem vsake sličice (približno 7 ms namesto približno 15 ms), zato obremenjen telefon ali računalnik izgubi nekaj več sličic (na preizkusnem Macu 5–9 od 800).',
  'patchEffect.oneCapture': 'Ena slika več na vsako temperaturno sličico; nekoliko bolj šumne temperature (izvirna oprema že za večino slikovnih pik uporablja en sam zajem).',
  'patchNote.sdk1412': 'Na pravi HT-18 SDK vzame vsako temperaturo iz temperaturnih sličic (njena tovarniška nastavitev v pomnilniku flash na 0x14020440 je 5).',
  'patchStatus.unavailable': 'Še ni na voljo',
  'patchStatus.both': 'Preizkušeno v emulatorju in na kameri ({camera})',
  'patchStatus.emulator': 'Preizkušeno v emulatorju, še ne na kameri',
  'patchStatus.camera': 'Preizkušeno na kameri ({camera})',
  'patchStatus.untested': 'Še ni preizkušeno',
} as const satisfies Translation<'core', 'sl'>;
