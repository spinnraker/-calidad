// The saved data: defaults, and checking whatever is loaded or imported.

import { SCHEDULES } from './guide.js';
import { MEAL_BY_ID } from './nutrition.js';

// ---------- defaults ----------

export const DEFAULT_SETTINGS = {
  weightKg: null,     // body weight drives the protein target
  unit: 'lb',         // how weight is shown and typed
  proteinPerKg: 1.8,  // 1.4–2.2; training days add 0.2
  satFatMax: 13,      // g a day, a ceiling
  solFiberMin: 10,    // g a day, a floor
  fishPerWeek: 2,     // fatty fish servings
  trainDays: [],      // 0 = Monday … 6 = Sunday
  trainTime: 'morning',
};

export const LIMITS = {
  proteinPerKg: [1.4, 2.2, 0.1],
  satFatMax: [8, 20, 1],
  solFiberMin: [5, 20, 1],
  fishPerWeek: [1, 5, 1],
};

export function freshState() {
  return { v: 1, settings: { ...DEFAULT_SETTINGS }, days: {}, favorites: [] };
}

// ---------- loading ----------

const KEY = /^\d{4}-\d{2}-\d{2}$/;
const TIMES = ['morning', 'midday', 'evening'];

function clampTo(v, [lo, hi, step], fallback) {
  if (typeof v !== 'number' || !Number.isFinite(v)) return fallback;
  return Math.round(Math.min(hi, Math.max(lo, v)) / step) * step * 10 / 10;
}

/**
 * Clean saved or imported data. Anything unreadable falls back to a default;
 * dropped counts the records (days, picks, favorites) that had to be skipped.
 */
export function normalize(raw) {
  const out = freshState();
  let dropped = 0;
  if (!raw || typeof raw !== 'object') return { state: out, dropped: 0 };

  const s = raw.settings && typeof raw.settings === 'object' ? raw.settings : {};
  const set = out.settings;
  if (typeof s.weightKg === 'number' && s.weightKg >= 30 && s.weightKg <= 250) set.weightKg = Math.round(s.weightKg * 10) / 10;
  if (s.unit === 'kg' || s.unit === 'lb') set.unit = s.unit;
  for (const k of Object.keys(LIMITS)) set[k] = Number(clampTo(s[k], LIMITS[k], DEFAULT_SETTINGS[k]).toFixed(1));
  if (Array.isArray(s.trainDays)) set.trainDays = [...new Set(s.trainDays.filter((d) => Number.isInteger(d) && d >= 0 && d <= 6))].sort();
  if (TIMES.includes(s.trainTime)) set.trainTime = s.trainTime;

  const days = raw.days && typeof raw.days === 'object' ? raw.days : {};
  for (const [key, d] of Object.entries(days)) {
    if (!KEY.test(key) || !d || typeof d !== 'object') { dropped++; continue; }
    const day = {};
    if (d.training && SCHEDULES[d.training]) day.training = d.training;
    const picks = {};
    for (const [slot, id] of Object.entries(d.picks || {})) {
      if (MEAL_BY_ID[id] && ['breakfast', 'pre', 'post', 'lunch', 'snack', 'dinner'].includes(slot)) picks[slot] = id;
      else dropped++;
    }
    if (Object.keys(picks).length) day.picks = picks;
    if (day.training || day.picks) out.days[key] = day;
  }

  if (Array.isArray(raw.favorites)) {
    for (const id of raw.favorites) {
      if (MEAL_BY_ID[id]) { if (!out.favorites.includes(id)) out.favorites.push(id); }
      else dropped++;
    }
  }
  return { state: out, dropped };
}
