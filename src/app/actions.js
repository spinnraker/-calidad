// What every button does. Buttons say what they do with data-action="…".

import * as E from '../engine/index.js';
import { exportData, importData } from './files.js';
import { today } from './helpers.js';
import { closeSheet, openSheet, renderSheet } from './sheets.js';
import { S, save } from './store.js';
import { toast } from './toast.js';
import { checkForUpdate, applyUpdate } from './updates.js';
import { ideasList, render } from './views.js';

function dayOf(key) { return S.state.days[key] || (S.state.days[key] = {}); }

/** Redraw whatever is on screen. */
function refresh() {
  if (S.sheet) renderSheet();
  render();
}

const HANDLERS = {
  view({ ds }) { S.view = ds.view; render(); window.scrollTo(0, 0); },
  settings() { openSheet({ type: 'settings' }); },
  close() { closeSheet(); },
  meal({ ds }) { openSheet({ type: 'meal', id: ds.id, slot: ds.slot || null }); },

  pick({ ds }) {
    const d = dayOf(today());
    d.picks = { ...(d.picks || {}), [ds.slot]: ds.id };
    save();
    toast(`Added to ${E.SLOTS[ds.slot].label.toLowerCase()}`);
    if (S.sheet && S.sheet.slot) closeSheet(); else refresh();
  },
  unpick({ ds }) {
    const d = dayOf(today());
    if (d.picks) delete d.picks[ds.slot];
    save();
    if (S.sheet) closeSheet(); else render();
  },
  more({ ds }) { S.more[ds.slot] = (S.more[ds.slot] || 0) + 1; render(); },

  training({ ds }) {
    const t = today();
    dayOf(t).training = ds.value;
    // Meals that no longer exist on this day's plan are let go.
    const ids = E.slotsFor(ds.value).map((s) => s.id);
    const d = dayOf(t);
    if (d.picks) for (const slot of Object.keys(d.picks)) if (!ids.includes(slot)) delete d.picks[slot];
    save();
    render();
  },

  fav({ ds }) {
    const f = S.state.favorites;
    const i = f.indexOf(ds.id);
    if (i >= 0) f.splice(i, 1); else f.push(ds.id);
    save();
    refresh();
  },

  'filter-slot'({ ds }) { S.filter.slot = ds.value; render(); },
  'filter-flag'({ ds }) { S.filter[ds.value] = !S.filter[ds.value]; render(); },

  step({ ds }) {
    const st = S.state.settings;
    const [min, max, step] = E.LIMITS[ds.field];
    const next = Math.round((st[ds.field] + Number(ds.delta) * step) * 10) / 10;
    st[ds.field] = Math.min(max, Math.max(min, next));
    save();
    refresh();
  },
  seg({ ds }) {
    S.state.settings[ds.field] = ds.value;
    save();
    refresh();
  },
  'train-day'({ ds }) {
    const st = S.state.settings;
    const n = Number(ds.value);
    st.trainDays = st.trainDays.includes(n) ? st.trainDays.filter((x) => x !== n) : [...st.trainDays, n].sort();
    save();
    refresh();
  },

  export() { exportData(); },
  import() { importData(); },
  'check-update'() { checkForUpdate(); },
  'apply-update'() { applyUpdate(); },
};

export function handle(el) {
  const run = HANDLERS[el.dataset.action];
  if (run) run({ el, ds: el.dataset });
}

/** Typing: the Ideas search and the weight field. */
export function input(el) {
  if (el.dataset.input === 'q') {
    S.filter.q = el.value;
    const list = document.getElementById('ideas-list');
    if (list) list.innerHTML = ideasList();
    return;
  }
  if (el.dataset.input === 'weight') {
    const st = S.state.settings;
    const n = parseFloat(el.value.replace(',', '.'));
    const kg = st.unit === 'kg' ? n : n / E.LB_PER_KG;
    st.weightKg = Number.isFinite(kg) && kg >= 30 && kg <= 250 ? Math.round(kg * 10) / 10 : null;
    save();
    // Only the hint changes; redrawing the sheet would lose the cursor.
    const hint = el.closest('.sheet-inner').querySelector('[data-field="proteinPerKg"]');
    if (hint) {
      const p = hint.closest('.stepper').nextElementSibling;
      const a = E.targets(st, 'rest').protein;
      const b = E.targets(st, 'morning').protein;
      p.textContent = a
        ? `${a} g a day, ${b} g on training days (+${E.TRAINING_BONUS} g/kg, up to ${E.PROTEIN_MAX}).`
        : `Add your weight to see your daily protein target. Training days add ${E.TRAINING_BONUS} g/kg.`;
    }
  }
}
