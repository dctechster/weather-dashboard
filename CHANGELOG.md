# Weather Dashboard — Changelog

## 2026-12-29 (3)

### Added

#### Installable on phones
The dashboard can be added to the home screen on iPhone and Android. It gets its own icon,
opens full screen, and opens without a connection. Weather still needs a connection; if it
can't be reached, the page says so and retries by itself.

Implementation notes:
- Added `manifest.webmanifest`, PNG icons in `icons/`, and `index.html` for the short address.
- `service-worker.js` caches the app's own files only and tries the network first, so
  updates arrive the next time the app is opened. Weather data is never stored.
- The service worker is skipped when the page is opened as a local file.

### Fixed

#### Chart labels unreadable on phones
The chart was drawn 1000 units wide and shrunk to fit, which made its labels tiny. It is now
drawn at the screen's width, with fewer labels on narrow screens.

#### Small touch targets
City remove buttons are larger on touch screens, and iPhones no longer zoom in when the
search box is tapped.

## 2026-12-29 (2)

### Added

#### Automatic refresh
The active city now refreshes once its data is 10 minutes old, as the footer already
promised. It only refreshes while the tab is visible, and catches up when you return to it.
If a refresh fails, the last good data stays on screen and it retries after about 5 minutes.

Implementation notes:
- Added `refreshIfStale()`, run every minute and on `visibilitychange`.
- `render()` keeps the hourly strip's scroll position.

#### #6 — Search feedback
The search button shows ⏳ while a search is running. A message now appears when no city is
found or the request fails, where previously nothing happened.

Implementation notes:
- Added `showSearchMessage(text)`, shown in the autocomplete dropdown.
- `geocode()` now throws on HTTP errors.
- `searchSeq` discards results for text that has since been edited.

#### Keyboard access
City pills and their remove buttons can be reached and used by keyboard. Expanding a day or
changing a setting no longer loses keyboard focus.

Implementation notes:
- Pill names and remove controls are now `<button>` elements.
- Added `setHtmlKeepFocus(el, html)`, used by `render()`, `renderConfigPanel()` and
  `renderSavedPills()`.
- Added labels for screen readers to the search box, search button and remove buttons.

### Fixed

#### Hourly "Now" showed the next hour
At 12:20 the first item was the 1 PM forecast. It is now the 12 PM forecast.

#### Removing the last city
The removed city's weather stayed on screen, and the default cities came back on reload.
An empty state is now shown and kept, through `showNoCities()`.

#### Corrupted saved settings stopped the app loading
Unreadable `localStorage` values are now ignored, through `readStored(key)`.

#### My Location could save the wrong timezone
If the weather lookup failed, the city was saved as UTC. It now falls back to the browser's
timezone. Cities already saved with the wrong timezone must be removed and added again.

## 2026-12-29 (1)

### Fixed

#### Wrong times for cities in other timezones
API times are already city-local but were converted a second time. This gave wrong clocks,
sunrise/sunset times, hourly labels and "Today" for any city outside the browser's timezone.

Implementation notes:
- City times are held as wall-clock values in a Date's UTC fields and formatted with
  `timeZone: 'UTC'`, so the browser's timezone has no effect.
- Added `parseCityTime(isoStr)` and `formatTime(isoStr)`; rewrote `nowInTz(tz)`.

#### Night background on clear days
The request includes `past_days=1`, so index 0 of the daily data is yesterday. The background
and the main card's sunrise/sunset used it; they now use today's index.

#### Failed weather requests were cached
An error response was cached for 10 minutes as if it were weather, so retrying did nothing.
`fetchWeather()` now throws before caching, and the page shows the API's reason.

#### Wrong city shown after switching quickly
A slow response could overwrite a newer selection. `loadSeq` now identifies the latest
`loadCity()` call, and older responses are ignored.

#### XSS: unescaped text in autocomplete and error messages
Applied `esc()` to the city, region and country names in search suggestions, and to the
error text in `loadCity()`. These were missed by #1.

#### Unreadable search suggestions in the snow theme
The dropdown is always dark, but inherited the snow theme's dark text. It now always uses
light text.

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

## 2026-04-01

### Fixed

#### Daily forecast started on yesterday
The request includes `past_days=1`, so the first daily entry is yesterday, but the forecast
labelled it "Today". Every row was therefore one day behind. The list now starts at today's
date.

Implementation notes:
- `render()` finds today's date in `daily.time` and offsets all daily values by its index
  (`dStart`).
- The number of days shown is capped at the days available from today onward.

#### Wrong weekday names in the daily forecast
Weekday names were converted between the browser's and the city's timezones, which could
shift them by a day when the two were far apart. `formatDay()` now reads the weekday
directly from the date in the API response, with no timezone conversion.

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
