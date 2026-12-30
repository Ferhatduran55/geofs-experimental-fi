import { describe, expect, it } from "vitest";
import {
  buildInjectionPlan,
  filterIds,
  findBrowserPath,
  parseArgs,
  pickTarget,
  summarizeReport,
} from "../../scripts/geofs-live-dummy.mjs";

describe("GeoFS live dummy client — CLI plan", () => {
  it("parses connection flags with sane defaults", () => {
    const opts = parseArgs([]);
    expect(opts.attach).toBe("127.0.0.1:9222");
    expect(opts.url).toBe("geo-fs.com");
    expect(opts.mock).toBe(false);
    expect(opts.withPilot).toBe(false);

    const custom = parseArgs([
      "--attach", "127.0.0.1:9333",
      "--mock",
      "--with-pilot",
      "--out", "/tmp/x",
      "--timeout", "1234",
      "--dry-run",
      "--user-agent", "GeoFS-Sim-Test/1.0",
    ]);
    expect(parseArgs(["--launch"]).launch).toBe("auto");
    expect(parseArgs(["--launch", "/usr/bin/chromium"]).launch).toBe("/usr/bin/chromium");
    expect(parseArgs(["--launch", "--headed"]).launch).toBe("auto");
    expect(custom.attach).toBe("127.0.0.1:9333");
    expect(custom.mock).toBe(true);
    expect(custom.withPilot).toBe(true);
    expect(custom.out).toBe("/tmp/x");
    expect(custom.timeout).toBe(1234);
    expect(custom.dryRun).toBe(true);
    expect(custom.userAgent).toBe("GeoFS-Sim-Test/1.0");
    expect(parseArgs(["--ua", "x/1"]).userAgent).toBe("x/1");
    expect(parseArgs([]).userAgent).toBeNull();
    expect(custom.headed).toBe(false);
    // Ad blocking is on by default for clean artifacts; --allow-ads opts out.
    expect(parseArgs([]).allowAds).toBe(false);
    expect(parseArgs(["--allow-ads"]).allowAds).toBe(true);
    expect(parseArgs(["--headed"]).headed).toBe(true);
  });

  it("rejects unknown flags", () => {
    expect(() => parseArgs(["--nope"])).toThrow("unknown flag");
  });

  it("builds the injection plan in boot order with sensible defaults", () => {
    const plan = buildInjectionPlan({});
    expect(plan.map((p: any) => p.name)).toEqual([
      "prologue",
      "geofs-efi userscript",
      "module tests",
    ]);
    expect(plan[1].path).toBe("dist/index.user.js");
    const withPilot = buildInjectionPlan({ withPilot: true });
    expect(withPilot[withPilot.length - 1].path).toBe("scripts/geofs-test-pilot.js");
    const installed = buildInjectionPlan({ injectExtension: false });
    expect(installed.map((p: any) => p.name)).toEqual(["prologue", "module tests"]);
  });

  it("finds an installed Chromium-family browser per OS", () => {
    const env = { PROGRAMFILES: "C:\\Program Files", "PROGRAMFILES(X86)": "C:\\Program Files (x86)", LOCALAPPDATA: "C:\\Users\\x\\AppData\\Local" };
    const existsSync = (p: string) => p.includes("brave.exe");
    const win = findBrowserPath({ platform: "win32", env, existsSync });
    expect(win).toContain("BraveSoftware");
    expect(win).toContain("brave.exe");
    expect(findBrowserPath({ platform: "linux", env: {}, existsSync: () => false })).toBeNull();
    const linux = findBrowserPath({
      platform: "linux",
      env: {},
      existsSync: (p: string) => p === "/usr/bin/chromium",
    });
    expect(linux).toBe("/usr/bin/chromium");
  });

  it("prefers an explicit browser override over the platform guesses", () => {
    const override = findBrowserPath({
      platform: "linux",
      env: { EFI_BROWSER_PATH: "/opt/headless/chromium" },
      existsSync: (p: string) => p === "/opt/headless/chromium",
    });
    expect(override).toBe("/opt/headless/chromium");
    // A missing override must not break the platform lookup.
    const fallback = findBrowserPath({
      platform: "linux",
      env: { EFI_BROWSER_PATH: "/nope/chromium" },
      existsSync: (p: string) => p === "/usr/bin/chromium",
    });
    expect(fallback).toBe("/usr/bin/chromium");
  });

  describe("filterIds (--only/--skip)", () => {
    const ids = ["a", "b", "c"];

    it("passes everything with no filters", () => {
      expect(filterIds(ids, null, null, "tests")).toEqual(["a", "b", "c"]);
    });

    it("restricts to --only comma lists", () => {
      expect(filterIds(ids, "a,c", null, "tests")).toEqual(["a", "c"]);
      expect(filterIds(ids, " a , c ", null, "tests")).toEqual(["a", "c"]);
    });

    it("removes --skip entries and composes with --only", () => {
      expect(filterIds(ids, null, "b", "tests")).toEqual(["a", "c"]);
      expect(filterIds(ids, "a,b", "b", "tests")).toEqual(["a"]);
    });

    it("returns empty when --only matches nothing (main reports the miss)", () => {
      expect(filterIds(ids, "zz", null, "tests")).toEqual([]);
    });

    it("accepts the live flags", () => {
      const opts = parseArgs(["--only", "ui-shell,radar-toggle", "--skip", "markers-settings"]);
      expect(opts.only).toBe("ui-shell,radar-toggle");
      expect(opts.skip).toBe("markers-settings");
    });
  });
});

describe("GeoFS live dummy client — target selection", () => {
  const targets = [
    { type: "page", url: "https://www.geo-fs.com/geofs.php?v=4", webSocketDebuggerUrl: "ws://a", id: "1" },
    { type: "page", url: "https://beta.geo-fs.com/geofs.php?v=4", webSocketDebuggerUrl: "ws://b", id: "2" },
    { type: "service_worker", url: "https://beta.geo-fs.com/sw.js", webSocketDebuggerUrl: "ws://c", id: "3" },
    { type: "page", url: "https://example.com/", webSocketDebuggerUrl: "ws://d", id: "4" },
    { type: "page", url: "https://www.geo-fs.com/geofs.php?v=4", id: "5" },
  ];

  it("picks the first live GeoFS tab and ignores workers and socket-less targets", () => {
    expect(pickTarget(targets, "geo-fs.com")!.id).toBe("1");
    expect(pickTarget(targets, "beta.geo-fs.com")!.id).toBe("2");
    expect(pickTarget(targets, "example.com")!.id).toBe("4");
  });

  it("returns null when no tab matches", () => {
    expect(pickTarget(targets, "nowhere")).toBeNull();
    expect(pickTarget([], "geo-fs.com")).toBeNull();
    expect(pickTarget(undefined, "geo-fs.com")).toBeNull();
  });
});

describe("GeoFS live dummy client — report summary", () => {
  it("summarizes module-test and pilot reports alike", () => {
    expect(
      summarizeReport({
        results: [{ status: "pass" }, { status: "fail" }, { status: "skip" }, { status: "warn" }],
      })
    ).toEqual({ pass: 1, warn: 1, fail: 1, skip: 1, total: 4 });
    expect(
      summarizeReport({ scenarios: [{ status: "pass" }, { status: "pass" }] })
    ).toEqual({ pass: 2, warn: 0, fail: 0, skip: 0, total: 2 });
    expect(summarizeReport(null)).toEqual({ pass: 0, warn: 0, fail: 0, skip: 0, total: 0 });
  });
});
