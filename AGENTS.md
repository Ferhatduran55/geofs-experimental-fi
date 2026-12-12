# AGENTS.md — Guide for AI Agents

Instructions for any AI agent or automated tooling working in this repository. Follow them exactly.

## Project

**GeoFS Experimental Flight Interface (geofs-efi)** — a Tampermonkey userscript that extends the GeoFS flight simulator (geo-fs.com, v3.9 and beta v4) with fuel, radar, career, markers, aircraft configuration, and developer tooling.

Stack: TypeScript (strict), SolidJS, Vite, `userscript-builder`, Tailwind CSS, vitest. Node >= 22.

## Language policy

**Everything in the repository is English**: code, comments, identifiers, UI strings, test names, reports, documentation, commit messages, PR titles/bodies. Talk to the user in their language, but never commit non-English text.

## Commands

```sh
npm ci                      # install (lockfile respected)
npm run typecheck           # tsc --noEmit (project config)
npx tsc --noEmit --skipLibCheck false   # strictest gate — also type-checks the declaration files
npm run test:ci             # vitest run (all unit tests)
npm run build               # typecheck + vite build + userscript-builder -> dist/index.user.js
npm run verify:release      # validate dist/index.user.js userscript bundle
npm run live:surface        # regenerate API surface from src/types/geofs.d.ts + re-embed in harness
npm run live:check          # CI guard: fails if the harness surface embed is stale
npm run live:dummy:check    # validate the live dummy injection plan (no browser needed)
```

**Definition of done for any change**: strict `tsc` at 0 errors, `npm run typecheck`, `npm run test:ci`, `npm run build`, `npm run verify:release`, `npm run live:check`, `git diff --check` — all green before committing.

## Architecture map

- `src/App.tsx` — bootstrap; exposes the runtime namespace `unsafeWindow.flightAssistant` (`version`, `core`, `refs`, `instance`, `status`, `Storage`, `frameCapture`, `captureTestFrame`). Waits for GeoFS readiness (`geofs.isReady` / `aircraft.instance` / `executeOnEventDone("geofsStarted")`) and for mount points `.geofs-ui-left` / `.geofs-ui-bottom`.
- `src/core/` — `CoreEngine` (singleton, `start()`), `ModuleRunner` (register/enable/disable/toggle + persisted enabled state), `EventBus` (`on/off/once/emit`, events: `geofs:ready`, `aircraft:changed`, `flight:tick`, `flight:frame`, `module:registered`, `module:error`, `ui:reload`), `GeoFSAdapter` (hooks `flight.tick`, registers `geofs.api.addFrameCallback`, emits tick telemetry `{deltaTime, kias, altitudeFt, verticalSpeedFpm, gForce, groundContact, lla}`), `UIRegistry` (tabs).
- `src/modules/` — 11 built-in modules: `aircraft-config`, `definitions`, `engines`, `fuel`, `markers`, `radar`, `career`, `transport`, `market`, `developer`, `settings` (registered in `src/modules/index.ts`). Each module: `id`, `name`, `version`, `init/enable/disable`, optional `isActive`, `requires`, `defaultEnabled`.
- `src/shared/` — `Logger`, `Storage` (GM.getValue/setValue-backed, prefixed keys, caching), `Notify`, `FrameCapture` (test-frame compositor).
- `src/types/geofs.d.ts` — complete GeoFS v4 beta API declarations (~1770 names). `src/types/index.d.ts` — extension types + `ExperimentalFlightInterface.APP`.
- `scripts/` — standalone, browser/console-loadable test kits and Node tooling (UMD pattern with `module.exports` for unit testing).

## GeoFS API declaration workflow

1. Declarations are extracted from the beta `geofs.js` bundle. `npm run fetch:geofs` automates fetching but needs network access to `beta.geo-fs.com` (unavailable in the build sandbox — the only tool that can reach it is the page-fetch tool; read chunks and edit `geofs.d.ts` manually).
2. After ANY edit to `src/types/geofs.d.ts`, run `npm run live:surface` (regenerates `scripts/geofs-api-surface.json` — gitignored — and re-embeds the surface in `scripts/geofs-live-check.js` between the `API_SURFACE_JSON_START/END` markers), then `npm run live:check`.
3. Pitfalls (do not regress):
   - The surface parser in `scripts/gen-api-surface.mjs` uses a hidden-scope stack plus per-line `netBraces` to survive multi-line type literals — preserve this design.
   - The name regex has ONE capture group for `"quoted"|plain` names: use `m[2] || m[1]` (using `m[3]` silently drops all names).
   - `splashTimeout` is already declared near the top of `geofs.d.ts` — never re-add it (TS2451 duplicate).
   - Runway rows are `[name, heading, lat, lon, major, freq, ident, slope]` (`name.split("|")` → icao/ident); navaid rows `[icao, ident, name, type, lat, lon, freq, magDec, DMEfreq]`; COM frequencies are MHz floats 108–137.

## Testing strategy (layered)

1. **Unit tests** — `src/test/*.test.ts` (vitest, no config file; jsdom environment is active and `document` works, but `canvas.getContext` returns null — all capture/graphics code must degrade gracefully and that path is tested). Standalone scripts under `scripts/` are loaded in tests via `new Function("module","exports", src + "\nreturn module.exports;")` against a `module` shim; set `window.__GEOFS_*_NO_AUTORUN__ = true` before loading to prevent autorun side effects.
2. **Live verification harness** — `scripts/geofs-live-check.js`: paste into the browser console on a real GeoFS page (auto-runs on `geo-fs.com` hosts). Real dataset validation, dummy/weak/broken aircraft classification, ~18 smoke tests, two-way API surface audit, deployment checks, frame capture. Report: `window.__GEOFS_LIVE_REPORT__` + panel.
3. **AI Test Pilot** — `scripts/geofs-test-pilot.js`: automated flight scenarios on the live simulator driven by a PID dummy-aircraft pilot (`pilotCommands`, `headingDelta`, `pidStep`); per-call coverage accounting; report `window.__GEOFS_TEST_PILOT_REPORT__`.
4. **Dynamic module tests** — `scripts/geofs-module-tests.js`: exercises the extension's own modules/improvements against a live session (module enable/disable/restore round-trips, event bus, live `flight:tick` flow, storage, frame capture); report `window.__GEOFS_MODULE_TEST_REPORT__`.
5. **Live dummy client** — `scripts/geofs-live-dummy.mjs` (`npm run live:dummy`): zero-dependency CDP client that REALLY connects to GeoFS — attach to a browser tab started with `--remote-debugging-port=9222`, `--launch <chromium>`, or `--mock` (offline target `scripts/mock/mock-geofs.html`). Injects `dist/index.user.js` + kits, boots the extension, runs tests, saves `artifacts/live-dummy/<ts>/` (gitignored). Exit code 1 on failures. The prologue supplies `unsafeWindow` and `GM.getValue/setValue/deleteValue` shims (a real userscript manager provides these; the extension legitimately depends on them).

Offline E2E smoke (validated in-repo): `node scripts/geofs-live-dummy.mjs --mock --launch <chromium> --with-pilot`.

## Runtime environment rules

- The extension runs as a userscript: `unsafeWindow` and `GM` come from Tampermonkey. Guard optional globals with `typeof X !== "undefined"` (vitest only has `window`; tests stub `globalThis.unsafeWindow`).
- GeoFS renders with `preserveDrawingBuffer: false`: capture the frame by calling `viewer.render()` and `canvas.toDataURL()` in the SAME synchronous block, with `geofs.api.takeCanvasScreenShot` (intercepted anchor stub) as taint fallback.
- Namespaces may attach as `geofs.*` or as top-level globals depending on GeoFS version — resolve tolerantly (see `resolvePath` in `scripts/geofs-test-pilot.js`).

## Network constraints

The build sandbox allows only `github.com`, `codeload.github.com`, `api.github.com`, `registry.npmjs.org`, `pypi.org`, `files.pythonhosted.org`. `geo-fs.com` / `beta.geo-fs.com` are unreachable (TLS fails) except through the page-fetch tool. Live compatibility claims require real in-browser verification (user's browser or the dummy client on the user's machine) — never claim live compatibility based on offline tests alone.

## Conventions

- Keep strict `tsc --noEmit --skipLibCheck false` at 0 errors (`noUnusedLocals`/`noUnusedParameters` are on).
- Every live-API call in the test kits is wrapped (`ctx.call(path, fn)` pattern) and recorded into coverage as `ok` / `throw` / `missing` — test kits must never crash the host page.
- Dependency-injected executors (pure core) + thin browser runtime: keep unit-testable logic out of DOM/global access.
- Commits: `feat:` / `tools:` / `docs:` / `chore:` prefixes, English body, one coherent change per commit. PRs target `dev`.
- Never commit generated artifacts: `artifacts/`, `dist/`, `scripts/geofs-api-surface.json` are ignored. Do not rename or delete the repository root or `.git`.

## Release

`npm run release:patch|minor|major` — bumps `package.json` version, builds, and runs `verify:release --sync-release`. The userscript metadata block lives in `package.json` under `"userscript"`.
