// The three tabs: Today, Ideas and Guide.

import * as E from '../engine/index.js';
import { ICON, app } from './base.js';
import { esc, longDate, numbers, plural, servings, today } from './helpers.js';
import { S } from './store.js';

/** Ideas shown per meal before "More ideas". */
export const PER_SLOT = 3;

// ---------- main views ----------

export function render() {
  const t = today();
  const body = { today: todayView, ideas: ideasView, guide: guideView }[S.view](t);
  app.innerHTML = top() + body;
}

export function top() {
  const tab = (id, label) =>
    `<button class="tab" data-action="view" data-view="${id}" ${S.view === id ? 'aria-current="page"' : ''}>${label}</button>`;
  return `<header class="top">
    <nav class="tabs" aria-label="Sections">${tab('today', 'Today')}${tab('ideas', 'Ideas')}${tab('guide', 'Guide')}</nav>
    <button class="icon-btn" data-action="settings" aria-label="Settings">${ICON.more}</button>
  </header>`;
}

// ---------- Today ----------

function stat(value, label, of, frac) {
  const w = Math.max(0, Math.min(1, frac)) * 100;
  return `<div class="stat"><b>${value}</b><small>${label}${of}</small><div class="mini"><i style="width:${w}%"></i></div></div>`;
}

export function todayView(t) {
  const st = S.state;
  const training = E.trainingFor(st, t);
  const target = E.targets(st.settings, training);
  const tot = E.dayTotals(st, t);
  const fish = E.weekFish(st, t);
  const slots = E.slotsFor(training);
  const picks = E.picksOf(st, t);

  const protein = target.protein
    ? stat(tot.protein, 'Protein', ` of ${target.protein} g`, tot.protein / target.protein)
    : stat(tot.protein, 'Protein', ' g', 0);
  const head = `<p class="date">${esc(longDate(t))}</p>
    <h1>Today</h1>
    <div class="label train-label">Training</div>
    <div class="seg" role="group" aria-label="Training today">${E.TRAINING.map(([v, label]) =>
      `<button data-action="training" data-value="${v}" aria-pressed="${training === v}">${label}</button>`).join('')}</div>
    <div class="stats">
      ${protein}
      ${stat(tot.satFat, 'Sat fat', ` · max ${target.satFat} g`, tot.satFat / target.satFat)}
      ${stat(tot.solFiber, 'Soluble fiber', ` of ${target.solFiber} g`, tot.solFiber / target.solFiber)}
    </div>
    <p class="week-fish">Fatty fish this week: <b>${servings(fish)} of ${target.fish}</b></p>
    ${target.protein ? '' : `<div class="banner"><span>Add your weight for a daily protein target.</span><button class="btn small ghost" data-action="settings">Settings</button></div>`}`;

  return head + slots.map((slot) => slotSection(t, slot, picks[slot.id])).join('') +
    `<p class="foot">Pick what you’ll have and the ideas for the rest of the day adjust to what’s left.</p>`;
}

function slotTitle(slot) {
  const g = E.SLOTS[slot.id];
  return slot.as ? `${g.label} <span>· ${esc(E.SLOTS[slot.as].label.toLowerCase())}</span>` : g.label;
}

function slotSection(t, slot, pickedId) {
  const g = E.SLOTS[slot.id];
  let body;
  if (pickedId) {
    const meal = E.MEAL_BY_ID[pickedId];
    body = `<div class="idea picked">
      <button class="idea-body" data-action="meal" data-id="${meal.id}" data-slot="${slot.id}">
        <i class="tick">${ICON.check}</i><span><b>${esc(meal.name)}</b><small>${esc(numbers(E.TOTALS[meal.id]))}</small></span>
      </button>
    </div>
    <button class="link" data-action="unpick" data-slot="${slot.id}">Change</button>`;
  } else {
    const all = E.ideasFor(S.state, t, slot);
    const start = ((S.more[slot.id] || 0) * PER_SLOT) % Math.max(1, all.length);
    const shown = all.slice(start, start + PER_SLOT);
    body = shown.map((x) => ideaRow(x.meal, slot.id)).join('') +
      (all.length > PER_SLOT ? `<button class="link" data-action="more" data-slot="${slot.id}">More ideas</button>` : '');
  }
  return `<section class="sec">
    <div class="sec-head"><h2>${slotTitle(slot)}</h2></div>
    <p class="aim">${esc(g.aim)}</p>
    ${body}
  </section>`;
}

export function ideaRow(meal, slotId) {
  const t = E.TOTALS[meal.id];
  const fav = S.state.favorites.includes(meal.id) ? `<em class="fav" aria-label="Favorite">${ICON.star}</em>` : '';
  return `<button class="idea" data-action="meal" data-id="${meal.id}" ${slotId ? `data-slot="${slotId}"` : ''}>
    <span><b>${esc(meal.name)}</b><small>${esc(numbers(t))}</small></span>${fav}
  </button>`;
}

// ---------- Ideas ----------

const FILTER_SLOTS = [['all', 'All'], ['breakfast', 'Breakfast'], ['lunch', 'Lunch'], ['dinner', 'Dinner'], ['snack', 'Snack'], ['pre', 'Before training'], ['post', 'After training']];
const FLAGS = [['fish', 'Fatty fish'], ['fiber', 'High fiber'], ['fav', 'Favorites']];

export function filteredMeals() {
  const f = S.filter;
  const q = f.q.trim().toLowerCase();
  return E.MEALS.filter((meal) => {
    const t = E.TOTALS[meal.id];
    if (f.slot !== 'all' && !meal.slots.includes(f.slot)) return false;
    if (f.fish && !t.fish) return false;
    if (f.fiber && t.solFiber < 3) return false;
    if (f.fav && !S.state.favorites.includes(meal.id)) return false;
    if (!q) return true;
    const text = [meal.name, meal.extras, ...meal.items.map(([id]) => E.FOODS[id].name)].join(' ').toLowerCase();
    return q.split(/\s+/).every((w) => text.includes(w));
  });
}

export function ideasList() {
  const list = filteredMeals();
  if (!list.length) return `<p class="empty-note">No meals match. Try fewer filters.</p>`;
  const count = `<p class="lib-count">${plural(list.length, 'meal')}</p>`;
  if (S.filter.slot !== 'all' || S.filter.q.trim()) return count + list.map((m) => ideaRow(m)).join('');
  // Grouped by the meal each one is mainly for.
  return count + ['breakfast', 'lunch', 'dinner', 'snack', 'pre', 'post'].map((slot) => {
    const group = list.filter((m) => m.slots[0] === slot);
    if (!group.length) return '';
    return `<h3 class="group">${E.SLOTS[slot].label}</h3>${group.map((m) => ideaRow(m)).join('')}`;
  }).join('');
}

export function ideasView() {
  const f = S.filter;
  return `<h1 class="page-title">Ideas</h1>
    <p class="lead">${E.MEALS.length} gluten-free, pescatarian meals to borrow from. Tap one for what’s in it and how to make it.</p>
    <div class="lib-search"><input type="search" data-input="q" value="${esc(f.q)}" placeholder="Search: salmon, lentils, oats…" aria-label="Search meals" autocomplete="off"></div>
    <div class="chips scroll" role="group" aria-label="Meal">${FILTER_SLOTS.map(([v, label]) =>
      `<button class="chip" data-action="filter-slot" data-value="${v}" aria-pressed="${f.slot === v}">${label}</button>`).join('')}</div>
    <div class="chips" role="group" aria-label="Filters">${FLAGS.map(([k, label]) =>
      `<button class="chip" data-action="filter-flag" data-value="${k}" aria-pressed="${!!f[k]}">${label}</button>`).join('')}</div>
    <div class="lib-list" id="ideas-list">${ideasList()}</div>`;
}

// ---------- Guide ----------

export function guideView(t) {
  const st = S.state.settings;
  const training = E.trainingFor(S.state, t);
  const target = E.targets(st, training);
  const proteinLine = target.protein
    ? `${target.protein} g today (${E.proteinPerKg(st, training).toFixed(1)} g/kg${training !== 'rest' ? ', training day' : ''})`
    : `${st.proteinPerKg} g per kg of body weight: add your weight in Settings`;
  const rule = (title, value, why) =>
    `<div class="rule"><div class="rule-head"><b>${title}</b><span>${esc(value)}</span></div><p>${esc(why)}</p></div>`;
  const slots = ['breakfast', 'pre', 'post', 'lunch', 'snack', 'dinner'].map((id) => {
    const g = E.SLOTS[id];
    return `<div class="rule"><div class="rule-head"><b>${g.label}</b></div><p class="aim">${esc(g.aim)}</p>
      <ul class="tips">${g.tips.map((x) => `<li>${esc(x)}</li>`).join('')}</ul></div>`;
  }).join('');

  return `<h1 class="page-title">Guide</h1>
    <p class="lead">What to aim for, and why.</p>
    <p class="section-label">Every day</p>
    <div class="rules">
      ${rule('Protein', proteinLine, E.WHY.protein)}
      ${rule('Saturated fat', `${st.satFatMax} g or less`, E.WHY.satFat)}
      ${rule('Soluble fiber', `${st.solFiberMin} g or more`, E.WHY.solFiber)}
      ${rule('Fatty fish', `${st.fishPerWeek} servings a week`, E.WHY.fish)}
      ${rule('Training', 'Fed, then refuel', E.WHY.training)}
    </div>
    <p class="section-label">Meal by meal</p>
    <div class="rules">${slots}</div>
    <p class="section-label">Swaps for less sat fat</p>
    <div class="results">${E.SWAPS.map(([from, to, saves]) =>
      `<p><span class="swap"><s>${esc(from)}</s> → <b>${esc(to)}</b></span><span>${esc(saves)}</span></p>`).join('')}</div>
    <p class="section-label">Soluble fiber boosters</p>
    <p class="hint">Add one to any meal.</p>
    <div class="results">${E.fiberBoosters().map((x) =>
      `<p><span>${esc(x.name)} <small>${esc(x.portion)}</small></span><span>${x.solFiber} g</span></p>`).join('')}</div>
    <p class="hint">Psyllium: start with 1 tsp and work up, drink plenty of water, and take medicines 2 hours apart from it.</p>
    <p class="disclaimer">${esc(E.DISCLAIMER)}</p>`;
}
