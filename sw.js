/* SnapBack & Cadence Studio · Offline-First PWA Service Worker */
const CACHE_NAME = 'snapback-cadence-studio-v7';
const APP_SHELL = [
  './',
  './index.html',
  './piano.html',
  './cadence.html',
  './manifest.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_NAME)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => self.skipWaiting())
      .catch(() => self.skipWaiting())
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);
  // Never intercept external API calls (Gemini Helium, OpenAI, etc.)
  if (url.origin !== self.location.origin) return;

  // Stale-while-revalidate for same-origin app shell: instant offline boot + auto-update online
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      const cached = await cache.match(req, { ignoreSearch: true });
      const netPromise = fetch(req).then((res) => {
        if (res && res.ok && res.type === 'basic') {
          cache.put(req, res.clone()).catch(() => {});
        }
        return res;
      }).catch(() => null);

      if (cached) {
        event.waitUntil(netPromise);
        return cached;
      }
      const netRes = await netPromise;
      if (netRes) return netRes;
      return cache.match('./index.html');
    })
  );
});
