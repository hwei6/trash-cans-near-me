export const OVERPASS_ENDPOINTS = [
  'https://overpass-api.de/api/interpreter',
  'https://overpass.private.coffee/api/interpreter'
];
const GEOCODE_ENDPOINT = 'https://photon.komoot.io/api/';
const SNAPSHOT_INDEX_URL = './data/snapshots/index.json';
const SNAPSHOT_BASE_DIR = './data/snapshots/';
const SNAPSHOT_MANIFEST_TIMEOUT_MS = 2000;
const SNAPSHOT_FETCH_TIMEOUT_MS = 15000;

const LS_FEATURES_KEY = 'tcnm:features:v2';
const LS_CELLS_KEY = 'tcnm:cells:v2';
const LS_PREFS_KEY = 'tcnm:prefs:v1';
const LEGACY_KEYS = [
  'tcnm:features:v1',
  'tcnm:ts:v1',
  'tcnm:cells:v1',
  'mlbtrash:features:v1',
  'mlbtrash:ts:v1',
  'mlbtrash:cells:v1'
];

const CACHE_MAX_AGE_MS = 1000 * 60 * 60 * 24 * 7;
const MAX_CACHED_FEATURES = 8000;

const SS_HEALTHY_MIRROR_KEY = 'tcnm:overpass-mirror:v1';
const STICKY_MIRROR_MAX_AGE_MS = 1000 * 60 * 30;

const FETCH_GRID_SIZE_DEG = 0.04;
const ADAPTIVE_SUBBOX_DEG = 0.02;
const MIN_FETCH_ZOOM = 12;
const MAX_CELLS_PER_BATCH = 4;
const MAX_RAW_GRID_CELLS = 64;
const FALLBACK_GRID_RADIUS_CELLS = 2;
const FOLLOWUP_BATCH_DELAY_MS = 600;
const MAX_FOLLOWUP_BATCHES_PER_VIEW = 6;
const SUBBOX_PARENT_HOLD_MS = 60000;
const SEARCH_CELL_RADIUS_DEG = 0.025;
const MAX_GEOCODE_BOUNDS_SPAN_DEG = 0.6;
const MOVEEND_DEBOUNCE_MS = 250;

const OVERPASS_TIMEOUT_MS = 15000;
const OVERPASS_MAXSIZE_BYTES = 4194304;
const OVERPASS_MIRROR_COOLDOWN_MS = 15000;
const OVERPASS_NETWORK_COOLDOWN_MS = 20000;
const OVERPASS_CONN_REFUSED_COOLDOWN_MS = 20000;
const OVERPASS_TIMEOUT_COOLDOWN_MS = 8000;
const OVERPASS_TIMEOUT_COOLDOWN_MAX_MS = 30000;
const OVERPASS_SERVER_COOLDOWN_MS = 8000;
const OVERPASS_COOLDOWN_MAX_MS = 60000;
const OVERPASS_MANUAL_RETRY_MIN_WAIT_MS = 5000;
const TILE_SLOW_MS = 6000;
const TILE_HINT_COOLDOWN_MS = 15000;
const TILE_SLOW_COOLDOWN_MS = 30000;
const GEOCODE_TIMEOUT_MS = 10000;
const GEOCODE_DEBOUNCE_MS = 350;
const GEOCODE_MIN_CHARS = 3;
const GEOCODE_CACHE_MAX = 50;
const GEOCODE_POSITIVE_TTL_MS = 1000 * 60 * 10;
const GEOCODE_NEGATIVE_TTL_MS = 1000 * 60;

const US_DEFAULT_BIAS = [-98.5795, 39.8283];
const NEAREST_LIST_LIMIT = 8;
const NEAREST_MAX_FALLBACK_METERS = 50000;
const USER_ORIGIN_MAX_DIST_METERS = 25000;

const BACKOFF_BASE_MS = 3000;
const BACKOFF_MAX_MS = 30000;

const DIRECT_LOCAL_MATCH_SCORE = 390;
const DID_YOU_MEAN_MIN_SCORE = 215;

const AMBIGUOUS_LOCAL_NAMES = new Set([
  'portland',
  'cambridge',
  'san jose',
  'jacksonville',
  'columbus',
  'kansas city',
  'washington'
]);

const US_STATE_NAMES = {
  al: 'alabama', ak: 'alaska', az: 'arizona', ar: 'arkansas', ca: 'california',
  co: 'colorado', ct: 'connecticut', de: 'delaware', dc: 'district of columbia',
  fl: 'florida', ga: 'georgia', hi: 'hawaii', id: 'idaho', il: 'illinois',
  in: 'indiana', ia: 'iowa', ks: 'kansas', ky: 'kentucky', la: 'louisiana',
  me: 'maine', md: 'maryland', ma: 'massachusetts', mi: 'michigan', mn: 'minnesota',
  ms: 'mississippi', mo: 'missouri', mt: 'montana', ne: 'nebraska', nv: 'nevada',
  nh: 'new hampshire', nj: 'new jersey', nm: 'new mexico', ny: 'new york',
  nc: 'north carolina', nd: 'north dakota', oh: 'ohio', ok: 'oklahoma', or: 'oregon',
  pa: 'pennsylvania', ri: 'rhode island', sc: 'south carolina', sd: 'south dakota',
  tn: 'tennessee', tx: 'texas', ut: 'utah', vt: 'vermont', va: 'virginia',
  wa: 'washington', wv: 'west virginia', wi: 'wisconsin', wy: 'wyoming'
};

const US_STATE_ABBR_BY_NAME = Object.fromEntries(
  Object.entries(US_STATE_NAMES).map(([abbr, name]) => [name, abbr])
);

const ADDRESS_STOPWORDS = new Set([
  'st', 'street', 'ave', 'avenue', 'rd', 'road', 'blvd', 'boulevard',
  'dr', 'drive', 'ln', 'lane', 'ct', 'court', 'pl', 'place', 'way',
  'pkwy', 'parkway', 'cir', 'circle', 'sq', 'square', 'n', 's', 'e', 'w',
  'north', 'south', 'east', 'west', 'ne', 'nw', 'se', 'sw',
  'apt', 'suite', 'ste', 'unit', 'bldg', 'fl', 'floor',
  'us', 'usa', 'united', 'states', 'of', 'the'
]);

const UNIT_DESIGNATOR_RE = /(?:^|[\s,])(?:#\s*[a-z0-9-]+|(?:apt|suite|ste|unit|bldg|fl|floor)\.?\s*(?:#\s*)?[a-z0-9-]+)(?=$|[\s,])/gi;

const CATEGORY_DOT_CLASS = {
  trash: 'trash',
  recycling: 'recycle',
  waste_disposal: 'waste-disposal',
  bag: 'bag',
  other: 'other'
};

export const CATEGORY_META = {
  trash: { label: 'Waste basket', plural: 'waste baskets', color: '#16a34a' },
  recycling: { label: 'Recycling', plural: 'recycling bins', color: '#2563eb' },
  waste_disposal: { label: 'Waste disposal', plural: 'waste disposal bins', color: '#7c3aed' },
  bag: { label: 'Bag dispenser', plural: 'bag dispensers', color: '#db2777' },
  other: { label: 'Other waste-related', plural: 'other waste locations', color: '#475569' }
};

const CATEGORY_COLOR_EXPRESSION = (() => {
  const expr = ['match', ['get', '__class']];
  Object.entries(CATEGORY_META).forEach(([key, meta]) => {
    if (key === 'other') return;
    expr.push(key, meta.color);
  });
  expr.push('other', CATEGORY_META.other.color);
  expr.push(CATEGORY_META.other.color);
  return expr;
})();

const LOCAL_PLACES = [
  { name: 'New York City, NY', subtitle: 'Five boroughs', center: [-74.0060, 40.7128], zoom: 13, tokens: ['nyc', 'new york', 'manhattan', 'brooklyn'] },
  { name: 'Los Angeles, CA', subtitle: 'Southern California', center: [-118.2437, 34.0522], zoom: 13, tokens: ['los angeles', 'la', 'hollywood', 'dtla', 'downtown la'] },
  { name: 'Chicago, IL', subtitle: 'Lakefront & Loop', center: [-87.6298, 41.8781], zoom: 13, tokens: ['chicago', 'chi', 'windy city'] },
  { name: 'Houston, TX', subtitle: 'Downtown & Midtown', center: [-95.3698, 29.7604], zoom: 13, tokens: ['houston', 'htx'] },
  { name: 'Phoenix, AZ', subtitle: 'Valley of the Sun', center: [-112.0740, 33.4484], zoom: 13, tokens: ['phoenix', 'phx'] },
  { name: 'Philadelphia, PA', subtitle: 'Center City', center: [-75.1652, 39.9526], zoom: 13.2, tokens: ['philadelphia', 'philly', 'phila'] },
  { name: 'San Antonio, TX', subtitle: 'River Walk', center: [-98.4936, 29.4241], zoom: 13.2, tokens: ['san antonio', 'satx', 'alamo'] },
  { name: 'San Diego, CA', subtitle: 'Gaslamp & Balboa', center: [-117.1611, 32.7157], zoom: 13.2, tokens: ['san diego', 'sd'] },
  { name: 'Dallas, TX', subtitle: 'Downtown & Uptown', center: [-96.7970, 32.7767], zoom: 13, tokens: ['dallas', 'dfw'] },
  { name: 'San Jose, CA', subtitle: 'Silicon Valley core', center: [-121.8863, 37.3382], zoom: 13.2, tokens: ['san jose', 'sj'] },
  { name: 'Austin, TX', subtitle: 'Downtown & UT', center: [-97.7431, 30.2672], zoom: 13.2, tokens: ['austin', 'atx'] },
  { name: 'Jacksonville, FL', subtitle: 'River city', center: [-81.6557, 30.3322], zoom: 13, tokens: ['jacksonville', 'jax'] },
  { name: 'San Francisco, CA', subtitle: 'Bay Area hub', center: [-122.4194, 37.7749], zoom: 13.2, tokens: ['san francisco', 'sf', 'frisco', 'bay area'] },
  { name: 'Seattle, WA', subtitle: 'Puget Sound', center: [-122.3321, 47.6062], zoom: 13.2, tokens: ['seattle', 'sea'] },
  { name: 'Denver, CO', subtitle: 'Mile High City', center: [-104.9903, 39.7392], zoom: 13, tokens: ['denver', 'mile high'] },
  { name: 'Miami, FL', subtitle: 'South Beach & Downtown', center: [-80.1918, 25.7617], zoom: 13.2, tokens: ['miami', 'miami beach', 'mia'] },
  { name: 'Atlanta, GA', subtitle: 'Downtown & Midtown', center: [-84.3880, 33.7490], zoom: 13, tokens: ['atlanta', 'atl'] },
  { name: 'Washington, DC', subtitle: 'National Capital', center: [-77.0369, 38.9072], zoom: 13.2, tokens: ['washington', 'washington dc', 'dc', 'district of columbia'] },
  { name: 'Portland, OR', subtitle: 'Bridges & Pearl', center: [-122.6765, 45.5234], zoom: 13.2, tokens: ['portland', 'pdx'] },
  { name: 'Las Vegas, NV', subtitle: 'The Strip & Downtown', center: [-115.1398, 36.1699], zoom: 13.2, tokens: ['las vegas', 'vegas', 'lv'] },
  { name: 'Minneapolis, MN', subtitle: 'Twin Cities', center: [-93.2650, 44.9778], zoom: 13.2, tokens: ['minneapolis', 'mpls', 'twin cities'] },
  { name: 'Detroit, MI', subtitle: 'Motor City', center: [-83.0458, 42.3314], zoom: 13, tokens: ['detroit', 'motor city'] },
  { name: 'Boston, MA', subtitle: 'City proper', center: [-71.057, 42.3601], zoom: 13.2, tokens: ['boston', 'bos'] },
  { name: 'Cambridge, MA', subtitle: 'Across the Charles', center: [-71.1056, 42.3736], zoom: 13.5, tokens: ['cambridge', 'kendall', 'mit', 'harvard square'] },
  { name: 'Somerville, MA', subtitle: 'Squares & Assembly', center: [-71.0995, 42.3876], zoom: 13.5, tokens: ['somerville', 'davis square'] },
  { name: 'Philadelphia Suburbs, PA', subtitle: 'Main Line', center: [-75.2738, 40.0405], zoom: 13, tokens: ['main line', 'ardmore'] },
  { name: 'Nashville, TN', subtitle: 'Music City', center: [-86.7816, 36.1627], zoom: 13.2, tokens: ['nashville', 'music city'] },
  { name: 'Charlotte, NC', subtitle: 'Uptown', center: [-80.8431, 35.2271], zoom: 13, tokens: ['charlotte', 'clt'] },
  { name: 'Pittsburgh, PA', subtitle: 'Three Rivers', center: [-79.9959, 40.4406], zoom: 13.2, tokens: ['pittsburgh', 'steel city'] },
  { name: 'Columbus, OH', subtitle: 'Short North', center: [-82.9988, 39.9612], zoom: 13, tokens: ['columbus', 'cbus'] },
  { name: 'Salt Lake City, UT', subtitle: 'Wasatch Front', center: [-111.8910, 40.7608], zoom: 13.2, tokens: ['salt lake city', 'salt lake', 'slc'] },
  { name: 'New Orleans, LA', subtitle: 'French Quarter', center: [-90.0715, 29.9511], zoom: 13.2, tokens: ['new orleans', 'nola'] },
  { name: 'Kansas City, MO', subtitle: 'Downtown & Plaza', center: [-94.5786, 39.0997], zoom: 13, tokens: ['kansas city', 'kc'] },
  { name: 'Honolulu, HI', subtitle: 'Oahu core', center: [-157.8583, 21.3069], zoom: 13.2, tokens: ['honolulu', 'oahu', 'waikiki'] },
  { name: 'Anchorage, AK', subtitle: 'Cook Inlet', center: [-149.9003, 61.2181], zoom: 13, tokens: ['anchorage', 'ak'] },
  { name: 'Boulder, CO', subtitle: 'Front Range', center: [-105.2705, 40.0150], zoom: 13.5, tokens: ['boulder'] },
  { name: 'Madison, WI', subtitle: 'Isthmus', center: [-89.4012, 43.0731], zoom: 13.5, tokens: ['madison', 'uw'] }
];

const BAG_VENDING_VALUES = new Set([
  'excrement_bags',
  'dog_excrement_bags',
  'dog_waste_bags',
  'pet_waste_bags',
  'waste_bags'
]);

export function classifyFeature(props = {}) {
  const p = props || {};
  const existing = (p.__class || p.type || p.category || '').toString().toLowerCase();
  if (existing && CATEGORY_META[existing]) return existing;

  const amenity = (p.amenity || '').toString().toLowerCase();
  const vending = (p.vending || '').toString().toLowerCase();
  const hasBagVendingValue = vending
    .split(';')
    .map((v) => v.trim())
    .some((v) => BAG_VENDING_VALUES.has(v) || v.includes('excrement_bag'));
  const hasBagVendingKey = Object.keys(p).some((k) => {
    if (!k.startsWith('vending:')) return false;
    const raw = String(p[k]).toLowerCase();
    return (k.includes('excrement_bag') && (raw === 'yes' || raw === '1' || raw === 'true')) ||
      BAG_VENDING_VALUES.has(raw);
  });

  if (hasBagVendingValue || hasBagVendingKey) return 'bag';
  if (amenity === 'waste_disposal') return 'waste_disposal';
  if (amenity === 'recycling') return 'recycling';
  if (amenity === 'waste_basket') return 'trash';
  return 'other';
}

const COMPACT_TAG_KEYS = new Set([
  '@id', '__cell', '__class', '__source', '__snapshot', 'source',
  'name', 'amenity', 'waste', 'waste:disposal',
  'vending', 'operator', 'access', 'note', 'description', 'notes'
]);

export function compactProperties(rawProps = {}) {
  const src = rawProps || {};
  const cls = classifyFeature(src);
  const out = {};
  for (const [key, value] of Object.entries(src)) {
    if (value === undefined || value === null || value === '') continue;
    if (COMPACT_TAG_KEYS.has(key)) {
      out[key] = value;
      continue;
    }
    if (key.startsWith('recycling:')) {
      const lower = String(value).toLowerCase();
      if (lower === 'yes' || lower === '1' || lower === 'true') {
        out[key] = value;
      }
      continue;
    }
    if (key.startsWith('vending:')) {
      const lower = String(value).toLowerCase();
      if ((key.includes('excrement_bag') && (lower === 'yes' || lower === '1' || lower === 'true')) ||
          BAG_VENDING_VALUES.has(lower)) {
        out[key] = value;
      }
    }
  }
  out.__class = cls;
  return out;
}

export function compactFeature(feature) {
  if (!feature || typeof feature !== 'object') return feature;
  return {
    type: feature.type || 'Feature',
    properties: compactProperties(feature.properties),
    geometry: feature.geometry
  };
}

export function isSnapshotFeature(feature) {
  return Boolean(feature?.properties?.__source === 'snapshot');
}

export function filterLiveFeaturesForCache(features) {
  return (Array.isArray(features) ? features : []).filter((f) => !isSnapshotFeature(f));
}

export function hasSnapshotOverlap(existingFeatures, incomingFeatures, cellBBox = null, loadedRegions = []) {
  if (cellBBox && Array.isArray(loadedRegions) && loadedRegions.length) {
    if (findIntersectingSnapshotRegions(loadedRegions, cellBBox).length > 0) {
      return true;
    }
  }
  if (!Array.isArray(existingFeatures) || !existingFeatures.length || !Array.isArray(incomingFeatures) || !incomingFeatures.length) {
    return false;
  }
  const snapshotKeys = new Set();
  for (const f of existingFeatures) {
    if (isSnapshotFeature(f)) {
      const key = featureKey(f);
      if (key) snapshotKeys.add(key);
    }
  }
  if (!snapshotKeys.size) return false;
  for (const f of incomingFeatures) {
    const key = featureKey(f);
    if (key && snapshotKeys.has(key)) {
      return true;
    }
  }
  return false;
}

export function filterPersistedCompletedCells(completedCells, sessionOnlyCells) {
  const entries = completedCells instanceof Map
    ? completedCells.entries()
    : Object.entries(completedCells || {});
  const excluded = sessionOnlyCells instanceof Set
    ? sessionOnlyCells
    : new Set(sessionOnlyCells || []);
  const out = {};
  for (const [id, ts] of entries) {
    if (!excluded.has(id)) {
      out[id] = ts;
    }
  }
  return out;
}

const SNAPSHOT_ID_RE = /^[a-z0-9-]+$/;
const SNAPSHOT_FILE_NAME_RE = /^[a-z0-9-]+\.json$/;

function sanitizeSnapshotFileUrl(rawFile) {
  if (typeof rawFile !== 'string') return null;
  const trimmed = rawFile.trim();
  let fileName = trimmed;
  if (trimmed.startsWith('./data/snapshots/')) {
    fileName = trimmed.slice('./data/snapshots/'.length);
  } else if (trimmed.startsWith('data/snapshots/')) {
    fileName = trimmed.slice('data/snapshots/'.length);
  }
  if (!SNAPSHOT_FILE_NAME_RE.test(fileName)) return null;
  return `${SNAPSHOT_BASE_DIR}${fileName}`;
}

export function parseSnapshotManifest(raw) {
  if (!raw || typeof raw !== 'object' || raw.version !== 1 || !Array.isArray(raw.regions)) {
    return { version: 1, updatedAt: null, regions: [] };
  }
  const seen = new Set();
  const regions = [];
  for (const entry of raw.regions) {
    if (!entry || typeof entry !== 'object') continue;
    const id = typeof entry.id === 'string' ? entry.id.trim() : '';
    const name = typeof entry.name === 'string' ? entry.name.trim() : '';
    const count = Number(entry.count);
    if (!id || !SNAPSHOT_ID_RE.test(id) || seen.has(id)) continue;
    if (!name || !Number.isFinite(count) || count <= 0) continue;
    if (!Array.isArray(entry.bbox) || entry.bbox.length !== 4 || !entry.bbox.every(Number.isFinite)) continue;
    const [w, s, e, n] = entry.bbox;
    if (w >= e || s >= n) continue;
    const url = sanitizeSnapshotFileUrl(entry.file);
    if (!url) continue;
    seen.add(id);
    regions.push({
      id,
      name,
      bbox: [w, s, e, n],
      file: url,
      count,
      generatedAt: typeof entry.generatedAt === 'string' ? entry.generatedAt : null
    });
  }
  return {
    version: 1,
    updatedAt: typeof raw.updatedAt === 'string' ? raw.updatedAt : null,
    regions
  };
}

export function expandSnapshotItem(item, regionId) {
  if (!Array.isArray(item) || item.length < 4) return null;
  const [id, lon, lat, cls, rawProps] = item;
  if (id === undefined || id === null || id === '') return null;
  if (!Number.isFinite(lon) || !Number.isFinite(lat)) return null;
  if (lon < -180 || lon > 180 || lat < -90 || lat > 90) return null;
  const extraProps = rawProps && typeof rawProps === 'object' && !Array.isArray(rawProps) ? rawProps : {};
  const rawCls = typeof cls === 'string' ? cls.toLowerCase() : '';
  const resolvedCls = CATEGORY_META[rawCls] ? rawCls : classifyFeature(extraProps);
  const idStr = String(id);
  const atId = idStr.includes('/') ? idStr : `node/${idStr}`;
  return {
    type: 'Feature',
    properties: {
      ...extraProps,
      '@id': atId,
      source: 'OpenStreetMap',
      __class: resolvedCls,
      __source: 'snapshot',
      __snapshot: regionId
    },
    geometry: { type: 'Point', coordinates: [lon, lat] }
  };
}

export function expandSnapshotPayload(payload, regionId) {
  if (!payload || typeof payload !== 'object' || payload.version !== 1 || !Array.isArray(payload.items)) {
    return null;
  }
  const features = [];
  for (const item of payload.items) {
    const feature = expandSnapshotItem(item, regionId);
    if (feature) features.push(feature);
  }
  return features;
}

export function findIntersectingSnapshotRegions(regions, bounds) {
  if (!Array.isArray(regions) || !regions.length || !bounds) return [];
  const raw = typeof bounds.getSouthWest === 'function' && typeof bounds.getNorthEast === 'function'
    ? {
        west: bounds.getSouthWest().lng,
        south: bounds.getSouthWest().lat,
        east: bounds.getNorthEast().lng,
        north: bounds.getNorthEast().lat
      }
    : bounds;
  return regions.filter((r) => r && bboxesIntersect(r.bbox, raw));
}

export function isBBoxCoveredByRegions(bbox, regions) {
  const b = normalizeBounds(bbox);
  if (!b || !Array.isArray(regions) || !regions.length) return false;
  const eps = 1e-9;
  return regions.some((region) => {
    const r = normalizeBounds(region?.bbox || region);
    if (!r) return false;
    return b.west >= r.west - eps &&
      b.east <= r.east + eps &&
      b.south >= r.south - eps &&
      b.north <= r.north + eps;
  });
}

export function featureKey(f) {
  if (f?.properties && f.properties['@id'] !== undefined && f.properties['@id'] !== null && f.properties['@id'] !== '') {
    return String(f.properties['@id']);
  }
  const coords = f?.geometry?.coordinates;
  if (!Array.isArray(coords) || coords.length < 2) return '';
  const [lng, lat] = coords;
  return `xy:${Math.round(lng * 1e5)}:${Math.round(lat * 1e5)}`;
}

export function mergeDedup(existing, incoming) {
  const mergedMap = new Map();
  for (const f of existing || []) {
    const key = featureKey(f);
    if (key) mergedMap.set(key, f);
  }
  let added = 0;
  for (const f of incoming || []) {
    const key = featureKey(f);
    if (!key) continue;
    const prev = mergedMap.get(key);
    if (!prev) {
      added += 1;
      mergedMap.set(key, f);
      continue;
    }
    if (isSnapshotFeature(prev) && !isSnapshotFeature(f)) {
      const prevProps = prev.properties || {};
      const nextProps = f.properties || {};
      const mergedProps = compactProperties({
        ...prevProps,
        ...nextProps,
        __source: 'snapshot'
      });
      if (prevProps.__snapshot !== undefined && prevProps.__snapshot !== null && prevProps.__snapshot !== '') {
        mergedProps.__snapshot = prevProps.__snapshot;
      } else {
        delete mergedProps.__snapshot;
      }
      delete mergedProps.__cell;
      mergedMap.set(key, {
        ...f,
        properties: mergedProps
      });
      continue;
    }
    mergedMap.set(key, f);
  }
  return { merged: [...mergedMap.values()], added };
}

export function mergeSnapshotFeatures(existing, incoming) {
  const mergedMap = new Map();
  for (const f of existing || []) {
    const key = featureKey(f);
    if (key) mergedMap.set(key, f);
  }
  let added = 0;
  let upgraded = 0;
  const invalidatedCells = new Set();
  for (const f of incoming || []) {
    const key = featureKey(f);
    if (!key) continue;
    const prev = mergedMap.get(key);
    if (!prev) {
      added += 1;
      mergedMap.set(key, f);
      continue;
    }
    const prevProps = prev.properties || {};
    const nextProps = f.properties || {};
    const wasSnapshot = prevProps.__source === 'snapshot';
    const nextSnapshot = nextProps.__source === 'snapshot';
    const mergedProps = compactProperties({
      ...prevProps,
      ...nextProps,
      ...(nextSnapshot ? { __source: 'snapshot', __snapshot: nextProps.__snapshot } : {})
    });
    if (nextSnapshot && (!wasSnapshot || prevProps.__snapshot !== nextProps.__snapshot)) {
      if (!wasSnapshot && prevProps.__cell !== undefined && prevProps.__cell !== null && String(prevProps.__cell).trim() !== '') {
        invalidatedCells.add(String(prevProps.__cell));
      }
      delete mergedProps.__cell;
      upgraded += 1;
    }
    mergedMap.set(key, {
      ...f,
      properties: mergedProps
    });
  }
  return { merged: [...mergedMap.values()], added, upgraded, invalidatedCells };
}

export function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function slugify(str) {
  return (str || '').toLowerCase().replace(/[^a-z0-9]/g, '');
}

function normalizeWords(str) {
  return (str || '').toLowerCase().split(/[^a-z0-9]+/).filter(Boolean);
}

function basePlaceName(name) {
  return slugify(String(name || '').split(',')[0]);
}

function normalizeStateCode(value) {
  const raw = String(value || '').trim().toLowerCase();
  if (!raw) return '';
  if (US_STATE_NAMES[raw]) return raw;
  return US_STATE_ABBR_BY_NAME[raw] || '';
}

function getPlaceStateCode(place) {
  if (!place) return '';
  const fromProp = normalizeStateCode(place.state);
  if (fromProp) return fromProp;
  const parts = String(place.name || '').split(',');
  if (parts.length >= 2) {
    return normalizeStateCode(parts[parts.length - 1]);
  }
  return '';
}

export function extractTrailingStateCode(words) {
  if (!Array.isArray(words) || words.length < 2) return '';
  const last = String(words[words.length - 1] || '').toLowerCase();
  if (last === 'la' || last === 'in' || ADDRESS_STOPWORDS.has(last)) return '';
  return US_STATE_NAMES[last] ? last : '';
}

// Optimal string alignment distance: treats adjacent transpositions as cost 1.
export function damerauLevenshtein(a, b) {
  if (a === b) return 0;
  const aLen = a.length;
  const bLen = b.length;
  if (aLen === 0) return bLen;
  if (bLen === 0) return aLen;

  let prev2 = null;
  let prev = Array.from({ length: bLen + 1 }, (_, j) => j);
  for (let i = 1; i <= aLen; i++) {
    const curr = new Array(bLen + 1);
    curr[0] = i;
    for (let j = 1; j <= bLen; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      let val = Math.min(prev[j] + 1, curr[j - 1] + 1, prev[j - 1] + cost);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1] && prev2) {
        val = Math.min(val, prev2[j - 2] + 1);
      }
      curr[j] = val;
    }
    prev2 = prev;
    prev = curr;
  }
  return prev[bLen];
}

function fuzzyMatchRatio(q, t, allowShortFuzzy = false) {
  if (!q || !t) return { matched: false, dist: Infinity, exact: false, quality: 0 };
  if (q === t) return { matched: true, dist: 0, exact: true, quality: 1 };
  if (q.length >= 3 && t.startsWith(q)) {
    return { matched: true, dist: 0, exact: false, quality: 0.78 + 0.15 * (q.length / t.length) };
  }
  const minLenOk = (q.length >= 4 && t.length >= 4) || (allowShortFuzzy && q.length === 3 && t.length >= 4);
  if (!minLenOk) return { matched: false, dist: Infinity, exact: false, quality: 0 };
  const maxLen = Math.max(q.length, t.length);
  const lenDiff = Math.abs(q.length - t.length);
  if (lenDiff > 2) return { matched: false, dist: Infinity, exact: false, quality: 0 };
  const maxDist = maxLen <= 6 ? 1 : 2;
  const dist = damerauLevenshtein(q, t);
  if (dist > maxDist) return { matched: false, dist, exact: false, quality: 0 };
  if (maxLen >= 7 && (1 - dist / maxLen) < 0.7) {
    return { matched: false, dist, exact: false, quality: 0 };
  }
  return { matched: true, dist, exact: false, quality: Math.max(0.45, 0.74 - dist * 0.1) };
}

function hasStateMismatch(queryWords, place) {
  if (queryWords.length < 2) return false;
  const last = queryWords[queryWords.length - 1];
  const trailingState = extractTrailingStateCode(queryWords);
  if (!trailingState) return false;
  const placeState = getPlaceStateCode(place);
  if (!placeState) {
    return Boolean(place?.countrycode && place.countrycode !== 'us');
  }
  if (trailingState === 'or' && queryWords[queryWords.length - 2] === 'portland') {
    return placeState !== 'or';
  }
  if (last === trailingState && placeState !== trailingState) {
    return true;
  }
  return false;
}

export function scorePlace(rawQuery, place) {
  const normalizedQuery = slugify(rawQuery);
  if (!normalizedQuery || normalizedQuery.length < 2) return 0;

  const qWords = normalizeWords(rawQuery);
  const tokens = [place.name, ...(place.tokens || [])];
  const normalizedTokens = tokens.map((t) => slugify(t)).filter(Boolean);
  const hasExactToken = normalizedTokens.includes(normalizedQuery);
  if (!hasExactToken && hasStateMismatch(qWords, place)) {
    return 0;
  }

  let best = 0;
  for (const normalizedToken of normalizedTokens) {
    if (normalizedToken === normalizedQuery) {
      best = Math.max(best, 400);
      continue;
    }
    if (normalizedToken.startsWith(normalizedQuery)) {
      if (normalizedQuery.length >= 3) {
        const ratio = normalizedQuery.length / normalizedToken.length;
        best = Math.max(best, 300 + Math.round(50 * ratio));
      } else if (normalizedQuery.length === 2) {
        best = Math.max(best, 200);
      }
      continue;
    }
    if (normalizedQuery.length >= 4) {
      const idx = normalizedToken.indexOf(normalizedQuery);
      if (idx >= 0) {
        best = Math.max(best, Math.max(180, 220 - idx * 2));
      }
      const fuzzy = fuzzyMatchRatio(normalizedQuery, normalizedToken, false);
      if (fuzzy.matched) {
        best = Math.max(best, 260 - fuzzy.dist * 20);
      }
    }
  }

  if (qWords.length >= 2 && best < DIRECT_LOCAL_MATCH_SCORE) {
    const candidateWords = [...new Set(tokens.flatMap((t) => normalizeWords(t)))];
    const hasExactAnchor = qWords.some((qw) => qw.length >= 3 && candidateWords.includes(qw));
    let matchedCount = 0;
    let totalQuality = 0;
    let usedFuzzy = false;
    for (const qw of qWords) {
      let wordBest = { matched: false, dist: Infinity, exact: false, quality: 0 };
      for (const cw of candidateWords) {
        const m = fuzzyMatchRatio(qw, cw, hasExactAnchor);
        if (m.matched && m.quality > wordBest.quality) {
          wordBest = m;
        }
      }
      if (wordBest.matched) {
        matchedCount += 1;
        totalQuality += wordBest.quality;
        if (wordBest.dist > 0) usedFuzzy = true;
      }
    }
    if (matchedCount === qWords.length) {
      const avgQuality = totalQuality / qWords.length;
      const multiScore = usedFuzzy
        ? Math.round(215 + avgQuality * 45)
        : Math.round(280 + avgQuality * 65);
      best = Math.max(best, Math.min(multiScore, 360));
    }
  }

  return best;
}

export function rankPlaces(query) {
  const normalizedQuery = slugify(query);
  if (normalizedQuery.length < 2) return [];
  return LOCAL_PLACES
    .map((place) => ({ place, score: scorePlace(query, place) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score);
}

export function parsePhotonFeatures(geojson) {
  if (!geojson || !Array.isArray(geojson.features)) return [];
  const results = [];
  const seen = new Set();

  for (const feature of geojson.features) {
    const coords = feature?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) continue;
    const lon = Number(coords[0]);
    const lat = Number(coords[1]);
    if (!Number.isFinite(lon) || !Number.isFinite(lat)) continue;
    if (lon < -180 || lon > 180 || lat < -90 || lat > 90) continue;

    const p = feature.properties || {};
    const streetLine = [p.housenumber, p.street].filter(Boolean).join(' ').trim();
    const title = (p.name || streetLine || p.city || p.county || p.state || '').trim();
    if (!title) continue;

    const subtitleParts = [];
    if (streetLine && streetLine !== title) subtitleParts.push(streetLine);
    const locality = p.city || p.town || p.village || p.locality || p.county;
    if (locality && locality !== title) subtitleParts.push(locality);
    if (p.state && p.state !== title && p.state !== locality) subtitleParts.push(p.state);
    if (p.country && p.country !== title) subtitleParts.push(p.country);
    const subtitle = subtitleParts.join(', ') || 'Location';

    const dedupeKey = `${title.toLowerCase()}|${subtitle.toLowerCase()}|${Math.round(lon * 1e3)}|${Math.round(lat * 1e3)}`;
    if (seen.has(dedupeKey)) continue;
    seen.add(dedupeKey);

    let bounds = null;
    if (Array.isArray(p.extent) && p.extent.length === 4) {
      const vals = p.extent.map(Number);
      if (vals.every(Number.isFinite)) {
        const west = Math.min(vals[0], vals[2]);
        const east = Math.max(vals[0], vals[2]);
        const south = Math.min(vals[1], vals[3]);
        const north = Math.max(vals[1], vals[3]);
        if (west >= -180 && east <= 180 && south >= -90 && north <= 90) {
          bounds = [[west, south], [east, north]];
        }
      }
    }

    const defaultZoom = streetLine || p.osm_key === 'highway' ? 15.5 : 13.2;
    results.push({
      name: title,
      subtitle,
      center: [lon, lat],
      bounds,
      zoom: defaultZoom,
      streetLine,
      state: p.state || '',
      countrycode: p.countrycode ? String(p.countrycode).toLowerCase() : '',
      postcode: p.postcode ? String(p.postcode) : '',
      osmKey: p.osm_key || '',
      osmValue: p.osm_value || ''
    });
  }

  return results;
}

export function scorePhotonResult(query, place) {
  const empty = { score: 0, exact: false, fuzzy: false, isStreetAddress: false };
  const trimmed = String(query || '').trim();
  if (!trimmed || !place || !place.name) return empty;

  const qWords = normalizeWords(trimmed);
  if (!qWords.length) return empty;

  const isStreetAddress = /^\d+\s+[a-z0-9]/i.test(trimmed);
  const streetStrippedWords = isStreetAddress
    ? normalizeWords(trimmed.replace(UNIT_DESIGNATOR_RE, ' '))
    : qWords;
  if (hasStateMismatch(streetStrippedWords, place)) return empty;

  const isPostal = /^\d{5}(-\d{4})?$/.test(trimmed);
  if (isPostal) {
    const zip5 = trimmed.slice(0, 5);
    const postcode = String(place.postcode || '');
    const combined = `${place.name} ${place.subtitle || ''}`;
    if (postcode.startsWith(zip5) || combined.includes(zip5)) {
      return { score: 380, exact: true, fuzzy: false, isStreetAddress: false };
    }
    return empty;
  }

  const normalizedQuery = slugify(trimmed);
  const titleSlug = slugify(place.name);
  const baseSlug = basePlaceName(place.name);

  const haystackWords = [...new Set([
    ...normalizeWords(place.name),
    ...normalizeWords(place.streetLine),
    ...normalizeWords(place.subtitle),
    ...normalizeWords(place.postcode),
    ...normalizeWords(getPlaceStateCode(place))
  ])];

  if (isStreetAddress) {
    const houseNum = qWords[0];
    const hasHouseNum = haystackWords.includes(houseNum);
    const streetWords = streetStrippedWords
      .slice(1)
      .filter((w) => !ADDRESS_STOPWORDS.has(w) && (w.length >= 2 || /^[a-z]$/.test(w)));
    if (!streetWords.length) return empty;
    let matched = 0;
    let usedFuzzy = false;
    for (const sw of streetWords) {
      let ok = false;
      for (const hw of haystackWords) {
        const m = fuzzyMatchRatio(sw, hw, false);
        if (m.matched) {
          ok = true;
          if (m.dist > 0) usedFuzzy = true;
          break;
        }
      }
      if (ok) matched += 1;
    }
    const needed = Math.ceil(streetWords.length * 0.67);
    if (matched >= needed && (hasHouseNum || matched === streetWords.length)) {
      return {
        score: usedFuzzy ? 290 : (hasHouseNum ? 385 : 340),
        exact: hasHouseNum && !usedFuzzy && matched === streetWords.length,
        fuzzy: usedFuzzy,
        isStreetAddress: true
      };
    }
    return empty;
  }

  if (titleSlug === normalizedQuery || baseSlug === normalizedQuery) {
    return { score: 400, exact: true, fuzzy: false, isStreetAddress: false };
  }

  if (normalizedQuery.length >= 3 && (titleSlug.startsWith(normalizedQuery) || baseSlug.startsWith(normalizedQuery))) {
    return { score: 330, exact: false, fuzzy: false, isStreetAddress: false };
  }

  const meaningfulWords = qWords.length >= 3
    ? qWords.filter((w) => !ADDRESS_STOPWORDS.has(w))
    : qWords;
  const checkWords = meaningfulWords.length ? meaningfulWords : qWords;
  const hasExactAnchor = checkWords.some((qw) => qw.length >= 3 && haystackWords.includes(qw));

  let matchedCount = 0;
  let usedFuzzy = false;
  let anyPrefixOnly = false;
  let totalQuality = 0;
  for (const qw of checkWords) {
    let wordBest = { matched: false, dist: Infinity, exact: false, quality: 0 };
    for (const hw of haystackWords) {
      const m = fuzzyMatchRatio(qw, hw, hasExactAnchor);
      if (m.matched && m.quality > wordBest.quality) {
        wordBest = m;
      }
    }
    if (wordBest.matched) {
      matchedCount += 1;
      totalQuality += wordBest.quality;
      if (wordBest.dist > 0) usedFuzzy = true;
      else if (!wordBest.exact) anyPrefixOnly = true;
    }
  }

  const requiredCount = checkWords.length <= 2
    ? checkWords.length
    : Math.max(2, Math.ceil(checkWords.length * 0.67));

  if (matchedCount >= requiredCount) {
    const avgQuality = totalQuality / checkWords.length;
    const score = usedFuzzy
      ? Math.round(215 + avgQuality * 45)
      : Math.round(280 + avgQuality * 95);
    return {
      score,
      exact: !usedFuzzy && !anyPrefixOnly && matchedCount === checkWords.length,
      fuzzy: usedFuzzy,
      isStreetAddress: false
    };
  }

  if (normalizedQuery.length >= 4) {
    const fuzzy = fuzzyMatchRatio(normalizedQuery, baseSlug, false);
    if (fuzzy.matched) {
      return { score: 260 - fuzzy.dist * 20, exact: false, fuzzy: true, isStreetAddress: false };
    }
    if (titleSlug.includes(normalizedQuery)) {
      return { score: 240, exact: false, fuzzy: false, isStreetAddress: false };
    }
  }

  return empty;
}

export function isPhotonResultRelevant(query, place) {
  return scorePhotonResult(query, place).score > 0;
}

const STREET_ABBR_MAP = {
  street: 'st',
  avenue: 'ave',
  road: 'rd',
  boulevard: 'blvd',
  drive: 'dr',
  lane: 'ln',
  court: 'ct',
  place: 'pl',
  parkway: 'pkwy',
  circle: 'cir',
  square: 'sq',
  north: 'n',
  south: 's',
  east: 'e',
  west: 'w'
};

function normalizeAddressIdentity(place) {
  if (!place) return '';
  const raw = place.streetLine || [place.housenumber, place.street].filter(Boolean).join(' ');
  return normalizeWords(raw)
    .map((w) => STREET_ABBR_MAP[w] || w)
    .join(' ');
}

function isSamePlace(a, b) {
  if (!a || !b) return false;
  const baseA = basePlaceName(a.name);
  const baseB = basePlaceName(b.name);
  if (!baseA || !baseB || baseA !== baseB) return false;
  const stateA = getPlaceStateCode(a);
  const stateB = getPlaceStateCode(b);
  if (stateA && stateB && stateA !== stateB) return false;

  const addrA = normalizeAddressIdentity(a);
  const addrB = normalizeAddressIdentity(b);
  const zipA = String(a.postcode || '').trim().slice(0, 5);
  const zipB = String(b.postcode || '').trim().slice(0, 5);
  const hasCoords = Array.isArray(a.center) && Array.isArray(b.center);
  const dist = hasCoords ? haversineMeters(a.center, b.center) : Infinity;

  if (addrA && addrB) {
    if (addrA !== addrB) return false;
    if (zipA && zipB && zipA !== zipB) return false;
    return hasCoords ? dist < 1000 : true;
  }
  if (addrA || addrB) {
    return hasCoords ? dist < 50 : false;
  }
  if (zipA && zipB && zipA !== zipB) {
    return false;
  }
  return hasCoords ? dist < 15000 : true;
}

export function dedupeSuggestions(localEntries, remotePlaces, limit = 7) {
  const merged = [...(localEntries || [])];
  const acceptedPlaces = merged.map((e) => e.place);
  for (const place of remotePlaces || []) {
    if (!place) continue;
    if (acceptedPlaces.some((existing) => isSamePlace(existing, place))) {
      continue;
    }
    acceptedPlaces.push(place);
    merged.push({ place, score: 250, remote: true });
  }
  return merged.slice(0, limit);
}

export function haversineMeters([lng1, lat1], [lng2, lat2]) {
  const R = 6371000;
  const toRad = (deg) => (deg * Math.PI) / 180;
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  return 2 * R * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export function formatDistance(meters, unit = 'imperial') {
  if (!Number.isFinite(meters) || meters < 0) return '';
  if (unit === 'metric') {
    if (meters < 1000) return `${Math.round(meters)} m`;
    const km = meters / 1000;
    return km < 10 ? `${km.toFixed(1)} km` : `${Math.round(km)} km`;
  }
  const miles = meters / 1609.344;
  if (miles < 0.1) return `${Math.round(meters * 3.28084)} ft`;
  return miles < 10 ? `${miles.toFixed(1)} mi` : `${Math.round(miles)} mi`;
}

export function formatAccuracy(meters, unit = 'imperial') {
  if (!Number.isFinite(meters) || meters < 0) return '';
  if (unit === 'metric') return `${Math.round(meters)} m`;
  return `${Math.round(meters * 3.28084)} ft`;
}

export function buildCirclePolygon([lng, lat], radiusMeters, steps = 36) {
  const latRad = (lat * Math.PI) / 180;
  const dLat = radiusMeters / 111320;
  const dLng = radiusMeters / (111320 * Math.max(0.1, Math.cos(latRad)));
  const ring = [];
  for (let i = 0; i <= steps; i++) {
    const angle = (i / steps) * Math.PI * 2;
    ring.push([
      lng + Math.cos(angle) * dLng,
      lat + Math.sin(angle) * dLat
    ]);
  }
  return {
    type: 'Feature',
    properties: {},
    geometry: { type: 'Polygon', coordinates: [ring] }
  };
}

export function pruneExpiredCells(cellsRaw, now = Date.now(), maxAgeMs = CACHE_MAX_AGE_MS) {
  const activeCells = {};
  const expiredIds = new Set();
  if (!cellsRaw || typeof cellsRaw !== 'object' || Array.isArray(cellsRaw)) {
    return { activeCells, expiredIds };
  }
  for (const [id, rawTs] of Object.entries(cellsRaw)) {
    const ts = Number(rawTs);
    if (Number.isFinite(ts) && ts > 0 && (now - ts) <= maxAgeMs) {
      activeCells[id] = ts;
    } else {
      expiredIds.add(id);
    }
  }
  return { activeCells, expiredIds };
}

export function trimFeatureListToBudget(features, cellsMap, maxFeatures = MAX_CACHED_FEATURES) {
  let nextFeatures = Array.isArray(features) ? features : [];
  const nextCells = new Map(cellsMap instanceof Map ? cellsMap : Object.entries(cellsMap || {}));
  if (nextFeatures.length <= maxFeatures) {
    return { features: nextFeatures, cells: nextCells };
  }

  const sortedCells = [...nextCells.entries()].sort((a, b) => a[1] - b[1]);
  while (nextFeatures.length > maxFeatures && sortedCells.length) {
    const [oldestCellId] = sortedCells.shift();
    nextCells.delete(oldestCellId);
    nextFeatures = nextFeatures.filter((f) => f.properties?.__cell !== oldestCellId);
  }

  if (nextFeatures.length > maxFeatures) {
    const hadFeatures = new Set();
    for (const f of nextFeatures) {
      if (f.properties?.__cell) hadFeatures.add(f.properties.__cell);
    }
    nextFeatures = nextFeatures.slice(nextFeatures.length - maxFeatures);
    const remainingCells = new Set();
    for (const f of nextFeatures) {
      if (f.properties?.__cell) remainingCells.add(f.properties.__cell);
    }
    // Remove cells that lost every feature so they can be re-fetched cleanly later.
    for (const id of hadFeatures) {
      if (!remainingCells.has(id)) nextCells.delete(id);
    }
  }

  return { features: nextFeatures, cells: nextCells };
}

function isCoordInBounds(coords, bounds) {
  if (!bounds || !Array.isArray(coords) || coords.length < 2) return false;
  const [lng, lat] = coords;
  if (lat < bounds.south || lat > bounds.north) return false;
  if (bounds.west <= bounds.east) {
    return lng >= bounds.west && lng <= bounds.east;
  }
  return lng >= bounds.west || lng <= bounds.east;
}

function normalizeBounds(bounds) {
  if (!bounds) return null;
  if (Array.isArray(bounds)) {
    if (bounds.length !== 4) return null;
    const [west, south, east, north] = bounds;
    if (![west, south, east, north].every(Number.isFinite)) return null;
    return { west, south, east, north };
  }
  const { west, south, east, north } = bounds;
  if (![west, south, east, north].every(Number.isFinite)) return null;
  return { west, south, east, north };
}

export function bboxesIntersect(a, b) {
  const ba = normalizeBounds(a);
  const bb = normalizeBounds(b);
  if (!ba || !bb) return false;
  return ba.west <= bb.east && ba.east >= bb.west && ba.south <= bb.north && ba.north >= bb.south;
}

export function buildCellsForBounds(
  bounds,
  centerLngLat = null,
  {
    gridSizeDeg = FETCH_GRID_SIZE_DEG,
    maxCells = MAX_CELLS_PER_BATCH,
    maxRawCells = MAX_RAW_GRID_CELLS,
    fallbackRadius = FALLBACK_GRID_RADIUS_CELLS,
    shouldSkipCell = null
  } = {}
) {
  if (!bounds || !Number.isFinite(gridSizeDeg) || gridSizeDeg <= 0 || maxCells <= 0) return [];
  const raw = typeof bounds.getSouthWest === 'function' && typeof bounds.getNorthEast === 'function'
    ? (() => {
        const sw = bounds.getSouthWest();
        const ne = bounds.getNorthEast();
        return { west: sw.lng, south: sw.lat, east: ne.lng, north: ne.lat };
      })()
    : normalizeBounds(bounds);
  if (!raw) return [];

  const minLon = Math.max(-180, Math.min(raw.west, raw.east));
  const maxLon = Math.min(180, Math.max(raw.west, raw.east));
  const minLat = Math.max(-85, Math.min(raw.south, raw.north));
  const maxLat = Math.min(85, Math.max(raw.south, raw.north));

  const effCenter = Array.isArray(centerLngLat) && centerLngLat.length >= 2 &&
    Number.isFinite(centerLngLat[0]) && Number.isFinite(centerLngLat[1])
    ? [Math.max(-180, Math.min(180, centerLngLat[0])), Math.max(-85, Math.min(85, centerLngLat[1]))]
    : (typeof bounds.getCenter === 'function'
        ? (() => {
            const c = bounds.getCenter();
            return [Math.max(-180, Math.min(180, c.lng)), Math.max(-85, Math.min(85, c.lat))];
          })()
        : [(minLon + maxLon) / 2, (minLat + maxLat) / 2]);

  const minLonIdx = Math.floor(-180 / gridSizeDeg);
  const maxLonIdx = Math.floor((180 - 1e-9) / gridSizeDeg);
  const minLatIdx = Math.floor(-85 / gridSizeDeg);
  const maxLatIdx = Math.floor((85 - 1e-9) / gridSizeDeg);

  let lonStart = Math.max(minLonIdx, Math.floor(minLon / gridSizeDeg));
  let lonEnd = Math.min(maxLonIdx, Math.floor(maxLon / gridSizeDeg));
  let latStart = Math.max(minLatIdx, Math.floor(minLat / gridSizeDeg));
  let latEnd = Math.min(maxLatIdx, Math.floor(maxLat / gridSizeDeg));

  const rawCols = Math.max(0, lonEnd - lonStart + 1);
  const rawRows = Math.max(0, latEnd - latStart + 1);
  if (rawCols * rawRows > maxRawCells) {
    const cLonIdx = Math.floor(effCenter[0] / gridSizeDeg);
    const cLatIdx = Math.floor(effCenter[1] / gridSizeDeg);
    lonStart = Math.max(minLonIdx, cLonIdx - fallbackRadius);
    lonEnd = Math.min(maxLonIdx, cLonIdx + fallbackRadius);
    latStart = Math.max(minLatIdx, cLatIdx - fallbackRadius);
    latEnd = Math.min(maxLatIdx, cLatIdx + fallbackRadius);
  }

  const cells = [];
  const skipFn = typeof shouldSkipCell === 'function' ? shouldSkipCell : null;
  for (let lonIndex = lonStart; lonIndex <= lonEnd; lonIndex++) {
    for (let latIndex = latStart; latIndex <= latEnd; latIndex++) {
      const west = Math.max(-180, lonIndex * gridSizeDeg);
      const south = Math.max(-85, latIndex * gridSizeDeg);
      const east = Math.min(180, west + gridSizeDeg);
      const north = Math.min(85, south + gridSizeDeg);
      const midLon = (west + east) / 2;
      const midLat = (south + north) / 2;
      const dist = (midLon - effCenter[0]) ** 2 + (midLat - effCenter[1]) ** 2;
      const cell = { id: `${lonIndex}:${latIndex}`, bbox: [west, south, east, north], dist };
      if (skipFn && skipFn(cell)) continue;
      cells.push(cell);
    }
  }
  cells.sort((a, b) => a.dist - b.dist);
  return cells.slice(0, maxCells);
}

export function shouldSkipCellEntry(
  state,
  cell,
  {
    force = false,
    viewCenter = null,
    now = Date.now(),
    holdMs = SUBBOX_PARENT_HOLD_MS,
    skipCompleted = true,
    skipRequested = true,
    coveringRegions = null
  } = {}
) {
  if (!state || !cell) return true;
  if (Array.isArray(coveringRegions) && coveringRegions.length && isBBoxCoveredByRegions(cell.bbox, coveringRegions)) {
    return true;
  }
  if (skipCompleted && state.completedCells.has(cell.id)) return true;
  if (skipRequested && state.requestedCells.has(cell.id)) return true;
  // Skip re-fetching the oversized parent cell automatically while its sub-box is pending or recently hit.
  if (!cell.isSubBox && !force) {
    const hasPendingSub = Boolean(
      (state.activeToken && !state.activeToken.aborted && state.activeToken.parentId === cell.id) ||
      state.queue.some((q) => q.isSubBox && q.parentId === cell.id)
    );
    if (hasPendingSub) return true;
    if (state.completedSubBoxes) {
      const hold = state.completedSubBoxes.get(cell.id);
      if (hold && (now - hold.ts) < holdMs) {
        const insideHold = !Array.isArray(viewCenter) || isCoordInBounds(viewCenter, normalizeBounds(hold.bbox));
        if (insideHold) return true;
      }
    }
  }
  return false;
}

export function canScheduleFollowupBatch({
  online = true,
  zoom = 0,
  minFetchZoom = MIN_FETCH_ZOOM,
  backoffUntilMs = 0,
  earliestMirrorRetryMs = 0,
  now = Date.now(),
  activeToken = null,
  queueLength = 0,
  hadError = false,
  expectedGen = 0,
  currentGen = 0,
  followupCount = 0,
  maxFollowupBatches = MAX_FOLLOWUP_BATCHES_PER_VIEW
} = {}) {
  if (!online) return false;
  if (!Number.isFinite(zoom) || zoom < minFetchZoom) return false;
  if (hadError) return false;
  if (expectedGen !== currentGen) return false;
  if (activeToken || queueLength > 0) return false;
  if (now < backoffUntilMs || earliestMirrorRetryMs > 0) return false;
  if (followupCount >= maxFollowupBatches) return false;
  return true;
}

export function createFollowupBatchScheduler({
  setTimer = (fn, ms) => setTimeout(fn, ms),
  clearTimer = (id) => clearTimeout(id),
  delayMs = FOLLOWUP_BATCH_DELAY_MS,
  maxBatches = MAX_FOLLOWUP_BATCHES_PER_VIEW
} = {}) {
  let timer = null;
  let count = 0;

  function cancel({ resetCount = false } = {}) {
    if (timer !== null) {
      clearTimer(timer);
      timer = null;
    }
    if (resetCount) count = 0;
  }

  function schedule({ canContinue, expectedGen, getCurrentGen, onFire }) {
    if (timer !== null) return false;
    if (count >= maxBatches) return false;
    if (typeof canContinue === 'function' && !canContinue()) return false;
    timer = setTimer(() => {
      timer = null;
      if (count >= maxBatches) return;
      if (typeof getCurrentGen === 'function' && expectedGen !== getCurrentGen()) return;
      if (typeof canContinue === 'function' && !canContinue()) return;
      count += 1;
      onFire();
    }, delayMs);
    return true;
  }

  return {
    cancel,
    schedule,
    getCount: () => count,
    isPending: () => timer !== null
  };
}

export function recordCompletedSubBox(state, parentId, bbox, now = Date.now()) {
  if (!state || !state.completedSubBoxes || !parentId || !Array.isArray(bbox)) return;
  state.completedSubBoxes.set(parentId, { bbox: bbox.slice(), ts: now });
}

export function createQueueState() {
  return {
    completedCells: new Map(),
    completedSubBoxes: new Map(),
    requestedCells: new Set(),
    queue: [],
    activeToken: null,
    generation: 0,
    nextTokenSeq: 1,
    batchAdded: 0,
    lastAddedTs: 0
  };
}

export function cancelQueuedCells(
  state,
  { includeForced = false, abortActive = false, keepBounds = null, keepCellIds = null } = {}
) {
  let keptActive = false;
  let abortedActive = false;
  for (let i = state.queue.length - 1; i >= 0; i--) {
    const entry = state.queue[i];
    if (includeForced || !entry.force) {
      state.requestedCells.delete(entry.id);
      state.queue.splice(i, 1);
    }
  }
  const active = state.activeToken;
  if (active && !active.aborted) {
    const matchesKeep = Boolean(
      keepCellIds && (keepCellIds.has(active.id) || (active.parentId && keepCellIds.has(active.parentId)))
    );
    if (matchesKeep) {
      if (includeForced) active.force = true;
      keptActive = true;
    } else if (includeForced || !active.force) {
      const shouldAbort = abortActive || (keepBounds && !bboxesIntersect(active.bbox, keepBounds));
      if (shouldAbort) {
        active.aborted = true;
        state.requestedCells.delete(active.id);
        state.activeToken = null;
        abortedActive = true;
        if (active.controller && typeof active.controller.abort === 'function') {
          try {
            active.controller.abort();
          } catch {
            // Ignore abort errors.
          }
        }
      }
    }
  }
  if (includeForced && !keptActive) {
    state.batchAdded = 0;
    state.lastAddedTs = 0;
  }
  return { keptActive, abortedActive };
}

export function cancelCoveredCellsInQueue(state, coveringRegions) {
  let cancelledQueued = 0;
  let abortedActive = false;
  if (!state || !Array.isArray(coveringRegions) || !coveringRegions.length) {
    return { cancelledQueued, abortedActive, shouldResume: false };
  }
  for (let i = state.queue.length - 1; i >= 0; i--) {
    const entry = state.queue[i];
    if (!entry.force && isBBoxCoveredByRegions(entry.bbox, coveringRegions)) {
      state.requestedCells.delete(entry.id);
      state.queue.splice(i, 1);
      cancelledQueued += 1;
    }
  }
  const active = state.activeToken;
  if (active && !active.aborted && !active.force && isBBoxCoveredByRegions(active.bbox, coveringRegions)) {
    active.aborted = true;
    state.requestedCells.delete(active.id);
    state.activeToken = null;
    abortedActive = true;
    if (active.controller && typeof active.controller.abort === 'function') {
      try {
        active.controller.abort();
      } catch {
        // Ignore abort errors.
      }
    }
  }
  return {
    cancelledQueued,
    abortedActive,
    shouldResume: Boolean(state.queue.length > 0 && !state.activeToken)
  };
}

export function enqueueCellEntries(
  state,
  cells,
  { prioritize = false, force = false, viewCenter = null, now = Date.now(), holdMs = SUBBOX_PARENT_HOLD_MS } = {}
) {
  if (!Array.isArray(cells) || !cells.length) return 0;
  let queued = 0;
  const ordered = prioritize ? [...cells].reverse() : cells;
  for (const cell of ordered) {
    if (!cell.isSubBox && !force && state.completedSubBoxes) {
      const hold = state.completedSubBoxes.get(cell.id);
      if (hold && (now - hold.ts) >= holdMs) {
        state.completedSubBoxes.delete(cell.id);
      }
    }
    if (shouldSkipCellEntry(state, cell, { force, viewCenter, now, holdMs })) continue;
    state.requestedCells.add(cell.id);
    const payload = {
      id: cell.id,
      bbox: cell.bbox,
      force: Boolean(force),
      retries: Number.isFinite(cell.retries) ? cell.retries : 0,
      isSubBox: Boolean(cell.isSubBox),
      parentId: cell.parentId || null
    };
    if (prioritize) {
      state.queue.unshift(payload);
    } else {
      state.queue.push(payload);
    }
    queued += 1;
  }
  return queued;
}

export function beginActiveCell(state, cell, controller) {
  const token = {
    seq: state.nextTokenSeq++,
    gen: state.generation,
    id: cell.id,
    bbox: cell.bbox,
    force: Boolean(cell.force),
    isSubBox: Boolean(cell.isSubBox),
    parentId: cell.parentId || null,
    controller,
    aborted: false
  };
  state.activeToken = token;
  return token;
}

export function settleActiveCell(state, token) {
  if (!token) return false;
  let cleared = false;
  if (!token.aborted && token.gen === state.generation) {
    state.requestedCells.delete(token.id);
  }
  if (state.activeToken === token) {
    state.activeToken = null;
    cleared = true;
  }
  return cleared;
}

function parseRetryAfterMs(value) {
  if (!value) return 0;
  const trimmed = String(value).trim();
  if (!/^\d+$/.test(trimmed)) return 0;
  const ms = parseInt(trimmed, 10) * 1000;
  return Number.isFinite(ms) && ms > 0 ? Math.min(OVERPASS_COOLDOWN_MAX_MS, ms) : 0;
}

export function loadStickyMirrorIndex(storage, endpointCount = OVERPASS_ENDPOINTS.length, now = Date.now(), maxAgeMs = STICKY_MIRROR_MAX_AGE_MS) {
  if (!storage || typeof storage.getItem !== 'function' || endpointCount <= 0) return 0;
  try {
    const raw = storage.getItem(SS_HEALTHY_MIRROR_KEY);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    const idx = parsed?.index;
    const ts = parsed?.ts;
    if (!Number.isInteger(idx) || idx < 0 || idx >= endpointCount) return 0;
    if (!Number.isFinite(ts) || ts > now || (now - ts) > maxAgeMs) return 0;
    return idx;
  } catch {
    return 0;
  }
}

export function saveStickyMirrorIndex(storage, index, now = Date.now()) {
  if (!storage || typeof storage.setItem !== 'function' || !Number.isInteger(index) || index < 0) return;
  try {
    storage.setItem(SS_HEALTHY_MIRROR_KEY, JSON.stringify({ index, ts: now }));
  } catch {
    // Ignore storage restrictions.
  }
}

export function createOverpassMirrorState(endpoints = OVERPASS_ENDPOINTS, initialIndex = 0) {
  const list = Array.isArray(endpoints) ? [...endpoints] : [...OVERPASS_ENDPOINTS];
  const safeIndex = list.length > 0 && Number.isInteger(initialIndex)
    ? ((initialIndex % list.length) + list.length) % list.length
    : 0;
  return {
    endpoints: list,
    cooldownUntil: new Map(),
    lastFailureAt: new Map(),
    failures: new Map(),
    nextIndex: safeIndex
  };
}

export function getAvailableOverpassMirrors(state, now = Date.now()) {
  const list = state?.endpoints || [];
  const len = list.length;
  if (!len) return [];
  const start = ((state.nextIndex % len) + len) % len;
  const available = [];
  for (let i = 0; i < len; i++) {
    const endpoint = list[(start + i) % len];
    const until = state.cooldownUntil.get(endpoint) || 0;
    if (until <= now) available.push(endpoint);
  }
  return available;
}

export function getEarliestOverpassRetryMs(state, now = Date.now()) {
  const list = state?.endpoints || [];
  if (!list.length) return OVERPASS_NETWORK_COOLDOWN_MS;
  let minWait = Infinity;
  for (const endpoint of list) {
    const wait = Math.max(0, (state.cooldownUntil.get(endpoint) || 0) - now);
    if (wait < minWait) minWait = wait;
  }
  return Number.isFinite(minWait) ? minWait : OVERPASS_NETWORK_COOLDOWN_MS;
}

export function relaxOverpassCooldownsForManualAction(
  state,
  { minElapsedMs = OVERPASS_MANUAL_RETRY_MIN_WAIT_MS, now = Date.now() } = {}
) {
  if (!state || !Array.isArray(state.endpoints)) return false;
  let hasAvailable = false;
  for (const endpoint of state.endpoints) {
    const until = state.cooldownUntil.get(endpoint) || 0;
    if (until <= now) {
      hasAvailable = true;
      continue;
    }
    const failedAt = state.lastFailureAt?.get(endpoint);
    if (Number.isFinite(failedAt) && (now - failedAt) >= minElapsedMs) {
      state.cooldownUntil.delete(endpoint);
      hasAvailable = true;
    }
  }
  return hasAvailable;
}

function isConnectionRefusedError(err) {
  if (!err) return false;
  const detail = [err.message, err.code, err.cause?.code].filter(Boolean).join(' ');
  return /connection[_ ]refused|econnrefused/i.test(detail);
}

function isNetworkFailureError(err) {
  if (!err || Number(err.status) > 0) return false;
  const detail = [err.message, err.code, err.cause?.code].filter(Boolean).join(' ');
  return err.name === 'TypeError' ||
    /failed to fetch|networkerror|load failed|connection[_ ]refused|econnrefused|fetch failed/i.test(detail);
}

export function isFailoverEligibleError(err) {
  if (!err) return false;
  if (err.name === 'AbortError' && !err.timedOut) return false;
  if (err.timedOut) return true;
  if (err.isInvalidPayload) return true;
  const status = Number(err.status);
  if (Number.isFinite(status) && status > 0) {
    return status === 429 || status === 404 || status === 408 || (status >= 500 && status <= 599);
  }
  return isNetworkFailureError(err);
}

export function isExpectedExhaustionError(err) {
  if (!err) return false;
  if (err.timedOut) return true;
  const status = Number(err.status);
  if (Number.isFinite(status) && status > 0) {
    return status === 429 || status === 504 || status === 408;
  }
  return isNetworkFailureError(err);
}

export function shouldLogCellFetchError(err) {
  if (!err) return false;
  if (err.name === 'AbortError' || err.offline) return false;
  if (err.status === 429 || err.allRateLimited || err.allExpectedFailures || err.coolingDown) return false;
  return true;
}

export function formatOverpassBackoffMessage(kind, retryMs) {
  const secs = Math.max(1, Math.ceil((Number(retryMs) || 0) / 1000));
  switch (kind) {
    case 'rate_limit':
      return `Overpass servers are rate limited. Retrying in ${secs}s.`;
    case 'timeout':
      return `Overpass servers timed out. Retrying in ${secs}s.`;
    case 'unavailable':
      return `All Overpass servers are unavailable. Retrying in ${secs}s.`;
    default:
      return `Overpass fetch failed. Retrying in ${secs}s.`;
  }
}

function isTimeoutError(err) {
  return Boolean(err && (err.timedOut || err.lastTimedOut || err.status === 504 || err.status === 408 || err.lastStatus === 504 || err.lastStatus === 408));
}

function computeMirrorCooldownMs(err, consecutiveFailures = 1) {
  const rawRetryAfter = Number.isFinite(err?.retryAfterMs) && err.retryAfterMs > 0 ? err.retryAfterMs : 0;
  const expFactor = 2 ** Math.max(0, consecutiveFailures - 1);
  if (err?.status === 429) {
    return Math.min(OVERPASS_COOLDOWN_MAX_MS, rawRetryAfter || OVERPASS_MIRROR_COOLDOWN_MS * expFactor);
  }
  if (isTimeoutError(err)) {
    const retryAfterTimeout = Math.min(OVERPASS_TIMEOUT_COOLDOWN_MAX_MS, rawRetryAfter);
    return Math.max(retryAfterTimeout, Math.min(OVERPASS_TIMEOUT_COOLDOWN_MAX_MS, OVERPASS_TIMEOUT_COOLDOWN_MS * expFactor));
  }
  if (err?.status >= 500 && err?.status <= 599) {
    const retryAfterServer = Math.min(OVERPASS_TIMEOUT_COOLDOWN_MAX_MS, rawRetryAfter);
    return Math.max(retryAfterServer, Math.min(OVERPASS_TIMEOUT_COOLDOWN_MAX_MS, OVERPASS_SERVER_COOLDOWN_MS * expFactor));
  }
  if (isConnectionRefusedError(err)) {
    return Math.min(OVERPASS_COOLDOWN_MAX_MS, OVERPASS_CONN_REFUSED_COOLDOWN_MS * expFactor);
  }
  return Math.min(OVERPASS_COOLDOWN_MAX_MS, OVERPASS_NETWORK_COOLDOWN_MS * expFactor);
}

export function recordOverpassFailure(state, endpoint, err, now = Date.now()) {
  const nextFailures = (state.failures.get(endpoint) || 0) + 1;
  state.failures.set(endpoint, nextFailures);
  const delayMs = computeMirrorCooldownMs(err, nextFailures);
  state.cooldownUntil.set(endpoint, now + delayMs);
  if (state.lastFailureAt) {
    state.lastFailureAt.set(endpoint, now);
  }
  const idx = state.endpoints.indexOf(endpoint);
  if (idx >= 0 && state.endpoints.length > 0) {
    state.nextIndex = (idx + 1) % state.endpoints.length;
  }
  return delayMs;
}

export function recordOverpassSuccess(state, endpoint, { onHealthy = null } = {}) {
  state.cooldownUntil.delete(endpoint);
  if (state.lastFailureAt) state.lastFailureAt.delete(endpoint);
  state.failures.delete(endpoint);
  const idx = state.endpoints.indexOf(endpoint);
  if (idx >= 0) {
    state.nextIndex = idx;
    if (typeof onHealthy === 'function') onHealthy(idx);
  }
}

export function resetOverpassMirrorState(state) {
  state.cooldownUntil.clear();
  if (state.lastFailureAt) state.lastFailureAt.clear();
  state.failures.clear();
  state.nextIndex = 0;
}

export function buildOverpassQuery(bbox, queryTimeoutSec = 12, maxSizeBytes = OVERPASS_MAXSIZE_BYTES) {
  const [w, s, e, n] = bbox.map((v) => Number(v.toFixed(6)));
  return `[out:json][timeout:${queryTimeoutSec}][maxsize:${maxSizeBytes}][bbox:${s},${w},${n},${e}];
(
  node["amenity"~"^(waste_basket|recycling|waste_disposal)$"];
  node["vending"~"(^|;[ ]*)(dog_excrement_bags|dog_waste_bags|pet_waste_bags|waste_bags|excrement_bags)([ ]*;|$)"];
  node["vending:excrement_bags"="yes"];
);
out body qt;`;
}

export function buildCenterSubBox(bbox, targetSizeDeg = ADAPTIVE_SUBBOX_DEG, centerLngLat = null) {
  if (!Array.isArray(bbox) || bbox.length !== 4 || !bbox.every(Number.isFinite)) return null;
  const [w, s, e, n] = bbox;
  const lonSpan = e - w;
  const latSpan = n - s;
  if (Math.max(lonSpan, latSpan) <= targetSizeDeg + 1e-9) return null;
  const halfLon = Math.min(targetSizeDeg / 2, lonSpan / 2);
  const halfLat = Math.min(targetSizeDeg / 2, latSpan / 2);
  let cx = (w + e) / 2;
  let cy = (s + n) / 2;
  if (Array.isArray(centerLngLat) && centerLngLat.length >= 2 && Number.isFinite(centerLngLat[0]) && Number.isFinite(centerLngLat[1])) {
    if (centerLngLat[0] >= w && centerLngLat[0] <= e && centerLngLat[1] >= s && centerLngLat[1] <= n) {
      cx = centerLngLat[0];
      cy = centerLngLat[1];
    }
  }
  cx = Math.max(w + halfLon, Math.min(e - halfLon, cx));
  cy = Math.max(s + halfLat, Math.min(n - halfLat, cy));
  return [
    Math.max(-180, cx - halfLon),
    Math.max(-85, cy - halfLat),
    Math.min(180, cx + halfLon),
    Math.min(85, cy + halfLat)
  ];
}

export function buildSubBoxCellId(parentId, bbox) {
  const [w, s, e, n] = bbox.map((v) => v.toFixed(4));
  return `${parentId}:sub:${s},${w},${n},${e}`;
}

export function computeAdaptiveRetryCell(cell, err, centerLngLat = null, subBoxSizeDeg = ADAPTIVE_SUBBOX_DEG) {
  if (!cell || !Array.isArray(cell.bbox)) return null;
  const retries = cell.retries || 0;
  if (isTimeoutError(err) && !cell.isSubBox) {
    const subBox = buildCenterSubBox(cell.bbox, subBoxSizeDeg, centerLngLat);
    if (subBox) {
      const parentId = cell.parentId || cell.id;
      return {
        ...cell,
        id: buildSubBoxCellId(parentId, subBox),
        parentId,
        bbox: subBox,
        isSubBox: true,
        retries: retries + 1
      };
    }
  }
  if (err?.allMirrorsUnavailable && retries < 1) {
    return { ...cell, retries: retries + 1 };
  }
  return null;
}

function makeAbortError() {
  const err = new Error('The operation was aborted.');
  err.name = 'AbortError';
  return err;
}

export async function fetchOverpassWithFailover(
  bbox,
  {
    state = createOverpassMirrorState(),
    controller = new AbortController(),
    fetchImpl = fetch,
    timeoutMs = OVERPASS_TIMEOUT_MS,
    isOnline = () => (typeof navigator === 'undefined' || navigator.onLine !== false),
    nowFn = Date.now,
    onHealthy = null
  } = {}
) {
  if (!Array.isArray(bbox) || bbox.length !== 4 || !bbox.every(Number.isFinite)) {
    throw new Error('Invalid bounding box');
  }
  if (controller.signal.aborted) {
    throw makeAbortError();
  }
  if (!isOnline()) {
    const offlineErr = new Error('Offline');
    offlineErr.offline = true;
    throw offlineErr;
  }

  const candidates = getAvailableOverpassMirrors(state, nowFn());
  if (!candidates.length) {
    const coolErr = new Error('All Overpass mirrors are cooling down');
    coolErr.allMirrorsUnavailable = true;
    coolErr.coolingDown = true;
    coolErr.retryAfterMs = getEarliestOverpassRetryMs(state, nowFn());
    throw coolErr;
  }

  // Keep server timeout 3s below client abort deadline so 504 returns cleanly.
  const queryTimeoutSec = Math.max(5, Math.floor(timeoutMs / 1000) - 3);
  const body = new URLSearchParams({ data: buildOverpassQuery(bbox, queryTimeoutSec) });
  let lastErr = null;
  let attempts = 0;
  let allRateLimited = true;
  let allExpectedFailures = true;

  for (const endpoint of candidates) {
    if (controller.signal.aborted) {
      throw makeAbortError();
    }
    if (!isOnline()) {
      const offlineErr = new Error('Offline');
      offlineErr.offline = true;
      throw offlineErr;
    }

    const attemptController = new AbortController();
    let attemptTimedOut = false;
    const onParentAbort = () => attemptController.abort();
    controller.signal.addEventListener('abort', onParentAbort, { once: true });
    const timer = setTimeout(() => {
      attemptTimedOut = true;
      attemptController.abort();
    }, timeoutMs);

    try {
      const resp = await fetchImpl(endpoint, {
        method: 'POST',
        body,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json'
        },
        mode: 'cors',
        signal: attemptController.signal
      });
      if (!resp.ok) {
        const err = new Error(`Overpass error ${resp.status}`);
        err.status = resp.status;
        err.endpoint = endpoint;
        const retryAfterMs = parseRetryAfterMs(resp.headers && resp.headers.get && resp.headers.get('Retry-After'));
        if (retryAfterMs > 0) err.retryAfterMs = retryAfterMs;
        throw err;
      }
      let data;
      try {
        data = await resp.json();
      } catch (parseErr) {
        if (parseErr?.name === 'AbortError') throw parseErr;
        if (parseErr && typeof parseErr === 'object') {
          parseErr.isInvalidPayload = true;
          parseErr.endpoint = endpoint;
        }
        throw parseErr;
      }
      if (controller.signal.aborted) {
        throw makeAbortError();
      }
      if (attemptTimedOut) {
        const timeoutErr = makeAbortError();
        timeoutErr.timedOut = true;
        throw timeoutErr;
      }
      recordOverpassSuccess(state, endpoint, { onHealthy });
      return (data?.elements || [])
        .filter((el) => el.type === 'node' && Number.isFinite(el.lat) && Number.isFinite(el.lon))
        .map((el) => ({
          type: 'Feature',
          properties: {
            '@id': `node/${el.id}`,
            source: 'OpenStreetMap',
            ...(el.tags || {})
          },
          geometry: { type: 'Point', coordinates: [el.lon, el.lat] }
        }));
    } catch (err) {
      if (controller.signal.aborted) {
        throw makeAbortError();
      }
      if (!isOnline()) {
        throw err;
      }
      if (attemptTimedOut && err?.name === 'AbortError') {
        err.timedOut = true;
      }
      if (!isFailoverEligibleError(err)) {
        throw err;
      }
      attempts += 1;
      if (err?.status !== 429) allRateLimited = false;
      if (!isExpectedExhaustionError(err)) allExpectedFailures = false;
      recordOverpassFailure(state, endpoint, err, nowFn());
      lastErr = err;
    } finally {
      clearTimeout(timer);
      controller.signal.removeEventListener('abort', onParentAbort);
    }
  }

  const exhaustedErr = new Error('All Overpass mirrors are unavailable');
  exhaustedErr.allMirrorsUnavailable = true;
  exhaustedErr.retryAfterMs = getEarliestOverpassRetryMs(state, nowFn());
  exhaustedErr.lastStatus = lastErr?.status;
  exhaustedErr.lastTimedOut = Boolean(lastErr?.timedOut);
  exhaustedErr.allRateLimited = attempts > 0 && allRateLimited;
  exhaustedErr.allExpectedFailures = attempts > 0 && allExpectedFailures;
  exhaustedErr.cause = lastErr;
  throw exhaustedErr;
}

export function countByCategoryInBounds(features, bounds) {
  const counts = { all: 0, trash: 0, recycling: 0, waste_disposal: 0, bag: 0, other: 0 };
  if (!bounds) return counts;
  for (const f of features || []) {
    if (!isCoordInBounds(f?.geometry?.coordinates, bounds)) continue;
    counts.all += 1;
    const cls = f?.properties?.__class || 'other';
    if (Object.prototype.hasOwnProperty.call(counts, cls)) {
      counts[cls] += 1;
    } else {
      counts.other += 1;
    }
  }
  return counts;
}

export function filterAndSortNearest(
  features,
  filter,
  originLngLat,
  bounds,
  { limit = NEAREST_LIST_LIMIT, maxFallbackMeters = NEAREST_MAX_FALLBACK_METERS } = {}
) {
  const all = Array.isArray(features) ? features : [];
  let totalAllInBounds = 0;
  let totalCachedForFilter = 0;
  const inBoundsEntries = [];
  const outBoundsEntries = [];

  for (const f of all) {
    const coords = f?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) continue;
    const inView = isCoordInBounds(coords, bounds);
    if (inView) totalAllInBounds += 1;
    if (filter && filter !== 'all' && f?.properties?.__class !== filter) continue;
    totalCachedForFilter += 1;
    const distanceMeters = haversineMeters(originLngLat, coords);
    if (inView) {
      inBoundsEntries.push({ feature: f, distanceMeters });
    } else if (distanceMeters <= maxFallbackMeters) {
      outBoundsEntries.push({ feature: f, distanceMeters });
    }
  }

  inBoundsEntries.sort((a, b) => a.distanceMeters - b.distanceMeters);
  if (inBoundsEntries.length > 0) {
    return {
      items: inBoundsEntries.slice(0, limit),
      totalInBounds: inBoundsEntries.length,
      totalCachedForFilter,
      totalAllInBounds,
      usingFallback: false
    };
  }

  outBoundsEntries.sort((a, b) => a.distanceMeters - b.distanceMeters);
  return {
    items: outBoundsEntries.slice(0, limit),
    totalInBounds: 0,
    totalCachedForFilter,
    totalAllInBounds,
    usingFallback: outBoundsEntries.length > 0
  };
}

function isValidPointFeature(f) {
  if (!f || f.type !== 'Feature' || !f.geometry || f.geometry.type !== 'Point') return false;
  const coords = f.geometry.coordinates;
  return Array.isArray(coords) &&
    coords.length >= 2 &&
    Number.isFinite(coords[0]) &&
    Number.isFinite(coords[1]) &&
    coords[0] >= -180 && coords[0] <= 180 &&
    coords[1] >= -90 && coords[1] <= 90;
}

function ensureClassified(features, stats = null) {
  return (features || [])
    .filter(isValidPointFeature)
    .map((f) => {
      const rawProps = f.properties || {};
      const compacted = compactProperties(rawProps);
      if (stats && Object.keys(rawProps).length !== Object.keys(compacted).length) {
        stats.compacted += 1;
      }
      return {
        type: 'Feature',
        properties: compacted,
        geometry: f.geometry
      };
    });
}

function asGeoJSON(features) {
  return { type: 'FeatureCollection', features };
}

function listRecyclingTags(props = {}) {
  const tags = [];
  Object.keys(props).forEach((key) => {
    if (key.startsWith('recycling:')) {
      const raw = String(props[key]).toLowerCase();
      if (raw === 'yes' || raw === '1' || raw === 'true') {
        tags.push(key.replace('recycling:', '').replace(/_/g, ' '));
      }
    }
  });
  return tags.join(', ');
}

function buildFeatureDetails(props = {}) {
  const rows = [];
  const amenity = props.amenity;
  const waste = props.waste || props['waste:disposal'];
  const vending = props.vending || props['vending:excrement_bags'];
  const recycling = listRecyclingTags(props);
  const operator = props.operator;
  const access = props.access;
  const description = props.note || props.description || props.notes;
  if (amenity) rows.push({ label: 'Amenity tag', value: amenity });
  if (waste) rows.push({ label: 'Waste tag', value: waste });
  if (recycling) rows.push({ label: 'Recycling', value: recycling });
  if (vending) rows.push({ label: 'Vending tag', value: vending });
  if (operator) rows.push({ label: 'Operator', value: operator });
  if (access) rows.push({ label: 'Access', value: access });
  if (description) rows.push({ label: 'Notes', value: description });
  return rows;
}

function describeGeolocationError(error) {
  if (!error || typeof error.code !== 'number') {
    return 'Unable to determine your location.';
  }
  switch (error.code) {
    case 1:
      return 'Location permission denied. Allow access for this site in your browser settings.';
    case 2:
      return 'Location information is unavailable. Try moving closer to a window or enabling GPS.';
    case 3:
      return 'Timed out while retrieving location. Please try again.';
    default:
      return 'Unable to determine your location.';
  }
}

function prefersReducedMotion() {
  return typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isExpectedNetworkNoise(err, isOnline = true) {
  if (!err) return !isOnline;
  const name = String(err.name || '');
  const msg = String(err.message || '').toLowerCase();
  if (name === 'AbortError' || msg.includes('aborted')) return true;
  if (!isOnline) return true;
  if (err.status === 503 && msg.includes('offline')) return true;
  return false;
}

export function classifyTileError(event) {
  if (!event) return null;
  const err = event.error || event;
  const status = Number(err?.status ?? event.status);
  const url = String(err?.url || event.tile?.tileID || event.url || '');
  const isOsm = event.sourceId === 'osm' || url.includes('tile.openstreetmap.org');
  if (!isOsm && status !== 403 && status !== 429) return null;
  if (status === 429) {
    return { kind: 'rate_limit', message: 'Map tiles are rate limited. Showing cached tiles when available.' };
  }
  if (status === 403) {
    return { kind: 'forbidden', message: 'Map tile server refused a request. Some tiles may not load.' };
  }
  return null;
}

export function shouldShowGeoLink(nav = (typeof navigator !== 'undefined' ? navigator : null), win = (typeof window !== 'undefined' ? window : null)) {
  if (!nav) return false;
  if (nav.userAgentData && nav.userAgentData.mobile === true) return true;
  const hasCoarsePointer = Boolean(
    win && typeof win.matchMedia === 'function' && win.matchMedia('(pointer: coarse)').matches
  );
  if (hasCoarsePointer && Number(nav.maxTouchPoints || 0) > 0) return true;
  return /android|iphone|ipad|ipod|mobile/i.test(String(nav.userAgent || ''));
}

export function buildWalkingDirectionsUrl(lat, lng) {
  const destination = `${encodeURIComponent(String(lat))},${encodeURIComponent(String(lng))}`;
  return `https://www.google.com/maps/dir/?api=1&destination=${destination}&travelmode=walking`;
}

let labelCanvas = null;

function renderClusterLabelImage(label) {
  if (typeof document === 'undefined') return null;
  const text = String(label || '');
  if (!text) return null;
  const scale = 2;
  const font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  if (!labelCanvas) {
    labelCanvas = document.createElement('canvas');
  }
  const ctx = labelCanvas.getContext('2d', { willReadFrequently: true });
  if (!ctx) return null;
  ctx.font = font;
  const logicalWidth = Math.max(24, Math.ceil(ctx.measureText(text).width) + 8);
  const logicalHeight = 20;
  const targetW = logicalWidth * scale;
  const targetH = logicalHeight * scale;
  if (labelCanvas.width !== targetW) labelCanvas.width = targetW;
  if (labelCanvas.height !== targetH) labelCanvas.height = targetH;
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.clearRect(0, 0, targetW, targetH);
  ctx.scale(scale, scale);
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, logicalWidth / 2, logicalHeight / 2 + 0.5);
  const imageData = ctx.getImageData(0, 0, targetW, targetH);
  return { width: imageData.width, height: imageData.height, data: imageData.data };
}

function initApp() {
  const STATUS = document.getElementById('status');
  const OFFLINE_BANNER = document.getElementById('offlineBanner');
  const DID_YOU_MEAN_EL = document.getElementById('didYouMean');
  const FILTER_CHIPS = [...document.querySelectorAll('.chip')];
  const SEARCH_FORM = document.getElementById('searchForm');
  const SEARCH_INPUT = document.getElementById('search');
  const LOCATE_BTN = document.getElementById('locateBtn');
  const LOCATE_LABEL_DESKTOP = LOCATE_BTN?.querySelector('.label-desktop');
  const LOCATE_LABEL_MOBILE = LOCATE_BTN?.querySelector('.label-mobile');
  const SEARCH_SUGGESTIONS_EL = document.getElementById('searchSuggestions');
  const APP_EL = document.getElementById('app');
  const HEADER_EL = document.getElementById('appHeader') || document.querySelector('header');
  const FS_TOP_ZONE = document.getElementById('fsTopZone');
  const FS_HEADER_TOGGLE = document.getElementById('fsHeaderToggle');
  const MAP_EL = document.getElementById('map');
  const MAP_WRAP = document.querySelector('.map-wrap');

  const SETTINGS_BTN = document.getElementById('settingsBtn');
  const SETTINGS_PANEL = document.getElementById('settingsPanel');
  const UNIT_BTNS = [...document.querySelectorAll('.unit-btn')];
  const CLEAR_CACHE_BTN = document.getElementById('clearCacheBtn');
  const CLEAR_CACHE_CONFIRM = document.getElementById('clearCacheConfirm');
  const CONFIRM_CLEAR_CACHE_BTN = document.getElementById('confirmClearCacheBtn');
  const CANCEL_CLEAR_CACHE_BTN = document.getElementById('cancelClearCacheBtn');
  const SETTINGS_STATUS = document.getElementById('settingsStatus');

  const NEAREST_TOGGLE = document.getElementById('nearestToggle');
  const NEAREST_PANEL = document.getElementById('nearestPanel');
  const NEAREST_SUBTITLE = document.getElementById('nearestSubtitle');
  const NEAREST_CONTENT = document.getElementById('nearestContent');
  const NEAREST_CLOSE_BTN = document.getElementById('nearestCloseBtn');
  const BOTTOM_SHEET = document.querySelector('.bottom-sheet');

  let ALL_FEATURES = [];
  let ACTIVE_FILTER = 'all';
  let CURRENT_SUGGESTIONS = [];
  let HIGHLIGHT_INDEX = -1;
  let LAST_USER_LOCATION = null;
  let userMarker = null;
  let UNIT_SYSTEM = loadUnitPreference();
  let LOCATE_ACTIVE = false;

  let GEOCODE_ABORT = null;
  let searchGeneration = 0;
  let geocodeDebounceTimer = null;
  let suggestionHideTimer = null;
  let statusTimer = null;
  let lastErrorStatusTs = 0;
  let lastTileHintTs = 0;
  let lastSlowTileHintTs = 0;
  let slowTileTimer = null;
  let moveendDebounceTimer = null;
  let layoutSyncRaf = null;
  let layoutSyncTimer = null;
  let fsSyncRaf = null;
  let fsSyncTimers = [];
  let fsHeaderHideTimer = null;
  let lastMapWidth = 0;
  let lastMapHeight = 0;

  let activePopup = null;
  let activePopupFeature = null;
  let updatingPopup = false;
  const SHOW_GEO_LINKS = shouldShowGeoLink();

  function getSafeSessionStorage() {
    try {
      return typeof sessionStorage !== 'undefined' ? sessionStorage : null;
    } catch {
      return null;
    }
  }

  const queueState = createQueueState();
  const COMPLETED_CELLS = queueState.completedCells;
  const SESSION_ONLY_COMPLETED_CELLS = new Set();
  const overpassMirrorState = createOverpassMirrorState(
    OVERPASS_ENDPOINTS,
    loadStickyMirrorIndex(getSafeSessionStorage(), OVERPASS_ENDPOINTS.length)
  );
  let CONSECUTIVE_FAILURES = 0;
  let BACKOFF_UNTIL_MS = 0;
  let lastOverpassFailureKind = null;
  let overpassFailureState = null;
  let backoffRetryTimer = null;
  const followupScheduler = createFollowupBatchScheduler();
  let LAST_ZOOM_HINT_TS = 0;
  const GEOCODE_CACHE = new Map();
  let mapLoaded = false;
  let snapshotRegions = [];
  let snapshotManifestReady = false;
  let snapshotManifestPromise = null;
  const loadedSnapshots = new Set();
  const loadingSnapshots = new Map();
  const failedSnapshots = new Set();

  function loadUnitPreference() {
    try {
      const raw = localStorage.getItem(LS_PREFS_KEY);
      if (!raw) return 'imperial';
      const parsed = JSON.parse(raw);
      return parsed?.unit === 'metric' ? 'metric' : 'imperial';
    } catch {
      return 'imperial';
    }
  }

  function saveUnitPreference(unit) {
    try {
      localStorage.setItem(LS_PREFS_KEY, JSON.stringify({ unit }));
    } catch {
      // Ignore storage restrictions.
    }
  }

  function hasVisibleBinsInViewport() {
    if (!ALL_FEATURES.length) return false;
    const bounds = typeof getViewportBoundsObj === 'function' ? getViewportBoundsObj() : null;
    if (!bounds) return false;
    return countByCategoryInBounds(ALL_FEATURES, bounds).all > 0;
  }

  function renderStatusContent(msg, showRetry = false) {
    STATUS.textContent = '';
    if (!msg) {
      STATUS.classList.remove('status-has-action');
      return;
    }
    if (!showRetry) {
      STATUS.classList.remove('status-has-action');
      STATUS.textContent = msg;
      return;
    }
    STATUS.classList.add('status-has-action');
    const textSpan = document.createElement('span');
    textSpan.className = 'status-text';
    textSpan.textContent = msg;
    const retryBtn = document.createElement('button');
    retryBtn.type = 'button';
    retryBtn.className = 'inline-link-btn status-retry-btn';
    retryBtn.setAttribute('aria-label', 'Retry loading bins');
    retryBtn.textContent = 'Retry';
    retryBtn.addEventListener('click', () => {
      retryViewportNow();
    });
    STATUS.appendChild(textSpan);
    STATUS.appendChild(retryBtn);
  }

  function restorePersistentFailureStatus() {
    if (!overpassFailureState || hasVisibleBinsInViewport()) return false;
    const remainingMs = Math.max(0, BACKOFF_UNTIL_MS - Date.now());
    const msg = remainingMs > 0
      ? formatOverpassBackoffMessage(overpassFailureState.kind, remainingMs)
      : overpassFailureState.message;
    renderStatusContent(msg, true);
    return true;
  }

  function setStatus(msg, { clearAfterMs = 0, showRetry = false, force = false } = {}) {
    if (statusTimer) {
      clearTimeout(statusTimer);
      statusTimer = null;
    }
    if (!msg && !force && !showRetry && restorePersistentFailureStatus()) {
      return;
    }
    renderStatusContent(msg, showRetry);
    if (clearAfterMs > 0 && msg) {
      statusTimer = setTimeout(() => {
        statusTimer = null;
        if (!restorePersistentFailureStatus()) {
          renderStatusContent('', false);
        }
      }, clearAfterMs);
    }
  }

  function setSettingsStatus(msg) {
    if (SETTINGS_STATUS) SETTINGS_STATUS.textContent = msg;
  }

  function updateOnlineStatus() {
    if (!OFFLINE_BANNER) return;
    OFFLINE_BANNER.hidden = navigator.onLine !== false;
  }

  window.addEventListener('online', () => {
    updateOnlineStatus();
    followupScheduler.cancel({ resetCount: true });
    setStatus('Back online.', { clearAfterMs: 2200 });
    if (map && typeof map.getZoom === 'function' && map.getZoom() >= MIN_FETCH_ZOOM) {
      queueCellsForBounds(map.getBounds(), { prioritize: true });
    }
    processFetchQueue();
  });
  window.addEventListener('offline', () => {
    followupScheduler.cancel();
    updateOnlineStatus();
  });
  updateOnlineStatus();

  if (typeof window.maplibregl === 'undefined') {
    MAP_EL.innerHTML = '<div class="map-fallback">Map library failed to load. Check your connection and reload.</div>';
    setStatus('Unable to load map library.');
    return;
  }

  const canvas = document.createElement('canvas');
  const hasWebGL = Boolean(canvas.getContext('webgl2') || canvas.getContext('webgl'));
  if (!hasWebGL) {
    MAP_EL.innerHTML = '<div class="map-fallback">WebGL is disabled or unsupported in this browser.</div>';
    setStatus('WebGL is required to display the map.');
    return;
  }

  const MAP_STYLE = {
    version: 8,
    sources: {
      osm: {
        type: 'raster',
        tiles: ['https://tile.openstreetmap.org/{z}/{x}/{y}.png'],
        tileSize: 256,
        minzoom: 0,
        maxzoom: 19,
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>'
      }
    },
    layers: [
      {
        id: 'osm-base',
        type: 'raster',
        source: 'osm',
        minzoom: 0,
        // Layer maxzoom is exclusive in MapLibre; keep > 19 so z19 tiles over-zoom cleanly.
        maxzoom: 22,
        paint: {
          'raster-fade-duration': 0
        }
      }
    ]
  };

  let map;
  try {
    map = new maplibregl.Map({
      container: 'map',
      style: MAP_STYLE,
      center: US_DEFAULT_BIAS,
      zoom: 4.4,
      maxZoom: 20,
      minZoom: 3,
      attributionControl: false
    });
  } catch (err) {
    console.warn('Map initialization failed', err);
    MAP_EL.innerHTML = '<div class="map-fallback">Unable to initialize the map in this browser.</div>';
    setStatus('Map initialization failed.');
    return;
  }

  if (MAP_EL && typeof MAP_EL.getBoundingClientRect === 'function') {
    const initRect = MAP_EL.getBoundingClientRect();
    lastMapWidth = Math.round(initRect.width);
    lastMapHeight = Math.round(initRect.height);
  }

  let scaleControl = new maplibregl.ScaleControl({ unit: UNIT_SYSTEM, maxWidth: 150 });
  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-right');
  map.addControl(new maplibregl.FullscreenControl({ container: APP_EL || MAP_WRAP || MAP_EL }), 'top-right');
  map.addControl(scaleControl, 'top-left');

  function clearSlowTileTimer() {
    if (slowTileTimer) {
      clearTimeout(slowTileTimer);
      slowTileTimer = null;
    }
    if (STATUS && STATUS.textContent === 'Map tiles are loading slowly...') {
      setStatus('', { clearAfterMs: 0 });
    }
  }

  map.on('sourcedataloading', (e) => {
    if (e?.sourceId !== 'osm' || !e?.tile || navigator.onLine === false) return;
    if (slowTileTimer || (Date.now() - lastSlowTileHintTs < TILE_SLOW_COOLDOWN_MS)) return;
    slowTileTimer = setTimeout(() => {
      slowTileTimer = null;
      if (navigator.onLine === false) return;
      lastSlowTileHintTs = Date.now();
      if (!STATUS.textContent || STATUS.textContent === 'Map tiles are loading slowly...') {
        setStatus('Map tiles are loading slowly...', { clearAfterMs: 4500 });
      }
    }, TILE_SLOW_MS);
  });

  map.on('sourcedata', (e) => {
    if (e?.sourceId === 'osm' && e?.isSourceLoaded) {
      clearSlowTileTimer();
    }
  });

  map.on('styleimagemissing', (e) => {
    const prefix = 'cluster-count:';
    if (!e?.id || !e.id.startsWith(prefix) || map.hasImage(e.id)) return;
    const image = renderClusterLabelImage(e.id.slice(prefix.length));
    if (image) {
      map.addImage(e.id, image, { pixelRatio: 2 });
    }
  });

  map.on('error', (e) => {
    const err = e?.error || e;
    if (isExpectedNetworkNoise(err, navigator.onLine !== false)) {
      clearSlowTileTimer();
      return;
    }
    const tileIssue = classifyTileError(e);
    if (tileIssue) {
      clearSlowTileTimer();
      if (Date.now() - lastTileHintTs > TILE_HINT_COOLDOWN_MS) {
        lastTileHintTs = Date.now();
        setStatus(tileIssue.message, { clearAfterMs: 4500 });
      }
      return;
    }
    console.warn('Map error', err);
    if (Date.now() - lastErrorStatusTs > 10000) {
      lastErrorStatusTs = Date.now();
      setStatus('Some map tiles or labels could not load.', { clearAfterMs: 4000 });
    }
  });

  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('./service-worker.js').catch((err) => {
      console.warn('Service worker registration failed', err);
    });
  }

  function syncUnitButtons() {
    UNIT_BTNS.forEach((btn) => {
      const isSelected = btn.dataset.unit === UNIT_SYSTEM;
      btn.classList.toggle('active', isSelected);
      btn.setAttribute('aria-pressed', isSelected ? 'true' : 'false');
    });
  }

  function applyUnitSystem(unit, { persist = true, announce = false } = {}) {
    UNIT_SYSTEM = unit === 'metric' ? 'metric' : 'imperial';
    if (persist) saveUnitPreference(UNIT_SYSTEM);
    syncUnitButtons();
    if (typeof scaleControl.setUnit === 'function') {
      scaleControl.setUnit(UNIT_SYSTEM);
    } else {
      try {
        map.removeControl(scaleControl);
      } catch {
        // Ignore if not attached.
      }
      scaleControl = new maplibregl.ScaleControl({ unit: UNIT_SYSTEM, maxWidth: 150 });
      map.addControl(scaleControl, 'top-left');
    }
    refreshOpenPopup();
    if (NEAREST_PANEL && !NEAREST_PANEL.hidden) {
      renderNearestPanel();
    }
    if (announce) {
      setSettingsStatus(`Distance units set to ${UNIT_SYSTEM === 'metric' ? 'km / m' : 'mi / ft'}.`);
    }
  }
  syncUnitButtons();

  function getViewportBoundsObj() {
    const b = map.getBounds && map.getBounds();
    if (!b) return null;
    const sw = b.getSouthWest();
    const ne = b.getNorthEast();
    return { west: sw.lng, south: sw.lat, east: ne.lng, north: ne.lat };
  }

  function updateFilterCounts() {
    const bounds = getViewportBoundsObj();
    const showCounts = ALL_FEATURES.length > 0 || map.getZoom() >= MIN_FETCH_ZOOM;
    const counts = showCounts ? countByCategoryInBounds(ALL_FEATURES, bounds) : null;
    FILTER_CHIPS.forEach((chip) => {
      const key = chip.dataset.filter || 'all';
      const baseLabel = chip.dataset.label || chip.textContent.trim();
      let badge = chip.querySelector('.chip-count');
      if (!badge) {
        chip.textContent = '';
        chip.appendChild(document.createTextNode(baseLabel));
        badge = document.createElement('span');
        badge.className = 'chip-count chip-count-hidden';
        badge.setAttribute('aria-hidden', 'true');
        badge.textContent = '0';
        chip.appendChild(badge);
      }
      if (counts) {
        const count = String(counts[key] ?? 0);
        if (badge.textContent !== count) badge.textContent = count;
        badge.classList.remove('chip-count-hidden');
        const nextLabel = `${baseLabel} (${count})`;
        if (chip.getAttribute('aria-label') !== nextLabel) {
          chip.setAttribute('aria-label', nextLabel);
        }
      } else {
        badge.classList.add('chip-count-hidden');
        if (chip.hasAttribute('aria-label')) {
          chip.removeAttribute('aria-label');
        }
      }
    });
  }

  function clearLegacyKeys() {
    LEGACY_KEYS.forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        // Ignore storage restrictions.
      }
    });
  }

  function trimFeaturesToBudget() {
    const liveFeatures = filterLiveFeaturesForCache(ALL_FEATURES);
    const trimmed = trimFeatureListToBudget(liveFeatures, COMPLETED_CELLS, MAX_CACHED_FEATURES);
    if (trimmed.cells.size !== COMPLETED_CELLS.size) {
      COMPLETED_CELLS.clear();
      trimmed.cells.forEach((ts, id) => COMPLETED_CELLS.set(id, ts));
      for (const id of [...SESSION_ONLY_COMPLETED_CELLS]) {
        if (!COMPLETED_CELLS.has(id)) SESSION_ONLY_COMPLETED_CELLS.delete(id);
      }
    }
    if (trimmed.features.length !== liveFeatures.length) {
      const keptLive = new Set(trimmed.features);
      ALL_FEATURES = ALL_FEATURES.filter((f) => isSnapshotFeature(f) || keptLive.has(f));
    }
    return trimmed.features;
  }

  function writeCachePayload(liveFeatures = filterLiveFeaturesForCache(ALL_FEATURES)) {
    const cellsObj = filterPersistedCompletedCells(COMPLETED_CELLS, SESSION_ONLY_COMPLETED_CELLS);
    localStorage.setItem(LS_FEATURES_KEY, JSON.stringify(liveFeatures));
    localStorage.setItem(LS_CELLS_KEY, JSON.stringify(cellsObj));
  }

  function saveCache() {
    try {
      clearLegacyKeys();
      const liveFeatures = trimFeaturesToBudget();
      writeCachePayload(liveFeatures);
    } catch (err) {
      if (err?.name === 'SecurityError') {
        console.warn('Cache write failed', err);
        return;
      }
      let lastErr = err;
      let liveFeatures = filterLiveFeaturesForCache(ALL_FEATURES);
      for (let attempt = 0; attempt < 3 && COMPLETED_CELLS.size > 0; attempt++) {
        try {
          const sortedCells = [...COMPLETED_CELLS.entries()].sort((a, b) => a[1] - b[1]);
          const dropCount = Math.max(1, Math.ceil(sortedCells.length / 2));
          const dropIds = new Set(sortedCells.slice(0, dropCount).map(([id]) => id));
          dropIds.forEach((id) => {
            COMPLETED_CELLS.delete(id);
            SESSION_ONLY_COMPLETED_CELLS.delete(id);
          });
          liveFeatures = liveFeatures.filter((f) => !dropIds.has(f.properties?.__cell));
          ALL_FEATURES = ALL_FEATURES.filter((f) => isSnapshotFeature(f) || !dropIds.has(f.properties?.__cell));
          writeCachePayload(liveFeatures);
          return;
        } catch (retryErr) {
          lastErr = retryErr;
        }
      }
      console.warn('Cache write failed', err, lastErr);
    }
  }

  function getCoveringSnapshotRegions() {
    if (!snapshotRegions.length) return [];
    return snapshotRegions.filter((r) => loadedSnapshots.has(r.id) || loadingSnapshots.has(r.id));
  }

  function cancelSnapshotCoveredQueuedCells() {
    const covering = getCoveringSnapshotRegions();
    if (!covering.length) return;
    const { cancelledQueued, abortedActive, shouldResume } = cancelCoveredCellsInQueue(queueState, covering);
    if (shouldResume) {
      processFetchQueue();
    } else if ((cancelledQueued > 0 || abortedActive) && !queueState.activeToken && !queueState.queue.length) {
      if (STATUS.textContent === 'Loading bins...') {
        setStatus('', { clearAfterMs: 0, force: true });
      }
    }
  }

  function loadSnapshotRegion(region) {
    if (!region || loadedSnapshots.has(region.id) || loadingSnapshots.has(region.id) || failedSnapshots.has(region.id)) {
      return false;
    }
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SNAPSHOT_FETCH_TIMEOUT_MS);
    const promise = (async () => {
      try {
        const resp = await fetch(region.file, { credentials: 'same-origin', signal: controller.signal });
        if (!resp.ok) {
          throw new Error(`Snapshot fetch failed (${resp.status}): ${region.id}`);
        }
        const payload = await resp.json();
        const features = expandSnapshotPayload(payload, region.id);
        if (!features) {
          throw new Error(`Invalid snapshot payload: ${region.id}`);
        }
        if (features.length) {
          const added = integrateFeatures(features, `${region.name} snapshot`, null, {
            deferSave: true,
            upgradeSnapshots: true
          });
          loadingSnapshots.delete(region.id);
          loadedSnapshots.add(region.id);
          if (!added && hasVisibleBinsInViewport()) {
            overpassFailureState = null;
          }
          if (LAST_USER_LOCATION && added > 0) {
            const [w, s, e, n] = region.bbox;
            if (LAST_USER_LOCATION.lng >= w && LAST_USER_LOCATION.lng <= e &&
                LAST_USER_LOCATION.lat >= s && LAST_USER_LOCATION.lat <= n) {
              announceNearestBinIfClose();
            }
          }
        } else {
          loadingSnapshots.delete(region.id);
          loadedSnapshots.add(region.id);
        }
      } catch {
        loadingSnapshots.delete(region.id);
        failedSnapshots.add(region.id);
        if (mapLoaded && navigator.onLine !== false && map.getZoom() >= MIN_FETCH_ZOOM) {
          const currentBounds = map.getBounds();
          if (currentBounds && findIntersectingSnapshotRegions([region], currentBounds).length) {
            queueCellsForBounds(currentBounds, { prioritize: true });
          }
        }
      } finally {
        clearTimeout(timer);
      }
    })();
    loadingSnapshots.set(region.id, promise);
    cancelSnapshotCoveredQueuedCells();
    return true;
  }

  function ensureSnapshotsForBounds(bounds) {
    if (!bounds || !snapshotRegions.length) return 0;
    const matches = findIntersectingSnapshotRegions(snapshotRegions, bounds);
    let started = 0;
    for (const region of matches) {
      if (loadSnapshotRegion(region)) started += 1;
    }
    return started;
  }

  function loadSnapshotManifest() {
    if (snapshotManifestPromise) return snapshotManifestPromise;
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), SNAPSHOT_MANIFEST_TIMEOUT_MS);
    snapshotManifestPromise = (async () => {
      try {
        const resp = await fetch(SNAPSHOT_INDEX_URL, { credentials: 'same-origin', signal: controller.signal });
        if (!resp.ok) return;
        const raw = await resp.json();
        const manifest = parseSnapshotManifest(raw);
        snapshotRegions = manifest.regions;
      } catch {
        // Fail open to live Overpass when manifest is missing, invalid, or offline.
      } finally {
        clearTimeout(timer);
        snapshotManifestReady = true;
      }
      if (mapLoaded && snapshotRegions.length && map.getZoom() >= MIN_FETCH_ZOOM) {
        ensureSnapshotsForBounds(map.getBounds());
        cancelSnapshotCoveredQueuedCells();
      }
    })();
    return snapshotManifestPromise;
  }

  function restoreCache() {
    try {
      clearLegacyKeys();
      const rawCells = localStorage.getItem(LS_CELLS_KEY);
      const rawFeatures = localStorage.getItem(LS_FEATURES_KEY);
      if (!rawCells || !rawFeatures) return false;

      const parsedCells = JSON.parse(rawCells);
      const parsedFeatures = JSON.parse(rawFeatures);
      if (!Array.isArray(parsedFeatures)) {
        localStorage.removeItem(LS_FEATURES_KEY);
        localStorage.removeItem(LS_CELLS_KEY);
        return false;
      }

      const { activeCells, expiredIds } = pruneExpiredCells(parsedCells, Date.now(), CACHE_MAX_AGE_MS);
      COMPLETED_CELLS.clear();
      Object.entries(activeCells).forEach(([id, ts]) => COMPLETED_CELLS.set(id, ts));

      const stats = { compacted: 0 };
      const restoredLive = ensureClassified(parsedFeatures, stats).filter((f) => {
        if (isSnapshotFeature(f)) return false;
        const cell = f.properties?.__cell;
        if (!cell) return false;
        return !expiredIds.has(cell) && COMPLETED_CELLS.has(cell);
      });
      const existingSnapshots = ALL_FEATURES.filter(isSnapshotFeature);
      ALL_FEATURES = existingSnapshots.length ? mergeDedup(existingSnapshots, restoredLive).merged : restoredLive;

      if (expiredIds.size > 0 || restoredLive.length !== parsedFeatures.length || stats.compacted > 0) {
        saveCache();
      }

      applyFilterToSource(ACTIVE_FILTER);
      updateFilterCounts();
      if (NEAREST_PANEL && !NEAREST_PANEL.hidden) renderNearestPanel();
      if (restoredLive.length) {
        setStatus(`Loaded ${restoredLive.length} cached bins.`, { clearAfterMs: 2600 });
      }
      return true;
    } catch (err) {
      console.warn('Cache restore failed', err);
      localStorage.removeItem(LS_FEATURES_KEY);
      localStorage.removeItem(LS_CELLS_KEY);
      COMPLETED_CELLS.clear();
      SESSION_ONLY_COMPLETED_CELLS.clear();
      ALL_FEATURES = ALL_FEATURES.filter(isSnapshotFeature);
      return false;
    }
  }

  async function clearCachedData() {
    const clearGen = ++queueState.generation;
    if (moveendDebounceTimer) {
      clearTimeout(moveendDebounceTimer);
      moveendDebounceTimer = null;
    }
    followupScheduler.cancel({ resetCount: true });
    cancelPendingCells({ includeForced: true, abortActive: true });
    if (backoffRetryTimer) {
      clearTimeout(backoffRetryTimer);
      backoffRetryTimer = null;
    }
    // Preserve active cooldowns on unhealthy mirrors instead of re-probing them immediately.
    const earliestRetryMs = getEarliestOverpassRetryMs(overpassMirrorState, Date.now());
    if (earliestRetryMs > 0) {
      BACKOFF_UNTIL_MS = Date.now() + earliestRetryMs;
    } else {
      BACKOFF_UNTIL_MS = 0;
      CONSECUTIVE_FAILURES = 0;
      lastOverpassFailureKind = null;
      overpassFailureState = null;
    }
    // Clear live localStorage bins while keeping loaded snapshot coverage intact.
    ALL_FEATURES = ALL_FEATURES.filter(isSnapshotFeature);
    COMPLETED_CELLS.clear();
    SESSION_ONLY_COMPLETED_CELLS.clear();
    queueState.completedSubBoxes.clear();
    failedSnapshots.clear();
    GEOCODE_CACHE.clear();
    if (activePopup) {
      activePopup.remove();
      activePopupFeature = null;
    }

    let storageError = false;
    [LS_FEATURES_KEY, LS_CELLS_KEY, ...LEGACY_KEYS].forEach((key) => {
      try {
        localStorage.removeItem(key);
      } catch {
        storageError = true;
      }
    });

    if (typeof caches !== 'undefined' && caches.keys) {
      try {
        const keys = await caches.keys();
        await Promise.all(
          keys
            .filter((k) => k.startsWith('tcnm-runtime-'))
            .map((k) => caches.delete(k).catch(() => { storageError = true; }))
        );
      } catch {
        storageError = true;
      }
    }

    applyFilterToSource(ACTIVE_FILTER);
    updateFilterCounts();
    if (NEAREST_PANEL && !NEAREST_PANEL.hidden) renderNearestPanel();
    const restoreClearFocus = Boolean(CLEAR_CACHE_CONFIRM && CLEAR_CACHE_CONFIRM.contains(document.activeElement));
    if (CLEAR_CACHE_CONFIRM) CLEAR_CACHE_CONFIRM.hidden = true;
    if (CLEAR_CACHE_BTN) CLEAR_CACHE_BTN.hidden = false;
    if (restoreClearFocus && CLEAR_CACHE_BTN && (!SETTINGS_PANEL || !SETTINGS_PANEL.hidden)) {
      CLEAR_CACHE_BTN.focus();
    }

    const msg = storageError
      ? 'Cleared in-memory bins; some browser storage could not be removed.'
      : 'Cleared cached bins.';
    setSettingsStatus(msg);

    const remainingBackoffMs = Math.max(0, BACKOFF_UNTIL_MS - Date.now());
    const willReload = clearGen === queueState.generation && navigator.onLine !== false && map.getZoom() >= MIN_FETCH_ZOOM;
    if (willReload) {
      ensureSnapshotsForBounds(map.getBounds());
    }
    const hasUncoveredViewport = willReload && cellsForBounds(map.getBounds(), null, { force: false }).length > 0;
    if (hasUncoveredViewport && remainingBackoffMs > 0) {
      const retryMsg = formatOverpassBackoffMessage(lastOverpassFailureKind, remainingBackoffMs);
      overpassFailureState = { kind: lastOverpassFailureKind || 'failed', message: retryMsg };
      setStatus(`${msg} ${retryMsg}`, { clearAfterMs: 0, showRetry: true });
    } else {
      setStatus(msg, { clearAfterMs: 3200, force: true });
    }

    if (willReload) {
      queueCellsForBounds(map.getBounds(), { prioritize: true });
    }
  }

  function cellsForBounds(bounds, centerLngLat = null, options = {}) {
    const {
      force = false,
      skipCompleted = true,
      skipRequested = true,
      skipSnapshotCovered = true,
      viewCenter = centerLngLat,
      maxCells = MAX_CELLS_PER_BATCH,
      now = Date.now()
    } = options;
    const coveringRegions = skipSnapshotCovered ? getCoveringSnapshotRegions() : null;
    const shouldSkipCell = (skipCompleted || skipRequested || (coveringRegions && coveringRegions.length))
      ? (cell) => shouldSkipCellEntry(queueState, cell, {
          force,
          viewCenter,
          now,
          skipCompleted,
          skipRequested,
          coveringRegions
        })
      : null;
    return buildCellsForBounds(bounds, centerLngLat, { maxCells, shouldSkipCell });
  }

  function integrateFeatures(newFeatures, sourceLabel = 'Overpass', sourceCellId = null, { deferSave = false, upgradeSnapshots = false } = {}) {
    if (!Array.isArray(newFeatures) || !newFeatures.length) return 0;
    const tagged = sourceCellId
      ? newFeatures.map((f) => ({
          ...f,
          properties: { ...(f.properties || {}), __cell: sourceCellId }
        }))
      : newFeatures;
    const normalized = ensureClassified(tagged);
    const { merged, added, upgraded, invalidatedCells } = upgradeSnapshots
      ? mergeSnapshotFeatures(ALL_FEATURES, normalized)
      : { ...mergeDedup(ALL_FEATURES, normalized), upgraded: 0, invalidatedCells: null };
    if (!added && !upgraded && !(invalidatedCells && invalidatedCells.size)) return 0;
    ALL_FEATURES = merged;
    let removedCells = 0;
    if (invalidatedCells && invalidatedCells.size) {
      for (const cellId of invalidatedCells) {
        if (COMPLETED_CELLS.delete(cellId)) removedCells += 1;
        SESSION_ONLY_COMPLETED_CELLS.delete(cellId);
      }
    }
    overpassFailureState = null;
    if (added > 0) queueState.lastAddedTs = Date.now();
    applyFilterToSource(ACTIVE_FILTER);
    if (!deferSave || removedCells > 0) saveCache();
    updateFilterCounts();
    if (NEAREST_PANEL && !NEAREST_PANEL.hidden) renderNearestPanel();
    if (added > 0) {
      setStatus(`Added ${added} bins (${sourceLabel}).`, { clearAfterMs: 2600, force: true });
    }
    return added;
  }

  function cancelPendingCells(options = {}) {
    return cancelQueuedCells(queueState, options);
  }

  function enqueueCells(cells, options = {}) {
    const queued = enqueueCellEntries(queueState, cells, options);
    if (queued || (queueState.queue.length > 0 && !queueState.activeToken)) {
      processFetchQueue();
    }
    return queued;
  }

  function canFollowupContinue() {
    const now = Date.now();
    return canScheduleFollowupBatch({
      online: navigator.onLine !== false,
      zoom: map.getZoom(),
      minFetchZoom: MIN_FETCH_ZOOM,
      backoffUntilMs: BACKOFF_UNTIL_MS,
      earliestMirrorRetryMs: getEarliestOverpassRetryMs(overpassMirrorState, now),
      now,
      activeToken: queueState.activeToken,
      queueLength: queueState.queue.length,
      followupCount: followupScheduler.getCount(),
      maxFollowupBatches: MAX_FOLLOWUP_BATCHES_PER_VIEW
    });
  }

  function maybeScheduleFollowup(expectedGen) {
    if (!canFollowupContinue()) return false;
    const bounds = map.getBounds();
    if (!bounds) return false;
    const center = bounds.getCenter ? [bounds.getCenter().lng, bounds.getCenter().lat] : null;
    const nextCells = cellsForBounds(bounds, center, { force: false, viewCenter: center });
    if (!nextCells.length) return false;
    return followupScheduler.schedule({
      canContinue: canFollowupContinue,
      expectedGen,
      getCurrentGen: () => queueState.generation,
      onFire: () => {
        queueCellsForBounds(map.getBounds(), { prioritize: true });
      }
    });
  }

  function replaceSearchCells(fetchBounds, center) {
    if (moveendDebounceTimer) {
      clearTimeout(moveendDebounceTimer);
      moveendDebounceTimer = null;
    }
    followupScheduler.cancel({ resetCount: true });
    ensureSnapshotsForBounds(fetchBounds);
    // Keep requested cells eligible here so repeating a search preserves the active fetch.
    const targetCells = cellsForBounds(fetchBounds, center, { force: true, skipRequested: false });
    const keepCellIds = new Set(targetCells.map((c) => c.id));
    cancelPendingCells({ includeForced: true, abortActive: true, keepCellIds });
    enqueueCells(targetCells, { prioritize: true, force: true });
  }

  function scheduleBackoffRetry(delayMs) {
    if (backoffRetryTimer) return;
    backoffRetryTimer = setTimeout(() => {
      backoffRetryTimer = null;
      processFetchQueue();
    }, delayMs);
  }

  function retryViewportNow() {
    if (navigator.onLine === false) {
      followupScheduler.cancel();
      setStatus('Offline: showing cached bins.', { clearAfterMs: 3200, force: true });
      return;
    }
    if (map.getZoom() < MIN_FETCH_ZOOM) {
      followupScheduler.cancel({ resetCount: true });
      if (backoffRetryTimer) {
        clearTimeout(backoffRetryTimer);
        backoffRetryTimer = null;
      }
      BACKOFF_UNTIL_MS = 0;
      overpassFailureState = null;
      cancelPendingCells({ includeForced: false });
      setStatus(`Zoom in (level ${MIN_FETCH_ZOOM}+) or search a city to load bins.`, { clearAfterMs: 3000, force: true });
      return;
    }
    const bounds = map.getBounds();
    const center = map.getCenter ? [map.getCenter().lng, map.getCenter().lat] : null;
    for (const region of findIntersectingSnapshotRegions(snapshotRegions, bounds)) {
      failedSnapshots.delete(region.id);
    }
    const startedSnapshots = ensureSnapshotsForBounds(bounds);
    const uncoveredCells = cellsForBounds(bounds, center, { force: true, skipRequested: false });
    const targetCells = uncoveredCells.length
      ? uncoveredCells
      : cellsForBounds(bounds, center, { force: true, skipCompleted: false, skipRequested: false });
    if (!targetCells.length) {
      if (backoffRetryTimer) {
        clearTimeout(backoffRetryTimer);
        backoffRetryTimer = null;
      }
      BACKOFF_UNTIL_MS = 0;
      overpassFailureState = null;
      if (startedSnapshots > 0) {
        setStatus('Loading regional snapshot...', { force: true });
      } else {
        setStatus('', { clearAfterMs: 0, force: true });
      }
      return;
    }

    const now = Date.now();
    const unlocked = relaxOverpassCooldownsForManualAction(overpassMirrorState, {
      minElapsedMs: OVERPASS_MANUAL_RETRY_MIN_WAIT_MS,
      now
    });
    if (!unlocked) {
      followupScheduler.cancel();
      const remainingMs = Math.max(1000, getEarliestOverpassRetryMs(overpassMirrorState, now));
      BACKOFF_UNTIL_MS = now + remainingMs;
      const msg = formatOverpassBackoffMessage(lastOverpassFailureKind || 'unavailable', remainingMs);
      if (!hasVisibleBinsInViewport()) {
        overpassFailureState = { kind: lastOverpassFailureKind || 'unavailable', message: msg };
      }
      setStatus(msg, { clearAfterMs: 0, showRetry: !hasVisibleBinsInViewport() });
      scheduleBackoffRetry(remainingMs);
      return;
    }
    if (backoffRetryTimer) {
      clearTimeout(backoffRetryTimer);
      backoffRetryTimer = null;
    }
    BACKOFF_UNTIL_MS = 0;
    overpassFailureState = null;

    const subIdx = queueState.queue.findIndex((q) => q.isSubBox && q.parentId === targetCells[0].id);
    if (subIdx >= 0) {
      followupScheduler.cancel({ resetCount: true });
      if (subIdx > 0) {
        const [subCell] = queueState.queue.splice(subIdx, 1);
        queueState.queue.unshift(subCell);
      }
      processFetchQueue();
      return;
    }
    followupScheduler.cancel({ resetCount: true });
    cancelPendingCells({ includeForced: true, abortActive: true });
    // Clear completion only when every cell in view is already complete so cached bins stay intact.
    if (!uncoveredCells.length) {
      COMPLETED_CELLS.delete(targetCells[0].id);
      SESSION_ONLY_COMPLETED_CELLS.delete(targetCells[0].id);
    }
    queueState.completedSubBoxes.delete(targetCells[0].id);
    enqueueCells(targetCells, { prioritize: true, force: true });
  }

  async function processFetchQueue() {
    if (queueState.activeToken || !queueState.queue.length) return;

    const now = Date.now();
    if (now < BACKOFF_UNTIL_MS) {
      followupScheduler.cancel();
      const remainingMs = BACKOFF_UNTIL_MS - now;
      const noBinsVisible = !hasVisibleBinsInViewport();
      if ((noBinsVisible && !String(STATUS.textContent || '').includes('Retrying in')) || !STATUS.textContent) {
        const msg = formatOverpassBackoffMessage(lastOverpassFailureKind, remainingMs);
        if (noBinsVisible) {
          overpassFailureState = { kind: lastOverpassFailureKind || 'failed', message: msg };
        }
        setStatus(msg, {
          clearAfterMs: noBinsVisible ? 0 : Math.min(8000, remainingMs + 1000),
          showRetry: noBinsVisible
        });
      }
      if (navigator.onLine !== false) {
        scheduleBackoffRetry(remainingMs);
      }
      return;
    }

    let cell = null;
    while (queueState.queue.length) {
      const candidate = queueState.queue.shift();
      if (map.getZoom() < MIN_FETCH_ZOOM && !candidate.force) {
        queueState.requestedCells.delete(candidate.id);
        followupScheduler.cancel({ resetCount: true });
        cancelPendingCells({ includeForced: false });
        continue;
      }
      cell = candidate;
      break;
    }
    if (!cell) return;

    const controller = new AbortController();
    const token = beginActiveCell(queueState, cell, controller);
    if (queueState.batchAdded === 0 && (Date.now() - queueState.lastAddedTs > 5000)) {
      setStatus('Loading bins...', { force: true });
    }
    let stale = false;
    let hadError = false;
    let abortedIntentional = false;
    let addedInCell = 0;
    let requeueCell = null;
    try {
      const features = await fetchOverpassBBox(cell.bbox, controller);
      if (token.aborted || token.gen !== queueState.generation) {
        stale = true;
        return;
      }
      CONSECUTIVE_FAILURES = 0;
      BACKOFF_UNTIL_MS = 0;
      lastOverpassFailureKind = null;
      overpassFailureState = null;
      const loadedRegions = snapshotRegions.filter((r) => loadedSnapshots.has(r.id));
      const overlapsSnapshot = hasSnapshotOverlap(ALL_FEATURES, features, cell.bbox, loadedRegions);
      addedInCell = integrateFeatures(features, 'Overpass', cell.id, { deferSave: true });
      queueState.batchAdded += addedInCell;
      COMPLETED_CELLS.set(cell.id, Date.now());
      if (overlapsSnapshot) {
        SESSION_ONLY_COMPLETED_CELLS.add(cell.id);
      } else {
        SESSION_ONLY_COMPLETED_CELLS.delete(cell.id);
      }
      if (cell.isSubBox && cell.parentId) {
        recordCompletedSubBox(queueState, cell.parentId, cell.bbox);
      } else {
        queueState.completedSubBoxes.delete(cell.id);
      }
      saveCache();
      if (LAST_USER_LOCATION && addedInCell > 0) {
        const [w, s, e, n] = cell.bbox;
        if (LAST_USER_LOCATION.lng >= w && LAST_USER_LOCATION.lng <= e &&
            LAST_USER_LOCATION.lat >= s && LAST_USER_LOCATION.lat <= n) {
          announceNearestBinIfClose();
        }
      }
    } catch (err) {
      if (token.aborted || token.gen !== queueState.generation) {
        stale = true;
        return;
      }
      if (err?.name === 'AbortError' && !err.timedOut) {
        // Intentional cancellation on new search or far pan; skip scheduling follow-up.
        abortedIntentional = true;
        followupScheduler.cancel();
      } else if (err?.offline || navigator.onLine === false) {
        hadError = true;
        followupScheduler.cancel();
        setStatus('Offline: showing cached bins.', { clearAfterMs: 3200, force: true });
        return;
      } else {
        hadError = true;
        followupScheduler.cancel();
        if (shouldLogCellFetchError(err)) {
          console.warn('Cell fetch failed', err);
        }
        CONSECUTIVE_FAILURES += 1;
        const retryAfterMs = Number.isFinite(err?.retryAfterMs) ? err.retryAfterMs : 0;
        const computedDelay = Math.min(BACKOFF_MAX_MS, BACKOFF_BASE_MS * (2 ** (CONSECUTIVE_FAILURES - 1)));
        const delayMs = err?.allRateLimited && retryAfterMs > 0
          ? Math.min(OVERPASS_COOLDOWN_MAX_MS, retryAfterMs)
          : Math.min(
              BACKOFF_MAX_MS,
              err?.allMirrorsUnavailable
                ? (retryAfterMs > 0 ? retryAfterMs : computedDelay)
                : Math.max(computedDelay, retryAfterMs)
            );
        BACKOFF_UNTIL_MS = Date.now() + delayMs;
        if (err?.allRateLimited || err?.status === 429) {
          lastOverpassFailureKind = 'rate_limit';
        } else if (isTimeoutError(err)) {
          lastOverpassFailureKind = 'timeout';
        } else if (err?.coolingDown && lastOverpassFailureKind) {
          // Preserve the initial failure reason while mirrors cool down.
        } else if (err?.allMirrorsUnavailable) {
          lastOverpassFailureKind = 'unavailable';
        } else {
          lastOverpassFailureKind = 'failed';
        }
        if (!COMPLETED_CELLS.has(cell.id)) {
          const viewCenter = map.getCenter ? [map.getCenter().lng, map.getCenter().lat] : null;
          requeueCell = computeAdaptiveRetryCell(cell, err, viewCenter);
        }
        const willRetry = Boolean((queueState.queue.length || requeueCell) && navigator.onLine !== false);
        const msg = formatOverpassBackoffMessage(lastOverpassFailureKind, delayMs);
        const noBinsVisible = !hasVisibleBinsInViewport();
        if (noBinsVisible) {
          overpassFailureState = { kind: lastOverpassFailureKind, message: msg };
          setStatus(msg, { clearAfterMs: 0, showRetry: true });
        } else {
          overpassFailureState = null;
          setStatus(msg, { clearAfterMs: Math.min(12000, delayMs + 1000) });
        }
        if (willRetry) {
          scheduleBackoffRetry(delayMs);
        }
        return;
      }
    } finally {
      settleActiveCell(queueState, token);
      if (!stale && token.gen === queueState.generation && requeueCell) {
        enqueueCellEntries(queueState, [requeueCell], { prioritize: true, force: requeueCell.force });
      }
    }

    if (stale || token.gen !== queueState.generation) return;
    if (queueState.queue.length) {
      processFetchQueue();
    } else if (!queueState.activeToken) {
      const scheduledFollowup = !hadError && !abortedIntentional && maybeScheduleFollowup(token.gen);
      if (!scheduledFollowup) {
        const hadBatchBins = queueState.batchAdded > 0;
        queueState.batchAdded = 0;
        if (!hadError && !abortedIntentional && !addedInCell) {
          if (!hadBatchBins && (Date.now() - queueState.lastAddedTs > 5000)) {
            setStatus('No new bins found in this area.', { clearAfterMs: 2200, force: true });
          } else if (STATUS.textContent === 'Loading bins...') {
            setStatus('', { clearAfterMs: 0, force: true });
          }
        }
      }
    }
  }

  function queueCellsForBounds(bounds, options = {}) {
    if (!bounds) return 0;
    const force = Boolean(options.force);
    if (!force && map.getZoom() < MIN_FETCH_ZOOM) {
      followupScheduler.cancel({ resetCount: true });
      cancelPendingCells({ includeForced: false, abortActive: true });
      const hadFailure = Boolean(overpassFailureState);
      if (hadFailure) {
        overpassFailureState = null;
      }
      if (hadFailure || Date.now() - LAST_ZOOM_HINT_TS > 3000) {
        setStatus(`Zoom in (level ${MIN_FETCH_ZOOM}+) or search a city to load bins.`, { clearAfterMs: 3000, force: hadFailure });
        LAST_ZOOM_HINT_TS = Date.now();
      }
      return 0;
    }
    ensureSnapshotsForBounds(bounds);
    const center = options.center || (bounds.getCenter ? [bounds.getCenter().lng, bounds.getCenter().lat] : null);
    return enqueueCells(cellsForBounds(bounds, center, { force, viewCenter: center }), { ...options, viewCenter: center });
  }

  function compactBoundsAround([lon, lat], radiusDeg = SEARCH_CELL_RADIUS_DEG) {
    return new maplibregl.LngLatBounds(
      new maplibregl.LngLat(Math.max(-180, lon - radiusDeg), Math.max(-85, lat - radiusDeg)),
      new maplibregl.LngLat(Math.min(180, lon + radiusDeg), Math.min(85, lat + radiusDeg))
    );
  }

  function fetchOverpassBBox(bbox, controller = new AbortController()) {
    return fetchOverpassWithFailover(bbox, {
      state: overpassMirrorState,
      controller,
      onHealthy: (idx) => saveStickyMirrorIndex(getSafeSessionStorage(), idx)
    });
  }

  function findNearestBin(originLngLat, filter = ACTIVE_FILTER) {
    const candidates = filter && filter !== 'all'
      ? ALL_FEATURES.filter((f) => f.properties?.__class === filter)
      : ALL_FEATURES;
    let best = null;
    let bestDist = Infinity;
    for (const f of candidates) {
      const dist = haversineMeters(originLngLat, f.geometry.coordinates);
      if (dist < bestDist) {
        bestDist = dist;
        best = f;
      }
    }
    return best ? { feature: best, distanceMeters: bestDist } : null;
  }

  function announceNearestBinIfClose() {
    if (!LAST_USER_LOCATION) return;
    const nearest = findNearestBin([LAST_USER_LOCATION.lng, LAST_USER_LOCATION.lat], ACTIVE_FILTER);
    if (!nearest || nearest.distanceMeters > 10000) return;
    const meta = CATEGORY_META[nearest.feature.properties?.__class] || CATEGORY_META.other;
    setStatus(`Nearest ${meta.label.toLowerCase()}: ${formatDistance(nearest.distanceMeters, UNIT_SYSTEM)} away.`, { clearAfterMs: 4200 });
  }

  function getNearestOrigin() {
    const center = map.getCenter();
    const mapCoords = center ? [center.lng, center.lat] : US_DEFAULT_BIAS;
    if (LAST_USER_LOCATION) {
      const userCoords = [LAST_USER_LOCATION.lng, LAST_USER_LOCATION.lat];
      const bounds = getViewportBoundsObj();
      const inView = isCoordInBounds(userCoords, bounds);
      if (inView || haversineMeters(userCoords, mapCoords) <= USER_ORIGIN_MAX_DIST_METERS) {
        return { coords: userCoords, isUserLocation: true };
      }
    }
    return { coords: mapCoords, isUserLocation: false };
  }

  function focusFeatureOnMap(feature) {
    const coords = feature?.geometry?.coordinates;
    if (!Array.isArray(coords) || coords.length < 2) return;
    const targetZoom = Math.min(Math.max(map.getZoom(), 16.5), map.getMaxZoom() - 0.2);
    map.easeTo({
      center: coords,
      zoom: targetZoom,
      duration: prefersReducedMotion() ? 0 : 450
    });
    openBinPopup(feature);
  }

  function renderNearestPanel() {
    if (!NEAREST_PANEL || !NEAREST_CONTENT || !NEAREST_SUBTITLE) return;
    const { coords, isUserLocation } = getNearestOrigin();
    const bounds = getViewportBoundsObj();
    const result = filterAndSortNearest(ALL_FEATURES, ACTIVE_FILTER, coords, bounds, {
      limit: NEAREST_LIST_LIMIT,
      maxFallbackMeters: NEAREST_MAX_FALLBACK_METERS
    });

    const originText = isUserLocation ? 'Closest to your location' : 'Closest to map center';
    NEAREST_SUBTITLE.textContent = result.usingFallback
      ? `${originText} (nearby cached)`
      : originText;

    NEAREST_CONTENT.textContent = '';

    if (!result.items.length) {
      const empty = document.createElement('div');
      empty.className = 'nearest-empty';
      const meta = CATEGORY_META[ACTIVE_FILTER];
      const msg = document.createElement('span');
      if (!ALL_FEATURES.length) {
        msg.textContent = queueState.activeToken
          ? 'Loading bins for this area...'
          : `Zoom in (level ${MIN_FETCH_ZOOM}+) or search a city to load bins.`;
      } else if (ACTIVE_FILTER !== 'all' && result.totalAllInBounds > 0) {
        const plural = meta ? meta.plural : 'bins';
        msg.textContent = `No ${plural} in this view (${result.totalAllInBounds} other bin${result.totalAllInBounds === 1 ? '' : 's'} visible).`;
      } else if (ACTIVE_FILTER !== 'all' && result.totalCachedForFilter > 0) {
        const plural = meta ? meta.plural : 'bins';
        msg.textContent = `No ${plural} near this view (${result.totalCachedForFilter} cached elsewhere).`;
      } else {
        msg.textContent = 'No bins loaded near this view yet.';
      }
      empty.appendChild(msg);

      if (ACTIVE_FILTER !== 'all' && result.totalAllInBounds > 0) {
        const resetBtn = document.createElement('button');
        resetBtn.type = 'button';
        resetBtn.className = 'secondary-btn';
        resetBtn.textContent = 'Show all categories';
        resetBtn.addEventListener('click', () => {
          setActiveFilter('all');
          const nextFocus = NEAREST_PANEL.querySelector('.nearest-title-btn') || NEAREST_CLOSE_BTN || NEAREST_TOGGLE;
          if (nextFocus && typeof nextFocus.focus === 'function') nextFocus.focus();
        });
        empty.appendChild(resetBtn);
      }
      NEAREST_CONTENT.appendChild(empty);
      return;
    }

    const list = document.createElement('ul');
    list.className = 'nearest-list';
    for (const { feature, distanceMeters } of result.items) {
      const p = feature.properties || {};
      const cls = p.__class || 'other';
      const meta = CATEGORY_META[cls] || CATEGORY_META.other;
      const [lng, lat] = feature.geometry.coordinates;
      const name = p.name || meta.label || 'Public receptacle';
      const recycling = listRecyclingTags(p);
      const detailText = recycling ? `${meta.label} · ${recycling}` : (p.operator ? `${meta.label} · ${p.operator}` : meta.label);

      const li = document.createElement('li');
      li.className = 'nearest-item';

      const dot = document.createElement('span');
      dot.className = `dot ${CATEGORY_DOT_CLASS[cls] || 'other'}`;
      dot.setAttribute('aria-hidden', 'true');

      const info = document.createElement('div');
      info.className = 'nearest-info';
      const titleBtn = document.createElement('button');
      titleBtn.type = 'button';
      titleBtn.className = 'nearest-title-btn';
      titleBtn.textContent = name;
      titleBtn.addEventListener('click', () => focusFeatureOnMap(feature));
      const metaEl = document.createElement('span');
      metaEl.className = 'nearest-meta';
      metaEl.textContent = detailText;
      info.appendChild(titleBtn);
      info.appendChild(metaEl);

      const actions = document.createElement('div');
      actions.className = 'nearest-actions';
      const distEl = document.createElement('span');
      distEl.className = 'nearest-distance';
      distEl.textContent = formatDistance(distanceMeters, UNIT_SYSTEM);
      const dirLink = document.createElement('a');
      dirLink.href = buildWalkingDirectionsUrl(lat, lng);
      dirLink.target = '_blank';
      dirLink.rel = 'noopener noreferrer';
      dirLink.textContent = 'Directions';
      actions.appendChild(distEl);
      actions.appendChild(dirLink);
      if (SHOW_GEO_LINKS) {
        const geoLink = document.createElement('a');
        geoLink.href = `geo:${lat},${lng}`;
        geoLink.textContent = 'Maps';
        actions.appendChild(geoLink);
      } else {
        const copyBtn = document.createElement('button');
        copyBtn.type = 'button';
        copyBtn.className = 'inline-link-btn';
        copyBtn.textContent = 'Copy coords';
        copyBtn.addEventListener('click', () => copyCoordinates(lat, lng));
        actions.appendChild(copyBtn);
      }

      li.appendChild(dot);
      li.appendChild(info);
      li.appendChild(actions);
      list.appendChild(li);
    }
    NEAREST_CONTENT.appendChild(list);
  }

  async function copyCoordinates(lat, lng) {
    const text = `${Number(lat).toFixed(5)}, ${Number(lng).toFixed(5)}`;
    try {
      if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
        await navigator.clipboard.writeText(text);
        setStatus(`Copied coordinates: ${text}`, { clearAfterMs: 2600 });
        return;
      }
    } catch {
      // Fall through to status message.
    }
    setStatus(`Coordinates: ${text}`, { clearAfterMs: 4200 });
  }

  function runMapLayoutSync({ forceResize = false } = {}) {
    const rect = MAP_EL && typeof MAP_EL.getBoundingClientRect === 'function'
      ? MAP_EL.getBoundingClientRect()
      : null;
    const width = rect ? Math.round(rect.width) : 0;
    const height = rect ? Math.round(rect.height) : 0;
    if (rect && (width === 0 || height === 0)) return;
    if (!forceResize && rect && width === lastMapWidth && height === lastMapHeight) return;
    if (typeof map.resize === 'function') {
      try {
        map.resize();
      } catch {
        // Ignore transient resize errors during layout changes or teardown.
      }
    }
    if (forceResize && typeof map.triggerRepaint === 'function') {
      try {
        map.triggerRepaint();
      } catch {
        // Ignore transient repaint errors during layout changes or teardown.
      }
    }
    if (rect) {
      lastMapWidth = width;
      lastMapHeight = height;
    }
    updateFilterCounts();
    if (NEAREST_PANEL && !NEAREST_PANEL.hidden) {
      renderNearestPanel();
    }
  }

  function scheduleMapLayoutSync() {
    if (layoutSyncRaf !== null && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(layoutSyncRaf);
      layoutSyncRaf = null;
    }
    if (layoutSyncTimer !== null) {
      clearTimeout(layoutSyncTimer);
      layoutSyncTimer = null;
    }
    if (typeof window.requestAnimationFrame === 'function') {
      layoutSyncRaf = window.requestAnimationFrame(() => {
        layoutSyncRaf = null;
        runMapLayoutSync();
      });
    } else {
      runMapLayoutSync();
    }
    layoutSyncTimer = setTimeout(() => {
      layoutSyncTimer = null;
      runMapLayoutSync();
    }, 180);
  }

  function isAppFullscreen() {
    if (!APP_EL) return false;
    return document.fullscreenElement === APP_EL || document.webkitFullscreenElement === APP_EL;
  }

  function clearFullscreenHeaderHideTimer() {
    if (fsHeaderHideTimer !== null) {
      clearTimeout(fsHeaderHideTimer);
      fsHeaderHideTimer = null;
    }
  }

  function shouldKeepFullscreenHeaderVisible() {
    return Boolean(
      (HEADER_EL && HEADER_EL.contains(document.activeElement)) ||
      CURRENT_SUGGESTIONS.length > 0 ||
      (DID_YOU_MEAN_EL && !DID_YOU_MEAN_EL.hidden) ||
      (SETTINGS_PANEL && !SETTINGS_PANEL.hidden)
    );
  }

  function setFullscreenHeaderOpen(open) {
    if (!APP_EL) return;
    const nextOpen = Boolean(open && isAppFullscreen());
    if (nextOpen) {
      clearFullscreenHeaderHideTimer();
    }
    APP_EL.classList.toggle('fs-header-open', nextOpen);
    if (FS_HEADER_TOGGLE) {
      FS_HEADER_TOGGLE.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    }
  }

  function scheduleFullscreenHeaderHide(delayMs = 260) {
    clearFullscreenHeaderHideTimer();
    if (!isAppFullscreen() || shouldKeepFullscreenHeaderVisible()) return;
    fsHeaderHideTimer = setTimeout(() => {
      fsHeaderHideTimer = null;
      if (isAppFullscreen() && !shouldKeepFullscreenHeaderVisible()) {
        setFullscreenHeaderOpen(false);
      }
    }, delayMs);
  }

  function revealFullscreenHeaderTemporarily(durationMs = 1800) {
    if (!isAppFullscreen()) return;
    setFullscreenHeaderOpen(true);
    scheduleFullscreenHeaderHide(durationMs);
  }

  function syncFullscreenHeader() {
    const fsActive = isAppFullscreen();
    if (FS_HEADER_TOGGLE) {
      FS_HEADER_TOGGLE.hidden = !fsActive;
    }
    if (!fsActive) {
      clearFullscreenHeaderHideTimer();
      setFullscreenHeaderOpen(false);
      return;
    }
    if (shouldKeepFullscreenHeaderVisible()) {
      setFullscreenHeaderOpen(true);
    } else {
      scheduleFullscreenHeaderHide(0);
    }
  }

  function scheduleFullscreenSync() {
    syncFullscreenHeader();
    if (fsSyncRaf !== null && typeof window.cancelAnimationFrame === 'function') {
      window.cancelAnimationFrame(fsSyncRaf);
      fsSyncRaf = null;
    }
    if (fsSyncTimers.length) {
      fsSyncTimers.forEach((id) => clearTimeout(id));
      fsSyncTimers = [];
    }
    if (typeof window.requestAnimationFrame === 'function') {
      fsSyncRaf = window.requestAnimationFrame(() => {
        fsSyncRaf = null;
        runMapLayoutSync({ forceResize: true });
      });
    } else {
      runMapLayoutSync({ forceResize: true });
    }
    // Re-sync after native fullscreen transition animations settle (e.g., macOS Spaces).
    [180, 450].forEach((delay) => {
      const id = setTimeout(() => {
        fsSyncTimers = fsSyncTimers.filter((t) => t !== id);
        runMapLayoutSync({ forceResize: true });
      }, delay);
      fsSyncTimers.push(id);
    });
  }

  if (FS_TOP_ZONE) {
    FS_TOP_ZONE.addEventListener('pointerenter', () => {
      if (isAppFullscreen()) setFullscreenHeaderOpen(true);
    });
    FS_TOP_ZONE.addEventListener('pointerleave', () => {
      scheduleFullscreenHeaderHide(260);
    });
  }
  if (FS_HEADER_TOGGLE) {
    FS_HEADER_TOGGLE.addEventListener('click', () => {
      if (!isAppFullscreen()) return;
      setFullscreenHeaderOpen(true);
      SEARCH_INPUT.focus();
      SEARCH_INPUT.select();
    });
  }
  if (HEADER_EL) {
    HEADER_EL.addEventListener('pointerenter', () => {
      if (isAppFullscreen()) setFullscreenHeaderOpen(true);
    });
    HEADER_EL.addEventListener('pointerleave', () => {
      scheduleFullscreenHeaderHide(260);
    });
    HEADER_EL.addEventListener('focusin', () => {
      if (isAppFullscreen()) setFullscreenHeaderOpen(true);
    });
    HEADER_EL.addEventListener('focusout', () => {
      setTimeout(() => {
        if (isAppFullscreen() && !shouldKeepFullscreenHeaderVisible()) {
          setFullscreenHeaderOpen(false);
        }
      }, 0);
    });
  }

  document.addEventListener('fullscreenchange', scheduleFullscreenSync);
  document.addEventListener('webkitfullscreenchange', scheduleFullscreenSync);

  const mapCanvas = typeof map.getCanvas === 'function' ? map.getCanvas() : null;
  if (mapCanvas && typeof mapCanvas.addEventListener === 'function') {
    const contextLostMsg = 'Map graphics context lost; restoring...';
    mapCanvas.addEventListener('webglcontextlost', () => {
      setStatus(contextLostMsg);
    });
    mapCanvas.addEventListener('webglcontextrestored', () => {
      if (STATUS && STATUS.textContent === contextLostMsg) {
        setStatus('', { clearAfterMs: 0 });
      }
      runMapLayoutSync({ forceResize: true });
    });
  }

  function setNearestOpen(open, { returnFocus = false } = {}) {
    if (!NEAREST_PANEL || !NEAREST_TOGGLE) return;
    const nextOpen = Boolean(open);
    NEAREST_PANEL.hidden = !nextOpen;
    NEAREST_TOGGLE.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    if (BOTTOM_SHEET) {
      BOTTOM_SHEET.classList.toggle('nearest-open', nextOpen);
    }
    if (nextOpen) {
      renderNearestPanel();
    } else if (returnFocus) {
      NEAREST_TOGGLE.focus();
    }
    scheduleMapLayoutSync();
  }

  function setSettingsOpen(open, { returnFocus = false } = {}) {
    if (!SETTINGS_PANEL || !SETTINGS_BTN) return;
    const nextOpen = Boolean(open);
    SETTINGS_PANEL.hidden = !nextOpen;
    SETTINGS_BTN.setAttribute('aria-expanded', nextOpen ? 'true' : 'false');
    if (!nextOpen) {
      if (CLEAR_CACHE_CONFIRM) CLEAR_CACHE_CONFIRM.hidden = true;
      if (CLEAR_CACHE_BTN) CLEAR_CACHE_BTN.hidden = false;
      if (returnFocus) SETTINGS_BTN.focus();
    } else {
      setSettingsStatus('');
    }
    syncFullscreenHeader();
  }

  function updateUserLocationOverlay(lng, lat, accuracy) {
    if (!userMarker) {
      const el = document.createElement('div');
      el.className = 'user-location-marker';
      el.setAttribute('role', 'img');
      el.setAttribute('aria-label', 'Your current location');
      userMarker = new maplibregl.Marker({ element: el }).setLngLat([lng, lat]).addTo(map);
    } else {
      userMarker.setLngLat([lng, lat]);
    }

    const src = map.getSource('user-accuracy');
    if (!src) return;
    if (Number.isFinite(accuracy) && accuracy > 0 && accuracy <= 5000) {
      src.setData(asGeoJSON([buildCirclePolygon([lng, lat], accuracy)]));
    } else {
      src.setData(asGeoJSON([]));
    }
  }

  function buildBinPopupHtml(feature) {
    const p = feature.properties || {};
    const cls = p.__class || 'other';
    const meta = CATEGORY_META[cls] || CATEGORY_META.other;
    const src = p.source || 'Unknown';
    const name = p.name || meta.label || 'Public receptacle';
    const coord = feature.geometry.coordinates;
    const [lng, lat] = coord;
    const distText = LAST_USER_LOCATION
      ? `<div class="popup-distance">${escapeHtml(formatDistance(haversineMeters([LAST_USER_LOCATION.lng, LAST_USER_LOCATION.lat], coord), UNIT_SYSTEM))} away</div>`
      : '';
    const detailItems = buildFeatureDetails(p)
      .map((row) => `<li class="detail-item"><span class="label">${escapeHtml(row.label)}</span><span class="value">${escapeHtml(row.value)}</span></li>`)
      .join('');
    const detailSection = detailItems ? `<ul class="detail-list">${detailItems}</ul>` : '';
    const directionsUrl = buildWalkingDirectionsUrl(lat, lng);
    const secondaryAction = SHOW_GEO_LINKS
      ? `<a href="${escapeHtml(`geo:${lat},${lng}`)}">Open in maps app</a>`
      : `<button type="button" class="inline-link-btn popup-copy-coords" data-lat="${escapeHtml(lat)}" data-lng="${escapeHtml(lng)}">Copy coords</button>`;
    return `
      <div class="popup">
        <h3>${escapeHtml(name)}</h3>
        <div class="muted">${escapeHtml(meta.label)} &middot; Source: ${escapeHtml(src)}</div>
        ${distText}
        ${detailSection}
        <div class="popup-actions">
          <a href="${escapeHtml(directionsUrl)}" target="_blank" rel="noopener noreferrer">Directions (Google Maps)</a>
          ${secondaryAction}
        </div>
        <div class="muted"><a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener noreferrer">Report or edit on OpenStreetMap</a></div>
      </div>`;
  }

  function wirePopupActions() {
    const el = activePopup && typeof activePopup.getElement === 'function' ? activePopup.getElement() : null;
    if (!el) return;
    const copyBtn = el.querySelector('.popup-copy-coords');
    if (copyBtn) {
      copyBtn.addEventListener('click', () => {
        copyCoordinates(copyBtn.dataset.lat, copyBtn.dataset.lng);
      });
    }
  }

  function refreshOpenPopup() {
    if (!activePopup || !activePopupFeature) return;
    const isOpen = typeof activePopup.isOpen === 'function' ? activePopup.isOpen() : false;
    if (!isOpen) return;
    updatingPopup = true;
    try {
      activePopup.setHTML(buildBinPopupHtml(activePopupFeature));
      wirePopupActions();
    } finally {
      updatingPopup = false;
    }
  }

  function openBinPopup(feature) {
    if (!feature || !feature.geometry || !Array.isArray(feature.geometry.coordinates)) return;
    const snapshot = {
      type: 'Feature',
      properties: { ...(feature.properties || {}) },
      geometry: { type: 'Point', coordinates: feature.geometry.coordinates.slice() }
    };
    if (!activePopup) {
      activePopup = new maplibregl.Popup({ closeButton: true, closeOnClick: true });
      activePopup.on('close', () => {
        if (!updatingPopup) activePopupFeature = null;
      });
    }
    const alreadyOpen = typeof activePopup.isOpen === 'function' && activePopup.isOpen();
    activePopupFeature = snapshot;
    updatingPopup = true;
    try {
      activePopup.setLngLat(snapshot.geometry.coordinates).setHTML(buildBinPopupHtml(snapshot));
      if (!alreadyOpen) {
        activePopup.addTo(map);
      }
      wirePopupActions();
    } finally {
      updatingPopup = false;
    }
  }

  function addSourcesAndLayers() {
    if (map.getSource('bins')) return;

    map.addSource('user-accuracy', {
      type: 'geojson',
      data: asGeoJSON([])
    });

    map.addLayer({
      id: 'user-accuracy-fill',
      type: 'fill',
      source: 'user-accuracy',
      paint: {
        'fill-color': '#2563eb',
        'fill-opacity': 0.14
      }
    });

    map.addLayer({
      id: 'user-accuracy-border',
      type: 'line',
      source: 'user-accuracy',
      paint: {
        'line-color': '#1d4ed8',
        'line-width': 1.5,
        'line-opacity': 0.55
      }
    });

    map.addSource('bins', {
      type: 'geojson',
      data: asGeoJSON([]),
      cluster: true,
      clusterRadius: 56,
      clusterMaxZoom: 16
    });

    map.addLayer({
      id: 'clusters',
      type: 'circle',
      source: 'bins',
      filter: ['has', 'point_count'],
      paint: {
        'circle-color': [
          'step', ['get', 'point_count'],
          '#1d4ed8', 50, '#15803d', 150, '#6d28d9'
        ],
        'circle-radius': [
          'step', ['get', 'point_count'],
          18, 50, 24, 150, 30
        ],
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 1.5,
        'circle-opacity': 0.92
      }
    });

    map.addLayer({
      id: 'cluster-count',
      type: 'symbol',
      source: 'bins',
      filter: ['has', 'point_count'],
      layout: {
        'icon-image': ['concat', 'cluster-count:', ['get', 'point_count_abbreviated']],
        'icon-allow-overlap': true,
        'icon-ignore-placement': true
      }
    });

    map.addLayer({
      id: 'unclustered-point',
      type: 'circle',
      source: 'bins',
      filter: ['!', ['has', 'point_count']],
      paint: {
        'circle-color': CATEGORY_COLOR_EXPRESSION,
        'circle-radius': 6.5,
        'circle-stroke-color': '#ffffff',
        'circle-stroke-width': 1.8
      }
    });

    map.on('click', 'unclustered-point', (e) => {
      if (!e.features || !e.features.length) return;
      openBinPopup(e.features[0]);
    });

    map.on('click', 'clusters', async (e) => {
      const features = map.queryRenderedFeatures(e.point, { layers: ['clusters'] });
      if (!features.length) return;
      const clusterId = features[0].properties.cluster_id;
      const source = map.getSource('bins');
      if (!source || typeof source.getClusterExpansionZoom !== 'function') return;
      try {
        const zoom = await source.getClusterExpansionZoom(clusterId);
        map.easeTo({
          center: features[0].geometry.coordinates,
          zoom,
          duration: prefersReducedMotion() ? 0 : 400
        });
      } catch (err) {
        console.warn('Cluster expansion failed', err);
      }
    });

    map.on('mouseenter', 'unclustered-point', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'unclustered-point', () => { map.getCanvas().style.cursor = ''; });
    map.on('mouseenter', 'clusters', () => { map.getCanvas().style.cursor = 'pointer'; });
    map.on('mouseleave', 'clusters', () => { map.getCanvas().style.cursor = ''; });
  }

  function applyFilterToSource(filter) {
    const source = map.getSource('bins');
    if (!source) return 0;
    const filtered = filter && filter !== 'all'
      ? ALL_FEATURES.filter((f) => f.properties?.__class === filter)
      : ALL_FEATURES;
    source.setData(asGeoJSON(filtered));
    return filtered.length;
  }

  function setActiveFilter(filter) {
    ACTIVE_FILTER = filter || 'all';
    FILTER_CHIPS.forEach((c) => {
      const isMatch = (c.dataset.filter || 'all') === ACTIVE_FILTER;
      c.classList.toggle('active', isMatch);
      c.setAttribute('aria-pressed', isMatch ? 'true' : 'false');
    });
    const totalFiltered = applyFilterToSource(ACTIVE_FILTER);
    const bounds = getViewportBoundsObj();
    const counts = countByCategoryInBounds(ALL_FEATURES, bounds);
    const viewCount = counts[ACTIVE_FILTER] ?? 0;
    updateFilterCounts();
    if (NEAREST_PANEL && !NEAREST_PANEL.hidden) {
      renderNearestPanel();
    }

    const meta = CATEGORY_META[ACTIVE_FILTER];
    if (!ALL_FEATURES.length) {
      setStatus(queueState.activeToken ? 'Loading bins...' : 'Zoom in or search a city to load bins.', { clearAfterMs: 2500 });
      return;
    }
    if (ACTIVE_FILTER === 'all') {
      if (viewCount === 0) {
        setStatus(`No bins in this view (${totalFiltered} cached elsewhere).`, { clearAfterMs: 2600 });
      } else {
        setStatus(`Showing ${viewCount} bin${viewCount === 1 ? '' : 's'} in view.`, { clearAfterMs: 2200 });
      }
      return;
    }
    const plural = meta ? (meta.plural || `${meta.label.toLowerCase()}s`) : 'locations';
    const singular = meta ? meta.label.toLowerCase() : 'location';
    if (viewCount === 0 && totalFiltered > 0) {
      setStatus(`No ${plural} in view (${totalFiltered} elsewhere in cache).`, { clearAfterMs: 2800 });
    } else if (viewCount === 0) {
      setStatus(`No ${plural} loaded in this area.`, { clearAfterMs: 2600 });
    } else {
      setStatus(`Showing ${viewCount} ${viewCount === 1 ? singular : plural} in view.`, { clearAfterMs: 2200 });
    }
  }

  function clearSuggestionTimers() {
    if (suggestionHideTimer) {
      clearTimeout(suggestionHideTimer);
      suggestionHideTimer = null;
    }
    if (geocodeDebounceTimer) {
      clearTimeout(geocodeDebounceTimer);
      geocodeDebounceTimer = null;
    }
  }

  function abortGeocode() {
    if (!GEOCODE_ABORT) return;
    try {
      GEOCODE_ABORT.abort();
    } catch {
      // Ignore abort errors.
    }
    GEOCODE_ABORT = null;
  }

  function renderSuggestions() {
    SEARCH_SUGGESTIONS_EL.innerHTML = '';
    SEARCH_SUGGESTIONS_EL.classList.remove('visible');
    SEARCH_INPUT.setAttribute('aria-expanded', 'false');
    SEARCH_INPUT.removeAttribute('aria-activedescendant');
    if (!CURRENT_SUGGESTIONS.length) return;

    CURRENT_SUGGESTIONS.forEach((entry, index) => {
      const item = document.createElement('li');
      item.className = 'search-suggestion';
      if (index === HIGHLIGHT_INDEX) item.classList.add('active');
      item.setAttribute('role', 'option');
      item.dataset.index = String(index);
      item.id = `search-option-${index}`;
      item.setAttribute('aria-selected', index === HIGHLIGHT_INDEX ? 'true' : 'false');

      const title = document.createElement('span');
      title.className = 'suggestion-title';
      title.textContent = entry.place.name;
      const subtitle = document.createElement('span');
      subtitle.className = 'subtitle';
      subtitle.textContent = entry.place.subtitle || 'Location';

      item.appendChild(title);
      item.appendChild(subtitle);
      item.addEventListener('mousedown', (e) => {
        e.preventDefault();
        commitSuggestion(index);
      });
      SEARCH_SUGGESTIONS_EL.appendChild(item);
    });

    SEARCH_SUGGESTIONS_EL.classList.add('visible');
    SEARCH_INPUT.setAttribute('aria-expanded', 'true');
    syncFullscreenHeader();
    if (HIGHLIGHT_INDEX >= 0 && CURRENT_SUGGESTIONS[HIGHLIGHT_INDEX]) {
      const activeId = `search-option-${HIGHLIGHT_INDEX}`;
      SEARCH_INPUT.setAttribute('aria-activedescendant', activeId);
      const activeEl = document.getElementById(activeId);
      if (activeEl && typeof activeEl.scrollIntoView === 'function') {
        activeEl.scrollIntoView({ block: 'nearest' });
      }
    }
  }

  function hideSuggestions() {
    CURRENT_SUGGESTIONS = [];
    HIGHLIGHT_INDEX = -1;
    SEARCH_SUGGESTIONS_EL.innerHTML = '';
    SEARCH_SUGGESTIONS_EL.classList.remove('visible');
    SEARCH_INPUT.setAttribute('aria-expanded', 'false');
    SEARCH_INPUT.removeAttribute('aria-activedescendant');
    syncFullscreenHeader();
  }

  function hideDidYouMean() {
    if (!DID_YOU_MEAN_EL) return;
    DID_YOU_MEAN_EL.hidden = true;
    DID_YOU_MEAN_EL.textContent = '';
    syncFullscreenHeader();
  }

  function showDidYouMean(places, label = 'Did you mean:') {
    if (!DID_YOU_MEAN_EL || !places || !places.length) return;
    DID_YOU_MEAN_EL.textContent = '';

    const labelSpan = document.createElement('span');
    labelSpan.className = 'did-you-mean-label';
    labelSpan.textContent = label;
    DID_YOU_MEAN_EL.appendChild(labelSpan);

    places.slice(0, 3).forEach((place) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'did-you-mean-btn';
      const displayName = place.state && !place.name.includes(',')
        ? `${place.name}, ${place.state}`
        : place.name;
      btn.textContent = displayName;
      btn.addEventListener('click', () => {
        SEARCH_INPUT.value = displayName;
        hideDidYouMean();
        flyToPlace(place);
      });
      DID_YOU_MEAN_EL.appendChild(btn);
    });

    const dismiss = document.createElement('button');
    dismiss.type = 'button';
    dismiss.className = 'did-you-mean-dismiss';
    dismiss.setAttribute('aria-label', 'Dismiss suggestions');
    dismiss.textContent = '\u00d7';
    dismiss.addEventListener('click', hideDidYouMean);
    DID_YOU_MEAN_EL.appendChild(dismiss);

    DID_YOU_MEAN_EL.hidden = false;
    syncFullscreenHeader();
  }

  async function geocodePhoton(query) {
    const trimmed = (query || '').trim();
    if (trimmed.length < GEOCODE_MIN_CHARS) return [];

    const center = map.getCenter();
    const useViewportBias = map.getZoom() >= 5 && center;
    const biasLat = useViewportBias ? center.lat : US_DEFAULT_BIAS[1];
    const biasLon = useViewportBias ? center.lng : US_DEFAULT_BIAS[0];
    const biasKey = useViewportBias ? `${Math.round(biasLat * 2)}:${Math.round(biasLon * 2)}` : 'us';
    const cacheKey = `${trimmed.toLowerCase()}|${biasKey}`;

    const cached = GEOCODE_CACHE.get(cacheKey);
    if (cached) {
      const ttl = cached.results.length ? GEOCODE_POSITIVE_TTL_MS : GEOCODE_NEGATIVE_TTL_MS;
      if ((Date.now() - cached.ts) <= ttl) {
        return cached.results;
      }
      GEOCODE_CACHE.delete(cacheKey);
    }

    abortGeocode();

    const controller = new AbortController();
    GEOCODE_ABORT = controller;
    let timedOut = false;
    const timeoutId = setTimeout(() => {
      timedOut = true;
      controller.abort();
    }, GEOCODE_TIMEOUT_MS);

    const params = new URLSearchParams({
      q: trimmed,
      limit: '6',
      lang: 'en',
      lat: biasLat.toFixed(4),
      lon: biasLon.toFixed(4)
    });

    let resp;
    try {
      resp = await fetch(`${GEOCODE_ENDPOINT}?${params.toString()}`, {
        signal: controller.signal,
        headers: { Accept: 'application/json' }
      });
    } catch (err) {
      if (timedOut) {
        const timeoutErr = new Error('Geocoder request timed out');
        timeoutErr.name = 'TimeoutError';
        throw timeoutErr;
      }
      throw err;
    } finally {
      clearTimeout(timeoutId);
      if (GEOCODE_ABORT === controller) GEOCODE_ABORT = null;
    }

    if (!resp.ok) {
      const err = new Error(`Geocoder error ${resp.status}`);
      err.status = resp.status;
      const retryAfter = resp.headers.get('Retry-After');
      if (retryAfter && /^\d+$/.test(retryAfter.trim())) {
        err.retryAfterMs = parseInt(retryAfter.trim(), 10) * 1000;
      }
      throw err;
    }
    const data = await resp.json();
    const parsed = parsePhotonFeatures(data);

    if (GEOCODE_CACHE.size >= GEOCODE_CACHE_MAX) {
      const oldestKey = GEOCODE_CACHE.keys().next().value;
      GEOCODE_CACHE.delete(oldestKey);
    }
    GEOCODE_CACHE.set(cacheKey, { results: parsed, ts: Date.now() });
    return parsed;
  }

  function updateSuggestions(query) {
    clearSuggestionTimers();
    hideDidYouMean();
    const gen = ++searchGeneration;

    const trimmed = (query || '').trim();
    if (!trimmed) {
      abortGeocode();
      hideSuggestions();
      return;
    }

    const localEntries = rankPlaces(trimmed).slice(0, 5);
    CURRENT_SUGGESTIONS = localEntries;
    HIGHLIGHT_INDEX = -1;
    renderSuggestions();

    if (trimmed.length < GEOCODE_MIN_CHARS) return;

    geocodeDebounceTimer = setTimeout(async () => {
      geocodeDebounceTimer = null;
      if (gen !== searchGeneration || (SEARCH_INPUT.value || '').trim() !== trimmed) return;
      try {
        const remotePlaces = await geocodePhoton(trimmed);
        if (gen !== searchGeneration || (SEARCH_INPUT.value || '').trim() !== trimmed) return;
        const relevantRemote = remotePlaces.filter((place) => isPhotonResultRelevant(trimmed, place));
        CURRENT_SUGGESTIONS = dedupeSuggestions(localEntries, relevantRemote, 7);
        HIGHLIGHT_INDEX = -1;
        renderSuggestions();
      } catch (err) {
        if (err?.name !== 'AbortError' && navigator.onLine !== false) {
          console.warn('Photon autocomplete failed', err);
        }
      }
    }, GEOCODE_DEBOUNCE_MS);
  }

  function highlightSuggestion(index) {
    if (!CURRENT_SUGGESTIONS.length) return;
    const max = CURRENT_SUGGESTIONS.length - 1;
    if (index < 0) {
      HIGHLIGHT_INDEX = -1;
      renderSuggestions();
      return;
    }
    HIGHLIGHT_INDEX = Math.max(0, Math.min(index, max));
    renderSuggestions();
  }

  function flyToPlace(place) {
    if (!place || !Array.isArray(place.center) || !place.center.every(Number.isFinite)) return;
    searchGeneration += 1;
    abortGeocode();
    hideSuggestions();
    hideDidYouMean();

    const duration = prefersReducedMotion() ? 0 : 700;
    const targetMaxZoom = Math.min(16, map.getMaxZoom());

    if (relaxOverpassCooldownsForManualAction(overpassMirrorState, { minElapsedMs: OVERPASS_MANUAL_RETRY_MIN_WAIT_MS })) {
      if (backoffRetryTimer) {
        clearTimeout(backoffRetryTimer);
        backoffRetryTimer = null;
      }
      BACKOFF_UNTIL_MS = 0;
    }

    setStatus(`Showing: ${place.name}`, { clearAfterMs: 2800 });

    if (place.bounds) {
      const [[west, south], [east, north]] = place.bounds;
      const spanOk = Math.abs(east - west) <= MAX_GEOCODE_BOUNDS_SPAN_DEG &&
        Math.abs(north - south) <= MAX_GEOCODE_BOUNDS_SPAN_DEG;
      const fetchBounds = spanOk
        ? new maplibregl.LngLatBounds(new maplibregl.LngLat(west, south), new maplibregl.LngLat(east, north))
        : compactBoundsAround(place.center);
      replaceSearchCells(fetchBounds, place.center);
      map.fitBounds(place.bounds, { padding: 60, maxZoom: targetMaxZoom, duration });
    } else {
      const zoomTarget = Math.min(place.zoom ?? 13.2, map.getMaxZoom() - 0.2);
      replaceSearchCells(compactBoundsAround(place.center), place.center);
      map.easeTo({ center: place.center, zoom: zoomTarget, duration });
    }
  }

  function commitSuggestion(index) {
    searchGeneration += 1;
    clearSuggestionTimers();
    abortGeocode();
    const entry = CURRENT_SUGGESTIONS[index];
    if (!entry) return;
    SEARCH_INPUT.value = entry.place.name;
    flyToPlace(entry.place);
  }

  async function handleSearch() {
    const query = (SEARCH_INPUT.value || '').trim();
    if (!query) {
      setStatus('Enter a city or street address.', { clearAfterMs: 2500 });
      return;
    }

    const gen = ++searchGeneration;
    clearSuggestionTimers();
    abortGeocode();
    hideSuggestions();
    hideDidYouMean();

    const ranked = rankPlaces(query);
    const bestLocal = ranked.length ? ranked[0] : null;
    const isAmbiguousBare = bestLocal &&
      bestLocal.score >= DIRECT_LOCAL_MATCH_SCORE &&
      AMBIGUOUS_LOCAL_NAMES.has(slugify(query));

    if (bestLocal && bestLocal.score >= DIRECT_LOCAL_MATCH_SCORE && !isAmbiguousBare) {
      flyToPlace(bestLocal.place);
      return;
    }

    setStatus('Searching address...');
    let networkFailed = false;
    let rateLimited = false;
    let scoredRemote = [];

    if (query.length >= GEOCODE_MIN_CHARS) {
      try {
        const remotePlaces = await geocodePhoton(query);
        if (gen !== searchGeneration) return;
        scoredRemote = remotePlaces
          .map((place) => ({ place, meta: scorePhotonResult(query, place) }))
          .filter((entry) => entry.meta.score > 0)
          .sort((a, b) => b.meta.score - a.meta.score);
      } catch (err) {
        if (gen !== searchGeneration || err?.name === 'AbortError') return;
        networkFailed = true;
        if (err?.status === 429) rateLimited = true;
        if (navigator.onLine !== false) {
          console.warn('Geocode lookup failed', err);
        }
      }
    }

    if (isAmbiguousBare && bestLocal) {
      const baseQuery = slugify(query);
      const distinctSameBase = scoredRemote
        .map((e) => e.place)
        .filter((p) => basePlaceName(p.name) === baseQuery && haversineMeters(bestLocal.place.center, p.center) > 50000);
      if (distinctSameBase.length > 0) {
        const choices = dedupeSuggestions([bestLocal], distinctSameBase, 3).map((e) => e.place);
        showDidYouMean(choices, 'Multiple matches:');
        setStatus('Select a location above.', { clearAfterMs: 3600 });
        return;
      }
      flyToPlace(bestLocal.place);
      return;
    }

    const topRemote = scoredRemote.length ? scoredRemote[0] : null;
    const localIsFuzzy = Boolean(bestLocal && bestLocal.score >= DID_YOU_MEAN_MIN_SCORE && bestLocal.score < DIRECT_LOCAL_MATCH_SCORE);

    if (topRemote && !topRemote.meta.fuzzy && (!localIsFuzzy || topRemote.meta.isStreetAddress)) {
      if (topRemote.meta.score >= 300) {
        const baseTop = basePlaceName(topRemote.place.name);
        const altSameBase = scoredRemote
          .slice(1)
          .map((e) => e.place)
          .filter((p) => basePlaceName(p.name) === baseTop && haversineMeters(topRemote.place.center, p.center) > 50000);
        if (altSameBase.length > 0) {
          const choices = dedupeSuggestions([{ place: topRemote.place, score: topRemote.meta.score }], altSameBase, 3).map((e) => e.place);
          showDidYouMean(choices, 'Multiple matches:');
          setStatus('Select a location above.', { clearAfterMs: 3600 });
          return;
        }
        flyToPlace(topRemote.place);
        return;
      }
    }

    const suggestionLocal = ranked.filter((e) => e.score >= DID_YOU_MEAN_MIN_SCORE).slice(0, 3);
    const suggestionRemote = scoredRemote.map((e) => e.place).slice(0, 3);
    const choices = dedupeSuggestions(suggestionLocal, suggestionRemote, 3).map((e) => e.place);

    if (choices.length > 0) {
      showDidYouMean(choices);
      if (rateLimited) {
        setStatus('Address search rate limit hit. Pick a suggestion above.', { clearAfterMs: 4200 });
      } else if (networkFailed) {
        setStatus('Address search is unavailable right now. Pick a suggestion above.', { clearAfterMs: 4200 });
      } else {
        setStatus('Choose a close match above.', { clearAfterMs: 3600 });
      }
      return;
    }

    if (rateLimited) {
      setStatus('Address search rate limit hit. Try again shortly.', { clearAfterMs: 4200 });
    } else if (networkFailed) {
      setStatus('Address search is unavailable right now. Try a major city or pan the map.', { clearAfterMs: 4200 });
    } else {
      setStatus('No matching location found. Try a city name or street address.', { clearAfterMs: 3600 });
    }
  }

  function setLocateBusy(busy) {
    LOCATE_ACTIVE = busy;
    if (!LOCATE_BTN) return;
    LOCATE_BTN.disabled = busy;
    LOCATE_BTN.setAttribute('aria-busy', busy ? 'true' : 'false');
    if (LOCATE_LABEL_DESKTOP) LOCATE_LABEL_DESKTOP.textContent = busy ? 'Locating...' : 'Current location';
    if (LOCATE_LABEL_MOBILE) LOCATE_LABEL_MOBILE.textContent = busy ? 'Locating...' : 'Locate';
  }

  async function locateOnce() {
    if (LOCATE_ACTIVE) return;
    if (!navigator.geolocation) {
      setStatus('Geolocation is not supported in this browser.', { clearAfterMs: 3200 });
      return;
    }

    setLocateBusy(true);
    try {
      if (navigator.permissions && navigator.permissions.query) {
        const state = await navigator.permissions.query({ name: 'geolocation' });
        if (state.state === 'denied') {
          setLocateBusy(false);
          setStatus('Location permission is blocked. Enable access for this site in your browser settings.', { clearAfterMs: 4500 });
          return;
        }
      }
    } catch (err) {
      console.warn('Permission query failed', err);
    }

    setStatus('Requesting current location...');
    try {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLocateBusy(false);
          const { latitude, longitude, accuracy } = pos.coords;
          LAST_USER_LOCATION = { lng: longitude, lat: latitude, accuracy };
          updateUserLocationOverlay(longitude, latitude, accuracy);
          replaceSearchCells(compactBoundsAround([longitude, latitude]), [longitude, latitude]);

          const targetZoom = Math.min(Math.max(map.getZoom(), 15), map.getMaxZoom() - 0.2);
          map.easeTo({
            center: [longitude, latitude],
            zoom: targetZoom,
            duration: prefersReducedMotion() ? 0 : 700
          });

          const nearest = findNearestBin([longitude, latitude], ACTIVE_FILTER);
          const accPart = Number.isFinite(accuracy) ? ` (±${formatAccuracy(accuracy, UNIT_SYSTEM)})` : '';
          if (nearest && nearest.distanceMeters <= 10000) {
            const meta = CATEGORY_META[nearest.feature.properties?.__class] || CATEGORY_META.other;
            setStatus(`Centered on your location${accPart}. Nearest ${meta.label.toLowerCase()}: ${formatDistance(nearest.distanceMeters, UNIT_SYSTEM)}.`, { clearAfterMs: 4500 });
          } else {
            setStatus(`Centered on your location${accPart}.`, { clearAfterMs: 3200 });
          }
          refreshOpenPopup();
          if (NEAREST_PANEL && !NEAREST_PANEL.hidden) renderNearestPanel();
        },
        (err) => {
          setLocateBusy(false);
          console.warn('Geolocation failed', err);
          setStatus(describeGeolocationError(err), { clearAfterMs: 4500 });
        },
        { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
      );
    } catch (err) {
      setLocateBusy(false);
      console.warn('Geolocation invocation failed', err);
      setStatus('Unable to determine your location.', { clearAfterMs: 3600 });
    }
  }

  FILTER_CHIPS.forEach((chip) => {
    chip.addEventListener('click', () => {
      setActiveFilter(chip.dataset.filter || 'all');
    });
  });

  if (NEAREST_TOGGLE) {
    NEAREST_TOGGLE.addEventListener('click', () => {
      setNearestOpen(NEAREST_PANEL.hidden);
    });
  }
  if (NEAREST_CLOSE_BTN) {
    NEAREST_CLOSE_BTN.addEventListener('click', () => {
      setNearestOpen(false, { returnFocus: true });
    });
  }

  if (SETTINGS_BTN && SETTINGS_PANEL) {
    SETTINGS_BTN.addEventListener('click', () => {
      setSettingsOpen(SETTINGS_PANEL.hidden);
    });
  }
  UNIT_BTNS.forEach((btn) => {
    btn.addEventListener('click', () => {
      applyUnitSystem(btn.dataset.unit, { persist: true, announce: true });
    });
  });
  if (CLEAR_CACHE_BTN && CLEAR_CACHE_CONFIRM) {
    CLEAR_CACHE_BTN.addEventListener('click', () => {
      CLEAR_CACHE_BTN.hidden = true;
      CLEAR_CACHE_CONFIRM.hidden = false;
      setSettingsStatus('');
      if (CANCEL_CLEAR_CACHE_BTN) CANCEL_CLEAR_CACHE_BTN.focus();
    });
  }
  if (CANCEL_CLEAR_CACHE_BTN && CLEAR_CACHE_CONFIRM && CLEAR_CACHE_BTN) {
    CANCEL_CLEAR_CACHE_BTN.addEventListener('click', () => {
      CLEAR_CACHE_CONFIRM.hidden = true;
      CLEAR_CACHE_BTN.hidden = false;
      CLEAR_CACHE_BTN.focus();
    });
  }
  if (CONFIRM_CLEAR_CACHE_BTN) {
    CONFIRM_CLEAR_CACHE_BTN.addEventListener('click', clearCachedData);
  }

  document.addEventListener('click', (e) => {
    if (!SETTINGS_PANEL || SETTINGS_PANEL.hidden || !SETTINGS_BTN) return;
    if (!SETTINGS_PANEL.contains(e.target) && !SETTINGS_BTN.contains(e.target)) {
      setSettingsOpen(false);
    }
  });

  SEARCH_FORM.addEventListener('submit', (e) => {
    e.preventDefault();
    if (HIGHLIGHT_INDEX >= 0 && CURRENT_SUGGESTIONS[HIGHLIGHT_INDEX]) {
      commitSuggestion(HIGHLIGHT_INDEX);
    } else {
      handleSearch();
    }
  });

  SEARCH_INPUT.addEventListener('input', (e) => {
    updateSuggestions(e.target.value);
  });

  SEARCH_INPUT.addEventListener('focus', () => {
    if (SEARCH_INPUT.value.trim()) updateSuggestions(SEARCH_INPUT.value);
  });

  SEARCH_INPUT.addEventListener('blur', () => {
    if (suggestionHideTimer) clearTimeout(suggestionHideTimer);
    suggestionHideTimer = setTimeout(() => hideSuggestions(), 150);
  });

  SEARCH_INPUT.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (!CURRENT_SUGGESTIONS.length) updateSuggestions(SEARCH_INPUT.value);
      if (CURRENT_SUGGESTIONS.length) {
        highlightSuggestion((HIGHLIGHT_INDEX + 1) % CURRENT_SUGGESTIONS.length);
      }
      return;
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (!CURRENT_SUGGESTIONS.length) updateSuggestions(SEARCH_INPUT.value);
      if (CURRENT_SUGGESTIONS.length) {
        const next = HIGHLIGHT_INDEX <= 0 ? CURRENT_SUGGESTIONS.length - 1 : HIGHLIGHT_INDEX - 1;
        highlightSuggestion(next);
      } else {
        highlightSuggestion(-1);
      }
      return;
    }
    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      searchGeneration += 1;
      const hadSuggestions = CURRENT_SUGGESTIONS.length > 0;
      clearSuggestionTimers();
      abortGeocode();
      hideSuggestions();
      if (!hadSuggestions && DID_YOU_MEAN_EL && !DID_YOU_MEAN_EL.hidden) {
        hideDidYouMean();
      }
      if (STATUS && STATUS.textContent === 'Searching address...') {
        setStatus('', { clearAfterMs: 0 });
      }
      SEARCH_INPUT.blur();
      if (isAppFullscreen() && !shouldKeepFullscreenHeaderVisible()) {
        setFullscreenHeaderOpen(false);
      }
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      if (CURRENT_SUGGESTIONS.length) {
        hideSuggestions();
        return;
      }
      if (SETTINGS_PANEL && !SETTINGS_PANEL.hidden) {
        const wasInside = SETTINGS_PANEL.contains(document.activeElement);
        setSettingsOpen(false, { returnFocus: wasInside });
        return;
      }
      if (activePopup && activePopup.isOpen && activePopup.isOpen()) {
        activePopup.remove();
        activePopupFeature = null;
        return;
      }
      if (NEAREST_PANEL && !NEAREST_PANEL.hidden) {
        const wasInside = NEAREST_PANEL.contains(document.activeElement);
        setNearestOpen(false, { returnFocus: wasInside });
        return;
      }
      if (DID_YOU_MEAN_EL && !DID_YOU_MEAN_EL.hidden) {
        hideDidYouMean();
      }
      return;
    }

    if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && String(e.key || '').toLowerCase() === 'k') {
      e.preventDefault();
      if (isAppFullscreen()) setFullscreenHeaderOpen(true);
      SEARCH_INPUT.focus();
      SEARCH_INPUT.select();
      return;
    }
    if (e.ctrlKey || e.metaKey) return;
    const isAltGraph = typeof e.getModifierState === 'function' && e.getModifierState('AltGraph');
    const target = e.target;
    const isNonSearchTypingTarget = target && (
      target.tagName === 'TEXTAREA' ||
      target.tagName === 'SELECT' ||
      target.isContentEditable
    );

    const isLocateShortcut = e.altKey && !e.shiftKey && !isAltGraph &&
      (e.code === 'KeyL' || String(e.key || '').toLowerCase() === 'l' || e.key === '\u00ac');
    if (isLocateShortcut && !isNonSearchTypingTarget) {
      e.preventDefault();
      searchGeneration += 1;
      clearSuggestionTimers();
      abortGeocode();
      hideSuggestions();
      hideDidYouMean();
      if (document.activeElement === SEARCH_INPUT) {
        SEARCH_INPUT.blur();
      }
      revealFullscreenHeaderTemporarily(1800);
      locateOnce();
      return;
    }

    const isTypingTarget = isNonSearchTypingTarget || (target && target.tagName === 'INPUT');
    if (isTypingTarget) return;

    if (e.key === '/' && !e.altKey) {
      e.preventDefault();
      if (isAppFullscreen()) setFullscreenHeaderOpen(true);
      SEARCH_INPUT.focus();
      SEARCH_INPUT.select();
    }
  });

  let resizeRaf = null;
  window.addEventListener('resize', () => {
    if (resizeRaf) return;
    resizeRaf = window.requestAnimationFrame(() => {
      resizeRaf = null;
      runMapLayoutSync();
    });
  });

  LOCATE_BTN.addEventListener('click', locateOnce);
  loadSnapshotManifest();

  map.on('load', () => {
    mapLoaded = true;
    addSourcesAndLayers();
    const restored = restoreCache();
    if (!restored) {
      applyFilterToSource(ACTIVE_FILTER);
      updateFilterCounts();
    }
    const loadGen = queueState.generation;
    const startInitialLoad = () => {
      if (loadGen !== queueState.generation) return;
      queueCellsForBounds(map.getBounds(), { prioritize: true });
      if (!ALL_FEATURES.length && map.getZoom() < MIN_FETCH_ZOOM && !queueState.activeToken && !queueState.queue.length) {
        setStatus(`Zoom in (level ${MIN_FETCH_ZOOM}+) or search a city to load bins.`, { clearAfterMs: 3600 });
      }
    };
    if (snapshotManifestReady) {
      startInitialLoad();
    } else {
      loadSnapshotManifest().finally(startInitialLoad);
    }
    map.on('moveend', () => {
      followupScheduler.cancel({ resetCount: true });
      updateFilterCounts();
      if (NEAREST_PANEL && !NEAREST_PANEL.hidden) {
        renderNearestPanel();
      }
      if (overpassFailureState && hasVisibleBinsInViewport()) {
        overpassFailureState = null;
        if (STATUS.classList.contains('status-has-action')) {
          setStatus('', { clearAfterMs: 0, force: true });
        }
      }
      if (moveendDebounceTimer) {
        clearTimeout(moveendDebounceTimer);
      }
      moveendDebounceTimer = setTimeout(() => {
        moveendDebounceTimer = null;
        const bounds = getViewportBoundsObj();
        if (bounds) {
          const keepBounds = [
            bounds.west - FETCH_GRID_SIZE_DEG,
            bounds.south - FETCH_GRID_SIZE_DEG,
            bounds.east + FETCH_GRID_SIZE_DEG,
            bounds.north + FETCH_GRID_SIZE_DEG
          ];
          cancelPendingCells({ includeForced: false, keepBounds });
        }
        queueCellsForBounds(map.getBounds(), { prioritize: true });
        processFetchQueue();
      }, MOVEEND_DEBOUNCE_MS);
    });
  });
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  initApp();
}
