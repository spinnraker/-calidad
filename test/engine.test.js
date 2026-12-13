import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from '../src/engine/index.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SLOT_IDS = Object.keys(E.SLOTS);
// ---------- the database ----------

test('every meal is built only from foods in the table, with sensible amounts', () => {
  const ids = new Set();
  for (const meal of E.MEALS) {
    assert.ok(!ids.has(meal.id), `duplicate meal id ${meal.id}`);
    ids.add(meal.id);
    assert.ok(meal.name && meal.how, `${meal.id} needs a name and how-to`);
    assert.ok(meal.slots.length && meal.slots.every((s) => SLOT_IDS.includes(s)), `${meal.id} slots`);
    for (const [food, qty] of meal.items) {
      assert.ok(E.FOODS[food], `${meal.id}: unknown food ${food}`);
      assert.ok(qty > 0 && qty <= 3, `${meal.id}: ${food} × ${qty}`);
    }
  }
});

test('everything is gluten-free and pescatarian, with no tofu', () => {
  const banned = /wheat|barley|\brye\b|spelt|farro|bulgur|couscous|seitan|semolina|tempeh|malt|miso|soy sauce|teriyaki|hoisin|panko|crumb|cracker|granola|pretzel|flour|bouillon|tofu|chicken|turkey|beef|pork|bacon|ham\b|lamb|sausage/i;
  for (const [id, food] of Object.entries(E.FOODS)) assert.doesNotMatch(`${id} ${food.name} ${food.portion}`, banned, id);
  for (const meal of E.MEALS) assert.doesNotMatch(`${meal.name} ${meal.extras} ${meal.how}`, banned, meal.id);
  // Bread and pasta only in their gluten-free forms.
  for (const food of Object.values(E.FOODS)) {
    if (/bread/i.test(food.name)) assert.match(food.name, /gluten-free/i);
    if (/pasta/i.test(food.name)) assert.match(food.name, /lentil|chickpea/i);
    if (/oat/i.test(food.name)) assert.match(food.name, /certified GF/i);
  }
  // Foods some brands make with gluten are flagged, so each meal says to buy them labelled gluten-free.
  const risky = /oat|bread|pasta|tortilla|rice cake|whey|soy milk|powder|roasted|sauce|salsa/i;
  for (const [id, food] of Object.entries(E.FOODS)) {
    if (risky.test(food.name) && id !== 'vega' && id !== 'collagen') assert.equal(food.label, true, id);
  }
  // Broth and baking powder in the extras must say gluten-free.
  for (const meal of E.MEALS) {
    assert.doesNotMatch(meal.extras, /chili powder|curry powder|seasoning|spice blend/i, `${meal.id}: spice blends can hide wheat`);
    for (const word of ['broth', 'baking powder']) {
      if (meal.extras.includes(word)) assert.match(meal.extras, new RegExp(`gluten-free ${word}`), meal.id);
    }
  }
  assert.deepEqual(E.glutenLabels(E.MEAL_BY_ID['shrimp-tacos']), ['Corn tortillas (100% corn)', 'Salsa']);
});

test('the library covers every meal of the day', () => {
  const count = (slot) => E.MEALS.filter((m) => m.slots.includes(slot)).length;
  assert.ok(count('breakfast') >= 8);
  assert.ok(count('lunch') >= 10);
  assert.ok(count('dinner') >= 12);
  assert.ok(count('snack') >= 8);
  assert.ok(count('pre') >= 5);
  assert.ok(count('post') >= 5);
  assert.ok(E.MEALS.filter((m) => E.TOTALS[m.id].fish >= 1).length >= 8, 'plenty of fatty fish meals');
});

test('main meals bring real protein; before-training meals stay light', () => {
  // Your own meals are kept exactly as you make them.
  for (const meal of E.MEALS.filter((x) => !x.mine)) {
    const t = E.TOTALS[meal.id];
    if (meal.slots.some((s) => ['breakfast', 'lunch', 'dinner', 'post'].includes(s))) {
      assert.ok(t.protein >= 25, `${meal.id}: ${t.protein} g protein`);
    }
    if (meal.slots.includes('pre')) {
      assert.ok(t.protein <= 20 && t.satFat <= 1.5 && t.solFiber <= 2, `${meal.id} should be light`);
    }
    assert.ok(t.satFat <= 5, `${meal.id}: ${t.satFat} g sat fat`);
  }
});

test('a meal adds up from its foods', () => {
  const t = E.TOTALS['oats-whey'];
  // oats 5 + flax 1.3 + ½ cup berries 0.5 + walnuts 2.3 + whey 25
  assert.equal(t.protein, 34);
  assert.equal(t.solFiber, 6.5);
  assert.equal(t.fish, 0);
  assert.equal(E.TOTALS['salmon-brussels-quinoa'].fish, 1);
  assert.equal(E.TOTALS['smoked-salmon-toast'].fish, 0.5);
  assert.equal(E.TOTALS['tuna-bean-salad'].fish, 0, 'light tuna isn’t a fatty fish');
});

test('amounts read naturally', () => {
  assert.equal(E.amount(['oats', 1]), '½ cup dry (40 g)');
  assert.equal(E.amount(['blackBeans', 2]), '2 × ½ cup cooked');
  assert.equal(E.amount(['lentils', 1.5]), '1½ × ½ cup cooked');
  assert.equal(E.amount(['whites', 1.5, '5 large']), '5 large');
  assert.equal(E.fraction(0.5), '½');
});

test('high sat fat foods in a meal are pointed out', () => {
  assert.deepEqual(E.highSatItems(E.MEAL_BY_ID['mackerel-lentils']).map((x) => x.id), ['mackerel']);
  assert.deepEqual(E.highSatItems(E.MEAL_BY_ID['oats-whey']), []);
});

test('fiber boosters are the richest sources, best first', () => {
  const b = E.fiberBoosters();
  assert.equal(b[0].id, 'psyllium');
  for (let i = 1; i < b.length; i++) assert.ok(b[i - 1].solFiber >= b[i].solFiber);
});

// ---------- the screen ----------

test('your morning shake comes first for breakfast and before training', () => {
  const t = E.TOTALS['morning-shake'];
  assert.equal(E.mealsFor('breakfast')[0].id, 'morning-shake');
  assert.equal(E.mealsFor('pre')[0].id, 'morning-shake');
  assert.ok(t.protein >= 44 && t.protein <= 48, `${t.protein} g protein, about what your tracker shows`);
  assert.ok(t.satFat <= 2);
});

test('every meal button has a guide and ideas', () => {
  assert.deepEqual([...E.SLOT_ORDER].sort(), SLOT_IDS.slice().sort());
  for (const slot of E.SLOT_ORDER) {
    const g = E.SLOTS[slot];
    assert.ok(g.label && g.aim && g.tips.length >= 2, slot);
    assert.ok(E.mealsFor(slot).length >= 5, `${slot} needs ideas`);
  }
});

test('the app opens on the meal for the time of day', () => {
  assert.equal(E.slotForHour(7), 'breakfast');
  assert.equal(E.slotForHour(12), 'lunch');
  assert.equal(E.slotForHour(16), 'snack');
  assert.equal(E.slotForHour(19), 'dinner');
});

test('ideas are described in plain words', () => {
  assert.deepEqual(E.tags(E.TOTALS['salmon-brussels-quinoa']), ['fatty fish', 'high fiber', 'higher sat fat']);
  assert.deepEqual(E.tags(E.TOTALS['oats-whey']), ['high fiber']);
  assert.deepEqual(E.tags(E.TOTALS['smoked-salmon-toast']), ['some fatty fish']);
  assert.deepEqual(E.tags(E.TOTALS['whey-shake']), ['low sat fat']);
});

test('the daily basics cover every target, with your numbers', () => {
  const def = E.basics(E.normalizeSettings({}));
  assert.deepEqual(def.map(([t]) => t), ['Protein', 'Saturated fat', 'Soluble fiber', 'Fatty fish', 'Training']);
  assert.equal(def[0][1], '1.8 g per kg a day');
  assert.equal(def[1][1], '13 g or less a day');
  const mine = E.basics(E.normalizeSettings({ weightKg: 60, satFatMax: 12, solFiberMin: 12, fishPerWeek: 3 }));
  assert.equal(mine[0][1], '108 g a day (1.8 g/kg)');
  assert.match(mine[0][2], /about 25 g every/);
  assert.equal(mine[1][1], '12 g or less a day');
  assert.equal(mine[2][1], '12 g or more a day');
  assert.equal(mine[3][1], '3 servings a week');
  assert.ok(E.SWAPS.length >= 8);
});

// ---------- settings ----------

test('settings are checked on load: anything odd falls back to its default', () => {
  assert.deepEqual(E.normalizeSettings(null), E.DEFAULT_SETTINGS);
  const s = E.normalizeSettings({ weightKg: 61.234, unit: 'kg', proteinPerKg: 9, satFatMax: 12.4, solFiberMin: 'x', fishPerWeek: 0 });
  assert.deepEqual(s, { weightKg: 61.2, unit: 'kg', proteinPerKg: 2.2, satFatMax: 12, solFiberMin: 10, fishPerWeek: 1 });
  assert.equal(E.normalizeSettings({ weightKg: 5 }).weightKg, null);
  assert.equal(E.normalizeSettings({ proteinPerKg: 1.7000000001 }).proteinPerKg, 1.7);
});

test('weight is typed in your unit and kept in kg', () => {
  assert.equal(E.parseWeight('132', 'lb'), 59.9);
  assert.equal(E.parseWeight('60,5', 'kg'), 60.5);
  assert.equal(E.parseWeight('', 'lb'), null);
  assert.equal(E.parseWeight('12', 'kg'), null);
  assert.equal(E.shownWeight({ weightKg: 59.9, unit: 'lb' }), '132');
  assert.equal(E.shownWeight({ weightKg: 59.9, unit: 'kg' }), '59.9');
});

// ---------- release ----------

test('the version agrees everywhere it appears', () => {
  assert.match(E.VERSION, /^\d+\.\d+\.\d+$/);
  assert.match(E.RELEASED, /^\d{4}-\d{2}-\d{2}$/);
  assert.equal(E.fromRelease('2026-12-13'), 'December 13, 2026');
  assert.equal(JSON.parse(fs.readFileSync(path.join(root, 'package.json'), 'utf8')).version, E.VERSION, 'package.json');
  assert.ok(fs.readFileSync(path.join(root, 'sw.js'), 'utf8').includes(`const CACHE = 'calidad-${E.VERSION}'`), 'sw.js CACHE');
  assert.ok(fs.readFileSync(path.join(root, 'CHANGELOG.md'), 'utf8').includes(`**${E.VERSION}**`), 'CHANGELOG.md');
});

test('every app and engine module is in the offline cache list, and nothing else', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  for (const dir of ['src/engine', 'src/app']) {
    for (const f of fs.readdirSync(path.join(root, dir)).filter((x) => x.endsWith('.js'))) {
      assert.ok(sw.includes(`'${dir}/${f}'`), `${dir}/${f} missing from sw.js FILES`);
    }
  }
  const listed = [...sw.matchAll(/^  '([^']+)',$/gm)].map((m) => m[1]).filter((f) => f !== './');
  for (const f of listed) assert.ok(fs.existsSync(path.join(root, f)), `${f} is listed in sw.js but doesn't exist`);
});

test('the app updates itself: network first, no update banner', () => {
  const sw = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
  assert.match(sw, /fetch\(e\.request, \{ cache: 'no-cache' \}\)/, 'files come from the network first');
  assert.match(sw, /skipWaiting\(\)/);
  assert.match(sw, /clients\.claim\(\)/);
  const up = fs.readFileSync(path.join(root, 'src/app/updates.js'), 'utf8');
  assert.match(up, /updateViaCache: 'none'/, 'sw.js is checked on the server, not from a cache');
  assert.match(up, /location\.reload\(\)/, 'reloads into a new version by itself');
});
