# GeoFS Experimental Flight Interface

An experimental userscript that adds an enhanced flight interface and optional systems to [GeoFS](https://www.geo-fs.com/). It is designed for Tampermonkey-compatible userscript managers and stores user settings locally through the manager's storage API.

## Features

- **Fuel management:** configurable tank capacity and burn rate with live fuel tracking.
- **Radar and markers:** nearby-aircraft radar, destination/aircraft markers, and appearance controls.
- **Aircraft configuration:** aircraft definitions, engine settings, and saved aircraft profiles.
- **Career, transport, and market:** flight logging, missions, transport offers, and related finances.
- **Profiles and diagnostics:** saved configuration profiles, developer diagnostics, and a searchable watchlog.
- **Persistent settings:** preferences and profiles are stored by the userscript manager and restored in later sessions.

## Installation

1. Install a userscript manager such as [Tampermonkey](https://www.tampermonkey.net/).
2. [Install from Greasy Fork](https://update.greasyfork.org/scripts/488227.user.js).
3. Open GeoFS and use the **CONFIG** panel to enable and configure optional modules.

Versioned builds are attached to the [GitHub Releases](https://github.com/Ferhatduran55/geofs-experimental-fi/releases) page as an alternative download. The userscript's configured update channel remains Greasy Fork.

The userscript metadata currently matches GeoFS 3.9 and GeoFS Beta v4. A match in the metadata is not proof of live compatibility: **Beta v4 has not yet completed manual in-browser verification**. Do not treat that target as release-ready until live checks pass. Use the live verification harness described below to run those checks against the real simulator.

## Development

Use Node.js 22 (see `.nvmrc`) and npm. `package-lock.json` is the lockfile used by CI.

```sh
npm ci
npm run typecheck
npm run test:ci
npm run build
npm run verify:release
```

`npm run build` creates a bundled userscript at `dist/index.user.js`. `npm run dev` creates an unminified diagnostic build in the same directory; it is a build command, not a local web server. `dist/` is generated and ignored by Git.

## Live GeoFS verification

`scripts/geofs-live-check.js` is a standalone verification harness that runs **inside the real GeoFS page**. It connects to the live simulator, downloads real datasets (navaids, runways, fixes, aircraft list), detects dummy or broken aircraft definition records, exercises the live API functions (utils, nav, radio, weather, ATC, autopilot, fx, instruments, multiplayer) and audits every declared API name in `src/types/geofs.d.ts` against the actual runtime objects.

Run it on the real simulator:

1. Open [GeoFS](https://www.geo-fs.com/geofs.php?v=3.9) or [Beta v4](https://beta.geo-fs.com/geofs.php?v=4) and wait until the aircraft is loaded.
2. Paste the contents of `scripts/geofs-live-check.js` into the browser console (or install it as a userscript; it auto-runs on `geo-fs.com` hosts).
3. Read the on-page panel. The machine-readable report is available as `window.__GEOFS_LIVE_REPORT__` and via the **Download JSON** button.
4. Re-run with `GeoFSLiveCheck.run()`, or `GeoFSLiveCheck.run({ sample: 0 })` to audit every listed aircraft record.

To verify an EFI deployment on top of that, `npm run build`, install `dist/index.user.js`, reload GeoFS and run the harness again: the deployment section reports the injected userscript runtime and checks that its meta version matches the built version.

The harness can also grab a **test frame** (`GeoFSLiveCheck.captureFrame()`, or the panel's **Capture Frame** / **Save PNG** buttons) for extension verification: when the GeoFS-EFI userscript is injected it uses the extension's own `flightAssistant.captureTestFrame()`, so the PNG shows the live game render together with the extension UI and a metadata banner (versions, aircraft, timestamp). The same capture is available from the extension itself via the **Developer & Diagnostics** panel's "Capture Test Frame" button or `flightAssistant.captureTestFrame()` in the console.

## Live feature scenarios (Test Pilot)

`scripts/geofs-test-pilot.js` runs **feature scenarios for this extension on the live simulator** — GeoFS is the environment, not the subject: the suite verifies what *geofs-efi* brings module by module (UI, fuel, markers/navigation icons, radar, aircraft config, career + custom scenarios, market, transport, developer diagnostics, lifecycle, persistence, capture), not GeoFS's own API surface. Paste it into the console on a `geo-fs.com` page (or install as a userscript) — it auto-runs once GeoFS is ready and shows an on-page panel.

Every module of the extension is owned by at least one feature test — a contract enforced by `npm run registries:check`. The catalog below is auto-generated from `scripts/geofs-test-pilot.js` (`npm run registries:sync`):

<!-- efisync:features -->
| Feature test | Covers | What it verifies |
|---|---|---|
| `ui-shell` | — | Extension UI: config button, panel and module tabs |
| `fuel-live` | `fuel` | Fuel system: live state updates from flight ticks |
| `settings-definitions` | `settings` | Settings: module definitions and the settings tab |
| `markers-icons` | `markers` | Navigation icons: aircraft marker SVG set on the map |
| `radar-instrument` | `radar` | Radar instrument: registration, DOM render and live state |
| `config-tabs` | `aircraft-config`, `definitions`, `engines` | Aircraft config: definitions/engines tabs, restore and save round-trip |
| `career-flight-state` | `career`, `market` | Career system: balance, market rates and flight state machine |
| `scenario-launch` | `career` | Custom scenario: save, launch and see the mission |
| `transport-ops` | `transport` | Transport operations: dispatch state and mission loading |
| `developer-diagnostics` | `developer` | Developer diagnostics: module error tracking and logs |
| `session-watchdog` | — | Live session: telemetry flows and no module errors |
| `persistence-keys` | — | Module enable-state persists through Storage |
| `improvements` | — | Improvements: test-frame capture and version coherence |
<!-- efisync:end -->

Every result lands in a report (`window.__GEOFS_TEST_PILOT_REPORT__`) and each scenario can capture a test frame (uses the EFI capture when the userscript is injected).

```js
GeoFSTestPilot.run()                    // run all scenarios
GeoFSTestPilot.run({ only: ["fuel-live"] })
GeoFSTestPilot.run({ quick: true })     // shortened timeouts
GeoFSTestPilot.downloadReport()         // save the JSON report
```

Tests are written as small `feature({...})` blocks against a tiny toolbox `t` — adding coverage for a new module is a few lines, engine and report untouched:

```js
GeoFSTestPilot.feature({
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
GeoFSTestPilot.run({ only: ["my-module"] })
```

Set `window.__GEOFS_TEST_PILOT_NO_AUTORUN__ = true` before loading to disable the automatic run. The scenario registry and executor core are unit-tested offline (`src/test/TestPilot.test.ts`); the real live behavior must be verified in the browser against the live simulator.

## Dynamic module tests & the live dummy client

Two layers test the **geofs-efi modules and improvements themselves** against a live simulator connection — no stubs:

- `scripts/geofs-module-tests.js` — a dynamic module test kit that runs **inside** the live session with the real extension: it verifies the injected namespace, the core engine and event bus, every registered module (`fuel`, `radar`, `career`, `markers`, …) via enable/disable/restore round-trips, the UI registry, live telemetry flowing from GeoFS into the extension (`flight:tick` payloads), storage round-trips, and the test-frame capture improvement. Load it next to the userscript (auto-runs on `geo-fs.com`) or call `GeoFSModuleTests.run()`; the report lands in `window.__GEOFS_MODULE_TEST_REPORT__`.

- `scripts/geofs-live-dummy.mjs` — a **real dummy client** that connects to GeoFS externally over the Chrome DevTools Protocol: it attaches to a running browser tab (or launches headless Chromium), injects the built `dist/index.user.js` plus the test kits, waits for the extension to boot against the live simulator, runs the dynamic module tests (and optionally the live feature scenarios), captures screenshots and downloads the JSON report. Exit code 1 when any module test fails.

```sh
# effortless: the dummy finds your browser (Brave/Chrome/Edge) and runs headless
# — no window to open, no path to copy
npm run live:dummy -- --launch auto --with-pilot

# or attach to your own browser started with --remote-debugging-port=9222
npm run live:dummy -- --url geo-fs.com

# show the browser window while it runs
npm run live:dummy -- --launch auto --headed
```

Attaching to an already-installed browser (e.g. Brave on Windows): close **all** browser windows and background processes first, then start it with the debugging port and a dedicated profile (Chromium 136+ blocks the port on the default profile):

```powershell
& "C:\Program Files\BraveSoftware\Brave-Browser\Application\brave.exe" `
  --remote-debugging-port=9222 `
  --user-data-dir="$env:LOCALAPPDATA\brave-cdp-profile"
# then open the GeoFS tab in that window and run `npm run live:dummy`
```

```sh
# headless launch with a specific build + URL
npm run live:dummy -- --launch /usr/bin/chromium --open "https://beta.geo-fs.com/geofs.php?v=4"

# offline smoke target (mock GeoFS page) for the harness mechanics itself
npm run live:dummy -- --mock --launch /usr/bin/chromium --with-pilot

npm run live:dummy:check   # validate the injection plan without connecting
npm run mock:serve         # serve the mock GeoFS page for manual testing
```

Artifacts (report + screenshots) land in `artifacts/live-dummy/<timestamp>/` (gitignored). The dummy prologue provides the userscript-manager APIs (`GM.getValue/setValue`, `unsafeWindow`) the extension expects, so the same built file runs unchanged under Tampermonkey or the dummy — with an in-memory fallback when the browser blocks `localStorage` (e.g. Brave shields).

When the extension is already installed (Tampermonkey), the dummy tests **that installed build** and only injects `dist/index.user.js` when it is missing or outdated (`--force-extension` always injects). The live-check harness is included by default (`--no-harness` to skip).

The API surface embedded in the harness is generated from `src/types/geofs.d.ts`:

```sh
npm run live:surface   # regenerate after changing the declarations
npm run live:check     # CI guard: fail if the embedded surface is stale
```

## Contributing

Contributions are welcome. See the [contributing guide](.github/CONTRIBUTING.md) for development setup, tests, and contribution conventions.

## Support and safety

Report bugs through [Greasy Fork feedback](https://greasyfork.org/scripts/488227/feedback) or the [GitHub issue tracker](https://github.com/Ferhatduran55/geofs-experimental-fi/issues). Include the GeoFS version, userscript manager, reproduction steps, and relevant console output.

This project is experimental and is provided as-is. Simulator APIs and DOM structures can change without notice. Use it at your own risk, and disable the script if it causes unexpected behavior.
