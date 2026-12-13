// New versions: a banner to reload when one is ready.

import { S } from './store.js';

// The service worker serves the cached app, then fetches new files in the
// background. When a new version takes over, offer a reload (never on the
// very first install).

export const banner = document.createElement('div');
banner.className = 'update';
banner.hidden = true;
banner.setAttribute('role', 'status');
document.body.appendChild(banner);

export function showUpdate() {
  banner.innerHTML = `<span>A new version of Calidad is ready</span><button data-action="apply-update">Reload</button>`;
  banner.hidden = false;
}

export function applyUpdate() { location.reload(); }

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  const hadController = !!navigator.serviceWorker.controller;
  navigator.serviceWorker.addEventListener('controllerchange', () => { if (hadController) showUpdate(); });
  navigator.serviceWorker.register('sw.js').then((reg) => {
    S.swReg = reg;
    document.addEventListener('visibilitychange', () => { if (!document.hidden) reg.update().catch(() => {}); });
  }).catch(() => {});
}
