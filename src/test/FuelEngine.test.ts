import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import FuelEngine from "../modules/fuel/FuelEngine";
import Storage from "../shared/Storage";

describe("FuelEngine tuning bounds", () => {
  beforeEach(() => {
    (globalThis as any).unsafeWindow = { geofs: { aircraft: { instance: null } } };
    vi.spyOn(Storage, "write").mockImplementation(() => undefined);
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("keeps fuel tuning within the ranges exposed by the settings sliders", () => {
    FuelEngine.setCapacityMultiplier(0.1);
    expect(FuelEngine.capacityMultiplier).toBe(0.5);

    FuelEngine.setCapacityMultiplier(2.5);
    expect(FuelEngine.capacityMultiplier).toBe(2.0);

    FuelEngine.setConsumptionMultiplier(0.05);
    expect(FuelEngine.consumptionMultiplier).toBe(0.2);

    FuelEngine.setConsumptionMultiplier(4);
    expect(FuelEngine.consumptionMultiplier).toBe(3.0);
  });
});

describe("FuelEngine NaN hardening", () => {
  beforeEach(() => {
    (globalThis as any).unsafeWindow = { geofs: { aircraft: { instance: { id: 7, definition: { mass: 14000 } } } } };
  });

  afterEach(() => {
    vi.restoreAllMocks();
    FuelEngine.fuelPercentage = 100;
    FuelEngine.currentFuelGal = 0;
    FuelEngine.fuelCapacityGal = 1;
  });

  it("refuels to a finite tank even when fed NaN", () => {
    FuelEngine.fuelCapacityGal = 100;
    FuelEngine.refuel(NaN);
    expect(FuelEngine.fuelPercentage).toBe(100);
    expect(Number.isFinite(FuelEngine.currentFuelGal)).toBe(true);
  });

  it("restores a sane percentage when the stored state is poisoned", async () => {
    vi.spyOn(Storage, "get").mockImplementation(async (key: string) => (key === "fuel_system_percentage" ? NaN : undefined));
    const state = await FuelEngine.loadFuelState(7);
    expect(state.percentage).toBe(100);
  });

  it("recalculateCapacity never inherits a NaN percentage", () => {
    FuelEngine.fuelPercentage = NaN;
    FuelEngine.recalculateCapacity();
    expect(Number.isFinite(FuelEngine.currentFuelGal)).toBe(true);
    expect(Number.isFinite(FuelEngine.fuelPercentage)).toBe(true);
    expect(FuelEngine.fuelPercentage).toBe(100);
  });
});
