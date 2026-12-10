import { beforeEach, describe, expect, it, vi } from "vitest";
import { EventBus } from "../core/EventBus";
import { ModuleRunner } from "../core/ModuleRunner";
import { UIRegistry } from "../core/UIRegistry";
import type { ICoreEngine, IModule } from "../core/types";
import Storage from "../shared/Storage";

describe("ModuleRunner dependency enforcement", () => {
  let runner: ModuleRunner;
  let core: ICoreEngine;
  let storedValues: Record<string, any>;

  const makeModule = (
    id: string,
    requires: string[] = [],
    overrides: Partial<IModule> = {}
  ): IModule => ({
    id,
    name: id,
    version: "test",
    requires,
    init: vi.fn(),
    enable: vi.fn(),
    disable: vi.fn(),
    ...overrides,
  });

  beforeEach(() => {
    storedValues = {};
    Storage.clearCache();
    (globalThis as any).GM = {
      getValue: vi.fn((key: string, fallback: any) =>
        Promise.resolve(storedValues[key] ?? fallback)
      ),
      setValue: vi.fn((key: string, value: any) => {
        storedValues[key] = value;
      }),
      deleteValue: vi.fn((key: string) => {
        delete storedValues[key];
      }),
      listValues: vi.fn(() => Promise.resolve(Object.keys(storedValues))),
    };

    const eventBus = new EventBus();
    const ui = new UIRegistry();
    core = {
      version: "test",
      eventBus,
      ui,
      modules: undefined as any,
      start: vi.fn(),
      reload: vi.fn(),
    };
    runner = new ModuleRunner(core, eventBus, ui);
    (core as any).modules = runner;
  });

  it("automatically enables career before transport and market modules", async () => {
    const career = makeModule("career");
    const transport = makeModule("transport", ["career"], { defaultEnabled: false });
    const market = makeModule("market", ["career"], { defaultEnabled: false });
    runner.register(career);
    runner.register(transport);
    runner.register(market);

    const enabled = await runner.enable("transport");

    expect(enabled).toBe(true);
    expect(runner.isEnabled("career")).toBe(true);
    expect(runner.isEnabled("transport")).toBe(true);
    expect(runner.isEnabled("market")).toBe(false);
    expect(career.enable).toHaveBeenCalledOnce();
    expect(transport.enable).toHaveBeenCalledOnce();
  });

  it("disables active dependents when career is turned off", async () => {
    const career = makeModule("career");
    const transport = makeModule("transport", ["career"], { defaultEnabled: false });
    runner.register(career);
    runner.register(transport);
    await runner.enable("transport");

    const disabled = await runner.disable("career");

    expect(disabled).toBe(true);
    expect(runner.isEnabled("career")).toBe(false);
    expect(runner.isEnabled("transport")).toBe(false);
    expect(transport.disable).toHaveBeenCalledOnce();
    expect(career.disable).toHaveBeenCalledOnce();
  });

  it("returns the actual state when a module fails to enable", async () => {
    const failed = makeModule("unstable", [], {
      enable: vi.fn().mockRejectedValue(new Error("activation failed")),
    });
    runner.register(failed);

    const result = await runner.toggle("unstable");

    expect(result).toBe(false);
    expect(runner.isEnabled("unstable")).toBe(false);
  });
});
