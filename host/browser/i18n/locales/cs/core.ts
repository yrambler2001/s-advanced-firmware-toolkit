/**
 * Namespace `core`, Czech (cs), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Zadejte hexadecimální offset nebo adresu ve flash.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Použijte offset zarovnaný na 64 KB od 0x000000 do 0x3f0000 nebo odpovídající adresu ve flash.',
  'flash.crcReply': 'Neočekávaná odpověď s CRC flash.',
  'flash.mapUnexpected': 'Neočekávaná mapa flash.',
  'flash.mapInvalid': 'Neplatná mapa flash.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Očekávala se odpověď s verzí bootloaderu.',
  'bootloader.startUnconfirmed': 'Neočekávaná odpověď. Spuštění aplikace nebylo potvrzeno.',
  'app.versionReply': 'Očekávala se odpověď s verzí aplikace.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    'Pro {target:acc} je potřeba blok 64 KB se {size} B zakódovaných dat a výplní 0xff.',
  'image.headerBlank': 'Hlavička zakódovaného obrazu je prázdná.',
  'image.metadataMissing': 'Chybí metadata obrazu.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Pro tento obraz se očekávala koncová značka {magic}. Zkontrolujte cíl a soubor.',
  'image.encodedExpected': 'Očekával se zakódovaný obraz nebo celý blok 64 KB.',
  'image.destination': 'Vyberte cíl zápisu.',
  'image.backupRequired': 'Zápis obrazu vyžaduje zálohu.',
  'image.fileSize': 'Vyberte soubor o velikosti 1 až 65 536 bajtů.',
  'image.format': 'Vyberte vstupní formát.',
  'image.type': 'Vyberte typ obrazu.',
  'image.encodeSize': 'Vyberte obraz o velikosti 1 až 65 024 bajtů.',
  'image.variantSize': 'Varianta {variant} vyžaduje přesně {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'Zařízení USB bylo odpojeno.',
  'usb.timeout': 'Přenos USB vypršel.',
  'usb.headerTooLong': 'Hlavička USB je příliš dlouhá.',
  'usb.lineEnding': 'Očekávalo se zakončení řádku CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Očekávalo se rozhraní vendor 0 s koncovými body bulk 01 a 81.',
  'usb.sessionStart': 'Relaci USB se nepodařilo zahájit.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Synchronizace relace USB selhala.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Čtení přes USB selhalo: {status}.',
  'usb.uploadCancelled': 'Odesílání přes USB bylo zrušeno.',
  'usb.writeFailed': 'Zápis přes USB selhal: {written} z {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: vypršel čas po {received} z {size} B.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Použijte jediný řádek o nejvýše 127 bajtech UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Chybí CRC32 přenosu. Aktualizujte aplikaci zařízení na verzi 0.5 nebo novější.',
  'download.header': 'Neočekávaná velikost stahování nebo hlavička CRC32.',
  'download.crcAt': 'Neshoda CRC na 0x{addr}.',
  'download.crcFor': 'Neshoda CRC pro {command}.',
  'download.readCommand': 'Očekával se příkaz čtení.',
  'upload.command': 'Očekával se příkaz kódování.',
  'upload.size': 'Neočekávaná velikost odesílání.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Vyberte soubor o velikosti přesně 65 536 bajtů.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Blok běžící aplikace je jen pro čtení.',
  'write.incomplete': 'Neúplný blok flash.',
  'write.disconnected': 'Zařízení bylo před zápisem odpojeno.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Odemknutí spouštěcího bloku selhalo.',
  'write.notReady': 'Před odesláním do flash se očekával stav „připraven“.',
  'write.notAcknowledged': 'Neočekávané potvrzení zápisu.',
  'write.uploadCrc':
    '0x{addr}: neshoda CRC odesílání před smazáním. Pro nový pokus potvrďte znovu.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Zápis na 0x{addr} nebyl potvrzen. Před dalším pokusem ověřte CRC {crc}. {error}',
  'write.verifyFailed':
    'Ověření zápisu do flash na 0x{addr} selhalo: očekáváno {crc}, zjištěno {actual}. Zkontrolujte blok a před dalším pokusem potvrďte.',
  'write.bootLayout': 'Neočekávané uspořádání spouštěcího řetězce. Zápis byl zrušen.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Vyberte nezpracovaný obraz flash o velikosti přesně 4 MB (4 194 304 bajtů).',
  'restore.incomplete': 'Neúplný obraz flash.',
  'restore.bootLayout': 'Neočekávané uspořádání spouštěcího řetězce.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Přerušeno na 0x{addr} po {index} z {total} ověřených bloků. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Neočekávané uspořádání spouštěcího řetězce. Záloha byla zrušena.',
  'backup.headerBlank': 'Hlavička hlavního bootloaderu je prázdná. Záloha byla zrušena.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Neplatné bajty záplaty.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch': 'Úprava firmwaru na {offset} neodpovídá. Nebyl proveden pokus o zápis.',
  'patch.decodedMismatch':
    'Dekódovaný firmware neodpovídá obrazu na 0x{addr}. Záplatování je vypnuto.',
  'patch.changed': 'Firmware se změnil nebo neodpovídá. Rozpoznejte ho znovu.',
  'patch.shaFailed': 'Výsledek záplaty neprošel ověřením SHA-256. Nebyl proveden pokus o zápis.',
  'patch.changedBeforeBackup': 'Firmware se změnil před zálohou. Rozpoznejte ho znovu.',
  'patch.changedDuringConfirm': 'Firmware se změnil během potvrzování. Rozpoznejte ho znovu.',
  'patch.verifyFailed':
    'Ověření firmwaru na 0x{addr} selhalo. Před dalším pokusem zkontrolujte blok.',

  /* ---- settings ---- */
  'settings.empty': 'Blok nastavení je prázdný. Varianta zůstala beze změny.',
  'settings.layout': 'Nerozpoznané uspořádání nastavení. Varianta zůstala beze změny.',
  'settings.select': 'Vyberte variantu nastavení.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Čtení bloku {number} z {total} · 0x{addr}',
  'progress.writingBlock': 'Zápis bloku {number} z {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Dekódování {target:gen}…',
  'progress.decodingSettings': 'Dekódování nastavení…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Zrušeno. Žádný blok nebyl zapsán.',
  'result.skippedApp': 'Běžící aplikace na 0x{active} byla přeskočena.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Všechny ostatní bloky už odpovídají. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Zapsáno a ověřeno: {count} z {total} bloků. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Nastavení: {error}',
  'read.plainAdded': 'Obrazy pro běžný LPC4330 pro firmware {version} přidány (plain-lpc4330/ v ZIP).',
  'read.plainUnknown': 'Žádné obrazy pro běžný LPC4330: neznámý firmware.',
  'read.plainFailed': 'Obrazy pro běžný LPC4330 nebyly vytvořeny. Viz notes.txt v ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Tato varianta zatím není k dispozici. Nic nebylo zapsáno.',
  'patchOption.rate': 'Snímková frekvence',
  'patchOption.tempEvery': 'Teplotní snímek každých',
  'patchOption.tempFrom': 'Teplotní snímek ze',
  'patchChoice.fps': '{value} fps',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 zachycení',
  'patchChoice.captures': '{value} zachycení',
  'patchChoice.stock': 'původně: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Původní firmware',
  'patchEffect.rate': 'Obraz každých {ms} ms ({fps} za sekundu) mezi teplotními snímky.',
  'patchEffect.rateOnly': 'Obraz každých {ms} ms ({fps} za sekundu).',
  'patchEffect.temperature': 'Teplotní snímek každých {seconds} s, ze {captures} z každých {loop} zachycení. Nezobrazuje se: asi o {lost} obrazu za sekundu méně.',
  'patchEffect.stockTiming': 'Původní časování zachycení: bez posunu teploty.',
  'patchEffect.offset3101': 'Teploty vycházejí asi o 0,9 °C výš než u původního firmwaru. Změřeno na jedné HT-201: s kratší pauzou před každým zachycením vychází vlastní teplota kamery nižší. Které měření je správné, není známo.',
  'patchEffect.offset141224': 'Teploty vycházejí asi o 0,4 °C výš než u původního firmwaru. Změřeno na testovací desce s kalibrací Seek Scan; na HT-18 neměřeno.',
  'patchEffect.shutterLess': 'Kalibrace závěrkou přicházejí o něco méně často (po 49/113/177/273 zachyceních místo 33/97/161/257; např. každých 4,45 s místo 3,82 s při 25 fps v prvních minutách).',
  'patchEffect.fetchWindow': 'Aplikace má méně času na stažení každého snímku (asi 7 ms místo asi 15 ms), takže vytížený telefon nebo počítač ztratí o něco více snímků (na testovacím Macu 5–9 z 800).',
  'patchEffect.oneCapture': 'O jeden obraz víc na každý teplotní snímek; teploty o něco víc šumí (původní firmware už u většiny pixelů používá jediné zachycení).',
  'patchNote.sdk1412': 'Na skutečné HT-18 bere SDK každou teplotu z teplotních snímků (její tovární nastavení ve flash na 0x14020440 je 5).',
  'patchStatus.unavailable': 'Zatím není k dispozici',
  'patchStatus.both': 'Testováno v emulátoru a na kameře ({camera})',
  'patchStatus.emulator': 'Testováno v emulátoru, zatím ne na kameře',
  'patchStatus.camera': 'Testováno na kameře ({camera})',
  'patchStatus.untested': 'Zatím netestováno',
} as const satisfies Translation<'core', 'cs'>;
