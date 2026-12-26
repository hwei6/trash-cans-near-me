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

---

## Usage

1. Load the site in your browser.
2. Search for a city or address, tap **Current location**, or zoom in (`>= 11`) to trigger live bin fetching.
3. Toggle the category buttons to filter waste baskets, recycling containers, waste disposal bins, or bag dispensers.

---

## How It Works

- **Map engine**: MapLibre GL JS (`5.24.1`) rendering OpenStreetMap raster tiles (no API keys required).
- **Dynamic data fetch**: At zoom level `>= 11`, the app queries the Overpass API for visible `0.2°` grid cells (max 9 cells per batch, serialized one at a time with client-side timeouts and exponential backoff on rate limits or server errors).
- **Categories**: Waste baskets, recycling containers, waste-disposal bins, and pet bag dispensers. Legend colors match map markers.
- **Search**: Instant local presets for major U.S. cities plus debounced keyless address geocoding via Photon (`photon.komoot.io`). Unrelated queries never fall back to arbitrary cities.
- **Sample municipal file**: `data/boston_bigbelly.sample.geojson` remains in the repo as an un-loaded format example and is not fetched by default.
- **Offline support**: The service worker uses network-first caching for app code/markup, cache-first for icons, respects HTTP cache headers for tiles (capped runtime cache), and displays an offline banner when disconnected. Geocoder searches are never cached in Cache Storage.

---

## Configuration (`main.js`)

- `FETCH_GRID_SIZE_DEG`: Overpass query grid size (default `0.2°`).
- `MIN_FETCH_ZOOM`: Minimum zoom required for automatic Overpass viewport fetches (default `11`).
- `LOCAL_PLACES`: Autocomplete presets (city name, tokens, coordinates, zoom).
- `CATEGORY_META`: Marker colors and labels (mirrored in `styles.css`).
- `CACHE_MAX_AGE_MS`: Per-cell `localStorage` cache lifetime (default 7 days).

---

## Privacy & Security

- Geolocation runs only when the user clicks **Current location**.
- Centering the map via search or geolocation requests map tiles from OpenStreetMap and bin data from Overpass for the visible region.
- Address searches sent after typing (`>= 3` characters) or submitting go directly to Photon (`photon.komoot.io`).
- Cached bin data lives in `localStorage` (with per-cell expiration) and app/tile caches live in the browser's Cache Storage. Clear browser site data to remove both.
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
