/* SnapBack & Cadence Studio · Network-First Offline-Capable PWA Service Worker */
const CACHE_NAME = 'snapback-cadence-studio-v8';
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

  // Network-first when online (always serves newest deployed HTML immediately),
  // seamlessly falling back to local Cache when offline or in poor practice-room signal.
  event.respondWith(
    caches.open(CACHE_NAME).then(async (cache) => {
      try {
        const netRes = await fetch(req, { cache: 'no-cache' });
        if (netRes && netRes.ok && netRes.type === 'basic') {
          cache.put(req, netRes.clone()).catch(() => {});
        }
        return netRes;
      } catch (err) {
        const cached = await cache.match(req, { ignoreSearch: true });
        if (cached) return cached;
        return cache.match('./index.html');
      }
    })
  );
});
