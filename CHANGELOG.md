# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [0.8.3.1] - 2026-12-31

### Fixed
- **Parking-brake toggle logging.** The `;` handler now reads the engaged
  state from `controls.parkingBrake` — the value the canonical
  `controls.setters.toggleParkingBrake.set()` setter actually writes — instead
  of `aircraft.instance.brakesOn`, which that setter never writes. The log no
  longer reports `engaged=false` while the parking brake is genuinely engaged.
  Verified against the live GeoFS v4 source: the setter flips
  `controls.parkingBrake`, and GeoFS's per-frame `controls.update()` forces
  `controls.brakes=1` while that flag is set, engaging the real brake physics
  (the setter is not a UI-only flag).
- **Parking-brake handler comments.** The handler comment and the live-suite
  parking-brake step comments are corrected to document the verified GeoFS v4
  behavior, replacing the earlier inaccurate "UI-only flag" description.

### Tests
- 211/211 unit tests pass; live suite remains green against the deployed
  GeoFS v4.

## [0.8.3] - 2026-12-31

### Fixed
- **Career takeoff control at high-elevation airports.** "Airborne" is now
  decided from height above the local ground level (wheels-on altitude first,
  runway registry as fallback) instead of MSL altitude, so a high-elevation
  field no longer satisfies the takeoff threshold while the aircraft is still
  on the runway.
- **Phantom-flight recovery.** A brief airborne signal at spawn no longer
  latches the state machine into `IN_FLIGHT`; it recovers to `PARKED` when the
  aircraft is demonstrably stopped on the ground and the flight never met the
  minimum evidence (45 s / 1 NM).
- **Flicker-tolerant touchdown gate.** The bounce filter now uses the
  flicker-tolerant ground-hold accumulator instead of a raw contact counter
  that a single airborne frame reset, so the touchdown transition no longer
  stalls on the real page.
- **Contract settlement.** Expired and diverted contracts no longer pay out;
  both landing paths apply the same flight-evidence gate. Duplicate settlement
  is suppressed and a closed contract is detached from career, dispatch and
  storage together.
- **Dispatch selection.** Pseudo airports (`RWY-*`) are filtered out; the
  departure resolves to the nearest named airport with a 2 NM minimum
  separation.
- **Ground-elevation fallback.** The runway registry fallback is bounded by
  distance (`MAX_GROUND_ELEVATION_DISTANCE_NM`), so a distant runway is no
  longer used as the local ground level.
- **Parking-brake refuel gate (issue #35).** The refuel safety gate now accepts
  the parking brake alongside the wheel-brake pad, extracted into a testable
  `refuelConditions` module. A parked aircraft with only the parking brake set
  can now refuel.
- **Parking-brake toggle.** `;` now engages the brake via the canonical GeoFS
  setter instead of a non-existent property.
- **Developer diagnostics.** The performance profiler rAF loop starts lazily,
  so the live build carries no default-on performance overhead.
- **Live suite parking-brake step.** The parking-brake refuel assertion is now
  robust across GeoFS page versions.

### Changed
- **Type declarations.** All `any` removed from GeoFS type definitions;
  `geofs.d.ts` and `index.d.ts` aligned with the current GeoFS v4 production
  APIs. Real `cesium` and `@types/jquery` referenced as actual dependencies.
- **Live test suite.** The dummy suite now tests only GeoFS original aircraft.
  Community models (marked with a numeric `isCommunity` flag in real GeoFS v4)
  are filtered out, reducing the aircraft matrix to 36 official aircraft.
- **Ad handling.** Ads that appear during live tests are hidden via a
  DOM-level hider instead of request-level ad blocking; no ad-blocking code
  ships in the userscript.

### Tests
- 211/211 unit tests pass; live suite green (36/36 aircraft matrix, 9/9 module
  tests, 15/15 pilot scenarios) against the deployed GeoFS v4.

## [0.8.2] - 2026-12-24

### Added
- Full GeoFS v4 beta support with live verification tooling.
- Live test suite for the extension's own features, plus registry-sync tooling.

### Fixed
- Upgraded the build toolchain; shipped dependencies now gated in CI.
- Live-dummy attach errors and headed launch mode.
- Made `npm run check` robust on Windows; kept only the live-on-GeoFS test
  system.
- Markers toggle failure on live GeoFS and launch-mode stall.
- Mission end-to-end, run completeness, and live bug fixes; live-suite wedge
  elimination, fuel-baseline fix, and matrix retries.
- Targeted the official GeoFS v4.

## [0.8.1] - 2026-12-11

### Added
- CI and userscript release automation.

### Changed
- Prepared the Flight Assistant for GeoFS beta v4.
- Hardened Career and Transport mission flows.
- Implemented core application modules and enhanced CI for GeoFS beta v4.
- Removed the internal Beta v4 readiness doc from the production diff.

## [0.8.0] - 2026-03-06

### Added
- **Aircraft markers, fuel and radar instrument systems** — on-screen aircraft
  marker definitions and SVG icon groups (twin turboprop, twinjet narrow-body,
  rear-mounted twin jet, wide-body four-engine), a fuel instrument, and a
  radar instrument.

### Changed
- Refactored the project from Bun to npm; migrated the build to Vite +
  TypeScript (`tsconfig`, `vite.config.ts`, Tailwind `tailwind.config.ts`).
- Added Vitest for testing; added marker tests for initializing, rendering,
  output and cleaning.
- Added aircraft groups, marker and SVG converter options, and misc utility
  methods; refreshed the aircraft marker when setting the current aircraft ID.
- Updated import paths to relative paths; removed unused aircraft-icon code
  (`createSvgElement` and dead icon code); fixed a CamelCase issue.
- Updated the `@match` URL for GeoFS version 3.9.
- Updated the LICENSE.

## [0.7.13] - 2024-03-06

### Fixed
- General issue fixes consolidating the v0.7.x line.

## [0.7.8] - 2024-03-03

### Added
- Option to **reset definitions to default**.
- Restored the `minRPM` and `maxRPM` modifiers (previously available, later
  removed), with a recommendation to use thrust forces instead.

### Changed
- Optimized and improved for future updates.
- Minor design changes.

## [0.7.0] - 2024-02-29

### Added
- Per-aircraft definition editors in the definitions options for:
  `airbrakesTravelTime`, `accessoriesTravelTime`, `flapsTravelTime`,
  `flapsSteps`, `gearTravelTime`, `zeroThrustAltitude`, `zeroRPMAltitude`,
  and `mass`.
- Code that adjusts the limit value according to the value entered, so limits
  can be raised as needed.
- A value-status reporter; status messages appear briefly at the top-right of
  the page.

### Changed
- Optimization for future updates.

## [0.6.2] - 2024-02-25

### Added
- Greasyfork page for the userscript and download-update metadata.

## [0.6.1] - 2024-02-24

### Changed
- Replaced the RPM editor with a **`thrust`** power adjustment for all engines;
  if an engine has an `afterBurnerThrust` feature it is shown under the thrust
  option.
- Fixed problems that occurred when changing planes.

### Added
- Engine grouping UI: the `Engines` title represents the engine group; the
  `engine` title is the name of an engine in the group and exposes its
  customizable options (`Thrust` and `afterBurnerThrust`).

## [0.5.2] - 2024-02-22

### Added
- Per-aircraft **minimum and maximum RPM** setting.

### Changed
- Recompiled the aircraft with new technologies.

## [0.2.6] - 2023-12-03

### Fixed
- Sourcemap fix.

## [0.2.5] - 2023-12-03

### Changed
- Added support for GeoFS version 3.7.

## [0.2.4] - 2023-11-28

### Changed
- Version release with source updates.

## [0.2.3] - 2023-11-27

### Fixed
- Character/string fix.

## [0.2.2] - 2023-10-26

### Added
- `FUNDING.yml` for project sponsorship.

### Fixed
- Hotfix and source updates.

## [0.2.1] - 2023-10-25

### Changed
- Source updates and initialization-phase work.

## [0.2] - 2023-10-24

### Changed
- Initial public feature release; expanded flight-information display and
  customization options over the v0.1 initial script.

## [0.1] - 2023-10-23

### Added
- Initial release of the **FlightAssistant for GeoFS** Tampermonkey userscript.
- A single-file userscript (`index.js`) that injects into
  `https://www.geo-fs.com/geofs.php?v=3.66`, loads jQuery 3.4.1, and offers
  options to view detailed flight information and, in some cases, customize
  the flight.
- `README.md` with installation instructions and the project's
  experimental-use and no-liability notices, plus the `LICENSE`.

[0.8.3]: https://github.com/Ferhatduran55/geofs-experimental-fi/compare/v0.8.2...v0.8.3
[0.8.2]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.8.2
[0.8.1]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.8.1
[0.8.0]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.8.0
[0.7.13]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.7.13
[0.7.8]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.7.8
[0.7.0]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.7.0
[0.6.2]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.6.2
[0.6.1]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.6.1
[0.5.2]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.5.2
[0.2.6]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.2.6
[0.2.5]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.2.5
[0.2.4]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.2.4
[0.2.3]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.2.3
[0.2.2]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.2.2
[0.2.1]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.2.1
[0.2]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.2
[0.1]: https://github.com/Ferhatduran55/geofs-experimental-fi/releases/tag/v0.1
