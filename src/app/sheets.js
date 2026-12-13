// Full-screen sheets: a meal's detail, and Settings.

import * as E from '../engine/index.js';
import { DAY_LETTERS, ICON, app, sheetEl } from './base.js';
import { esc, numbers, servings, shownWeight, today } from './helpers.js';
import { S } from './store.js';
import { render } from './views.js';

// ---------- sheets ----------

export function openSheet(s) {
  if (!S.sheet) S.opener = document.activeElement;
  S.sheet = s;
  document.body.style.overflow = 'hidden';
  app.inert = true;
  renderSheet();
  sheetEl.scrollTop = 0;
  const title = sheetEl.querySelector('#sheet-title');
  if (title) title.focus({ preventScroll: true });
}

export function closeSheet() {
  S.sheet = null;
  renderSheet();
  app.inert = false;
  document.body.style.overflow = '';
  render();
  if (S.opener && S.opener.isConnected) S.opener.focus({ preventScroll: true });
  S.opener = null;
}

export function renderSheet() {
  if (!S.sheet) {
    sheetEl.hidden = true;
    sheetEl.innerHTML = '';
    return;
  }
  sheetEl.hidden = false;
  const html = { meal: mealSheet, settings: settingsSheet }[S.sheet.type]();
  sheetEl.innerHTML = `<div class="sheet-inner">${html}</div>`;
}

export function stepper(field, value, label, [min, max], fmt) {
  return `<div class="stepper">
    <button data-action="step" data-field="${field}" data-delta="-1" aria-label="Less ${esc(label)}" ${value <= min ? 'disabled' : ''}>−</button>
    <output>${esc(fmt ? fmt(value) : value)}</output>
    <button data-action="step" data-field="${field}" data-delta="1" aria-label="More ${esc(label)}" ${value >= max ? 'disabled' : ''}>+</button>
  </div>`;
}

export function seg(field, value, options) {
  return `<div class="seg" role="group">${options.map(([v, label]) =>
    `<button data-action="seg" data-field="${field}" data-value="${esc(v)}" aria-pressed="${String(value) === String(v)}">${esc(label)}</button>`).join('')}</div>`;
}

// ---------- a meal ----------

/** Today's meals this one could be, for "Have it today" from the Ideas tab. */
function todaysSlotsFor(meal) {
  const t = today();
  return E.slotsFor(E.trainingFor(S.state, t)).filter((slot) => E.candidates(slot).includes(meal));
}

export function mealSheet() {
  const { id, slot } = S.sheet;
  const meal = E.MEAL_BY_ID[id];
  const t = E.TOTALS[id];
  const t0 = today();
  const fav = S.state.favorites.includes(id);
  const picks = E.picksOf(S.state, t0);
  const high = E.highSatItems(meal);

  const where = meal.slots.map((s) => E.SLOTS[s].label).join(' · ');
  const reasons = slot ? E.reasonsFor(S.state, t0, slot, id) : [];
  let action = '';
  if (slot && picks[slot] === id) {
    action = `<button class="btn ghost block" data-action="unpick" data-slot="${slot}">Remove from ${esc(E.SLOTS[slot].label.toLowerCase())}</button>`;
  } else if (slot) {
    action = `<button class="btn block" data-action="pick" data-slot="${slot}" data-id="${id}">Have this for ${esc(E.SLOTS[slot].label.toLowerCase())}</button>`;
  } else {
    const fits = todaysSlotsFor(meal);
    if (fits.length) {
      action = `<p class="section-label">Have it today</p><div class="chips">${fits.map((s) =>
        `<button class="chip" data-action="pick" data-slot="${s.id}" data-id="${id}" aria-pressed="${picks[s.id] === id}">${esc(E.SLOTS[s.id].label)}</button>`).join('')}</div>`;
    }
  }

  return `<div class="sheet-top">
      <button data-action="close">Close</button>
      <button class="fav-btn" data-action="fav" data-id="${id}" aria-pressed="${fav}" aria-label="${fav ? 'Remove from favorites' : 'Add to favorites'}">${ICON.star}</button>
    </div>
    <h2 class="detail-name" id="sheet-title" tabindex="-1">${esc(meal.name)}</h2>
    <p class="lead">${esc(where)}</p>
    <div class="stats">
      <div class="stat"><b>${t.protein}</b><small>g protein</small></div>
      <div class="stat"><b>${t.satFat}</b><small>g sat fat</small></div>
      <div class="stat"><b>${t.solFiber}</b><small>g soluble fiber</small></div>
    </div>
    ${t.fish ? `<p class="hint">Counts as ${servings(t.fish)} fatty fish serving${t.fish > 1 ? 's' : ''}.</p>` : ''}
    ${reasons.length ? `<p class="section-label">Why it fits now</p><ul class="tips">${reasons.map((r) => `<li>${esc(r)}</li>`).join('')}</ul>` : ''}
    <p class="section-label">What’s in it</p>
    <div class="results">${meal.items.map((item) => {
      const food = E.FOODS[item[0]];
      return `<p><span>${esc(food.name)}</span><span>${esc(E.amount(item))}</span></p>`;
    }).join('')}</div>
    ${meal.extras ? `<p class="hint">Plus: ${esc(meal.extras)}</p>` : ''}
    ${high.map((h) => `<p class="hint">${esc(h.name)} brings ${h.satFat} g sat fat on its own: keep the rest of the day lean.</p>`).join('')}
    <p class="section-label">How</p>
    <p class="note">${esc(meal.how)}</p>
    <div class="form-actions">${action}</div>
    <p class="disclaimer">${esc(numbers(t))}. Estimates: brands and portions change them.</p>`;
}

// ---------- settings ----------

export function settingsSheet() {
  const st = S.state.settings;
  const target = E.targets(st, 'rest').protein;
  const trainTarget = E.targets(st, 'morning').protein;
  const proteinHint = target
    ? `${target} g a day, ${trainTarget} g on training days (+${E.TRAINING_BONUS} g/kg, up to ${E.PROTEIN_MAX}).`
    : `Add your weight to see your daily protein target. Training days add ${E.TRAINING_BONUS} g/kg.`;

  return `<div class="sheet-top">
      <span></span>
      <button class="done" data-action="close">Done</button>
    </div>
    <h2 class="detail-name" id="sheet-title" tabindex="-1">Settings</h2>

    <label class="field"><span>Body weight</span>
      <input type="text" inputmode="decimal" data-input="weight" value="${esc(shownWeight(st))}" placeholder="${st.unit === 'kg' ? 'e.g. 60' : 'e.g. 130'}" autocomplete="off">
    </label>
    ${seg('unit', st.unit, [['lb', 'lb'], ['kg', 'kg']])}

    <div class="field"><span>Protein per kg</span></div>
    ${stepper('proteinPerKg', st.proteinPerKg, 'protein', E.LIMITS.proteinPerKg, (v) => `${v.toFixed(1)} g/kg`)}
    <p class="hint">${esc(proteinHint)}</p>

    <div class="field"><span>Sat fat ceiling</span></div>
    ${stepper('satFatMax', st.satFatMax, 'sat fat', E.LIMITS.satFatMax, (v) => `${v} g a day`)}

    <div class="field"><span>Soluble fiber floor</span></div>
    ${stepper('solFiberMin', st.solFiberMin, 'soluble fiber', E.LIMITS.solFiberMin, (v) => `${v} g a day`)}

    <div class="field"><span>Fatty fish</span></div>
    ${stepper('fishPerWeek', st.fishPerWeek, 'fish', E.LIMITS.fishPerWeek, (v) => `${v} a week`)}

    <div class="field"><span>Usual training days</span></div>
    <div class="chips days" role="group" aria-label="Training days">${DAY_LETTERS.map((l, i) =>
      `<button class="chip" data-action="train-day" data-value="${i}" aria-pressed="${st.trainDays.includes(i)}" aria-label="${['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'][i]}">${l}</button>`).join('')}</div>
    <div class="field"><span>Usually trains</span></div>
    ${seg('trainTime', st.trainTime, [['morning', 'Morning'], ['midday', 'Midday'], ['evening', 'Evening']])}
    <p class="hint">Sets each day’s Before and After training meals. Change any single day on Today.</p>

    <p class="section-label">Backup</p>
    <div class="rows">
      <button class="row-btn" data-action="export">Export backup <span>Save a copy</span></button>
      <button class="row-btn" data-action="import">Import backup <span>Replace all data</span></button>
      <button class="row-btn" data-action="check-update">Version <span>${esc(E.VERSION)}${S.updateReady ? ' · update ready' : ''}</span></button>
    </div>
    <p class="hint">Data stays on this device. ${E.DISCLAIMER}</p>`;
}
