# Changelog

All notable changes to the **Experimental Flight Interface** userscript are
documented here.

The script targets the official **GeoFS 4.0** release
(`https://www.geo-fs.com/geofs.php?v=4`) and the v4 beta host
(`https://beta.geo-fs.com/geofs.php?v=4`).

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

Release binaries are attached to the
[GitHub Releases](https://github.com/Ferhatduran55/geofs-experimental-fi/releases)
page; the userscript's configured update channel remains Greasy Fork.

## [Unreleased]

### Fixed

- **The parking brake is now recognised as set for refuel (issue #35).** The
  fuel tab's safety gate only checked `aircraft.brakesOn`, which reflects the
  held wheel-brake pad (the Space key) — not the parking brake. The parking
  brake is a separate toggle whose state lives in `controls.parkingBrake`;
  engaging it never set `aircraft.brakesOn`, so a parked aircraft with only the
  parking brake set could never satisfy the brakes condition and the refuel
  buttons stayed hidden. The gate now accepts either the brake pad or the
  parking brake (read tolerantly, singular `parkingBrake` with a `parkingBrakes`
  fallback). The refuel-condition logic is extracted into a pure, testable
  `refuelConditions` module, and the fuel tab publishes the last snapshot so the
  live suite can verify the parking brake is recognised against the real page.
  Also corrected `SafeFlightLauncher` setting the non-existent `parkingBrakes`
  property — it now sets the canonical `parkingBrake`.
- **Accepting a contract no longer freezes the page while the aircraft model
  loads.** When a job was accepted, the launcher's aircraft-readiness poll
  forced a Cesium `scene.requestRender()` on every 100 ms tick. On the real
  page the main thread is already saturated compiling the new model (glTF
  decode + the oriented-bounding-box build shown as
  `fromOrientedBoundingBox` in the stack), so forcing a render every tick
  re-entered that synchronous work and the decode never got a quiet frame to
  finish — the page appeared frozen in a loop. The launcher already unpauses
  GeoFS before loading, so its own render loop is running; the readiness poll
  now kicks the render loop once and then checks readiness without forcing
  renders, letting the model compile and the aircraft change complete smoothly.

## [0.8.3] - 2026-12-28

Career/transport flight-evidence hardening and GeoFS v4 type synchronization,
verified against the deployed official GeoFS v4 build (`geofs.js?kc=78`).

### Fixed

- **Takeoff control now works above sea level.** "Airborne" was decided from the
  MSL altitude, so a high-elevation field (Denver, ~5 400 ft) satisfied every
  threshold while the aircraft was still on the runway — a single frame of lost
  wheel contact confirmed a phantom takeoff. The decision is now taken from the
  height above the **local** ground level (wheels-on altitude first, runway
  registry as the fallback).
- **No more sea-level fallback.** When the runway registry carries no usable
  elevation, the ground level is now honestly "unknown" and the state machine
  demands an unambiguous flight profile instead of pretending the terrain sits
  at sea level.
- **A distant runway is no longer used as the local ground level.**
  `findNearestGroundElevationFt` previously returned the nearest registry row's
  elevation no matter how far away it was, so an aircraft over the open ocean
  could inherit a far-off field's elevation and turn a MSL altitude into a
  meaningless height above ground. The nearest row is now honoured only within
  `MAX_GROUND_ELEVATION_DISTANCE_NM` (50 NM); beyond that the ground level is
  reported as unknown.
- **The climb gate is field-independent.** The 100 ft climb is measured from the
  altitude at liftoff, so it means the same thing at every airport.
- **Runway jitter no longer loses the departure.** A single frame of wheel
  contact used to throw the aircraft back to the takeoff roll; the climb is
  now only abandoned on sustained contact or a real speed drop.
- **Late-joined departures are validated** instead of being announced as an
  instant takeoff, and touch-and-go needs sustained airborne evidence.
- **Contracts can no longer be cashed in without flying them.** Both landing
  paths (the state machine and the 1 NM destination rule) apply the same
  flight-evidence gate, so teleporting to the destination and stopping there
  no longer pays out. Expired and diverted contracts never pay out and are
  still recorded.
- **No double settlement.** Duplicate landing signals from the two overlapping
  landing paths are suppressed, and a closed contract is detached from career
  state, the dispatch board and storage together.
- **Dispatch never offers a pseudo airport.** GeoFS keeps identity-less numeric
  runway rows (such as `RWY-419`) in its registry; those are now filtered out
  of the destination pool, the departure resolves to the nearest *named*
  airport, and a 2 NM minimum separation is enforced.
- **An empty aircraft pool skips the offer** instead of throwing.
- **Clearing the dispatch board clears the career contract** as well, so an
  aborted contract can never be paid out later.
- **A false airborne spawn no longer latches a phantom flight.** The live suite
  against the deployed official GeoFS v4 exposed that a brief airborne signal
  at spawn (which the offline mock never reproduces) latched the state machine
  into `IN_FLIGHT` while the aircraft sat on the ground, and it never recovered
  — the ground-contact signal flickers, so the touchdown threshold never fired,
  and the too-short "flight" failed the landing evidence test and left the
  machine stuck airborne. A new phantom-flight recovery now returns the machine
  to `PARKED` when the aircraft is demonstrably stopped on the ground
  (sustained, flicker-tolerant contact at taxi speed) **and** the flight never
  met the minimum evidence (45 s / 1 NM) — the same anti-glitch test the
  landing path already uses, so a real flight is never aborted.
- **The touchdown gate is flicker-tolerant.** The bounce filter that guards the
  touchdown transition used a raw ground-contact counter that a single
  airborne frame reset to zero. On the real GeoFS page the wheel-contact signal
  flickers at tick level, so the counter never reached the threshold and the
  machine stayed stuck in `IN_FLIGHT` instead of reaching the touchdown and
  landing/abort path. The gate now uses the flicker-tolerant ground-hold
  accumulator (reset only by a sustained airborne period), so a real landing
  still confirms and a phantom flight reaches the recovery path.

### Changed

- The live pilot gained a `landing-takeoff-control` feature scenario and now
  flies the route in the destination-arrival scenario instead of teleporting
  into place.
- `scripts/geofs-live-dummy.mjs` honours `EFI_BROWSER_PATH` (or `CHROME_PATH`)
  as an explicit browser override, so the live suite can run on machines where
  no browser is installed.
- The `session-watchdog` pilot scenario now carries an explicit timeout above
  the CI quick-mode cap; on a loaded real page the pacing overshot the default
  budget and the scenario timed out even though telemetry was flowing.
- The `landing-takeoff-control` pilot scenario now polls for **sustained**
  ground contact before asserting the phantom-takeoff guard. The real GeoFS
  spawns the aircraft airborne, so `IN_FLIGHT` is correct while it is flying;
  the guard is only meaningful once the aircraft is demonstrably parked, so a
  single airborne-frame flicker no longer triggers a false failure.

### Documentation & types

- Added a `CHANGELOG.md` with the full release history.
- `src/types/geofs.d.ts`: declared the GeoFS v4 surface the extension actually
  uses but that was missing — `geofs.isReady`, `geofs.paused`,
  `geofs.setAircraft`, `geofs.setPaused`, `geofs.savePreferencesPanel`,
  `geofs.majorRunwayGrid`, `geofs.gui.Indicator`, `geofs.runways.runways`,
  `geofs.aircraft.list`, `geofs.aircraft.loadAircraft`, `geofs.api.addCallback`,
  `geofs.api.pause`, `geofs.api.map`, `geofs.camera.setCurrentView` and
  `geofs.camera.setTarget`.
- `src/types/index.d.ts`: replaced the stale `TransportMission` and
  `FlightRecord` shapes with the real contract records, added the airport
  registry record (including the `synthetic` flag), the flight-state machine
  contract and the market types, and removed the legacy globals that no longer
  exist in the codebase (`FlightStorage`, `Career`, `Market`, `Aircraft`,
  `Props`, `Reactive`, `Marker`) together with the ones that are now owned by
  a module (`StorageOptions`, `LogLevel`, `NotificationType`,
  `AircraftSaveData`, …). The file header now states which kind of type
  belongs there.

### Tests

- New focused suite `src/test/TransportCareerLandingTakeoff.test.ts` —
  20 regressions covering takeoff control, landing, evidence gating, dispatch
  selection and board/career synchronization. 14 of them fail against the
  previous sources.
- New `src/test/GeoFSTypeDeclarations.test.ts` — asserts that every
  `geofs.*` path the source uses is declared in `src/types/geofs.d.ts`, so the
  simulator contract cannot silently drift again.

## [0.8.2] - 2026-12-24

- Upgrade the build toolchain and gate shipped dependencies in CI
  ([#24](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/24)).
- Complete GeoFS v4 beta support with live verification tooling
  ([#25](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/25)).
- Actionable attach errors and headed launch mode in the live dummy
  ([#26](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/26)).
- Live test suite for the extension's own features plus the registry sync skill
  ([#27](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/27)).
- Robust `npm run check` on Windows; keep only the live-on-GeoFS test system
  ([#28](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/28)).
- Fix the markers toggle on live GeoFS and a launch-mode stall
  ([#29](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/29)).
- Live test suite and dynamic-loop hardening: mission e2e, run completeness,
  live bug fixes
  ([#30](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/30)).
- Live suite hardening: wedge elimination, fuel-baseline fix, matrix retries
  ([#32](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/32)).
- Target the official GeoFS v4 in 0.8.2
  ([#33](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/33)).
- Promote `dev` (official GeoFS v4) to `master`
  ([#34](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/34)).

## [0.8.1] - 2026-12-11

- Prepare the Flight Assistant for the GeoFS beta v4
  ([#18](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/18)).
- Harden the career and transport mission flows
  ([#19](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/19)).
- Add CI and userscript release automation
  ([#20](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/20)).
- Implement the core application modules and enhance CI for GeoFS beta v4
  ([#23](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/23)).

## [0.8.0] - 2026-03-06

- Aircraft markers, fuel and radar instrument systems
  ([#5](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/5)).
- Update the match URL for GeoFS 3.9
  ([#10](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/10)).

## [0.7.13] - 2024-03-06

- Fix issues
  ([#4](https://github.com/Ferhatduran55/geofs-experimental-fi/pull/4)).

[Unreleased]: https://github.com/Ferhatduran55/geofs-experimental-fi/compare/v0.8.2...HEAD
[0.8.2]: https://github.com/Ferhatduran55/geofs-experimental-fi/compare/v0.8.1...v0.8.2
[0.8.1]: https://github.com/Ferhatduran55/geofs-experimental-fi/compare/v0.8.0...v0.8.1
[0.8.0]: https://github.com/Ferhatduran55/geofs-experimental-fi/compare/v0.7.13...v0.8.0
[0.7.13]: https://github.com/Ferhatduran55/geofs-experimental-fi/compare/v0.7.8...v0.7.13
