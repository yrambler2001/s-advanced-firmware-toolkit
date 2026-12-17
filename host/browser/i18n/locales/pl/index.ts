/**
 * Polski (pl): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed in the second person singular with the imperative, as in seek's pl; Polish quotation marks („…”) go around button and tab names inside a sentence. Key slots are "gniazdo" (seek's "slot" is a firmware bank). Firmware is uninflected, so its case forms equal the plain form in lower case.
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

const pl: Dictionary = {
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

export default pl;
