/* global self, caches, fetch */
const CACHE_NAME = 'tcnm-shell-v3';
const RUNTIME_CACHE = 'tcnm-runtime-v2';
const MAX_RUNTIME_ENTRIES = 180;
const GEOCODER_HOST = 'photon.komoot.io';

const APP_SHELL = [
  './',
  './index.html',
  './styles.css',
  './main.js',
  './manifest.json',
  './icons/icon-32.png',
  './icons/icon-64.png',
  './icons/icon-192.png',
  './icons/icon-512.png'
];

const NETWORK_FIRST_EXT = /\.(?:html|js|css|json)$/i;

async function trimCache(cacheName, maxEntries) {
  const cache = await caches.open(cacheName);
  const keys = await cache.keys();
  const excess = keys.length - maxEntries;
  if (excess <= 0) return;
  await Promise.all(keys.slice(0, excess).map((key) => cache.delete(key)));
}

function isCacheableResponse(response) {
  return Boolean(response && response.ok && response.type !== 'opaque' && response.type !== 'error');
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.map((key) => {
      if (key !== CACHE_NAME && key !== RUNTIME_CACHE) {
        return caches.delete(key);
      }
      return Promise.resolve();
    }));
    self.clients.claim();
  })());
});

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  let url;
  try {
    url = new URL(request.url);
  } catch {
    return;
  }

  if (url.protocol !== 'http:' && url.protocol !== 'https:') return;

  // Never persist geocoder queries or responses in Cache Storage.
  if (url.hostname === GEOCODER_HOST) return;

  // Same-origin: network-first for code/markup so updates propagate promptly, cache-first for icons.
  if (url.origin === self.location.origin) {
    const useNetworkFirst = request.mode === 'navigate' || NETWORK_FIRST_EXT.test(url.pathname);
    if (useNetworkFirst) {
      event.respondWith((async () => {
        try {
          const fresh = await fetch(request);
          if (isCacheableResponse(fresh)) {
            try {
              const cache = await caches.open(CACHE_NAME);
              await cache.put(request, fresh.clone());
            } catch {
              // Storage quota or restriction; still return fresh response.
            }
          }
          return fresh;
        } catch {
          const cached = await caches.match(request);
          if (cached) return cached;
          if (request.mode === 'navigate') {
            const fallback = await caches.match('./index.html');
            if (fallback) return fallback;
          }
          throw new Error('Offline and no cached asset available');
        }
      })());
      return;
    }

    event.respondWith((async () => {
      const cached = await caches.match(request);
      if (cached) return cached;
      const fresh = await fetch(request);
      if (isCacheableResponse(fresh)) {
        try {
          const cache = await caches.open(CACHE_NAME);
          await cache.put(request, fresh.clone());
        } catch {
          // Storage quota or restriction; still return fresh response.
        }
      }
      return fresh;
    })());
    return;
  }

  // Cross-origin GET (tiles, MapLibre assets, glyphs): respect HTTP cache headers, fall back to cached copy offline.
  event.respondWith((async () => {
    try {
      const fresh = await fetch(request);
      if (isCacheableResponse(fresh)) {
        try {
          const cache = await caches.open(RUNTIME_CACHE);
          await cache.put(request, fresh.clone());
          await trimCache(RUNTIME_CACHE, MAX_RUNTIME_ENTRIES);
        } catch {
          // Storage quota or restriction; still return fresh response.
        }
      }
      return fresh;
    } catch (err) {
      const cached = await caches.match(request);
      if (cached) return cached;
      throw err;
    }
  })());
});
