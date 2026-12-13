// Today's targets, the day's meals, and which ideas fit best right now.

import { addDays, diffDays, weekday, weekStart } from './dates.js';
import { SCHEDULES, SLOTS } from './guide.js';
import { MEALS } from './meals.js';
import { MEAL_BY_ID, TOTALS, sumMeals } from './nutrition.js';

// ---------- targets ----------

export const LB_PER_KG = 2.20462;
/** Training days add this much protein per kg, up to the top of the range. */
export const TRAINING_BONUS = 0.2;
export const PROTEIN_MAX = 2.2;

export function proteinPerKg(settings, training) {
  const base = settings.proteinPerKg;
  return training && training !== 'rest' ? Math.min(PROTEIN_MAX, Math.round((base + TRAINING_BONUS) * 10) / 10) : base;
}

/** Today's targets. protein is null until a weight is set. */
export function targets(settings, training) {
  return {
    protein: settings.weightKg ? Math.round(settings.weightKg * proteinPerKg(settings, training)) : null,
    satFat: settings.satFatMax,
    solFiber: settings.solFiberMin,
    fish: settings.fishPerWeek,
  };
}

// ---------- the day ----------

/** Whether a day is a training day, and when: what you set for that day, else your usual schedule. */
export function trainingFor(state, key) {
  const d = state.days[key];
  if (d && d.training) return d.training;
  return state.settings.trainDays.includes(weekday(key)) ? state.settings.trainTime : 'rest';
}

export function slotsFor(training) {
  return SCHEDULES[training] || SCHEDULES.rest;
}

export function picksOf(state, key) {
  return (state.days[key] && state.days[key].picks) || {};
}

/** Totals of what you picked for a day. */
export function dayTotals(state, key, except) {
  const picks = picksOf(state, key);
  return sumMeals(Object.keys(picks).filter((s) => s !== except).map((s) => picks[s]));
}

/** Fatty fish servings picked this week (Monday to Sunday), optionally leaving one meal out. */
export function weekFish(state, key, except) {
  const start = weekStart(key);
  let n = 0;
  for (let i = 0; i < 7; i++) {
    const k = addDays(start, i);
    const picks = picksOf(state, k);
    for (const [slot, id] of Object.entries(picks)) {
      if (k === key && slot === except) continue;
      n += (TOTALS[id] && TOTALS[id].fish) || 0;
    }
  }
  return n;
}

/** Meals picked in the two days before this one, to keep some variety. */
export function recentMeals(state, key) {
  const out = new Set();
  for (const [k, d] of Object.entries(state.days)) {
    const back = diffDays(k, key);
    if (back >= 1 && back <= 2) Object.values(d.picks || {}).forEach((id) => out.add(id));
  }
  return out;
}

/** The meals that fit a slot: tagged for it, or (after training) a big-enough meal it stands in for. */
export function candidates(slot) {
  return MEALS.filter((meal) => {
    if (meal.slots.includes(slot.id)) return true;
    return slot.id === 'post' && slot.as && meal.slots.includes(slot.as) && TOTALS[meal.id].protein >= 25;
  });
}

// ---------- ranking ----------

/** A small, stable number per meal and day, so the order changes from day to day without jumping around. */
export function jitter(key, id) {
  let h = 2166136261;
  for (const c of `${key}:${id}`) h = Math.imul(h ^ c.charCodeAt(0), 16777619);
  return ((h >>> 0) % 1000) / 1000;
}

/**
 * Everything ranking needs for one slot on one day: the targets, what's
 * already picked (leaving this slot's pick out) and what's left to plan.
 */
export function context(state, key, slotId) {
  const training = trainingFor(state, key);
  const slots = slotsFor(training);
  const picks = picksOf(state, key);
  const open = slots.filter((s) => s.id === slotId || !picks[s.id]);
  return {
    key,
    slotId,
    settings: state.settings,
    target: targets(state.settings, training),
    totals: dayTotals(state, key, slotId),
    fishWeek: weekFish(state, key, slotId),
    openAims: open.reduce((n, s) => n + SLOTS[s.id].protein, 0),
    pickedToday: new Set(Object.entries(picks).filter(([s]) => s !== slotId).map(([, id]) => id)),
    recent: recentMeals(state, key),
    favorites: new Set(state.favorites),
  };
}

/** How well a meal fits right now (higher is better), and the reasons in words. */
export function score(meal, ctx) {
  const t = TOTALS[meal.id];
  const aimHere = SLOTS[ctx.slotId].protein;
  const share = aimHere / Math.max(aimHere, ctx.openAims);
  const reasons = [];

  // Protein: aim for this slot's share of what's left today.
  let aim = aimHere;
  if (ctx.target.protein) {
    const left = Math.max(0, ctx.target.protein - ctx.totals.protein);
    aim = Math.min(aimHere * 1.6, Math.max(aimHere * 0.6, left * share));
  }
  let s = t.protein >= aim ? 1 - (0.3 * (t.protein - aim)) / aim : t.protein / aim;
  if (ctx.slotId !== 'pre' && t.protein >= aim * 0.9) reasons.push(`${t.protein} g protein covers this meal’s share`);

  // Soluble fiber: count what closes today's gap (not before training: easier on the stomach).
  const fiberLeft = Math.max(0, ctx.target.solFiber - ctx.totals.solFiber);
  if (ctx.slotId !== 'pre') {
    s += Math.min(1, Math.min(t.solFiber, fiberLeft) / 4);
    if (fiberLeft > 0 && t.solFiber >= fiberLeft) reasons.push('Closes today’s soluble fiber gap');
    else if (t.solFiber >= 3) reasons.push(`High in soluble fiber (${t.solFiber} g)`);
  }

  // Sat fat: fine within this meal's share of the room left, costly past it.
  const room = Math.max(0, ctx.target.satFat - ctx.totals.satFat);
  const fair = Math.max(1, room * share);
  s -= 0.4 * Math.max(0, t.satFat - fair) + Math.max(0, t.satFat - room);
  if (t.satFat > room) reasons.push(`Goes over today’s sat-fat room (${room} g left)`);
  else if (t.satFat <= 1.5) reasons.push('Low in sat fat');

  // Fatty fish: a nudge while the week is short, a bigger one from Thursday.
  if (t.fish > 0 && ctx.fishWeek < ctx.target.fish) {
    s += 0.6 + (weekday(ctx.key) >= 3 ? 0.4 : 0);
    reasons.push(`Fatty fish: ${ctx.fishWeek} of ${ctx.target.fish} so far this week`);
  }

  if (ctx.favorites.has(meal.id)) { s += 0.3; reasons.push('A favorite'); }
  if (ctx.pickedToday.has(meal.id)) s -= 2;
  else if (ctx.recent.has(meal.id)) s -= 0.7;

  return { score: s + 0.25 * jitter(ctx.key, meal.id), reasons };
}

/** The ideas for one slot, best first. */
export function ideasFor(state, key, slot) {
  const ctx = context(state, key, slot.id);
  return candidates(slot)
    .map((meal) => ({ meal, totals: TOTALS[meal.id], ...score(meal, ctx) }))
    .sort((a, b) => b.score - a.score || a.meal.name.localeCompare(b.meal.name));
}

/** Reasons a meal fits a slot today, for the meal's detail. */
export function reasonsFor(state, key, slotId, mealId) {
  return score(MEAL_BY_ID[mealId], context(state, key, slotId)).reasons;
}
