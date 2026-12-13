// Full-screen sheets: a meal's detail, and Settings.

import * as E from '../engine/index.js';
import { app, sheetEl } from './base.js';
import { esc } from './helpers.js';
import { S } from './store.js';

export function openSheet(sheet) {
  if (sheet.type === 'meal' && !E.MEAL_BY_ID[sheet.id]) return;
  if (!S.sheet) S.opener = document.activeElement;
  S.sheet = sheet;
  document.body.style.overflow = 'hidden';
  app.inert = true;
  renderSheet();
  sheetEl.scrollTop = 0;
  sheetEl.querySelector('#sheet-title').focus({ preventScroll: true });
}

export function closeSheet() {
  S.sheet = null;
  renderSheet();
  app.inert = false;
  document.body.style.overflow = '';
  if (S.opener && S.opener.isConnected) S.opener.focus({ preventScroll: true });
  S.opener = null;
}

/** Draw the open sheet again (keeps the scroll position). */
export function renderSheet() {
  if (!S.sheet) {
    sheetEl.hidden = true;
    sheetEl.innerHTML = '';
    return;
  }
  sheetEl.hidden = false;
  const html = S.sheet.type === 'settings' ? settingsSheet() : mealSheet(S.sheet.id);
  sheetEl.innerHTML = `<div class="sheet-inner">${html}</div>`;
}

// ---------- a meal ----------

function mealSheet(id) {
  const meal = E.MEAL_BY_ID[id];
  const t = E.TOTALS[id];
  const high = E.highSatItems(meal);
  const labels = E.glutenLabels(meal).map((name) => name.toLowerCase());
  const fish = t.fish ? `<p class="hint">Counts as ${E.fraction(t.fish)} fatty fish serving${t.fish > 1 ? 's' : ''} toward your ${S.settings.fishPerWeek} a week.</p>` : '';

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
    ${labels.length ? `<p class="hint">Buy labelled gluten-free: ${esc(labels.join(', '))}.</p>` : ''}
    <p class="section-label">How to make it</p>
    <p class="note">${esc(meal.how)}</p>
    ${high.map((h) => `<p class="hint">${esc(h.name)} has ${h.satFat} g sat fat on its own: keep the rest of the day lean.</p>`).join('')}
    <p class="disclaimer">Estimates: brands and portions change them.</p>`;
}

// ---------- settings ----------

function stepper(field, value, label, [min, max], fmt) {
  return `<div class="stepper">
    <button data-action="step" data-field="${field}" data-delta="-1" aria-label="Less ${esc(label)}" ${value <= min ? 'disabled' : ''}>−</button>
    <output>${esc(fmt(value))}</output>
    <button data-action="step" data-field="${field}" data-delta="1" aria-label="More ${esc(label)}" ${value >= max ? 'disabled' : ''}>+</button>
  </div>`;
}

function seg(field, value, options) {
  return `<div class="seg" role="group">${options.map(([v, label]) =>
    `<button data-action="seg" data-field="${field}" data-value="${esc(v)}" aria-pressed="${String(value) === String(v)}">${esc(label)}</button>`).join('')}</div>`;
}

export function proteinHint(st) {
  const g = E.proteinTarget(st);
  return g ? `${g} g a day, about ${Math.round(g / 4 / 5) * 5} g a meal.` : 'Add your weight to see your protein target in grams.';
}

function released() {
  return E.fromRelease(E.RELEASED);
}

function lastChecked() {
  if (!S.lastChecked) return 'Checks on its own each time you open the app.';
  const t = S.lastChecked.toLocaleTimeString(undefined, { hour: 'numeric', minute: '2-digit' });
  return `Last checked at ${t}. It also checks on its own each time you open the app.`;
}

function settingsSheet() {
  const st = S.settings;
  return `<div class="sheet-top">
      <span></span>
      <button class="done" data-action="close">Done</button>
    </div>
    <h2 class="detail-name" id="sheet-title" tabindex="-1">Settings</h2>

    <p class="section-label">Your targets</p>
    <label class="field"><span>Body weight</span>
      <input type="text" inputmode="decimal" data-input="weight" value="${esc(E.shownWeight(st))}" placeholder="${st.unit === 'kg' ? 'e.g. 60' : 'e.g. 130'}" autocomplete="off">
    </label>
    ${seg('unit', st.unit, [['lb', 'lb'], ['kg', 'kg']])}

    <div class="field"><span>Protein per kg</span></div>
    ${stepper('proteinPerKg', st.proteinPerKg, 'protein', E.LIMITS.proteinPerKg, (v) => `${v.toFixed(1)} g/kg`)}
    <p class="hint" id="protein-hint">${esc(proteinHint(st))}</p>

    <div class="field"><span>Sat fat ceiling</span></div>
    ${stepper('satFatMax', st.satFatMax, 'sat fat', E.LIMITS.satFatMax, (v) => `${v} g a day`)}

    <div class="field"><span>Soluble fiber floor</span></div>
    ${stepper('solFiberMin', st.solFiberMin, 'soluble fiber', E.LIMITS.solFiberMin, (v) => `${v} g a day`)}

    <div class="field"><span>Fatty fish</span></div>
    ${stepper('fishPerWeek', st.fishPerWeek, 'fatty fish', E.LIMITS.fishPerWeek, (v) => `${v} a week`)}
    <p class="hint">Daily basics uses these. Your doctor sets the right numbers for you.</p>

    <p class="section-label">Backup</p>
    <div class="rows">
      <button class="row-btn" data-action="export">Export backup <span>Save your targets</span></button>
      <button class="row-btn" data-action="import">Import backup <span>Restore them</span></button>
    </div>

    <p class="section-label">App</p>
    <div class="rows">
      <div class="row-btn static">Version <span>${esc(E.VERSION)}</span></div>
      <div class="row-btn static">Released <span>${esc(released())}</span></div>
      <button class="row-btn" data-action="check-update">Check for updates <span>${esc(S.update || 'Updates install on their own')}</span></button>
    </div>
    <p class="hint">${esc(lastChecked())}</p>
    <p class="disclaimer">Everything stays on this device. ${esc(E.DISCLAIMER)}</p>`;
}
