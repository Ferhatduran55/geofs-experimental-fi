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
      // callback may pause the simulator again. Frozen test runs own the
      // pause state themselves and must not be unpaused here.
      if (!(globalThis as any).__efiNoRender) {
        setGeoFSPaused(geofs, false);
      }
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

      // Ensure GeoFS / Cesium frame loop is unpaused so 3D glTF textures and meshes compile cleanly.
      // Frozen test runs keep the sim paused on purpose (terrain work is
      // drained by the terrain-settle window after placement instead).
      if (!(globalThis as any).__efiNoRender) {
        setGeoFSPaused(geofs, false);
      }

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
      // GeoFS rows encode "unknown heading" as -1 — never feed a negative
      // heading into placement orientation.
      const rawHeading = Number(dep.heading);
      const heading =
        Number.isFinite(rawHeading) && rawHeading >= 0
          ? ((Math.round(rawHeading) % 360) + 360) % 360
          : 270;
      // Registry rows (especially positional GeoFS rows) may carry no
      // elevation. Placing at ~0 m MSL on a hill buries the aircraft in the
      // terrain and GeoFS's physics/terrain resolution wedges the page —
      // sample the real ground height when the airport has none.
      let elevMeters = Number(dep.elevationFt || 0) / 3.28084;
      if (!(elevMeters > 0)) {
        const sampled = await SafeFlightLauncher.sampleGroundMeters(geofs, dep.lat, dep.lon);
        if (sampled !== null && Number.isFinite(sampled) && sampled > 0) elevMeters = sampled;
      }
      const placeCoord: [number, number, number] = [dep.lat, dep.lon, elevMeters + 1.2];
      log.info(
        `placing at ${dep.lat.toFixed(4)},${dep.lon.toFixed(4)} elev ${(elevMeters * 3.28084).toFixed(0)} ft (heading ${heading})`
      );

      // Placement uses the requested airport only. GeoFS's native
      // `runways.getNearestRunway` is deliberately NOT called here either: it
      // was observed hanging the main thread (for minutes) while GeoFS rebuilds
      // its runway collections mid-flight, wedging every later
      // Runtime.evaluate. The airport object already carries threshold
      // coordinates and heading.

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
      // Snapshot the pre-place position: the frozen-run settle window below
      // only unpauses for FAR placements (same-region hops queue no terrain).
      const prevLla: [number, number] | null = (() => {
        try {
          const inst: any = (newInst as any) || geofs.aircraft?.instance;
          const l = inst?.llaLocation || inst?.lla;
          return Array.isArray(l) && Number.isFinite(l[0]) && Number.isFinite(l[1])
            ? [l[0], l[1]]
            : null;
        } catch {
          return null;
        }
      })();
      const placeCall =
        typeof newInst.place === "function"
          ? newInst.place(placeCoord, orientationVec)
          : typeof geofs.flyTo === "function"
            ? geofs.flyTo([placeCoord[0], placeCoord[1], placeCoord[2], heading])
            : null;
      if (placeCall === null) {
        throw new Error("This GeoFS build does not expose a supported aircraft positioning method.");
      }
      // Placement must never hang the launch forever: some GeoFS builds return
      // a promise that never settles even though the aircraft was placed.
      await Promise.race([
        Promise.resolve(placeCall),
        new Promise((resolve) => setTimeout(resolve, 12000)),
      ]);
      log.info("placement promise settled (or 12s elapsed) — continuing the launch");

      // Re-hook Cesium camera target and reset camera orientation (visual
      // only — skipped in frozen test runs where rendering is disabled).
      if (geofs.camera && !(globalThis as any).__efiNoRender) {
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

      log.info("camera reset done");
      // Force-clear any pause a modal may have set while we were loading — a
      // paused scene never streams terrain at the new location and the world
      // stays empty ("frozen") around the teleported aircraft. Frozen test
      // runs keep the sim paused on purpose (see the harness freeze snippet).
      if (!(globalThis as any).__efiNoRender) {
        setGeoFSPaused(geofs, false);
        try {
          if (typeof (geofs as any).pauseLevel === "number") (geofs as any).pauseLevel = 0;
          if ("userPause" in geofs) (geofs as any).userPause = false;
          if ("absolutePause" in geofs) (geofs as any).absolutePause = false;
        } catch {}
      }

      // Keep Cesium rendering briefly so terrain tiles at the new location
      // stream in (requestRenderMode only loads tiles on render ticks). Ticks
      // are counted, not timed, so fake-timer tests can drain the loop.
      log.info("scene settle loop starting");
      const scene = geofs.api?.viewer?.scene;
      const frozenRun = Boolean((globalThis as any).__efiNoRender);
      let settleMs = Math.max(0, SafeFlightLauncher.sceneSettleMs);
      // Frozen test runs only need the unpause window when the placement
      // actually moves the aircraft into a different terrain region: a far
      // teleport queues region work that can land as ONE giant synchronous
      // decode and wedge the page for many minutes, and a brief unpause drains
      // it in per-frame chunks (the live-telemetry window's proven pattern).
      // A LOCAL placement queues nothing new — and the unpause itself has
      // wedged on accumulated work, so skip it entirely for local hops.
      let farPlacement = false;
      if (frozenRun && settleMs > 0) {
        try {
          if (prevLla) {
            const dLat = Math.abs(prevLla[0] - placeCoord[0]);
            const dLon = Math.abs(prevLla[1] - placeCoord[1]);
            farPlacement = dLat > 0.3 || dLon > 0.45;
          } else {
            farPlacement = true;
          }
        } catch {
          farPlacement = true;
        }
      }
      if (frozenRun && settleMs > 0 && farPlacement) {
        settleMs = Math.max(settleMs, 5000);
        try {
          setGeoFSPaused(geofs, false);
          if ("userPause" in geofs) (geofs as any).userPause = false;
          if ("absolutePause" in geofs) (geofs as any).absolutePause = false;
        } catch {}
        log.info(`terrain settle window open — sim briefly unpaused (${settleMs}ms)`);
      } else if (frozenRun && settleMs > 0) {
        log.info("local placement — plain settle wait (no unpause window)");
      }
      if (settleMs > 0) {
        const settleTicks = Math.ceil(settleMs / 150);
        // Kick the render loop ONCE so a Cesium page in requestRenderMode still
        // paints terrain at the new location. Do NOT force requestRender() on
        // every settle tick: GeoFS is already unpaused here, so its own render
        // loop streams tiles naturally. Forcing a render every 150 ms re-enters
        // saturated synchronous terrain/model decode work (glTF decode +
        // fromOrientedBoundingBox OBB math) on the same main thread, so the
        // decode never drains and the page wedges — the same freeze the
        // waitForAircraftReady poll had. The interval below only counts ticks
        // (so fake-timer tests can drain the window); it never forces a frame.
        if (scene?.requestRender && !frozenRun) {
          try {
            scene.requestRender();
          } catch (_) {}
        }
        await new Promise<void>((resolve) => {
          let ticks = 0;
          let finished = false;
          const timer = setInterval(() => {
            if (++ticks >= settleTicks) {
              clearInterval(timer);
              clearTimeout(deadline);
              finished = true;
              resolve();
            }
          }, 150);
          // A starved timer queue must never hang the launch: a second,
          // independent timeout always resolves the wait.
          const deadline = setTimeout(() => {
            if (finished) return;
            finished = true;
            clearInterval(timer);
            resolve();
          }, settleMs + 4000);
        });
      }
      if (frozenRun && settleMs > 0 && farPlacement) {
        try {
          setGeoFSPaused(geofs, true);
          if ("userPause" in geofs) (geofs as any).userPause = true;
          if ("absolutePause" in geofs) (geofs as any).absolutePause = true;
        } catch {}
        log.info("terrain settle window closed — sim refrozen");
      }

      log.info("scene settle loop done");
      // Engage parking brakes and zero throttle.
      const controls = (unsafeWindow as any).controls || newInst.controls;
      if (controls) {
        controls.throttle = 0;
        controls.brakes = 1;
        controls.airbrakes = 0;
        controls.pitch = 0;
        controls.roll = 0;
        controls.yaw = 0;
        // Engage the parking brake via GeoFS's canonical setter (the real
        // `controls.parkingBrake` flag does not exist). Toggle only when it is
        // not already engaged so the settle ends with the brake locked.
        const setter = controls.setters?.toggleParkingBrake;
        if (
          setter &&
          typeof setter.set === "function" &&
          !newInst.brakesOn
        ) {
          setter.set();
        }
      }

      // Zero linear velocity.
      if (newInst.rigidBody && typeof newInst.rigidBody.setLinearVelocity === "function") {
        const Cesium = (unsafeWindow as any).Cesium;
        if (Cesium?.Cartesian3) {
          newInst.rigidBody.setLinearVelocity(new Cesium.Cartesian3(0, 0, 0));
        }
      }

      // 4. Resume Game (frozen test runs keep the sim paused — the harness
      // freeze snippet owns the pause state and synthetic ticks drive tests).
      if (!(globalThis as any).__efiNoRender) {
        setGeoFSPaused(geofs, false);
      }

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

  /**
   * Terrain height (meters) at a coordinate, or null when unavailable. Uses
   * GeoFS's guaranteed sampler first (loads terrain even when scene rendering
   * is frozen), then the fast sync readers.
   */
  private static async sampleGroundMeters(geofs: any, lat: number, lon: number): Promise<number | null> {
    try {
      const api = geofs && geofs.api;
      if (
        api &&
        typeof api.getGuarantiedGroundAltitude === "function" &&
        !(globalThis as any).__efiNoRender
      ) {
        const result = await Promise.race([
          Promise.resolve(api.getGuarantiedGroundAltitude([lat, lon, 0])),
          new Promise<null>((resolve) => setTimeout(() => resolve(null), 4000)),
        ]);
        const v = Array.isArray(result) ? Number(result[0]) : Number(result);
        if (Number.isFinite(v)) return v;
      }
      if (api && typeof api.getGroundAltitude === "function") {
        const v = Number(api.getGroundAltitude([lat, lon, 0]));
        if (Number.isFinite(v)) return v;
      }
      if (api && typeof api.getFastTerrainElevation === "function") {
        const v = Number(api.getFastTerrainElevation([lat, lon, 0]));
        if (Number.isFinite(v)) return v;
      }
    } catch {
      /* terrain sampling is best-effort */
    }
    return null;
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

      // Kick the render loop once so a Cesium page in requestRenderMode still
      // paints while the model loads. Do NOT force requestRender() on every
      // poll tick: on the real page the main thread is already saturated
      // compiling the new model (glTF decode + oriented-bounding-box build,
      // observed wedging as `fromOrientedBoundingBox`). Forcing a render every
      // 100 ms re-enters that synchronous work on the same thread, so the
      // decode never finishes and the page appears frozen in a loop. The
      // launcher already unpauses GeoFS before loading, so its own render
      // loop is running; the single kick here is only for requestRenderMode.
      if (
        typeof (unsafeWindow as any).geofs?.api?.viewer?.scene?.requestRender ===
          "function" &&
        !(globalThis as any).__efiNoRender
      ) {
        try {
          (unsafeWindow as any).geofs.api.viewer.scene.requestRender();
        } catch (_) {}
      }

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
