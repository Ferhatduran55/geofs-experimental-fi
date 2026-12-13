import { afterEach, describe, expect, it, vi } from "vitest";
import SafeFlightLauncher from "../modules/career/SafeFlightLauncher";
import FuelEngine from "../modules/fuel/FuelEngine";

describe("SafeFlightLauncher failure safety", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
  });

  it("waits for readiness even when the requested aircraft is already selected", async () => {
    vi.useFakeTimers();
    const place = vi.fn();
    const setAircraft = vi.fn();
    const refuel = vi.spyOn(FuelEngine, "refuel");
    (globalThis as any).unsafeWindow = {
      geofs: {
        pause: vi.fn(),
        aircraft: {
          instance: {
            id: 2,
            llaLocation: [41.2, 28.8, 20],
            rigidBody: null,
            object3d: null,
            models: [],
            place,
          },
        },
        setAircraft,
      },
    };

    const launch = SafeFlightLauncher.launchFlight({
      aircraftId: 2,
      originAirport: {
        icao: "LTFM",
        name: "Istanbul Airport",
        lat: 41.2753,
        lon: 28.7519,
        elevationFt: 325,
        heading: 90,
      },
      fuelPercent: 75,
    });

    await vi.advanceTimersByTimeAsync(15_000);

    expect(await launch).toBe(false);
    expect(setAircraft).not.toHaveBeenCalled();
    expect(refuel).not.toHaveBeenCalled();
    expect(place).not.toHaveBeenCalled();
  });

  it("never calls GeoFS's native getNearestRunway during placement", async () => {
    // The native lookup hangs the main thread while GeoFS rebuilds its runway
    // collections mid-flight — it wedged live mission runs (CDP timeout).
    // Placement must come from the requested airport object only.
    vi.useFakeTimers();
    const getNearestRunway = vi.fn(() => {
      throw new Error("native getNearestRunway must not be used");
    });
    const place = vi.fn();
    vi.spyOn(FuelEngine, "refuel");
    (globalThis as any).unsafeWindow = {
      geofs: {
        pause: vi.fn(),
        runways: { getNearestRunway },
        aircraft: {
          instance: {
            id: 2,
            llaLocation: [41.2, 28.8, 20],
            rigidBody: { setLinearVelocity: vi.fn() },
            object3d: {},
            models: [],
            place,
          },
        },
      },
    };

    const launch = SafeFlightLauncher.launchFlight({
      aircraftId: 2,
      originAirport: {
        icao: "LTFM",
        name: "Istanbul Airport",
        lat: 41.2753,
        lon: 28.7519,
        elevationFt: 325,
        heading: 90,
      },
      fuelPercent: 75,
    });

    await vi.advanceTimersByTimeAsync(60_000);

    expect(await launch).toBe(true);
    expect(getNearestRunway).not.toHaveBeenCalled();
    expect(place).toHaveBeenCalledTimes(1);
    const [coord, orientation] = place.mock.calls[0];
    expect(coord[0]).toBeCloseTo(41.2753, 5);
    expect(coord[1]).toBeCloseTo(28.7519, 5);
    expect(orientation).toEqual([90, 0, 0]);
  });

  it("samples ground elevation when the airport has none (never place underground)", async () => {
    // Registry rows can lack elevation; placing at ~0 m MSL on a hill buries
    // the aircraft and wedges the live page in GeoFS's terrain resolution.
    vi.useFakeTimers();
    const place = vi.fn();
    const getGroundAltitude = vi.fn(() => 99);
    vi.spyOn(FuelEngine, "refuel");
    (globalThis as any).unsafeWindow = {
      geofs: {
        pause: vi.fn(),
        api: { getGroundAltitude },
        aircraft: {
          instance: {
            id: 2,
            llaLocation: [41.2, 28.8, 20],
            rigidBody: { setLinearVelocity: vi.fn() },
            object3d: {},
            models: [],
            place,
          },
        },
      },
    };

    const launch = SafeFlightLauncher.launchFlight({
      aircraftId: 2,
      originAirport: {
        icao: "LTFX",
        name: "No Elevation Field",
        lat: 41.22,
        lon: 29.01,
        elevationFt: 0,
        heading: -1,
      },
      fuelPercent: 75,
    });

    await vi.advanceTimersByTimeAsync(60_000);

    expect(await launch).toBe(true);
    expect(getGroundAltitude).toHaveBeenCalled();
    const [coord, orientation] = place.mock.calls[0];
    expect(coord[2]).toBeCloseTo(99 + 1.2, 3);
    // -1 is GeoFS's "unknown heading" — placement must fall back to 270.
    expect(orientation).toEqual([270, 0, 0]);
  });

  it("serializes dispatches without pausing an in-progress launch", async () => {
    vi.useFakeTimers();
    let finishPlacement: (() => void) | undefined;
    const place = vi.fn(
      () => new Promise<void>((resolve) => {
        finishPlacement = resolve;
      })
    );
    let isPaused = false;
    const pause = vi.fn((paused: boolean) => {
      isPaused = paused;
    });
    vi.spyOn(FuelEngine, "refuel").mockImplementation(() => undefined);
    (globalThis as any).unsafeWindow = {
      geofs: {
        pause,
        aircraft: {
          instance: {
            id: 2,
            llaLocation: [41.2, 28.8, 20],
            rigidBody: {},
            object3d: {},
            place,
          },
        },
      },
    };

    const options = {
      aircraftId: 2,
      originAirport: {
        icao: "LTFM",
        name: "Istanbul Airport",
        lat: 41.2753,
        lon: 28.7519,
        elevationFt: 325,
        heading: 90,
      },
      fuelPercent: 75,
    };
    const firstLaunch = SafeFlightLauncher.launchFlight(options);
    await vi.advanceTimersByTimeAsync(200);
    expect(place).toHaveBeenCalledOnce();
    expect(isPaused).toBe(false);

    // Opening a second dispatch surface can pause GeoFS after the first has
    // started; a rejected duplicate must release that pause without invoking
    // its onError callback.
    isPaused = true;
    const onError = vi.fn();
    const secondLaunch = await SafeFlightLauncher.launchFlight({ ...options, onError });
    expect(secondLaunch).toBe(false);
    expect(onError).not.toHaveBeenCalled();
    expect(isPaused).toBe(false);
    expect(pause).toHaveBeenCalledTimes(2);

    finishPlacement?.();
    // Drain the post-teleport scene-settle ticks (terrain streaming window).
    await vi.advanceTimersByTimeAsync(3000);
    await expect(firstLaunch).resolves.toBe(true);
    // start unpause + duplicate-release unpause + post-place force-unpause +
    // final resume — the post-place one clears any modal pause so terrain at
    // the new location can stream in (the mission-start freeze).
    expect(pause).toHaveBeenCalledTimes(4);
  });

  it("aborts instead of spawning with the previous aircraft after a load timeout", async () => {
    vi.useFakeTimers();
    const oldAircraft = {
      id: 1,
      llaLocation: [41.2, 28.8, 20],
      rigidBody: {},
      object3d: {},
      place: vi.fn(),
    };
    const setAircraft = vi.fn(() => new Promise<void>(() => undefined));
    const refuel = vi.spyOn(FuelEngine, "refuel");
    const onSuccess = vi.fn();
    const onError = vi.fn();

    (globalThis as any).unsafeWindow = {
      geofs: {
        pause: vi.fn(),
        aircraft: { instance: oldAircraft },
        setAircraft,
      },
    };

    const launch = SafeFlightLauncher.launchFlight({
      aircraftId: 2,
      originAirport: {
        icao: "LTFM",
        name: "Istanbul Airport",
        lat: 41.2753,
        lon: 28.7519,
        elevationFt: 325,
        heading: 90,
      },
      fuelPercent: 75,
      onSuccess,
      onError,
    });

    await vi.advanceTimersByTimeAsync(15_000);
    const result = await launch;

    expect(result).toBe(false);
    expect(setAircraft).toHaveBeenCalledWith(2);
    expect(refuel).not.toHaveBeenCalled();
    expect(oldAircraft.place).not.toHaveBeenCalled();
    expect(onSuccess).not.toHaveBeenCalled();
    expect(onError).toHaveBeenCalledOnce();
  });
});
