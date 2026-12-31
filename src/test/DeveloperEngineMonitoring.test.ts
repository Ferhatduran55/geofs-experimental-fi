// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import DeveloperEngine from "../modules/developer/DeveloperEngine";

describe("DeveloperEngine performance monitoring (lazy start)", () => {
  let rafSpy: ReturnType<typeof vi.spyOn>;

  beforeEach(() => {
    // Mock GM for testing Storage operations
    (globalThis as any).GM = {
      setValue: vi.fn(),
      getValue: vi.fn().mockResolvedValue(null),
      deleteValue: vi.fn(),
      listValues: vi.fn().mockResolvedValue([]),
    };
    DeveloperEngine.clearLogs();
    rafSpy = vi.spyOn(window, "requestAnimationFrame").mockReturnValue(1);
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation(() => undefined);
  });

  afterEach(() => {
    DeveloperEngine.destroy();
    rafSpy.mockRestore();
  });

  it("does not start the per-frame profiler on init", async () => {
    await DeveloperEngine.init();
    expect(rafSpy).not.toHaveBeenCalled();
  });

  it("starts the profiler when a change listener subscribes", async () => {
    await DeveloperEngine.init();
    expect(rafSpy).not.toHaveBeenCalled();

    const unbind = DeveloperEngine.addChangeListener(() => {});
    expect(rafSpy).toHaveBeenCalledTimes(1);

    // Starting twice must not schedule a second loop
    DeveloperEngine.addChangeListener(() => {});
    expect(rafSpy).toHaveBeenCalledTimes(1);

    unbind();
  });

  it("starts the profiler when verbose debug mode is enabled", async () => {
    await DeveloperEngine.init();
    expect(rafSpy).not.toHaveBeenCalled();

    DeveloperEngine.setDebugMode(true);
    expect(rafSpy).toHaveBeenCalledTimes(1);

    DeveloperEngine.setDebugMode(false);
  });
});
