import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import * as E from '../src/engine/index.js';

const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '..');
const SLOT_IDS = Object.keys(E.SLOTS);
// A Wednesday and the Monday that starts its week.
const WED = '2026-12-16';
const MON = '2026-12-14';

const withWeight = (kg = 60) => {
  const st = E.freshState();
  st.settings.weightKg = kg;
  return st;
};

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
  const banned = /wheat|barley|rye|spelt|farro|bulgur|couscous|seitan|semolina|tofu|chicken|turkey|beef|pork|bacon|ham\b|lamb|sausage/i;
  for (const [id, food] of Object.entries(E.FOODS)) assert.doesNotMatch(`${id} ${food.name} ${food.portion}`, banned, id);
  for (const meal of E.MEALS) assert.doesNotMatch(`${meal.name} ${meal.extras} ${meal.how}`, banned, meal.id);
  // Bread and pasta only in their gluten-free forms.
  for (const food of Object.values(E.FOODS)) {
    if (/bread/i.test(food.name)) assert.match(food.name, /gluten-free/i);
    if (/pasta/i.test(food.name)) assert.match(food.name, /lentil|chickpea/i);
    if (/oat/i.test(food.name)) assert.match(food.name, /certified GF/i);
  }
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
  for (const meal of E.MEALS) {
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

// ---------- targets and the day ----------

test('protein target comes from weight, and training days add a little', () => {
  const st = withWeight(60).settings;
  assert.equal(E.targets(st, 'rest').protein, 108); // 60 × 1.8
  assert.equal(E.targets(st, 'morning').protein, 120); // 60 × 2.0
  st.proteinPerKg = 2.2;
  assert.equal(E.targets(st, 'evening').protein, 132, 'capped at 2.2 g/kg');
  assert.equal(E.targets(E.freshState().settings, 'rest').protein, null);
});

test('training days change the meals of the day', () => {
  assert.deepEqual(E.slotsFor('rest').map((s) => s.id), ['breakfast', 'lunch', 'snack', 'dinner']);
  assert.deepEqual(E.slotsFor('morning').map((s) => s.id), ['pre', 'post', 'lunch', 'snack', 'dinner']);
  assert.deepEqual(E.slotsFor('evening').map((s) => s.id), ['breakfast', 'lunch', 'pre', 'post']);
  const st = E.freshState();
  st.settings.trainDays = [2];
  st.settings.trainTime = 'evening';
  assert.equal(E.trainingFor(st, WED), 'evening');
  assert.equal(E.trainingFor(st, MON), 'rest');
  st.days[WED] = { training: 'rest' };
  assert.equal(E.trainingFor(st, WED), 'rest', 'a day you set wins');
});

test('after training can be a full meal it stands in for', () => {
  const post = E.candidates({ id: 'post', as: 'dinner' });
  assert.ok(post.some((m) => m.id === 'salmon-brussels-quinoa'));
  assert.ok(post.some((m) => m.id === 'whey-shake'));
  assert.ok(post.every((m) => E.TOTALS[m.id].protein >= 25));
  assert.ok(!E.candidates({ id: 'pre', as: 'snack' }).some((m) => m.id === 'edamame-snack'), 'before training stays light');
});

test('day totals and fatty fish for the week add up from picks', () => {
  const st = withWeight();
  st.days[MON] = { picks: { dinner: 'salmon-tacos' } };
  st.days[WED] = { picks: { breakfast: 'oats-whey', lunch: 'sardine-bean-salad' } };
  st.days['2026-12-13'] = { picks: { dinner: 'trout-sheet-pan' } }; // the Sunday before: last week
  const t = E.dayTotals(st, WED);
  assert.equal(t.protein, 34 + 32);
  assert.equal(E.weekFish(st, WED), 2);
  assert.equal(E.weekFish(st, WED, 'lunch'), 1, 'leaving out the meal being chosen');
});

// ---------- ideas ----------

test('ideas fit the slot and close the day’s gaps', () => {
  const st = withWeight();
  const ideas = E.ideasFor(st, WED, { id: 'breakfast' });
  assert.ok(ideas.length >= 8);
  assert.ok(ideas.every((x) => x.meal.slots.includes('breakfast')));
  // Order is stable for a day.
  assert.deepEqual(E.ideasFor(st, WED, { id: 'breakfast' }).map((x) => x.meal.id), ideas.map((x) => x.meal.id));
});

test('fatty fish moves up while the week is short, and not once it’s met', () => {
  const st = withWeight();
  const rank = () => E.ideasFor(st, WED, { id: 'dinner' }).slice(0, 5).filter((x) => x.totals.fish > 0).length;
  const short = rank();
  st.days[MON] = { picks: { lunch: 'salmon-bean-salad', dinner: 'salmon-tacos' } };
  const met = rank();
  assert.ok(short > met, `fish in top 5: ${short} short vs ${met} met`);
});

test('a day already heavy in sat fat steers away from more', () => {
  const st = withWeight();
  st.days[WED] = { picks: { breakfast: 'egg-white-toast', lunch: 'lentil-salmon-brussels', snack: 'apple-almonds-egg' } };
  const room = st.settings.satFatMax - E.dayTotals(st, WED).satFat;
  const top = E.ideasFor(st, WED, { id: 'dinner' })[0];
  assert.ok(top.totals.satFat <= room, `${top.meal.id} fits in ${room} g`);
});

test('a meal already picked today drops down the list for another slot', () => {
  const st = withWeight();
  const before = E.ideasFor(st, WED, { id: 'dinner' }).map((x) => x.meal.id);
  st.days[WED] = { picks: { lunch: before[0] } };
  assert.notEqual(E.ideasFor(st, WED, { id: 'dinner' })[0].meal.id, before[0]);
});

test('reasons explain the pick in words', () => {
  const st = withWeight();
  const r = E.reasonsFor(st, WED, 'dinner', 'salmon-brussels-quinoa');
  assert.ok(r.some((x) => /Fatty fish: 0 of 2/.test(x)));
});

// ---------- saved data ----------

test('saved data is checked on load; anything unreadable is skipped and counted', () => {
  const { state, dropped } = E.normalize({
    settings: { weightKg: 61.234, unit: 'kg', proteinPerKg: 9, satFatMax: 12, trainDays: [0, 2, 2, 9], trainTime: 'noon' },
    days: {
      [WED]: { training: 'evening', picks: { dinner: 'trout-sheet-pan', lunch: 'no-such-meal', brunch: 'oats-whey' } },
      'not-a-date': { picks: {} },
    },
    favorites: ['oats-whey', 'oats-whey', 'gone'],
  });
  assert.equal(state.settings.weightKg, 61.2);
  assert.equal(state.settings.unit, 'kg');
  assert.equal(state.settings.proteinPerKg, 2.2);
  assert.equal(state.settings.satFatMax, 12);
  assert.deepEqual(state.settings.trainDays, [0, 2]);
  assert.equal(state.settings.trainTime, 'morning');
  assert.deepEqual(state.days[WED], { training: 'evening', picks: { dinner: 'trout-sheet-pan' } });
  assert.deepEqual(state.favorites, ['oats-whey']);
  assert.equal(dropped, 4);
  assert.deepEqual(E.normalize(null).state, E.freshState());
});

// ---------- release ----------

test('the version agrees everywhere it appears', () => {
  assert.match(E.VERSION, /^\d+\.\d+\.\d+$/);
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
