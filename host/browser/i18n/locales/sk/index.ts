/**
 * Slovak (sk): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed formally (vykanie) with the plural imperative, as in seek's sk; buttons are infinitives (Pripojiť zariadenie, Zrušiť); „…“ go around button and tab names inside a sentence; numbers are grouped with a no-break space (65 536) and joined to their unit (KB, MB, B) with one; a one-letter preposition or conjunction is joined to the next word with a no-break space; the ellipsis is attached. Names are declined (gen, dat, acc, ins, loc) as in Polish. Seek's words: firmvér, záloha, záplata, obraz, súbor, aplikácia, karta, pamäť flash; key slots are "úložisko" (seek's "slot" is a firmware bank); encode/decode are zakódovať/dekódovať (not seek's dešifrovať); USB recovery is "záchrana cez USB" (the flash Restore is "obnovenie", a different word),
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

const sk: Dictionary = {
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

export default sk;
