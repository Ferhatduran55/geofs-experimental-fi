import Logger from "../../shared/Logger";
import Notify from "../../shared/Notify";
import { setGeoFSPaused } from "../../core/GeoFSRuntime";
import FuelEngine from "../fuel/FuelEngine";
import type { AirportInfo } from "./AirportDatabase";

const log = Logger.create("SafeFlightLauncher");

export interface LaunchOptions {
  aircraftId: string | number;
  originAirport: AirportInfo;
  fuelPercent: number;
  onSuccess?: () => void | Promise<void>;
  onError?: (err: any) => void;
}

export class SafeFlightLauncher {
  private static launchInProgress = false;

  /** Post-teleport scene settle window (terrain streaming). Tests set it to 0. */
  static sceneSettleMs = 2500;

  /**
   * Called around every spawn (switch/place/settle). CareerModule arms its
   * crash-detection grace window through this hook: GeoFS drops the aircraft
   * for a beat while a model loads and can flag `crashed` — that must never
   * fail an active mission. Kept as a callback to avoid an import cycle.
   */
  static onSpawn: (() => void) | null = null;

  /**
   * Safely loads aircraft, positions it on runway threshold, engages brakes,
   * refuels and resets Cesium camera so it never freezes or desyncs.
   */
  static async launchFlight(options: LaunchOptions): Promise<boolean> {
    SafeFlightLauncher.onSpawn && SafeFlightLauncher.onSpawn();
    const geofs = (unsafeWindow as any).geofs;
    if (!geofs) {
      const error = new Error("GeoFS engine is not available");
      options.onError?.(error);
      Notify.errorNow(error.message);
      return false;
    }

    if (this.launchInProgress) {
      const error = new Error("Another flight is already being prepared. Please wait for it to finish.");
      // A second modal may have paused GeoFS while opening. Keep the first
      // serialized dispatch running, but do not call onError because its UI
      // callback may pause the simulator again.
      setGeoFSPaused(geofs, false);
      Notify.errorNow(error.message);
      return false;
    }

    this.launchInProgress = true;
    try {
      const targetAcId = Number(options.aircraftId);
      if (!Number.isFinite(targetAcId) || targetAcId <= 0) {
        throw new Error(`Invalid aircraft ID "${options.aircraftId}".`);
      }

      const currentInst = geofs.aircraft?.instance;
      const currentId = Number(currentInst?.id);

      log.info(`Launching flight: targetAcId=${targetAcId}, currentId=${currentId}, airport=${options.originAirport.icao}`);

      // Ensure GeoFS / Cesium frame loop is unpaused so 3D glTF textures and meshes compile cleanly
      setGeoFSPaused(geofs, false);

      // 1. Change Aircraft if necessary, then wait for the requested instance
      // and its 3D model / physics entity to be ready.
      let loadRequest: unknown;
      if (currentId !== targetAcId) {
        Notify.infoNow("Loading aircraft model...");
        if (typeof geofs.setAircraft === "function") {
          loadRequest = geofs.setAircraft(targetAcId);
        } else if (typeof geofs.aircraft?.loadAircraft === "function") {
          loadRequest = geofs.aircraft.loadAircraft(targetAcId);
        } else if (typeof currentInst?.change === "function") {
          loadRequest = currentInst.change(targetAcId);
        } else {
          throw new Error("This GeoFS build does not expose a supported aircraft loader.");
        }

        if (loadRequest === false) {
          throw new Error(`GeoFS rejected aircraft ${targetAcId}.`);
        }
      }

      // Check readiness even when the requested aircraft was already selected.
      // Some GeoFS builds return a loader promise that never settles even after
      // the model is ready, so readiness and promise rejection are observed in
      // parallel under one bounded timeout.
      const aircraftReady = await this.waitForAircraftReady(targetAcId, 15000, loadRequest);
      if (!aircraftReady) {
        throw new Error(`Aircraft ${targetAcId} did not finish loading in time.`);
      }

      // 2. Refuel Aircraft
      SafeFlightLauncher.onSpawn && SafeFlightLauncher.onSpawn();
      FuelEngine.refuel(options.fuelPercent);

      // 3. Position Aircraft precisely on runway threshold
      const dep = options.originAirport;
      let heading = dep.heading !== undefined ? dep.heading : 270;
      let elevMeters = Number(dep.elevationFt || 0) / 3.28084;
      let placeCoord: [number, number, number] = [dep.lat, dep.lon, elevMeters + 1.2];

      if (typeof geofs.runways?.getNearestRunway === "function") {
        try {
          const rw = geofs.runways.getNearestRunway([dep.lat, dep.lon, 0]);
          if (rw) {
            const loc = rw.threshold || rw.location;
            if (loc && Array.isArray(loc) && loc.length >= 2) {
              const rElev = Number(rw.elevation || (loc.length > 2 ? loc[2] : 0) || 0);
              placeCoord = [Number(loc[0]), Number(loc[1]), rElev + 1.2];
            }
            if (typeof rw.heading === "number") heading = rw.heading;
          }
        } catch (e) {}
      }

      // Give a brief tick for physics engine before placing
      await new Promise((r) => setTimeout(r, 200));

      const newInst = geofs.aircraft?.instance;
      if (!newInst) {
        throw new Error("GeoFS has no active aircraft after the load step.");
      }
      if (Number(newInst.id) !== targetAcId) {
        throw new Error(`GeoFS loaded aircraft ${newInst.id}, expected ${targetAcId}.`);
      }

      // Pass orientation as Euler vector [heading, 0, 0] to avoid NaN pitch/roll matrix issues.
      const orientationVec: [number, number, number] = [heading, 0, 0];
      if (typeof newInst.place === "function") {
        await Promise.resolve(newInst.place(placeCoord, orientationVec));
      } else if (typeof geofs.flyTo === "function") {
        await Promise.resolve(geofs.flyTo([placeCoord[0], placeCoord[1], placeCoord[2], heading]));
      } else {
        throw new Error("This GeoFS build does not expose a supported aircraft positioning method.");
      }

      // Re-hook Cesium camera target and reset camera orientation.
      if (geofs.camera) {
        try {
          if (typeof geofs.camera.setTarget === "function") {
            geofs.camera.setTarget(newInst);
          }
          if (typeof geofs.camera.setCurrentView === "function") {
            geofs.camera.setCurrentView(0);
          }
          if (typeof geofs.camera.reset === "function") {
            geofs.camera.reset();
          }
          if (typeof geofs.camera.update === "function") {
            geofs.camera.update(0);
          }
        } catch (camErr) {
          log.warn("Camera reset warning:", camErr);
        }
      }

      // Force-clear any pause a modal may have set while we were loading — a
      // paused scene never streams terrain at the new location and the world
      // stays empty ("frozen") around the teleported aircraft.
      setGeoFSPaused(geofs, false);
      try {
        if (typeof (geofs as any).pauseLevel === "number") (geofs as any).pauseLevel = 0;
        if ("userPause" in geofs) (geofs as any).userPause = false;
        if ("absolutePause" in geofs) (geofs as any).absolutePause = false;
      } catch {}

      // Keep Cesium rendering briefly so terrain tiles at the new location
      // stream in (requestRenderMode only loads tiles on render ticks). Ticks
      // are counted, not timed, so fake-timer tests can drain the loop.
      const scene = geofs.api?.viewer?.scene;
      const settleMs = Math.max(0, SafeFlightLauncher.sceneSettleMs);
      if (settleMs > 0) {
        const settleTicks = Math.ceil(settleMs / 150);
        await new Promise<void>((resolve) => {
          let ticks = 0;
          const timer = setInterval(() => {
            try {
              if (scene?.requestRender) scene.requestRender();
              if (geofs.camera?.update) geofs.camera.update(0);
            } catch (_) {}
            if (++ticks >= settleTicks) {
              clearInterval(timer);
              resolve();
            }
          }, 150);
        });
      }

      // Engage parking brakes and zero throttle.
      const controls = (unsafeWindow as any).controls || newInst.controls;
      if (controls) {
        controls.throttle = 0;
        controls.brakes = 1;
        controls.parkingBrakes = 1;
        controls.airbrakes = 0;
        controls.pitch = 0;
        controls.roll = 0;
        controls.yaw = 0;
      }

      // Zero linear velocity.
      if (newInst.rigidBody && typeof newInst.rigidBody.setLinearVelocity === "function") {
        const Cesium = (unsafeWindow as any).Cesium;
        if (Cesium?.Cartesian3) {
          newInst.rigidBody.setLinearVelocity(new Cesium.Cartesian3(0, 0, 0));
        }
      }

      // 4. Resume Game
      setGeoFSPaused(geofs, false);

      log.info("Flight successfully launched on runway threshold");
      await options.onSuccess?.();
      return true;
    } catch (err) {
      log.error("Failed to safely launch flight:", err);
      options.onError?.(err);
      Notify.errorNow("Failed to start flight: " + String(err));
      return false;
    } finally {
      this.launchInProgress = false;
    }
  }

  private static waitForAircraftReady(
    targetId: number,
    timeoutMs: number,
    loadRequest?: unknown
  ): Promise<boolean> {
    return new Promise((resolve, reject) => {
      const startTime = Date.now();
      let settled = false;
      let checkInterval: number | null = null;
      let timeoutTimer: number | null = null;

      const finish = (ready: boolean, error?: unknown) => {
        if (settled) return;
        settled = true;
        if (checkInterval !== null) window.clearInterval(checkInterval);
        if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
        if (error !== undefined) reject(error);
        else resolve(ready);
      };

      const check = () => {
        const geofs = (unsafeWindow as any).geofs;
        const instance = geofs?.aircraft?.instance;

        // Keep Cesium rendering while the aircraft model loads.
        if (typeof geofs?.api?.viewer?.scene?.requestRender === "function") {
          try {
            geofs.api.viewer.scene.requestRender();
          } catch (_) {}
        }

        const hasPosition =
          Array.isArray(instance?.llaLocation) && instance.llaLocation.length >= 3;
        const hasPhysicsAndModel = Boolean(
          instance?.rigidBody && (instance.object3d || instance.models)
        );

        if (
          instance &&
          Number(instance.id) === targetId &&
          hasPosition &&
          hasPhysicsAndModel
        ) {
          finish(true);
          return;
        }

        if (Date.now() - startTime >= timeoutMs) {
          log.warn(
            `Aircraft loading timed out after ${timeoutMs}ms; aborting runway dispatch.`
          );
          finish(false);
        }
      };

      if (
        loadRequest &&
        typeof (loadRequest as PromiseLike<unknown>).then === "function"
      ) {
        Promise.resolve(loadRequest).catch((error) => {
          log.warn("GeoFS rejected the aircraft load request.", error);
          finish(false, error);
        });
      }

      checkInterval = window.setInterval(check, 100);
      timeoutTimer = window.setTimeout(() => check(), timeoutMs);
      check();
    });
  }
}

export default SafeFlightLauncher;
