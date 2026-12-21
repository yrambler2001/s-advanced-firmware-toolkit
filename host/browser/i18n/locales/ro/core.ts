/**
 * Namespace `core`, Romanian (ro), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Introduceți un offset hex sau o adresă hex din flash.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Folosiți un offset aliniat la 64 KB, de la 0x000000 la 0x3f0000, sau adresa lui din flash.',
  'flash.crcReply': 'Răspuns CRC neașteptat pentru flash.',
  'flash.mapUnexpected': 'Hartă flash neașteptată.',
  'flash.mapInvalid': 'Hartă flash invalidă.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Se aștepta un răspuns cu versiunea bootloader-ului.',
  'bootloader.startUnconfirmed': 'Răspuns neașteptat. Pornirea aplicației nu a fost confirmată.',
  'app.versionReply': 'Se aștepta un răspuns cu versiunea aplicației.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target:ins} necesită un bloc de 64 KB cu {size} B codificați și umplutură 0xff.',
  'image.headerBlank': 'Antetul imaginii codificate este gol.',
  'image.metadataMissing': 'Lipsesc metadatele imaginii.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Se aștepta un marcaj final {magic} pentru această imagine. Verificați destinația și fișierul.',
  'image.encodedExpected': 'Se aștepta o imagine codificată sau un bloc complet de 64 KB.',
  'image.destination': 'Selectați o destinație de scriere.',
  'image.backupRequired': 'Scrierea unei imagini necesită o copie de rezervă.',
  'image.fileSize': 'Selectați un fișier de 1 până la 65.536 de octeți.',
  'image.format': 'Selectați un format de intrare.',
  'image.type': 'Selectați un tip de imagine.',
  'image.encodeSize': 'Alegeți o imagine de 1 până la 65.024 de octeți.',
  'image.variantSize': 'Varianta {variant} necesită exact {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'Dispozitivul USB s-a deconectat.',
  'usb.timeout': 'Transferul USB a expirat.',
  'usb.headerTooLong': 'Antetul USB este prea lung.',
  'usb.lineEnding': 'Se aștepta un sfârșit de linie CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Se aștepta interfața vendor 0 cu endpointurile bulk 01 și 81.',
  'usb.sessionStart': 'Sesiunea USB nu a putut fi pornită.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Sincronizarea sesiunii USB a eșuat.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Citirea USB a eșuat: {status}.',
  'usb.uploadCancelled': 'Încărcarea USB a fost anulată.',
  'usb.writeFailed': 'Scrierea USB a eșuat: {written} din {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: a expirat după {received} din {size} B.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Folosiți o singură linie de cel mult 127 de octeți UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Lipsește CRC32 al transferului. Actualizați aplicația dispozitivului la 0.5 sau mai nouă.',
  'download.header': 'Dimensiune sau antet CRC32 neașteptat pentru descărcare.',
  'download.crcAt': 'CRC nepotrivit la 0x{addr}.',
  'download.crcFor': 'CRC nepotrivit pentru {command}.',
  'download.readCommand': 'Se aștepta o comandă de citire.',
  'upload.command': 'Se aștepta o comandă de codificare.',
  'upload.size': 'Dimensiune neașteptată pentru încărcare.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Alegeți un fișier de exact 65.536 de octeți.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Blocul aplicației în execuție este numai pentru citire.',
  'write.incomplete': 'Bloc flash incomplet.',
  'write.disconnected': 'Dispozitivul s-a deconectat înainte de scriere.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Deblocarea blocului de pornire a eșuat.',
  'write.notReady': 'Se aștepta starea „gata” înainte de încărcarea în flash.',
  'write.notAcknowledged': 'Confirmare de scriere neașteptată.',
  'write.uploadCrc':
    '0x{addr}: CRC-ul încărcării nu se potrivește, înainte de ștergere. Confirmați din nou pentru a reîncerca.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Scrierea la 0x{addr} nu a fost confirmată. Verificați CRC {crc} înainte de a reîncerca. {error}',
  'write.verifyFailed':
    'Verificarea scrierii în flash a eșuat la 0x{addr}: așteptat {crc}, primit {actual}. Verificați blocul și confirmați înainte de a reîncerca.',
  'write.bootLayout': 'Structură neașteptată a lanțului de pornire. Scrierea a fost anulată.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Alegeți o imagine brută de flash de exact 4 MB (4.194.304 de octeți).',
  'restore.incomplete': 'Imagine flash incompletă.',
  'restore.bootLayout': 'Structură neașteptată a lanțului de pornire.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Întrerupt la 0x{addr}. Blocuri verificate: {index} din {total}. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout':
    'Structură neașteptată a lanțului de pornire. Copia de rezervă a fost anulată.',
  'backup.headerBlank':
    'Antetul bootloader-ului principal este gol. Copia de rezervă a fost anulată.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Octeți de patch nevalizi.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch':
    'Modificarea firmware-ului nu se potrivește la {offset}. Nu s-a încercat nicio scriere.',
  'patch.decodedMismatch':
    'Firmware-ul decodificat nu se potrivește cu imaginea de la 0x{addr}. Aplicarea patch-urilor este dezactivată.',
  'patch.changed': 'Firmware-ul s-a schimbat sau nu se potrivește. Identificați-l din nou.',
  'patch.shaFailed':
    'Rezultatul patch-ului a eșuat la verificarea SHA-256. Nu s-a încercat nicio scriere.',
  'patch.changedBeforeBackup':
    'Firmware-ul s-a schimbat înainte de copia de rezervă. Identificați-l din nou.',
  'patch.changedDuringConfirm':
    'Firmware-ul s-a schimbat în timpul confirmării. Identificați-l din nou.',
  'patch.verifyFailed':
    'Verificarea firmware-ului a eșuat la 0x{addr}. Verificați blocul înainte de a reîncerca.',

  /* ---- settings ---- */
  'settings.empty': 'Blocul de setări este gol. Varianta nu s-a schimbat.',
  'settings.layout': 'Structură de setări nerecunoscută. Varianta nu s-a schimbat.',
  'settings.select': 'Selectați o variantă de setări.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Se citește blocul {number} din {total} · 0x{addr}',
  'progress.writingBlock': 'Se scrie blocul {number} din {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Se decodifică {target:acc}…',
  'progress.decodingSettings': 'Se decodifică setările…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Anulat. Niciun bloc nu a fost scris.',
  'result.skippedApp': 'Aplicația în execuție de la 0x{active} a fost omisă.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Toate celelalte blocuri se potrivesc deja. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Blocuri scrise și verificate: {count} din {total}. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Setări: {error}',
  'read.plainAdded': 'Imaginile pentru un LPC4330 obișnuit cu firmware-ul {version} au fost adăugate (plain-lpc4330/ în ZIP).',
  'read.plainUnknown': 'Nicio imagine pentru un LPC4330 obișnuit: firmware necunoscut.',
  'read.plainFailed': 'Imaginile pentru un LPC4330 obișnuit nu au fost create. Vedeți notes.txt din ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Această variantă nu este încă disponibilă. Nu s-a scris nimic.',
  'patchOption.rate': 'Rată de cadre',
  'patchOption.tempEvery': 'Cadru de temperatură la fiecare',
  'patchOption.tempFrom': 'Cadru de temperatură din',
  'patchChoice.fps': '{value} fps',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 captură',
  'patchChoice.captures': '{value} capturi',
  'patchChoice.stock': 'original: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Firmware original',
  'patchEffect.rate': 'O imagine la fiecare {ms} ms ({fps} pe secundă) între cadrele de temperatură.',
  'patchEffect.rateOnly': 'O imagine la fiecare {ms} ms ({fps} pe secundă).',
  'patchEffect.temperature': 'Un cadru de temperatură la fiecare {seconds} s, din {captures} din fiecare {loop} capturi. Nu este afișat: cu aproximativ {lost} imagini pe secundă mai puțin.',
  'patchEffect.stockTiming': 'Ritm de captură original: fără decalaj de temperatură.',
  'patchEffect.offset3101': 'Temperaturile ies cu aproximativ 0,9 °C mai mari decât cu originalul. Măsurat pe o HT-201: cu o pauză mai scurtă înainte de fiecare captură, citirea temperaturii proprii a camerei iese mai mică. Nu se știe care citire este corectă.',
  'patchEffect.offset141224': 'Temperaturile ies cu aproximativ 0,4 °C mai mari decât cu originalul. Măsurat pe o placă de test cu calibrarea unei Seek Scan; nemăsurat pe o HT-18.',
  'patchEffect.shutterLess': 'Calibrările cu obturatorul vin ceva mai rar (după 49/113/177/273 capturi în loc de 33/97/161/257; de ex. la fiecare 4,45 s în loc de 3,82 s la 25 fps în primele minute).',
  'patchEffect.fetchWindow': 'Aplicația are mai puțin timp să preia fiecare cadru (circa 7 ms în loc de circa 15 ms), așa că un telefon sau un computer ocupat pierde câteva cadre în plus (pe Mac-ul de test, 5-9 din 800).',
  'patchEffect.oneCapture': 'O imagine în plus pentru fiecare cadru de temperatură; temperaturi puțin mai zgomotoase (originalul folosește deja o singură captură pentru majoritatea pixelilor).',
  'patchNote.sdk1412': 'Pe o HT-18 reală, SDK-ul ia fiecare temperatură din cadrele de temperatură (setarea ei din fabrică în flash la 0x14020440 este 5).',
  'patchStatus.unavailable': 'Încă indisponibil',
  'patchStatus.both': 'Testat în emulator și pe o cameră ({camera})',
  'patchStatus.emulator': 'Testat în emulator, încă nu pe o cameră',
  'patchStatus.camera': 'Testat pe o cameră ({camera})',
  'patchStatus.untested': 'Încă netestat',
} as const satisfies Translation<'core', 'ro'>;
