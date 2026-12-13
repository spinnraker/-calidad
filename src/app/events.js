// Page-wide listeners: taps, typing, keys, and noticing a new day.

import { handle, input } from './actions.js';
import { today } from './helpers.js';
import { closeSheet, renderSheet } from './sheets.js';
import { S } from './store.js';
import { render } from './views.js';

document.addEventListener('click', (ev) => {
  const el = ev.target.closest('[data-action]');
  if (!el || el.disabled) return;
  handle(el);
});

document.addEventListener('input', (ev) => {
  if (ev.target.dataset && ev.target.dataset.input) input(ev.target);
});

document.addEventListener('keydown', (ev) => {
  if (ev.key === 'Escape' && S.sheet) closeSheet();
});

// After midnight, Today is a new day: fresh ideas.
export function checkDay() {
  const t = today();
  if (t !== S.lastToday) {
    S.lastToday = t;
    S.more = {};
    if (S.sheet) renderSheet();
    render();
  }
}
document.addEventListener('visibilitychange', () => { if (!document.hidden) checkDay(); });
setInterval(checkDay, 60000);
