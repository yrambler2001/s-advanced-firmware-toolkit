/**
 * Srpski (sr): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". Latin script (gajica), ekavian standard of Serbia. The reader is addressed formally with the plural imperative, buttons are in the singular imperative, as in seek's sr; „…“ go around button and tab names inside a sentence; numbers are grouped with a dot (65.536), the unit is joined with a no-break space (64 KB, 65.536 bajtova); the ellipsis is attached. Seek's words: firmver, butloder, slika, rezervna kopija, zakrpa, fleš memorija, ključ, kartica; key slots are "skladište" (seek's "slot" is a firmware bank); encode/decode are kodirati/dekodirati (not seek's dešifrovati); USB recovery is "USB oporavak" (the flash Restore is "vraćanje", as seek's restore). Names are declined (nom, gen, dat, acc, ins, loc); plural forms one, few, other.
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

const sr: Dictionary = {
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

export default sr;
