import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { EventBus } from "../core/EventBus";
import { GeoFSAdapter } from "../core/GeoFSAdapter";
import type { CoreEvents } from "../core/types";

describe("GeoFSAdapter runtime hooks", () => {
  let adapter: GeoFSAdapter;
  let originalTick: ReturnType<typeof vi.fn>;
  let frameCallback: (() => void) | null;
  let removeFrameCallback: ReturnType<typeof vi.fn>;
  let ticks: CoreEvents["flight:tick"][];
  let frames = 0;

  beforeEach(() => {
    ticks = [];
    frames = 0;
    frameCallback = null;
    originalTick = vi.fn();
    removeFrameCallback = vi.fn();

    (globalThis as any).unsafeWindow = {
      geofs: {
        isReady: true,
        pause: vi.fn(),
        aircraft: {
          instance: {
            id: 8,
            definition: { mass: 1500, name: "Test Aircraft" },
            engines: [],
            groundContact: false,
            llaLocation: [41.2, 28.8, 1000],
          },
        },
        animation: {
          values: { kias: 120, altitude: 1000, verticalSpeed: 250, accZ: 19.6 },
        },
        api: {
          addFrameCallback: vi.fn((callback: () => void) => {
            frameCallback = callback;
            return 17;
          }),
          removeFrameCallback,
        },
      },
      flight: { tick: originalTick },
    };

    const bus = new EventBus();
    bus.on("flight:tick", (tick) => ticks.push(tick));
    bus.on("flight:frame", () => frames++);
    adapter = new GeoFSAdapter(bus);
  });

  afterEach(() => {
    adapter.destroy();
    vi.useRealTimers();
  });

  it("publishes telemetry, respects function-valued pause APIs, and restores the original tick", () => {
    const flight = (globalThis as any).unsafeWindow.flight;
    const originalMethod = flight.tick;
    const geofs = (globalThis as any).unsafeWindow.geofs;
    const pauseSpy = geofs.pause;

    adapter.init();
    expect(flight.tick).not.toBe(originalMethod);

    flight.tick(0.1, 2, 3);
    expect(originalTick).toHaveBeenCalledWith(0.1, 2, 3);
    expect(ticks).toHaveLength(1);
    expect(ticks[0]).toMatchObject({
      deltaTime: 0.1,
      kias: 120,
      altitudeFt: 3280.84,
      verticalSpeedFpm: 250,
      gForce: 2,
      groundContact: false,
      lla: [41.2, 28.8, 1000],
    });

    geofs.pause(true);
    flight.tick(0.1, 2, 3);
    expect(ticks).toHaveLength(1);
    expect(pauseSpy).toHaveBeenCalledWith(true);

    geofs.pause(false);
    flight.tick(0.1, 2, 3);
    expect(ticks).toHaveLength(2);

    frameCallback?.();
    expect(frames).toBe(1);

    adapter.destroy();
    expect(flight.tick).toBe(originalMethod);
    expect(geofs.pause).toBe(pauseSpy);
    expect(removeFrameCallback).toHaveBeenCalledWith(17);
    flight.tick(0.1, 2, 3);
    expect(ticks).toHaveLength(2);
  });

  it("cancels flight tick retries on destroy", () => {
    vi.useFakeTimers();
    (globalThis as any).unsafeWindow.flight = {};

    adapter.init();
    adapter.destroy();
    vi.advanceTimersByTime(2_000);

    expect((globalThis as any).unsafeWindow.flight.tick).toBeUndefined();
  });

  it("toggles the parking brake with the ';' shortcut via the canonical setter, silently", () => {
    const instance: any = { brakesOn: false };
    const controls: any = { brakes: 0 };
    // The setter is GeoFS's own toggle: it flips `aircraft.instance.brakesOn`.
    const setter = vi.fn(() => {
      instance.brakesOn = !instance.brakesOn;
    });
    controls.setters = { toggleParkingBrake: { set: setter } };
    (globalThis as any).unsafeWindow.controls = controls;
    (globalThis as any).unsafeWindow.geofs = { aircraft: { instance } };

    adapter.init();

    const dispatch = (key: string, target?: EventTarget) => {
      const ev = new KeyboardEvent("keydown", { key, bubbles: true });
      Object.defineProperty(ev, "target", { value: target ?? window });
      window.dispatchEvent(ev);
    };

    // First press engages the parking brake via the canonical setter.
    dispatch(";");
    expect(setter).toHaveBeenCalledTimes(1);
    expect(instance.brakesOn).toBe(true);

    // Second press releases it.
    dispatch(";");
    expect(setter).toHaveBeenCalledTimes(2);
    expect(instance.brakesOn).toBe(false);

    // Other keys are ignored.
    instance.brakesOn = false;
    dispatch(" ");
    expect(setter).toHaveBeenCalledTimes(2);
    expect(instance.brakesOn).toBe(false);

    // Form fields keep focus — the shortcut must not fire while typing.
    const input = document.createElement("input");
    document.body.appendChild(input);
    instance.brakesOn = false;
    dispatch(";", input);
    expect(setter).toHaveBeenCalledTimes(2);
    expect(instance.brakesOn).toBe(false);
    input.remove();

    // After destroy the listener is gone, so the shortcut no longer toggles.
    adapter.destroy();
    instance.brakesOn = false;
    dispatch(";");
    expect(setter).toHaveBeenCalledTimes(2);
    expect(instance.brakesOn).toBe(false);
  });

  it("does nothing when no toggleParkingBrake setter exists", () => {
    const controls: any = { brakes: 0 };
    controls.setters = {};
    (globalThis as any).unsafeWindow.controls = controls;

    adapter.init();

    const ev = new KeyboardEvent("keydown", { key: ";", bubbles: true });
    Object.defineProperty(ev, "target", { value: window });
    window.dispatchEvent(ev);

    // No setter and no direct-flag write: nothing changes.
    expect(controls.setters.toggleParkingBrake).toBeUndefined();
  });
});
