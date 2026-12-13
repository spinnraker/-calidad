// Taps, typing and keys.

import * as E from '../engine/index.js';
import { exportData, importData } from './files.js';
import { closeSheet, openSheet, proteinHint, renderSheet } from './sheets.js';
import { S, save } from './store.js';
import { checkNow, idle } from './updates.js';
import { render } from './views.js';

function close() { closeSheet(); render(); idle(); }

/** Settings changed: save, and redraw the sheet and the screen behind it. */
function changed() { save(); renderSheet(); render(); }

const HANDLERS = {
  tab(ds) { S.tab = ds.tab; save(); render(); },
  meal(ds) { openSheet({ type: 'meal', id: ds.id }); },
  settings() { openSheet({ type: 'settings' }); },
  close,

  step(ds) {
    const [min, max, step] = E.LIMITS[ds.field];
    const next = Number((S.settings[ds.field] + Number(ds.delta) * step).toFixed(1));
    S.settings[ds.field] = Math.min(max, Math.max(min, next));
    changed();
  },
  seg(ds) { S.settings[ds.field] = ds.value; changed(); },

  export() { exportData(); },
  import() { importData(() => changed()); },
  'check-update'() { checkNow(); },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const run = HANDLERS[el.dataset.action];
  if (run) run(el.dataset);
});

// Typing your weight: only the hint changes, so the cursor stays put.
document.addEventListener('input', (ev) => {
  if (ev.target.dataset.input !== 'weight') return;
  S.settings.weightKg = E.parseWeight(ev.target.value, S.settings.unit);
  save();
  const hint = document.getElementById('protein-hint');
  if (hint) hint.textContent = proteinHint(S.settings);
  render();
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && S.sheet) close();
});
