import Logger from "../../shared/Logger";
import type { IEventBus } from "../../core/types";
import {
  calculateDistanceNmPrecise,
  calculateGreatCircleNm,
  findNearestAirport,
  findNearestGroundElevationFt,
} from "./AirportDatabase";

const log = Logger.create("FlightStateMachine");

export enum FlightState {
  PARKED = "PARKED",
  TAXI = "TAXI",
  TAKEOFF_ROLL = "TAKEOFF_ROLL",
  LIFTOFF_PENDING = "LIFTOFF_PENDING",
  AIRBORNE_CONFIRMED = "AIRBORNE_CONFIRMED",
  IN_FLIGHT = "IN_FLIGHT",
  TOUCHDOWN_PENDING = "TOUCHDOWN_PENDING",
  LANDING_CONFIRMED = "LANDING_CONFIRMED",
}

export interface FlightTrackingData {
  departureIcao: string;
  departureCoords: [number, number, number];
  takeoffTimestamp: number;
  maxGForce: number;
  lastVerticalSpeedFpm: number;
  touchdownVsfpm: number;
  flownDistanceNm: number;
}

export class FlightStateMachine {
  private eventBus: IEventBus;
  private state: FlightState = FlightState.PARKED;

  // Timers & Hysteresis counters
  private airborneTimeMs: number = 0;
  private groundContactTimeMs: number = 0;
  private pendingTouchGoMs: number = 0;
  private pendingBounceMs: number = 0;
  private pendingAirborneMs: number = 0;
  /**
   * Sustained ground-contact time accumulated while airborne. Flicker-tolerant:
   * only reset by a genuinely sustained airborne period (see airborneStreakMs).
   */
  private groundHoldMs: number = 0;
  /** Continuous airborne time since the last ground contact. */
  private airborneStreakMs: number = 0;
  private tracking: FlightTrackingData | null = null;
  private initialLiftoffCoords: [number, number, number] | null = null;
  private lastTrackedLla: [number, number] | null = null;
  /** MSL altitude (ft) observed while the wheels were on the ground. */
  private groundReferenceFt: number | null = null;
  /** MSL altitude (ft) of the local ground taken from the runway registry. */
  private registryGroundReferenceFt: number | null = null;
  /** When the registry lookup was last performed (the registry loads late). */
  private registryGroundLookupAtMs: number = 0;
  /** MSL altitude (ft) at the moment the aircraft left the runway. */
  private liftoffAltitudeFt: number | null = null;

  // Requirements thresholds
  static readonly MIN_TAKEOFF_TIME_MS = 15000;      // 15 seconds continuous airborne
  static readonly MIN_TAKEOFF_DISTANCE_NM = 0.5;    // 0.5 NM from liftoff point
  static readonly MIN_TAKEOFF_ALT_FT = 100;         // 100 ft climbed since liftoff
  static readonly MIN_LANDING_GROUND_TIME_MS = 5000; // 5 seconds continuous ground contact
  static readonly MAX_LANDING_TAXI_SPEED = 25;       // < 25 kts to confirm full stop/landing
  static readonly MIN_TOUCHDOWN_CONTACT_MS = 800;    // ground contact must persist before a touchdown counts
  static readonly MIN_TOUCHANDGO_AIRBORNE_MS = 1500; // sustained airborne before touch-and-go (bounce filter)
  static readonly MIN_TOTAL_FLIGHT_TIME_MS = 45000;  // Minimum 45s flight to record
  static readonly MIN_TOTAL_FLIGHT_DIST_NM = 1.0;    // Minimum 1 NM flown to record
  /**
   * Height above the local ground level that counts as "airborne".
   * GeoFS reports MSL altitude, so a plain MSL threshold is meaningless at
   * high-elevation fields (Denver sits at 5 400 ft): a single physics frame
   * without wheel contact during the takeoff roll looked like a flight.
   */
  static readonly MIN_AIRBORNE_AGL_FT = 80;
  /** Height above ground that is unambiguous — accepted on the first frame. */
  static readonly STRONG_AIRBORNE_AGL_FT = 500;
  /** Sustained airborne time required inside the marginal height band. */
  static readonly MIN_MARGINAL_AIRBORNE_MS = 1000;
  /** Below this speed the aircraft is no longer flying — a real bounce/abort. */
  static readonly MAX_TAKEOFF_BOUNCE_SPEED_KTS = 35;
  /**
   * Sustained ground contact (with flicker tolerance) required before a
   * flight that never met the minimum evidence is aborted back to PARKED.
   * Real GeoFS spawns the aircraft airborne, so the machine latches IN_FLIGHT
   * at spawn and the aircraft then descends and lands — a phantom flight that
   * never met the evidence. The threshold is kept short so the recovery fires
   * promptly once the aircraft is stopped on the ground; it is safe because it
   * only fires when the aircraft is at taxi speed (stopped) AND the flight
   * never met the minimum evidence, so a real landing is never aborted.
   */
  static readonly PHANTOM_ABORT_GROUND_MS = 1500;
  /** How often the runway registry is re-read for the local ground level. */
  static readonly REGISTRY_LOOKUP_INTERVAL_MS = 60000;
  /**
   * Speed above which "wheels off the ground" is a flight, not a runway
   * roll. Used when the local ground level is unknown, so the height above
   * ground cannot be computed.
   */
  static readonly UNAMBIGUOUS_FLIGHT_KIAS = 100;

  constructor(eventBus: IEventBus) {
    this.eventBus = eventBus;
  }

  getState(): FlightState {
    return this.state;
  }

  isAirborne(): boolean {
    return (
      this.state === FlightState.AIRBORNE_CONFIRMED ||
      this.state === FlightState.IN_FLIGHT ||
      this.state === FlightState.TOUCHDOWN_PENDING
    );
  }

  getTrackingData(): FlightTrackingData | null {
    return this.tracking;
  }

  /**
   * Called on every flight tick
   */
  update(tick: {
    deltaTime: number;
    kias: number;
    altitudeFt: number;
    verticalSpeedFpm: number;
    gForce: number;
    groundContact: boolean;
    lla: [number, number, number];
  }): void {
    const { deltaTime, kias, altitudeFt, verticalSpeedFpm, gForce, groundContact, lla } = tick;
    const deltaMs = deltaTime * 1000;

    // Ground reference: the MSL altitude observed with the wheels down is
    // the local terrain height. Every airborne decision is taken relative to
    // it, so high-elevation fields behave exactly like sea-level ones.
    if (groundContact && Number.isFinite(altitudeFt)) {
      this.groundReferenceFt = altitudeFt;
    }
    const groundRefFt = this.resolveGroundReferenceFt(lla);
    // Null means "the local ground level is unknown" — the height above
    // ground cannot be computed, so no altitude-based decision may be taken.
    const altitudeAglFt = groundRefFt === null ? null : altitudeFt - groundRefFt;

    // Track path length at full precision; rounding each frame to 0.1 NM would
    // discard normal sub-0.1-NM movements and leave the distance stuck at zero.
    if (this.tracking) {
      if (!groundContact && kias > 35 && Number.isFinite(lla[0]) && Number.isFinite(lla[1])) {
        if (this.lastTrackedLla) {
          const deltaNm = calculateDistanceNmPrecise(
            this.lastTrackedLla[0],
            this.lastTrackedLla[1],
            lla[0],
            lla[1]
          );
          if (Number.isFinite(deltaNm) && deltaNm > 0 && deltaNm < 5) {
            this.tracking.flownDistanceNm += deltaNm;
          }
        }
        this.lastTrackedLla = [lla[0], lla[1]];
      } else if (groundContact) {
        this.lastTrackedLla = null;
      }
    }

    // Track G-Force and Vertical Speed when in flight
    if (this.tracking && this.isAirborne()) {
      if (gForce > this.tracking.maxGForce) {
        this.tracking.maxGForce = Number(gForce.toFixed(2));
      }
      this.tracking.lastVerticalSpeedFpm = verticalSpeedFpm;
    }

    switch (this.state) {
      case FlightState.PARKED:
        if (!groundContact && kias > 35) {
          // The aircraft was already flying when the state machine saw it
          // (session reconnect / airborne spawn). The gates keep a takeoff
          // roll out of this path:
          //   * a known ground level — 500 ft above it is unambiguous, and
          //     the marginal band still needs sustained airborne evidence;
          //   * an unknown ground level (empty runway registry) — only an
          //     unambiguous flight profile counts, because a high-elevation
          //     runway then looks exactly like an airborne spawn.
          if (altitudeAglFt !== null && altitudeAglFt >= FlightStateMachine.STRONG_AIRBORNE_AGL_FT) {
            this.pendingAirborneMs = 0;
            this.confirmAirborneSpawn(lla);
          } else if (
            altitudeAglFt === null &&
            kias >= FlightStateMachine.UNAMBIGUOUS_FLIGHT_KIAS
          ) {
            // No ground reference available, but the wheels are off the
            // ground at a speed no runway roll ever reaches.
            this.pendingAirborneMs = 0;
            this.confirmAirborneSpawn(lla);
          } else {
            this.pendingAirborneMs += deltaMs;
            const climbing = verticalSpeedFpm > 0;
            const sustained =
              this.pendingAirborneMs >= FlightStateMachine.MIN_MARGINAL_AIRBORNE_MS;
            if (sustained && (altitudeAglFt !== null || climbing)) {
              this.pendingAirborneMs = 0;
              this.confirmAirborneSpawn(lla);
            }
          }
        } else {
          this.pendingAirborneMs = 0;
          if (kias > 5) {
            this.transitionTo(FlightState.TAXI);
          }
        }
        break;

      case FlightState.TAXI:
        if (!groundContact && kias > 35) {
          // The aircraft left the ground without passing the takeoff-roll
          // gate (the state machine joined the roll late, or the extension
          // was enabled mid-departure). Validate the departure instead of
          // declaring an instant takeoff.
          log.info("Airborne state detected in TAXI state. Validating the departure.");
          this.beginLiftoff(lla, altitudeFt);
          this.transitionTo(FlightState.LIFTOFF_PENDING);
        } else if (kias > 35 && groundContact) {
          this.transitionTo(FlightState.TAKEOFF_ROLL);
        } else if (kias <= 1) {
          this.transitionTo(FlightState.PARKED);
        }
        break;

      case FlightState.TAKEOFF_ROLL:
        if (!groundContact && kias > 35) {
          // Liftoff started!
          this.beginLiftoff(lla, altitudeFt);
          this.transitionTo(FlightState.LIFTOFF_PENDING);
        } else if (kias < 20) {
          this.transitionTo(FlightState.TAXI);
        }
        break;

      case FlightState.LIFTOFF_PENDING:
        if (groundContact) {
          // A single frame of wheel contact is physics jitter, not a rejected
          // takeoff: only a sustained contact (or a real speed drop) aborts
          // the climb. Without this filter a one-frame glitch threw the
          // aircraft back to the takeoff roll and the departure was never
          // confirmed.
          this.pendingBounceMs += deltaMs;
          const speedLost = kias < FlightStateMachine.MAX_TAKEOFF_BOUNCE_SPEED_KTS;
          if (this.pendingBounceMs >= FlightStateMachine.MIN_TOUCHDOWN_CONTACT_MS || speedLost) {
            log.info("Bounce/Aborted takeoff detected. Reverting to TAKEOFF_ROLL (Mission preserved).");
            this.airborneTimeMs = 0;
            this.pendingBounceMs = 0;
            this.transitionTo(FlightState.TAKEOFF_ROLL);
          }
          return;
        }
        this.pendingBounceMs = 0;

        this.airborneTimeMs += deltaMs;
        const distFromLiftoff = this.initialLiftoffCoords
          ? calculateGreatCircleNm(this.initialLiftoffCoords[0], this.initialLiftoffCoords[1], lla[0], lla[1])
          : 0;
        // The climb is measured against the altitude at liftoff, not against
        // MSL: at a 5 000 ft field every rolling aircraft satisfies a plain
        // MSL threshold and the takeoff would be "confirmed" while still on
        // the runway.
        const climbedFt =
          this.liftoffAltitudeFt !== null && Number.isFinite(altitudeFt)
            ? altitudeFt - this.liftoffAltitudeFt
            : 0;

        // Check if official takeoff conditions are satisfied
        if (
          this.airborneTimeMs >= FlightStateMachine.MIN_TAKEOFF_TIME_MS &&
          (distFromLiftoff >= FlightStateMachine.MIN_TAKEOFF_DISTANCE_NM ||
            climbedFt >= FlightStateMachine.MIN_TAKEOFF_ALT_FT)
        ) {
          this.handleConfirmedTakeoff(lla);
          this.transitionTo(FlightState.AIRBORNE_CONFIRMED);
        }
        break;

      case FlightState.AIRBORNE_CONFIRMED:
        // Transition to steady IN_FLIGHT
        this.transitionTo(FlightState.IN_FLIGHT);
        break;

      case FlightState.IN_FLIGHT:
        if (groundContact) {
          this.airborneStreakMs = 0;
          this.groundHoldMs += deltaMs;
          // Phantom-flight recovery: a flight that never met the minimum
          // evidence and is now stopped on the ground is a false/aborted
          // flight, not a real landing — return to PARKED instead of staying
          // latched airborne. Must run before the touchdown transition so a
          // flickering ground signal cannot keep the machine stuck in IN_FLIGHT.
          if (this.maybeAbortPhantomFlight(kias, lla)) {
            break;
          }
          // Bounce filter: ground contact must persist before a touchdown
          // counts — runway/physics jitter must not spam touchdown events.
          // The gate uses the flicker-tolerant groundHoldMs accumulator
          // (reset only by a sustained airborne period), not a raw contact
          // counter that a one-frame airborne flicker would reset: on the
          // real page the contact signal flickers at tick level, and a raw
          // counter would never reach the threshold, leaving the machine
          // stuck in IN_FLIGHT instead of reaching the touchdown/landing path.
          if (this.groundHoldMs >= FlightStateMachine.MIN_TOUCHDOWN_CONTACT_MS) {
            this.groundContactTimeMs = 0;
            if (this.tracking) {
              this.tracking.touchdownVsfpm = verticalSpeedFpm;
            }
            log.info(`Touchdown detected! Vertical speed: ${verticalSpeedFpm.toFixed(0)} fpm`);
            this.eventBus.emit("flight:touchdown", {
              isHardLanding: verticalSpeedFpm < -500,
              verticalSpeedFpm,
              gForce,
            });
            this.transitionTo(FlightState.TOUCHDOWN_PENDING);
          }
        } else {
          this.airborneStreakMs += deltaMs;
          if (this.airborneStreakMs >= FlightStateMachine.MIN_MARGINAL_AIRBORNE_MS) {
            this.groundHoldMs = 0;
          }
        }
        break;

      case FlightState.TOUCHDOWN_PENDING:
        if (!groundContact && kias > 35) {
          // Touch-and-go needs SUSTAINED airborne evidence — a single airborne
          // flicker at speed is a runway bounce, not a go-around. This keeps
          // ground jitter from oscillating touchdown/touch-and-go forever.
          this.airborneStreakMs += deltaMs;
          if (this.airborneStreakMs >= FlightStateMachine.MIN_MARGINAL_AIRBORNE_MS) {
            this.groundHoldMs = 0;
          }
          this.pendingTouchGoMs += deltaMs;
          if (this.pendingTouchGoMs >= FlightStateMachine.MIN_TOUCHANDGO_AIRBORNE_MS) {
            log.info("Touch-and-Go detected! Aircraft airborne again. Continuing flight.");
            this.pendingTouchGoMs = 0;
            this.groundContactTimeMs = 0;
            this.transitionTo(FlightState.IN_FLIGHT);
          }
          return;
        }
        this.pendingTouchGoMs = 0;

        if (groundContact) {
          this.airborneStreakMs = 0;
          this.groundHoldMs += deltaMs;
          // Abort a phantom/aborted flight before attempting to confirm a
          // landing that the evidence test would reject anyway.
          if (this.maybeAbortPhantomFlight(kias, lla)) {
            break;
          }
          this.groundContactTimeMs += deltaMs;

          // Confirm landing when on ground for 5s and speed < 25 kts
          if (this.groundContactTimeMs >= FlightStateMachine.MIN_LANDING_GROUND_TIME_MS && kias <= FlightStateMachine.MAX_LANDING_TAXI_SPEED) {
            this.handleConfirmedLanding(lla);
            this.transitionTo(FlightState.LANDING_CONFIRMED);
          }
        } else {
          this.airborneStreakMs += deltaMs;
          if (this.airborneStreakMs >= FlightStateMachine.MIN_MARGINAL_AIRBORNE_MS) {
            this.groundHoldMs = 0;
          }
        }
        break;

      case FlightState.LANDING_CONFIRMED:
        // Completed flight, return to TAXI/PARKED for next leg
        this.tracking = null;
        this.lastTrackedLla = null;
        this.transitionTo(kias > 5 ? FlightState.TAXI : FlightState.PARKED);
        break;
    }
  }

  /**
   * The aircraft was already flying when the state machine saw it (session
   * reconnect or airborne spawn): start in-flight tracking right away.
   */
  private confirmAirborneSpawn(lla: [number, number, number]): void {
    log.info("Airborne spawn/reconnect detected in PARKED state. Initializing in-flight tracking.");
    this.handleConfirmedTakeoff(lla);
    this.transitionTo(FlightState.IN_FLIGHT);
  }

  /**
   * Aborts a phantom or aborted flight and returns to PARKED.
   *
   * A real GeoFS session can briefly report an airborne spawn (or a reconnect
   * signal) that settles straight back onto the runway without ever meeting the
   * minimum flight evidence (45 s or 1 NM). The machine then latches IN_FLIGHT
   * and — because the ground-contact signal flickers, or the too-short "flight"
   * fails the landing evidence test — never recovers, reporting a false
   * IN_FLIGHT while the aircraft sits on the ground.
   *
   * This guard fires only when the aircraft is demonstrably stopped on the
   * ground (sustained, flicker-tolerant contact with kias at or below the taxi
   * speed) AND the flight never met the minimum evidence. The evidence test is
   * identical to {@link handleConfirmedLanding}, so a real flight (which has
   * the time or distance) is never aborted. No landing event is emitted: a
   * phantom flight never counted.
   *
   * @returns true when the flight was aborted (caller should stop processing).
   */
  private maybeAbortPhantomFlight(kias: number, lla: [number, number, number]): boolean {
    if (!this.tracking) return false;
    if (kias > FlightStateMachine.MAX_LANDING_TAXI_SPEED) return false;
    if (this.groundHoldMs < FlightStateMachine.PHANTOM_ABORT_GROUND_MS) return false;

    const elapsedMs = Date.now() - this.tracking.takeoffTimestamp;
    const directDistanceNm = calculateGreatCircleNm(
      this.tracking.departureCoords[0],
      this.tracking.departureCoords[1],
      lla[0],
      lla[1]
    );
    const flownDistanceNm = Math.max(directDistanceNm, this.tracking.flownDistanceNm);
    if (
      elapsedMs >= FlightStateMachine.MIN_TOTAL_FLIGHT_TIME_MS ||
      flownDistanceNm >= FlightStateMachine.MIN_TOTAL_FLIGHT_DIST_NM
    ) {
      // Genuine flight evidence exists — let the normal landing confirmation run.
      return false;
    }

    log.warn(
      `Phantom/aborted flight: aircraft stopped on the ground with insufficient evidence (${(elapsedMs / 1000).toFixed(0)}s, ${flownDistanceNm.toFixed(2)} NM). Returning to PARKED.`
    );
    this.tracking = null;
    this.lastTrackedLla = null;
    this.initialLiftoffCoords = null;
    this.liftoffAltitudeFt = null;
    this.pendingTouchGoMs = 0;
    this.pendingBounceMs = 0;
    this.pendingAirborneMs = 0;
    this.groundContactTimeMs = 0;
    this.groundHoldMs = 0;
    this.airborneStreakMs = 0;
    this.transitionTo(kias > 5 ? FlightState.TAXI : FlightState.PARKED);
    return true;
  }

  /**
   * Starts the liftoff bookkeeping shared by the takeoff-roll and the
   * late-join taxi path.
   */
  private beginLiftoff(lla: [number, number, number], altitudeFt: number): void {
    this.airborneTimeMs = 0;
    this.pendingBounceMs = 0;
    this.initialLiftoffCoords = [lla[0], lla[1], lla[2]];
    this.liftoffAltitudeFt = Number.isFinite(altitudeFt) ? altitudeFt : null;
  }

  /**
   * Height (ft MSL) of the ground the aircraft is flying over, or null when
   * the local ground level is unknown.
   *
   * The wheels-on altitude is authoritative; before the first ground contact
   * the nearest known airfield elevation is used as a stand-in. When neither
   * is available the honest answer is "unknown" — pretending the terrain
   * sits at sea level turns a high-elevation field into a false takeoff.
   */
  private resolveGroundReferenceFt(lla: [number, number, number]): number | null {
    if (this.groundReferenceFt !== null && Number.isFinite(this.groundReferenceFt)) {
      return this.groundReferenceFt;
    }
    // The runway registry is populated asynchronously by GeoFS, so the
    // lookup is retried from time to time — but never on every tick: the
    // scan walks the whole runway collection.
    const now = Date.now();
    if (now - this.registryGroundLookupAtMs > FlightStateMachine.REGISTRY_LOOKUP_INTERVAL_MS) {
      this.registryGroundLookupAtMs = now;
      try {
        this.registryGroundReferenceFt = findNearestGroundElevationFt(lla[0], lla[1]);
      } catch {
        this.registryGroundReferenceFt = null;
      }
    }
    if (
      this.registryGroundReferenceFt !== null &&
      Number.isFinite(this.registryGroundReferenceFt)
    ) {
      return this.registryGroundReferenceFt;
    }
    return null;
  }

  private handleConfirmedTakeoff(lla: [number, number, number]): void {
    const originAp = findNearestAirport(lla[0], lla[1]);
    const now = Date.now();

    // If an active career mission is in progress, anchor departure to mission origin
    const careerModule = (typeof unsafeWindow !== "undefined" ? (unsafeWindow as any) : (globalThis as any))?.__efiCareerModule;
    const activeOrigin = careerModule?.currentMission?.originIcao;
    const depIcao = activeOrigin && activeOrigin !== "ORIG" ? activeOrigin : originAp.icao;

    this.tracking = {
      departureIcao: depIcao,
      departureCoords: [lla[0], lla[1], lla[2]],
      takeoffTimestamp: now,
      maxGForce: 1.0,
      lastVerticalSpeedFpm: 0,
      touchdownVsfpm: 0,
      flownDistanceNm: 0,
    };
    this.lastTrackedLla = Number.isFinite(lla[0]) && Number.isFinite(lla[1]) ? [lla[0], lla[1]] : null;
    this.liftoffAltitudeFt = null;
    this.pendingBounceMs = 0;

    log.info(`Official Takeoff Confirmed from ${depIcao} (${originAp.name || depIcao})`);
    this.eventBus.emit("flight:takeoff", {
      airportIcao: depIcao,
      coordinates: [lla[0], lla[1], lla[2]],
      timestamp: now,
    });
  }

  private handleConfirmedLanding(lla: [number, number, number]): void {
    if (!this.tracking) return;

    const arrivalAp = findNearestAirport(lla[0], lla[1]);
    const now = Date.now();
    const flightDurationMs = now - this.tracking.takeoffTimestamp;
    const directDistanceNm = calculateGreatCircleNm(
      this.tracking.departureCoords[0],
      this.tracking.departureCoords[1],
      lla[0],
      lla[1]
    );
    const flownDistanceNm = Math.max(directDistanceNm, this.tracking.flownDistanceNm);

    // Anti-Glitch Validation: Must be at least 45s or 1.0 NM
    if (
      flightDurationMs < FlightStateMachine.MIN_TOTAL_FLIGHT_TIME_MS &&
      flownDistanceNm < FlightStateMachine.MIN_TOTAL_FLIGHT_DIST_NM
    ) {
      log.warn(`Flight too short to record (${(flightDurationMs / 1000).toFixed(0)}s, ${flownDistanceNm} NM). Skipping.`);
      return;
    }

    log.info(
      `Official Landing Confirmed at ${arrivalAp.icao} (${arrivalAp.name}). Duration: ${(flightDurationMs / 60000).toFixed(1)}m, Distance: ${flownDistanceNm} NM`
    );

    this.eventBus.emit("flight:landed", {
      airportIcao: arrivalAp.icao,
      coordinates: [lla[0], lla[1], lla[2]],
      departureIcao: this.tracking.departureIcao,
      departureCoords: this.tracking.departureCoords,
      timestamp: now,
      flightDurationMs,
      flownDistanceNm,
      maxGForce: this.tracking.maxGForce,
      touchdownVsfpm: this.tracking.touchdownVsfpm,
    });
  }

  private transitionTo(newState: FlightState): void {
    if (this.state !== newState) {
      log.debug(`FlightState: ${this.state} → ${newState}`);
      this.state = newState;
    }
  }

  reset(): void {
    this.state = FlightState.PARKED;
    this.airborneTimeMs = 0;
    this.groundContactTimeMs = 0;
    this.pendingTouchGoMs = 0;
    this.pendingBounceMs = 0;
    this.pendingAirborneMs = 0;
    this.groundHoldMs = 0;
    this.airborneStreakMs = 0;
    this.tracking = null;
    this.initialLiftoffCoords = null;
    this.lastTrackedLla = null;
    this.groundReferenceFt = null;
    this.registryGroundReferenceFt = null;
    this.registryGroundLookupAtMs = 0;
    this.liftoffAltitudeFt = null;
  }
}
