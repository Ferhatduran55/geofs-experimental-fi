import { describe, expect, it } from "vitest";
import { readFileSync } from "node:fs";

interface ModuleTestsApi {
  EXPECTED_MODULE_IDS: string[];
  MODULE_TESTS: Array<{
    id: string;
    module: string;
    title: string;
    timeoutMs: number;
    run: (ctx: any) => unknown;
  }>;
  SkipError: new (reason?: string) => Error & { isSkip?: boolean };
  createModuleReport: (meta?: any) => any;
  summarizeModuleReport: (report: any) => any;
  createModuleExecutor: (deps: any) => {
    runModuleTests: (options?: any) => Promise<any>;
    runOne: (test: any, report: any) => Promise<any>;
  };
}

function loadModuleTests(): ModuleTestsApi {
  const src = readFileSync("scripts/geofs-module-tests.js", "utf8");
  (globalThis as any).__GEOFS_MODULE_TESTS_NO_AUTORUN__ = true;
  if (typeof (globalThis as any).window !== "undefined") {
    (globalThis as any).window.__GEOFS_MODULE_TESTS_NO_AUTORUN__ = true;
  }
  const moduleShim = { exports: {} as ModuleTestsApi };
  const fn = new Function("module", "exports", src + "\nreturn module.exports;");
  return fn(moduleShim, moduleShim.exports) as ModuleTestsApi;
}

const kit = loadModuleTests();

function makeStubDeps(overrides: any = {}) {
  const states = new Map<string, boolean>();
  const modules = new Map<string, any>();
  for (const id of kit.EXPECTED_MODULE_IDS) {
    modules.set(id, {
      id,
      name: "module-" + id,
      version: "1.0.0",
      init: () => undefined,
      enable: () => undefined,
      disable: () => undefined,
    });
    states.set(id, true);
  }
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
  const storageData = new Map<string, any>();
  const captureCalls: any[] = [];
  const tickTimer = setInterval(() => {
    bus.emit("flight:tick", {
      deltaTime: 0.05,
      kias: 100,
      altitudeFt: 1000,
      verticalSpeedFpm: 0,
      gForce: 1,
      groundContact: false,
      lla: [41, 29, 300],
    });
  }, 5);
  const deps: any = {
    meta: { geofsVersion: 4 },
    flightAssistant: {
      version: "9.9.9",
      core: {
        version: "9.9.9",
        eventBus: bus,
        modules: {
          getAll: () => Array.from(modules.values()),
          isEnabled: (id: string) => states.get(id) ?? false,
          toggle: async (id: string) => {
            states.set(id, !states.get(id));
            return states.get(id);
          },
          enable: async (id: string) => {
            states.set(id, true);
            return true;
          },
          disable: async (id: string) => {
            states.set(id, false);
            return true;
          },
        },
        ui: { getTabs: () => [{ id: "tab-a" }, { id: "tab-b" }] },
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
      captureTestFrame: async (opts: any) => {
        captureCalls.push(opts);
        return {
          ok: true,
          mode: "game-only",
          source: "geofs-efi",
          dataUrl: "data:image/png;base64,AAA",
          banner: ["GeoFS-EFI test frame | stub"],
          regions: [{}, {}, {}, {}],
          warnings: [],
        };
      },
    },
    geofs: {
      version: 4,
      userPause: false,
      absolutePause: false,
      aircraft: {
        instance: {
          id: 8,
          aircraftRecord: { name: "Stub Aircraft" },
          llaLocation: [41, 29, 300],
        },
      },
    },
    liveCheck: null,
    efiCore: null,
    now: () => Date.now(),
    wait: (ms: number) => new Promise((r) => setTimeout(r, Math.min(ms, 1))),
    timeout: () => new Promise<void>(() => undefined),
  };
  deps.__captureCalls = captureCalls;
  deps.__stopTicks = () => clearInterval(tickTimer);
  return Object.assign(deps, overrides);
}

describe("GeoFS-EFI module tests — registry", () => {
  it("defines unique dynamic tests over the extension modules and improvements", () => {
    expect(kit.MODULE_TESTS.length).toBeGreaterThanOrEqual(9);
    const ids = new Set<string>();
    for (const test of kit.MODULE_TESTS) {
      expect(ids.has(test.id)).toBe(false);
      ids.add(test.id);
      expect(test.module.length).toBeGreaterThan(0);
      expect(test.title.length).toBeGreaterThan(5);
      expect(test.timeoutMs).toBeGreaterThan(0);
      expect(typeof test.run).toBe("function");
    }
    expect(kit.EXPECTED_MODULE_IDS).toHaveLength(11);
    expect(kit.EXPECTED_MODULE_IDS).toContain("fuel");
    expect(kit.EXPECTED_MODULE_IDS).toContain("developer");
  });
});

describe("GeoFS-EFI module tests — executor against a stub extension", () => {
  it("runs the full kit against stub APIs and exercises live ticks + storage + frames", async () => {
    const deps = makeStubDeps();
    try {
      const executor = kit.createModuleExecutor(deps);
      const report = await executor.runModuleTests({});
      expect(report.summary.total).toBe(kit.MODULE_TESTS.length);
      // everything passes except the harness bridge (harness not loaded in stubs)
      expect(report.summary.fail).toBe(0);
      expect(report.summary.pass).toBeGreaterThanOrEqual(9);
      expect(report.summary.skip).toBe(1);
      const telemetry = report.results.find((r: any) => r.id === "live-telemetry");
      expect(telemetry.status).toBe("pass");
      expect(telemetry.notes.join(" ")).toContain("ticks");
      const storage = report.results.find((r: any) => r.id === "storage-roundtrip");
      expect(storage.status).toBe("pass");
      const frame = report.results.find((r: any) => r.id === "frame-capture");
      expect(frame.status).toBe("pass");
      expect(deps.__captureCalls.length).toBeGreaterThan(0);
    } finally {
      deps.__stopTicks();
    }
  });

  it("warns when a module toggle does not flip its state", async () => {
    const deps = makeStubDeps();
    try {
      deps.flightAssistant.core.modules.toggle = async () => true; // never flips
      deps.flightAssistant.core.modules.isEnabled = () => true;
      const executor = kit.createModuleExecutor(deps);
      const report = await executor.runModuleTests({ only: ["module-lifecycle-all"] });
      expect(report.results[0].status).toBe("warn");
      expect(report.results[0].notes.join(" ")).toContain("toggle did not flip");
    } finally {
      deps.__stopTicks();
    }
  });

  it("fails a test when the improvement throws, recording the error", async () => {
    const deps = makeStubDeps();
    try {
      deps.flightAssistant.captureTestFrame = async () => {
        throw new Error("capture exploded");
      };
      const executor = kit.createModuleExecutor(deps);
      const report = await executor.runModuleTests({ only: ["frame-capture"] });
      expect(report.results[0].status).toBe("fail");
      expect(report.results[0].notes.join(" ")).toContain("capture exploded");
    } finally {
      deps.__stopTicks();
    }
  });

  it("fails live-telemetry when no ticks flow from the simulator", async () => {
    const deps = makeStubDeps();
    deps.__stopTicks();
    // virtual clock: each now() call advances 500ms so until() deadlines pass fast
    let virtualTime = 0;
    deps.now = () => (virtualTime += 500);
    try {
      const executor = kit.createModuleExecutor(deps);
      const report = await executor.runModuleTests({ only: ["live-telemetry"] });
      expect(report.results[0].status).toBe("fail");
      expect(report.results[0].notes.join(" ")).toContain("condition not met");
    } finally {
      deps.__stopTicks();
    }
  });

  it("skips everything gracefully when the extension is not injected", async () => {
    const deps = makeStubDeps();
    try {
      deps.flightAssistant = null;
      const executor = kit.createModuleExecutor(deps);
      const report = await executor.runModuleTests({});
      expect(report.summary.fail).toBe(0);
      expect(report.summary.skip).toBe(1);
      expect(report.results[0].notes.join(" ")).toContain("dist/index.user.js");
    } finally {
      deps.__stopTicks();
    }
  });

  it("skips simulator-dependent tests while the sim is paused", async () => {
    const deps = makeStubDeps();
    try {
      deps.geofs.userPause = true;
      const executor = kit.createModuleExecutor(deps);
      const report = await executor.runModuleTests({ only: ["live-telemetry"] });
      expect(report.results[0].status).toBe("skip");
      expect(report.results[0].notes.join(" ")).toContain("paused");
    } finally {
      deps.__stopTicks();
    }
  });
});
