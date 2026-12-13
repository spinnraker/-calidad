// Taps and keys.

import { closeMeal, openMeal } from './sheets.js';
import { S, saveTab } from './store.js';
import { applyUpdate } from './updates.js';
import { render } from './views.js';

const HANDLERS = {
  tab(ds) { S.tab = ds.tab; saveTab(); render(); },
  meal(ds) { openMeal(ds.id); },
  close() { closeMeal(); },
  'apply-update'() { applyUpdate(); },
};

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  const run = HANDLERS[el.dataset.action];
  if (run) run(el.dataset);
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && S.sheet) closeMeal();
});
