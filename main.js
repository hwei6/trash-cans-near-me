const OVERPASS_ENDPOINT = 'https://overpass-api.de/api/interpreter';
const GEOCODE_ENDPOINT = 'https://photon.komoot.io/api/';

const LS_FEATURES_KEY = 'tcnm:features:v2';
const LS_CELLS_KEY = 'tcnm:cells:v2';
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

const FETCH_GRID_SIZE_DEG = 0.2;
const MIN_FETCH_ZOOM = 11;
const MAX_CELLS_PER_BATCH = 9;
const SEARCH_CELL_RADIUS_DEG = 0.12;
const MAX_GEOCODE_BOUNDS_SPAN_DEG = 0.6;

const OVERPASS_TIMEOUT_MS = 20000;
const GEOCODE_TIMEOUT_MS = 10000;
const GEOCODE_DEBOUNCE_MS = 350;
const GEOCODE_MIN_CHARS = 3;
const GEOCODE_CACHE_MAX = 50;

const BACKOFF_BASE_MS = 3000;
const BACKOFF_MAX_MS = 60000;

const DIRECT_LOCAL_MATCH_SCORE = 390;
const FALLBACK_LOCAL_MATCH_SCORE = 300;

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
  { name: 'Los Angeles, CA', subtitle: 'Southern California', center: [-118.2437, 34.0522], zoom: 13, tokens: ['los angeles', 'la', 'hollywood'] },
  { name: 'Chicago, IL', subtitle: 'Lakefront & Loop', center: [-87.6298, 41.8781], zoom: 13, tokens: ['chicago', 'chi', 'windy city'] },
  { name: 'Houston, TX', subtitle: 'Downtown & Midtown', center: [-95.3698, 29.7604], zoom: 13, tokens: ['houston', 'htx'] },
  { name: 'Phoenix, AZ', subtitle: 'Valley of the Sun', center: [-112.0740, 33.4484], zoom: 13, tokens: ['phoenix', 'phx'] },
  { name: 'Philadelphia, PA', subtitle: 'Center City', center: [-75.1652, 39.9526], zoom: 13.2, tokens: ['philadelphia', 'philly'] },
  { name: 'San Antonio, TX', subtitle: 'River Walk', center: [-98.4936, 29.4241], zoom: 13.2, tokens: ['san antonio', 'satx', 'alamo'] },
  { name: 'San Diego, CA', subtitle: 'Gaslamp & Balboa', center: [-117.1611, 32.7157], zoom: 13.2, tokens: ['san diego', 'sd'] },
  { name: 'Dallas, TX', subtitle: 'Downtown & Uptown', center: [-96.7970, 32.7767], zoom: 13, tokens: ['dallas', 'dfw'] },
  { name: 'San Jose, CA', subtitle: 'Silicon Valley core', center: [-121.8863, 37.3382], zoom: 13.2, tokens: ['san jose', 'sj'] },
  { name: 'Austin, TX', subtitle: 'Downtown & UT', center: [-97.7431, 30.2672], zoom: 13.2, tokens: ['austin', 'atx'] },
  { name: 'Jacksonville, FL', subtitle: 'River city', center: [-81.6557, 30.3322], zoom: 13, tokens: ['jacksonville', 'jax'] },
  { name: 'San Francisco, CA', subtitle: 'Bay Area hub', center: [-122.4194, 37.7749], zoom: 13.2, tokens: ['san francisco', 'sf', 'frisco'] },
  { name: 'Seattle, WA', subtitle: 'Puget Sound', center: [-122.3321, 47.6062], zoom: 13.2, tokens: ['seattle', 'sea'] },
  { name: 'Denver, CO', subtitle: 'Mile High City', center: [-104.9903, 39.7392], zoom: 13, tokens: ['denver', 'mile high'] },
  { name: 'Miami, FL', subtitle: 'South Beach & Downtown', center: [-80.1918, 25.7617], zoom: 13.2, tokens: ['miami', 'miami beach'] },
  { name: 'Atlanta, GA', subtitle: 'Downtown & Midtown', center: [-84.3880, 33.7490], zoom: 13, tokens: ['atlanta', 'atl'] },
  { name: 'Washington, DC', subtitle: 'National Capital', center: [-77.0369, 38.9072], zoom: 13.2, tokens: ['washington dc', 'dc', 'district of columbia'] },
  { name: 'Portland, OR', subtitle: 'Bridges & Pearl', center: [-122.6765, 45.5234], zoom: 13.2, tokens: ['portland', 'pdx'] },
  { name: 'Las Vegas, NV', subtitle: 'The Strip & Downtown', center: [-115.1398, 36.1699], zoom: 13.2, tokens: ['las vegas', 'vegas', 'lv'] },
  { name: 'Minneapolis, MN', subtitle: 'Twin Cities', center: [-93.2650, 44.9778], zoom: 13.2, tokens: ['minneapolis', 'mpls'] },
  { name: 'Detroit, MI', subtitle: 'Motor City', center: [-83.0458, 42.3314], zoom: 13, tokens: ['detroit', 'motor city'] },
  { name: 'Boston, MA', subtitle: 'City proper', center: [-71.057, 42.3601], zoom: 13.2, tokens: ['boston', 'bos'] },
  { name: 'Cambridge, MA', subtitle: 'Across the Charles', center: [-71.1056, 42.3736], zoom: 13.5, tokens: ['cambridge', 'kendall', 'mit'] },
  { name: 'Somerville, MA', subtitle: 'Squares & Assembly', center: [-71.0995, 42.3876], zoom: 13.5, tokens: ['somerville', 'davis square'] },
  { name: 'Philadelphia Suburbs, PA', subtitle: 'Main Line', center: [-75.2738, 40.0405], zoom: 13, tokens: ['main line', 'ardmore'] },
  { name: 'Nashville, TN', subtitle: 'Music City', center: [-86.7816, 36.1627], zoom: 13.2, tokens: ['nashville', 'music city'] },
  { name: 'Charlotte, NC', subtitle: 'Uptown', center: [-80.8431, 35.2271], zoom: 13, tokens: ['charlotte', 'clt'] },
  { name: 'Pittsburgh, PA', subtitle: 'Three Rivers', center: [-79.9959, 40.4406], zoom: 13.2, tokens: ['pittsburgh', 'steel city'] },
  { name: 'Columbus, OH', subtitle: 'Short North', center: [-82.9988, 39.9612], zoom: 13, tokens: ['columbus', 'cbus'] },
  { name: 'Salt Lake City, UT', subtitle: 'Wasatch Front', center: [-111.8910, 40.7608], zoom: 13.2, tokens: ['salt lake city', 'slc'] },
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
    if (!mergedMap.has(key)) added += 1;
    mergedMap.set(key, f);
  }
  return { merged: [...mergedMap.values()], added };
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

function levenshtein(a, b) {
  if (a === b) return 0;
  const aLen = a.length;
  const bLen = b.length;
  if (aLen === 0) return bLen;
  if (bLen === 0) return aLen;
  const prev = Array.from({ length: bLen + 1 }, (_, j) => j);
  for (let i = 1; i <= aLen; i++) {
    let diag = prev[0];
    prev[0] = i;
    for (let j = 1; j <= bLen; j++) {
      const temp = prev[j];
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      prev[j] = Math.min(prev[j] + 1, prev[j - 1] + 1, diag + cost);
      diag = temp;
    }
  }
  return prev[bLen];
}

export function scorePlace(normalizedQuery, place) {
  if (!normalizedQuery || normalizedQuery.length < 2) return 0;
  let best = 0;
  const tokens = [place.name, ...(place.tokens || [])];
  for (const token of tokens) {
    const normalizedToken = slugify(token);
    if (!normalizedToken) continue;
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
      if (normalizedToken.length >= 4) {
        const maxLen = Math.max(normalizedQuery.length, normalizedToken.length);
        const lenDiff = Math.abs(normalizedQuery.length - normalizedToken.length);
        if (lenDiff <= 2) {
          const maxDist = maxLen <= 6 ? 1 : 2;
          const dist = levenshtein(normalizedQuery, normalizedToken);
          if (dist <= maxDist) {
            best = Math.max(best, 260 - dist * 20);
          }
        }
      }
    }
  }
  return best;
}

export function rankPlaces(query) {
  const normalizedQuery = slugify(query);
  if (normalizedQuery.length < 2) return [];
  return LOCAL_PLACES
    .map((place) => ({ place, score: scorePlace(normalizedQuery, place) }))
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
      zoom: defaultZoom
    });
  }

  return results;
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

export function formatDistance(meters) {
  if (!Number.isFinite(meters) || meters < 0) return '';
  if (meters < 1000) return `${Math.round(meters)} m`;
  const miles = meters / 1609.344;
  return miles < 10 ? `${miles.toFixed(1)} mi` : `${Math.round(miles)} mi`;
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

function ensureClassified(features) {
  return (features || [])
    .filter(isValidPointFeature)
    .map((f) => {
      const props = { ...(f.properties || {}) };
      if (!props.__class || !CATEGORY_META[props.__class]) {
        props.__class = classifyFeature(props);
      }
      return { ...f, properties: props };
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

function renderClusterLabelImage(label) {
  if (typeof document === 'undefined') return null;
  const text = String(label || '');
  if (!text) return null;
  const scale = 2;
  const font = '600 12px -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif';
  const canvas = document.createElement('canvas');
  const measureCtx = canvas.getContext('2d');
  if (!measureCtx) return null;
  measureCtx.font = font;
  const logicalWidth = Math.max(24, Math.ceil(measureCtx.measureText(text).width) + 8);
  const logicalHeight = 20;
  canvas.width = logicalWidth * scale;
  canvas.height = logicalHeight * scale;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;
  ctx.scale(scale, scale);
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(text, logicalWidth / 2, logicalHeight / 2 + 0.5);
  const imageData = ctx.getImageData(0, 0, canvas.width, canvas.height);
  return { width: imageData.width, height: imageData.height, data: imageData.data };
}

function initApp() {
  const STATUS = document.getElementById('status');
  const OFFLINE_BANNER = document.getElementById('offlineBanner');
  const FILTER_CHIPS = [...document.querySelectorAll('.chip')];
  const SEARCH_FORM = document.getElementById('searchForm');
  const SEARCH_INPUT = document.getElementById('search');
  const LOCATE_BTN = document.getElementById('locateBtn');
  const SEARCH_SUGGESTIONS_EL = document.getElementById('searchSuggestions');
  const MAP_EL = document.getElementById('map');

  let ALL_FEATURES = [];
  let ACTIVE_FILTER = 'all';
  let CURRENT_SUGGESTIONS = [];
  let HIGHLIGHT_INDEX = -1;
  let LAST_USER_LOCATION = null;
  let userMarker = null;

  let GEOCODE_ABORT = null;
  let geocodeDebounceTimer = null;
  let suggestionHideTimer = null;
  let statusTimer = null;
  let lastErrorStatusTs = 0;

  const COMPLETED_CELLS = new Map();
  const REQUESTED_CELLS = new Set();
  const FETCH_QUEUE = [];
  let FETCH_ACTIVE = false;
  let CONSECUTIVE_FAILURES = 0;
  let BACKOFF_UNTIL_MS = 0;
  let backoffRetryTimer = null;
  let LAST_ZOOM_HINT_TS = 0;
  const GEOCODE_CACHE = new Map();

  function setStatus(msg, { clearAfterMs = 0 } = {}) {
    if (statusTimer) {
      clearTimeout(statusTimer);
      statusTimer = null;
    }
    STATUS.textContent = msg;
    if (clearAfterMs > 0 && msg) {
      statusTimer = setTimeout(() => {
        statusTimer = null;
        STATUS.textContent = '';
      }, clearAfterMs);
    }
  }

  function updateOnlineStatus() {
    if (!OFFLINE_BANNER) return;
    OFFLINE_BANNER.hidden = navigator.onLine !== false;
  }

  window.addEventListener('online', () => {
    updateOnlineStatus();
    setStatus('Back online.', { clearAfterMs: 2200 });
  });
  window.addEventListener('offline', () => {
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
        attribution: '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener noreferrer">OpenStreetMap contributors</a>',
        maxzoom: 19
      }
    },
    layers: [
      {
        id: 'osm-base',
        type: 'raster',
        source: 'osm',
        minzoom: 0,
        maxzoom: 19
      }
    ]
  };

  let map;
  try {
    map = new maplibregl.Map({
      container: 'map',
      style: MAP_STYLE,
      center: [-98.5795, 39.8283],
      zoom: 4.4,
      maxZoom: 19,
      minZoom: 3,
      attributionControl: false
    });
  } catch (err) {
    console.warn('Map initialization failed', err);
    MAP_EL.innerHTML = '<div class="map-fallback">Unable to initialize the map in this browser.</div>';
    setStatus('Map initialization failed.');
    return;
  }

  map.addControl(new maplibregl.NavigationControl({ visualizePitch: true }), 'top-right');
  map.addControl(new maplibregl.AttributionControl({ compact: false }), 'bottom-right');
  map.addControl(new maplibregl.FullscreenControl(), 'top-right');
  map.addControl(new maplibregl.ScaleControl({ unit: 'imperial', maxWidth: 150 }), 'top-left');

  map.on('styleimagemissing', (e) => {
    const prefix = 'cluster-count:';
    if (!e?.id || !e.id.startsWith(prefix) || map.hasImage(e.id)) return;
    const image = renderClusterLabelImage(e.id.slice(prefix.length));
    if (image) {
      map.addImage(e.id, image, { pixelRatio: 2 });
    }
  });

  map.on('error', (e) => {
    console.warn('Map error', e?.error || e);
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
    if (ALL_FEATURES.length <= MAX_CACHED_FEATURES) return;
    const sortedCells = [...COMPLETED_CELLS.entries()].sort((a, b) => a[1] - b[1]);
    while (ALL_FEATURES.length > MAX_CACHED_FEATURES && sortedCells.length) {
      const [oldestCellId] = sortedCells.shift();
      COMPLETED_CELLS.delete(oldestCellId);
      ALL_FEATURES = ALL_FEATURES.filter((f) => f.properties?.__cell !== oldestCellId);
    }
    if (ALL_FEATURES.length > MAX_CACHED_FEATURES) {
      ALL_FEATURES = ALL_FEATURES.slice(ALL_FEATURES.length - MAX_CACHED_FEATURES);
    }
  }

  function writeCachePayload() {
    const cellsObj = Object.fromEntries(COMPLETED_CELLS.entries());
    localStorage.setItem(LS_FEATURES_KEY, JSON.stringify(ALL_FEATURES));
    localStorage.setItem(LS_CELLS_KEY, JSON.stringify(cellsObj));
  }

  function saveCache() {
    try {
      clearLegacyKeys();
      trimFeaturesToBudget();
      writeCachePayload();
    } catch (err) {
      try {
        const sortedCells = [...COMPLETED_CELLS.entries()].sort((a, b) => a[1] - b[1]);
        const dropCount = Math.ceil(sortedCells.length / 2);
        const dropIds = new Set(sortedCells.slice(0, dropCount).map(([id]) => id));
        dropIds.forEach((id) => COMPLETED_CELLS.delete(id));
        ALL_FEATURES = ALL_FEATURES.filter((f) => !dropIds.has(f.properties?.__cell));
        writeCachePayload();
      } catch (retryErr) {
        console.warn('Cache write failed', err, retryErr);
      }
    }
  }

  function restoreCache() {
    try {
      clearLegacyKeys();
      const rawCells = localStorage.getItem(LS_CELLS_KEY);
      const rawFeatures = localStorage.getItem(LS_FEATURES_KEY);
      if (!rawCells || !rawFeatures) return;

      const parsedCells = JSON.parse(rawCells);
      const parsedFeatures = JSON.parse(rawFeatures);
      if (!Array.isArray(parsedFeatures)) {
        localStorage.removeItem(LS_FEATURES_KEY);
        localStorage.removeItem(LS_CELLS_KEY);
        return;
      }

      const { activeCells, expiredIds } = pruneExpiredCells(parsedCells, Date.now(), CACHE_MAX_AGE_MS);
      COMPLETED_CELLS.clear();
      Object.entries(activeCells).forEach(([id, ts]) => COMPLETED_CELLS.set(id, ts));

      ALL_FEATURES = ensureClassified(parsedFeatures).filter((f) => {
        const cell = f.properties?.__cell;
        if (!cell) return false;
        return !expiredIds.has(cell) && COMPLETED_CELLS.has(cell);
      });

      if (expiredIds.size > 0 || ALL_FEATURES.length !== parsedFeatures.length) {
        saveCache();
      }

      applyFilterToSource(ACTIVE_FILTER);
      if (ALL_FEATURES.length) {
        setStatus(`Loaded ${ALL_FEATURES.length} cached bins.`, { clearAfterMs: 2600 });
      }
    } catch (err) {
      console.warn('Cache restore failed', err);
      localStorage.removeItem(LS_FEATURES_KEY);
      localStorage.removeItem(LS_CELLS_KEY);
      COMPLETED_CELLS.clear();
      ALL_FEATURES = [];
    }
  }

  function quantize(value) {
    return Math.floor(value / FETCH_GRID_SIZE_DEG);
  }

  function cellId(lonIndex, latIndex) {
    return `${lonIndex}:${latIndex}`;
  }

  function buildCellBounds(lonIndex, latIndex) {
    const west = lonIndex * FETCH_GRID_SIZE_DEG;
    const south = latIndex * FETCH_GRID_SIZE_DEG;
    const east = west + FETCH_GRID_SIZE_DEG;
    const north = south + FETCH_GRID_SIZE_DEG;
    return [
      Math.max(-180, west),
      Math.max(-85, south),
      Math.min(180, east),
      Math.min(85, north)
    ];
  }

  function cellsForBounds(bounds, centerLngLat = null) {
    if (!bounds) return [];
    const sw = bounds.getSouthWest();
    const ne = bounds.getNorthEast();
    const lonStart = quantize(sw.lng);
    const lonEnd = quantize(ne.lng);
    const latStart = quantize(sw.lat);
    const latEnd = quantize(ne.lat);
    const cells = [];
    for (let lonIndex = Math.min(lonStart, lonEnd); lonIndex <= Math.max(lonStart, lonEnd); lonIndex++) {
      for (let latIndex = Math.min(latStart, latEnd); latIndex <= Math.max(latStart, latEnd); latIndex++) {
        const bbox = buildCellBounds(lonIndex, latIndex);
        const midLon = (bbox[0] + bbox[2]) / 2;
        const midLat = (bbox[1] + bbox[3]) / 2;
        const dist = centerLngLat
          ? (midLon - centerLngLat[0]) ** 2 + (midLat - centerLngLat[1]) ** 2
          : 0;
        cells.push({ id: cellId(lonIndex, latIndex), bbox, dist });
      }
    }
    if (centerLngLat) {
      cells.sort((a, b) => a.dist - b.dist);
    }
    return cells.slice(0, MAX_CELLS_PER_BATCH);
  }

  function integrateFeatures(newFeatures, sourceLabel = 'Overpass', sourceCellId = null) {
    if (!Array.isArray(newFeatures) || !newFeatures.length) return 0;
    const tagged = sourceCellId
      ? newFeatures.map((f) => ({
          ...f,
          properties: { ...(f.properties || {}), __cell: sourceCellId }
        }))
      : newFeatures;
    const normalized = ensureClassified(tagged);
    const { merged, added } = mergeDedup(ALL_FEATURES, normalized);
    if (!added) return 0;
    ALL_FEATURES = merged;
    applyFilterToSource(ACTIVE_FILTER);
    saveCache();
    setStatus(`Added ${added} bins (${sourceLabel}).`, { clearAfterMs: 2600 });
    return added;
  }

  function clearPendingNonForcedCells() {
    for (let i = FETCH_QUEUE.length - 1; i >= 0; i--) {
      if (!FETCH_QUEUE[i].force) {
        REQUESTED_CELLS.delete(FETCH_QUEUE[i].id);
        FETCH_QUEUE.splice(i, 1);
      }
    }
  }

  function enqueueCells(cells, { prioritize = false, force = false } = {}) {
    if (!cells.length) return;
    let queued = 0;
    const ordered = prioritize ? [...cells].reverse() : cells;
    ordered.forEach((cell) => {
      if (COMPLETED_CELLS.has(cell.id) || REQUESTED_CELLS.has(cell.id)) return;
      REQUESTED_CELLS.add(cell.id);
      const payload = { id: cell.id, bbox: cell.bbox, force: Boolean(force) };
      if (prioritize) {
        FETCH_QUEUE.unshift(payload);
      } else {
        FETCH_QUEUE.push(payload);
      }
      queued += 1;
    });
    if (queued) processFetchQueue();
  }

  function scheduleBackoffRetry(delayMs) {
    if (backoffRetryTimer) return;
    backoffRetryTimer = setTimeout(() => {
      backoffRetryTimer = null;
      processFetchQueue();
    }, delayMs);
  }

  async function processFetchQueue() {
    if (FETCH_ACTIVE || !FETCH_QUEUE.length) return;

    const now = Date.now();
    if (now < BACKOFF_UNTIL_MS) {
      scheduleBackoffRetry(BACKOFF_UNTIL_MS - now);
      return;
    }

    const cell = FETCH_QUEUE.shift();
    if (!cell) return;

    if (map.getZoom() < MIN_FETCH_ZOOM && !cell.force) {
      REQUESTED_CELLS.delete(cell.id);
      clearPendingNonForcedCells();
      return;
    }

    FETCH_ACTIVE = true;
    setStatus('Loading bins...');
    try {
      const features = await fetchOverpassBBox(cell.bbox);
      CONSECUTIVE_FAILURES = 0;
      BACKOFF_UNTIL_MS = 0;
      const added = integrateFeatures(features, 'Overpass', cell.id);
      COMPLETED_CELLS.set(cell.id, Date.now());
      REQUESTED_CELLS.delete(cell.id);
      if (!added) {
        saveCache();
        setStatus('No new bins found in this area.', { clearAfterMs: 2200 });
      }
      if (LAST_USER_LOCATION && added > 0) {
        const [w, s, e, n] = cell.bbox;
        if (LAST_USER_LOCATION.lng >= w && LAST_USER_LOCATION.lng <= e &&
            LAST_USER_LOCATION.lat >= s && LAST_USER_LOCATION.lat <= n) {
          announceNearestBinIfClose();
        }
      }
    } catch (err) {
      console.warn('Cell fetch failed', err);
      REQUESTED_CELLS.delete(cell.id);
      CONSECUTIVE_FAILURES += 1;
      const retryAfterMs = Number.isFinite(err?.retryAfterMs) ? err.retryAfterMs : 0;
      const computedDelay = Math.min(BACKOFF_MAX_MS, BACKOFF_BASE_MS * (2 ** (CONSECUTIVE_FAILURES - 1)));
      const delayMs = Math.max(computedDelay, retryAfterMs);
      BACKOFF_UNTIL_MS = Date.now() + delayMs;
      const secs = Math.ceil(delayMs / 1000);
      const msg = err?.status === 429
        ? `Overpass rate limit hit. Pausing retries for ${secs}s.`
        : `Overpass fetch failed. Retry available in ${secs}s.`;
      setStatus(msg, { clearAfterMs: Math.min(8000, delayMs + 1000) });
      return;
    } finally {
      FETCH_ACTIVE = false;
    }

    if (FETCH_QUEUE.length) {
      processFetchQueue();
    }
  }

  function queueCellsForBounds(bounds, options = {}) {
    if (!bounds) return;
    const force = Boolean(options.force);
    if (!force && map.getZoom() < MIN_FETCH_ZOOM) {
      clearPendingNonForcedCells();
      if (Date.now() - LAST_ZOOM_HINT_TS > 3000) {
        setStatus(`Zoom in (level ${MIN_FETCH_ZOOM}+) or search a city to load bins.`, { clearAfterMs: 3000 });
        LAST_ZOOM_HINT_TS = Date.now();
      }
      return;
    }
    const center = options.center || (bounds.getCenter ? [bounds.getCenter().lng, bounds.getCenter().lat] : null);
    enqueueCells(cellsForBounds(bounds, center), options);
  }

  function compactBoundsAround([lon, lat], radiusDeg = SEARCH_CELL_RADIUS_DEG) {
    return new maplibregl.LngLatBounds(
      new maplibregl.LngLat(Math.max(-180, lon - radiusDeg), Math.max(-85, lat - radiusDeg)),
      new maplibregl.LngLat(Math.min(180, lon + radiusDeg), Math.min(85, lat + radiusDeg))
    );
  }

  async function fetchOverpassBBox(bbox) {
    if (!Array.isArray(bbox) || bbox.length !== 4 || !bbox.every(Number.isFinite)) {
      throw new Error('Invalid bounding box');
    }
    const [w, s, e, n] = bbox;
    const query = `[out:json][timeout:20];
(
  node["amenity"="waste_basket"](${s},${w},${n},${e});
  node["amenity"="waste_disposal"](${s},${w},${n},${e});
  node["amenity"="recycling"](${s},${w},${n},${e});
  node["amenity"="vending_machine"]["vending"="excrement_bags"](${s},${w},${n},${e});
  node["amenity"="vending_machine"]["vending"="dog_excrement_bags"](${s},${w},${n},${e});
  node["amenity"="vending_machine"]["vending"="dog_waste_bags"](${s},${w},${n},${e});
  node["amenity"="vending_machine"]["vending"="pet_waste_bags"](${s},${w},${n},${e});
  node["amenity"="vending_machine"]["vending"="waste_bags"](${s},${w},${n},${e});
  node["vending"="excrement_bags"](${s},${w},${n},${e});
  node["vending:excrement_bags"="yes"](${s},${w},${n},${e});
);
out body;`;
    const body = new URLSearchParams({ data: query });
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), OVERPASS_TIMEOUT_MS);
    let resp;
    try {
      resp = await fetch(OVERPASS_ENDPOINT, {
        method: 'POST',
        body,
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded;charset=UTF-8',
          Accept: 'application/json'
        },
        mode: 'cors',
        signal: controller.signal
      });
    } finally {
      clearTimeout(timer);
    }
    if (!resp.ok) {
      const err = new Error(`Overpass error ${resp.status}`);
      err.status = resp.status;
      const retryAfter = resp.headers.get('Retry-After');
      if (retryAfter && /^\d+$/.test(retryAfter.trim())) {
        err.retryAfterMs = parseInt(retryAfter.trim(), 10) * 1000;
      }
      throw err;
    }
    const data = await resp.json();
    return (data.elements || [])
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
    setStatus(`Nearest ${meta.label.toLowerCase()}: ${formatDistance(nearest.distanceMeters)} away.`, { clearAfterMs: 4200 });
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

    const popup = new maplibregl.Popup({ closeButton: true, closeOnClick: true });
    map.on('click', 'unclustered-point', (e) => {
      if (!e.features || !e.features.length) return;
      const f = e.features[0];
      const p = f.properties || {};
      const cls = p.__class || 'other';
      const meta = CATEGORY_META[cls] || CATEGORY_META.other;
      const src = p.source || 'Unknown';
      const name = p.name || meta.label || 'Public receptacle';
      const coord = f.geometry.coordinates.slice();
      const [lng, lat] = coord;
      const distText = LAST_USER_LOCATION
        ? `<div class="popup-distance">${escapeHtml(formatDistance(haversineMeters([LAST_USER_LOCATION.lng, LAST_USER_LOCATION.lat], coord)))} away</div>`
        : '';
      const detailItems = buildFeatureDetails(p)
        .map((row) => `<li class="detail-item"><span class="label">${escapeHtml(row.label)}</span><span class="value">${escapeHtml(row.value)}</span></li>`)
        .join('');
      const detailSection = detailItems ? `<ul class="detail-list">${detailItems}</ul>` : '';
      const osmDirUrl = `https://www.openstreetmap.org/directions?to=${encodeURIComponent(`${lat},${lng}`)}`;
      const geoUrl = `geo:${lat},${lng}`;
      const html = `
        <div class="popup">
          <h3>${escapeHtml(name)}</h3>
          <div class="muted">${escapeHtml(meta.label)} &middot; Source: ${escapeHtml(src)}</div>
          ${distText}
          ${detailSection}
          <div class="popup-actions">
            <a href="${escapeHtml(osmDirUrl)}" target="_blank" rel="noopener noreferrer">Directions (OSM)</a>
            <a href="${escapeHtml(geoUrl)}">Open in maps app</a>
          </div>
          <div class="muted"><a href="https://www.openstreetmap.org/fixthemap" target="_blank" rel="noopener noreferrer">Report or edit on OpenStreetMap</a></div>
        </div>`;
      popup.setLngLat(coord).setHTML(html).addTo(map);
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
  }

  function mergeSuggestions(localEntries, remotePlaces) {
    const merged = [...localEntries];
    const seen = new Set(localEntries.map((e) => slugify(e.place.name)));
    for (const place of remotePlaces || []) {
      const key = slugify(place.name);
      if (seen.has(key) && localEntries.length > 0 && place.center) {
        const dup = localEntries.find((e) =>
          haversineMeters(e.place.center, place.center) < 5000
        );
        if (dup) continue;
      }
      seen.add(key);
      merged.push({ place, score: 250, remote: true });
    }
    return merged.slice(0, 7);
  }

  async function geocodePhoton(query) {
    const trimmed = (query || '').trim();
    if (trimmed.length < GEOCODE_MIN_CHARS) return [];

    const center = map.getCenter();
    const useBias = map.getZoom() >= 6 && center;
    const biasKey = useBias ? `${Math.round(center.lat * 2)}:${Math.round(center.lng * 2)}` : 'none';
    const cacheKey = `${trimmed.toLowerCase()}|${biasKey}`;
    if (GEOCODE_CACHE.has(cacheKey)) {
      return GEOCODE_CACHE.get(cacheKey);
    }

    if (GEOCODE_ABORT) {
      try {
        GEOCODE_ABORT.abort();
      } catch {
        // Ignore abort errors.
      }
    }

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
      lang: 'en'
    });
    if (useBias) {
      params.set('lat', center.lat.toFixed(4));
      params.set('lon', center.lng.toFixed(4));
    }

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

    if (!resp.ok) throw new Error(`Geocoder error ${resp.status}`);
    const data = await resp.json();
    const parsed = parsePhotonFeatures(data);

    if (GEOCODE_CACHE.size >= GEOCODE_CACHE_MAX) {
      const oldestKey = GEOCODE_CACHE.keys().next().value;
      GEOCODE_CACHE.delete(oldestKey);
    }
    GEOCODE_CACHE.set(cacheKey, parsed);
    return parsed;
  }

  function updateSuggestions(query) {
    if (suggestionHideTimer) {
      clearTimeout(suggestionHideTimer);
      suggestionHideTimer = null;
    }
    if (geocodeDebounceTimer) {
      clearTimeout(geocodeDebounceTimer);
      geocodeDebounceTimer = null;
    }

    const trimmed = (query || '').trim();
    if (!trimmed) {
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
      if ((SEARCH_INPUT.value || '').trim() !== trimmed) return;
      try {
        const remotePlaces = await geocodePhoton(trimmed);
        if ((SEARCH_INPUT.value || '').trim() !== trimmed) return;
        CURRENT_SUGGESTIONS = mergeSuggestions(localEntries, remotePlaces);
        HIGHLIGHT_INDEX = -1;
        renderSuggestions();
      } catch (err) {
        if (err?.name !== 'AbortError') {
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
    hideSuggestions();
    const duration = prefersReducedMotion() ? 0 : 700;
    const targetMaxZoom = Math.min(16, map.getMaxZoom());

    if (place.bounds) {
      const [[west, south], [east, north]] = place.bounds;
      const spanOk = Math.abs(east - west) <= MAX_GEOCODE_BOUNDS_SPAN_DEG &&
        Math.abs(north - south) <= MAX_GEOCODE_BOUNDS_SPAN_DEG;
      map.fitBounds(place.bounds, { padding: 60, maxZoom: targetMaxZoom, duration });
      const fetchBounds = spanOk
        ? new maplibregl.LngLatBounds(new maplibregl.LngLat(west, south), new maplibregl.LngLat(east, north))
        : compactBoundsAround(place.center);
      queueCellsForBounds(fetchBounds, { prioritize: true, force: true, center: place.center });
    } else {
      const zoomTarget = Math.min(place.zoom ?? 13.2, map.getMaxZoom() - 0.2);
      map.easeTo({ center: place.center, zoom: zoomTarget, duration });
      queueCellsForBounds(compactBoundsAround(place.center), {
        prioritize: true,
        force: true,
        center: place.center
      });
    }

    setStatus(`Showing: ${place.name}`, { clearAfterMs: 2800 });
  }

  function commitSuggestion(index) {
    clearSuggestionTimers();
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

    clearSuggestionTimers();
    hideSuggestions();

    const ranked = rankPlaces(query);
    const bestLocal = ranked.length ? ranked[0] : null;
    if (bestLocal && bestLocal.score >= DIRECT_LOCAL_MATCH_SCORE) {
      flyToPlace(bestLocal.place);
      return;
    }

    setStatus('Searching address...');
    let networkFailed = false;
    try {
      const remotePlaces = await geocodePhoton(query);
      if (remotePlaces.length) {
        flyToPlace(remotePlaces[0]);
        return;
      }
    } catch (err) {
      if (err?.name !== 'AbortError') {
        networkFailed = true;
        console.warn('Geocode lookup failed', err);
      }
    }

    if (bestLocal && bestLocal.score >= FALLBACK_LOCAL_MATCH_SCORE) {
      flyToPlace(bestLocal.place);
      return;
    }

    if (networkFailed) {
      setStatus('Address search is unavailable right now. Try a major city or pan the map.', { clearAfterMs: 4200 });
    } else {
      setStatus('No matching location found. Try a city name or street address.', { clearAfterMs: 3600 });
    }
  }

  async function locateOnce() {
    if (!navigator.geolocation) {
      setStatus('Geolocation is not supported in this browser.', { clearAfterMs: 3200 });
      return;
    }

    try {
      if (navigator.permissions && navigator.permissions.query) {
        const state = await navigator.permissions.query({ name: 'geolocation' });
        if (state.state === 'denied') {
          setStatus('Location permission is blocked. Enable access for this site in your browser settings.', { clearAfterMs: 4500 });
          return;
        }
      }
    } catch (err) {
      console.warn('Permission query failed', err);
    }

    setStatus('Requesting current location...');
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        LAST_USER_LOCATION = { lng: longitude, lat: latitude, accuracy };
        updateUserLocationOverlay(longitude, latitude, accuracy);

        const targetZoom = Math.min(Math.max(map.getZoom(), 15), map.getMaxZoom() - 0.2);
        map.easeTo({
          center: [longitude, latitude],
          zoom: targetZoom,
          duration: prefersReducedMotion() ? 0 : 700
        });
        queueCellsForBounds(compactBoundsAround([longitude, latitude]), {
          prioritize: true,
          force: true,
          center: [longitude, latitude]
        });

        const nearest = findNearestBin([longitude, latitude], ACTIVE_FILTER);
        const accPart = Number.isFinite(accuracy) ? ` (±${Math.round(accuracy)} m)` : '';
        if (nearest && nearest.distanceMeters <= 10000) {
          const meta = CATEGORY_META[nearest.feature.properties?.__class] || CATEGORY_META.other;
          setStatus(`Centered on your location${accPart}. Nearest ${meta.label.toLowerCase()}: ${formatDistance(nearest.distanceMeters)}.`, { clearAfterMs: 4500 });
        } else {
          setStatus(`Centered on your location${accPart}.`, { clearAfterMs: 3200 });
        }
      },
      (err) => {
        console.warn('Geolocation failed', err);
        setStatus(describeGeolocationError(err), { clearAfterMs: 4500 });
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 }
    );
  }

  FILTER_CHIPS.forEach((chip) => {
    chip.addEventListener('click', () => {
      FILTER_CHIPS.forEach((c) => {
        c.classList.remove('active');
        c.setAttribute('aria-pressed', 'false');
      });
      chip.classList.add('active');
      chip.setAttribute('aria-pressed', 'true');
      ACTIVE_FILTER = chip.dataset.filter || 'all';
      const count = applyFilterToSource(ACTIVE_FILTER);
      const meta = CATEGORY_META[ACTIVE_FILTER];
      if (!ALL_FEATURES.length) {
        setStatus(FETCH_ACTIVE ? 'Loading bins...' : 'Zoom in or search a city to load bins.', { clearAfterMs: 2500 });
        return;
      }
      if (ACTIVE_FILTER === 'all') {
        setStatus(`Showing ${count} cached location${count === 1 ? '' : 's'}.`, { clearAfterMs: 2200 });
      } else if (meta) {
        const label = count === 1 ? meta.label.toLowerCase() : (meta.plural || `${meta.label.toLowerCase()}s`);
        setStatus(`Showing ${count} cached ${label}.`, { clearAfterMs: 2200 });
      } else {
        setStatus(`Showing ${count} cached locations.`, { clearAfterMs: 2200 });
      }
    });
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
      hideSuggestions();
    }
  });

  LOCATE_BTN.addEventListener('click', locateOnce);

  map.on('load', () => {
    addSourcesAndLayers();
    restoreCache();
    applyFilterToSource(ACTIVE_FILTER);
    queueCellsForBounds(map.getBounds(), { prioritize: true });
    if (!ALL_FEATURES.length) {
      setStatus(`Zoom in (level ${MIN_FETCH_ZOOM}+) or search a city to load bins.`, { clearAfterMs: 3600 });
    }
    map.on('moveend', () => {
      queueCellsForBounds(map.getBounds(), { prioritize: true });
      processFetchQueue();
    });
  });
}

if (typeof window !== 'undefined' && typeof document !== 'undefined') {
  initApp();
}
