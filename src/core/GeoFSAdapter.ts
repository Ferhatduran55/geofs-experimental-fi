import Logger from "../shared/Logger";
import { isGeoFSPaused, observeGeoFSPause } from "./GeoFSRuntime";
import type { IEventBus } from "./types";

const log = Logger.create("GeoFSAdapter");
const AIRCRAFT_CHECK_INTERVAL_MS = 1_000;
const FLIGHT_TICK_RETRY_MS = 500;
const MAX_FLIGHT_TICK_RETRIES = 20;
const PARKING_BRAKE_TOGGLE_KEY = ";";

type FlightTick = (this: any, ...args: any[]) => any;

export class GeoFSAdapter {
  private eventBus: IEventBus;
  private lastAircraftId: string | number | null = null;
  private aircraftCheckTimer: number | null = null;
  private readyPollTimer: number | null = null;
  private flightTickRetryTimer: number | null = null;
  private flightTickRetryCount = 0;
  private frameCallbackHandle: any = null;
  private frameCallbackApi: any = null;
  private frameCallbackRegistered = false;
  private isHooked = false;
  private isDestroyed = false;
  private readyCallbackInvoked = false;
  private lifecycleGeneration = 0;
  private originalFlightTick: FlightTick | null = null;
  private flightTickOwner: any = null;
  private wrappedFlightTick: FlightTick | null = null;
  private pauseObserverDisposer: (() => void) | null = null;
  private parkingBrakeKeydownHandler: ((e: KeyboardEvent) => void) | null = null;

  constructor(eventBus: IEventBus) {
    this.eventBus = eventBus;
  }

  /**
   * Start listening to GeoFS lifecycle/flight APIs. Startup may arrive either
   * before or after this userscript, so both event registration and state
   * polling are used.
   */
  init(): void {
    if (this.isHooked) return;

    this.isHooked = true;
    this.isDestroyed = false;
    this.readyCallbackInvoked = false;
    const generation = ++this.lifecycleGeneration;

    this.waitForGeoFSReady(() => {
      if (this.isDestroyed || generation !== this.lifecycleGeneration) return;
      this.pauseObserverDisposer = observeGeoFSPause((unsafeWindow as any).geofs);
      this.setupAircraftMonitoring();
      this.setupFlightTickHook();
      this.setupFrameCallback();
      this.setupParkingBrakeToggle();
      this.eventBus.emit("geofs:ready", undefined as void);
      log.info("GeoFS Adapter initialized and connected");
    }, generation);
  }

  private waitForGeoFSReady(callback: () => void, generation: number): void {
    const complete = (fromStartupEvent = false) => {
      if (
        this.isDestroyed ||
        generation !== this.lifecycleGeneration ||
        this.readyCallbackInvoked
      ) {
        return;
      }

      const geofs = (unsafeWindow as any).geofs;
      if (!fromStartupEvent && !(geofs?.isReady || geofs?.aircraft?.instance)) {
        return;
      }

      this.readyCallbackInvoked = true;
      if (this.readyPollTimer !== null) {
        window.clearInterval(this.readyPollTimer);
        this.readyPollTimer = null;
      }
      callback();
    };

    complete();
    if (this.readyCallbackInvoked) return;

    this.readyPollTimer = window.setInterval(() => complete(), 500);

    const executeOnEventDone = (unsafeWindow as any).executeOnEventDone;
    if (typeof executeOnEventDone === "function") {
      try {
        executeOnEventDone("geofsStarted", () => complete(true));
      } catch (error) {
        log.warn("Could not subscribe to geofsStarted; polling GeoFS readiness instead.", error);
      }
    }
  }

  private setupAircraftMonitoring(): void {
    if (this.aircraftCheckTimer !== null || this.isDestroyed) return;

    const checkAircraft = () => {
      if (this.isDestroyed) return;
      const geofs = (unsafeWindow as any).geofs;
      const currentInstance = geofs?.aircraft?.instance;
      const currentId = currentInstance?.id;

      if (currentInstance && currentId !== undefined && currentId !== this.lastAircraftId) {
        this.lastAircraftId = currentId;
        const massKg = currentInstance.definition?.mass || 1500;
        const name =
          currentInstance.aircraftRecord?.name ||
          currentInstance.definition?.name ||
          "Unknown Aircraft";

        log.info(`Aircraft changed to: ${name} (ID: ${currentId}, Mass: ${massKg}kg)`);

        this.eventBus.emit("aircraft:changed", {
          id: currentId,
          name,
          definition: currentInstance.definition || {},
          engines: currentInstance.engines || [],
          massKg,
        });
      }
    };

    checkAircraft();
    this.aircraftCheckTimer = window.setInterval(
      checkAircraft,
      AIRCRAFT_CHECK_INTERVAL_MS
    );
  }

  private setupFlightTickHook(): void {
    if (this.isDestroyed || this.originalFlightTick) return;

    const flight = (unsafeWindow as any).flight;
    if (!flight || typeof flight.tick !== "function") {
      if (this.flightTickRetryCount >= MAX_FLIGHT_TICK_RETRIES) {
        log.warn(
          `GeoFS flight.tick was not available after ${MAX_FLIGHT_TICK_RETRIES} retries; flight telemetry is unavailable.`
        );
        return;
      }

      this.flightTickRetryCount += 1;
      this.flightTickRetryTimer = window.setTimeout(() => {
        this.flightTickRetryTimer = null;
        this.setupFlightTickHook();
      }, FLIGHT_TICK_RETRY_MS);
      return;
    }

    const original = flight.tick as FlightTick;
    this.originalFlightTick = original;
    this.flightTickOwner = flight;
    const adapter = this;

    this.wrappedFlightTick = function (this: any, ...args: any[]) {
      const result = original.apply(this, args);
      adapter.emitFlightTick(args[0]);
      return result;
    };
    flight.tick = this.wrappedFlightTick;

    log.debug("Hooked into GeoFS flight.tick");
  }

  private emitFlightTick(deltaTimeArg: unknown): void {
    if (this.isDestroyed) return;

    const geofs = (unsafeWindow as any).geofs;
    if (!geofs || isGeoFSPaused(geofs)) return;

    const instance = geofs.aircraft?.instance;
    if (!instance) return;

    const animation = geofs.animation?.values || {};
    const lla = Array.isArray(instance.llaLocation) ? instance.llaLocation : [0, 0, 0];
    const deltaTime = Number(deltaTimeArg);
    const accelerationZ = Number(animation.accZ);

    this.eventBus.emit("flight:tick", {
      deltaTime: Number.isFinite(deltaTime) && deltaTime > 0 ? deltaTime : 0.016,
      kias: Number(animation.kias) || 0,
      altitudeFt:
        animation.altitude !== undefined
          ? (Number(animation.altitude) || 0) * 3.28084
          : (Number(lla[2]) || 0) * 3.28084,
      verticalSpeedFpm: Number(animation.verticalSpeed) || 0,
      gForce: Number.isFinite(accelerationZ)
        ? Math.abs(accelerationZ / 9.8)
        : 1,
      groundContact: instance.groundContact === true,
      lla: [Number(lla[0]) || 0, Number(lla[1]) || 0, Number(lla[2]) || 0],
    });
  }

  private setupFrameCallback(): void {
    if (this.isDestroyed || this.frameCallbackRegistered) return;

    const api = (unsafeWindow as any).geofs?.api;
    if (typeof api?.addFrameCallback !== "function") return;

    try {
      this.frameCallbackHandle = api.addFrameCallback(() => {
        if (!this.isDestroyed) this.eventBus.emit("flight:frame", undefined as void);
      }, "efiCoreFrame");
      this.frameCallbackApi = api;
      this.frameCallbackRegistered = true;
      log.debug("Registered GeoFS frame callback");
    } catch (error) {
      log.warn("Could not register GeoFS frame callback.", error);
    }
  }

  /**
   * Toggle the GeoFS parking brake with the `;` key. After stopping with the
   * brakes, pressing `;` locks the aircraft in place and pressing it again
   * releases it.
   *
   * Uses GeoFS's canonical `controls.setters.toggleParkingBrake.set()` setter —
   * the exact call GeoFS's own `;` keybind performs internally (`;`, keycode
   * 186, via `geofs.preferences.keyboard.keys["Parking brake"]`). The setter
   * flips `controls.parkingBrake`; GeoFS's per-frame `controls.update()` then
   * forces `controls.brakes=1` while that flag is set, and the brake physics
   * (`flight.tick`) reads `controls.brakes` to apply the braking force. So the
   * setter engages the real brake physics — it is NOT a UI-only flag.
   *
   * Note: `toggleParkingBrake.set()` does NOT write `aircraft.instance.brakesOn`
   * (only `controls.setters.setBrakes.set()` does), so the engaged state must be
   * read from `controls.parkingBrake`, not from `brakesOn`. The toggle is
   * applied silently — no toast. The listener runs in the capture phase and
   * stops propagation so GeoFS's document-level `;` handler cannot fire a
   * second, conflicting toggle in the same keypress.
   */
  private setupParkingBrakeToggle(): void {
    if (this.parkingBrakeKeydownHandler) return;

    const handler = (e: KeyboardEvent) => {
      if (e.key !== PARKING_BRAKE_TOGGLE_KEY) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)
      ) {
        return;
      }

      // Capture phase runs before GeoFS's document-level bubble handler, so
      // stopping propagation here guarantees exactly one toggle per press.
      e.stopPropagation();

      const geofs = (unsafeWindow as any).geofs;
      const controls =
        (unsafeWindow as any).controls || geofs?.aircraft?.instance?.controls;
      if (!controls) return;

      try {
        const setter = controls.setters?.toggleParkingBrake;
        if (setter && typeof setter.set === "function") {
          setter.set();
        }
      } catch (err) {
        log.warn("Failed to toggle parking brake:", err);
        return;
      }

      // Read the post-toggle state from the value the setter actually writes:
      // `controls.parkingBrake`. (`aircraft.instance.brakesOn` is only written
      // by `setBrakes.set()`, not by `toggleParkingBrake.set()`, so reading it
      // here would always report false even when the parking brake is engaged.)
      const engaged = Boolean(controls?.parkingBrake);
      log.info(`Parking brake toggled (engaged=${engaged}) via '${PARKING_BRAKE_TOGGLE_KEY}'`);
    };

    this.parkingBrakeKeydownHandler = handler;
    window.addEventListener("keydown", handler, true);
    log.debug("Installed parking brake toggle shortcut (';')");
  }

  destroy(): void {
    if (this.isDestroyed) return;
    this.isDestroyed = true;
    this.isHooked = false;
    this.lifecycleGeneration += 1;

    if (this.readyPollTimer !== null) {
      window.clearInterval(this.readyPollTimer);
      this.readyPollTimer = null;
    }
    if (this.aircraftCheckTimer !== null) {
      window.clearInterval(this.aircraftCheckTimer);
      this.aircraftCheckTimer = null;
    }
    if (this.flightTickRetryTimer !== null) {
      window.clearTimeout(this.flightTickRetryTimer);
      this.flightTickRetryTimer = null;
    }

    if (
      this.frameCallbackRegistered &&
      typeof this.frameCallbackApi?.removeFrameCallback === "function"
    ) {
      try {
        this.frameCallbackApi.removeFrameCallback(this.frameCallbackHandle);
      } catch (error) {
        log.warn("Could not remove GeoFS frame callback.", error);
      }
    }
    this.frameCallbackHandle = null;
    this.frameCallbackApi = null;
    this.frameCallbackRegistered = false;

    this.pauseObserverDisposer?.();
    this.pauseObserverDisposer = null;

    if (this.parkingBrakeKeydownHandler) {
      window.removeEventListener("keydown", this.parkingBrakeKeydownHandler, true);
      this.parkingBrakeKeydownHandler = null;
    }

    if (
      this.flightTickOwner &&
      this.wrappedFlightTick &&
      this.originalFlightTick &&
      this.flightTickOwner.tick === this.wrappedFlightTick
    ) {
      this.flightTickOwner.tick = this.originalFlightTick;
    }
    this.originalFlightTick = null;
    this.flightTickOwner = null;
    this.wrappedFlightTick = null;
    this.flightTickRetryCount = 0;
    this.lastAircraftId = null;

    log.info("GeoFS Adapter destroyed");
  }
}
