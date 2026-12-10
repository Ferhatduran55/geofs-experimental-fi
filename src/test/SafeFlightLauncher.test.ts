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
