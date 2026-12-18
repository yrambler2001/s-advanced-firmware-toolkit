/**
 * Namespace `app`, Polski (pl), translated from the English source: the shell.
 *
 * Owner: phase 1. Covers main.tsx (App, the header, the connection guide, the status line, the
 * connect button, the notice's container, the tab names, the USB console panel's labels and the
 * confirm dialog's own words) and components/LanguageSwitch.tsx. The sentences inside the tabs
 * and the messages the session makes belong to the tab namespaces and `shared`.
 *
 * For translators: see the header of common.ts for the words used all over the page (key slots 1 and 2 are
 * not firmware slots; image targets; flash block; encode and decode). The six tab names are the labels
 * of one row of buttons that has to fit a 360 px wide phone: keep them as short as the English.
 */

import type { Translation } from '../../types';

export default {
  'usbTest.label': "Test USB",
  'usbTest.disconnectFirst': "Przed uruchomieniem testu USB rozłącz urządzenie",
  'usbTest.description': "Wybierz urządzenie i uruchom test USB z ustawieniami domyślnymi",
  'usbTest.selectDevice': "Wybierz urządzenie",
  'usbTest.activity': "Testowanie USB",
  /* ---- header ---- */
  /** The browser tab's title. `app` is the app's own name: keep it, and keep the "·". The words after it are `header.subtitle`. */
  documentTitle: 'app · Konsola urządzenia',
  /** The words after the app name in the header (hidden on a narrow screen). Short. */
  'header.subtitle': 'Konsola urządzenia',
  /** `{author}` is the author's name, yrambler2001: keep it as it is. */
  'header.byline': 'autor: {author}',
  /**
   * Button in the header (book icon and this label): opens the connection guide dialog (`guide.title`). Length-sensitive: on a phone it shares the header row with the language switcher.
   */
  'header.guide': 'Instrukcja połączenia',
  'header.github': 'Toolkit w serwisie GitHub',

  /* Connection walkthrough and platform support. */
  "platform.windowsModes": "System Windows może potrzebować sterownika WinUSB dla każdego trybu urządzenia: oryginalnej kamery, programu ładującego (cafe:4101) i aplikacji (cafe:4111). Powtórz kroki Zadig, gdy pojawi się każdy tryb.",
  "guide.title": "Instrukcja połączenia",
  "guide.github": "Więcej informacji i filmy na GitHubie",
  "guide.retry": "Test może zakończyć się niepowodzeniem, gdy urządzenie zresetuje się podczas uzgadniania i powróci do poprzedniego oprogramowania. Ponowne próby są automatyczne. Jeśli nadal się nie powiedzie, powtórz test; podłącz ponownie lub wyłącz zasilanie urządzenia, jeśli nie ma go już na liście.",
  "guide.step1": "Kliknij {test} i wybierz urządzenie. Jeśli pojawi się {select}, kliknij go i wybierz urządzenie ponownie po każdym zresetowaniu lub ponownej próbie.",
  "guide.step2": "Kliknij {connect} i wybierz program ładujący (cafe:4101). Otwórz {bootloader}, kliknij {start} i potwierdź.",
  "guide.step3": "Poczekaj na powrót USB, kliknij {connect} i wybierz aplikację (cafe:4111). Na tym etapie włączony jest JTAG/SWD.",
  "guide.step4": "Kliknij {read}, aby pobrać migawkę ZIP.",
  "guide.step5": "Otwórz {tab}, kliknij {identify}, następnie kliknij {patch} w pasującym wierszu oprogramowania sprzętowego i potwierdź. Kliknij {unpatch}, aby przywrócić standardowe oprogramowanie sprzętowe.",
  "platform.browser": "Odczyt kamery wymaga WebUSB w obsługiwanej przeglądarce. Zamknij innych klientów USB; tylko jeden może się połączyć na raz.",
  "platform.ios": "Przeglądarki na iPhonie i iPadzie nie obsługują WebUSB, dlatego do podłączenia aparatu użyj obsługiwanej przeglądarki na komputerze lub Chrome na Androidzie.",
  "guide.close": "Rozumiem",
  "platform.title": "Uwagi dotyczące platform",
  "platform.macos": "Działa od razu w Chrome, Edge lub dowolnej przeglądarce opartej na Chromium. Bez instalowania sterownika i bez uprawnień administratora. Najpierw zamknij każdy inny program, który już komunikuje się z kamerą — interfejs USB może naraz zajmować tylko jeden proces.",
  "platform.linux.access": "Nadaj swojemu użytkownikowi dostęp do urządzenia, a potem odłącz je i podłącz ponownie:",
  "platform.linux.sandbox": "Wersje Chromium ze Snap i Flatpak często są odcięte piaskownicą od surowych urządzeń USB; niezawodna jest wersja `.deb` lub `.rpm`.",
  "platform.windows": "Windows wymaga, aby do kamery był przypisany sterownik WinUSB, zanim jakakolwiek przeglądarka będzie mogła się z nią połączyć. Podłącz kamerę i otwórz program <zadig>Zadig</zadig>. Zaznacz *Options → List All Devices* i odznacz *Options → Ignore Hubs or Composite Parents*. Wybierz własną pozycję kamery: tę, która kończy się na **(Composite Parent)**, jeśli taka jest, na przykład `PIR206 Thermal Camera (Composite Parent)`, a jeśli jej nie ma, pozycję nazwaną tak jak Twoja kamera, na przykład `CompactPRO FF`. Nie wybieraj pozycji kończącej się na *(Interface N)*, takiej jak `com.thermal.pir206.1 (Interface 1)`, ani `iAP Interface`. Wybierz **WinUSB** i kliknij **Replace Driver**, potem odłącz i ponownie podłącz kamerę i przeładuj stronę. Przetestowano z WinUSB 4.0.0 i 6.1.7600. Aby oddać kamerę oprogramowaniu producenta, odinstaluj ją w Menedżerze urządzeń z opcją *Usuń sterownik*, a potem podłącz ponownie.",
  "platform.android": "Działa w Chrome na Androidzie z kablem USB-OTG, o ile telefon może zasilać kamerę przez USB. Android przyznaje dostęp do USB we własnym oknie uprawnień. Pobrany plik trafia do folderu Pobrane jak każdy inny.",
  "platform.ios.name": "iPhone i iPad",

  /* ---- status line and connect button ---- */
  /**
   * The connection status, next to the chip name: one of four (`status.*`), shown as a small badge. Length-sensitive. This one: the USB bootloader is connected.
   */
  'status.bootloader': 'Bootloader połączony',
  /** The app is connected. Length-sensitive. */
  'status.connected': 'Połączono',
  /** Connecting is in progress. Length-sensitive. */
  'status.connecting': 'Łączenie…',
  /** Nothing is connected. Length-sensitive. */
  'status.disconnected': 'Rozłączono',
  /** Button: asks the browser to choose a USB device. Named word for word inside sentences (the guide, the Bootloader tab, the notices). Length-sensitive. */
  'connect.connect': 'Połącz urządzenie',
  /** Button, in the place of the connect button once a device is connected. Length-sensitive. */
  'connect.disconnect': 'Rozłącz',

  /* ---- tabs (the nav) ---- */
  /** Not visible: the screen-reader name of the row of six tabs. */
  'nav.label': 'Narzędzia',
  /** Not visible: the screen-reader name of the panel that holds the tabs and their controls. */
  'controls.label': 'Sterowanie urządzeniem',
  /**
   * Tab: quick console commands (ping, version, read the whole device into a ZIP) and device actions. Named inside sentences (`{commands}`), word for word. LENGTH-SENSITIVE: six tabs share one row on a 360 px wide phone.
   */
  'tab.commands': 'Polecenia',
  /** Tab: read, encode and write firmware and bootloader images. Length-sensitive tab name. */
  'tab.images': 'Obrazy',
  /** Tab: the device's settings block (detect the variant, read, encode, write). Length-sensitive tab name. */
  'tab.settings': 'Ustawienia',
  /**
   * Tab: the device's flash memory as raw 64 KiB blocks (read all, restore, read, check, replace a block). Named inside sentences (`{flash}`), word for word. Length-sensitive tab name.
   */
  'tab.flash': 'Flash',
  /** Tab: apply or remove a firmware patch (a noun or a verb, as short as the English). Length-sensitive tab name. */
  'tab.patch': 'Łatka',
  /**
   * Tab: the USB bootloader (connect it, start the installed app). Named inside sentences, word for word. Length-sensitive tab name.
   */
  'tab.bootloader': 'Bootloader',

  /* ---- USB console panel ---- */
  /** The USB console's name: its heading and its accessible label. The panel shows the USB traffic as log lines, which stay English. */
  'monitor.title': 'Konsola USB',
  /** Button: copies the log to the clipboard (tooltip and accessible name). */
  'monitor.copy': 'Kopiuj dziennik',
  /** Button: clears the log (tooltip and accessible name). */
  'monitor.clear': 'Wyczyść dziennik',
  /** Not visible: the screen-reader name of the command input. The commands typed there (`ping`, `flash-map`) are English names and stay. */
  'monitor.command': 'Polecenie',
  /** The placeholder of the command input (a hint inside the empty field). */
  'monitor.placeholder': 'Wpisz polecenie…',
  /** Button: sends the typed command (tooltip and accessible name). */
  'monitor.send': 'Wyślij polecenie',

  /* ---- confirm dialog ---- */
  /**
   * The confirm dialog's heading, a question. `{title}` is the action's name (the same words as the dialog's confirm button, e.g. "Write block", without the question mark): your question mark goes here (for example "¿{title}?").
   */
  'confirm.title': '{title}?',

  /* ---- language switch (LanguageSwitch.tsx) ---- */
  /** The language switcher's accessible name and tooltip. */
  'language.label': 'Język',
} as const satisfies Translation<'app', 'pl'>;
