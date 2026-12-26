/* global self, caches, fetch, Response */
const CACHE_NAME = 'tcnm-shell-v4';
const RUNTIME_CACHE = 'tcnm-runtime-v3';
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

const EXTERNAL_PRECACHE = [
  'https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.css',
  'https://unpkg.com/maplibre-gl@5.24.1/dist/maplibre-gl.js'
];
const EXTERNAL_PRECACHE_SET = new Set(EXTERNAL_PRECACHE);

const NETWORK_FIRST_EXT = /\.(?:html|js|css|json)$/i;

function offlineResponse() {
  return new Response('Offline', {
    status: 503,
    statusText: 'Offline',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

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

async function findCached(request) {
  const direct = await caches.match(request, { ignoreVary: true });
  if (direct) return direct;
  if (typeof request !== 'string' && request.url) {
    return caches.match(request.url, { ignoreVary: true });
  }
  return undefined;
}

async function cacheExternalAsset(cache, url) {
  try {
    const resp = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (isCacheableResponse(resp)) {
      await cache.put(url, resp.clone());
    }
  } catch {
    // Allow install to succeed even if the CDN is unreachable.
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await caches.open(CACHE_NAME);
    await cache.addAll(APP_SHELL);
    await Promise.all(EXTERNAL_PRECACHE.map((url) => cacheExternalAsset(cache, url)));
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
          const cached = await findCached(request);
          if (cached) return cached;
          if (request.mode === 'navigate') {
            const fallback = await caches.match('./index.html');
            if (fallback) return fallback;
          }
          return offlineResponse();
        }
      })());
      return;
    }

    event.respondWith((async () => {
      const cached = await findCached(request);
      if (cached) return cached;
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
        return offlineResponse();
      }
    })());
    return;
  }

  // Pinned MapLibre assets: cache-first in shell cache so tile eviction never drops them.
  if (EXTERNAL_PRECACHE_SET.has(url.href)) {
    event.respondWith((async () => {
      const cached = await findCached(request);
      if (cached) return cached;
      try {
        const fresh = await fetch(url.href, { mode: 'cors', credentials: 'omit' });
        if (isCacheableResponse(fresh)) {
          try {
            const cache = await caches.open(CACHE_NAME);
            await cache.put(url.href, fresh.clone());
          } catch {
            // Storage quota or restriction; still return fresh response.
          }
        }
        return fresh;
      } catch {
        return offlineResponse();
      }
    })());
    return;
  }

  // Other cross-origin GETs (tiles, etc.): respect HTTP cache headers, fall back to cache or 503 offline.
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
    } catch {
      const cached = await findCached(request);
      if (cached) return cached;
      return offlineResponse();
    }
  })());
});
