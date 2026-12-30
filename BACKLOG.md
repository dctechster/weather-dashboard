# Weather Dashboard — Backlog

| # | Subject | Priority | Status |
|---|---------|----------|--------|
| 7 | Refactor acDiv._results to a closure variable | Low | Open |

---

## Details

### #7 — Refactor acDiv._results to a closure variable (Low)
`runAutocomplete()` stores geocode results as a property on a DOM element (`acDiv._results`, line 713).
Move results into a module-level variable (e.g. `let acResults = []`) that is set alongside the DOM
update and read in the click handler.
