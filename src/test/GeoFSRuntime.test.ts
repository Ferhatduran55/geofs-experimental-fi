import { describe, expect, it, vi } from "vitest";
import { isGeoFSPaused, setGeoFSPaused } from "../core/GeoFSRuntime";

describe("GeoFS pause compatibility", () => {
  it("calls a function-valued pause API without overwriting it", () => {
    const pause = vi.fn();
    const geofs = { pause };

    expect(setGeoFSPaused(geofs, true)).toBe(true);
    expect(geofs.pause).toBe(pause);
    expect(pause).toHaveBeenCalledWith(true);
    expect(isGeoFSPaused(geofs)).toBe(true);

    setGeoFSPaused(geofs, false);
    expect(pause).toHaveBeenLastCalledWith(false);
    expect(isGeoFSPaused(geofs)).toBe(false);
  });

  it("updates a boolean pause flag", () => {
    const geofs: { pause: boolean } = { pause: false };

    expect(setGeoFSPaused(geofs, true)).toBe(true);
    expect(geofs.pause).toBe(true);
    expect(isGeoFSPaused(geofs)).toBe(true);
  });

  it("supports an explicit setPaused method when pause is not exposed", () => {
    const setPaused = vi.fn();
    const geofs = { setPaused };

    expect(setGeoFSPaused(geofs, true)).toBe(true);
    expect(setPaused).toHaveBeenCalledWith(true);
    expect(isGeoFSPaused(geofs)).toBe(true);
  });
});
