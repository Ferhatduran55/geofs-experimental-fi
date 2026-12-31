import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

interface CheckResult {
  check: string;
  status: string;
  errors: string[];
  notes: string[];
}
interface AircraftResult {
  id: number;
  name: string;
  status: string;
  checks: CheckResult[];
  errors: string[];
  notes: string[];
}
interface MatrixReport {
  version: string;
  results: AircraftResult[];
  summary: { pass: number; warn: number; fail: number; skip: number; total: number };
}
interface MatrixApi {
  VERSION: string;
  listAircraft: (deps?: any) => Array<{ id: number; name: string }>;
  resolveAircraft: (spec: unknown, deps?: any) => Array<{ id: number; name: string }>;
  switchAircraft: (id: number, geofs: any, options?: any) => Promise<boolean>;
  runOne: (entry: { id: number; name: string }, options?: any, onResult?: (r: AircraftResult) => void) => Promise<AircraftResult>;
  run: (options: any) => Promise<MatrixReport>;
  summarizeReport: (report: any) => { pass: number; warn: number; fail: number; skip: number; total: number };
}

function loadKit(): MatrixApi {
  const src = readFileSync("scripts/geofs-aircraft-matrix.js", "utf8");
  const moduleShim = { exports: {} as MatrixApi };
  const fn = new Function("module", "exports", src + "\nreturn module.exports;");
  return fn(moduleShim, moduleShim.exports) as MatrixApi;
}

const kit = loadKit();

interface FakeWorld {
  deps: any;
  states: {
    capturedId: number;
    defCount: number;
    engCount: number;
    fuelId: number;
    fuelActive: boolean;
    enabled: Record<string, boolean>;
    instruments: string[];
  };
  bus: { on: (ev: string, fn: (p: any) => void) => () => void; emit: (ev: string, p?: any) => void };
  career: () => { flightState: string; isAirborne: boolean };
  emitModuleError: (message: string) => void;
}

function makeFakeWorld(): FakeWorld {
  const listeners = new Map<string, Array<(p: any) => void>>();
  const bus = {
    on(ev: string, fn: (p: any) => void) {
      const arr = listeners.get(ev) || [];
      arr.push(fn);
      listeners.set(ev, arr);
      return () => {
        listeners.set(ev, (listeners.get(ev) || []).filter((f) => f !== fn));
      };
    },
    emit(ev: string, payload?: any) {
      for (const fn of listeners.get(ev) || []) fn(payload);
    },
  };

  const careerState = {
    balance: 10000,
    logbookEntries: 0,
    currentMission: null,
    availableMissions: 1,
    flightState: "PARKED",
    isAirborne: false,
  };
  bus.on("flight:tick", (tick) => {
    if (tick && tick.groundContact === false) {
      careerState.flightState = "IN_FLIGHT";
      careerState.isAirborne = true;
    }
  });

  const states = {
    capturedId: 8,
    defCount: 2,
    engCount: 2,
    fuelId: 8,
    fuelActive: true,
    enabled: {} as Record<string, boolean>,
    instruments: ["efiFuelGauge", "efi-radar"],
  };

  // stable instances so tests can patch getState on a module
  const moduleInstances: Record<string, { getState: () => unknown }> = {
    "aircraft-config": {
      getState: () => ({
        capturedAircraftId: states.capturedId,
        definitionCount: states.defCount,
        engineCount: states.engCount,
      }),
    },
    fuel: {
      getState: () => ({
        isActive: states.fuelActive,
        fuelPercentage: 80,
        currentFuelGal: 40,
        consumptionRateGalPerSec: 0.1,
        lastUpdateTime: 1,
        ticksHandled: 5,
        currentAircraftId: states.fuelId,
      }),
    },
    career: { getState: () => ({ ...careerState }) },
  };
  const modules = {
    get(id: string) {
      return moduleInstances[id];
    },
    isEnabled(id: string) {
      return states.enabled[id] !== false;
    },
  };

  const fa = { core: { eventBus: bus, modules } };

  const list: Record<number, { name: string; mass: number; engines: number; props: number }> = {
    1: { name: "Piper Cub", mass: 500, engines: 1, props: 4 },
    8: { name: "Mock Aircraft", mass: 1500, engines: 2, props: 2 },
    22: { name: "F-16 Fighting Falcon", mass: 8500, engines: 1, props: 5 },
    43: { name: "Glider Mock", mass: 400, engines: 0, props: 3 },
  };

  const geofs = {
    aircraft: {
      list,
      instance: {
        id: 8,
        aircraftRecord: { name: "Mock Aircraft" },
        definition: { mass: 1500 },
        engines: [{}, {}],
      },
    },
    setAircraft(id: number) {
      const num = Number(id);
      const entry = list[num] || { name: "Aircraft " + num, mass: 1000, engines: 1, props: 2 };
      const inst = geofs.aircraft.instance;
      inst.id = num;
      inst.aircraftRecord = { name: entry.name };
      inst.definition = { mass: entry.mass };
      inst.engines = Array.from({ length: entry.engines }, () => ({}));
      // emulate the adapter poll + config re-capture + fuel rebind pipeline
      states.capturedId = num;
      states.defCount = entry.props;
      states.engCount = entry.engines;
      states.fuelId = num;
      return Promise.resolve(num);
    },
  };

  return {
    deps: {
      geofs,
      fa,
      win: {
        instruments: {
          get list() {
            const out: Record<string, unknown> = {};
            for (const n of states.instruments) out[n] = {};
            return out;
          },
        },
      },
      document: undefined,
    },
    states,
    bus,
    career: () => ({ ...careerState }),
    emitModuleError: (message: string) => bus.emit("module:error", { message }),
  };
}

const FAST = { stepWaitMs: 1, careerTicks: 2, switchWaitMs: 500, rebindWaitMs: 500, fuelRebindWaitMs: 500, instrumentsWaitMs: 300 };

describe("GeoFSAircraftMatrix kit", () => {
  it("loads as a self-contained UMD module", () => {
    expect(kit.VERSION).toBe("1.0.0");
    expect(typeof kit.run).toBe("function");
  });

  it("lists aircraft from geofs.aircraft.list (object and array forms)", () => {
    const world = makeFakeWorld();
    const list = kit.listAircraft(world.deps);
    expect(list.map((a) => a.id)).toEqual([1, 8, 22, 43]);
    expect(list.find((a) => a.id === 43)?.name).toBe("Glider Mock");

    const arrayDeps = { geofs: { aircraft: { list: [{ id: 7, name: "Jet" }, { id: 9, name: "Prop" }] } } };
    expect(kit.listAircraft(arrayDeps).map((a) => a.id)).toEqual([7, 9]);
  });

  it("filters out community aircraft from the official list", () => {
    // Community-contributed models carry a `community` / `isCommunity` flag;
    // the dummy suite only exercises the game's own original models. Real
    // GeoFS v4 records mark community models with a numeric `isCommunity: 1`
    // (see the aircraft load payload), so every truthy form is filtered.
    const objDeps = {
      geofs: {
        aircraft: {
          list: {
            1: { name: "Piper Cub" },
            5: { name: "Community Jet", community: true },
            8: { name: "Mock Aircraft", isCommunity: true },
            22: { name: "F-16" },
          },
        },
      },
    };
    expect(kit.listAircraft(objDeps).map((a) => a.id)).toEqual([1, 22]);

    const arrDeps = {
      geofs: {
        aircraft: {
          list: [
            { id: 1, name: "Piper Cub" },
            { id: 5, name: "Community Jet", community: true },
            { id: 9, name: "Prop", isCommunity: true },
            { id: 22, name: "F-16" },
          ],
        },
      },
    };
    expect(kit.listAircraft(arrDeps).map((a) => a.id)).toEqual([1, 22]);

    // Numeric / string forms used by the real GeoFS v4 aircraft records.
    const numericDeps = {
      geofs: {
        aircraft: {
          list: {
            1: { name: "Piper Cub", isCommunity: 0 },
            5: { name: "Community Jet", isCommunity: 1 },
            8: { name: "Community Plane", isCommunity: "1" },
            22: { name: "F-16", community: 0 },
          },
        },
      },
    };
    expect(kit.listAircraft(numericDeps).map((a) => a.id)).toEqual([1, 22]);

    // `--aircraft all` resolves through the filtered list, so community
    // models never enter the matrix run.
    const world = makeFakeWorld();
    const communityMix = {
      geofs: {
        aircraft: {
          list: {
            1: { name: "Piper Cub" },
            5: { name: "Community Jet", community: true },
            22: { name: "F-16" },
          },
        },
      },
    };
    expect(kit.resolveAircraft("all", communityMix).map((a) => a.id)).toEqual([1, 22]);
    // The unfiltered fixture still lists all four original mock aircraft.
    expect(kit.resolveAircraft("all", world.deps).map((a) => a.id)).toEqual([1, 8, 22, 43]);
  });

  it("filters community aircraft when records are nested under aircraftList.aircraft / .t", () => {
    // Real GeoFS v4 keeps the aircraft records (with the `community` flag)
    // nested under `aircraftList.aircraft` and `aircraftList.t` — not at the
    // top level of `aircraftList`. The matrix must read those nested
    // collections so the community filter actually applies.
    const nestedAircraftDeps = {
      geofs: {
        aircraftList: {
          aircraft: {
            1: { name: "Piper Cub" },
            5: { name: "Community Jet", community: true },
            22: { name: "F-16" },
          },
          t: {
            8: { name: "Community Plane", isCommunity: true },
          },
        },
      },
    };
    expect(kit.listAircraft(nestedAircraftDeps).map((a) => a.id)).toEqual([1, 22]);

    // The nested collection is preferred over a top-level (unfilterable)
    // fallback, so community models never reach the matrix run.
    const nestedPreferred = {
      geofs: {
        aircraftList: {
          aircraft: {
            1: { name: "Piper Cub" },
            5: { name: "Community Jet", community: true },
          },
        },
      },
    };
    expect(kit.resolveAircraft("all", nestedPreferred).map((a) => a.id)).toEqual([1]);

    // A flat top-level `aircraftList` (keyed by id) is still filtered too.
    const flatDeps = {
      geofs: {
        aircraftList: {
          1: { name: "Piper Cub" },
          5: { name: "Community Jet", community: true },
          22: { name: "F-16" },
        },
      },
    };
    expect(kit.listAircraft(flatDeps).map((a) => a.id)).toEqual([1, 22]);

    // Real v4 nested records use a numeric `isCommunity: 1` marker.
    const nestedNumericDeps = {
      geofs: {
        aircraftList: {
          aircraft: {
            1: { name: "Piper Cub", isCommunity: 0 },
            5: { name: "Community Jet", isCommunity: 1 },
            22: { name: "F-16", isCommunity: 0 },
          },
          t: {
            8: { name: "Community Plane", isCommunity: "1" },
          },
        },
      },
    };
    expect(kit.listAircraft(nestedNumericDeps).map((a) => a.id)).toEqual([1, 22]);
  });

  it("throws a self-explaining error when no list source exists", () => {
    expect(() => kit.listAircraft({ geofs: {} })).toThrowError(/could not enumerate/);
    expect(() => kit.listAircraft({ geofs: {} })).toThrowError(/pass explicit IDs/);
  });

  it("resolves 'all', ids and name fragments", () => {
    const world = makeFakeWorld();
    expect(kit.resolveAircraft("all", world.deps).map((a) => a.id)).toEqual([1, 8, 22, 43]);
    expect(kit.resolveAircraft("1,43", world.deps).map((a) => a.id)).toEqual([1, 43]);
    expect(kit.resolveAircraft("cub", world.deps)).toEqual([{ id: 1, name: "Piper Cub" }]);
    // alphanumeric-only matching: "f16" must find "F-16 Fighting Falcon"
    expect(kit.resolveAircraft("cub,f16", world.deps).map((a) => a.id)).toEqual([1, 22]);
    expect(kit.resolveAircraft([{ id: 8, name: "Mock Aircraft" }], world.deps)).toEqual([
      { id: 8, name: "Mock Aircraft" },
    ]);
    expect(() => kit.resolveAircraft("bogus", world.deps)).toThrowError(/unknown aircraft/);
    expect(() => kit.resolveAircraft("all", { geofs: {} })).toThrowError(/could not enumerate/);
  });

  it("passes every check on healthy aircraft", async () => {
    const world = makeFakeWorld();
    const report = await kit.run({ aircraft: "all", deps: world.deps, ...FAST });
    expect(report.results).toHaveLength(4);
    expect(report.summary).toEqual({ pass: 4, warn: 0, fail: 0, skip: 0, total: 4 });
    for (const r of report.results) {
      expect(r.checks.map((c) => c.check)).toEqual([
        "switch",
        "definitions",
        "fuel",
        "instruments",
        "career",
        "module-errors",
      ]);
      expect(r.checks.every((c) => c.status === "pass")).toBe(true);
    }
    // career machine advanced on the last tested aircraft
    expect(world.career().isAirborne).toBe(true);
  });

  it("reports per-check details in order and streams results", async () => {
    const world = makeFakeWorld();
    const seen: AircraftResult[] = [];
    const report = await kit.run({
      aircraft: [1],
      deps: world.deps,
      ...FAST,
      onResult: (r: AircraftResult) => seen.push(r),
    });
    expect(seen).toHaveLength(1);
    expect(seen[0]).toBe(report.results[0]);
    expect(seen[0].notes.join(" ")).toMatch(/definition props/);
  });

  it("fails the definitions check when the pristine capture goes stale on switch", async () => {
    const world = makeFakeWorld();
    world.deps.geofs.setAircraft = (id: number) => {
      world.deps.geofs.aircraft.instance.id = Number(id);
      return Promise.resolve(Number(id));
    };
    const res = await kit.runOne({ id: 43, name: "Glider Mock" }, { deps: world.deps, ...FAST });
    const defs = res.checks.find((c) => c.check === "definitions");
    expect(defs?.status).toBe("fail");
    expect(defs?.errors.join(" ")).toMatch(/did not reload on switch/);
    expect(res.status).toBe("fail");
  });

  it("fails the fuel check when fuel stays bound to the previous aircraft", async () => {
    const world = makeFakeWorld();
    const realSet = world.deps.geofs.setAircraft;
    world.deps.geofs.setAircraft = (id: number) => {
      const keep = world.states.fuelId; // fuel module never rebinds
      return Promise.resolve(realSet(id)).then((v: number) => {
        world.states.fuelId = keep;
        return v;
      });
    };
    const res = await kit.runOne({ id: 1, name: "Piper Cub" }, { deps: world.deps, ...FAST });
    const fuel = res.checks.find((c) => c.check === "fuel");
    expect(fuel?.status).toBe("fail");
    expect(fuel?.errors.join(" ")).toMatch(/did not rebind on switch/);
  });

  it("fails the instruments check when the gauge is registered but detached from the cockpit", async () => {
    const world = makeFakeWorld();
    (world.deps.win as any).__efiInstrumentManager = {
      getActiveInstruments: () => [
        { name: "efiFuelGauge", isActive: true, attached: false },
      ],
    };
    const res = await kit.runOne({ id: 8, name: "Mock Aircraft" }, { deps: world.deps, ...FAST });
    const ins = res.checks.find((c) => c.check === "instruments");
    expect(ins?.status).toBe("fail");
    expect(ins?.errors.join(" ")).toMatch(/detached from the cockpit DOM/);
    expect(res.status).toBe("fail");
  });

  it("passes the instruments check via the manager snapshot when the gauge is attached", async () => {
    const world = makeFakeWorld();
    (world.deps.win as any).__efiInstrumentManager = {
      getActiveInstruments: () => [{ name: "efiFuelGauge", isActive: true, attached: true }],
    };
    const res = await kit.runOne({ id: 8, name: "Mock Aircraft" }, { deps: world.deps, ...FAST });
    expect(res.checks.find((c) => c.check === "instruments")?.status).toBe("pass");
    expect(res.status).toBe("pass");
  });

  it("fails the instruments check when the fuel gauge is missing on the airframe", async () => {
    const world = makeFakeWorld();
    world.states.instruments = ["efi-radar"];
    const res = await kit.runOne({ id: 8, name: "Mock Aircraft" }, { deps: world.deps, ...FAST });
    const ins = res.checks.find((c) => c.check === "instruments");
    expect(ins?.status).toBe("fail");
    expect(ins?.errors.join(" ")).toMatch(/efiFuelGauge not attached/);
  });

  it("fails the career check when the state machine does not react", async () => {
    const world = makeFakeWorld();
    // freeze the machine: ignore ticks by resetting to PARKED after each read
    let frozen = true;
    const careerModule = world.deps.fa.core.modules.get("career");
    const realGet = careerModule.getState;
    careerModule.getState = () => {
      const st = realGet();
      return frozen ? { ...st, flightState: "PARKED", isAirborne: false } : st;
    };
    const res = await kit.runOne({ id: 8, name: "Mock Aircraft" }, { deps: world.deps, ...FAST });
    const career = res.checks.find((c) => c.check === "career");
    expect(career?.status).toBe("fail");
    expect(career?.errors.join(" ")).toMatch(/did not react/);
    frozen = false;
  });

  it("collects module:error events into the module-errors check", async () => {
    const world = makeFakeWorld();
    const promise = kit.runOne({ id: 8, name: "Mock Aircraft" }, { deps: world.deps, ...FAST });
    setTimeout(() => world.emitModuleError("boom on switch"), 2);
    const res = await promise;
    const me = res.checks.find((c) => c.check === "module-errors");
    expect(me?.status).toBe("fail");
    expect(me?.errors.join(" ")).toMatch(/boom on switch/);
    expect(res.status).toBe("fail");
  });

  it("skips fuel/career checks when those modules are disabled", async () => {
    const world = makeFakeWorld();
    world.states.enabled = { fuel: false, career: false };
    world.states.instruments = ["efi-radar"];
    const res = await kit.runOne({ id: 8, name: "Mock Aircraft" }, { deps: world.deps, ...FAST });
    expect(res.checks.find((c) => c.check === "fuel")?.status).toBe("skip");
    expect(res.checks.find((c) => c.check === "career")?.status).toBe("skip");
    // instruments must not require the gauge while fuel is disabled
    expect(res.checks.find((c) => c.check === "instruments")?.status).toBe("pass");
    expect(res.status).toBe("warn");
  });

  it("summarizes reports like the other kits", () => {
    const summary = kit.summarizeReport({
      results: [
        { status: "pass" },
        { status: "fail" },
        { status: "warn" },
        { status: "skip" },
      ],
    });
    expect(summary).toEqual({ pass: 1, warn: 1, fail: 1, skip: 1, total: 4 });
  });
});
