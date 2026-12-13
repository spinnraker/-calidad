// App state shared by every module (S), and saving it on this device: your
// targets, and the meal you last looked at today.

import * as E from '../engine/index.js';
import { STORE } from './base.js';

export const S = {
  settings: { ...E.DEFAULT_SETTINGS },
  tab: E.slotForHour(new Date().getHours()), // breakfast … post, or 'basics'
  sheet: null,      // the open sheet: { type: 'meal', id } or { type: 'settings' }
  opener: null,     // what had focus before it opened
  swReg: null,      // the service worker registration
  update: '',       // what Check for updates last said
  lastChecked: null, // when the app last checked for a new version
  toasting: false,  // a toast is on screen
};

const TABS = [...E.SLOT_ORDER, 'basics'];

export function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || '{}');
    S.settings = E.normalizeSettings(saved.settings);
    // A meal you picked earlier today wins; otherwise go by the time of day.
    if (TABS.includes(saved.tab) && saved.day === new Date().toDateString()) S.tab = saved.tab;
  } catch (e) { /* storage unavailable or unreadable: defaults */ }
}

export function save() {
  try {
    localStorage.setItem(STORE, JSON.stringify({ settings: S.settings, tab: S.tab, day: new Date().toDateString() }));
  } catch (e) { /* storage unavailable */ }
}
