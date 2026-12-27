import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EventBus } from "../core/EventBus";
import Modal from "../components/Modal";
import Storage from "../shared/Storage";
import Notify from "../shared/Notify";
import { CareerModule } from "../modules/career/CareerModule";
import { FinancialEngine } from "../modules/career/FinancialEngine";
import { calculateDistanceNm, calculateDistanceNmPrecise, clearRunwayCache } from "../modules/career/AirportDatabase";
import { CustomScenarioEngine, type CustomScenario } from "../modules/career/CustomScenarioEngine";
import { FlightStateMachine } from "../modules/career/FlightStateMachine";
import { TransportEngine, type TransportMission } from "../modules/transport/TransportEngine";
import { AIRCRAFT_TRANSPORT_PRESETS, getAircraftTransportPreset } from "../assets/json/AircraftTransportDefs";
import { MarketEngine } from "../modules/career/MarketEngine";
import SafeFlightLauncher from "../modules/career/SafeFlightLauncher";
import FuelEngine from "../modules/fuel/FuelEngine";

const makeMission = (overrides: Partial<TransportMission> = {}): TransportMission => ({
  id: "mission-test",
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
  ...overrides,
});

const makeCustomScenario = (overrides: Partial<CustomScenario> = {}): CustomScenario => ({
  id: "custom-test",
  name: "Test Charter",
  aircraftId: "5",
  aircraftName: "Embraer Phenom 100",
  originAirport: { icao: "LTFM", lat: 41.2753, lon: 28.7519, elevationFt: 325 },
  destinationAirport: { icao: "LTBA", lat: 40.9769, lon: 28.8146, elevationFt: 163 },
  fuelPercent: 75,
  payload: { type: "passenger", amount: 2, maxCapacity: 2 },
  customReward: 12500,
  createdAt: Date.now(),
  ...overrides,
});

describe("Career system regressions", () => {
  let stored: Record<string, any>;
  let career: CareerModule | null;
  let eventBus: EventBus | null;

  beforeEach(() => {
    stored = {};
    career = null;
    eventBus = null;
    FuelEngine.isActive = false;
    FuelEngine.currentFuelGal = 0;
    Storage.clearCache();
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
    vi.useRealTimers();
    vi.restoreAllMocks();
    delete (globalThis as any).unsafeWindow;
  });

  const initializeCareer = async (mission?: TransportMission) => {
    eventBus = new EventBus();
    career = new CareerModule();
    const core = { version: "test", eventBus } as any;
    await career.init(core);
    if (mission) career.currentMission = mission;
    await career.enable();
    return { career, eventBus };
  };

  it("seeds the active aircraft before the adapter's initial change event", async () => {
    const { career: activeCareer } = await initializeCareer();

    expect(activeCareer.currentAircraftId).toBe(4);
    expect(activeCareer.currentAircraftName).toBe("Unknown Aircraft");
  });

  it("preserves the latest mission snapshot and respects an explicit cleared mission", async () => {
    vi.useFakeTimers();
    const oldMission = makeMission({ cumulativeFlownNm: 2.1, elapsedFlightMs: 60000 });
    const latestMission = makeMission({ cumulativeFlownNm: 12.7, elapsedFlightMs: 720000 });
    stored["career_data"] = { balance: 10000, logbook: {}, currentMission: oldMission };
    stored["career_current_mission"] = latestMission;

    const resumed = new CareerModule();
    await resumed.loadData();
    expect(resumed.currentMission?.cumulativeFlownNm).toBe(12.7);
    expect(resumed.currentMission?.elapsedFlightMs).toBe(720000);

    stored["career_current_mission"] = null;
    const cleared = new CareerModule();
    await cleared.loadData();
    expect(cleared.currentMission).toBeNull();
  });

  it("accumulates sub-0.1-NM flight ticks and persists progress to both career keys", async () => {
    const { career: activeCareer, eventBus: bus } = await initializeCareer(
      makeMission({ destinationAirport: { icao: "DEST", lat: 1, lon: 1, elevationFt: 0 } })
    );
    const emitTick = (lat: number) => bus.emit("flight:tick", {
      deltaTime: 1 / 60,
      kias: 120,
      altitudeFt: 1000,
      verticalSpeedFpm: 0,
      gForce: 1,
      groundContact: false,
      lla: [lat, 0, 100],
    });

    emitTick(0);
    for (let i = 1; i <= 20; i++) emitTick(i * 0.0001);

    expect(activeCareer.currentMission?.cumulativeFlownNm).toBeGreaterThan(0.1);
    expect(activeCareer.currentMission?.elapsedFlightMs).toBeGreaterThan(0);
    expect(stored["career_current_mission"].cumulativeFlownNm).toBeGreaterThan(0.1);
    expect(stored["career_current_mission"].elapsedFlightMs).toBeGreaterThan(0);
    expect(stored["career_data"].currentMission.cumulativeFlownNm).toBeGreaterThan(0.1);
    expect(stored["career_data"].currentMission.elapsedFlightMs).toBeGreaterThan(0);
    expect(calculateDistanceNm(0, 0, 0.0001, 0)).toBe(0);
    expect(calculateDistanceNmPrecise(0, 0, 0.0001, 0)).toBeGreaterThan(0.005);
  });

  it("settles a destination arrival once even when the direct and state-machine paths overlap", async () => {
    const mission = makeMission({
      destinationAirport: { icao: "DEST", lat: 0.01, lon: 0, elevationFt: 0 },
      fixedDistanceNm: 0.6,
    });
    const { career: activeCareer, eventBus: bus } = await initializeCareer(mission);

    bus.emit("flight:tick", {
      deltaTime: 0.1,
      kias: 120,
      altitudeFt: 1000,
      verticalSpeedFpm: 0,
      gForce: 1,
      groundContact: false,
      lla: [0, 0, 100],
    });
    const tracking = (activeCareer as any).stateMachine.getTrackingData();
    tracking.takeoffTimestamp = Date.now() - 60000;

    for (let second = 1; second <= 5; second++) {
      bus.emit("flight:tick", {
        deltaTime: 1,
        kias: 15,
        altitudeFt: 100,
        verticalSpeedFpm: -150,
        gForce: 1,
        groundContact: true,
        lla: [0.01, 0, 100],
      });
    }

    expect(activeCareer.currentMission).toBeNull();
    expect(activeCareer.logbook["4"]).toHaveLength(1);
    expect(activeCareer.logbook["4"][0].arrivalIcao).toBe("DEST");
    expect(Modal.show).toHaveBeenCalledOnce();
  });

  it("marks an overdue contract expired and records the flight once at landing", async () => {
    const mission = makeMission({ timeLimitMs: 1000, elapsedFlightMs: 0 });
    const { career: activeCareer, eventBus: bus } = await initializeCareer(mission);
    const balanceBefore = activeCareer.balance;

    bus.emit("flight:tick", {
      deltaTime: 1.1,
      kias: 120,
      altitudeFt: 1000,
      verticalSpeedFpm: 0,
      gForce: 1,
      groundContact: false,
      lla: [0, 0, 100],
    });

    expect(activeCareer.currentMission?.isExpired).toBe(true);
    expect(activeCareer.logbook["4"]).toBeUndefined();
    expect(Modal.show).toHaveBeenCalledOnce();

    (activeCareer as any).handleLanding({
      airportIcao: "DEST",
      coordinates: [0.01, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 1100,
      flownDistanceNm: 0.6,
      maxGForce: 1,
      touchdownVsfpm: -150,
    });

    expect(activeCareer.currentMission).toBeNull();
    expect(activeCareer.logbook["4"]).toHaveLength(1);
    expect(activeCareer.logbook["4"][0].status).toBe("expired");
    expect(activeCareer.logbook["4"][0].arrivalIcao).toBe("DEST");
    expect(activeCareer.logbook["4"][0].flightDurationHours).toBe("0.00");
    expect(activeCareer.logbook["4"][0].financials).toBeUndefined();
    expect(activeCareer.balance).toBeLessThan(balanceBefore);
    expect(Modal.show).toHaveBeenCalledTimes(2);
  });

  it("records diverted contracts without payout and charges the landing fuel expense", async () => {
    vi.spyOn(MarketEngine, "getCurrentRates").mockReturnValue({
      passengerRatePerNm: 0.45,
      cargoRatePerNm: 0.005,
      fuelRatePerGal: 6,
      baseContractFee: 250,
    });
    const { career: activeCareer } = await initializeCareer(makeMission({ elapsedFlightMs: 600000, cumulativeFlownNm: 900 }));
    const balanceBefore = activeCareer.balance;
    (activeCareer as any).handleLanding({
      airportIcao: "DIVR",
      coordinates: [10, 10, 100],
      departureIcao: "ORIG",
      departureCoords: [0, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 600000,
      flownDistanceNm: 900,
      maxGForce: 1.2,
      touchdownVsfpm: -200,
    });

    expect(activeCareer.logbook["4"][0].status).toBe("diverted");
    expect(activeCareer.logbook["4"][0].fuelCost).toBe(144);
    expect(activeCareer.logbook["4"][0].fixedDistanceNm).toBe(0.6);
    expect(activeCareer.balance).toBe(balanceBefore - 144);
    expect(Modal.show).toHaveBeenCalledOnce();
  });

  it("bills the observed fuel gallons for a completed transport contract", async () => {
    vi.spyOn(MarketEngine, "getCurrentRates").mockReturnValue({
      passengerRatePerNm: 0.45,
      cargoRatePerNm: 0.005,
      fuelRatePerGal: 6,
      baseContractFee: 250,
    });
    FuelEngine.isActive = true;
    FuelEngine.currentFuelGal = 100;
    const { career: activeCareer } = await initializeCareer(makeMission({ elapsedFlightMs: 3600000, cumulativeFlownNm: 0.6 }));
    (activeCareer as any).handleTakeoff({
      airportIcao: "ORIG",
      coordinates: [0, 0, 100],
      timestamp: Date.now(),
    });
    FuelEngine.currentFuelGal = 85;

    (activeCareer as any).handleLanding({
      airportIcao: "DEST",
      coordinates: [0.01, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 3600000,
      flownDistanceNm: 0.6,
      maxGForce: 1.2,
      touchdownVsfpm: -150,
    });

    expect(activeCareer.logbook["4"][0].financials?.burnedFuelGal).toBe(15);
    expect(activeCareer.logbook["4"][0].financials?.fuelCost).toBe(90);
    expect(activeCareer.logbook["4"][0].fuelCost).toBe(90);
    expect(activeCareer.balance).toBe(10000 + activeCareer.logbook["4"][0].financials!.netIncome);
  });

  it("does not settle a fresh contract on the spawn-transition landing", async () => {
    // Accepting a mission then spawning/placing at the origin fires a landing
    // transition before the flight begins — that must never abort the mission.
    const { career: activeCareer } = await initializeCareer(makeMission());
    (activeCareer as any).handleLanding({
      airportIcao: "ORIG",
      coordinates: [0, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 5800,
      flownDistanceNm: 5818,
      maxGForce: 1,
      touchdownVsfpm: -60,
    });

    expect(activeCareer.currentMission).not.toBeNull();
    expect(activeCareer.currentMission!.id).toBe("mission-test");
  });

  it("keeps the original mission fuel baseline when a flight resumes after reload", async () => {
    vi.spyOn(MarketEngine, "getCurrentRates").mockReturnValue({
      passengerRatePerNm: 0.45,
      cargoRatePerNm: 0.005,
      fuelRatePerGal: 6,
      baseContractFee: 250,
    });
    FuelEngine.isActive = true;
    FuelEngine.currentFuelGal = 75;
    const mission = makeMission({ fuelStartGal: 100, elapsedFlightMs: 600000 });
    const { career: activeCareer } = await initializeCareer(mission);

    (activeCareer as any).handleTakeoff({
      airportIcao: "ORIG",
      coordinates: [0, 0, 100],
      timestamp: Date.now(),
    });
    FuelEngine.currentFuelGal = 60;
    (activeCareer as any).handleLanding({
      airportIcao: "DEST",
      coordinates: [0.01, 0, 100],
      timestamp: Date.now(),
      flightDurationMs: 600000,
      flownDistanceNm: 0.6,
      maxGForce: 1.2,
      touchdownVsfpm: -150,
    });

    expect(activeCareer.logbook["4"][0].financials?.burnedFuelGal).toBe(40);
    expect(activeCareer.logbook["4"][0].financials?.fuelCost).toBe(240);
  });

  it("reports actual crash duration and tracked distance in the logbook", async () => {
    const { career: activeCareer, eventBus: bus } = await initializeCareer(makeMission());
    bus.emit("flight:tick", {
      deltaTime: 0.1,
      kias: 120,
      altitudeFt: 1000,
      verticalSpeedFpm: 0,
      gForce: 1,
      groundContact: false,
      lla: [0, 0, 100],
    });
    const tracking = (activeCareer as any).stateMachine.getTrackingData();
    tracking.takeoffTimestamp = Date.now() - 900000;
    tracking.flownDistanceNm = 42.4;
    activeCareer.currentMission!.elapsedFlightMs = 900000;
    (activeCareer as any).handleCrash();

    expect(activeCareer.logbook["4"][0].flightDurationHours).toBe("0.25");
    expect(activeCareer.logbook["4"][0].flownDistanceNm).toBe(42.4);
    expect(activeCareer.logbook["4"][0].status).toBe("crashed");
  });

  it("spares the active mission through the spawn crash-grace window", async () => {
    const { career: activeCareer, eventBus: bus } = await initializeCareer(makeMission());
    const spike = {
      deltaTime: 0.1,
      kias: 120,
      altitudeFt: 1000,
      verticalSpeedFpm: 0,
      gForce: 10,
      groundContact: false,
      lla: [0, 0, 100] as [number, number, number],
    };
    const balanceBefore = activeCareer.getState().balance;

    // Inside the grace window (spawn/model load) the same spike must not
    // count as a crash — that is what killed missions on heavy aircraft.
    activeCareer.armCrashGrace(60000);
    bus.emit("flight:tick", spike);
    expect(activeCareer.currentMission).not.toBeNull();
    expect(activeCareer.getState().balance).toBe(balanceBefore);

    // Once the grace window expires, the same spike must fail the mission.
    (activeCareer as any).crashGraceUntil = 0;
    bus.emit("flight:tick", spike);
    expect(activeCareer.currentMission).toBeNull();
  });
});

describe("Transport dispatch integrity", () => {
  beforeEach(() => {
    clearRunwayCache();
  });

  afterEach(() => {
    vi.restoreAllMocks();
    clearRunwayCache();
    delete (globalThis as any).unsafeWindow;
  });

  it("selects real aircraft IDs from matching transport presets", () => {
    const categories = ["Airliner", "Regional", "Bush / GA", "Cargo", "VIP"] as const;
    for (const category of categories) {
      for (let sample = 0; sample < 100; sample++) {
        const aircraft = TransportEngine.getDynamicAircraftForCategory(category, () => sample / 100);
        expect(aircraft).not.toBeNull();
        const preset = getAircraftTransportPreset(aircraft!.aircraftId);
        expect(preset.category).toBe(category);
        expect(aircraft!.model).toBe(preset.name);
        expect(aircraft!.silhouette).toBe(preset.silhouette);
      }
    }
  });

  it("offers only real destinations that are within each assigned aircraft's range", () => {
    (globalThis as any).unsafeWindow = {
      geofs: {
        runways: {
          runways: [
            { icao: "LTFM", name: "Istanbul Airport", location: [41.2753, 28.7519, 100], heading: 90 },
            { icao: "LTFX", name: "Nearby Field", location: [41.6, 28.7519, 100], heading: 270 },
          ],
        },
      },
    };

    const missions = TransportEngine.generate30MinDeterministicOperations(41.2753, 28.7519, 2500, "1", 1234);
    expect(missions).toHaveLength(12);
    for (const mission of missions) {
      expect(mission.destinationIcao).toBe("LTFX");
      expect(mission.fixedDistanceNm).toBeLessThanOrEqual(
        getAircraftTransportPreset(mission.aircraftId).maxRangeNm
      );
    }
  });

  it("skips cargo offers when the aircraft has no passenger or cargo capacity", () => {
    const testAircraftId = "zero-payload-test";
    AIRCRAFT_TRANSPORT_PRESETS[testAircraftId] = {
      name: "No Payload Test Aircraft",
      category: "Cargo",
      silhouette: "heavy",
      maxPassengers: 0,
      maxCargoKg: 0,
      cruiseSpeedKts: 200,
      maxRangeNm: 500,
      serviceCeilingFt: 20000,
    };
    vi.spyOn(TransportEngine, "getDynamicAircraftForCategory").mockReturnValue({
      aircraftId: testAircraftId,
      model: "No Payload Test Aircraft",
      silhouette: "heavy",
    });
    (globalThis as any).unsafeWindow = {
      geofs: {
        runways: {
          runways: [
            { icao: "LTFM", name: "Istanbul Airport", location: [41.2753, 28.7519, 100], heading: 90 },
            { icao: "LTFX", name: "Nearby Field", location: [41.6, 28.7519, 100], heading: 270 },
          ],
        },
      },
    };

    try {
      expect(TransportEngine.generate30MinDeterministicOperations(41.2753, 28.7519, 2500, "1", 77)).toEqual([]);
    } finally {
      delete AIRCRAFT_TRANSPORT_PRESETS[testAircraftId];
    }
  });

  it("does not invent a fake runway destination when no reachable airfield exists", () => {
    (globalThis as any).unsafeWindow = {
      geofs: {
        runways: {
          runways: [
            { icao: "LTFM", name: "Istanbul Airport", location: [41.2753, 28.7519, 100], heading: 90 },
          ],
        },
      },
    };

    expect(TransportEngine.generate30MinDeterministicOperations(41.2753, 28.7519, 2500, "1", 99)).toEqual([]);
  });
});

describe("Custom scenario safety and financial settlement", () => {
  beforeEach(() => {
    Storage.clearCache();
    vi.spyOn(Storage, "write").mockImplementation(() => undefined);
    vi.spyOn(Storage, "writeAsync").mockResolvedValue(true);
    vi.spyOn(Storage, "read").mockResolvedValue(undefined as any);
    vi.spyOn(Notify, "errorNow").mockImplementation(() => undefined);
    (globalThis as any).unsafeWindow = { __efiCareerModule: { currentMission: null, saveData: vi.fn() } };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    delete (globalThis as any).unsafeWindow;
  });

  it("reports asynchronous custom-scenario storage failures", async () => {
    vi.mocked(Storage.writeAsync).mockResolvedValue(false);

    expect(await CustomScenarioEngine.saveScenario(makeCustomScenario())).toBe(false);
    expect(await CustomScenarioEngine.deleteScenario("custom-test")).toBe(false);
  });

  it("blocks a custom launch from replacing an active contract", async () => {
    (globalThis as any).unsafeWindow.__efiCareerModule.currentMission = makeMission();
    const launchSpy = vi.spyOn(SafeFlightLauncher, "launchFlight");
    const onError = vi.fn();

    const launched = await CustomScenarioEngine.launchCustomScenario(makeCustomScenario(), undefined, onError);

    expect(launched).toBe(false);
    expect(launchSpy).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledOnce();
  });

  it("uses the aircraft's real payload capacity for a valid custom mission", async () => {
    const careerState = (globalThis as any).unsafeWindow.__efiCareerModule;
    vi.spyOn(SafeFlightLauncher, "launchFlight").mockImplementation(async (options) => {
      await options.onSuccess?.();
      return true;
    });

    const launched = await CustomScenarioEngine.launchCustomScenario(makeCustomScenario());

    expect(launched).toBe(true);
    expect(careerState.currentMission.payload.maxCapacity).toBe(5);
    expect(careerState.currentMission.aircraftId).toBe("5");
    expect(careerState.currentMission.category).toBe("VIP");
    expect(careerState.currentMission.expectedDurationMs).toBeGreaterThan(0);
  });

  it("rejects non-integer aircraft IDs before dispatch", async () => {
    const launchSpy = vi.spyOn(SafeFlightLauncher, "launchFlight");
    const invalid = makeCustomScenario({ aircraftId: "5.5" });

    expect(await CustomScenarioEngine.launchCustomScenario(invalid)).toBe(false);
    expect(launchSpy).not.toHaveBeenCalled();
  });

  it("rejects custom payloads that exceed aircraft capacity before dispatch", async () => {
    const launchSpy = vi.spyOn(SafeFlightLauncher, "launchFlight");
    const invalid = makeCustomScenario({
      aircraftId: "1007",
      aircraftName: "Antonov An-225 Mriya",
      payload: { type: "passenger", amount: 1, maxCapacity: 1 },
    });

    expect(await CustomScenarioEngine.launchCustomScenario(invalid)).toBe(false);
    expect(launchSpy).not.toHaveBeenCalled();
  });

  it("keeps zero-revenue settlements finite and assigns a neutral rating", () => {
    const settlement = FinancialEngine.calculateSettlement(
      0,
      0,
      0,
      0,
      0,
      0,
      Number.NaN,
      Number.NaN,
      Number.NaN,
      Number.NaN
    );

    expect(settlement.rating).toBe("C");
    expect(settlement.netIncome).toBe(0);
    expect(Number.isFinite(settlement.grossContractRevenue)).toBe(true);
    expect(Number.isFinite(settlement.totalBonusPenalty)).toBe(true);
    expect(Number.isFinite(settlement.burnedFuelGal)).toBe(true);
  });
});

describe("Flight distance precision", () => {
  it("tracks accumulated path distance from sub-tenth-NM positions", () => {
    const stateMachine = new FlightStateMachine(new EventBus());
    const tick = (lat: number) => stateMachine.update({
      deltaTime: 1 / 60,
      kias: 120,
      altitudeFt: 1000,
      verticalSpeedFpm: 0,
      gForce: 1,
      groundContact: false,
      lla: [lat, 0, 100],
    });

    tick(0);
    for (let i = 1; i <= 20; i++) tick(i * 0.0001);

    expect(stateMachine.getTrackingData()?.flownDistanceNm).toBeGreaterThan(0.1);
  });

});
