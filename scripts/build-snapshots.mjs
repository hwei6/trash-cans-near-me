import dns from 'node:dns';
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  OVERPASS_ENDPOINTS,
  buildOverpassQuery,
  classifyFeature,
  compactProperties,
  createOverpassMirrorState,
  getAvailableOverpassMirrors,
  getEarliestOverpassRetryMs,
  isFailoverEligibleError,
  recordOverpassFailure,
  recordOverpassSuccess
} from '../main.js';
import { SNAPSHOT_REGIONS } from './snapshot-regions.mjs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const DEFAULT_OUT_DIR = path.resolve(__dirname, '../data/snapshots');

export const SNAPSHOT_OVERPASS_ENDPOINTS = [
  ...OVERPASS_ENDPOINTS,
  'https://maps.mail.ru/osm/tools/overpass/api/interpreter'
];
export const SNAPSHOT_USER_AGENT = 'trash-cans-near-me-snapshots/1.0 (+https://github.com/hwei6/trash-cans-near-me)';

const SNAPSHOT_VERSION = 1;
const DEFAULT_TILE_SIZE_DEG = 0.13;
const DEFAULT_MIN_TILE_SIZE_DEG = 0.03;
const DEFAULT_DELAY_MS = 1500;
const DEFAULT_TIMEOUT_MS = 30000;
const DEFAULT_QUERY_TIMEOUT_SEC = 25;
const DEFAULT_MAXSIZE_BYTES = 16777216;
const DEFAULT_MAX_RETRIES = 2;
const DEFAULT_RETRY_BASE_MS = 2000;
const DEFAULT_RETRY_MAX_MS = 30000;
const MAX_SUBDIVIDE_DEPTH = 4;

const STRIPPED_ITEM_PROP_KEYS = new Set(['@id', '__class', '__cell', 'source']);
const TRANSIENT_NETWORK_RE = /fetch failed|econnreset|etimedout|econnrefused|enotfound|enetunreach|ehostunreach|und_err_/i;

function configureIpv4FirstDns() {
  if (typeof dns.setDefaultResultOrder === 'function') {
    try {
      dns.setDefaultResultOrder('ipv4first');
    } catch {
      // Ignore unsupported DNS configuration environments.
    }
  }
}

export function resolveSnapshotEndpoints(envValue = process.env.OVERPASS_SNAPSHOT_ENDPOINTS) {
  if (typeof envValue === 'string' && envValue.trim()) {
    const parsed = envValue
      .split(',')
      .map((s) => s.trim())
      .filter((s) => /^https?:\/\//i.test(s));
    if (parsed.length) return parsed;
  }
  return [...SNAPSHOT_OVERPASS_ENDPOINTS];
}

function endpointHost(endpoint) {
  if (!endpoint) return '';
  try {
    return new URL(endpoint).host;
  } catch {
    return String(endpoint);
  }
}

export function formatNetworkError(err, endpoint = '') {
  if (!err) return 'unknown error';
  const parts = [];
  const host = endpointHost(endpoint || err.endpoint);
  if (host) parts.push(host);
  const status = Number(err.status);
  if (Number.isFinite(status) && status > 0) {
    parts.push(`HTTP ${status}`);
  }
  if (err.timedOut) {
    parts.push('timeout');
  }
  const msg = err.message || String(err);
  if (msg) parts.push(msg);
  const causeCode = err.cause?.code || err.code;
  if (causeCode && !msg.includes(String(causeCode))) {
    parts.push(`cause=${causeCode}`);
  }
  const causeMsg = err.cause?.message;
  if (causeMsg && causeMsg !== msg && !msg.includes(String(causeMsg))) {
    parts.push(`causeMessage=${causeMsg}`);
  }
  if (Array.isArray(err.cause?.errors) && err.cause.errors.length) {
    const nested = err.cause.errors
      .map((e) => e?.code || e?.message)
      .filter(Boolean)
      .slice(0, 3)
      .join(',');
    if (nested) parts.push(`nested=${nested}`);
  }
  return parts.join(' | ');
}

function isRetryableTileError(err) {
  if (isFailoverEligibleError(err)) return true;
  if (!err || (err.name === 'AbortError' && !err.timedOut)) return false;
  if (Number(err.status) > 0) return false;
  const detail = [err.message, err.code, err.cause?.code, err.cause?.message].filter(Boolean).join(' ');
  return TRANSIENT_NETWORK_RE.test(detail);
}

function wrapTileError(err) {
  if (!err || err.formatted) return err;
  const wrapped = new Error(formatNetworkError(err, err.endpoint), { cause: err });
  wrapped.status = err.status;
  wrapped.timedOut = err.timedOut;
  wrapped.isInvalidPayload = err.isInvalidPayload;
  wrapped.isRuntimeRemark = err.isRuntimeRemark;
  wrapped.retryAfterMs = err.retryAfterMs;
  wrapped.endpoint = err.endpoint;
  wrapped.formatted = true;
  return wrapped;
}

function roundCoord(value) {
  return Number(value.toFixed(6));
}

function defaultSleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

function parseRetryAfterMs(value) {
  if (!value) return 0;
  const trimmed = String(value).trim();
  if (!/^\d+$/.test(trimmed)) return 0;
  const ms = parseInt(trimmed, 10) * 1000;
  return Number.isFinite(ms) && ms > 0 ? Math.min(60000, ms) : 0;
}

function isTimeoutOrGatewayError(err) {
  if (!err) return false;
  if (err.timedOut) return true;
  const status = err.status;
  return status === 408 || status === 504;
}

export function chunkBBox(bbox, tileSizeDeg = DEFAULT_TILE_SIZE_DEG) {
  if (!Array.isArray(bbox) || bbox.length !== 4 || !bbox.every(Number.isFinite)) {
    throw new Error('Invalid region bounding box');
  }
  if (!Number.isFinite(tileSizeDeg) || tileSizeDeg <= 0) {
    throw new Error('Invalid tileSizeDeg');
  }
  const [rawW, rawS, rawE, rawN] = bbox;
  const west = Math.min(rawW, rawE);
  const east = Math.max(rawW, rawE);
  const south = Math.min(rawS, rawN);
  const north = Math.max(rawS, rawN);
  if (west === east || south === north) return [];

  const cols = Math.max(1, Math.ceil((east - west - 1e-9) / tileSizeDeg));
  const rows = Math.max(1, Math.ceil((north - south - 1e-9) / tileSizeDeg));
  const lonStep = (east - west) / cols;
  const latStep = (north - south) / rows;
  const tiles = [];

  for (let row = 0; row < rows; row++) {
    const s = row === 0 ? south : south + row * latStep;
    const n = row === rows - 1 ? north : south + (row + 1) * latStep;
    for (let col = 0; col < cols; col++) {
      const w = col === 0 ? west : west + col * lonStep;
      const e = col === cols - 1 ? east : west + (col + 1) * lonStep;
      tiles.push([roundCoord(w), roundCoord(s), roundCoord(e), roundCoord(n)]);
    }
  }
  return tiles;
}

export function subdivideBBox(bbox) {
  const [w, s, e, n] = bbox;
  const midLon = (w + e) / 2;
  const midLat = (s + n) / 2;
  return [
    [roundCoord(w), roundCoord(s), roundCoord(midLon), roundCoord(midLat)],
    [roundCoord(midLon), roundCoord(s), roundCoord(e), roundCoord(midLat)],
    [roundCoord(w), roundCoord(midLat), roundCoord(midLon), roundCoord(n)],
    [roundCoord(midLon), roundCoord(midLat), roundCoord(e), roundCoord(n)]
  ];
}

export function serializeSnapshotItem(el) {
  if (!el || el.type !== 'node') return null;
  if (el.id === undefined || el.id === null || el.id === '') return null;
  if (!Number.isFinite(el.lat) || !Number.isFinite(el.lon)) return null;

  const rawTags = el.tags && typeof el.tags === 'object' ? el.tags : {};
  const cls = classifyFeature(rawTags);
  const compacted = compactProperties(rawTags);
  const props = {};
  for (const [k, v] of Object.entries(compacted)) {
    if (STRIPPED_ITEM_PROP_KEYS.has(k)) continue;
    props[k] = v;
  }

  const numericId = Number(el.id);
  const id = Number.isInteger(numericId) && String(numericId) === String(el.id) ? numericId : String(el.id);
  const lon = roundCoord(el.lon);
  const lat = roundCoord(el.lat);

  if (Object.keys(props).length === 0) {
    return [id, lon, lat, cls];
  }
  const sortedProps = {};
  for (const k of Object.keys(props).sort()) {
    sortedProps[k] = props[k];
  }
  return [id, lon, lat, cls, sortedProps];
}

function compareItemIds(a, b) {
  const idA = a[0];
  const idB = b[0];
  if (typeof idA === 'number' && typeof idB === 'number') {
    return idA - idB;
  }
  const sa = String(idA);
  const sb = String(idB);
  if (sa < sb) return -1;
  if (sa > sb) return 1;
  return 0;
}

export function normalizeSnapshotItems(elements) {
  const byId = new Map();
  for (const el of elements || []) {
    const item = serializeSnapshotItem(el);
    if (!item) continue;
    byId.set(String(item[0]), item);
  }
  return [...byId.values()].sort(compareItemIds);
}

const OVERPASS_RUNTIME_ERROR_RE = /\b(runtime error|timed out|timeout|out of memory|quota|rate limit|too many requests|memory limit|abort(?:ed)?)\b/i;
const OVERPASS_SUBDIVIDE_REMARK_RE = /\b(timed out|timeout|out of memory|memory limit)\b/i;
const OVERPASS_RATE_LIMIT_REMARK_RE = /\b(quota|rate limit|too many requests)\b/i;

export function validateOverpassPayload(data, endpoint = '') {
  if (!data || typeof data !== 'object' || !Array.isArray(data.elements)) {
    const err = new Error(`Overpass invalid payload (${endpoint || 'unknown'})`);
    err.isInvalidPayload = true;
    err.endpoint = endpoint;
    throw err;
  }
  const remark = typeof data.remark === 'string' ? data.remark.trim() : '';
  if (remark && OVERPASS_RUNTIME_ERROR_RE.test(remark)) {
    const err = new Error(`Overpass runtime error: ${remark}`);
    err.isInvalidPayload = true;
    err.isRuntimeRemark = true;
    err.remark = remark;
    err.endpoint = endpoint;
    if (OVERPASS_SUBDIVIDE_REMARK_RE.test(remark)) {
      err.timedOut = true;
      err.status = 504;
    } else if (OVERPASS_RATE_LIMIT_REMARK_RE.test(remark)) {
      err.status = 429;
    }
    throw err;
  }
  return data.elements;
}

export async function fetchOverpassTile(
  bbox,
  {
    mirrorState,
    fetchImpl = fetch,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    queryTimeoutSec = DEFAULT_QUERY_TIMEOUT_SEC,
    maxSizeBytes = DEFAULT_MAXSIZE_BYTES,
    maxRetries = DEFAULT_MAX_RETRIES,
    retryBaseMs = DEFAULT_RETRY_BASE_MS,
    retryMaxMs = DEFAULT_RETRY_MAX_MS,
    sleepFn = defaultSleep,
    nowFn = Date.now,
    logger = console
  } = {}
) {
  const query = buildOverpassQuery(bbox, queryTimeoutSec, maxSizeBytes);
  const body = new URLSearchParams({ data: query });
  let lastErr = null;

  for (let round = 0; round <= maxRetries; round++) {
    let candidates = getAvailableOverpassMirrors(mirrorState, nowFn());
    if (!candidates.length) {
      const waitMs = Math.min(retryMaxMs, Math.max(500, getEarliestOverpassRetryMs(mirrorState, nowFn())));
      if (round < maxRetries) {
        await sleepFn(waitMs);
        candidates = getAvailableOverpassMirrors(mirrorState, nowFn());
      }
      if (!candidates.length) {
        candidates = [...mirrorState.endpoints];
      }
    }

    for (const endpoint of candidates) {
      const controller = new AbortController();
      let timedOut = false;
      const timer = setTimeout(() => {
        timedOut = true;
        controller.abort();
      }, timeoutMs);

      try {
        const resp = await fetchImpl(endpoint, {
          method: 'POST',
          body,
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
            Accept: 'application/json',
            'User-Agent': SNAPSHOT_USER_AGENT
          },
          signal: controller.signal
        });
        if (!resp.ok) {
          const err = new Error(`Overpass error ${resp.status}`);
          err.status = resp.status;
          err.endpoint = endpoint;
          const retryAfterMs = parseRetryAfterMs(resp.headers?.get?.('Retry-After'));
          if (retryAfterMs > 0) err.retryAfterMs = retryAfterMs;
          throw err;
        }
        let data;
        try {
          data = await resp.json();
        } catch (parseErr) {
          if (parseErr && typeof parseErr === 'object') {
            parseErr.isInvalidPayload = true;
            parseErr.endpoint = endpoint;
          }
          throw parseErr;
        }
        if (timedOut) {
          const timeoutErr = new Error('Overpass timeout');
          timeoutErr.name = 'AbortError';
          timeoutErr.timedOut = true;
          timeoutErr.endpoint = endpoint;
          throw timeoutErr;
        }
        const elements = validateOverpassPayload(data, endpoint);
        recordOverpassSuccess(mirrorState, endpoint);
        return elements;
      } catch (err) {
        if (err && typeof err === 'object') {
          if (timedOut) err.timedOut = true;
          if (!err.endpoint) err.endpoint = endpoint;
        }
        if (!isRetryableTileError(err)) {
          throw wrapTileError(err);
        }
        logger?.warn?.(`[snapshots] tile attempt ${round + 1}/${maxRetries + 1} failed: ${formatNetworkError(err, endpoint)}`);
        recordOverpassFailure(mirrorState, endpoint, err, nowFn());
        lastErr = err;
      } finally {
        clearTimeout(timer);
      }
    }

    if (round < maxRetries) {
      const retryAfterMs = Number.isFinite(lastErr?.retryAfterMs) ? lastErr.retryAfterMs : 0;
      const delayMs = Math.min(retryMaxMs, Math.max(retryAfterMs, retryBaseMs * (2 ** round)));
      await sleepFn(delayMs);
    }
  }

  throw lastErr ? wrapTileError(lastErr) : new Error('All Overpass endpoints failed');
}

export async function fetchTileWithSubdivision(bbox, opts, depth = 0) {
  const {
    minTileSizeDeg = DEFAULT_MIN_TILE_SIZE_DEG,
    delayMs = DEFAULT_DELAY_MS,
    sleepFn = defaultSleep,
    onRequest = null
  } = opts;
  if (typeof onRequest === 'function') onRequest(bbox, depth);
  try {
    return await fetchOverpassTile(bbox, opts);
  } catch (err) {
    const span = Math.max(bbox[2] - bbox[0], bbox[3] - bbox[1]);
    if (isTimeoutOrGatewayError(err) && depth < MAX_SUBDIVIDE_DEPTH && span > minTileSizeDeg + 1e-6) {
      const subTiles = subdivideBBox(bbox);
      const merged = [];
      for (const sub of subTiles) {
        if (delayMs > 0) await sleepFn(delayMs);
        const subElements = await fetchTileWithSubdivision(sub, opts, depth + 1);
        merged.push(...subElements);
      }
      return merged;
    }
    throw err;
  }
}

export async function readJsonIfExists(filePath) {
  try {
    const raw = await fs.readFile(filePath, 'utf8');
    return JSON.parse(raw);
  } catch (err) {
    if (err && err.code === 'ENOENT') return null;
    return null;
  }
}

function sameBBox(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== 4 || b.length !== 4) return false;
  return a.every((v, i) => Number(v) === Number(b[i]));
}

export async function buildRegionSnapshot(
  region,
  {
    outDir = DEFAULT_OUT_DIR,
    mirrorState = createOverpassMirrorState(SNAPSHOT_OVERPASS_ENDPOINTS),
    fetchImpl = fetch,
    tileSizeDeg = DEFAULT_TILE_SIZE_DEG,
    minTileSizeDeg = DEFAULT_MIN_TILE_SIZE_DEG,
    delayMs = DEFAULT_DELAY_MS,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    queryTimeoutSec = DEFAULT_QUERY_TIMEOUT_SEC,
    maxSizeBytes = DEFAULT_MAXSIZE_BYTES,
    maxRetries = DEFAULT_MAX_RETRIES,
    retryBaseMs = DEFAULT_RETRY_BASE_MS,
    retryMaxMs = DEFAULT_RETRY_MAX_MS,
    sleepFn = defaultSleep,
    nowFn = Date.now,
    logger = console
  } = {}
) {
  const tiles = chunkBBox(region.bbox, tileSizeDeg);
  const allElements = [];
  let reqCount = 0;

  for (let i = 0; i < tiles.length; i++) {
    if (reqCount > 0 && delayMs > 0) {
      await sleepFn(delayMs);
    }
    const elements = await fetchTileWithSubdivision(tiles[i], {
      mirrorState,
      fetchImpl,
      minTileSizeDeg,
      delayMs,
      timeoutMs,
      queryTimeoutSec,
      maxSizeBytes,
      maxRetries,
      retryBaseMs,
      retryMaxMs,
      sleepFn,
      nowFn,
      logger,
      onRequest: () => {
        reqCount += 1;
      }
    });
    allElements.push(...elements);
  }

  const items = normalizeSnapshotItems(allElements);
  const fileName = `${region.id}.json`;
  const filePath = path.join(outDir, fileName);
  const existing = await readJsonIfExists(filePath);
  const existingUnchanged = Boolean(
    existing &&
    existing.version === SNAPSHOT_VERSION &&
    existing.id === region.id &&
    existing.name === region.name &&
    sameBBox(existing.bbox, region.bbox) &&
    Array.isArray(existing.items) &&
    JSON.stringify(existing.items) === JSON.stringify(items) &&
    typeof existing.generatedAt === 'string' &&
    existing.generatedAt.length > 0
  );

  if (existingUnchanged) {
    logger?.log?.(`[snapshots] ${region.id}: unchanged (${items.length} bins)`);
    return {
      changed: false,
      entry: {
        id: region.id,
        name: region.name,
        bbox: region.bbox.map(roundCoord),
        file: fileName,
        count: items.length,
        generatedAt: existing.generatedAt
      }
    };
  }

  const generatedAt = new Date(nowFn()).toISOString();
  const payload = {
    version: SNAPSHOT_VERSION,
    id: region.id,
    name: region.name,
    bbox: region.bbox.map(roundCoord),
    generatedAt,
    count: items.length,
    items
  };
  await fs.mkdir(outDir, { recursive: true });
  await fs.writeFile(filePath, `${JSON.stringify(payload)}\n`, 'utf8');
  logger?.log?.(`[snapshots] ${region.id}: wrote ${items.length} bins across ${reqCount} request(s)`);
  return {
    changed: true,
    entry: {
      id: region.id,
      name: region.name,
      bbox: payload.bbox,
      file: fileName,
      count: items.length,
      generatedAt
    }
  };
}

export async function runSnapshotBuild({
  regions = SNAPSHOT_REGIONS,
  regionSlug = null,
  outDir = DEFAULT_OUT_DIR,
  endpoints = resolveSnapshotEndpoints(),
  fetchImpl = fetch,
  tileSizeDeg = DEFAULT_TILE_SIZE_DEG,
  minTileSizeDeg = DEFAULT_MIN_TILE_SIZE_DEG,
  delayMs = DEFAULT_DELAY_MS,
  timeoutMs = DEFAULT_TIMEOUT_MS,
  queryTimeoutSec = DEFAULT_QUERY_TIMEOUT_SEC,
  maxSizeBytes = DEFAULT_MAXSIZE_BYTES,
  maxRetries = DEFAULT_MAX_RETRIES,
  retryBaseMs = DEFAULT_RETRY_BASE_MS,
  retryMaxMs = DEFAULT_RETRY_MAX_MS,
  sleepFn = defaultSleep,
  nowFn = Date.now,
  logger = console
} = {}) {
  const targets = regionSlug && regionSlug !== 'all'
    ? regions.filter((r) => r.id === regionSlug)
    : [...regions];
  if (!targets.length) {
    throw new Error(`Unknown snapshot region: ${regionSlug}`);
  }

  await fs.mkdir(outDir, { recursive: true });
  const indexPath = path.join(outDir, 'index.json');
  const existingIndex = await readJsonIfExists(indexPath);
  const entryMap = new Map();
  if (existingIndex && Array.isArray(existingIndex.regions)) {
    for (const entry of existingIndex.regions) {
      if (entry && typeof entry.id === 'string' && entry.id) {
        entryMap.set(entry.id, entry);
      }
    }
  }

  const mirrorState = createOverpassMirrorState(endpoints);
  let succeeded = 0;
  let failed = 0;
  let anyChanged = false;
  const failures = [];

  for (let i = 0; i < targets.length; i++) {
    const region = targets[i];
    if (i > 0 && delayMs > 0) {
      await sleepFn(delayMs);
    }
    try {
      const res = await buildRegionSnapshot(region, {
        outDir,
        mirrorState,
        fetchImpl,
        tileSizeDeg,
        minTileSizeDeg,
        delayMs,
        timeoutMs,
        queryTimeoutSec,
        maxSizeBytes,
        maxRetries,
        retryBaseMs,
        retryMaxMs,
        sleepFn,
        nowFn,
        logger
      });
      succeeded += 1;
      if (res.changed) anyChanged = true;
      entryMap.set(region.id, res.entry);
    } catch (err) {
      failed += 1;
      const errMsg = err?.formatted ? err.message : formatNetworkError(err, err?.endpoint);
      failures.push({ id: region.id, message: errMsg });
      logger?.warn?.(`[snapshots] ${region.id}: failed (${errMsg}); preserving previous data`);
      // Keep any previously written snapshot file and manifest entry untouched.
      if (!entryMap.has(region.id)) {
        const existingFile = await readJsonIfExists(path.join(outDir, `${region.id}.json`));
        if (existingFile && existingFile.version === SNAPSHOT_VERSION && Number.isFinite(existingFile.count)) {
          entryMap.set(region.id, {
            id: region.id,
            name: existingFile.name || region.name,
            bbox: existingFile.bbox || region.bbox.map(roundCoord),
            file: `${region.id}.json`,
            count: existingFile.count,
            generatedAt: existingFile.generatedAt || null
          });
        }
      }
    }
  }

  const orderMap = new Map(regions.map((r, idx) => [r.id, idx]));
  const orderedRegions = [...entryMap.values()].sort((a, b) => {
    const ia = orderMap.has(a.id) ? orderMap.get(a.id) : Number.MAX_SAFE_INTEGER;
    const ib = orderMap.has(b.id) ? orderMap.get(b.id) : Number.MAX_SAFE_INTEGER;
    if (ia !== ib) return ia - ib;
    return a.id.localeCompare(b.id);
  });

  const prevSerialized = existingIndex ? JSON.stringify(existingIndex.regions || []) : null;
  const nextSerialized = JSON.stringify(orderedRegions);
  const indexChanged = !existingIndex || anyChanged || prevSerialized !== nextSerialized;
  const updatedAt = indexChanged
    ? new Date(nowFn()).toISOString()
    : (existingIndex.updatedAt ?? null);

  const nextIndex = {
    version: SNAPSHOT_VERSION,
    updatedAt,
    regions: orderedRegions
  };

  if (indexChanged) {
    await fs.writeFile(indexPath, `${JSON.stringify(nextIndex, null, 2)}\n`, 'utf8');
  }

  return { succeeded, failed, anyChanged, indexChanged, failures, index: nextIndex };
}

function parseCliArgs(argv) {
  let regionSlug = 'all';
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--all') {
      regionSlug = 'all';
    } else if (arg === '--region') {
      const next = argv[i + 1];
      if (!next) throw new Error('--region requires a slug argument');
      regionSlug = next.trim();
      i += 1;
    } else if (arg.startsWith('--region=')) {
      regionSlug = arg.slice('--region='.length).trim();
    } else {
      throw new Error(`Unknown argument: ${arg}`);
    }
  }
  return { regionSlug };
}

const isMainModule = process.argv[1] && path.resolve(process.argv[1]) === __filename;
if (isMainModule) {
  configureIpv4FirstDns();
  (async () => {
    const { regionSlug } = parseCliArgs(process.argv.slice(2));
    const result = await runSnapshotBuild({ regionSlug });
    if (result.succeeded === 0 && result.failed > 0) {
      console.error(`[snapshots] all ${result.failed} requested region(s) failed.`);
      process.exitCode = 1;
    } else if (result.failed > 0) {
      console.warn(`[snapshots] completed with ${result.succeeded} succeeded and ${result.failed} failed.`);
    }
  })().catch((err) => {
    console.error(`[snapshots] ${err?.message || err}`);
    process.exitCode = 1;
  });
}
