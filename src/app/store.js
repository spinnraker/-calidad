// App state shared by every module (S), and saving it to the device.

import * as E from '../engine/index.js';
import { STORE } from './base.js';

/** Everything that changes while the app runs, in one place. main.js fills in `state` on start. */
export const S = {
  state: null,      // the saved data: settings, days, favorites
  view: 'today',    // the tab on screen: today, ideas, guide
  sheet: null,      // the full-screen sheet that's open, if any
  opener: null,     // what had focus before the sheet opened
  lastToday: '',    // to notice midnight
  more: {},         // slot id → how many "More ideas" taps today
  filter: { slot: 'all', q: '', fish: false, fav: false, fiber: false }, // the Ideas tab
  toasting: false,  // a toast is on screen
  swReg: null,      // the service worker registration
  updateReady: false,
};

// ---------- storage ----------

export function load() {
  let raw = null;
  try {
    raw = localStorage.getItem(STORE);
    if (raw) {
      const { state: s, dropped } = E.normalize(JSON.parse(raw));
      if (dropped) localStorage.setItem(`${STORE}:unreadable:${Date.now()}`, raw);
      return s;
    }
  } catch (e) {
    // Unreadable data: keep a copy instead of overwriting it on the next save.
    try { if (raw) localStorage.setItem(`${STORE}:unreadable:${Date.now()}`, raw); } catch (e2) { /* storage unavailable */ }
  }
  return E.freshState();
}

export function save() {
  try { localStorage.setItem(STORE, JSON.stringify(S.state)); } catch (e) { /* storage unavailable */ }
}
