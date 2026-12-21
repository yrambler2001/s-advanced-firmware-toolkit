/**
 * Namespace `core`, Eesti (et), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Sisestage välkmälu nihe või aadress kuueteistkümnendsüsteemis.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Kasutage 64 KB-ga joondatud nihet vahemikus 0x000000 kuni 0x3f0000 või vastavat välkmälu aadressi.',
  'flash.crcReply': 'Ootamatu välkmälu CRC-vastus.',
  'flash.mapUnexpected': 'Ootamatu välkmälu paigutus.',
  'flash.mapInvalid': 'Vigane välkmälu paigutus.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Oodati alglaaduri versiooni vastust.',
  'bootloader.startUnconfirmed': 'Ootamatu vastus. Rakenduse käivitamist ei kinnitatud.',
  'app.versionReply': 'Oodati rakenduse versiooni vastust.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target} nõuab 64 KB plokki, milles on {size} B kodeeritud andmeid ja 0xff-täidis.',
  'image.headerBlank': 'Kodeeritud kujutise päis on tühi.',
  'image.metadataMissing': 'Kujutise metaandmed puuduvad.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Sellelt kujutiselt oodati lõpumärgist {magic}. Kontrollige sihtkohta ja faili.',
  'image.encodedExpected': 'Oodati kodeeritud kujutist või täielikku 64 KB plokki.',
  'image.destination': 'Valige kirjutamise sihtkoht.',
  'image.backupRequired': 'Kujutise kirjutamiseks on vaja varukoopiat.',
  'image.fileSize': 'Valige fail suurusega 1 kuni 65 536 baiti.',
  'image.format': 'Valige sisendvorming.',
  'image.type': 'Valige kujutise tüüp.',
  'image.encodeSize': 'Valige kujutis suurusega 1 kuni 65 024 baiti.',
  'image.variantSize': 'Variant {variant} nõuab täpselt {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'USB-seadme ühendus katkes.',
  'usb.timeout': 'USB-edastus aegus.',
  'usb.headerTooLong': 'USB-päis on liiga pikk.',
  'usb.lineEnding': 'Oodati CRLF-reavahetust.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Oodati tootja liidest 0 koos bulk-lõpp-punktidega 01 ja 81.',
  'usb.sessionStart': 'USB-seanssi ei õnnestunud alustada.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'USB-seansi sünkroonimine ebaõnnestus.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'USB-lugemine ebaõnnestus: {status}.',
  'usb.uploadCancelled': 'USB-üleslaadimine tühistati.',
  'usb.writeFailed': 'USB-kirjutamine ebaõnnestus: {written} / {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: aegus pärast {received} / {size} B.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Kasutage ühte rida, mis on kuni 127 UTF-8-baiti pikk.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Edastuse CRC32 puudub. Uuendage seadme rakendus versioonile 0.5 või uuemale.',
  'download.header': 'Ootamatu allalaadimise suurus või CRC32-päis.',
  'download.crcAt': 'CRC ei klapi aadressil 0x{addr}.',
  'download.crcFor': 'CRC ei klapi käsu {command} puhul.',
  'download.readCommand': 'Oodati lugemiskäsku.',
  'upload.command': 'Oodati kodeerimiskäsku.',
  'upload.size': 'Ootamatu üleslaadimise suurus.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Valige fail suurusega täpselt 65 536 baiti.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Töötava rakenduse plokk on kirjutuskaitstud.',
  'write.incomplete': 'Poolik välkmälu plokk.',
  'write.disconnected': 'Seadme ühendus katkes enne kirjutamist.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Käivitusploki avamine ebaõnnestus.',
  'write.notReady': 'Enne välkmällu üleslaadimist oodati valmisolekut.',
  'write.notAcknowledged': 'Ootamatu kirjutuskinnitus.',
  'write.uploadCrc':
    '0x{addr}: üleslaadimise CRC ei klapi enne kustutamist. Uueks katseks kinnitage veel kord.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Kirjutamist aadressile 0x{addr} ei kinnitatud. Enne uut katset kontrollige CRC-d {crc}. {error}',
  'write.verifyFailed':
    'Välkmälu kirjutuse kontroll ebaõnnestus aadressil 0x{addr}: oodati {crc}, saadi {actual}. Kontrollige plokki ja enne uut katset kinnitage.',
  'write.bootLayout': 'Ootamatu käivitusahela paigutus. Kirjutamine tühistati.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Valige välkmälu toorkujutis suurusega täpselt 4 MB (4 194 304 baiti).',
  'restore.incomplete': 'Poolik välkmälu kujutis.',
  'restore.bootLayout': 'Ootamatu käivitusahela paigutus.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Peatus aadressil 0x{addr}; kontrollitud plokke: {index} / {total}. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Ootamatu käivitusahela paigutus. Varundamine tühistati.',
  'backup.headerBlank': 'Peamise alglaaduri päis on tühi. Varundamine tühistati.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Vigased paiga baidid.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'Püsivara muudatus ei klapi aadressil {offset}. Kirjutamiskatset ei tehtud.',
  'patch.decodedMismatch':
    'Dekodeeritud püsivara ei klapi kujutisega aadressil 0x{addr}. Paikamine on keelatud.',
  'patch.changed': 'Püsivara muutus või ei klapi. Tuvastage uuesti.',
  'patch.shaFailed': 'Paigatud tulemus ei läbinud SHA-256 kontrolli. Kirjutamiskatset ei tehtud.',
  'patch.changedBeforeBackup': 'Püsivara muutus enne varundamist. Tuvastage uuesti.',
  'patch.changedDuringConfirm': 'Püsivara muutus kinnitamise ajal. Tuvastage uuesti.',
  'patch.verifyFailed':
    'Püsivara kontroll ebaõnnestus aadressil 0x{addr}. Enne uut katset kontrollige plokki.',

  /* ---- settings ---- */
  'settings.empty': 'Sätteplokk on tühi. Variant jäi muutmata.',
  'settings.layout': 'Tundmatu sätete paigutus. Variant jäi muutmata.',
  'settings.select': 'Valige sätete variant.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Loetakse plokki {number} / {total} · 0x{addr}',
  'progress.writingBlock': 'Kirjutatakse plokki {number} / {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Dekodeeritakse {target:par}…',
  'progress.decodingSettings': 'Dekodeeritakse sätteid…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Tühistatud. Ühtegi plokki ei kirjutatud.',
  'result.skippedApp': 'Töötav rakendus aadressil 0x{active} jäeti vahele.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Kõik muud plokid klapivad juba. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Kirjutatud ja kontrollitud: {count} / {total} plokki. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Sätted: {error}',
  'read.plainAdded': 'Tavalise LPC4330 kujutised püsivarale {version} on lisatud (ZIP-failis plain-lpc4330/).',
  'read.plainUnknown': 'Tavalise LPC4330 kujutisi pole: tundmatu püsivara.',
  'read.plainFailed': 'Tavalise LPC4330 kujutisi ei loodud. Vaadake ZIP-failis notes.txt.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'See variant pole veel saadaval. Midagi ei kirjutatud.',
  'patchOption.rate': 'Kaadrisagedus',
  'patchOption.tempEvery': 'Temperatuurikaader iga',
  'patchOption.tempFrom': 'Temperatuurikaader jäädvustustest',
  'patchChoice.fps': '{value} kaadrit/s',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 jäädvustus',
  'patchChoice.captures': '{value} jäädvustust',
  'patchChoice.stock': 'algne: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Algne püsivara',
  'patchEffect.rate': 'Pilt iga {ms} ms järel ({fps} sekundis) temperatuurikaadrite vahel.',
  'patchEffect.rateOnly': 'Pilt iga {ms} ms järel ({fps} sekundis).',
  'patchEffect.temperature': 'Temperatuurikaader iga {seconds} s järel, {captures} jäädvustusest iga {loop} kohta. Seda ei näidata: umbes {lost} pilti sekundis vähem.',
  'patchEffect.stockTiming': 'Algne jäädvustuste ajastus: temperatuurinihet pole.',
  'patchEffect.offset3101': 'Temperatuurid tulevad umbes 0,9 °C kõrgemad kui algsel püsivaral. Mõõdetud ühel HT-201-l: lühema pausiga enne iga jäädvustust tuleb kaamera enda temperatuuri näit madalam. Kumb näit on õige, pole teada.',
  'patchEffect.offset141224': 'Temperatuurid tulevad umbes 0,4 °C kõrgemad kui algsel püsivaral. Mõõdetud Seek Scani kalibreeringuga testplaadil; HT-18-l mõõtmata.',
  'patchEffect.shutterLess': 'Katiku kalibreerimised tulevad veidi harvemini (pärast 49/113/177/273 jäädvustust 33/97/161/257 asemel; nt iga 4,45 s järel 3,82 s asemel 25 kaadri/s juures esimestel minutitel).',
  'patchEffect.fetchWindow': 'Rakendusel on iga kaadri kättesaamiseks vähem aega (umbes 7 ms umbes 15 ms asemel), nii et koormatud telefon või arvuti kaotab veidi rohkem kaadreid (testpingi Macis 5–9 kaadrit 800-st).',
  'patchEffect.oneCapture': 'Üks pilt rohkem iga temperatuurikaadri kohta; temperatuurid veidi mürarikkamad (algne püsivara kasutab enamiku pikslite jaoks juba ühte jäädvustust).',
  'patchNote.sdk1412': 'Päris HT-18-l võtab SDK iga temperatuuri temperatuurikaadritest (selle tehaseseade välkmälus aadressil 0x14020440 on 5).',
  'patchStatus.unavailable': 'Pole veel saadaval',
  'patchStatus.both': 'Testitud emulaatoris ja kaameral ({camera})',
  'patchStatus.emulator': 'Testitud emulaatoris, veel mitte kaameral',
  'patchStatus.camera': 'Testitud kaameral ({camera})',
  'patchStatus.untested': 'Pole veel testitud',
} as const satisfies Translation<'core', 'et'>;
