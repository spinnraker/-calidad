// The one screen: pick a meal, read the guide for it, browse the ideas.

import * as E from '../engine/index.js';
import { ICON, app } from './base.js';
import { esc } from './helpers.js';
import { S } from './store.js';

const SHORT = { breakfast: 'Breakfast', lunch: 'Lunch', dinner: 'Dinner', snack: 'Snack', pre: 'Before training', post: 'After training', basics: 'Daily basics' };

export function render() {
  const tabs = [...E.SLOT_ORDER, 'basics'].map((id) =>
    `<button class="chip" data-action="tab" data-tab="${id}" aria-pressed="${S.tab === id}">${SHORT[id]}</button>`).join('');
  app.innerHTML = `<header class="title-row">
      <h1 class="app-title">Calidad</h1>
      <button class="icon-btn" data-action="settings" aria-label="Settings">${ICON.more}</button>
    </header>
    <p class="lead">What to eat, meal by meal.</p>
    <nav class="chips meal-tabs" aria-label="Meals">${tabs}</nav>
    ${S.tab === 'basics' ? basicsView() : mealView(S.tab)}`;
}

// ---------- a meal ----------

function mealView(slot) {
  const g = E.SLOTS[slot];
  const ideas = E.mealsFor(slot);
  return `<section class="guide-card">
      <h2>${esc(g.label)}</h2>
      <p class="aim">${esc(g.aim)}</p>
      <ul class="tips">${g.tips.map((t) => `<li>${esc(t)}</li>`).join('')}</ul>
    </section>
    <p class="section-label">${ideas.length} ideas</p>
    <div class="ideas">${ideas.map(ideaRow).join('')}</div>
    <p class="disclaimer">${esc(E.DISCLAIMER)}</p>`;
}

function ideaRow(meal) {
  const t = E.TOTALS[meal.id];
  const tags = [...(meal.mine ? ['your usual'] : []), `${t.protein} g protein`, ...E.tags(t)].join(' · ');
  return `<button class="idea" data-action="meal" data-id="${meal.id}">
    <b>${esc(meal.name)}</b><small>${esc(tags)}</small>
  </button>`;
}

// ---------- daily basics ----------

function basicsView() {
  return `<section class="guide-card">
      <h2>Daily basics</h2>
      <p class="aim">What to aim for across the day, and why.</p>
    </section>
    <div class="rules">${E.basics(S.settings).map(([title, value, why]) =>
      `<div class="rule"><div class="rule-head"><b>${esc(title)}</b><span>${esc(value)}</span></div><p>${esc(why)}</p></div>`).join('')}</div>
    <p class="section-label">Swaps for less saturated fat</p>
    <div class="rules">${E.SWAPS.map(([from, to, saves]) =>
      `<div class="rule"><div class="rule-head"><b>${esc(to)}</b><span>${esc(saves)}</span></div><p>instead of ${esc(from.toLowerCase())}</p></div>`).join('')}</div>
    <p class="section-label">Easy soluble fiber</p>
    <p class="hint">Add one to any meal.</p>
    <div class="rules">${E.fiberBoosters().map((x) =>
      `<div class="rule"><div class="rule-head"><b>${esc(x.name)}</b><span>${x.solFiber} g</span></div><p>${esc(x.portion)}</p></div>`).join('')}</div>
    <p class="hint">Psyllium: start with 1 tsp and work up, drink plenty of water, and take medicines 2 hours apart from it.</p>
    <p class="disclaimer">${esc(E.DISCLAIMER)}</p>`;
}
