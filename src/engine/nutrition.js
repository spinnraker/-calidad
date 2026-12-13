// Adding up a meal: protein, saturated fat, soluble fiber, fatty fish.

import { FOODS } from './foods.js';
import { MEALS } from './meals.js';

// ---------- totals ----------

/** A fatty-fish serving is about 3 oz (85 g); half servings count too. */
export const FISH_SERVING_G = 85;
/** One food portion above this much sat fat gets pointed out. */
export const HIGH_SAT_ITEM = 3;

export const round1 = (n) => Math.round(n * 10) / 10;

/** "½ cup cooked", "2 × 1 cup cooked", or the label the meal gives it. */
export function amount([id, qty, label]) {
  if (label) return label;
  const p = FOODS[id].portion;
  if (qty === 1) return p;
  return `${fraction(qty)} × ${p}`;
}

export function fraction(q) {
  const whole = Math.floor(q);
  const rest = q - whole;
  const sym = [[0.25, '¼'], [0.33, '⅓'], [0.5, '½'], [0.66, '⅔'], [0.75, '¾']].find(([v]) => Math.abs(rest - v) < 0.02);
  if (rest < 0.02) return String(whole);
  if (sym) return whole ? `${whole}${sym[1]}` : sym[1];
  return String(round1(q));
}

export function mealTotals(meal) {
  let protein = 0;
  let satFat = 0;
  let solFiber = 0;
  let fishG = 0;
  for (const [id, qty] of meal.items) {
    const food = FOODS[id];
    protein += food.protein * qty;
    satFat += food.satFat * qty;
    solFiber += food.solFiber * qty;
    fishG += food.fish * qty;
  }
  return {
    protein: Math.round(protein),
    satFat: round1(satFat),
    solFiber: round1(solFiber),
    fish: Math.floor((fishG / FISH_SERVING_G) * 2) / 2,
  };
}

/** Foods in a meal that bring more than 3 g of sat fat on their own. */
export function highSatItems(meal) {
  return meal.items
    .filter(([id, qty]) => FOODS[id].satFat * qty > HIGH_SAT_ITEM)
    .map(([id, qty]) => ({ id, name: FOODS[id].name, satFat: round1(FOODS[id].satFat * qty) }));
}

// Every meal's totals, worked out once.
export const MEAL_BY_ID = Object.fromEntries(MEALS.map((meal) => [meal.id, meal]));
export const TOTALS = Object.fromEntries(MEALS.map((meal) => [meal.id, mealTotals(meal)]));

export function sumMeals(ids) {
  const t = { protein: 0, satFat: 0, solFiber: 0, fish: 0 };
  for (const id of ids) {
    const x = TOTALS[id];
    if (!x) continue;
    t.protein += x.protein;
    t.satFat += x.satFat;
    t.solFiber += x.solFiber;
    t.fish += x.fish;
  }
  return { protein: Math.round(t.protein), satFat: round1(t.satFat), solFiber: round1(t.solFiber), fish: t.fish };
}

/** Foods richest in soluble fiber, for the Guide: easy add-ons to any meal. */
export function fiberBoosters(n = 10) {
  return Object.entries(FOODS)
    .filter(([, food]) => food.solFiber >= 1.5)
    .sort((a, b) => b[1].solFiber - a[1].solFiber)
    .slice(0, n)
    .map(([id, food]) => ({ id, ...food }));
}

/** A few plain words about a meal, for the idea list. */
export function tags(t) {
  const out = [];
  if (t.fish >= 1) out.push('fatty fish');
  else if (t.fish > 0) out.push('some fatty fish');
  if (t.solFiber >= 3) out.push('high fiber');
  if (t.satFat <= 1.5) out.push('low sat fat');
  else if (t.satFat >= 3.5) out.push('higher sat fat');
  return out;
}

/** The ideas for one meal; meals you actually eat come first. */
export function mealsFor(slot) {
  const list = MEALS.filter((meal) => meal.slots.includes(slot));
  return [...list.filter((meal) => meal.mine), ...list.filter((meal) => !meal.mine)];
}

// Foods in a meal that are only gluten-free when the package says so.
export function glutenLabels(meal) {
  return [...new Set(meal.items.map(([id]) => FOODS[id]).filter((food) => food.label).map((food) => food.name))];
}
