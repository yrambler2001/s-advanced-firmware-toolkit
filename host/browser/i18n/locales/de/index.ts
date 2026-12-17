/**
 * Deutsch (de): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed with "Sie"; German quotation marks („…“) go around button and tab names inside a sentence, as in seek's de. Key slots are "Schlüsselplatz" (seek's "Slot" is a firmware bank), encode/decode are kodieren/dekodieren, the app is "App". Names carry their article in the case forms; the plain name has none.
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

const de: Dictionary = {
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

export default de;
