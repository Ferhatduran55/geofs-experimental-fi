import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";
import { evaluateRefuelConditions } from "../modules/fuel/refuelConditions";

interface PilotApi {
  SCENARIOS: Array<{
    id: string;
    title: string;
    group: string;
    timeoutMs: number;
    functions: string[];
    steps: Array<{ name: string; run: (ctx: any) => unknown }>;
  }>;
  GROUPS: string[];
  clamp: (v: number, min: number, max: number) => number;
  headingDelta: (target: number, current: number) => number;
  pidStep: (
    state: any,
    error: number,
    dt: number,
    kp: number,
    ki: number,
    kd: number,
    outMin: number,
    outMax: number
  ) => { output: number; state: { integral: number; prevError: number } };
  pilotCommands: (target: any, telemetry: any, state: any, dt: number) => any;
  pickUnitId: (deps: any, kind: string) => string | null;
  readTelemetryFrom: (instance: any) => any;
  createReport: (meta?: any) => any;
  recordExercise: (coverage: any, path: string, status: string, ms?: number) => any;
  groupOf: (path: string) => string;
  summarizeCoverage: (coverage: any) => any;
  summarizeReport: (report: any) => any;
  createExecutor: (deps: any) => {
    runScenarios: (options?: any) => Promise<any>;
    runOne: (scenario: any, report: any, options?: any) => Promise<any>;
    makeContext: (scenario: any, report: any, options?: any) => any;
  };
  feature: (def: any) => any;
  makeT: (ctx: any) => any;
}

function loadPilot(): PilotApi {
  const src = readFileSync("scripts/geofs-test-pilot.js", "utf8");
  (globalThis as any).__GEOFS_TEST_PILOT_NO_AUTORUN__ = true;
  if (typeof (globalThis as any).window !== "undefined") {
    (globalThis as any).window.__GEOFS_TEST_PILOT_NO_AUTORUN__ = true;
  }
  const moduleShim = { exports: {} as PilotApi };
  const fn = new Function("module", "exports", src + "\nreturn module.exports;");
  return fn(moduleShim, moduleShim.exports) as PilotApi;
}

const pilot = loadPilot();

const EXPECTED_SCENARIO_IDS = [
  "ui-shell",
  "fuel-live",
  "settings-definitions",
  "markers-icons",
  "radar-instrument",
  "config-tabs",
  "career-flight-state",
  "scenario-launch",
  "transport-ops",
  "landing-takeoff-control",
  "mission-transport-e2e",
  "developer-diagnostics",
  "session-watchdog",
  "persistence-keys",
  "improvements",
];

function makeStubDeps() {
  // DOM fixture: what the real extension mounts on GeoFS
  document.body.innerHTML = `
    <button id="geofs-efi-button"></button>
    <ul class="geofs-efi-list"><li data-tab="settings"></li><li data-tab="fuel"></li><li data-tab="markers"></li></ul>
    <div class="geofs-instruments-container"><div class="efi-radar-screen"><div class="efi-radar-sweep-line"></div><div class="efi-radar-blips"></div></div></div>`;

  const listeners = new Map<string, Set<(p: any) => void>>();
  const bus = {
    on(event: string, cb: (p: any) => void) {
      if (!listeners.has(event)) listeners.set(event, new Set());
      listeners.get(event)!.add(cb);
      return () => listeners.get(event)!.delete(cb);
    },
    off(event: string, cb: (p: any) => void) {
      listeners.get(event)?.delete(cb);
    },
    emit(event: string, payload: any) {
      listeners.get(event)?.forEach((cb) => cb(payload));
    },
  };

  // ---- fuel module state reacts to flight:tick like the real FuelEngine binding
  const fuelState = {
    isActive: true,
    fuelPercentage: 100,
    currentFuelGal: 50,
    consumptionRateGalPerSec: 0.1,
    lastUpdateTime: 0,
    ticksHandled: 0,
    currentAircraftId: -1,
  };
  bus.on("flight:tick", () => {
    fuelState.lastUpdateTime += 1;
    fuelState.ticksHandled += 1;
    fuelState.fuelPercentage = Math.max(0, fuelState.fuelPercentage - 0.01);
  });
  bus.on("aircraft:changed", (p: any) => {
    fuelState.currentAircraftId = p.id;
  });

  // ---- career flight state machine reacts to airborne ticks
  const careerState = {
    balance: 10000,
    logbookEntries: 2,
    currentMission: null as any,
    availableMissions: 3,
    flightState: "PARKED",
    isAirborne: false,
  };
  let destArrivalTimerMs = 0;
  let lastTrackedLla: [number, number] | null = null;
  bus.on("flight:tick", (t: any) => {
    if (t && t.groundContact === false) {
      careerState.flightState = "IN_FLIGHT";
      careerState.isAirborne = true;
    }
    const m = careerState.currentMission;
    if (!m) {
      destArrivalTimerMs = 0;
      return;
    }
    // mission progress tracking (mirrors updateActiveMissionProgress)
    m.elapsedFlightMs = (m.elapsedFlightMs || 0) + (t && t.deltaTime ? t.deltaTime : 1) * 1000;
    // distance tracking (mirrors the incremental path accumulation)
    if (t && t.groundContact !== true && (t.kias || 0) > 35 && t.lla) {
      const prev = lastTrackedLla;
      if (prev) {
        const R = 3440.065;
        const toRad = (d: number) => (d * Math.PI) / 180;
        const dLat = toRad(t.lla[0] - prev[0]);
        const dLon = toRad(t.lla[1] - prev[1]);
        const a =
          Math.sin(dLat / 2) * Math.sin(dLat / 2) +
          Math.cos(toRad(prev[0])) * Math.cos(toRad(t.lla[0])) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const deltaNm = R * c;
        if (deltaNm > 0 && deltaNm < 5) m.cumulativeFlownNm = (m.cumulativeFlownNm || 0) + deltaNm;
      }
      lastTrackedLla = [t.lla[0], t.lla[1]];
    } else if (t && t.groundContact === true) {
      lastTrackedLla = null;
    }
    // 1 NM destination rule (mirrors checkDirectDestinationArrival)
    if (m.destinationAirport && t && t.lla) {
      const near =
        Math.abs(t.lla[0] - m.destinationAirport.lat) < 0.02 && Math.abs(t.lla[1] - m.destinationAirport.lon) < 0.02;
      const stopped = t.groundContact === true && (t.kias || 0) < 25;
      if (near && stopped) {
        destArrivalTimerMs += (t && t.deltaTime ? t.deltaTime : 1) * 1000;
        if (destArrivalTimerMs >= 3000) {
          careerState.balance += m.grossRevenue || 0;
          careerState.logbookEntries += 1;
          careerState.currentMission = null;
          transportMission = null;
          destArrivalTimerMs = 0;
        }
      } else {
        destArrivalTimerMs = 0;
      }
    }
  });

  let transportMission: any = null;
  const stubOffer = () => ({
    id: "OP-1",
    category: "Airliner",
    aircraftId: 8,
    aircraftModel: "Stub Aircraft",
    silhouette: "airliner",
    originIcao: "LTFM",
    originAirport: { icao: "LTFM", name: "Istanbul Airport", lat: 41.2753, lon: 28.7519, elevationFt: 325 },
    destinationIcao: "LTBA",
    destinationAirport: { icao: "LTBA", name: "Ataturk", lat: 40.9769, lon: 28.8146, elevationFt: 163 },
    fixedDistanceNm: 12,
    initialBearingDeg: 240,
    initialBearingFormatted: "240° (SW)",
    payload: { kind: "passenger", count: 42 },
    grossRevenue: 2500,
    ratePerUnitNm: 0.45,
    baseHandlingFee: 250,
    expectedDurationMs: 900000,
    timeLimitMs: 1800000,
    fuelRequiredPercent: 65,
    recommendedAircraft: "Stub Aircraft",
    isAccepted: false,
    timeSlotIndex: 0,
    cumulativeFlownNm: 0,
    elapsedFlightMs: 0,
  });

  const states = new Map<string, boolean>();
  const storageData = new Map<string, any>();
  const savedScenarios = new Map<string, any>();
  let setupSaved = false;

  const instance = {
    id: 8,
    definition: { mass: 1500, name: "Stub Aircraft" },
    engines: [{ rpm: 0, on: false }],
    llaLocation: [41.25, 29, 304.8],
    brakesOn: false,
    animationValue: { parkingBrake: 0 },
  };

  // Global GeoFS controls object (the fuel gate reads brake state from the
  // aircraft instance, not from `controls`). Mirrors GeoFS's canonical
  // parking-brake setter: toggling flips `aircraft.instance.brakesOn` and the
  // `animationValue.parkingBrake` mirror.
  const controls = {
    setEngineThrottles: () => undefined,
    brakes: 1,
    setters: {
      toggleParkingBrake: {
        set: () => {
          instance.brakesOn = !instance.brakesOn;
          instance.animationValue.parkingBrake = instance.brakesOn ? 1 : 0;
        },
      },
    },
  };

  const mkModule = (id: string, extra: any = {}) => ({
    id,
    name: "module-" + id,
    version: "1.0.0",
    init: () => undefined,
    enable: () => undefined,
    disable: () => undefined,
    ...extra,
  });

  const modules = new Map<string, any>([
    [
      "fuel",
      mkModule("fuel", {
        getState: () => ({
          ...fuelState,
          canRefuel: (() => {
            const c = evaluateRefuelConditions(instance, controls);
            return Object.values(c).every((v) => v === true);
          })(),
          refuelConditions: evaluateRefuelConditions(instance, controls),
        }),
      }),
    ],
    [
      "markers",
      mkModule("markers", {
        getSettingsDefinition: () => ({ id: "markers", label: "Aircraft Markers", description: "x" }),
        getState: () => ({ markersEnabled: true, settings: { selfColor: "#fff" } }),
        getMarker: (key: string) => (globalThis as any).__stubIcons?.[key],
        getGroup: () => "default",
      }),
    ],
    [
      "radar",
      mkModule("radar", {
        getState: () => ({
          isActive: true,
          instrumentName: "efi-radar",
          targetCount: 2,
          sweepAngle: 45,
          settings: { range: 20 },
        }),
      }),
    ],
    [
      "aircraft-config",
      mkModule("aircraft-config", {
        getState: () => ({ capturedAircraftId: 8, definitionCount: 2, engineCount: 1 }),
        restoreDefaults: () => {
          instance.definition.mass = 1500;
          return { definitions: 2, engines: 1 };
        },
        hasSavedSetup: async () => setupSaved,
        saveSetup: async () => {
          setupSaved = true;
          return true;
        },
        deleteSetup: async () => {
          setupSaved = false;
          return true;
        },
      }),
    ],
    ["definitions", mkModule("definitions", { getState: () => ({ tabId: "definitions", enabled: true }) })],
    ["engines", mkModule("engines", { getState: () => ({ tabId: "engines", enabled: true }) })],
    [
      "career",
      mkModule("career", {
        getState: () => ({ ...careerState }),
        saveScenario: async (s: any) => {
          savedScenarios.set(s.id, s);
          return true;
        },
        getSavedScenarios: async () => Array.from(savedScenarios.values()),
        deleteScenario: async (id: string) => {
          savedScenarios.delete(id);
          return true;
        },
        launchScenario: async (s: any) => {
          if (!savedScenarios.has(s.id)) return false;
          careerState.currentMission = {
            id: "custom_" + s.id,
            originIcao: s.originAirport.icao,
            destinationIcao: s.destinationAirport.icao,
          };
          return true;
        },
      }),
    ],
    [
      "transport",
      mkModule("transport", {
        getState: () => ({ currentMission: transportMission }),
        getMissionOffers: () => [stubOffer()],
        acceptMission: (mission: any) => {
          transportMission = { ...mission, isAccepted: true, acceptedAt: Date.now() };
          careerState.currentMission = transportMission;
          storageData.set("career_current_mission", transportMission);
          return transportMission;
        },
        abortCurrentMission: () => {
          transportMission = null;
          careerState.currentMission = null;
          storageData.delete("career_current_mission");
        },
        loadActiveMission: async () => undefined,
      }),
    ],
    [
      "market",
      mkModule("market", {
        getCurrentRates: () => ({
          passengerRatePerNm: 0.45,
          cargoRatePerNm: 0.005,
          fuelRatePerGal: 5.8,
          baseContractFee: 250,
        }),
        getTodaysTrend: () => Array.from({ length: 24 }, (_, hour) => ({ hour, rates: {} })),
        getState: () => ({
          rates: { passengerRatePerNm: 0.45, cargoRatePerNm: 0.005, fuelRatePerGal: 5.8, baseContractFee: 250 },
          trendPoints: 24,
        }),
      }),
    ],
    [
      "developer",
      mkModule("developer", {
        getState: () => ({
          moduleErrors: Object.fromEntries(
            ["aircraft-config", "definitions", "engines", "fuel", "markers", "radar", "career", "transport", "market", "developer", "settings"].map(
              (id) => [id, 0]
            )
          ),
          moduleLogCounts: {},
        }),
        getModuleLogs: () => [],
        clearModuleErrors: () => undefined,
        getModuleErrorCount: () => 0,
      }),
    ],
    ["settings", mkModule("settings", { getState: () => ({ tabId: "settings", enabled: true }) })],
  ]);
  for (const id of modules.keys()) states.set(id, true);

  const runner = {
    get: (id: string) => modules.get(id),
    getAll: () => Array.from(modules.values()),
    isEnabled: (id: string) => states.get(id) ?? false,
    toggle: async (id: string) => {
      states.set(id, !states.get(id));
      storageData.set("module_enabled_" + id, states.get(id));
      return states.get(id);
    },
    enable: async (id: string) => {
      states.set(id, true);
      storageData.set("module_enabled_" + id, true);
      return true;
    },
    disable: async (id: string) => {
      states.set(id, false);
      storageData.set("module_enabled_" + id, false);
      return true;
    },
  };

  const captureCalls: any[] = [];
  const icons: Record<string, any> = { "8": { svg: "stub-8" }, "9": { svg: "stub-9" } };
  (globalThis as any).__stubIcons = icons;

  // mission-flow flight launcher (same contract SafeFlightLauncher exposes live)
  (globalThis as any).__efiSafeFlightLauncher = {
    launchFlight: async (options: any) => {
      bus.emit("aircraft:changed", { id: options.aircraftId, name: "Stub Aircraft", massKg: 1500 });
      fuelState.currentAircraftId = options.aircraftId;
      fuelState.fuelPercentage = options.fuelPercent ?? 80;
      (globalThis as any).__efiInstrumentManager = {
        getActiveInstruments: () => [{ name: "efiFuelGauge", isActive: true, attached: true, indicator: {} }],
      };
      return true;
    },
  };

  const deps: any = {
    meta: { geofsVersion: 4 },
    document,
    instruments: {
      definitions: { "efi-radar": { container: ".geofs-instruments-container" } },
      list: { "efi-radar": { domElement: document.createElement("div") } },
    },
    flightAssistant: {
      version: "9.9.9",
      instance: { icons },
      core: {
        version: "9.9.9",
        eventBus: bus,
        modules: runner,
        ui: {
          getTabs: () =>
            ["settings", "fuel", "markers", "developer", "definitions", "engines", "career"].map((id) => ({
              id,
              title: id,
              icon: () => null,
              render: async () => [],
            })),
        },
      },
      Storage: {
        set: async (k: string, v: any) => {
          storageData.set(k, v);
          return true;
        },
        get: async (k: string) => storageData.get(k),
        remove: async (k: string) => {
          storageData.delete(k);
          return true;
        },
      },
      frameCapture: { capture: async () => ({ ok: true }) },
      captureTestFrame: async (opts: any) => {
        captureCalls.push(opts);
        return {
          ok: true,
          mode: "annotated",
          source: "geofs-efi",
          dataUrl: "data:image/png;base64,AAA",
          banner: ["GeoFS-EFI test frame | stub"],
          regions: [{}, {}, {}, {}],
          warnings: [],
        };
      },
    },
    geofs: { version: 4, aircraft: { instance } },
    controls,
    now: () => Date.now(),
    wait: (ms: number) => new Promise((r) => setTimeout(r, Math.min(ms, 1))),
    timeout: () => new Promise<void>(() => undefined),
    readTelemetry: () => null,
    captureFrame: async () => "data:image/png;base64,FRAME",
  };
  deps.__captureCalls = captureCalls;
  deps.__bus = bus;
  deps.__fuelState = fuelState;
  deps.__careerState = careerState;
  deps.__instance = instance;
  deps.__setSetupSaved = (v: boolean) => {
    setupSaved = v;
  };
  return deps;
}

describe("EFI feature scenarios — registry", () => {
  it("covers every extension module with unique, grouped scenarios", () => {
    expect(pilot.SCENARIOS.length).toBeGreaterThanOrEqual(13);
    const ids = new Set<string>();
    for (const scenario of pilot.SCENARIOS) {
      expect(ids.has(scenario.id)).toBe(false);
      ids.add(scenario.id);
      expect(pilot.GROUPS).toContain(scenario.group);
      expect(scenario.timeoutMs).toBeGreaterThan(1000);
      expect(scenario.steps.length).toBeGreaterThan(0);
    }
    for (const expected of EXPECTED_SCENARIO_IDS) {
      expect(ids.has(expected)).toBe(true);
    }
  });
});

describe("EFI feature scenarios — pilot math (our session driver)", () => {
  it("clamps, wraps headings and drives toward targets", () => {
    expect(pilot.clamp(5, 0, 1)).toBe(1);
    expect(pilot.headingDelta(10, 350)).toBe(20);
    const cmds = pilot.pilotCommands(
      { headingDeg: 270, altitudeFt: 2000 },
      { headingDeg: 180, pitchDeg: 0, rollDeg: 0, altitudeFt: 1000, verticalSpeedFpm: 0, ias: 100 },
      null,
      0.1
    );
    expect(cmds.roll).toBeGreaterThan(0);
    expect(cmds.pitch).toBeGreaterThan(0);
    const snap = pilot.readTelemetryFrom({
      llaLocation: [41, 29, 304.8],
      htr: [270, 0.1, -0.05],
      trueAirSpeed: 60,
      groundContact: false,
    });
    expect(snap.headingDeg).toBe(270);
    expect(pilot.readTelemetryFrom(null)).toBeNull();
  });
});

describe("EFI feature scenarios — executor against a stub extension", () => {
  let deps: any;

  beforeEach(() => {
    deps = makeStubDeps();
  });

  afterEach(() => {
    document.body.innerHTML = "";
    delete (globalThis as any).__stubIcons;
  });

  it("runs every scenario green against the stub extension and captures frames", async () => {
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ frames: true });
    expect(report.scenarios).toHaveLength(pilot.SCENARIOS.length);
    expect(report.summary.fail).toBe(0);
    expect(report.summary.pass).toBe(report.summary.total);
    expect(report.scenarios.every((s: any) => s.frame === "data:image/png;base64,FRAME")).toBe(true);
    const fuel = report.scenarios.find((s: any) => s.id === "fuel-live");
    expect(fuel.notes.join(" ")).toContain("ticks handled 0 → 3");
    const launch = report.scenarios.find((s: any) => s.id === "scenario-launch");
    expect(launch.notes.join(" ")).toContain("mission active and visible");
    const markers = report.scenarios.find((s: any) => s.id === "markers-icons");
    expect(markers.notes.join(" ")).toContain("marker icons registered");
  });

  it("fails the fuel scenario when the fuel engine ignores flight ticks", async () => {
    const inert = { ...deps.__fuelState };
    deps.flightAssistant.core.modules.get = (id: string) =>
      id === "fuel"
        ? { id: "fuel", getState: () => ({ ...inert, lastUpdateTime: 0, ticksHandled: 0, fuelPercentage: 100, currentFuelGal: 50 }), version: "1.0.0", init: () => undefined, enable: () => undefined, disable: () => undefined }
        : undefined;
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ only: ["fuel-live"] });
    expect(report.scenarios[0].status).toBe("fail");
    expect(report.scenarios[0].notes.join(" ")).toContain("did not react");
  });

  it("fails the session watchdog when a module errors during the window", async () => {
    setTimeout(() => deps.__bus.emit("module:error", { moduleId: "fuel", error: new Error("boom") }), 3);
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ only: ["session-watchdog"] });
    expect(report.scenarios[0].status).toBe("fail");
    expect(report.scenarios[0].notes.join(" ")).toContain("module:error");
  });

  it("fails ui-shell when the extension UI is not mounted", async () => {
    document.body.innerHTML = "";
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ only: ["ui-shell"] });
    expect(report.scenarios[0].status).toBe("fail");
    expect(report.scenarios[0].notes.join(" ")).toContain("not mounted");
  });

  it("warns rather than fails when enable-state persistence is absent", async () => {
    deps.flightAssistant.Storage.get = async () => undefined;
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ only: ["persistence-keys"] });
    expect(["pass", "warn"]).toContain(report.scenarios[0].status);
  });

  it("skips the radar DOM check on hosts without instruments.definitions", async () => {
    deps.instruments = undefined;
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ only: ["radar-instrument"] });
    expect(report.scenarios[0].status).toBe("skip");
    expect(report.scenarios[0].notes.join(" ")).toContain("instruments.definitions");
  });

  it("fails scenario-launch when the launcher rejects the scenario", async () => {
    deps.flightAssistant.core.modules.get("career").launchScenario = async () => false;
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ only: ["scenario-launch"] });
    expect(report.scenarios[0].status).toBe("fail");
    expect(report.scenarios[0].notes.join(" ")).toContain("launchScenario rejected");
  });

  it("mutates and restores the definition through restoreDefaults", async () => {
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ only: ["config-tabs"] });
    expect(report.scenarios[0].status).toBe("pass");
    expect(deps.__instance.definition.mass).toBe(1500);
    expect(report.scenarios[0].notes.join(" ")).toContain("restored 2/1");
    expect(report.scenarios[0].notes.join(" ")).toContain("round-trip ok");
  });

  it("registers a new module test with one small feature() block", async () => {
    // this is exactly the authoring workflow for a new module's live test
    const scenario = pilot.feature({
      id: "tmp-authoring",
      title: "Authoring API check",
      group: "authoring",
      steps: {
        "t toolbox works": async (t: any) => {
          await t.ensureEnabled("markers");
          t.expect(t.state("markers").markersEnabled === true, "markers not enabled");
          t.equal(t.module("markers").id, "markers", "module() returned the wrong module");
          t.expect(typeof t.$("#geofs-efi-button") === "object", "t.$ did not query the DOM");
          t.tick();
          t.note("authoring helpers ok");
        },
      },
    });
    try {
      expect(scenario.steps.map((s: any) => s.name)).toEqual(["t toolbox works"]);
      const executor = pilot.createExecutor(deps);
      const report = await executor.runScenarios({ only: ["tmp-authoring"] });
      expect(report.scenarios[0].status).toBe("pass");
      expect(report.scenarios[0].notes.join(" ")).toContain("authoring helpers ok");
    } finally {
      const idx = pilot.SCENARIOS.indexOf(scenario);
      if (idx >= 0) pilot.SCENARIOS.splice(idx, 1);
    }
  });
});
