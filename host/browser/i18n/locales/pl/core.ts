/**
 * Namespace `core`, Polski (pl), translated from the English source: sentences that host/shared makes and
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
 *   device replied (the page shows the device's `error:…` replies as they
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
  'flash.address.invalid': 'Wpisz szesnastkowy offset lub adres pamięci flash.',
  /**
   * The user typed an address into the console (`read`, `crc`, `write`): flash is 4 MiB in 64 KiB blocks, so only multiples of 0x10000 are valid. Keep the hex values and "KiB" follows the units rule (KB).
   */
  'flash.address.range':
    'Użyj offsetu wyrównanego do 64 KB, od 0x000000 do 0x3f0000, albo odpowiadającego mu adresu we flash.',
  'flash.crcReply': 'Nieoczekiwana odpowiedź z CRC pamięci flash.',
  'flash.mapUnexpected': 'Nieoczekiwana mapa pamięci flash.',
  'flash.mapInvalid': 'Nieprawidłowa mapa pamięci flash.',

  /* ---- bootloader ---- */
  'bootloader.versionReply': 'Oczekiwano odpowiedzi z wersją bootloadera.',
  'bootloader.startUnconfirmed':
    'Nieoczekiwana odpowiedź. Start aplikacji nie został potwierdzony.',
  'app.versionReply': 'Oczekiwano odpowiedzi z wersją aplikacji.',

  /* ---- image: blocks, formats and destinations (images.ts, app.ts) ---- */
  /** `{target}` is a settings variant, in its label form ("Settings variant 1"). */
  'image.settingsBlock':
    'Dla {target:gen} wymagany jest blok 64 KB z {size} zakodowanymi bajtami i dopełnieniem 0xff.',
  'image.headerBlank': 'Nagłówek zakodowanego obrazu jest pusty.',
  'image.metadataMissing': 'Brak metadanych obrazu.',
  /** `{magic}` is the image's tag in the file ("CODE", "BOOT"). */
  'image.trailerExpected':
    'Dla tego obrazu oczekiwano znacznika końcowego {magic}. Sprawdź miejsce docelowe i plik.',
  'image.encodedExpected': 'Oczekiwano zakodowanego obrazu lub pełnego bloku 64 KB.',
  'image.destination': 'Wybierz miejsce docelowe zapisu.',
  'image.backupRequired': 'Zapis obrazu wymaga kopii zapasowej.',
  'image.fileSize': 'Wybierz plik o rozmiarze od 1 do 65 536 bajtów.',
  'image.format': 'Wybierz format wejściowy.',
  'image.type': 'Wybierz typ obrazu.',
  'image.encodeSize': 'Wybierz obraz o rozmiarze od 1 do 65 024 bajtów.',
  'image.variantSize': 'Wariant {variant} wymaga dokładnie {size} bajtów.',

  /* ---- usb: the USB stack and the shape of a reply (transport.ts, session.ts) ---- */
  'usb.disconnected': 'Urządzenie USB zostało odłączone.',
  'usb.timeout': 'Przekroczono czas transferu USB.',
  'usb.headerTooLong': 'Nagłówek USB jest za długi.',
  'usb.lineEnding': 'Oczekiwano zakończenia wiersza CRLF.',
  /** Technical: "vendor interface 0" and "bulk endpoints 01 and 81" are USB descriptor names: keep the numbers; translate the words. */
  'usb.interface': 'Oczekiwano interfejsu vendor 0 z punktami końcowymi bulk 01 i 81.',
  'usb.sessionStart': 'Nie udało się rozpocząć sesji USB.',
  /** The board and the page lost step with each other on USB. */
  'usb.sessionSync': 'Synchronizacja sesji USB nie powiodła się.',
  /** `{status}` is the WebUSB transfer status ("stall", "babble"): it stays English. */
  'usb.readFailed': 'Odczyt USB nie powiódł się: {status}.',
  'usb.uploadCancelled': 'Wysyłanie przez USB zostało anulowane.',
  'usb.writeFailed': 'Zapis USB nie powiódł się: {written} z {length} bajtów ({status}).',
  /** `{command}` is the command typed to the device ("read 14030000"): it stays English. */
  'usb.readTimeout': '{command}: przekroczono czas po {received} z {size} bajtów.',

  /* ---- command and download (session.ts) ---- */
  'command.singleLine': 'Użyj jednego wiersza o długości najwyżej 127 bajtów UTF-8.',
  /** A download from the device has no checksum, so the app on the device is too old: "0.5" is its version number. */
  'download.missingCrc':
    'Brak CRC32 transferu. Zaktualizuj aplikację na urządzeniu do wersji 0.5 lub nowszej.',
  'download.header': 'Nieoczekiwany rozmiar pobierania lub nagłówek CRC32.',
  'download.crcAt': 'Niezgodność CRC pod adresem 0x{addr}.',
  'download.crcFor': 'Niezgodność CRC dla {command}.',
  'download.readCommand': 'Oczekiwano polecenia odczytu.',
  'upload.command': 'Oczekiwano polecenia kodowania.',
  'upload.size': 'Nieoczekiwany rozmiar wysyłanych danych.',

  /* ---- write: one 64 KiB block (app.ts) ---- */
  'write.fileSize': 'Wybierz plik o rozmiarze dokładnie 65 536 bajtów.',
  /** The block the app is running from is never written. */
  'write.activeReadOnly': 'Blok działającej aplikacji jest tylko do odczytu.',
  'write.incomplete': 'Niepełny blok pamięci flash.',
  'write.disconnected': 'Urządzenie zostało odłączone przed zapisem.',
  /** The extra unlock a boot block needs did not work. */
  'write.unlockFailed': 'Nie udało się odblokować bloku startowego.',
  'write.notReady': 'Przed wysłaniem do pamięci flash oczekiwano „ready”.',
  'write.notAcknowledged': 'Nieoczekiwane potwierdzenie zapisu.',
  'write.uploadCrc':
    '0x{addr}: niezgodność CRC wysłanych danych przed wymazaniem. Potwierdź ponownie, aby spróbować jeszcze raz.',
  /**
   * The device did not confirm a write; `{error}` is the reason (a sentence of this namespace, or the browser's own English text). The hex values and CRC stay.
   */
  'write.unconfirmed':
    'Zapis pod adres 0x{addr} nie został potwierdzony. Zanim spróbujesz ponownie, sprawdź CRC {crc}. {error}',
  'write.verifyFailed':
    'Weryfikacja zapisu pamięci flash pod adresem 0x{addr} nie powiodła się: oczekiwano {crc}, otrzymano {actual}. Sprawdź blok i potwierdź, zanim spróbujesz ponownie.',
  'write.bootLayout': 'Nieoczekiwany układ łańcucha startowego. Zapis anulowany.',

  /* ---- restore: the whole flash (app.ts) ---- */
  'restore.fileSize':
    'Wybierz surowy obraz pamięci flash o rozmiarze dokładnie 4 MB (4 194 304 bajty).',
  'restore.incomplete': 'Niepełny obraz pamięci flash.',
  'restore.bootLayout': 'Nieoczekiwany układ łańcucha startowego.',
  /** `{index}` blocks of `{total}` were written and verified before the stop; `{error}` is the reason. */
  'restore.stopped':
    'Zatrzymano pod adresem 0x{addr} po zweryfikowaniu {index} z {total} bloków. {error}',

  /* ---- backup: the main bootloader's copy ---- */
  'backup.bootLayout': 'Nieoczekiwany układ łańcucha startowego. Tworzenie kopii anulowane.',
  'backup.headerBlank': 'Nagłówek głównego bootloadera jest pusty. Tworzenie kopii anulowane.',

  /* ---- patch: firmware patches (patches.ts, app.ts) ---- */
  'patch.bytes': 'Nieprawidłowe bajty łatki.',
  /** `{offset}` is a hex offset inside the firmware (keep it): the bytes there are not what the patch expects. */
  'patch.editMismatch': 'Niezgodność modyfikacji firmware pod {offset}. Nie podjęto próby zapisu.',
  'patch.decodedMismatch':
    'Zdekodowany firmware nie pasuje do obrazu pod adresem 0x{addr}. Łatanie wyłączone.',
  'patch.changed': 'Firmware zmienił się lub nie pasuje. Rozpoznaj go ponownie.',
  'patch.shaFailed': 'Wynik łatki nie przeszedł weryfikacji SHA-256. Nie podjęto próby zapisu.',
  'patch.changedBeforeBackup':
    'Firmware zmienił się przed wykonaniem kopii zapasowej. Rozpoznaj go ponownie.',
  'patch.changedDuringConfirm':
    'Firmware zmienił się podczas potwierdzania. Rozpoznaj go ponownie.',
  'patch.verifyFailed':
    'Weryfikacja firmware pod adresem 0x{addr} nie powiodła się. Sprawdź blok, zanim spróbujesz ponownie.',

  /* ---- settings ---- */
  'settings.empty': 'Blok ustawień jest pusty. Wariant bez zmian.',
  'settings.layout': 'Nierozpoznany układ ustawień. Wariant bez zmian.',
  'settings.select': 'Wybierz wariant ustawień.',

  /* ---- progress: the status line under a run ---- */
  'progress.readingBlock': 'Odczyt bloku {number} z {total} · 0x{addr}',
  'progress.writingBlock': 'Zapis bloku {number} z {total} · 0x{addr}',
  /** `{target}` is the image target inside a sentence ("firmware 1", "main bootloader"). */
  'progress.decoding': 'Dekodowanie {target:gen}…',
  'progress.decodingSettings': 'Dekodowanie ustawień…',

  /* ---- result: how a run ends, and the parts of a quick read that failed ---- */
  'result.cancelled': 'Anulowano. Nie zapisano żadnych bloków.',
  'result.skippedApp': 'Pominięto działającą aplikację pod adresem 0x{active}.',
  /** `{skipped}` is result.skippedApp. */
  'result.allMatch': 'Wszystkie pozostałe bloki już się zgadzają. {skipped}',
  /** The restore's result line: `{count}` of `{total}` blocks, then `{skipped}` (result.skippedApp, already in your language). */
  'result.written': 'Zapisano i zweryfikowano: {count} z {total} bloków. {skipped}',
  /** `{target}` is the label form ("Firmware 1", "Main bootloader"); `{error}` the reason the decode failed. */
  'read.failed': '{target}: {error}',
  'read.settingsFailed': 'Ustawienia: {error}',
  'read.plainAdded': 'Dodano obrazy dla zwykłego LPC4330 z firmware {version} (plain-lpc4330/ w pliku ZIP).',
  'read.plainUnknown': 'Brak obrazów dla zwykłego LPC4330: nieznany firmware.',
  'read.plainFailed': 'Nie utworzono obrazów dla zwykłego LPC4330. Zobacz notes.txt w pliku ZIP.',
  /* ---- firmware options (patches.ts) ---- */
  'patch.unavailable': 'Ten wariant nie jest jeszcze dostępny. Nic nie zapisano.',
  'patchOption.rate': 'Liczba klatek',
  'patchOption.tempEvery': 'Klatka temperatury co',
  'patchOption.tempFrom': 'Klatka temperatury z',
  'patchChoice.fps': '{value} kl./s',
  'patchChoice.seconds': '~{value} s',
  'patchChoice.oneCapture': '1 ujęcia',
  'patchChoice.captures': '{value} ujęć',
  'patchChoice.stock': 'oryginał: {choice}',
  'patchVariant.pick': '{option}: {choice}',
  'patchVariant.summary': '{picks}',
  'patchVariant.stock': 'Oryginalny firmware',
  'patchEffect.rate': 'Obraz co {ms} ms ({fps} na sekundę) między klatkami temperatury.',
  'patchEffect.rateOnly': 'Obraz co {ms} ms ({fps} na sekundę).',
  'patchEffect.temperature': 'Klatka temperatury co {seconds} s, z {captures} na każde {loop} ujęć. Nie jest wyświetlana: około {lost} obrazu na sekundę mniej.',
  'patchEffect.stockTiming': 'Oryginalny rytm ujęć: bez przesunięcia temperatury.',
  'patchEffect.offset3101': 'Temperatury wychodzą o około 0,9 °C wyższe niż z oryginałem. Zmierzono na jednej HT-201: przy krótszej przerwie przed każdym ujęciem odczyt własnej temperatury kamery wychodzi niższy. Nie wiadomo, który odczyt jest poprawny.',
  'patchEffect.offset141224': 'Temperatury wychodzą o około 0,4 °C wyższe niż z oryginałem. Zmierzono na płytce testowej z kalibracją Seek Scan; nie mierzono na HT-18.',
  'patchEffect.shutterLess': 'Kalibracje migawką zdarzają się nieco rzadziej (po 49/113/177/273 ujęciach zamiast 33/97/161/257; np. co 4,45 s zamiast 3,82 s przy 25 kl./s w pierwszych minutach).',
  'patchEffect.fetchWindow': 'Aplikacja ma mniej czasu na pobranie każdej klatki (około 7 ms zamiast około 15 ms), więc zajęty telefon lub komputer gubi nieco więcej klatek (na testowym Macu 5–9 na 800).',
  'patchEffect.oneCapture': 'O jeden obraz więcej na każdą klatkę temperatury; nieco bardziej zaszumione temperatury (oryginał i tak używa jednego ujęcia dla większości pikseli).',
  'patchNote.sdk1412': 'W prawdziwej HT-18 SDK bierze każdą temperaturę z klatek temperatury (jej ustawienie fabryczne we flash pod 0x14020440 to 5).',
  'patchStatus.unavailable': 'Jeszcze niedostępny',
  'patchStatus.both': 'Przetestowano w emulatorze i na kamerze ({camera})',
  'patchStatus.emulator': 'Przetestowano w emulatorze, jeszcze nie na kamerze',
  'patchStatus.camera': 'Przetestowano na kamerze ({camera})',
  'patchStatus.untested': 'Jeszcze nieprzetestowany',
} as const satisfies Translation<'core', 'pl'>;
