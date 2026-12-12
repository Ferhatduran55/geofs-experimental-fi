import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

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

function makeStubDeps() {
  // DOM fixture: the real extension mounts these on GeoFS
  document.body.innerHTML = `
    <button id="geofs-efi-button"></button>
    <ul class="geofs-efi-list"><li data-tab="settings"></li><li data-tab="fuel"></li><li data-tab="markers"></li></ul>`;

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

  // fuel module state reacts to flight:tick like the real FuelEngine binding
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

  const states = new Map<string, boolean>();
  const storageData = new Map<string, any>();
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
    ["fuel", mkModule("fuel", { getState: () => ({ ...fuelState }) })],
    ["markers", mkModule("markers", { getSettingsDefinition: () => ({ id: "markers", label: "Aircraft Markers" }) })],
    ["settings", mkModule("settings")],
    ["developer", mkModule("developer")],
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
  const deps: any = {
    meta: { geofsVersion: 4 },
    document,
    flightAssistant: {
      version: "9.9.9",
      core: {
        version: "9.9.9",
        eventBus: bus,
        modules: runner,
        ui: { getTabs: () => [{ id: "settings" }, { id: "fuel" }, { id: "markers" }, { id: "developer" }] },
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
    geofs: { version: 4 },
    controls: { setEngineThrottles: () => undefined },
    now: () => Date.now(),
    wait: (ms: number) => new Promise((r) => setTimeout(r, Math.min(ms, 1))),
    timeout: () => new Promise<void>(() => undefined),
    readTelemetry: () => null,
    captureFrame: async () => "data:image/png;base64,FRAME",
  };
  deps.__captureCalls = captureCalls;
  deps.__bus = bus;
  deps.__fuelState = fuelState;
  return deps;
}

describe("EFI feature scenarios — registry", () => {
  it("targets our extension's features, not GeoFS's own API", () => {
    expect(pilot.SCENARIOS.length).toBeGreaterThanOrEqual(5);
    const ids = new Set<string>();
    for (const scenario of pilot.SCENARIOS) {
      expect(ids.has(scenario.id)).toBe(false);
      ids.add(scenario.id);
      expect(pilot.GROUPS).toContain(scenario.group);
      expect(scenario.timeoutMs).toBeGreaterThan(1000);
      expect(scenario.steps.length).toBeGreaterThan(0);
    }
    for (const expected of ["ui-shell", "fuel-live", "settings-definitions", "session-watchdog", "persistence-keys", "improvements"]) {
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
  });

  it("fails the fuel scenario when the fuel engine ignores flight ticks", async () => {
    // replace the tick listener effect with an inert fuel state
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
});
