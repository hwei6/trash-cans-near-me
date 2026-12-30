/* global self, caches, fetch, Response */
const CACHE_NAME = 'tcnm-shell-v8';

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
const SNAPSHOT_PATH_RE = /(?:^|\/)data\/snapshots\//;

function offlineResponse() {
  return new Response('Offline', {
    status: 503,
    statusText: 'Offline',
    headers: { 'Content-Type': 'text/plain; charset=utf-8' }
  });
}

function makeAbortError() {
  const err = new Error('The operation was aborted.');
  err.name = 'AbortError';
  return err;
}

function isAbortError(err, request) {
  return Boolean((request && request.signal && request.signal.aborted) || (err && err.name === 'AbortError'));
}

function isCacheableResponse(response) {
  return Boolean(response && response.ok && response.type !== 'opaque' && response.type !== 'error');
}

async function safeOpenCache(cacheName) {
  try {
    return await caches.open(cacheName);
  } catch {
    return null;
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

const STORAGE_RESTRICTION_ERRORS = new Set([
  'QuotaExceededError',
  'SecurityError',
  'InvalidStateError'
]);

function isStorageRestrictionError(err) {
  return Boolean(err && STORAGE_RESTRICTION_ERRORS.has(err.name));
}

async function openShellCacheForInstall() {
  if (typeof caches === 'undefined' || typeof caches.open !== 'function') {
    return null;
  }
  try {
    return await caches.open(CACHE_NAME);
  } catch (err) {
    if (isStorageRestrictionError(err)) return null;
    throw err;
  }
}

async function fetchAppShellEntries() {
  return Promise.all(APP_SHELL.map(async (assetUrl) => {
    const resp = await fetch(assetUrl);
    if (!isCacheableResponse(resp)) {
      throw new Error(`App shell fetch failed (${resp ? resp.status : 'no response'}): ${assetUrl}`);
    }
    return [assetUrl, resp];
  }));
}

async function writeAppShellEntries(cache, entries) {
  for (const [assetUrl, resp] of entries) {
    try {
      await cache.put(assetUrl, resp);
    } catch (err) {
      if (isStorageRestrictionError(err)) return;
      throw err;
    }
  }
}

async function cacheExternalAsset(cache, url) {
  let resp;
  try {
    resp = await fetch(url, { mode: 'cors', credentials: 'omit' });
  } catch {
    // Allow install to succeed even if the CDN is unreachable.
    return;
  }
  if (!isCacheableResponse(resp)) return;
  try {
    await cache.put(url, resp.clone());
  } catch (err) {
    if (isStorageRestrictionError(err)) return;
    throw err;
  }
}

self.addEventListener('install', (event) => {
  event.waitUntil((async () => {
    const shellEntries = await fetchAppShellEntries();
    const cache = await openShellCacheForInstall();
    if (cache) {
      await writeAppShellEntries(cache, shellEntries);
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
        if (key !== CACHE_NAME) {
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

  // Same-origin app shell: network-first for code/markup, cache-first for static icons/assets.
  if (url.origin === self.location.origin) {
    // Keep regional snapshot JSON out of the shell cache.
    if (SNAPSHOT_PATH_RE.test(url.pathname)) {
      event.respondWith((async () => {
        if (request.signal && request.signal.aborted) {
          throw makeAbortError();
        }
        try {
          return await fetch(request);
        } catch (err) {
          if (isAbortError(err, request)) throw err;
          return offlineResponse();
        }
      })());
      return;
    }

    const useNetworkFirst = request.mode === 'navigate' || NETWORK_FIRST_EXT.test(url.pathname);
    if (useNetworkFirst) {
      let deferredTask = null;
      const responsePromise = (async () => {
        if (request.signal && request.signal.aborted) {
          throw makeAbortError();
        }
        try {
          const fresh = await fetch(request);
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
      if (request.signal && request.signal.aborted) {
        throw makeAbortError();
      }
      try {
        const fresh = await fetch(request);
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

  // Pinned MapLibre assets: cache-first in shell cache for offline reloads.
  if (EXTERNAL_PRECACHE_SET.has(url.href)) {
    let deferredTask = null;
    const responsePromise = (async () => {
      const cached = await safeMatchAny(request);
      if (cached) return cached;
      if (request.signal && request.signal.aborted) {
        throw makeAbortError();
      }
      try {
        const init = request.signal
          ? { mode: 'cors', credentials: 'omit', signal: request.signal }
          : { mode: 'cors', credentials: 'omit' };
        const fresh = await fetch(url.href, init);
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

  // Bypass OSM tiles, Photon, Overpass, and all other cross-origin requests so the browser handles HTTP caching and aborts natively.
});
