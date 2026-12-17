/**
 * Українська (uk): every namespace, translated from ../en. Loaded on demand (its own chunk) when the
 * reader picks it. See ../../README.md, "How to add a language". The reader is addressed with the polite plural imperative, as in seek's uk; «…» go around button and tab names inside a sentence; the apostrophe is ’ (U+2019). Key slots are "комірка" (seek's "слот" is a firmware bank), the app is "застосунок", the bootloader "завантажувач".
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

const uk: Dictionary = {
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

export default uk;
