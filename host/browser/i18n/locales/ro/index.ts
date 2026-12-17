/**
 * Romanian (ro): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed with the polite imperative (Alegeți, Folosiți) as in seek's ro; buttons are nouns (Conectare dispozitiv, Citire, Scriere), and „…” go around button and tab names inside a sentence; the comma-below letters ș ț; numbers are grouped with a dot (65.536) and, from 20 up, take "de" before a noun (65.536 de octeți); units are KB/MB/B with a no-break space; the ellipsis is attached. Names carry their article (firmware-ul 1, bootloader-ul principal) and the genitive-dative (firmware-ului 1); buttons use the bare in-sentence name (Scriere firmware 1). Key slots are "compartiment" (seek's "slot" is a firmware bank); encode/decode are codificare/decodificare (not seek's decriptare); USB recovery is "recuperare prin USB", the flash Restore "restaurare".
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

const ro: Dictionary = {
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

export default ro;
