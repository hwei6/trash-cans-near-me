/* global self, caches, fetch, Response */
const CACHE_NAME = 'tcnm-shell-v6';
const RUNTIME_CACHE = 'tcnm-runtime-v3';
const MAX_RUNTIME_ENTRIES = 180;
const PRUNE_WRITE_BATCH = 20;
const MAX_RECENCY_TRACKED = 512;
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

// Track recency in memory so fresh tile hits never trigger Cache Storage writes.
const runtimeRecency = new Map();
let recencySeq = 1;
let runtimeWritesSincePrune = 0;
let pruneInFlight = null;
let pruneQueued = false;

function offlineResponse() {
  return new Response('Offline', {
    status: 503,
    statusText: 'Offline',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

function isAbortError(err, request) {
  return Boolean((request && request.signal && request.signal.aborted) || (err && err.name === 'AbortError'));
}

function fetchWithSignal(input, overrides = null, signal = null) {
  const effSignal = signal || (input && typeof input === 'object' ? input.signal : null);
  if (effSignal && effSignal.aborted) {
    const abortErr = new Error('The operation was aborted.');
    abortErr.name = 'AbortError';
    return Promise.reject(abortErr);
  }
  const init = overrides
    ? (effSignal ? { ...overrides, signal: effSignal } : overrides)
    : (effSignal ? { signal: effSignal } : undefined);
  return init ? fetch(input, init) : fetch(input);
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

function recordRecency(key) {
  runtimeRecency.delete(key);
  runtimeRecency.set(key, recencySeq++);
  if (runtimeRecency.size > MAX_RECENCY_TRACKED) {
    const overflow = runtimeRecency.size - MAX_RECENCY_TRACKED;
    const iter = runtimeRecency.keys();
    for (let i = 0; i < overflow; i++) {
      const oldest = iter.next();
      if (oldest.done) break;
      runtimeRecency.delete(oldest.value);
    }
  }
}

async function safeOpenCache(cacheName) {
  try {
    return await caches.open(cacheName);
  } catch {
    return null;
  }
}

async function safeKeys(cache) {
  try {
    return await cache.keys();
  } catch {
    return null;
  }
}

async function safeDelete(cache, key) {
  try {
    return await cache.delete(key);
  } catch {
    return false;
  }
}

async function safePut(cacheName, key, response) {
  const cache = await safeOpenCache(cacheName);
  if (!cache) return false;
  try {
    await cache.put(key, response);
    return true;
  } catch {
    return false;
  }
}

async function safeMatchAny(request) {
  try {
    const direct = await caches.match(request, { ignoreVary: true });
    if (direct) return direct;
  } catch {
    // Degrade gracefully when Cache Storage is unavailable or clearing.
  }
  if (typeof request !== 'string' && request && request.url) {
    try {
      return await caches.match(request.url, { ignoreVary: true });
    } catch {
      return undefined;
    }
  }
  return undefined;
}

async function safeMatchIn(cacheName, key) {
  const cache = await safeOpenCache(cacheName);
  if (!cache) return undefined;
  try {
    return await cache.match(key, { ignoreVary: true });
  } catch {
    return undefined;
  }
}

async function pruneRuntimeCache() {
  const cache = await safeOpenCache(RUNTIME_CACHE);
  if (!cache) return;
  const keys = await safeKeys(cache);
  if (!keys || keys.length <= MAX_RUNTIME_ENTRIES) return;
  const ranked = keys.map((req, idx) => ({
    req,
    ts: runtimeRecency.get(req.url) || 0,
    idx
  }));
  ranked.sort((a, b) => (a.ts - b.ts) || (a.idx - b.idx));
  const excess = ranked.length - MAX_RUNTIME_ENTRIES;
  const toDelete = ranked.slice(0, excess);
  await Promise.all(toDelete.map(async ({ req }) => {
    await safeDelete(cache, req);
    runtimeRecency.delete(req.url);
  }));
}

function scheduleRuntimePrune() {
  if (pruneInFlight) {
    pruneQueued = true;
    return pruneInFlight;
  }
  pruneQueued = false;
  runtimeWritesSincePrune = 0;
  pruneInFlight = (async () => {
    try {
      do {
        pruneQueued = false;
        runtimeWritesSincePrune = 0;
        await pruneRuntimeCache();
      } while (pruneQueued);
    } finally {
      pruneInFlight = null;
    }
  })();
  return pruneInFlight;
}

async function putRuntimeEntry(key, response) {
  const stored = await safePut(RUNTIME_CACHE, key, response);
  if (!stored) return;
  recordRecency(key);
  runtimeWritesSincePrune += 1;
  if (runtimeWritesSincePrune >= PRUNE_WRITE_BATCH) {
    await scheduleRuntimePrune();
  }
}

async function cacheExternalAsset(cache, url) {
  try {
    const resp = await fetch(url, { mode: 'cors', credentials: 'omit' });
    if (isCacheableResponse(resp)) {
      try {
        await cache.put(url, resp.clone());
      } catch {
        // Ignore storage quota or restriction errors.
      }
    }
  } catch {
    // Allow install to succeed even if the CDN is unreachable.
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const cache = await safeOpenCache(CACHE_NAME);
    if (cache) {
      try {
        await cache.addAll(APP_SHELL);
      } catch {
        // Allow install to finish under restricted storage.
      }
      await Promise.all(EXTERNAL_PRECACHE.map((url) => cacheExternalAsset(cache, url)));
    }
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    try {
      const keys = await caches.keys();
      await Promise.all(keys.map(async (key) => {
        if (key !== CACHE_NAME && key !== RUNTIME_CACHE) {
          try {
            await caches.delete(key);
          } catch {
            // Ignore deletion failures during activation.
          }
        }
      }));
    } catch {
      // Ignore Cache Storage errors during activation.
    }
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
      let deferredTask = null;
      const responsePromise = (async () => {
        try {
          const fresh = await fetchWithSignal(request);
          if (isCacheableResponse(fresh)) {
            deferredTask = safePut(CACHE_NAME, request, fresh.clone());
          }
          return fresh;
        } catch (err) {
          if (isAbortError(err, request)) throw err;
          const cached = await safeMatchAny(request);
          if (cached) return cached;
          if (request.mode === 'navigate') {
            const fallback = await safeMatchIn(CACHE_NAME, './index.html');
            if (fallback) return fallback;
          }
          return offlineResponse();
        }
      })();
      event.respondWith(responsePromise);
      event.waitUntil(responsePromise.then(() => deferredTask, () => null));
      return;
    }

    let deferredTask = null;
    const responsePromise = (async () => {
      const cached = await safeMatchAny(request);
      if (cached) return cached;
      try {
        const fresh = await fetchWithSignal(request);
        if (isCacheableResponse(fresh)) {
          deferredTask = safePut(CACHE_NAME, request, fresh.clone());
        }
        return fresh;
      } catch (err) {
        if (isAbortError(err, request)) throw err;
        return offlineResponse();
      }
    })();
    event.respondWith(responsePromise);
    event.waitUntil(responsePromise.then(() => deferredTask, () => null));
    return;
  }

  // Pinned MapLibre assets: cache-first in shell cache so tile eviction never drops them.
  if (EXTERNAL_PRECACHE_SET.has(url.href)) {
    let deferredTask = null;
    const responsePromise = (async () => {
      const cached = await safeMatchAny(request);
      if (cached) return cached;
      try {
        const fresh = await fetchWithSignal(url.href, { mode: 'cors', credentials: 'omit' }, request.signal);
        if (isCacheableResponse(fresh)) {
          deferredTask = safePut(CACHE_NAME, url.href, fresh.clone());
        }
        return fresh;
      } catch (err) {
        if (isAbortError(err, request)) throw err;
        return offlineResponse();
      }
    })();
    event.respondWith(responsePromise);
    event.waitUntil(responsePromise.then(() => deferredTask, () => null));
    return;
  }

  // OSM tiles: passive caching with coalesced LRU pruning; never cache non-OK responses or mask online errors.
  if (url.hostname === OSM_TILE_HOST) {
    const tileKey = url.href;
    let deferredTask = null;
    const responsePromise = (async () => {
      const cached = await safeMatchIn(RUNTIME_CACHE, tileKey);
      if (cached && isTileFresh(cached)) {
        recordRecency(tileKey);
        return cached;
      }
      try {
        const fresh = await fetchWithSignal(request);
        if (isCacheableResponse(fresh)) {
          deferredTask = putRuntimeEntry(tileKey, fresh.clone());
          return fresh;
        }
        if (cached && (fresh.status === 429 || fresh.status >= 500)) {
          recordRecency(tileKey);
          return cached;
        }
        return fresh;
      } catch (err) {
        if (isAbortError(err, request)) throw err;
        if (cached) {
          recordRecency(tileKey);
          return cached;
        }
        return offlineResponse();
      }
    })();
    event.respondWith(responsePromise);
    event.waitUntil(responsePromise.then(() => deferredTask, () => null));
    return;
  }

  // Other cross-origin GETs: network-first with coalesced LRU cache and 503 offline fallback.
  const entryKey = url.href;
  let deferredTask = null;
  const responsePromise = (async () => {
    try {
      const fresh = await fetchWithSignal(request);
      if (isCacheableResponse(fresh)) {
        deferredTask = putRuntimeEntry(entryKey, fresh.clone());
      }
      return fresh;
    } catch (err) {
      if (isAbortError(err, request)) throw err;
      const cached = await safeMatchIn(RUNTIME_CACHE, entryKey);
      if (cached) {
        recordRecency(entryKey);
        return cached;
      }
      return offlineResponse();
    }
  })();
  event.respondWith(responsePromise);
  event.waitUntil(responsePromise.then(() => deferredTask, () => null));
});
