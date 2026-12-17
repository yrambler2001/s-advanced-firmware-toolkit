/**
 * Czech (cs): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed formally (vykání) with the plural imperative, as in seek's cs; buttons are infinitives (Připojit zařízení, Zrušit); „…“ go around button and tab names inside a sentence; numbers are grouped with a no-break space (65 536) and joined to their unit (KB, MB, B) with one; a one-letter preposition or conjunction is joined to the next word with a no-break space; the ellipsis is attached. Names are declined (gen, dat, acc, ins, loc) as in Polish. Seek's words: záloha, záplata, obraz, soubor, aplikace, karta, paměť flash; key slots are "úložiště" (seek's "slot" is a firmware bank); encode/decode are zakódovat/dekódovat (not seek's dešifrovat); USB recovery is "záchrana přes USB" (the flash Restore is "obnovení", a different word),
 */

import type { Dictionary } from '../../types';
import app from './app';
import bootloader from './bootloader';
import commands from './commands';
import common from './common';
import core from './core';
import flash from './flash';
import images from './images';
import patch from './patch';
import settings from './settings';
import shared from './shared';

const cs: Dictionary = {
  common,
  app,
  core,
  shared,
  commands,
  images,
  settings,
  flash,
  patch,
  bootloader,
};

export default cs;
