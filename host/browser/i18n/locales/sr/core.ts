/**
 * Namespace `core`, Srpski (sr), translated from the English source: sentences that host/shared makes and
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
  'flash.address.invalid': 'Unesite heksadecimalni pomeraj ili adresu u fleš memoriji.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Koristite pomeraj poravnat na 64 KB od 0x000000 do 0x3f0000 ili odgovarajuću adresu u fleš memoriji.',
  'flash.crcReply': 'Neočekivan odgovor sa CRC-om fleš memorije.',
  'flash.mapUnexpected': 'Neočekivan raspored fleš memorije.',
  'flash.mapInvalid': 'Neispravan raspored fleš memorije.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Očekivan je odgovor sa verzijom butlodera.',
  'bootloader.startUnconfirmed': 'Neočekivan odgovor. Pokretanje aplikacije nije potvrđeno.',
  'app.versionReply': 'Očekivan je odgovor sa verzijom aplikacije.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    '{target}: potreban je blok od 64 KB sa {size} B kodiranih podataka i dopunom 0xff.',
  'image.headerBlank': 'Zaglavlje kodirane slike je prazno.',
  'image.metadataMissing': 'Nedostaju metapodaci slike.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Za ovu sliku očekivana je završna oznaka {magic}. Proverite odredište i datoteku.',
  'image.encodedExpected': 'Očekivana je kodirana slika ili ceo blok od 64 KB.',
  'image.destination': 'Izaberite odredište upisa.',
  'image.backupRequired': 'Upis slike zahteva rezervnu kopiju.',
  'image.fileSize': 'Izaberite datoteku veličine od 1 do 65.536 bajtova.',
  'image.format': 'Izaberite ulazni format.',
  'image.type': 'Izaberite vrstu slike.',
  'image.encodeSize': 'Izaberite sliku veličine od 1 do 65.024 bajta.',
  'image.variantSize': 'Varijanta {variant} zahteva tačno {size} B.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'USB uređaj je isključen.',
  'usb.timeout': 'Isteklo je vreme za USB prenos.',
  'usb.headerTooLong': 'USB zaglavlje je predugo.',
  'usb.lineEnding': 'Očekivan je kraj reda CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Očekivan je vendor interfejs 0 sa bulk krajnjim tačkama 01 i 81.',
  'usb.sessionStart': 'Nije bilo moguće pokrenuti USB sesiju.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Sinhronizacija USB sesije nije uspela.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'USB čitanje nije uspelo: {status}.',
  'usb.uploadCancelled': 'USB otpremanje je otkazano.',
  'usb.writeFailed': 'USB upis nije uspeo: {written} od {length} B ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: isteklo je vreme posle {received} od {size} B.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Koristite jedan red od najviše 127 bajtova UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Nedostaje CRC32 prenosa. Ažurirajte aplikaciju uređaja na verziju 0.5 ili noviju.',
  'download.header': 'Neočekivana veličina preuzimanja ili CRC32 zaglavlje.',
  'download.crcAt': 'CRC se ne poklapa na 0x{addr}.',
  'download.crcFor': 'CRC se ne poklapa za {command}.',
  'download.readCommand': 'Očekivana je komanda za čitanje.',
  'upload.command': 'Očekivana je komanda za kodiranje.',
  'upload.size': 'Neočekivana veličina otpremanja.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Izaberite datoteku veličine tačno 65.536 bajtova.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Blok aplikacije koja radi je samo za čitanje.',
  'write.incomplete': 'Nepotpun blok fleš memorije.',
  'write.disconnected': 'Uređaj je isključen pre upisa.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Otključavanje bloka za pokretanje nije uspelo.',
  'write.notReady': 'Pre otpremanja u fleš memoriju očekivana je spremnost.',
  'write.notAcknowledged': 'Neočekivana potvrda upisa.',
  'write.uploadCrc':
    '0x{addr}: CRC otpremanja se ne poklapa pre brisanja. Potvrdite ponovo za novi pokušaj.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Upis na 0x{addr} nije potvrđen. Pre novog pokušaja proverite CRC {crc}. {error}',
  'write.verifyFailed':
    'Provera upisa u fleš memoriju na 0x{addr} nije uspela: očekivano {crc}, dobijeno {actual}. Proverite blok i potvrdite pre novog pokušaja.',
  'write.bootLayout': 'Neočekivan raspored lanca pokretanja. Upis je otkazan.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize': 'Izaberite neobrađenu sliku fleš memorije veličine tačno 4 MB (4.194.304 B).',
  'restore.incomplete': 'Nepotpuna slika fleš memorije.',
  'restore.bootLayout': 'Neočekivan raspored lanca pokretanja.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped': 'Prekinuto na 0x{addr} posle {index} od {total} proverenih blokova. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout':
    'Neočekivan raspored lanca pokretanja. Pravljenje rezervne kopije je otkazano.',
  'backup.headerBlank':
    'Zaglavlje glavnog butlodera je prazno. Pravljenje rezervne kopije je otkazano.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Neispravni bajtovi zakrpe.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch': 'Izmena firmvera na {offset} se ne poklapa. Upis nije pokušan.',
  'patch.decodedMismatch':
    'Dekodirani firmver se ne poklapa sa slikom na 0x{addr}. Zakrpljivanje je onemogućeno.',
  'patch.changed': 'Firmver je promenjen ili se ne poklapa. Prepoznajte ga ponovo.',
  'patch.shaFailed': 'Rezultat zakrpe nije prošao SHA-256 proveru. Upis nije pokušan.',
  'patch.changedBeforeBackup':
    'Firmver je promenjen pre pravljenja rezervne kopije. Prepoznajte ga ponovo.',
  'patch.changedDuringConfirm': 'Firmver je promenjen tokom potvrđivanja. Prepoznajte ga ponovo.',
  'patch.verifyFailed':
    'Provera firmvera na 0x{addr} nije uspela. Pre novog pokušaja proverite blok.',

  /* ---- settings ---- */
  'settings.empty': 'Blok podešavanja je prazan. Varijanta je ostala nepromenjena.',
  'settings.layout': 'Neprepoznat raspored podešavanja. Varijanta je ostala nepromenjena.',
  'settings.select': 'Izaberite varijantu podešavanja.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Čitanje bloka {number} od {total} · 0x{addr}',
  'progress.writingBlock': 'Upisivanje bloka {number} od {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Dekodiranje {target:gen}…',
  'progress.decodingSettings': 'Dekodiranje podešavanja…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Otkazano. Nijedan blok nije upisan.',
  'result.skippedApp': 'Aplikacija koja radi na 0x{active} je preskočena.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Svi ostali blokovi se već poklapaju. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Upisano i provereno: {count} od {total} blokova. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Podešavanja: {error}',
  'read.plainAdded': 'Dodate su slike za običan LPC4330 sa firmverom {version} (plain-lpc4330/ u ZIP-u).',
  'read.plainUnknown': 'Nema slika za običan LPC4330: nepoznat firmver.',
  'read.plainFailed': 'Slike za običan LPC4330 nisu napravljene. Pogledajte notes.txt u ZIP-u.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Ta varijanta još nije dostupna. Ništa nije upisano.',
  'patchOption.rate': 'Broj kadrova',
  'patchOption.tempEvery': 'Temperaturni kadar na svakih',
  'patchOption.tempFrom': 'Temperaturni kadar iz',
  'patchChoice.fps': '{value} fps',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 snimka',
  'patchChoice.captures': '{value} snimka',
  'patchChoice.stock': 'original: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Originalni firmver',
  'patchEffect.rate': 'Slika na svakih {ms} ms ({fps} u sekundi) između temperaturnih kadrova.',
  'patchEffect.rateOnly': 'Slika na svakih {ms} ms ({fps} u sekundi).',
  'patchEffect.temperature': 'Temperaturni kadar na svakih {seconds} s, iz {captures} od svakih {loop} snimaka. Ne prikazuje se: oko {lost} slike u sekundi manje.',
  'patchEffect.stockTiming': 'Originalni ritam snimanja: bez pomeraja temperature.',
  'patchEffect.offset3101': 'Temperature se očitavaju oko 0,9 °C više nego sa originalom. Izmereno na jednoj HT-201: sa kraćom pauzom pre svakog snimka, očitavanje sopstvene temperature kamere ispada niže. Nije poznato koje je očitavanje tačno.',
  'patchEffect.offset141224': 'Temperature se očitavaju oko 0,4 °C više nego sa originalom. Izmereno na test-ploči sa kalibracijom Seek Scan; nije mereno na HT-18.',
  'patchEffect.shutterLess': 'Kalibracije zatvaračem dolaze nešto ređe (posle 49/113/177/273 snimka umesto 33/97/161/257; npr. na svakih 4,45 s umesto 3,82 s pri 25 fps u prvim minutima).',
  'patchEffect.fetchWindow': 'Aplikacija ima manje vremena da preuzme svaki kadar (oko 7 ms umesto oko 15 ms), pa zauzet telefon ili računar gubi nešto više kadrova (na test Mac-u 5–9 od 800).',
  'patchEffect.oneCapture': 'Jedna slika više po temperaturnom kadru; temperature malo šumovitije (original već koristi jedan snimak za većinu piksela).',
  'patchNote.sdk1412': 'Na pravoj HT-18 SDK uzima svaku temperaturu iz temperaturnih kadrova (njeno fabričko podešavanje u flash memoriji na 0x14020440 je 5).',
  'patchStatus.unavailable': 'Još nije dostupno',
  'patchStatus.both': 'Testirano u emulatoru i na kameri ({camera})',
  'patchStatus.emulator': 'Testirano u emulatoru, još ne na kameri',
  'patchStatus.camera': 'Testirano na kameri ({camera})',
  'patchStatus.untested': 'Još nije testirano',
} as const satisfies Translation<'core', 'sr'>;
