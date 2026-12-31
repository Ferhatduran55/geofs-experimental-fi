import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { clearRunwayCache, findNearestAirport, findNearestGroundElevationFt, getGeoFSRunways } from "../modules/career/AirportDatabase";
import TransportEngine from "../modules/transport/TransportEngine";

/**
 * Live regression suite for the runway registry and the dispatch generator.
 *
 * Context: GeoFS v4's native `runways.getNearestRunway` returned wrong
 * airports (RJTT for Istanbul coordinates) and was observed hanging the page
 * mid-run. The extension must never call it: nearest-airport resolution and
 * mission generation run from our own bounded scan only.
 */
describe("AirportDatabase bounded runway registry", () => {
  const runways = [
    { icao: "LTBA", name: "Ataturk", location: [40.9769, 28.8146, 50], heading: 5, lengthFeet: 11400 },
    { icao: "LTFM", name: "Istanbul Airport", location: [41.2753, 28.7519, 99], heading: 34, lengthFeet: 13500 },
    { icao: "LTFJ", name: "Sabiha Gokcen", location: [40.8986, 29.3092, 95], heading: 6, lengthFeet: 9800 },
  ];

  beforeEach(() => {
    clearRunwayCache();
    (globalThis as any).unsafeWindow = {
      geofs: {
        runways: {
          runways,
          // A native lookup that explodes if called: the extension must not
          // depend on it at all.
          getNearestRunway: () => {
            throw new Error("native getNearestRunway must not be used");
          },
        },
        aircraft: { instance: { id: 1, llaLocation: [41.2753, 28.7519, 300], definition: { mass: 500 } } },
      },
    };
  });

  afterEach(() => {
    clearRunwayCache();
    delete (globalThis as any).unsafeWindow;
  });

  it("finds the true nearest runway without touching GeoFS's native lookup", () => {
    const nearest = findNearestAirport(41.0, 28.8);
    expect(nearest.icao).toBe("LTBA");
  });

  it("parses positional GeoFS rows [name, heading, lat, lon, …] into real airports", () => {
    clearRunwayCache();
    (globalThis as any).unsafeWindow = {
      geofs: {
        runways: {
          // Live GeoFS stores part of its registry as positional arrays with
          // the name first: [name, heading, lat, lon, major, freq, ident, slope].
          runways: [
            ["LTBH|HELI", 12, 40.9769, 28.8146, 1, 122.1, "LTBH", 0],
            ["LTFM|IST", 34, 41.2753, 28.7519, 1, 118.6, "LTFM", 0],
            // numeric rows ([lat, lon, …]) must keep using the plain fallback
            [41.22, 29.01, 50, 270],
          ],
        },
      },
    };
    const parsed = getGeoFSRunways();
    const icaos = parsed.map((r) => r.icao);
    expect(icaos).toContain("LTBH");
    expect(icaos).toContain("LTFM");
    const nearest = findNearestAirport(41.0, 28.8);
    expect(nearest.icao).toBe("LTBH");
  });

  it("upgrades a sighting's elevation when a later source has real data", () => {
    clearRunwayCache();
    (globalThis as any).unsafeWindow = {
      geofs: {
        runways: {
          // First sighting: positional row without elevation data. Second
          // sighting: object row carrying the real elevation — must upgrade.
          runways: [
            ["LTFM|IST", 34, 41.2753, 28.7519, 1, 118.6, "LTFM", 0],
            { icao: "LTFM", name: "Istanbul Airport", location: [41.2753, 28.7519, 99] },
          ],
        },
      },
    };
    const parsed = getGeoFSRunways();
    const entry = parsed.find((r) => r.icao === "LTFM");
    expect(entry).toBeDefined();
    // 99 m ≈ 325 ft — underground placement wedges the live page.
    expect(entry!.elevationFt).toBe(325);
  });

  it("parses the registry once and serves the burst from cache", () => {
    const first = getGeoFSRunways();
    expect(first.length).toBe(3);
    expect(getGeoFSRunways()).toBe(first); // same reference: no re-walk
    clearRunwayCache();
    expect(getGeoFSRunways()).not.toBe(first);
  });

  it("generates the dispatch board deterministically and terminates on large registries", () => {
    // 4000 synthetic runways around the departure — the generator must walk a
    // big registry in bounded time and never manufacture off-airfield offers.
    const big: Array<{ icao: string; name: string; location: number[]; heading: number }> = [];
    for (let i = 0; i < 4000; i++) {
      big.push({
        icao: "X" + String(i).padStart(3, "0"),
        name: "Synthetic " + i,
        location: [41.2753 + (i % 100) * 0.01, 28.7519 + Math.floor(i / 100) * 0.01, 0],
        heading: 90,
      });
    }
    (globalThis as any).unsafeWindow.geofs.runways.runways = big;
    clearRunwayCache();

    const missions = TransportEngine.generate30MinDeterministicOperations(41.2753, 28.7519, 500, 1, 42);
    expect(Array.isArray(missions)).toBe(true);
    expect(missions.length).toBeGreaterThanOrEqual(1);
    expect(missions.length).toBeLessThanOrEqual(12);
    for (const m of missions) {
      expect(m.originAirport.icao).toBeTruthy();
      expect(m.destinationIcao).not.toBe(m.originIcao);
      expect(m.fixedDistanceNm).toBeGreaterThan(0);
      expect(Number.isFinite(m.grossRevenue)).toBe(true);
    }

    // Deterministic for a fixed seed
    const again = TransportEngine.generate30MinDeterministicOperations(41.2753, 28.7519, 500, 1, 42);
    expect(again.map((m) => m.id)).toEqual(missions.map((m) => m.id));
  });

  it("uses a nearby runway's elevation as the ground reference", () => {
    // Right on LTFM: the nearest runway elevation (99 m, converted to feet)
    // is a usable local ground level for the height-above-ground computation.
    expect(findNearestGroundElevationFt(41.2753, 28.7519)).toBe(325);
  });

  it("returns null when the nearest runway is too far to be the local ground", () => {
    // Far from every field (e.g. over the open ocean): the nearest registry
    // row's elevation is unrelated to the terrain beneath the aircraft, so the
    // honest ground level is "unknown" — never a distant runway's elevation.
    expect(findNearestGroundElevationFt(0, 0)).toBeNull();
  });
});
