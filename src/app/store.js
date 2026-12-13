// App state shared by every module (S). Nothing needs saving: the app only
// remembers which meal you were looking at.

import * as E from '../engine/index.js';
import { STORE } from './base.js';

export const S = {
  tab: E.slotForHour(new Date().getHours()), // breakfast … post, or 'basics'
  sheet: null,      // the meal that's open, if any
  opener: null,     // what had focus before it opened
  swReg: null,      // the service worker registration
};

const TABS = [...E.SLOT_ORDER, 'basics'];

export function loadTab() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORE) || '{}');
    // A choice from earlier today wins; otherwise go by the time of day.
    if (TABS.includes(saved.tab) && saved.day === new Date().toDateString()) S.tab = saved.tab;
  } catch (e) { /* storage unavailable */ }
}

export function saveTab() {
  try { localStorage.setItem(STORE, JSON.stringify({ tab: S.tab, day: new Date().toDateString() })); } catch (e) { /* storage unavailable */ }
}
