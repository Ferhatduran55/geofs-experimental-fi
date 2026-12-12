import { describe, expect, it } from "vitest";
import { execFileSync } from "node:child_process";
import { readFileSync } from "node:fs";

/**
 * The registry sync skill itself: `npm run registries:check` must stay green,
 * i.e. every derived module/feature registry matches its source of truth.
 */
describe("registry sync skill", () => {
  it("finds all registries in sync (this is the npm run check gate)", () => {
    const out = execFileSync("node", ["scripts/sync-registries.mjs", "--check"], {
      encoding: "utf8",
    });
    expect(out).toContain("all registries in sync");
    expect(out).toMatch(/\d+ modules, \d+ features/);
  });

  it("the scenario id snapshot equals the live feature catalog", () => {
    const src = readFileSync("scripts/geofs-test-pilot.js", "utf8");
    (globalThis as any).__GEOFS_TEST_PILOT_NO_AUTORUN__ = true;
    const moduleShim = { exports: {} as any };
    const fn = new Function("module", "exports", src + "\nreturn module.exports;");
    const pilot = fn(moduleShim, moduleShim.exports);
    const liveIds = pilot.SCENARIOS.map((s: any) => s.id);
    const snapshot: string[] = pilot.SCENARIOS.length
      ? (readFileSync("src/test/TestPilot.test.ts", "utf8").match(
          /const EXPECTED_SCENARIO_IDS = \[([\s\S]*?)\];/
        ) || ["", ""])[1]
          .match(/"[^"]+"/g)
          ?.map((s) => s.slice(1, -1)) ?? []
      : [];
    expect(snapshot).toEqual(liveIds);
    // every module is owned by at least one feature (the covers contract)
    for (const s of pilot.SCENARIOS) {
      expect(Array.isArray(s.covers)).toBe(true);
    }
    const covered = new Set(pilot.SCENARIOS.flatMap((s: any) => s.covers));
    const moduleIds: string[] = (
      readFileSync("scripts/geofs-module-tests.js", "utf8").match(
        /var EXPECTED_MODULE_IDS = \[([\s\S]*?)\];/
      ) || ["", ""]
    )[1]
      .match(/"[^"]+"/g)
      ?.map((s) => s.slice(1, -1)) ?? [];
    for (const id of moduleIds) {
      expect(covered.has(id), `module '${id}' has no covering feature test`).toBe(true);
    }
  });
});
