import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";

const root = join(fileURLToPath(import.meta.url), "../../..");
const harnessSource = readFileSync(join(root, "scripts/geofs-live-check.js"), "utf8");

interface LiveCheckHarness {
  VERSION: string;
  API_SURFACE: { scopes: Record<string, string[]> } | null;
  diffSurface: (
    surface: { scopes: Record<string, string[]> },
    resolve: (path: string) => unknown
  ) => {
    scopes: Array<{ path: string; missing: string[]; extras: string[]; privateExtras: number }>;
    missingTotal: number;
    extraTotal: number;
  };
  classifyAircraftRecord: (record: unknown) => {
    status: "real" | "weak" | "dummy" | "broken";
    score: number;
    reasons: string[];
  };
  definitionCandidates: (entry: { path?: string; dir?: string }, currentFileName?: string | null) => string[];
  validateNavaids: (rows: unknown) => { ok: boolean; count: number; errors: string[] };
  validateRunways: (rows: unknown) => { ok: boolean; count: number; errors: string[] };
  validateAirportList: (map: unknown) => { ok: boolean; count: number; errors: string[] };
  validateComFrequencies: (map: unknown) => { ok: boolean; count: number; errors: string[] };
  summarize: (report: unknown) => { pass: number; warn: number; fail: number; info: number };
  captureFrame: () => Promise<{ source: string; status: string; result: any }>;
  saveFrame: () => void;
}

function loadHarness(): LiveCheckHarness {
  const moduleShim = { exports: {} as LiveCheckHarness };
  const factory = new Function("module", "exports", `${harnessSource}\nreturn module.exports;`);
  return factory(moduleShim, moduleShim.exports) as LiveCheckHarness;
}

const harness = loadHarness();

describe("GeoFS live-check harness", () => {
  it("embeds the generated API surface", () => {
    expect(harness.API_SURFACE).not.toBeNull();
    const scopes = harness.API_SURFACE!.scopes;
    expect(scopes["geofs.api"]).toContain("setImageryProvider");
    expect(scopes["geofs.flightPlan"]).toContain("importSimBrief");
    expect(scopes["geofs.ATC"]).toBeDefined();
    expect(scopes["controls"]).toContain("setEngineThrottles");
    expect(scopes["weather"]).toContain("getLocalThermal");
  });

  it("diffs declared surface against runtime objects in both directions", () => {
    const surface = {
      scopes: {
        demo: ["exists", "child", "missingFn", "missingValue"],
        "demo.child": ["childFn"],
        "(globals)": ["GLOB"],
      },
    };
    const runtime: Record<string, unknown> = {
      demo: { exists: 1, extraValue: 2, _private: 3, child: { childFn: () => undefined } },
    };
    const resolve = (path: string) => {
      if (path === "(globals)") return { GLOB: true };
      return path.split(".").reduce<unknown>((node: any, part) => (node == null ? node : node[part]), runtime);
    };
    const diff = harness.diffSurface(surface, resolve);
    const demo = diff.scopes.find((s) => s.path === "demo")!;
    expect(demo.missing).toEqual(["missingFn", "missingValue"]);
    expect(demo.extras).toEqual(["extraValue"]);
    expect(demo.privateExtras).toBe(1);
    expect(diff.missingTotal).toBe(2);
    expect(diff.extraTotal).toBe(1);
  });

  it("classifies real, weak, dummy and broken aircraft records", () => {
    const real = harness.classifyAircraftRecord({
      definition: {
        mass: 79000,
        engines: [{ maxThrust: 120000 }, { maxThrust: 120000 }],
        Vspeeds: { VS0: 140, VFE: 180, VNO: 320 },
        models: { "": "model.gltf" },
      },
    });
    expect(real.status).toBe("real");

    const weak = harness.classifyAircraftRecord({ mass: 1500 });
    expect(weak.status).toBe("weak");

    const dummy = harness.classifyAircraftRecord({ name: "Placeholder" });
    expect(dummy.status).toBe("dummy");
    expect(dummy.reasons.join(" ")).toContain("keys=");

    expect(harness.classifyAircraftRecord(null).status).toBe("broken");
    expect(harness.classifyAircraftRecord({ __error: "HTTP 404" }).status).toBe("broken");
  });

  it("builds definition URLs from list entries and the loaded record name", () => {
    expect(
      harness.definitionCandidates({ path: "/models/aircraft/boeing/737/" }, "aircraft.json")
    ).toEqual([
      "/models/aircraft/boeing/737/aircraft.json",
      "/models/aircraft/boeing/737/record.json",
      "/models/aircraft/boeing/737/definition.json",
    ]);
    // Pipe-encoded dir fallback used by retro/community entries.
    expect(harness.definitionCandidates({ dir: "|models|aircraft|retro|c172|" }, null)[0]).toBe(
      "/models/aircraft/retro/c172/aircraft.json"
    );
    expect(harness.definitionCandidates({}, null)).toEqual([]);
  });

  it("validates real GeoFS data row shapes and rejects corrupted rows", () => {
    // Shapes match beta data/navaids.json and data/runways.json rows.
    const navaids = harness.validateNavaids([
      ["EHAM", "SPL", "SCHIPHOL", "VOR", 52.3, 4.7, 115.7, 0, 115.7],
      ["BAD", "X", "X", "NDB", 200, 999, 350, 0, null],
    ]);
    expect(navaids.count).toBe(2);
    expect(navaids.ok).toBe(false);
    expect(navaids.errors.join(" ")).toContain("bad lat");
    expect(harness.validateNavaids("nope").ok).toBe(false);

    const runways = harness.validateRunways([
      ["06|244|EHAM", 244, 52.3, 4.7, 1, 110.1, "06", 0],
      ["badrow", 100, 52.3, 4.7, 0, 110.1, "XX", 0],
    ]);
    expect(runways.ok).toBe(false);
    expect(runways.errors.join(" ")).toContain("missing ident|heading|icao");

    const airports = harness.validateAirportList({ EHAM: [52.3, 4.7, -11], KJFK: [40.6, -73.8, 13] });
    expect(airports.ok).toBe(true);
    expect(airports.count).toBe(2);

    const com = harness.validateComFrequencies({ EHAM: { TWR: 118.7, GND: 121.8 }, BAD: { TWR: 155 } });
    expect(com.ok).toBe(false);
    expect(com.errors.join(" ")).toContain("out of COM range");
  });

  it("captureFrame() delegates to the geofs-efi userscript capture when injected", async () => {
    const calls: any[] = [];
    (globalThis as any).flightAssistant = {
      captureTestFrame: async (opts: any) => {
        calls.push(opts);
        return { ok: true, mode: "dom", dataUrl: "data:image/png;base64,ZZZ", width: 4, height: 3, warnings: [] };
      },
    };
    try {
      const frame = await harness.captureFrame();
      expect(frame.source).toBe("geofs-efi");
      expect(frame.status).toBe("pass");
      expect(frame.result.dataUrl).toContain("base64,ZZZ");
      expect(calls).toHaveLength(1);
    } finally {
      delete (globalThis as any).flightAssistant;
    }
  });

  it("captureFrame() falls back to a standalone capture without EFI and never throws", async () => {
    const frame = await harness.captureFrame();
    expect(frame.source).toBe("harness");
    expect(["warn", "fail"]).toContain(frame.status);
    expect(frame.result).toHaveProperty("capturedAt");
    expect(Array.isArray(frame.result.warnings)).toBe(true);
  });

  it("summarizes nested report statuses", () => {
    const summary = harness.summarize({
      connection: { status: "pass" },
      surface: { status: "warn", scopes: [{ missing: ["a"], status: undefined }] },
      smoke: [
        { id: "x", status: "pass" },
        { id: "y", status: "fail" },
      ],
      deployment: { status: "info", checks: [] },
    });
    expect(summary).toEqual({ pass: 2, warn: 1, fail: 1, info: 1 });
  });

  it("keeps the generated surface in sync with src/types/geofs.d.ts", () => {
    expect(() =>
      execFileSync("node", ["scripts/gen-api-surface.mjs", "--check"], {
        cwd: join(root, "."),
        stdio: "pipe",
      })
    ).not.toThrow();
  });
});
