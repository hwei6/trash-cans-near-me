/* global self, caches, fetch, Response */
const CACHE_NAME = 'tcnm-shell-v5';
const RUNTIME_CACHE = 'tcnm-runtime-v3';
const MAX_RUNTIME_ENTRIES = 180;
const GEOCODER_HOST = 'photon.komoot.io';
const OSM_TILE_HOST = 'tile.openstreetmap.org';
const TILE_CACHE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7;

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

function isTileFresh(response, nowMs = Date.now()) {
  if (!response) return false;
  const dateHeader = response.headers && response.headers.get('Date');
  if (!dateHeader) return true;
  const parsedDate = Date.parse(dateHeader);
  if (!Number.isFinite(parsedDate)) return true;
  let maxAgeMs = TILE_CACHE_MAX_AGE_MS;
  const cacheControl = response.headers.get('Cache-Control') || '';
  const match = cacheControl.match(/max-age=(\d+)/i);
  if (match) {
    const parsedSec = parseInt(match[1], 10);
    if (Number.isFinite(parsedSec) && parsedSec > 0) {
      maxAgeMs = Math.min(TILE_CACHE_MAX_AGE_MS, Math.max(60000, parsedSec * 1000));
    }
  }
  return (nowMs - parsedDate) <= maxAgeMs;
}

async function putLruEntry(cacheName, key, response) {
  try {
    const cache = await caches.open(cacheName);
    await cache.delete(key);
    await cache.put(key, response);
    await trimCache(cacheName, MAX_RUNTIME_ENTRIES);
  } catch {
    // Storage quota or restriction; ignore so network response still succeeds.
  }
}

async function touchLruEntry(cacheName, key, responseClone) {
  try {
    const cache = await caches.open(cacheName);
    await cache.delete(key);
    await cache.put(key, responseClone);
  } catch {
    // Ignore storage errors during recency updates.
  }
}

async function findCached(request) {
  const direct = await caches.match(request, { ignoreVary: true });
  if (direct) return direct;
  if (typeof request !== 'string' && request.url) {
    return caches.match(request.url, { ignoreVary: true });
  }
  return undefined;
}

async function findCachedIn(cacheName, key) {
  try {
    const cache = await caches.open(cacheName);
    return await cache.match(key, { ignoreVary: true });
  } catch {
    return undefined;
  }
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

  // OSM tiles: passive LRU caching honoring freshness headers; never cache non-OK responses.
  if (url.hostname === OSM_TILE_HOST) {
    const tileKey = url.href;
    let deferredTask = null;
    const responsePromise = (async () => {
      const cached = await findCachedIn(RUNTIME_CACHE, tileKey);
      if (cached && isTileFresh(cached)) {
        deferredTask = touchLruEntry(RUNTIME_CACHE, tileKey, cached.clone());
        return cached;
      }
      try {
        const fresh = await fetch(request);
        if (isCacheableResponse(fresh)) {
          deferredTask = putLruEntry(RUNTIME_CACHE, tileKey, fresh.clone());
          return fresh;
        }
        if (cached && (fresh.status === 429 || fresh.status >= 500)) {
          deferredTask = touchLruEntry(RUNTIME_CACHE, tileKey, cached.clone());
          return cached;
        }
        return fresh;
      } catch {
        if (cached) {
          deferredTask = touchLruEntry(RUNTIME_CACHE, tileKey, cached.clone());
          return cached;
        }
        return offlineResponse();
      }
    })();
    event.respondWith(responsePromise);
    event.waitUntil(responsePromise.then(() => deferredTask));
    return;
  }

  // Other cross-origin GETs: network-first with passive LRU cache and 503 offline fallback.
  const entryKey = url.href;
  let deferredTask = null;
  const responsePromise = (async () => {
    try {
      const fresh = await fetch(request);
      if (isCacheableResponse(fresh)) {
        deferredTask = putLruEntry(RUNTIME_CACHE, entryKey, fresh.clone());
      }
      return fresh;
    } catch {
      const cached = await findCachedIn(RUNTIME_CACHE, entryKey);
      if (cached) {
        deferredTask = touchLruEntry(RUNTIME_CACHE, entryKey, cached.clone());
        return cached;
      }
      return offlineResponse();
    }
  })();
  event.respondWith(responsePromise);
  event.waitUntil(responsePromise.then(() => deferredTask));
});
