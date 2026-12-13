// A meal's detail: what's in it, how to make it, and its numbers.

import * as E from '../engine/index.js';
import { app, sheetEl } from './base.js';
import { esc } from './helpers.js';
import { S } from './store.js';

export function openMeal(id) {
  if (!E.MEAL_BY_ID[id]) return;
  S.opener = document.activeElement;
  S.sheet = id;
  document.body.style.overflow = 'hidden';
  app.inert = true;
  sheetEl.hidden = false;
  sheetEl.innerHTML = `<div class="sheet-inner">${mealSheet(id)}</div>`;
  sheetEl.scrollTop = 0;
  sheetEl.querySelector('#sheet-title').focus({ preventScroll: true });
}

export function closeMeal() {
  S.sheet = null;
  sheetEl.hidden = true;
  sheetEl.innerHTML = '';
  app.inert = false;
  document.body.style.overflow = '';
  if (S.opener && S.opener.isConnected) S.opener.focus({ preventScroll: true });
  S.opener = null;
}

function mealSheet(id) {
  const meal = E.MEAL_BY_ID[id];
  const t = E.TOTALS[id];
  const high = E.highSatItems(meal);
  const fish = t.fish ? `<p class="hint">Counts as ${E.fraction(t.fish)} fatty fish serving${t.fish > 1 ? 's' : ''} toward your 2 a week.</p>` : '';

  return `<div class="sheet-top"><button data-action="close">Back</button></div>
    <h2 class="detail-name" id="sheet-title" tabindex="-1">${esc(meal.name)}</h2>
    <p class="lead">Good for ${esc(meal.slots.map((s) => E.SLOTS[s].label.toLowerCase()).join(' or '))}</p>
    <div class="stats">
      <div class="stat"><b>${t.protein} g</b><small>protein</small></div>
      <div class="stat"><b>${t.satFat} g</b><small>sat fat</small></div>
      <div class="stat"><b>${t.solFiber} g</b><small>soluble fiber</small></div>
    </div>
    ${fish}
    <p class="section-label">What’s in it</p>
    <div class="results">${meal.items.map((item) =>
      `<p><span>${esc(E.FOODS[item[0]].name)}</span><span>${esc(E.amount(item))}</span></p>`).join('')}</div>
    ${meal.extras ? `<p class="hint">Plus: ${esc(meal.extras)}</p>` : ''}
    <p class="section-label">How to make it</p>
    <p class="note">${esc(meal.how)}</p>
    ${high.map((h) => `<p class="hint">${esc(h.name)} has ${h.satFat} g sat fat on its own: keep the rest of the day lean.</p>`).join('')}
    <p class="disclaimer">Estimates: brands and portions change them.</p>`;
}
