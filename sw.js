// Offline support: serve the app shell from cache, refresh it in the background.
const CACHE = 'calidad-1.0.0'; // keep in step with VERSION in src/engine/version.js
const FILES = [
  './',
  'index.html',
  'styles.css',
  'src/engine/dates.js',
  'src/engine/foods.js',
  'src/engine/guide.js',
  'src/engine/index.js',
  'src/engine/meals.js',
  'src/engine/nutrition.js',
  'src/engine/plan.js',
  'src/engine/state.js',
  'src/engine/version.js',
  'src/app/actions.js',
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

self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET' || new URL(e.request.url).origin !== location.origin) return;
  e.respondWith(
    caches.open(CACHE).then((cache) =>
      cache.match(e.request).then((hit) => {
        const fresh = fetch(e.request)
          .then((res) => {
            if (res.ok) cache.put(e.request, res.clone());
            return res;
          })
          .catch(() => hit);
        return hit || fresh;
      })
    )
  );
});
