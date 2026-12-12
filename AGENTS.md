# AGENTS.md — Agent Onboarding Guide

For any AI agent or automated tooling working in this repository. Designed so a new agent can be productive in under a minute — no exploration needed.

## 60-second quick start

```sh
npm ci            # 1. install (Node >= 22)
npm run check     # 2. full gate: types, tests, registry sync, build, release bundle, API-surface sync
```

If `npm run check` is green, the repository is healthy and you can start working immediately. There is no other setup: no external services, no API keys, no docker, no database. Use `npm run check:quick` (types + tests, ~15 s) while iterating; run the full `npm run check` before you finish.

**Definition of done for any change: `npm run check` is green.**

## What this project is

**geofs-efi (GeoFS Experimental Flight Interface)** — a Tampermonkey userscript extending the GeoFS flight simulator (geo-fs.com, v3.9 + beta v4) with fuel, radar, career, markers, aircraft configuration, and developer tooling. Stack: TypeScript (strict), SolidJS, Vite, `userscript-builder`, Tailwind, vitest.

## Task playbooks — "I want to…"

| Task | Do this |
| --- | --- |
| Fix or extend the extension | Edit `src/`, run `npm run check:quick`, then `npm run check`, commit, open PR to `dev` |
| Add or fix a test | Add/extend `src/test/*.test.ts`, run `npm run test:ci`. Standalone `scripts/*.js` are loaded in tests via `new Function("module","exports", src + "\nreturn module.exports;")` |
| Add a module | Create `src/modules/<name>/` implementing `IModule` (`id`, `name`, `version`, `init/enable/disable`), register it in `src/modules/index.ts`, add its id to `EXPECTED_MODULE_IDS` in `scripts/geofs-module-tests.js`, add a unit test |
| Update GeoFS API declarations | Edit `src/types/geofs.d.ts`, then **always** `npm run live:surface` (re-embeds the surface into the harness) and `npm run live:check`. Read the pitfalls below first — the parser is easy to break |
| Verify against the real simulator | You cannot reach geo-fs.com from the build sandbox. Give the user: `npm run live:dummy -- --launch auto --with-pilot` (finds Brave/Chrome/Edge, runs headless — no window, no manual path), or attach mode (`--remote-debugging-port=9222`), or paste `scripts/geofs-live-check.js` in the browser console. The dummy tests the already-installed extension when present and only injects `dist/index.user.js` when missing/outdated |
| Smoke-test the live tooling offline | `node scripts/geofs-live-dummy.mjs --mock --launch <chromium> --with-pilot` (uses `scripts/mock/mock-geofs.html`) |
| Release | `npm run release:patch\|minor\|major` (bumps version, builds, verifies bundle) |

## Architecture map

- `src/App.tsx` — bootstrap; exposes `unsafeWindow.flightAssistant` (`version`, `core`, `refs`, `instance`, `status`, `Storage`, `frameCapture`, `captureTestFrame`). Waits for GeoFS readiness and mount points `.geofs-ui-left` / `.geofs-ui-bottom`.
- `src/core/` — `CoreEngine` (singleton + `start()`), `ModuleRunner` (register/enable/disable/toggle, persisted state), `EventBus` (`geofs:ready`, `aircraft:changed`, `flight:tick`, `flight:frame`, `module:*`, `ui:reload`), `GeoFSAdapter` (hooks `flight.tick`; tick payload `{deltaTime, kias, altitudeFt, verticalSpeedFpm, gForce, groundContact, lla}`), `UIRegistry` (tabs).
- `src/modules/` — <!-- efisync:modules -->
11 built-in modules: `aircraft-config`, `definitions`, `engines`, `fuel`, `markers`, `radar`, `career`, `transport`, `market`, `developer`, `settings`
<!-- efisync:end -->. Every module exposes `getState()` (plus narrow test delegates such as `markers.getMarker/getGroup`, `career.launchScenario/getSavedScenarios`, `aircraft-config.restoreDefaults/saveSetup`) — this is the live-test surface used by the feature scenarios.
- `src/shared/` — `Logger`, `Storage` (GM-backed, prefixed, cached), `Notify`, `FrameCapture`.
- `src/types/geofs.d.ts` — complete GeoFS v4 beta declarations (~1770 names). `src/types/index.d.ts` — extension types.
- `scripts/` — standalone browser-loadable test kits (UMD, unit-tested) and Node tooling:
  - `geofs-live-check.js` — live verification harness (datasets, aircraft classification, smoke tests, two-way API audit, deployment checks, frame capture) → `window.__GEOFS_LIVE_REPORT__`
  - `geofs-test-pilot.js` — live feature scenarios for the extension itself, module by module → `window.__GEOFS_TEST_PILOT_REPORT__`. <!-- efisync:feature-ids -->
13 live feature tests: `ui-shell`, `fuel-live`, `settings-definitions`, `markers-icons`, `radar-instrument`, `config-tabs`, `career-flight-state`, `scenario-launch`, `transport-ops`, `developer-diagnostics`, `session-watchdog`, `persistence-keys`, `improvements`
<!-- efisync:end -->
  - `geofs-module-tests.js` — dynamic tests of the extension's own modules against a live session → `window.__GEOFS_MODULE_TEST_REPORT__`
  - `geofs-live-dummy.mjs` — zero-dep CDP dummy client that really connects to GeoFS (attach / launch / `--mock`); saves gitignored `artifacts/live-dummy/<ts>/`
  - `gen-api-surface.mjs` — API surface generator (`live:surface` / `live:check`)

## Pitfalls that cost hours if missed

- **`splashTimeout`** is already declared in `geofs.d.ts` — never re-add it (TS2451 duplicate).
- **Surface parser** (`gen-api-surface.mjs`) relies on a hidden-scope stack + per-line `netBraces` to survive multi-line type literals — preserve this design. The name regex has ONE capture group for `"quoted"|plain`: use `m[2] || m[1]` (using `m[3]` silently drops every name).
- **Data row shapes** (live validators depend on them): runway rows `[name, heading, lat, lon, major, freq, ident, slope]` with `name.split("|")` → icao/ident; navaid rows `[icao, ident, name, type, lat, lon, freq, magDec, DMEfreq]`; COM frequencies are MHz floats 108–137.
- **`preserveDrawingBuffer: false`** in GeoFS: capture frames by calling `viewer.render()` + `canvas.toDataURL()` in the SAME synchronous block; `geofs.api.takeCanvasScreenShot` (intercepted anchor stub) is the taint fallback.
- **Userscript globals**: the extension depends on `unsafeWindow` and `GM.getValue/setValue` (Tampermonkey provides them). Guard optional globals with `typeof X !== "undefined"` — vitest has only `window` and jsdom's `canvas.getContext` returns null, so all capture/graphics code must degrade gracefully (that path is unit-tested).
- **Namespace attachment** differs across GeoFS versions (`geofs.radio.x` vs top-level `radio.x`) — resolve tolerantly (see `resolvePath` in `geofs-test-pilot.js`).

## Rules

- **English only** in the repository: code, comments, UI strings, tests, docs, commits, PR bodies. (Speak to the user in their language.)
- **Never claim live compatibility without in-browser verification** — the sandbox cannot reach geo-fs.com (only `github.com`, `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org` are reachable). Real-simulator runs happen on the user's machine; provide the tooling and ask for the report.
- **Test kits must never crash the host page**: wrap every live-API call (`ctx.call(path, fn)` pattern) and record it as `ok` / `throw` / `missing` in coverage.
- **Dependency-injected executors**: keep unit-testable logic pure; isolate DOM/global access in thin browser runtimes.
- **Commits**: `feat:` / `tools:` / `docs:` / `chore:` prefixes + English body; one coherent change per commit. PRs target `dev`.
- **Never commit** generated artifacts: `artifacts/`, `dist/`, `release/`, `scripts/geofs-api-surface.json` are ignored. Never rename/delete the repository root or `.git`.
- Keep strict `npx tsc --noEmit --skipLibCheck false` at 0 errors (`noUnusedLocals`/`noUnusedParameters` are on) — `npm run check` enforces this.

## Quick reference: npm scripts

### Writing a live feature test

One small `feature({...})` block in the catalog of `scripts/geofs-test-pilot.js` — the engine, reporting and screenshots need no changes. This is the whole test for a module feature:

```js
feature({
  id: "my-module",
  title: "My module works on the live sim",
  group: "my-module",
  steps: {
    "does its job": async (t) => {
      await t.ensureEnabled("my-module");
      t.expect(t.state("my-module").ready, "my module is not ready");
      t.note("my module is healthy");
    },
  },
});
```

The toolbox `t` covers the common needs: `t.module(id)` / `t.state(id)` / `t.ensureEnabled(id)` (modules), `t.$(sel)` / `t.dom` (DOM), `t.emit(event, payload)` / `t.tick()` (event bus), `t.expect` / `t.equal` (assertions), `t.note` / `t.warn` / `t.skip` (reporting), `t.wait(ms)` (pacing). Offline, exercise new blocks against the stub extension in `src/test/TestPilot.test.ts` (`pilot.feature({...})` + `runScenarios`).

```sh
npm run check          # full gate (use before finishing anything)
npm run check:quick    # types + tests while iterating
npm run registries:sync  # auto-update module/feature registries + docs (run after adding a module or feature test)
npm run registries:check # registry drift gate (part of check)
npm run test:ci        # unit tests only
npm run typecheck      # tsc only
npm run build          # build dist/index.user.js userscript bundle
npm run live:surface   # after editing src/types/geofs.d.ts
npm run live:check     # surface-embed staleness guard (part of check)
npm run live:dummy     # real GeoFS-connected dummy client (see --help flags in file header)
npm run live:dummy:check   # validate the dummy injection plan
npm run mock:serve     # serve the offline mock GeoFS page
```
