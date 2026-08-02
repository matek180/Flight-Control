/* Service Worker for Cockpit Pre-Flight PWA
   Network-first for HTML/JS (so updates land immediately),
   cache-first for icons and fonts (which rarely change). */

const CACHE_VERSION = 'cockpit-v100';
const CORE_ASSETS = [
  './',
  './index.html',
  './manifest.json',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-192.png',
  './icon-maskable-512.png',
  './favicon.png',
  './plane.png',
  './terminal.png',
  './tower.png',
  './truck.png',
  'https://fonts.googleapis.com/css2?family=Barlow+Condensed:wght@400;500;600;700&family=Share+Tech+Mono&display=swap',
];

// Install: pre-cache the core app shell
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE_VERSION).then((cache) =>
      Promise.all(
        CORE_ASSETS.map((url) =>
          cache.add(url).catch((err) =>
            console.warn('[SW] Failed to cache:', url, err)
          )
        )
      )
    )
  );
  // Take over immediately — don't wait for old SW to be released
  self.skipWaiting();
});

// Activate: clean up old caches, claim all open tabs immediately
self.addEventListener('activate', (event) => {
  event.waitUntil(
    Promise.all([
      caches.keys().then((keys) =>
        Promise.all(
          keys.filter((k) => k !== CACHE_VERSION).map((k) => caches.delete(k))
        )
      ),
      self.clients.claim(),
    ])
  );
});

// Fetch strategy:
//   HTML / JS / CSS  → network-first (so changes appear immediately when online,
//                       falling back to cache when offline)
//   Icons / fonts    → cache-first (saves bandwidth on repeat loads)
self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return;

  const url = new URL(event.request.url);
  const isHtml = event.request.mode === 'navigate' ||
                 url.pathname.endsWith('.html') ||
                 url.pathname === '/' ||
                 url.pathname.endsWith('/');
  const isCode = url.pathname.endsWith('.js') ||
                 url.pathname.endsWith('.css');

  if (isHtml || isCode) {
    // Network-first: try fresh, fall back to cache only if offline
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          // Cache successful responses for offline fallback
          if (response && response.status === 200) {
            const responseClone = response.clone();
            caches.open(CACHE_VERSION).then((cache) => {
              cache.put(event.request, responseClone);
            });
          }
          return response;
        })
        .catch(() =>
          caches.match(event.request).then((cached) =>
            cached || caches.match('./index.html')
          )
        )
    );
    return;
  }

  // Cache-first for everything else (icons, fonts, images)
  event.respondWith(
    caches.match(event.request).then((cached) => {
      if (cached) return cached;
      return fetch(event.request).then((response) => {
        if (response && response.status === 200) {
          const responseClone = response.clone();
          caches.open(CACHE_VERSION).then((cache) => {
            cache.put(event.request, responseClone);
          });
        }
        return response;
      });
    })
  );
});

// Listen for skipWaiting message from the page (sent when new SW is ready)
self.addEventListener('message', (event) => {
  if (event.data && event.data.action === 'skipWaiting') {
    self.skipWaiting();
  }
});
