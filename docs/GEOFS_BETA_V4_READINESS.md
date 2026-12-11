# GeoFS Beta v4 Readiness

**Reviewed: 2026-12-10**

**Status: partial — source and automated checks are green; live beta-v4 verification is still required.**

This report records the compatibility review and the remaining acceptance work for `beta.geo-fs.com`. It intentionally does not treat unit tests or a successful bundle build as proof that GeoFS beta v4 works in-browser.

## Findings fixed in this pass

- **Dependency install was not reproducible:** removed the unused `vite-plugin-worker` package (its peer range conflicts with the project's Vite 5 version), refreshed `package-lock.json`, and verified a clean `npm ci`.
- **Startup could race GeoFS UI creation:** bootstrap now waits for GeoFS readiness and discovers `.geofs-ui-left` / `.geofs-ui-bottom` when mounting, with explicit timeouts and errors.
- **Pause API shape was inconsistent:** career dialogs, fuel updates, dispatch, and adapter telemetry now use a compatibility helper for boolean and callable pause APIs. The adapter observes callable pause changes and restores the original method during teardown.
- **Adapter lifecycle was fragile:** readiness polling, delayed `flight.tick` hookup, telemetry, aircraft monitoring, frame callback cleanup, and hook restoration now have regression tests.
- **Fuel burn slider could exceed the engine clamp:** capacity and burn setters/load now clamp to the same bounds as the UI (`0.5–2.0×` tank capacity and `0.2–3.0×` burn).
- **Global profiles used stale setting names:** profile capture/apply now uses fuel/radar/marker/career storage keys, applies settings to live engines, validates known values, and migrates older `fuel_multiplier`, `radar_range_nm`, and `radar_show_runways` aliases. Legacy `fuel_infinite` is not supported by the current fuel engine and is ignored with a warning.
- **Dispatch could continue with the previous aircraft or wait forever:** invalid aircraft IDs are rejected; model/physics readiness is required; a non-settling loader promise cannot bypass the readiness timeout; failures do not refuel or place the previous aircraft.
- **Module-toggle UI could report success after failure:** notifications now reflect actual module state.
- **Distribution targeting lagged source metadata:** regenerated the 0.8.1 userscript with both the GeoFS 3.9 and beta v4 matches, and updated the version-fetch helper to target beta v4.
- **Release packaging could fail after publishing:** replaced the Bun-based release job with an npm-lockfile build triggered by `v*` tags, added tag/version/master-ancestry checks, and stopped uploading a nonexistent `index.meta.js` asset. The workflow creates or updates a GitHub release only after tests and bundle metadata validation pass.
- **Version/config drift was easy to introduce:** runtime fallback versions now come from `package.json`; package, lockfile, generated userscript metadata, and tag versions are checked by the release verifier.

## Automated validation

Run these again after any further edits:

- `npm ci --no-audit --no-fund`
- `npm run typecheck`
- `npm run test:ci`
- `npm run build`
- `npm run verify:release -- v0.8.1`
- `node --check scripts/fetch-geofs-version.js`
- `node --check scripts/verify-release.js`
- `git diff --check`

Latest validation on 2026-12-10: clean install added 299 packages; **14 test files / 101 tests passed**; type-check, production/userscript build, release metadata verification, script syntax checks, and `git diff --check` passed. The stale Browserslist data was refreshed. The minified single-file userscript is about 541 KB, below the configured 600 KB warning threshold.

The source-level suite covers profile migration/application, fuel slider bounds, module dependencies/toggle failure, pause API variants, adapter cleanup/telemetry, delayed UI mount discovery, dispatch timeout safety, and the Career/Transport/Storage regressions. See [Release and repository setup](RELEASE.md) for the promotion workflow and repository settings.

## Remaining beta-v4 verification

**Not verified in a live GeoFS beta v4 browser.** In particular, the exact beta DOM classes and runtime API signatures may differ from the legacy types in this repository. Complete this manual checklist against `beta.geo-fs.com/geofs.php?v=4` before calling the project release-ready:

1. **Startup and UI:** load GeoFS slowly and with the userscript enabled; confirm the CONFIG button and panel mount once, appear in the expected locations, and produce no console errors. Also confirm the timeout message is actionable if either mount is absent.
2. **Settings and modules:** toggle each module on/off, reload GeoFS, verify persistence, and exercise dependency behavior (especially Career, Transport, and Market). Confirm failed activation is reported as a failure.
3. **Profiles:** capture and apply aircraft and global profiles. Verify module states, fuel capacity/burn, radar options, marker colors, crash-on-crash behavior, and Logbook crash filtering persist after reload. Import a legacy global profile to verify the supported alias migration.
4. **Fuel:** exercise both slider endpoints and reset, verify fuel consumption changes with engine thrust/RPM, confirm pausing stops the burn, and test refueling after aircraft changes.
5. **Career and dispatch:** open/close Logbook, Trends, preset, and custom-scenario dialogs while flying; verify pause/resume. Exercise airport/mission filters, dispatch buttons, aircraft changes, runway placement, brakes/throttle reset, and failure reporting for a rejected or stalled aircraft load.
6. **Watchlog/diagnostics:** open Watchlog, generate representative info/warn/error entries, and confirm filtering, clearing, and copy/export controls remain usable.
7. **Radar, markers, and instruments:** confirm v4 instrument registration, radar rendering/targets, marker updates, and camera behavior across aircraft changes; watch for rendering or console errors.
8. **Evidence:** capture screenshots of the Assistant, settings/profile flows, dispatch result, and radar; save browser console output for any failure.

Known residual limitation: source declarations and unit mocks describe expected interfaces, not the live beta contract. In particular, `flight.tick`, frame callbacks, instrument registration, aircraft loader/readiness fields, placement, camera, and Cesium behavior remain subject to the live checklist above.
