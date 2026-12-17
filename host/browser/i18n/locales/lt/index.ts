/**
 * Lietuvių (lt): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed with the polite plural imperative (Naudokite, as in seek's lt) in sentences and the infinitive on buttons (Prijungti įrenginį, Atšaukti); „…“ go around button and tab names inside a sentence; numbers are grouped with a no-break space (65 536) and joined to their unit (KB, MB, B) with one; the ellipsis is attached. Names are declined (nom, gen, dat, acc, ins, loc); "in" is the locative or "į" + the accusative. Seek's words: mikroprograma, paleidyklė, atsarginė kopija, atvaizdas, pataisa, flash, atkurti (flash Restore); key slots are "saugykla" (seek's "lizdas" is a firmware bank); encode/decode are koduoti/dekoduoti (not seek's iššifruoti); USB recovery is "USB gelbėjimo režimas" against the flash "atkūrimas".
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

const lt: Dictionary = {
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

export default lt;
