# Changelog

All notable changes to this project are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/).

## [0.8.3]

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

## [0.8.2]

### Added
- Full GeoFS v4 beta support with live verification tooling.
- Live test suite for the extension's own features, plus registry-sync tooling.

### Fixed
- Build toolchain upgrade; shipped dependencies gated in CI.
- Live-dummy attach errors and headed launch mode.
- Robust `npm run check` on Windows; kept only the live-on-GeoFS test system.
- Markers toggle failure on live GeoFS and launch-mode stall.
- Mission e2e, run completeness, and live bug fixes; live-suite wedge
  elimination, fuel-baseline fix, and matrix retries.
- Targeted the official GeoFS v4.

## [0.8.1]

### Added
- CI and userscript release automation.

### Changed
- Prepared the Flight Assistant for GeoFS beta v4.
- Hardened Career and Transport mission flows.
- Implemented core application modules and enhanced CI for GeoFS beta v4.
- Removed the internal Beta v4 readiness doc from the production diff.

## [0.8.0]

### Added
- Aircraft markers, fuel, and radar instrument systems.

### Changed
- Updated the match URL for GeoFS version 3.9.
- Updated the LICENSE.
- TypeScript project configuration (TSC).

## [0.7.13]

### Fixed
- General issue fixes.

## [0.7.8]

### Added
- Option to reset definitions to default.
- Restored the `minRPM` and `maxRPM` modifiers (with a recommendation to use
  thrust forces instead).

### Changed
- Optimized and improved for future updates; minor design changes.

## [0.7.0]

### Added
- Per-aircraft definition editors for `airbrakesTravelTime`,
  `accessoriesTravelTime`, `flapsTravelTime`, `flapsSteps`, `gearTravelTime`,
  `zeroThrustAltitude`, `zeroRPMAltitude`, and `mass`.
- Limit values adjusted according to the entered value.
- A value-status reporter; messages appear briefly at the top right of the
  page.

### Changed
- Optimizations for future updates.

## [0.6.2]

### Added
- Greasyfork page and metadata for download updates.

## [0.6.1]

### Changed
- Replaced the RPM editor with a `thrust` power adjustment for all engines;
  afterburner thrust shown when available.
- Fixed problems that occurred when changing planes.

### Added
- Engine grouping: an `Engines` title for the group, an `engine` title for the
  individual engine with its customizable options.

## [0.5.2]

### Added
- Per-aircraft minimum and maximum RPM setting.

### Changed
- Recompiled the aircraft with new technologies.

## [0.2.6]
- Maintenance release.

## [0.2.5]
- Maintenance release.

## [0.2.4]
- Maintenance release.

## [0.2.3]
- Maintenance release.

## [0.2.2]
- Maintenance release.

## [0.2.1]
- Maintenance release.

## [0.2]
- Initial public feature release.

## [0.1]
- Initial release.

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
