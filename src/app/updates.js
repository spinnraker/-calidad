// Automatic updates. The service worker fetches the newest files whenever the
// app is online (see sw.js), and a new version of the service worker itself
// is checked for on every open, every return to the app, and every 30
// minutes, or when you tap Check for updates in Settings. When one takes
// over, the app reloads into it by itself: straight away, or once you close
// the sheet you have open.

import { renderSheet } from './sheets.js';
import { S } from './store.js';

const CHECK_EVERY_MS = 30 * 60 * 1000;
let pending = false;

/** Reload now if nothing is open; otherwise when the sheet closes or the app goes to the background. */
export function reloadWhenIdle() {
  if (!S.sheet || document.hidden) { location.reload(); return; }
  pending = true;
  S.update = 'New version ready: reloads when you close this';
  if (S.sheet.type === 'settings') renderSheet();
}

/** Called when a sheet closes. */
export function idle() {
  if (pending) location.reload();
}

function settingsOpen() { return S.sheet && S.sheet.type === 'settings'; }

/** Ask the server for a new version. quiet: the automatic checks, which say nothing. */
export function checkNow(quiet = false) {
  if (pending) { location.reload(); return; }
  if (!S.swReg) {
    if (!quiet) { S.update = 'Up to date'; S.lastChecked = new Date(); if (settingsOpen()) renderSheet(); }
    return;
  }
  if (!quiet) { S.update = 'Checking…'; if (settingsOpen()) renderSheet(); }
  S.swReg.update().then(() => {
    S.lastChecked = new Date();
    if (pending) return;
    if (S.swReg.installing || S.swReg.waiting) S.update = 'Downloading the new version…';
    else if (!quiet) S.update = 'Up to date';
    if (settingsOpen()) renderSheet();
  }).catch(() => {
    if (!quiet) { S.update = 'Can’t check while offline'; if (settingsOpen()) renderSheet(); }
  });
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
    S.lastChecked = new Date(); // registering checks too
    document.addEventListener('visibilitychange', () => {
      if (!document.hidden) checkNow(true);
      else if (pending) location.reload();
    });
    setInterval(() => checkNow(true), CHECK_EVERY_MS);
  }).catch(() => {});
}
