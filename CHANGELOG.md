# Weather Dashboard — Changelog

## 2026-12-30 (2)

### Added

- **Auto-refresh:** the active city refreshes once its data is 10 minutes old, while the tab
  is visible. If a refresh fails, the last good data stays on screen.
- **Search feedback (#6):** the search button shows progress, and a message appears when
  nothing is found or the request fails.
- **Keyboard access:** city pills and their remove buttons can be reached by keyboard, and
  focus is kept when the page re-renders.

### Fixed

- **Hourly "Now":** shows the current hour instead of the next one.
- **Removing the last city:** shows an empty state, and the defaults no longer return on reload.
- **Corrupted saved settings:** unreadable values are ignored instead of stopping the app.
- **My Location timezone:** falls back to the browser's timezone, not UTC, if the lookup fails.

## 2026-12-30

### Fixed

- **City times:** API times are already city-local but were converted again, giving wrong
  clocks, sunrise/sunset, hourly labels and "Today" outside the browser's timezone.
- **Night background on clear days:** the background and main card used yesterday's
  sunrise/sunset; they now use today's.
- **Failed requests cached:** error responses are no longer cached for 10 minutes, and the
  API's reason is shown.
- **City switching race:** a slow response can no longer overwrite a newer selection.
- **Autocomplete escaping:** city names from the geocoding API are now HTML-escaped.
- **Autocomplete in snow theme:** suggestions are readable again.

## 2026-04-10 (4)

### Fixed

#### #4 — Debounced chart rerender on window resize
Added a window `resize` listener that debounces rerenders (`180ms`) and redraws
from in-memory cache for the active city. This keeps chart layout aligned when
the viewport changes size without making additional network requests.

Implementation notes:
- Added `resizeTimer` state and `rerenderActiveFromCache()` helper.
- Registered `window.addEventListener('resize', ...)` during init.
- Removed the stale comment that implied resize rerendering existed.

#### #5 — Coordinate-tolerant city deduplication
Updated saved-city deduplication to compare coordinates with a tolerance of
`0.01` degrees instead of exact float equality, preventing near-duplicate city
entries returned by geocoding.

Implementation notes:
- Added `CITY_COORD_TOLERANCE` and `sameCoords(...)`.
- Updated `saveCity(...)` to return the canonical existing/new city record.
- Updated search and geolocation flows to load the canonical city object.
- Updated remove/active-pill matching to use tolerance-based comparisons.

## 2026-04-10 (3)

### Added

#### Expandable daily forecast rows
The Daily Forecast section now supports tap/click expansion for each day row.
Selecting a row reveals an inline detail panel with:
- Condition
- Feels-like max temperature
- Total precipitation
- Max wind
- Max UV
- Sunrise and sunset times

Implementation notes:
- Added `expandedDailyIdx` state and `toggleDayDetails(i)` handler.
- Added keyboard accessibility on day rows (`Enter`/`Space` toggles).
- Added animated expand/collapse styling for better mobile interaction.
- Expanded state resets when switching cities and auto-collapses if the
  visible forecast-day count becomes smaller than the expanded index.

## 2026-03-21 (2)

### Added

#### Configuration mode
A "Configure" button in the header opens a panel where every detail card and major
section can be individually toggled on or off. Preferences are persisted to
`localStorage` under the key `wdConfig` and applied on every render.

Toggleable items:
- **Detail Cards**: Humidity, Wind, Pressure, Visibility, UV Index, Precipitation,
  Air Quality
- **Sections**: Hourly Forecast, 7-Day Forecast, Temperature Chart

Implementation notes:
- `CONFIG_DEFAULTS` defines the default on/off state for all 10 keys.
- `config` is merged from defaults + stored JSON on startup so new keys pick up
  their defaults even for returning users.
- `renderConfigPanel()` rebuilds toggle buttons from the current config state;
  `setConfig(key)` flips one key, persists, re-renders the panel, then re-renders
  the weather content from cache (no network call).
- `toggleConfig()` shows/hides the panel and marks the button active.

#### Past weather chart
The temperature chart now has a "Next 24h / Past 24h" toggle rendered directly
in the chart section header. The `chartMode` state variable (`'forecast'` or
`'past'`) is passed into `buildChart()`, which slices the hourly array accordingly:
- **Forecast**: 24 hours starting from the current hour (existing behaviour)
- **Past**: 24 hours ending at the current hour

The weather API request now includes `past_days=1` so past hourly data is always
available. The in-memory cache key is unchanged (`lat,lon`) so unit switches and
config changes still serve from cache. `setChartMode(mode)` re-renders from cache
with no network call.

## 2026-03-21 (1)

### Fixed

#### #1 — XSS: sanitize city name/country in innerHTML
Added `esc()` helper that escapes `&`, `<`, `>`, `"`, and `'` to their HTML entity equivalents.
Applied to all places where city name or country code from the geocoding API are interpolated
into `innerHTML`:
- `render()` — hero location heading
- `loadCity()` — loading state message

#### #2 — Attribute injection in renderSavedPills onclick handler
Replaced the inline `onclick` attributes that embedded `JSON.stringify(city)` directly into
HTML attribute values with `data-idx` / `data-del-idx` integer attributes and proper
`addEventListener` calls added after the `innerHTML` assignment. City objects are now
resolved from the `savedCities` array by index at event time, eliminating the injection
surface entirely. `esc()` is also applied to city name/country in the pill text.

#### #3 — Metric units for wind speed, visibility, and precipitation
All three values are fetched in imperial units (the API call is unchanged, keeping the
in-memory cache valid across unit switches) and converted client-side when `unit === 'C'`:

| Field | Imperial | Metric | Conversion |
|-------|----------|--------|------------|
| Wind speed (detail card) | mph | km/h | × 1.60934 |
| Wind gusts (hero extras) | mph | km/h | × 1.60934 |
| Visibility | mi | km | meters ÷ 1000 |
| Precipitation | in | mm | × 25.4 |

A `visDisplay` variable is computed alongside the existing `visMi` (retained for the
Clear / Moderate / Poor threshold comparison which remains in miles regardless of unit).
