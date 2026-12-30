# Trash Cans Near Me (Client-only PWA)

Trash Cans Near Me is a free, privacy-preserving **Progressive Web App** that helps residents and visitors locate public waste baskets, recycling containers, waste-disposal bins, and pet bag dispensers.

- **Client-only**: No backend servers, accounts, telemetry, or analytics.
- **Data sources**: OpenStreetMap (via Overpass API) and Photon geocoding.
- **Installable**: Works on phones, tablets, and desktops as a PWA.
- **Accessible**: Keyboard navigation, semantic landmarks, ARIA labeling, and high-contrast clusters.

---

## Local Development

```bash
npm run serve
```

Runs `python3 -m http.server 5173` with no npm dependencies required.

To rebuild static regional snapshots locally (requires outbound access to Overpass mirrors):

```bash
npm run snapshots:build -- --region boston
npm run snapshots:build -- --all
```

---

## Usage

1. Load the site in your browser.
2. Search for a city or address, tap **Current location**, or zoom in (`>= 12`) to load nearby bins. Covered metros load instantly from static snapshots; uncovered areas and snapshot edges fetch live from Overpass.
3. Toggle the category chips (with visible viewport counts) or open **Nearest bins** to jump to the closest matching bins with Google Maps walking directions links.
4. Open **Settings** (gear icon) to switch distance units (`mi / ft` or `km / m`) or clear cached live bin data and search results.

### Keyboard Shortcuts (Desktop)

- `/` or `Ctrl+K` / `Cmd+K`: Focus the search field (and reveal the header overlay in fullscreen).
- `Alt+L`: Center on your current location.
- `Esc`: Close autocomplete, settings, popup, nearest bins drawer, or suggestions.

---

## How It Works

- **Map engine**: MapLibre GL JS (`5.24.1`) rendering OpenStreetMap raster tiles (no API keys required).
- **Static regional snapshots**: Same-origin compact JSON files under `data/snapshots/` (`index.json` + `<slug>.json`), refreshed monthly via `.github/workflows/update-snapshots.yml` (and on-demand via `workflow_dispatch`). Unchanged metro data is not rewritten to avoid timestamp-only diffs, and failed upstream refreshes preserve the previous committed file. Covered metros:
  - Greater Boston (`boston`: Newton, Brookline, Cambridge, Somerville, Boston, Quincy), New York City (`nyc`, including Hoboken/Jersey City), Los Angeles (`los-angeles`), San Francisco Bay core (`san-francisco`), Silicon Valley (`silicon-valley`), Orlando (`orlando`), Chicago (`chicago`), Madison (`madison`), Austin (`austin`), Washington, DC (`washington-dc`), Seattle (`seattle`), Philadelphia (`philadelphia`), Miami (`miami`), San Diego (`san-diego`), Denver (`denver`), Atlanta (`atlanta`), Portland (`portland`), Las Vegas (`las-vegas`), New Orleans (`new-orleans`), and Honolulu (`honolulu`).
- **Hybrid live Overpass fetch**: Snapshot features load lazily when intersecting the viewport or a searched place and are kept out of `localStorage` so cached storage stays small. Grid cells (`0.04°`) strictly contained inside loaded or loading snapshot regions skip Overpass; areas outside snapshots, cells straddling snapshot boundaries, or failed snapshot fetches automatically fall back to public Overpass API mirrors (`overpass-api.de`, `overpass.private.coffee`) at zoom `>= 12` (max 4 cells per batch, viewport center first, paced follow-up batches up to 6 per stationary view, `[timeout:12]`, adaptive `0.02°` sub-box fallback on timeout/504, per-mirror cooldowns capped at `30s`–`60s`, sticky last-healthy mirror per tab, and a persistent Retry action when 0 bins are visible).
- **Categories**: Waste baskets, recycling containers, waste-disposal bins, and pet bag dispensers. Legend colors match map markers, and filter chips display counts for the current viewport.
- **Nearest bins**: Collapsible drawer sorted by distance from your location (when nearby) or the map center, synced with the active category filter and distance unit, with Google Maps walking directions links (`https://www.google.com/maps/dir/?api=1&destination=<lat>,<lon>&travelmode=walking`).
- **Search**: Instant local presets (with aliases and Damerau-Levenshtein typo tolerance) plus debounced keyless address geocoding via Photon (`photon.komoot.io`) biased toward the map view or U.S. centroid when zoomed out. Relevant close or ambiguous matches show clickable **Did you mean** suggestions; unrelated queries never jump to arbitrary cities.
- **Sample municipal file**: `data/boston_bigbelly.sample.geojson` remains in the repo as an un-loaded format example and is not fetched by default.
- **Offline support**: The service worker caches only the static app shell (`tcnm-shell-v8`: network-first for app code/markup, cache-first for icons and pinned MapLibre assets) and displays an offline banner when disconnected. Same-origin `data/snapshots/*` requests pass through network-first without being written to the shell cache. OpenStreetMap tiles, Photon geocoding, and Overpass API requests bypass the service worker completely so the browser manages HTTP caching, connection pooling, and aborts natively.

---

## Configuration (`main.js` & `scripts/snapshot-regions.mjs`)

- `SNAPSHOT_REGIONS`: Regional snapshot slugs, display names, and `[west, south, east, north]` bounding boxes.
- `FETCH_GRID_SIZE_DEG`: Overpass query grid size (default `0.04°`).
- `MIN_FETCH_ZOOM`: Minimum zoom required for automatic Overpass viewport fetches (default `12`).
- `LOCAL_PLACES`: Autocomplete presets (city name, tokens, coordinates, zoom).
- `CATEGORY_META`: Marker colors and labels (mirrored in `styles.css`).
- `CACHE_MAX_AGE_MS`: Per-cell `localStorage` cache lifetime (default 7 days).
- `LS_PREFS_KEY`: Saved unit preference (`imperial` or `metric`).

---

## Privacy & Security

- Geolocation runs only when the user clicks **Current location** (or presses `Alt+L`).
- Centering the map via search or geolocation requests map tiles from OpenStreetMap, same-origin snapshots when covered, and live bin data from Overpass for uncovered areas.
- Address searches sent after typing (`>= 3` characters) or submitting go directly to Photon (`photon.komoot.io`).
- Live-fetched bin data and preferences live in `localStorage` (snapshot bins are excluded from `localStorage`), and the static app shell lives in Cache Storage. Use **Settings → Clear cached data** to remove saved live bins and cached search results, or clear browser site data to also remove HTTP-cached map tiles and snapshots.
- A Content Security Policy meta tag restricts external script, style, image, font, and connection origins while keeping standard `Referrer-Policy: strict-origin-when-cross-origin` for OpenStreetMap tile compliance.

---

## Data Attribution & Licenses

- Data & basemap: [OpenStreetMap contributors](https://www.openstreetmap.org/copyright) (ODbL).
- Geocoding: [Photon](https://photon.komoot.io/).
- Map rendering: MapLibre GL JS.

---

## Credits

- Maintained by hwei6
- MapLibre GL JS
- OpenStreetMap & contributors
- Photon geocoding
