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
