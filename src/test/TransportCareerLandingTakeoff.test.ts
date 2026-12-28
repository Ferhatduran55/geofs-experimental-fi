import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EventBus } from "../core/EventBus";
import Modal from "../components/Modal";
import Storage from "../shared/Storage";
import Notify from "../shared/Notify";
import { CareerModule } from "../modules/career/CareerModule";
import { FlightStateMachine, FlightState } from "../modules/career/FlightStateMachine";
import { TransportEngine, type TransportMission } from "../modules/transport/TransportEngine";
import { TransportModule } from "../modules/transport/TransportModule";
import { clearRunwayCache } from "../modules/career/AirportDatabase";
import { MarketEngine } from "../modules/career/MarketEngine";
import { FuelEngine } from "../modules/fuel/FuelEngine";

/**
 * Landing / takeoff control of the transport and career systems.
 *
 * The suite covers the three layers that decide whether a flight counts:
 *   - the algorithms  (FlightStateMachine: liftoff, climb, touchdown, landing)
 *   - the planning    (contract dispatch: origin/destination selection)
 *   - the selection   (which airfield may carry a contract at all)
 */

const makeMission = (overrides: Partial<TransportMission> = {}): TransportMission => ({
  id: "mission-lt",
  category: "Airliner",
  aircraftId: "4",
  aircraftModel: "Boeing 737-800",
  silhouette: "airliner",
  originIcao: "ORIG",
  originAirport: { icao: "ORIG", lat: 0, lon: 0, elevationFt: 0 },
  destinationIcao: "DEST",
  destinationAirport: { icao: "DEST", lat: 0.01, lon: 0, elevationFt: 0 },
  fixedDistanceNm: 0.6,
  initialBearingDeg: 0,
  initialBearingFormatted: "000° (N)",
  payload: { type: "passenger", amount: 1, maxCapacity: 100 },
  grossRevenue: 500,
  ratePerUnitNm: 0.45,
  baseHandlingFee: 250,
  expectedDurationMs: 3600000,
  timeLimitMs: 9000000,
  fuelRequiredPercent: 20,
  recommendedAircraft: "Boeing 737-800",
  isAccepted: true,
  acceptedAt: Date.now(),
  timeSlotIndex: 1,
  cumulativeFlownNm: 0,
  elapsedFlightMs: 0,
  ...overrides,
});

const tick = (overrides: Partial<{
  deltaTime: number;
  kias: number;
  altitudeFt: number;
  verticalSpeedFpm: number;
  gForce: number;
  groundContact: boolean;
  lla: [number, number, number];
}> = {}) => ({
  deltaTime: 0.1,
  kias: 0,
  altitudeFt: 0,
  verticalSpeedFpm: 0,
  gForce: 1,
  groundContact: true,
  lla: [0, 0, 0] as [number, number, number],
  ...overrides,
});

describe("Takeoff control (flight state machine)", () => {
  let bus: EventBus;
  let fsm: FlightStateMachine;
  let takeoffs: number;

  beforeEach(() => {
    clearRunwayCache();
    bus = new EventBus();
    fsm = new FlightStateMachine(bus);
    takeoffs = 0;
    bus.on("flight:takeoff", () => {
      takeoffs += 1;
    });
    // A high-elevation field: Denver sits at ~5 400 ft MSL, so a plain MSL
    // altitude test cannot tell "on the runway" from "in the air".
    (globalThis as any).unsafeWindow = {
      geofs: {
        runways: {
          runways: [
            { icao: "KDEN", name: "Denver Intl", location: [39.8617, -104.6731, 1658], heading: 16 },
          ],
        },
      },
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearRunwayCache();
    delete (globalThis as any).unsafeWindow;
  });

  it("does not declare a takeoff when the wheels bounce on a high-elevation runway", async () => {
    // Rolling at 40 kts with a single frame of lost wheel contact: the
    // aircraft is still on the ground at 5 400 ft MSL.
    fsm.update(tick({ kias: 40, altitudeFt: 5439, groundContact: true, lla: [39.8617, -104.6731, 1658] }));
    expect(fsm.getState()).not.toBe(FlightState.IN_FLIGHT);

    fsm.update(tick({ kias: 40, altitudeFt: 5439, groundContact: false, lla: [39.8617, -104.6731, 1658] }));

    expect(takeoffs).toBe(0);
    expect(fsm.getState()).not.toBe(FlightState.IN_FLIGHT);
    expect(fsm.isAirborne()).toBe(false);
  });

  it("does not declare a takeoff from a single frame when the runway registry is empty", async () => {
    // The registry is empty (GeoFS has not published its runway data yet),
    // so the local ground level is unknown. A single frame without wheel
    // contact at 5 400 ft MSL must not be read as a takeoff: without a
    // ground reference the old sea-level fallback made every high-elevation
    // runway look like an airborne spawn.
    (globalThis as any).unsafeWindow = { geofs: {} };
    clearRunwayCache();

    fsm.update(tick({ kias: 40, altitudeFt: 5439, groundContact: true, lla: [39.8617, -104.6731, 1658] }));
    fsm.update(tick({ kias: 45, altitudeFt: 5439, groundContact: false, lla: [39.8617, -104.6731, 1658] }));

    expect(takeoffs).toBe(0);
    expect(fsm.getState()).not.toBe(FlightState.IN_FLIGHT);
    expect(fsm.isAirborne()).toBe(false);
  });

  it("accepts a genuine airborne reconnect when the runway registry is empty", async () => {
    (globalThis as any).unsafeWindow = { geofs: {} };
    clearRunwayCache();

    // The session reconnects while the aircraft is cruising: an unambiguous
    // flight profile is accepted even without a ground reference.
    fsm.update(tick({ kias: 180, altitudeFt: 2500, groundContact: false, lla: [41.275, 28.751, 2500] }));

    expect(takeoffs).toBe(1);
    expect(fsm.getState()).toBe(FlightState.IN_FLIGHT);
  });

  it("requires a real climb before the takeoff is confirmed", async () => {
    // Takeoff roll and liftoff at Denver.
    fsm.update(tick({ kias: 60, altitudeFt: 5439, lla: [39.8617, -104.6731, 1658] }));
    fsm.update(tick({ kias: 80, altitudeFt: 5445, groundContact: false, lla: [39.8618, -104.6731, 1658] }));
    expect(fsm.getState()).toBe(FlightState.LIFTOFF_PENDING);

    // 20 seconds airborne, but the aircraft never climbs and never travels.
    for (let i = 0; i < 200; i++) {
      fsm.update(tick({ kias: 90, altitudeFt: 5445, groundContact: false, lla: [39.8618, -104.6731, 1658] }));
    }
    expect(takeoffs).toBe(0);
    expect(fsm.getState()).toBe(FlightState.LIFTOFF_PENDING);

    // A 100 ft climb confirms the departure.
    for (let i = 0; i < 200; i++) {
      fsm.update(tick({ kias: 90, altitudeFt: 5560, groundContact: false, lla: [39.8618, -104.6731, 1658] }));
    }
    expect(takeoffs).toBe(1);
    expect(fsm.getState()).toBe(FlightState.IN_FLIGHT);
  });

  it("keeps the departure alive when a single frame reports wheel contact", async () => {
    fsm.update(tick({ kias: 60, altitudeFt: 5439, lla: [39.8617, -104.6731, 1658] }));
    fsm.update(tick({ kias: 80, altitudeFt: 5445, groundContact: false, lla: [39.8618, -104.6731, 1658] }));
    expect(fsm.getState()).toBe(FlightState.LIFTOFF_PENDING);

    // One jitter frame back on the ground at flying speed: the climb continues.
    fsm.update(tick({ kias: 80, altitudeFt: 5445, groundContact: true, lla: [39.8618, -104.6731, 1658] }));
    expect(fsm.getState()).toBe(FlightState.LIFTOFF_PENDING);

    for (let i = 0; i < 200; i++) {
      fsm.update(tick({ kias: 90, altitudeFt: 5560, groundContact: false, lla: [39.8618, -104.6731, 1658] }));
    }
    expect(takeoffs).toBe(1);
  });

  it("aborts a rejected takeoff when the wheels stay on the runway", async () => {
    fsm.update(tick({ kias: 60, altitudeFt: 5439, lla: [39.8617, -104.6731, 1658] }));
    fsm.update(tick({ kias: 80, altitudeFt: 5445, groundContact: false, lla: [39.8618, -104.6731, 1658] }));
    expect(fsm.getState()).toBe(FlightState.LIFTOFF_PENDING);

    // The aircraft settles back onto the runway and stays there.
    for (let i = 0; i < 20; i++) {
      fsm.update(tick({ kias: 70, altitudeFt: 5440, groundContact: true, lla: [39.8618, -104.6731, 1658] }));
    }
    expect(fsm.getState()).toBe(FlightState.TAKEOFF_ROLL);
    expect(takeoffs).toBe(0);
  });

  it("validates the departure when the state machine joins the roll late", async () => {
    // Rolling: PARKED -> TAXI.
    fsm.update(tick({ kias: 20, altitudeFt: 5439, lla: [39.8617, -104.6731, 1658] }));
    expect(fsm.getState()).toBe(FlightState.TAXI);

    // The next frame is already airborne (the takeoff-roll gate was missed):
    // the departure must be validated instead of announced instantly.
    fsm.update(tick({ kias: 90, altitudeFt: 5445, groundContact: false, lla: [39.8618, -104.6731, 1658] }));
    expect(fsm.getState()).toBe(FlightState.LIFTOFF_PENDING);
    expect(takeoffs).toBe(0);

    for (let i = 0; i < 200; i++) {
      fsm.update(tick({ kias: 90, altitudeFt: 5600, groundContact: false, lla: [39.8618, -104.6731, 1658] }));
    }
    expect(takeoffs).toBe(1);
  });
});

describe("Landing control (flight state machine)", () => {
  let bus: EventBus;
  let fsm: FlightStateMachine;
  let touchdowns: number;
  let landings: number;

  beforeEach(() => {
    clearRunwayCache();
    bus = new EventBus();
    fsm = new FlightStateMachine(bus);
    touchdowns = 0;
    landings = 0;
    bus.on("flight:touchdown", () => {
      touchdowns += 1;
    });
    bus.on("flight:landed", () => {
      landings += 1;
    });
    (globalThis as any).unsafeWindow = {
      geofs: {
        runways: {
          runways: [
            { icao: "LTFM", name: "Istanbul", location: [41.2753, 28.7519, 99], heading: 34 },
          ],
        },
      },
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearRunwayCache();
    delete (globalThis as any).unsafeWindow;
  });

  const startAirborne = () => {
    fsm.update(
      tick({ kias: 150, altitudeFt: 3000, groundContact: false, lla: [41.2, 28.7, 900] })
    );
    expect(fsm.getState()).toBe(FlightState.IN_FLIGHT);
  };

  it("ignores a one-frame wheel contact as a touchdown", async () => {
    startAirborne();
    fsm.update(tick({ kias: 120, altitudeFt: 200, groundContact: true, lla: [41.25, 28.7, 60] }));
    expect(touchdowns).toBe(0);
    expect(fsm.getState()).toBe(FlightState.IN_FLIGHT);
  });

  it("confirms the landing only after the aircraft has slowed down", async () => {
    startAirborne();
    for (let i = 0; i < 10; i++) {
      fsm.update(tick({ kias: 60, altitudeFt: 100, verticalSpeedFpm: -120, groundContact: true, lla: [41.25, 28.7, 30] }));
    }
    expect(touchdowns).toBe(1);
    // Still rolling fast: the landing is not confirmed yet.
    expect(landings).toBe(0);
    expect(fsm.getState()).toBe(FlightState.TOUCHDOWN_PENDING);

    let confirmedState: FlightState | null = null;
    for (let i = 0; i < 60; i++) {
      fsm.update(tick({ kias: 15, altitudeFt: 100, groundContact: true, lla: [41.25, 28.7, 30] }));
      if (landings === 1) {
        confirmedState = fsm.getState();
        break;
      }
    }
    expect(landings).toBe(1);
    expect(confirmedState).toBe(FlightState.LANDING_CONFIRMED);
  });

  it("does not record a flight that is too short to be a real flight", async () => {
    startAirborne();
    const tracking = fsm.getTrackingData();
    expect(tracking).not.toBeNull();
    // A one-second hop next to the field: no time, no distance.
    for (let i = 0; i < 20; i++) {
      fsm.update(tick({ kias: 60, altitudeFt: 100, verticalSpeedFpm: -100, groundContact: true, lla: [41.2001, 28.7, 30] }));
    }
    for (let i = 0; i < 60; i++) {
      fsm.update(tick({ kias: 10, altitudeFt: 100, groundContact: true, lla: [41.2001, 28.7, 30] }));
    }
    expect(landings).toBe(0);
  });

  it("aborts a phantom airborne-spawn flight that settles back on the ground", async () => {
    // Real GeoFS can report a brief airborne spawn that settles straight back
    // onto the runway without ever meeting the flight evidence. The machine
    // must recover to PARKED instead of staying latched IN_FLIGHT — the false
    // IN_FLIGHT the live suite caught against the official GeoFS v4.
    startAirborne();
    expect(fsm.getState()).toBe(FlightState.IN_FLIGHT);

    // Wheels on the ground, essentially stopped, no distance and no real
    // flight time: a phantom flight, not a landing.
    for (let i = 0; i < 40; i++) {
      fsm.update(tick({ kias: 5, altitudeFt: 100, groundContact: true, lla: [41.2, 28.7, 30] }));
    }

    expect(landings).toBe(0);
    expect(fsm.getState()).toBe(FlightState.PARKED);
    expect(fsm.isAirborne()).toBe(false);
    expect(fsm.getTrackingData()).toBeNull();
  });

  it("aborts a phantom flight even when the ground-contact signal flickers", async () => {
    startAirborne();
    // Ground contact flickers with short (< 1 s) airborne gaps. The
    // flicker-tolerant accumulator must still reach the abort threshold and
    // recover the machine instead of staying latched airborne.
    for (let i = 0; i < 60; i++) {
      const airborne = i % 5 === 4;
      fsm.update(
        tick({
          kias: airborne ? 40 : 5,
          altitudeFt: 100,
          groundContact: !airborne,
          lla: [41.2, 28.7, 30],
        })
      );
    }

    expect(landings).toBe(0);
    expect(fsm.getState()).toBe(FlightState.PARKED);
    expect(fsm.isAirborne()).toBe(false);
  });

  it("does not abort a real flight that has enough distance evidence", async () => {
    // A genuine (if short) flight with real distance must not be aborted: the
    // evidence test in the recovery guard is identical to the landing test.
    startAirborne();
    // Fly ~3 NM worth of ground position away from the departure point.
    for (let i = 0; i < 60; i++) {
      fsm.update(
        tick({
          kias: i < 20 ? 60 : 10,
          altitudeFt: 100,
          groundContact: true,
          lla: [41.2 + (i * 0.01), 28.7, 30],
        })
      );
    }
    // The landing is confirmed (distance >= 1 NM), never aborted.
    expect(landings).toBe(1);
    expect(fsm.isAirborne()).toBe(false);
    expect(fsm.getTrackingData()).toBeNull();
  });

  it("reaches the landing path despite a flickering ground-contact signal", async () => {
    // On the real page the wheel-contact signal flickers at tick level. The
    // touchdown gate must be flicker-tolerant: a raw contact counter would be
    // reset by each airborne flicker and never reach the threshold, leaving
    // the machine stuck in IN_FLIGHT instead of confirming the landing.
    startAirborne();
    // Give the flight enough distance evidence that the abort guard cannot
    // fire, then descend with flickering ground contact for long enough that
    // the 5 s landing-confirmation contact time still accumulates.
    for (let i = 0; i < 100; i++) {
      const airborne = i % 4 === 3; // every 4th frame loses contact
      fsm.update(
        tick({
          kias: airborne ? 60 : 10,
          altitudeFt: 100,
          groundContact: !airborne,
          lla: [41.2 + (i * 0.01), 28.7, 30],
        })
      );
    }
    // The landing still confirms despite the flicker.
    expect(landings).toBe(1);
    expect(fsm.isAirborne()).toBe(false);
  });
});

describe("Career settlement control", () => {
  let stored: Record<string, any>;
  let career: CareerModule | null;
  let transport: TransportModule | null;

  beforeEach(() => {
    stored = {};
    career = null;
    transport = null;
    FuelEngine.isActive = false;
    FuelEngine.currentFuelGal = 0;
    Storage.clearCache();
    clearRunwayCache();
    vi.spyOn(Storage, "read").mockImplementation(async (key: string, defaultValue?: any) =>
      Object.prototype.hasOwnProperty.call(stored, key) ? stored[key] : defaultValue
    );
    vi.spyOn(Storage, "write").mockImplementation((key: string, value: any) => {
      stored[key] = value;
    });
    vi.spyOn(Storage, "delete").mockImplementation((key: string) => {
      delete stored[key];
      return true;
    });
    vi.spyOn(Modal, "show").mockImplementation(() => undefined);
    vi.spyOn(Notify, "errorNow").mockImplementation(() => undefined);
    vi.spyOn(MarketEngine, "getCurrentRates").mockReturnValue({
      passengerRatePerNm: 0.45,
      cargoRatePerNm: 0.005,
      fuelRatePerGal: 6,
      baseContractFee: 250,
    });
    (globalThis as any).unsafeWindow = {
      geofs: {
        aircraft: { instance: { id: 4, crashed: false, llaLocation: [0, 0, 100] } },
        animation: { values: {} },
      },
      userRecord: { callsign: "TEST" },
    };
  });

  afterEach(async () => {
    if (career?.isEnabled()) await career.disable();
    vi.restoreAllMocks();
    clearRunwayCache();
    delete (globalThis as any).unsafeWindow;
  });

  const initialize = async (
    mission?: TransportMission,
    options: { airborneBeforeContract?: boolean } = {}
  ) => {
    const bus = new EventBus();
    career = new CareerModule();
    await career.init({ version: "test", eventBus: bus } as any);
    transport = new TransportModule();
    await transport.init({ version: "test", eventBus: bus } as any);
    (globalThis as any).unsafeWindow.__efiTransportModule = transport;
    await career.enable();
    if (options.airborneBeforeContract) {
      // The aircraft was already in the air when the contract was accepted.
      bus.emit("flight:tick", {
        deltaTime: 1,
        kias: 150,
        altitudeFt: 3000,
        verticalSpeedFpm: 0,
        gForce: 1,
        groundContact: false,
        lla: [0, 0, 900],
      });
    }
    if (mission) {
      career.currentMission = mission;
      transport.currentMission = mission;
    }
    return { career, transport, bus };
  };

  it("settles the contract after a landing transition fired during the spawn", async () => {
    // Accepting a contract while airborne makes the launcher place the
    // aircraft at the origin: that landing transition must not swallow the
    // real landing at the destination.
    const { career: activeCareer, bus } = await initialize(
      makeMission({
        destinationAirport: { icao: "DEST", lat: 0.9, lon: 0, elevationFt: 0 },
        fixedDistanceNm: 50,
      }),
      { airborneBeforeContract: true }
    );

    bus.emit("flight:landed", {
      airportIcao: "ORIG",
      coordinates: [0, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 5800,
      flownDistanceNm: 5818,
      maxGForce: 1,
      touchdownVsfpm: -60,
    });
    expect(activeCareer.currentMission).not.toBeNull();

    // A bounce on the runway right after the placement reports another
    // landing at the same spot — the very same landing, not a second flight.
    bus.emit("flight:landed", {
      airportIcao: "ORIG",
      coordinates: [0, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 5800,
      flownDistanceNm: 5818,
      maxGForce: 1,
      touchdownVsfpm: -60,
    });

    // The real flight: departure, cruise, arrival at the destination. The
    // state machine never confirmed a departure here (a short hop that did
    // not meet the climb criteria), so nothing but the landing signals may
    // close the contract.
    for (let i = 1; i <= 6; i++) {
      bus.emit("flight:tick", {
        deltaTime: 1,
        kias: 150,
        altitudeFt: 3000,
        verticalSpeedFpm: 0,
        gForce: 1,
        groundContact: false,
        lla: [i * 0.03, 0, 900],
      });
    }
    bus.emit("flight:landed", {
      airportIcao: "DEST",
      coordinates: [0.9, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 600000,
      flownDistanceNm: 50,
      maxGForce: 1.2,
      touchdownVsfpm: -150,
    });

    expect(activeCareer.currentMission).toBeNull();
    expect(activeCareer.logbook["4"][0].arrivalIcao).toBe("DEST");
    expect(activeCareer.logbook["4"][0].status).toBe("completed");
    expect(activeCareer.logbook["4"][0].financials?.netIncome).toBeGreaterThan(0);
  });

  it("does not pay out a contract that was never flown to the destination", async () => {
    // The 1 NM destination rule must apply the same flight-evidence test as
    // the state machine: stopping next to the destination after a one-second
    // hop is not a delivery.
    const { career: activeCareer, bus } = await initialize(
      makeMission({ elapsedFlightMs: 1200, cumulativeFlownNm: 0.05 })
    );
    const balanceBefore = activeCareer.balance;

    for (let i = 0; i < 4; i++) {
      bus.emit("flight:tick", {
        deltaTime: 1,
        kias: 10,
        altitudeFt: 100,
        verticalSpeedFpm: 0,
        gForce: 1,
        groundContact: true,
        lla: [0.01, 0, 100],
      });
    }

    expect(activeCareer.currentMission).not.toBeNull();
    expect(activeCareer.balance).toBe(balanceBefore);
    expect(activeCareer.logbook["4"]).toBeUndefined();
  });

  it("does not pay out a contract that was teleported to the destination", async () => {
    // The state machine's own landing path must apply the same evidence
    // test: jumping to the destination and landing there is not a delivery.
    const { career: activeCareer, bus } = await initialize(
      makeMission({
        elapsedFlightMs: 1200,
        cumulativeFlownNm: 0.05,
        destinationAirport: { icao: "DEST", lat: 0.9, lon: 0, elevationFt: 0 },
        fixedDistanceNm: 50,
      })
    );
    const balanceBefore = activeCareer.balance;

    bus.emit("flight:landed", {
      airportIcao: "DEST",
      coordinates: [0.9, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 1200,
      flownDistanceNm: 50,
      maxGForce: 1,
      touchdownVsfpm: -150,
    });

    expect(activeCareer.currentMission).not.toBeNull();
    expect(activeCareer.balance).toBe(balanceBefore);
    expect(activeCareer.logbook["4"]).toBeUndefined();
  });

  it("settles a flown contract that stops inside the 1 NM destination radius", async () => {
    const { career: activeCareer, bus } = await initialize(
      makeMission({ elapsedFlightMs: 600000, cumulativeFlownNm: 120 })
    );
    const balanceBefore = activeCareer.balance;

    for (let i = 0; i < 4; i++) {
      bus.emit("flight:tick", {
        deltaTime: 1,
        kias: 10,
        altitudeFt: 100,
        verticalSpeedFpm: 0,
        gForce: 1,
        groundContact: true,
        lla: [0.01, 0, 100],
      });
    }

    expect(activeCareer.currentMission).toBeNull();
    expect(activeCareer.balance).toBeGreaterThan(balanceBefore);
    expect(activeCareer.logbook["4"][0].arrivalIcao).toBe("DEST");
  });

  it("records one flight when both landing paths report the same landing", async () => {
    const { career: activeCareer, bus } = await initialize(
      makeMission({ elapsedFlightMs: 600000, cumulativeFlownNm: 120 })
    );

    // State-machine landing first, then the 1 NM destination rule at the very
    // same spot: the second signal is the same landing and must be ignored.
    bus.emit("flight:landed", {
      airportIcao: "DEST",
      coordinates: [0.01, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 600000,
      flownDistanceNm: 120,
      maxGForce: 1.2,
      touchdownVsfpm: -150,
    });
    for (let i = 0; i < 4; i++) {
      bus.emit("flight:tick", {
        deltaTime: 1,
        kias: 10,
        altitudeFt: 100,
        verticalSpeedFpm: 0,
        gForce: 1,
        groundContact: true,
        lla: [0.01, 0, 100],
      });
    }

    expect(activeCareer.logbook["4"]).toHaveLength(1);
  });

  it("closes the dispatch board's mission when the contract is settled", async () => {
    const { career: activeCareer, transport: board, bus } = await initialize(
      makeMission({ elapsedFlightMs: 600000, cumulativeFlownNm: 120 })
    );

    bus.emit("flight:landed", {
      airportIcao: "DEST",
      coordinates: [0.01, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 600000,
      flownDistanceNm: 120,
      maxGForce: 1.2,
      touchdownVsfpm: -150,
    });

    expect(activeCareer.currentMission).toBeNull();
    expect(board!.currentMission).toBeNull();
  });

  it("clears the career contract when the dispatch board aborts it", async () => {
    const { career: activeCareer, transport: board } = await initialize(makeMission());

    board!.abortCurrentMission();

    expect(board!.currentMission).toBeNull();
    expect(activeCareer.currentMission).toBeNull();
  });
});

describe("Dispatch selection (transport engine)", () => {
  beforeEach(() => {
    clearRunwayCache();
    (globalThis as any).unsafeWindow = {
      geofs: {
        aircraft: { instance: { id: 1, llaLocation: [41.2753, 28.7519, 99], definition: { mass: 2500 } } },
      },
    };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearRunwayCache();
    delete (globalThis as any).unsafeWindow;
  });

  it("never offers a destination without a real airport identity", async () => {
    (globalThis as any).unsafeWindow.geofs.initialRunways = [
      [41.9, 28.4, 100, 90],
      [40.5, 29.5, 100, 270],
    ];
    (globalThis as any).unsafeWindow.geofs.runways = {
      runways: [
        { icao: "LTFM", name: "Istanbul Airport", location: [41.2753, 28.7519, 99], heading: 34 },
        { icao: "LTBA", name: "Ataturk", location: [40.9769, 28.8146, 50], heading: 5 },
      ],
    };
    clearRunwayCache();

    const missions = TransportEngine.generate30MinDeterministicOperations(41.2753, 28.7519, 2500, "1", 77);
    expect(missions.length).toBeGreaterThan(0);
    for (const mission of missions) {
      expect(mission.destinationIcao).not.toMatch(/^RWY-/);
      expect(mission.destinationIcao).toBe("LTBA");
      expect(mission.originIcao).toBe("LTFM");
    }
  });

  it("never offers the departure airport as its own destination", async () => {
    (globalThis as any).unsafeWindow.geofs.runways = {
      runways: [
        { icao: "LTFM", name: "Istanbul Airport", location: [41.2753, 28.7519, 99], heading: 34 },
        // A second threshold of the very same airport.
        { icao: "LTFM", name: "Istanbul Airport", location: [41.35, 28.7519, 99], heading: 214 },
        { icao: "LTBA", name: "Ataturk", location: [40.9769, 28.8146, 50], heading: 5 },
      ],
    };
    clearRunwayCache();

    const missions = TransportEngine.generate30MinDeterministicOperations(41.2753, 28.7519, 2500, "1", 31);
    expect(missions.length).toBeGreaterThan(0);
    for (const mission of missions) {
      expect(mission.destinationIcao).not.toBe(mission.originIcao);
      expect(mission.fixedDistanceNm).toBeGreaterThan(TransportEngine.MIN_CONTRACT_DISTANCE_NM);
    }
  });

  it("skips an offer instead of crashing when no aircraft preset exists", async () => {
    vi.spyOn(TransportEngine, "getDynamicAircraftForCategory").mockReturnValue(null);
    (globalThis as any).unsafeWindow.geofs.runways = {
      runways: [
        { icao: "LTFM", name: "Istanbul Airport", location: [41.2753, 28.7519, 99], heading: 34 },
        { icao: "LTBA", name: "Ataturk", location: [40.9769, 28.8146, 50], heading: 5 },
      ],
    };
    clearRunwayCache();

    expect(() =>
      TransportEngine.generate30MinDeterministicOperations(41.2753, 28.7519, 2500, "1", 5)
    ).not.toThrow();
    expect(
      TransportEngine.generate30MinDeterministicOperations(41.2753, 28.7519, 2500, "1", 5)
    ).toEqual([]);
  });
});
