import { afterEach, describe, expect, it, vi } from "vitest";
import SafeFlightLauncher from "../modules/career/SafeFlightLauncher";
import FuelEngine from "../modules/fuel/FuelEngine";

describe("SafeFlightLauncher failure safety", () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.useRealTimers();
    delete (globalThis as any).__efiNoRender;
  });

  it("keeps GeoFS paused when rendering is frozen for live tests", async () => {
    vi.useFakeTimers();
    let isPaused = true;
    const pause = vi.fn((paused: boolean) => {
      isPaused = paused;
    });
    const place = vi.fn();
    vi.spyOn(FuelEngine, "refuel").mockImplementation(() => undefined);
    (globalThis as any).__efiNoRender = true;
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
    await vi.advanceTimersByTimeAsync(200);

    await expect(launch).resolves.toBe(true);
    expect(place).toHaveBeenCalledOnce();
    expect(pause).not.toHaveBeenCalled();
    expect(isPaused).toBe(true);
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
    await expect(firstLaunch).resolves.toBe(true);
    expect(pause).toHaveBeenCalledTimes(3);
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
