import { describe, expect, it } from "vitest";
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

function makeStubDeps(overrides: any = {}) {
  const calls: string[] = [];
  const record = (name: string) => (..._args: unknown[]) => {
    calls.push(name);
    return true;
  };
  const geofs: any = {
    camera: {
      cycle: record("geofs.camera.cycle"),
      setFOV: record("geofs.camera.setFOV"),
      reset: record("geofs.camera.reset"),
      setToNeutral: record("geofs.camera.setToNeutral"),
      setOffsets: record("geofs.camera.setOffsets"),
    },
    api: { getFOV: () => 60, viewer: { render: record("geofs.api.viewer.render") } },
    nav: {
      units: { nav1: {}, nav2: {} },
      getNavaid: () => ({ icao: "TP", ident: "TP" }),
      computeBearingToNavaid: () => 90,
      setHDG: record("geofs.nav.setHDG"),
      setOBS: record("geofs.nav.setOBS"),
      generateGPSFIXNavaid: () => ({ name: "TPFIX" }),
      addGPSFIX: () => ({ name: "TPFIX2" }),
    },
    radio: {
      units: { com1: {}, com2: {}, nav1: {}, nav2: {} },
      tuneCOMFrequency: record("geofs.radio.tuneCOMFrequency"),
      displayCOMFrequency: record("geofs.radio.displayCOMFrequency"),
      isCOMOn: () => true,
      toggleCOM: record("geofs.radio.toggleCOM"),
      tuneNAVFrequency: record("geofs.radio.tuneNAVFrequency"),
      displayNAVFrequency: record("geofs.radio.displayNAVFrequency"),
      displayOBS: record("geofs.radio.displayOBS"),
      startIdent: record("geofs.radio.startIdent"),
      stopIdent: record("geofs.radio.stopIdent"),
    },
    autopilot: {
      turnOn: record("geofs.autopilot.turnOn"),
      setMode: record("geofs.autopilot.setMode"),
      setAltitude: record("geofs.autopilot.setAltitude"),
      setVerticalSpeed: record("geofs.autopilot.setVerticalSpeed"),
      setSpeed: record("geofs.autopilot.setSpeed"),
      setSpeedMode: record("geofs.autopilot.setSpeedMode"),
      setCourse: record("geofs.autopilot.setCourse"),
      resetPIDs: record("geofs.autopilot.resetPIDs"),
      turnOff: record("geofs.autopilot.turnOff"),
    },
    ATC: {
      getSpeechInventory: () => ({ reportAltitude: "report {alt}" }),
      fAlt: (v: number) => "ALT " + v,
      fHeading: (v: number) => "HDG " + v,
      fSpeed: (v: number) => "SPD " + v,
      fRunway: (v: string) => "RWY " + v,
      fFrequency: (v: number) => "FREQ " + v,
      fWind: () => "WIND",
      fCallsign: () => "CS",
      compose: () => ["part"],
      buildMessage: () => ({ text: "msg" }),
      surfaceWind: () => ({ speed: 2 }),
    },
    fx: {
      atmosphere: {},
      cloudManager: { setCloudsBrightness: record("geofs.fx.cloudManager.setCloudsBrightness") },
    },
    flightPlan: {
      addFixAsWaypoint: record("geofs.flightPlan.addFixAsWaypoint"),
      export: () => "PLAN",
      refreshWaypoints: record("geofs.flightPlan.refreshWaypoints"),
      clear: record("geofs.flightPlan.clear"),
    },
    runways: {
      getNearestRunway: () => ({ name: "28L" }),
      getNearRunways: () => [],
    },
    utils: {
      knotsToMach: (x: number) => x / 600,
      machToKnots: (x: number) => x * 600,
      msToMach: (x: number) => x / 300,
      machToMs: (x: number) => x * 300,
      machToIAS: (x: number) => x * 600,
      IAStoMach: (x: number) => x / 600,
      IASToTAS: (x: number) => x * 1.1,
      TASToIAS: (x: number) => x / 1.1,
      displayAltitude: (x: number) => String(x),
      parseAltitude: (x: string) => Number(x),
      llaDistanceInMeters: () => 1000,
      bearingBetweenLocations: () => 45,
      llaDistanceInMeters3D: () => 1500,
    },
    aircraft: { instance: { startEngines: record("geofs.aircraft.instance.startEngines") } },
    map: {
      setTooltipVisibility: record("geofs.map.setTooltipVisibility"),
      showWeather: record("geofs.map.showWeather"),
      hideWeather: record("geofs.map.hideWeather"),
    },
    utilsAlias: null,
  };
  // climb-friendly telemetry: altitude grows on every read
  let alt = 1000;
  const deps: any = {
    meta: { geofsVersion: 4 },
    geofs,
    controls: {
      setEngineThrottles: record("controls.setEngineThrottles"),
      trimUp: record("controls.trimUp"),
      trimDown: record("controls.trimDown"),
    },
    weather: {
      setWindIndicatorVisibility: record("weather.setWindIndicatorVisibility"),
      getThermalStrength: () => 1,
      getLocalThermal: () => [0, 0, 0],
      getSunOcclusion: () => 1,
      setThermals: record("weather.setThermals"),
      refresh: record("weather.refresh"),
    },
    instruments: {
      setOpacity: record("instruments.setOpacity"),
      update: record("instruments.update"),
    },
    multiplayer: { getServerTime: () => 123 },
    flight: { start: record("flight.start") },
    now: () => Date.now(),
    wait: () => Promise.resolve(),
    timeout: () => new Promise<void>(() => undefined),
    readTelemetry: () => {
      alt += 200;
      return {
        lat: 41,
        lon: 29,
        altitudeFt: alt,
        headingDeg: 270,
        pitchDeg: 5,
        rollDeg: 0,
        ias: 70,
        verticalSpeedFpm: 500,
        relativeAltitudeFt: alt - 1000,
        groundContact: false,
        crashed: false,
      };
    },
    captureFrame: async () => "data:image/png;base64,FRAME",
  };
  deps.__calls = calls;
  return Object.assign(deps, overrides);
}

describe("GeoFS Test Pilot — scenario registry", () => {
  it("defines unique, well-formed scenarios with steps and function coverage", () => {
    expect(pilot.SCENARIOS.length).toBeGreaterThanOrEqual(8);
    const ids = new Set<string>();
    for (const scenario of pilot.SCENARIOS) {
      expect(ids.has(scenario.id)).toBe(false);
      ids.add(scenario.id);
      expect(scenario.title.length).toBeGreaterThan(3);
      expect(scenario.timeoutMs).toBeGreaterThan(1000);
      expect(scenario.functions.length).toBeGreaterThan(0);
      expect(scenario.steps.length).toBeGreaterThan(0);
      for (const step of scenario.steps) {
        expect(step.name.length).toBeGreaterThan(0);
        expect(typeof step.run).toBe("function");
      }
    }
  });

  it("declares functions only in known groups and spans the API surface", () => {
    const coveredGroups = new Set<string>();
    for (const scenario of pilot.SCENARIOS) {
      expect(pilot.GROUPS).toContain(scenario.group);
      for (const fn of scenario.functions) {
        const group = pilot.groupOf(fn);
        expect(pilot.GROUPS).toContain(group);
        coveredGroups.add(group);
      }
    }
    // the kits must exercise most function families on the simulator
    expect(coveredGroups.size).toBeGreaterThanOrEqual(10);
    expect(coveredGroups.has("autopilot")).toBe(true);
    expect(coveredGroups.has("radio")).toBe(true);
    expect(coveredGroups.has("controls")).toBe(true);
    expect(coveredGroups.has("flightPlan")).toBe(true);
  });
});

describe("GeoFS Test Pilot — pilot math", () => {
  it("clamps and wraps headings", () => {
    expect(pilot.clamp(5, 0, 1)).toBe(1);
    expect(pilot.clamp(-5, 0, 1)).toBe(0);
    expect(pilot.headingDelta(10, 350)).toBe(20);
    expect(pilot.headingDelta(350, 10)).toBe(-20);
    expect(pilot.headingDelta(180, 0)).toBe(-180);
    expect(pilot.headingDelta(90, 90)).toBe(0);
  });

  it("pidStep responds in the right direction and bounds its integrator", () => {
    const step = pilot.pidStep(null, 10, 0.1, 1, 0.1, 0, -2, 2);
    expect(step.output).toBeGreaterThan(0);
    expect(step.output).toBeLessThanOrEqual(2);
    const big = pilot.pidStep({ integral: 0, prevError: 0 }, 1e6, 5, 1, 1, 0, -2, 2);
    expect(big.output).toBe(-2 + 4); // clamped at max
    expect(big.output).toBe(2);
  });

  it("pilotCommands rolls toward the target heading and pitches toward the target altitude", () => {
    const telemetry = {
      headingDeg: 180,
      pitchDeg: 0,
      rollDeg: 0,
      altitudeFt: 1000,
      verticalSpeedFpm: 0,
      ias: 100,
    };
    const cmds = pilot.pilotCommands({ headingDeg: 270, altitudeFt: 2000 }, telemetry, null, 0.1);
    expect(cmds.roll).toBeGreaterThan(0); // turn right toward 270
    expect(cmds.pitch).toBeGreaterThan(0); // climb toward 2000
  });

  it("pickUnitId discovers live radio unit ids and returns null without maps", () => {
    const deps = {
      geofs: {
        radio: { units: { COM1: {}, NAV2: {} } },
        nav: { units: { adf1: {} } },
      },
    };
    expect(pilot.pickUnitId(deps, "com")).toBe("COM1");
    expect(pilot.pickUnitId(deps, "nav")).toBe("NAV2");
    expect(pilot.pickUnitId({ geofs: {} }, "nav")).toBeNull();
  });

  it("readTelemetryFrom maps an aircraft instance defensively", () => {
    const snap = pilot.readTelemetryFrom({
      llaLocation: [41, 29, 304.8],
      htr: [270, 0.1, -0.05],
      trueAirSpeed: 60,
      verticalSpeed: 2.5,
      relativeAltitude: 100,
      groundContact: false,
      crashed: false,
    });
    expect(snap.headingDeg).toBe(270);
    expect(snap.altitudeFt).toBeCloseTo(1000, 0);
    expect(snap.verticalSpeedFpm).toBeCloseTo(492, 0);
    expect(pilot.readTelemetryFrom(null)).toBeNull();
    expect(pilot.readTelemetryFrom({})).not.toBeNull();
  });
});

describe("GeoFS Test Pilot — coverage accounting", () => {
  it("records calls and summarizes per group and totals", () => {
    const coverage: any = {};
    pilot.recordExercise(coverage, "geofs.autopilot.turnOn", "ok", 2);
    pilot.recordExercise(coverage, "geofs.autopilot.turnOn", "ok", 3);
    pilot.recordExercise(coverage, "controls.setEngineThrottles", "throw", 1);
    pilot.recordExercise(coverage, "radio.tuneCOMFrequency", "missing", 0);
    expect(coverage["geofs.autopilot.turnOn"]).toEqual({
      ok: 2,
      throw: 0,
      missing: 0,
      lastError: null,
      ms: 5,
    });
    const summary = pilot.summarizeCoverage(coverage);
    expect(summary.totals).toEqual({ exercised: 1, throwing: 1, missing: 1 });
    expect(summary.byGroup.autopilot.exercised).toBe(1);
    // top-level radio.* resolves to the geofs.radio group
    expect(summary.byGroup.radio.missing).toBe(1);
  });

  it("summarizes scenario statuses into a report", () => {
    const report = pilot.createReport({ geofsVersion: 4 });
    report.scenarios = [
      { status: "pass" },
      { status: "warn" },
      { status: "fail" },
      { status: "skip" },
      { status: "pass" },
    ];
    const summary = pilot.summarizeReport(report);
    expect(summary).toEqual({ pass: 2, warn: 1, fail: 1, skip: 1, total: 5 });
    expect(report.coverageSummary).toBeTruthy();
    expect(report.meta.geofsVersion).toBe(4);
  });
});

describe("GeoFS Test Pilot — scenario executor against stub simulator APIs", () => {
  it("runs every scenario against stubs and exercises declared functions", async () => {
    const deps = makeStubDeps();
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ frames: true });
    expect(report.scenarios).toHaveLength(pilot.SCENARIOS.length);
    expect(report.finishedAt).toBeTruthy();
    expect(report.summary.total).toBe(pilot.SCENARIOS.length);
    // stub APIs should exercise most calls without throwing
    expect(report.coverageSummary.totals.exercised).toBeGreaterThanOrEqual(25);
    expect(report.coverage["geofs.autopilot.turnOn"].ok).toBeGreaterThan(0);
    expect(report.coverage["controls.setEngineThrottles"].ok).toBeGreaterThan(0);
    // frames were captured per scenario through the injected capture hook
    expect(report.scenarios.every((s: any) => s.frame === "data:image/png;base64,FRAME")).toBe(true);
  });

  it("records throwing functions and warns the scenario without crashing the run", async () => {
    const deps = makeStubDeps();
    deps.geofs.autopilot.turnOn = () => {
      throw new Error("boom");
    };
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ only: ["autopilot-modes"] });
    expect(report.scenarios).toHaveLength(1);
    expect(report.scenarios[0].status).toBe("warn");
    expect(report.coverage["geofs.autopilot.turnOn"].throw).toBe(1);
    expect(report.coverage["geofs.autopilot.turnOn"].lastError).toContain("boom");
  });

  it("fails a scenario when a step throws, and records the error", async () => {
    const deps = makeStubDeps();
    deps.weather.refresh = () => {
      throw new Error("weather down");
    };
    // the step wraps calls in ctx.call (no throw escapes) — force a raw step failure
    const custom = {
      id: "raw",
      title: "raw step failure",
      group: "weather",
      timeoutMs: 2000,
      functions: ["weather.refresh"],
      steps: [
        {
          name: "bad step",
          run: () => {
            throw new Error("step exploded");
          },
        },
      ],
    };
    const executor = pilot.createExecutor(deps);
    const report = pilot.createReport();
    const result = await executor.runOne(custom, report, {});
    expect(result.status).toBe("fail");
    expect(result.steps[0].error).toContain("step exploded");
  });

  it("times out a hanging step via the injectable timeout", async () => {
    const deps = makeStubDeps();
    deps.timeout = () =>
      new Promise<void>((resolve) => {
        setTimeout(resolve, 5);
      });
    const hanging = {
      id: "hang",
      title: "hanging step",
      group: "api",
      timeoutMs: 5,
      functions: [],
      steps: [{ name: "hang", run: () => new Promise<void>(() => undefined) }],
    };
    const executor = pilot.createExecutor(deps);
    const report = pilot.createReport();
    const result = await executor.runOne(hanging, report, {});
    expect(result.status).toBe("fail");
    expect(result.steps[0].error).toContain("timeout");
  });

  it("records missing functions instead of failing", async () => {
    const deps = makeStubDeps();
    delete deps.geofs.map;
    const executor = pilot.createExecutor(deps);
    const report = await executor.runScenarios({ only: ["instruments-map"] });
    const result = report.scenarios[0];
    expect(["pass", "warn"]).toContain(result.status);
    const missing = Object.keys(report.coverage).filter(
      (k: string) => report.coverage[k].missing > 0
    );
    expect(missing.length).toBeGreaterThan(0);
  });
});
