// Automatic updates. The service worker fetches the newest files whenever the
// app is online (see sw.js), and a new version of the service worker itself
// is checked for on every open, every return to the app, and every 30
// minutes. When one takes over, the app reloads into it by itself: straight
// away, or once you close the meal you're reading.

import { S } from './store.js';

const CHECK_EVERY_MS = 30 * 60 * 1000;
let pending = false;

/** Reload now if nothing is open; otherwise when the meal closes or the app goes to the background. */
export function reloadWhenIdle() {
  if (!S.sheet || document.hidden) { location.reload(); return; }
  pending = true;
}

/** Called when a meal closes. */
export function idle() {
  if (pending) location.reload();
}

if ('serviceWorker' in navigator && location.protocol.startsWith('http')) {
  // The very first install also takes control; that isn't an update.
  const hadController = !!navigator.serviceWorker.controller;
  let reloading = false;
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    if (!hadController || reloading) return;
    reloading = true;
    reloadWhenIdle();
  });
  // updateViaCache: 'none' checks sw.js on the server, never a cached copy.
  navigator.serviceWorker.register('sw.js', { updateViaCache: 'none' }).then((reg) => {
    S.swReg = reg;
    const check = () => reg.update().catch(() => {});
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) check();
      else if (pending) location.reload();
    });
    setInterval(check, CHECK_EVERY_MS);
  }).catch(() => {});
}
