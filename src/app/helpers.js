// Small helpers: dates, escaping, numbers.

import * as E from '../engine/index.js';

export function today() { return E.toKey(new Date()); }

export function esc(s) {
  return String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;',
  })[c]);
}

export function plural(n, word) { return `${n} ${word}${n === 1 ? '' : 's'}`; }

export function longDate(key) {
  return E.fromKey(key).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' });
}

/** "1", "½", "1½": for fish servings. */
export function servings(n) { return E.fraction(n); }

/** One line of numbers for a meal. */
export function numbers(t) {
  const fish = t.fish ? ` · fish ${servings(t.fish)}` : '';
  return `${t.protein} g protein · ${t.satFat} g sat fat · ${t.solFiber} g soluble fiber${fish}`;
}

/** Weight as typed and shown, in the unit you picked. */
export function shownWeight(settings) {
  if (!settings.weightKg) return '';
  return settings.unit === 'kg' ? String(settings.weightKg) : String(Math.round(settings.weightKg * E.LB_PER_KG));
}
