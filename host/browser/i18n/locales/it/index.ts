/**
 * Italiano (it): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed with "tu" and the imperative, as in seek's it; «…» go around button and tab names inside a sentence; numbers are grouped with a dot (65.536) and joined to their unit with a no-break space. Key slots are "alloggiamento" (seek's "slot" is a firmware bank); the app is "app"; encode/decode are codificare/decodificare (not seek's decifrare); USB recovery is "recupero USB", the flash Restore "ripristino".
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

const it: Dictionary = {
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

export default it;
