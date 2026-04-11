# Weather Dashboard — Backlog

| # | Subject | Priority | Status |
|---|---------|----------|--------|
| 6 | Add loading feedback to doSearch() | Low | Open |
| 7 | Refactor acDiv._results to a closure variable | Low | Open |

---

## Details

### #6 — Add loading feedback to doSearch() (Low)
`doSearch()` (line 738) awaits `geocode()` silently with no UI feedback. On slow networks the search
button appears unresponsive. Disable the button or show a spinner on the input while the geocode
request is in flight, then restore it on completion or error.

### #7 — Refactor acDiv._results to a closure variable (Low)
`runAutocomplete()` stores geocode results as a property on a DOM element (`acDiv._results`, line 713).
Move results into a module-level variable (e.g. `let acResults = []`) that is set alongside the DOM
update and read in the click handler.
