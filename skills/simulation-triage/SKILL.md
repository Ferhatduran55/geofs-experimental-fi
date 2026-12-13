---
name: simulation-triage
description: Triage a simulation report (report.json) from the live-dummy harness, map failures to their root-cause classes, and apply the known hardening rules. Use when a simulation or CI run is red or partially green.
---

# Simulation triage

## Read the report first

`report.json` fields: `when`, `interrupted`, `pageUnresponsive`, `error`,
`moduleTests.results[]`, `pilot.results[]`, `aircraftMatrix` — each result has
`id`, `title`, `status` (pass/warn/fail/skip), `durationMs`, `notes[]`, `steps`.
The `notes` of `mission-transport-e2e` document the full mission lifecycle
(accept → spawn → rework → track → deliver → payout); check them before assuming
where a failure occurred.

## Root-cause classes (from real incidents)

1. **Wedge / CDP timeout** (`pageUnresponsive: true`, `CDP timeout: Runtime.evaluate`):
   the host page's main thread is stuck. Node-side budgets + liveness probe +
   skip-ahead guarantee the run still completes and leaves artifacts. Fix the
   product path that wedges the page (e.g. a native GeoFS call that blocks);
   never rely on page-side setTimeout to save a wedged page.
2. **Contract failures** (assertion text in `notes`): "did not rebind on switch",
   "fuel not at mission load", "payout not credited", "ticks handled 0 → 3",
   "not mounted", "registered but detached from the cockpit DOM". These strings
   are stable; grep `scripts/` for them to find the asserting test.
3. **State-lifetime bugs**: persistence must use `Number.isFinite` restores
   (`typeof NaN === "number"` leaks); module caches shared across tests must be
   cleared between stub swaps (see `clearRunwayCache()`); empty lookups must not
   be cached.
4. **Live-only behavior**: GeoFS beta throws its own page exceptions (ignore
   unless correlated); namespace shapes differ across GeoFS versions (resolve
   tolerantly); live F-16 id is `7` with a leading space in the name — prefer
   id-based lookup over name matching.
5. **Harness environment**: `--mock` overrides `--url`; the mock emits ambient
   ~1 Hz `flight:tick`s (destination-arrival asserts need ONE large-deltaTime
   tick); boot probe seeing `fa:"undefined"` for ~15 s is EXPECTED; each run
   rebuilds from `npm ci` + `npm run build` in fresh sandboxes.

## Hard rules while fixing

- Runs must ALWAYS complete and leave artifacts (failures and interruptions too).
- Never call GeoFS-native helpers that can block (e.g. `getNearestRunway`) from
  synchronous extension paths — bounded scans + caches instead.
- Test kits must never crash the host page: wrap live API calls and record
  `ok` / `throw` / `missing`.
- Re-run the live suite via CI after any fix (`skills/simulation-run`), then
  `npm run check`. The mock suite is only a fast offline smoke — never the gate.
