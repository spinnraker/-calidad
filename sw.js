// Offline support and automatic updates. Every file comes from the network
// first, so a change on the server shows up on the next open; the cache is the
// fallback when offline or when the network takes more than 3 seconds.
const CACHE = 'calidad-1.4.1'; // keep in step with VERSION in src/engine/version.js
const FILES = [
  './',
  'index.html',
  'styles.css',
  'src/engine/foods.js',
  'src/engine/guide.js',
  'src/engine/index.js',
  'src/engine/meals.js',
  'src/engine/nutrition.js',
  'src/engine/settings.js',
  'src/engine/version.js',
  'src/app/base.js',
  'src/app/events.js',
  'src/app/files.js',
  'src/app/helpers.js',
  'src/app/main.js',
  'src/app/sheets.js',
  'src/app/store.js',
  'src/app/toast.js',
  'src/app/updates.js',
  'src/app/views.js',
  'manifest.webmanifest',
  'icons/icon.svg',
  'icons/icon-180.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
];
self.addEventListener('install', (e) => {
  // Bypass the HTTP cache so a new version never installs stale files.
  const fresh = FILES.map((f) => new Request(f, { cache: 'reload' }));
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(fresh)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

const TIMEOUT_MS = 3000;

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith((async () => {
    const cache = await caches.open(CACHE);
    // no-cache: always ask the server whether the file changed (GitHub Pages
    // otherwise lets browsers keep a copy for 10 minutes).
    const network = fetch(e.request, { cache: 'no-cache' }).then((res) => {
      if (res.ok) cache.put(e.request, res.clone());
      return res;
    });
    const slow = new Promise((resolve) => setTimeout(resolve, TIMEOUT_MS));
    try {
      const res = await Promise.race([network, slow]);
      if (res) return res;
    } catch (err) { /* offline: fall back to the cache */ }
    const hit = await cache.match(e.request, { ignoreSearch: true });
    return hit || network;
  })());
});
