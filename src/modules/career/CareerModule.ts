import Logger from "../../shared/Logger";
import SafeFlightLauncher from "./SafeFlightLauncher";
import Storage from "../../shared/Storage";
import Notify from "../../shared/Notify";
import Modal from "../../components/Modal";
import FlightIcon from "../../assets/icons/Flight";
import type { ICoreEngine, IModule, SettingsDefinition, TabDefinition } from "../../core/types";
import { findNearestAirport, calculateDistanceNm, calculateDistanceNmPrecise } from "./AirportDatabase";
import { FinancialEngine, type FlightFinancials } from "./FinancialEngine";
import FuelEngine from "../fuel/FuelEngine";
import { FlightStateMachine, type FlightTrackingData } from "./FlightStateMachine";
import CustomScenarioEngine, { type CustomScenario } from "./CustomScenarioEngine";
import { MarketEngine } from "./MarketEngine";
import { TransportEngine, type TransportMission } from "./TransportEngine";
import renderCareerTab from "./views/CareerTab";

const log = Logger.create("CareerModule");

export interface FlightLogEntry {
  aircraftId: string | number;
  aircraftName: string;
  departureIcao: string;
  arrivalIcao: string;
  takeoffTime: number;
  landingTime: number;
  flightDurationHours: string;
  flownDistanceNm: number;
  fixedDistanceNm: number;
  payloadDescription: string;
  financials?: FlightFinancials;
  fuelCost?: number;
  callsign: string;
  status?: "completed" | "crashed" | "diverted" | "expired";
}

function isAirportInfo(value: any): boolean {
  return Boolean(
    value &&
      typeof value === "object" &&
      typeof value.icao === "string" &&
      value.icao.trim().length > 0 &&
      Number.isFinite(value.lat) &&
      value.lat >= -90 &&
      value.lat <= 90 &&
      Number.isFinite(value.lon) &&
      value.lon >= -180 &&
      value.lon <= 180
  );
}

function isTransportMission(value: any): value is TransportMission {
  return Boolean(
    value &&
      typeof value === "object" &&
      typeof value.id === "string" &&
      typeof value.aircraftId !== "undefined" &&
      typeof value.originIcao === "string" &&
      typeof value.destinationIcao === "string" &&
      isAirportInfo(value.originAirport) &&
      isAirportInfo(value.destinationAirport) &&
      Number.isFinite(value.fixedDistanceNm) &&
      value.fixedDistanceNm >= 0 &&
      value.payload &&
      (value.payload.type === "passenger" || value.payload.type === "cargo") &&
      Number.isFinite(value.payload.amount) &&
      value.payload.amount > 0 &&
      Number.isFinite(value.grossRevenue) &&
      value.grossRevenue >= 0 &&
      (value.cumulativeFlownNm === undefined ||
        (Number.isFinite(value.cumulativeFlownNm) && value.cumulativeFlownNm >= 0)) &&
      (value.elapsedFlightMs === undefined ||
        (Number.isFinite(value.elapsedFlightMs) && value.elapsedFlightMs >= 0)) &&
      (value.fuelStartGal === undefined ||
        (Number.isFinite(value.fuelStartGal) && value.fuelStartGal >= 0)) &&
      (value.timeLimitMs === undefined ||
        (Number.isFinite(value.timeLimitMs) && value.timeLimitMs >= 0)) &&
      (value.isExpired === undefined || typeof value.isExpired === "boolean")
  );
}

export class CareerModule implements IModule {
  readonly id = "career";
  readonly name = "Career & Transport";
  readonly version = "1.0.0";
  readonly description = "Flight scoring, dynamic aviation market and passenger/cargo transport contracts";
  readonly defaultEnabled = true;

  private core: ICoreEngine | null = null;
  private stateMachine: FlightStateMachine | null = null;
  private unbindListeners: (() => void)[] = [];

  // Career State
  balance: number = 10000;
  logbook: Record<string, FlightLogEntry[]> = {};
  currentMission: TransportMission | null = null;
  availableMissions: TransportMission[] = [];
  fuelStartGal: number | null = null;
  currentAircraftMassKg: number = 2500;
  currentAircraftId: string | number = "1";
  currentAircraftName: string = "Aircraft";

  private cancelOnCrashSetting: boolean = true;
  private destArrivalTimerMs: number = 0;
  private isCrashedHandled: boolean = false;
  private crashGraceUntil: number = 0;
  private _isEnabled: boolean = false;
  private lastLla: [number, number] | null = null;
  private lastSaveCumulativeTime: number = 0;
  /** Timestamp + position of the last landing that was actually recorded. */
  private lastLandingAtMs: number = 0;
  private lastLandingCoords: [number, number, number] | null = null;
  /** A confirmed takeoff starts a new flight episode. */
  private takeoffSinceLastLanding: boolean = false;
  /** Rate limit for the "no flight evidence" warning at the destination. */
  private destArrivalEvidenceWarned: boolean = false;

  /** Two landing signals closer than this belong to the same landing. */
  static readonly LANDING_DUPLICATE_WINDOW_MS = 20000;
  /** Maximum separation (NM) between two signals of the same landing. */
  static readonly LANDING_DUPLICATE_DISTANCE_NM = 0.25;
  /**
   * Minimum airborne time before the 1 NM destination rule may settle a
   * contract. Short hops are covered by the distance criterion below.
   */
  static readonly MIN_DIRECT_ARRIVAL_FLIGHT_MS = 15000;

  isEnabled(): boolean {
    return this._isEnabled;
  }

  setCancelMissionOnCrash(enabled: boolean): void {
    this.cancelOnCrashSetting = enabled;
  }

  async init(core: ICoreEngine): Promise<void> {
    this.core = core;
    const geofs = typeof unsafeWindow !== "undefined" ? (unsafeWindow as any).geofs : undefined;
    const aircraft = geofs?.aircraft?.instance;
    if (aircraft?.id !== undefined && aircraft?.id !== null) {
      this.currentAircraftId = aircraft.id;
      this.currentAircraftName =
        aircraft.aircraftRecord?.name || aircraft.definition?.name || "Unknown Aircraft";
      this.currentAircraftMassKg = Number(aircraft.definition?.mass) || 1500;
    }
    // Crash grace around spawns/switches (see checkCrashState). A spawn can
    // take well over 10s on a live host (terrain + model work), so the grace
    // must outlast the whole launch, not just its first seconds.
    SafeFlightLauncher.onSpawn = () => this.armCrashGrace(30000);
    if (typeof unsafeWindow !== "undefined") {
      (unsafeWindow as any).__efiCareerModule = this;
      // The mission flow's flight launcher — exposed for live diagnostics and
      // the e2e test kits (same entry the custom-scenario launcher uses).
      (unsafeWindow as any).__efiSafeFlightLauncher = SafeFlightLauncher;
    }
    this.stateMachine = new FlightStateMachine(core.eventBus);
    MarketEngine.init();

    await this.loadData();
    log.info("CareerModule initialized.");
  }

  async enable(): Promise<void> {
    if (this._isEnabled || !this.core) return;
    this._isEnabled = true;

    const bus = this.core.eventBus;
    this.cancelOnCrashSetting = (await Storage.get("cancel_mission_on_crash")) !== false;

    this.unbindListeners.push(
      bus.on("flight:tick", (tick) => {
        if (!this._isEnabled || !this.stateMachine) return;
        const trace = Number(tick.deltaTime) >= 1;
        this.stateMachine.update(tick);
        if (trace) console.info("[EFI:trace] fsm.update ok");
        this.checkCrashState(tick);
        if (trace) console.info("[EFI:trace] crash ok");
        this.updateActiveMissionProgress(tick);
        if (trace) console.info("[EFI:trace] mission-progress ok");
        this.checkMissionTimeout();
        if (trace) console.info("[EFI:trace] timeout ok");
        this.checkDirectDestinationArrival(tick);
        if (trace) console.info("[EFI:trace] dest-arrival ok");
      }),

      bus.on("aircraft:changed", (data) => {
        this.armCrashGrace(30000);
        const prevAircraftId = this.currentAircraftId;
        this.currentAircraftId = data.id;
        this.currentAircraftName = data.name;
        this.currentAircraftMassKg = data.massKg;
        this.stateMachine?.reset();
        this.isCrashedHandled = false;
        this.destArrivalTimerMs = 0;
        this.availableMissions = [];
        this.lastLla = null;
        this.fuelStartGal = null;
        log.debug(`Aircraft updated in CareerModule: ${data.name}`);

        // If an active contract exists and user switched away to a different aircraft:
        if (
          this.currentMission &&
          prevAircraftId &&
          String(prevAircraftId) !== String(data.id) &&
          String(this.currentMission.aircraftId) !== String(data.id)
        ) {
          log.warn(`Aircraft changed to ${data.id} during active mission (${this.currentMission.aircraftId}). Auto-aborting contract.`);
          this.clearActiveMission();
          this.saveData();
          Storage.delete("career_current_mission");
          Notify.warning("Active transport contract cancelled: Aircraft was changed.", "Career System");
        }
      }),

      bus.on("flight:takeoff", (data) => {
        this.isCrashedHandled = false;
        this.handleTakeoff(data);
      }),

      bus.on("flight:landed", (data) => {
        this.handleLanding(data);
      })
    );

    log.info("CareerModule enabled and listening to flight dynamics");
  }

  async disable(): Promise<void> {
    if (!this._isEnabled) return;
    this._isEnabled = false;

    for (const unbind of this.unbindListeners) {
      unbind();
    }
    this.unbindListeners = [];
    this.stateMachine?.reset();

    log.info("CareerModule disabled");
  }

  getState(): {
    balance: number;
    logbookEntries: number;
    currentMission: TransportMission | null;
    availableMissions: number;
    flightState: string;
    isAirborne: boolean;
  } {
    let entries = 0;
    for (const key of Object.keys(this.logbook)) {
      entries += (this.logbook[key] || []).length;
    }
    return {
      balance: this.balance,
      logbookEntries: entries,
      currentMission: this.currentMission,
      availableMissions: this.availableMissions.length,
      flightState: this.stateMachine ? String(this.stateMachine.getState()) : "UNKNOWN",
      isAirborne: this.stateMachine ? this.stateMachine.isAirborne() : false,
    };
  }

  async getSavedScenarios(): Promise<CustomScenario[]> {
    return CustomScenarioEngine.getSavedScenarios();
  }

  async saveScenario(scenario: CustomScenario): Promise<boolean> {
    return CustomScenarioEngine.saveScenario(scenario);
  }

  async deleteScenario(id: string): Promise<boolean> {
    return CustomScenarioEngine.deleteScenario(id);
  }

  async launchScenario(scenario: CustomScenario, onError?: (err: unknown) => void): Promise<boolean> {
    return CustomScenarioEngine.launchCustomScenario(scenario, undefined, onError);
  }

  async loadData(): Promise<void> {
    try {
      const saved = await Storage.read<{
        balance: number;
        logbook: Record<string, FlightLogEntry[]>;
        currentMission: TransportMission | null;
      }>("career_data", {
        balance: 10000,
        logbook: {},
        currentMission: null,
      });

      if (saved) {
        this.balance = Number.isFinite(saved.balance) ? Math.max(0, saved.balance) : 10000;
        const savedLogbook = saved.logbook;
        this.logbook =
          savedLogbook && typeof savedLogbook === "object" && !Array.isArray(savedLogbook)
            ? Object.fromEntries(
                Object.entries(savedLogbook).filter(([, flights]) => Array.isArray(flights))
              ) as Record<string, FlightLogEntry[]>
            : {};
      }

      // The dedicated mission key is updated during flight, while career_data
      // also contains a snapshot. Prefer the dedicated key when present so a
      // reload cannot roll cumulative distance back to an older snapshot.
      const directMission = await Storage.read<TransportMission | null | undefined>("career_current_mission");
      if (directMission !== undefined) {
        this.currentMission = isTransportMission(directMission) ? directMission : null;
      } else {
        this.currentMission = isTransportMission(saved?.currentMission) ? saved.currentMission : null;
      }

      if (this.currentMission) {
        log.info(`Active mission successfully resumed on boot: En route to ${this.currentMission.destinationIcao}`);
        setTimeout(() => {
          if (this.currentMission) {
            Notify.info(
              `Active Contract Resumed: En route to ${this.currentMission.destinationIcao} (${this.currentMission.destinationAirport.name || "Destination"})`,
              "Operations"
            );
          }
        }, 1200);
      }
    } catch (e) {
      log.error("Failed to load career data:", e);
    }
  }

  saveData(): void {
    try {
      Storage.write("career_data", {
        balance: this.balance,
        logbook: this.logbook,
        currentMission: this.currentMission,
      });
      Storage.write("career_current_mission", this.currentMission);
    } catch (e) {
      log.error("Failed to save career data:", e);
    }
  }

  private updateActiveMissionProgress(tick: {
    deltaTime: number;
    kias: number;
    groundContact: boolean;
    lla: [number, number, number];
  }): void {
    const mission = this.currentMission;
    if (!mission) {
      if (tick.groundContact) this.lastLla = [tick.lla[0], tick.lla[1]];
      return;
    }

    let progressed = false;
    if (!tick.groundContact && tick.kias > 35) {
      const deltaTimeMs = Number.isFinite(tick.deltaTime) ? Math.max(0, tick.deltaTime * 1000) : 0;
      if (deltaTimeMs > 0) {
        const previousElapsedMs = Number.isFinite(mission.elapsedFlightMs)
          ? Math.max(0, mission.elapsedFlightMs!)
          : 0;
        // First flight tick of the contract: (re)capture the fuel baseline
        // here, not only on takeoff events. When the flight-state machine
        // treats the mission spawn as a touch-and-go continuation of the
        // previous flight no takeoff fires, and a stale baseline — the
        // previous aircraft's full tank — gets billed as "burned" fuel at
        // settlement, silently zeroing the payout. A reload-restored mission
        // already has elapsedFlightMs > 0 and keeps its persisted baseline.
        if (previousElapsedMs === 0) {
          const currentFuelGal = FuelEngine.currentFuelGal;
          if (FuelEngine.isActive && Number.isFinite(currentFuelGal)) {
            this.fuelStartGal = Math.max(0, currentFuelGal);
            mission.fuelStartGal = this.fuelStartGal;
          } else {
            this.fuelStartGal = null;
          }
        }
        mission.elapsedFlightMs = previousElapsedMs + deltaTimeMs;
        progressed = true;
      }

      const curLat = tick.lla[0];
      const curLon = tick.lla[1];
      if (Number.isFinite(curLat) && Number.isFinite(curLon)) {
        if (this.lastLla) {
          const deltaNm = calculateDistanceNmPrecise(this.lastLla[0], this.lastLla[1], curLat, curLon);
          if (Number.isFinite(deltaNm) && deltaNm > 0 && deltaNm < 5) {
            const previousDistanceNm = Number.isFinite(mission.cumulativeFlownNm)
              ? Math.max(0, mission.cumulativeFlownNm!)
              : 0;
            mission.cumulativeFlownNm = previousDistanceNm + deltaNm;
            progressed = true;
          }
        }
        this.lastLla = [curLat, curLon];
      }
    } else if (tick.groundContact) {
      this.lastLla = [tick.lla[0], tick.lla[1]];
    }

    if (progressed && Date.now() - this.lastSaveCumulativeTime > 10000) {
      this.lastSaveCumulativeTime = Date.now();
      this.saveData();
    }
  }

  private checkMissionTimeout(): void {
    const mission = this.currentMission;
    if (
      !mission ||
      mission.isExpired ||
      !Number.isFinite(mission.timeLimitMs) ||
      mission.timeLimitMs <= 0
    ) {
      return;
    }

    const elapsedFlightMs = Number.isFinite(mission.elapsedFlightMs)
      ? Math.max(0, mission.elapsedFlightMs!)
      : 0;
    if (elapsedFlightMs < mission.timeLimitMs) return;

    // Keep the expired contract attached to this flight until landing. Clearing
    // it here caused the eventual landing to be discarded as a duplicate, and
    // made one flight appear both expired and (sometimes) unlogged.
    this.currentMission = { ...mission, isExpired: true };
    this.saveData();

    Modal.show({
      title: "Contract Expired ⏳",
      content: `
        <div class="text-center space-y-2 p-2">
          <p class="font-semibold text-amber-600 dark:text-amber-400">The delivery deadline for ${mission.destinationIcao} was exceeded.</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">No client payout will be awarded. Continue to a safe landing; the flight will be recorded as expired.</p>
        </div>
      `,
      type: "warning",
      position: "center",
      icon: "⏳",
      overlay: true,
      buttons: [{ text: "Acknowledge", onClick: () => {}, style: "primary" }],
    });

    log.warn(`Contract to ${mission.destinationIcao} expired after ${(elapsedFlightMs / 60000).toFixed(1)} simulator minutes.`);
  }

  /**
   * 1 NM Destination Radius Rule:
   * Handles air spawns or manual approach where aircraft stops within 1 NM of destination airport.
   */
  private checkDirectDestinationArrival(tick: {
    deltaTime: number;
    kias: number;
    groundContact: boolean;
    lla: [number, number, number];
    gForce: number;
    verticalSpeedFpm: number;
  }): void {
    if (!this.currentMission) {
      this.destArrivalTimerMs = 0;
      return;
    }

    const dest = this.currentMission.destinationAirport;
    if (!dest) return;

    const distNm = calculateDistanceNm(tick.lla[0], tick.lla[1], dest.lat, dest.lon);

    // If within 1.0 NM radius and on ground at stopped/taxi speed (< 25 kts)
    if (distNm <= 1.0 && tick.groundContact && tick.kias < 25) {
      this.destArrivalTimerMs += tick.deltaTime * 1000;

      // After 3 seconds sustained on ground at destination
      if (this.destArrivalTimerMs >= 3000) {
        const mission = this.currentMission;
        const tracking = this.stateMachine?.getTrackingData();

        // Flight-evidence gate. The state machine refuses to record a flight
        // that is shorter than 45 s AND shorter than 1 NM; this rule settles
        // contracts on its own and must apply the very same evidence test.
        // Without it a contract could be cashed in by stopping next to the
        // destination without ever flying the route.
        if (!this.hasFlightEvidence(mission, tracking)) {
          if (!this.destArrivalEvidenceWarned) {
            this.destArrivalEvidenceWarned = true;
            log.warn(
              `Arrival at ${dest.icao} without flight evidence (${(
                mission.cumulativeFlownNm || 0
              ).toFixed(2)} NM, ${Math.round((mission.elapsedFlightMs || 0) / 1000)}s). Contract stays open.`
            );
          }
          this.destArrivalTimerMs = 0;
          return;
        }

        this.destArrivalTimerMs = 0;
        const durationMs = tracking ? Date.now() - tracking.takeoffTimestamp : 60000;
        const flownDist = Math.max(
          tracking?.flownDistanceNm || 0,
          mission.cumulativeFlownNm || 0,
          tracking ? 0 : mission.fixedDistanceNm
        );

        this.handleLanding({
          airportIcao: dest.icao,
          coordinates: tick.lla,
          departureIcao: tracking?.departureIcao || mission.originIcao,
          departureCoords: tracking?.departureCoords,
          timestamp: Date.now(),
          flightDurationMs: Math.max(30000, durationMs),
          flownDistanceNm: Math.max(1, flownDist),
          maxGForce: tracking ? tracking.maxGForce : 1.2,
          touchdownVsfpm: tick.verticalSpeedFpm || -150,
        });
      }
    } else {
      this.destArrivalTimerMs = 0;
      this.destArrivalEvidenceWarned = false;
    }
  }

  /**
   * True when the contract shows real flight progress: enough distance
   * covered or enough airborne time. Mirrors the state machine's anti-glitch
   * rule so both landing paths apply the same control.
   */
  private hasFlightEvidence(
    mission: TransportMission,
    tracking: FlightTrackingData | null | undefined
  ): boolean {
    const flownNm = Math.max(
      Number.isFinite(tracking?.flownDistanceNm) ? tracking!.flownDistanceNm : 0,
      Number.isFinite(mission.cumulativeFlownNm) ? mission.cumulativeFlownNm! : 0
    );
    const elapsedMs = Math.max(
      Number.isFinite(mission.elapsedFlightMs) ? mission.elapsedFlightMs! : 0,
      tracking ? Math.max(0, Date.now() - tracking.takeoffTimestamp) : 0
    );
    // Long contracts need a proportional share of the route, short hops are
    // covered by the absolute 1 NM threshold.
    const routeNm = Number.isFinite(mission.fixedDistanceNm) ? mission.fixedDistanceNm! : 0;
    const requiredNm = Math.max(FlightStateMachine.MIN_TOTAL_FLIGHT_DIST_NM, routeNm * 0.05);
    return flownNm >= requiredNm || elapsedMs >= CareerModule.MIN_DIRECT_ARRIVAL_FLIGHT_MS;
  }

  /**
   * Crash detection and optional mission cancellation
   */
  /**
   * Crash detection is suspended for a short window after any spawn or
   * aircraft change: GeoFS drops the aircraft while a model loads and can set
   * `crashed` or spike g-force even though the user never crashed. Without
   * this, launching a mission on a heavy aircraft failed instantly.
   */
  armCrashGrace(ms: number = 6000): void {
    this.crashGraceUntil = Math.max(this.crashGraceUntil, Date.now() + ms);
  }

  private checkCrashState(tick: { gForce: number }): void {
    if (this.isCrashedHandled || !this.currentMission) return;
    if (Date.now() < this.crashGraceUntil) return;

    const geofs = (unsafeWindow as any).geofs;
    const isCrashed = geofs?.aircraft?.instance?.crashed === true || tick.gForce > 9.5;

    if (isCrashed) {
      this.isCrashedHandled = true;
      if (this.cancelOnCrashSetting) {
        this.handleCrash();
      }
    }
  }

  private handleCrash(): void {
    const activeMission = this.currentMission;
    if (!activeMission) return;

    const penalty = Math.min(this.balance, Math.round(activeMission.grossRevenue * 0.3 + 1500));
    this.balance = Math.max(0, this.balance - penalty);

    const acKey = String(this.currentAircraftId);
    if (!this.logbook[acKey]) this.logbook[acKey] = [];

    const geofs = (unsafeWindow as any).geofs;
    const callsign = geofs?.userRecord?.callsign || "Pilot";

    const crashedAt = Date.now();
    const tracking = this.stateMachine?.getTrackingData();
    const sessionFlightDurationMs = Math.max(
      0,
      crashedAt - (tracking?.takeoffTimestamp ?? activeMission.acceptedAt ?? crashedAt)
    );
    const flightDurationMs = Number.isFinite(activeMission.elapsedFlightMs) && (activeMission.elapsedFlightMs || 0) > 0
      ? activeMission.elapsedFlightMs!
      : sessionFlightDurationMs;
    const takeoffTime = crashedAt - flightDurationMs;
    const cumulativeDistanceNm = Number.isFinite(activeMission.cumulativeFlownNm)
      ? Math.max(0, activeMission.cumulativeFlownNm!)
      : 0;
    const trackedDistanceNm = tracking?.flownDistanceNm;
    const flownDistanceNm = Math.max(
      cumulativeDistanceNm,
      Number.isFinite(trackedDistanceNm) ? Math.max(0, trackedDistanceNm!) : 0
    );

    this.logbook[acKey].unshift({
      aircraftId: this.currentAircraftId,
      aircraftName: this.currentAircraftName,
      departureIcao: activeMission.originIcao,
      arrivalIcao: "CRASHED",
      takeoffTime,
      landingTime: crashedAt,
      flightDurationHours: (flightDurationMs / 3600000).toFixed(2),
      flownDistanceNm: Math.round(flownDistanceNm * 10) / 10,
      fixedDistanceNm: activeMission.fixedDistanceNm,
      payloadDescription: TransportEngine.getPayloadDescription(activeMission.payload),
      callsign,
      status: "crashed",
    });

    this.clearActiveMission();
    this.saveData();
    Storage.delete("career_current_mission");

    Modal.show({
      title: "Mission Failed: Aircraft Crashed 💥",
      content: `
        <div class="text-center space-y-3 font-sans p-2">
          <p class="text-red-500 font-bold text-sm">Aircraft structural failure or high-impact crash detected.</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            Contract cancelled. Emergency services & insurance deductibles: <span class="text-red-500 font-bold">-$${penalty}</span>
          </p>
          <p class="text-xs font-bold text-gray-700 dark:text-gray-300">Remaining Balance: $${this.balance}</p>
        </div>
      `,
      type: "error",
      position: "center",
      icon: "💥",
      overlay: true,
      buttons: [{ text: "Acknowledge", onClick: () => {}, style: "primary" }],
    });

    log.warn(`Mission failed due to crash. Penalty: $${penalty}`);
  }

  private handleTakeoff(data: { airportIcao: string; coordinates: [number, number, number]; timestamp: number }): void {
    // A confirmed takeoff opens a new flight episode: a later landing can no
    // longer be a duplicate of the landing that closed the previous one.
    this.takeoffSinceLastLanding = true;
    const currentFuelGal = FuelEngine.currentFuelGal;
    if (FuelEngine.isActive && Number.isFinite(currentFuelGal)) {
      if (this.currentMission && Number.isFinite(this.currentMission.fuelStartGal)) {
        this.fuelStartGal = Math.max(0, this.currentMission.fuelStartGal!);
      } else {
        this.fuelStartGal = Math.max(0, currentFuelGal);
        if (this.currentMission) {
          this.currentMission.fuelStartGal = this.fuelStartGal;
          this.saveData();
        }
      }
    } else {
      this.fuelStartGal = null;
    }

    if (this.currentMission) {
      const payloadDesc = TransportEngine.getPayloadDescription(this.currentMission.payload);
      if (this.currentMission.isExpired) {
        Notify.warning(
          `Contract expired. No payout is available; continue to a safe landing at ${this.currentMission.destinationIcao}.`,
          "Career"
        );
      } else {
        Notify.success(
          `<b>Mission Active!</b><br/>En route to: <b>${this.currentMission.destinationIcao}</b><br/>Payload: ${payloadDesc}`,
          "Career"
        );
      }
      log.info(`Departed ${data.airportIcao} on mission to ${this.currentMission.destinationIcao}`);
    } else {
      Notify.info(`Departed from ${data.airportIcao}. Free flight recorded.`, "Career");
      log.info(`Departed ${data.airportIcao} in free flight mode.`);
    }
  }

  private handleLanding(data: {
    airportIcao: string;
    coordinates: [number, number, number];
    departureIcao?: string;
    departureCoords?: [number, number, number];
    timestamp: number;
    flightDurationMs: number;
    flownDistanceNm: number;
    maxGForce: number;
    touchdownVsfpm: number;
  }): void {
    if (this.isDuplicateLandingSignal(data)) {
      log.debug(`Ignoring duplicate landing signal at ${data.airportIcao}`);
      return;
    }

    const { airportIcao, flightDurationMs, flownDistanceNm, maxGForce, touchdownVsfpm } = data;
    const rates = MarketEngine.getCurrentRates();
    const geofs = (unsafeWindow as any).geofs;
    const callsign = geofs?.userRecord?.callsign || "Pilot";

    const activeMission = this.currentMission;
    const safeFlightDurationMs = Number.isFinite(flightDurationMs) ? Math.max(0, flightDurationMs) : 0;
    const missionDistanceNm = Number.isFinite(activeMission?.cumulativeFlownNm)
      ? Math.max(0, activeMission!.cumulativeFlownNm!)
      : 0;
    const safeFlownDistanceNm = Number.isFinite(flownDistanceNm) ? Math.max(0, flownDistanceNm) : 0;
    const actualFlownDistanceNm = Math.round(Math.max(safeFlownDistanceNm, missionDistanceNm) * 10) / 10;
    const accumulatedMissionTimeMs = Number.isFinite(activeMission?.elapsedFlightMs)
      ? Math.max(0, activeMission!.elapsedFlightMs!)
      : 0;
    const missionFlightDurationMs =
      activeMission && accumulatedMissionTimeMs > 0 ? accumulatedMissionTimeMs : safeFlightDurationMs;
    const recordedFlightDurationMs = activeMission ? missionFlightDurationMs : safeFlightDurationMs;
    const isContractExpired = Boolean(
      activeMission &&
        (activeMission.isExpired === true ||
          (Number.isFinite(activeMission.timeLimitMs) &&
            activeMission.timeLimitMs > 0 &&
            missionFlightDurationMs >= activeMission.timeLimitMs))
    );

    let settlement: FlightFinancials | undefined = undefined;
    let title = "Flight Summary 🛬";
    let modalType: "success" | "warning" | "error" | "info" = "info";
    let messageHtml = "";

    const flightDurationSec = recordedFlightDurationMs / 1000;
    const estimatedBurnedGal = Math.max(1, flightDurationSec * 0.04);
    const observedFuelStartGal = this.fuelStartGal;
    const observedFuelCurrentGal = FuelEngine.currentFuelGal;
    const hasObservedFuelBurn =
      FuelEngine.isActive &&
      observedFuelStartGal !== null &&
      Number.isFinite(observedFuelStartGal) &&
      Number.isFinite(observedFuelCurrentGal);
    const burnedFuelGal = hasObservedFuelBurn
      ? Math.max(0, observedFuelStartGal! - observedFuelCurrentGal)
      : estimatedBurnedGal;
    const fuelPricePerGal = Number.isFinite(rates.fuelRatePerGal) ? Math.max(0, rates.fuelRatePerGal) : 0;
    const fuelCost = Math.round(burnedFuelGal * fuelPricePerGal);
    log.info(`[EFI:diag] settle fuel: start=${observedFuelStartGal} current=${observedFuelCurrentGal} observed=${hasObservedFuelBurn} burned=${burnedFuelGal} price=${fuelPricePerGal} dur=${safeFlightDurationMs}ms`);
    let flightStatus: FlightLogEntry["status"] = "completed";

    // A contract that has not started flying (spawn/placement right after
    // acceptance, or any ground transition before departure) cannot have
    // diverted or landed short: settle the mission only once it has flown.
    const missionHasFlown =
      (activeMission?.elapsedFlightMs || 0) > 0 || (activeMission?.cumulativeFlownNm || 0) > 0;
    const settleMission = activeMission && missionHasFlown;

    if (settleMission) {
      // Check if arrived at intended destination (by ICAO or 1 NM distance)
      const distToDest = calculateDistanceNm(
        data.coordinates[0],
        data.coordinates[1],
        activeMission.destinationAirport.lat,
        activeMission.destinationAirport.lon
      );

      const isArrivalValid = airportIcao === activeMission.destinationIcao || distToDest <= 1.2;

      // Flight-evidence gate. Both landing paths (the state machine and the
      // 1 NM destination rule) end up here, so both must apply the same
      // control: a contract is only paid out when the flight really
      // happened. Without it a contract could be cashed in by jumping to
      // the destination and stopping there. Expired and diverted contracts
      // never pay out and are always recorded.
      if (isArrivalValid && !isContractExpired) {
        const tracking = this.stateMachine?.getTrackingData();
        if (!this.hasFlightEvidence(activeMission, tracking)) {
          log.warn(
            `Landing at ${airportIcao} without flight evidence ` +
              `(${(activeMission.cumulativeFlownNm || 0).toFixed(2)} NM, ` +
              `${Math.round((activeMission.elapsedFlightMs || 0) / 1000)}s). Contract stays open.`
          );
          // The landing is not recorded: the contract stays open and the next
          // landing at this spot must be able to close it.
          return;
        }
      }

      if (isContractExpired) {
        flightStatus = "expired";
        modalType = "warning";
        title = "Contract Expired / No Payout ⏳";
        this.balance = Math.max(0, this.balance - fuelCost);
        messageHtml = `
          <div class="text-center space-y-2 p-2">
            <p class="font-semibold text-amber-600 dark:text-amber-400">The delivery deadline for ${activeMission.destinationIcao} was exceeded.</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">No client payout was awarded. Fuel expenses: -$${fuelCost} (${burnedFuelGal.toFixed(2)} gal).</p>
            <p class="text-xs font-bold text-gray-700 dark:text-gray-300">Balance: $${this.balance}</p>
          </div>
        `;
      } else if (isArrivalValid) {
        // --- SUCCESSFUL MISSION SETTLEMENT ---
        settlement = FinancialEngine.calculateSettlement(
          activeMission.grossRevenue,
          activeMission.fixedDistanceNm,
          activeMission.ratePerUnitNm,
          activeMission.baseHandlingFee,
          missionFlightDurationMs,
          activeMission.expectedDurationMs,
          maxGForce,
          touchdownVsfpm,
          burnedFuelGal,
          rates.fuelRatePerGal
        );

        this.balance += settlement.netIncome;
        title = `Contract Completed: Rating ${settlement.rating} ✈️`;
        modalType = settlement.rating === "S" || settlement.rating === "A" ? "success" : "info";

        const pDesc = TransportEngine.getPayloadDescription(activeMission.payload);
        const bonusColor = settlement.totalBonusPenalty >= 0 ? "text-green-500" : "text-red-500";
        const bonusSign = settlement.totalBonusPenalty >= 0 ? "+$" : "-$";

        messageHtml = `
          <div class="space-y-3 font-sans text-sm">
            <div class="bg-gray-100 dark:bg-gray-800/60 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
              <div class="flex justify-between items-center mb-1">
                <span class="font-bold text-base text-gray-900 dark:text-white">${activeMission.originIcao} ➔ ${activeMission.destinationIcao}</span>
                <span class="font-mono bg-blue-100 dark:bg-blue-900/60 text-blue-800 dark:text-blue-200 px-2 py-0.5 rounded text-xs">
                  Fixed: ${activeMission.fixedDistanceNm} NM
                </span>
              </div>
              <div class="text-xs text-gray-500 dark:text-gray-400">
                Flown: ${actualFlownDistanceNm} NM | Time: ${(missionFlightDurationMs / 60000).toFixed(1)}m | Payload: ${pDesc}
              </div>
            </div>

            <div class="space-y-1.5 p-3 bg-gray-50 dark:bg-black/30 rounded-lg text-xs">
              <div class="flex justify-between">
                <span>Fixed Contract Value:</span>
                <span class="font-semibold text-gray-800 dark:text-gray-200">$${settlement.grossContractRevenue}</span>
              </div>
              <div class="flex justify-between ${bonusColor}">
                <span>Performance & Comfort (VS: ${touchdownVsfpm.toFixed(0)} fpm, Max G: ${maxGForce}G):</span>
                <span>${bonusSign}${Math.abs(settlement.totalBonusPenalty)}</span>
              </div>
              <div class="flex justify-between text-red-500">
                <span>Fuel Expenses (${settlement.burnedFuelGal} gal @ $${settlement.fuelPricePerGal}/gal):</span>
                <span>-$${settlement.fuelCost}</span>
              </div>
              <div class="border-t border-gray-300 dark:border-gray-700 pt-2 mt-2 flex justify-between font-bold text-sm">
                <span class="text-gray-900 dark:text-white">Net Payout:</span>
                <span class="text-green-600 dark:text-green-400">+$${settlement.netIncome}</span>
              </div>
              <div class="flex justify-between text-xs text-gray-500">
                <span>New Account Balance:</span>
                <span class="font-bold text-gray-700 dark:text-gray-300">$${this.balance}</span>
              </div>
            </div>
          </div>
        `;

        log.info(`Mission to ${activeMission.destinationIcao} complete. Net income: $${settlement.netIncome}`);
      } else {
        // Diverted
        flightStatus = "diverted";
        modalType = "warning";
        title = "Mission Diverted / Incomplete ⚠️";
        this.balance = Math.max(0, this.balance - fuelCost);
        messageHtml = `
          <div class="text-center space-y-2 p-2">
            <p class="font-semibold text-amber-600 dark:text-amber-400">Landed at ${airportIcao} instead of ${activeMission.destinationIcao}</p>
            <p class="text-xs text-gray-500 dark:text-gray-400">
              Contract payload was safely returned. No client payout awarded. Fuel expenses: -$${fuelCost} (${burnedFuelGal.toFixed(2)} gal).
            </p>
            <p class="text-xs font-bold text-gray-700 dark:text-gray-300">Balance: $${this.balance}</p>
          </div>
        `;
        log.warn(`Mission diverted. Landed at ${airportIcao} instead of ${activeMission.destinationIcao}`);
      }

      this.clearActiveMission();
      Storage.write("career_current_mission", null);
    } else {
      // Free flights have no client revenue, but still incur the fuel consumed.
      this.balance = Math.max(0, this.balance - fuelCost);
      messageHtml = `
        <div class="text-center space-y-2 p-2">
          <p class="font-semibold text-blue-600 dark:text-blue-400">Flight Complete: ${airportIcao}</p>
          <p class="text-xs text-gray-500 dark:text-gray-400">
            Recorded ${(recordedFlightDurationMs / 60000).toFixed(1)} min free flight (${actualFlownDistanceNm} NM).
          </p>
          <p class="text-xs text-red-400">Fuel expenses: -$${fuelCost} (${burnedFuelGal.toFixed(2)} gal).</p>
          <p class="text-xs text-gray-400">Accept contracts in Flight Operations to earn revenue!</p>
          <p class="text-xs font-bold text-gray-700 dark:text-gray-300">Balance: $${this.balance}</p>
        </div>
      `;
    }

    // The landing is accepted — remember it so a second signal for the very
    // same touchdown is not counted twice.
    this.lastLandingAtMs = Date.now();
    this.lastLandingCoords = data.coordinates;
    this.takeoffSinceLastLanding = false;

    // Record in Logbook
    const acKey = String(this.currentAircraftId);
    if (!this.logbook[acKey]) {
      this.logbook[acKey] = [];
    }

    const logEntry: FlightLogEntry = {
      aircraftId: this.currentAircraftId,
      aircraftName: this.currentAircraftName,
      departureIcao: activeMission
        ? activeMission.originIcao
        : (data.departureIcao || (data.departureCoords ? findNearestAirport(data.departureCoords[0], data.departureCoords[1]).icao : "ORIG")),
      arrivalIcao: airportIcao,
      takeoffTime: Date.now() - recordedFlightDurationMs,
      landingTime: Date.now(),
      flightDurationHours: (recordedFlightDurationMs / 3600000).toFixed(2),
      flownDistanceNm: actualFlownDistanceNm,
      fixedDistanceNm: activeMission?.fixedDistanceNm ?? actualFlownDistanceNm,
      payloadDescription: activeMission ? TransportEngine.getPayloadDescription(activeMission.payload) : "Free Flight",
      financials: settlement,
      fuelCost: settlement?.fuelCost ?? fuelCost,
      callsign,
      status: flightStatus,
    };

    this.logbook[acKey].unshift(logEntry);
    this.fuelStartGal = null;
    this.lastLla = null;
    this.destArrivalTimerMs = 0;
    this.saveData();

    Modal.show({
      title,
      content: messageHtml,
      type: modalType,
      position: "center",
      icon: "📋",
      overlay: true,
      width: "max-w-md",
      buttons: [{ text: "Close", onClick: () => {}, style: "primary" }],
    });
  }

  /**
   * A landing signal is a duplicate when it belongs to the landing that was
   * already recorded: no confirmed takeoff happened in between and the two
   * signals are close in time and position. The state machine and the 1 NM
   * destination rule report the very same landing through different paths.
   */
  private isDuplicateLandingSignal(data: { coordinates: [number, number, number] }): boolean {
    if (this.takeoffSinceLastLanding) return false;
    if (!this.lastLandingCoords || this.lastLandingAtMs <= 0) return false;
    if (Date.now() - this.lastLandingAtMs > CareerModule.LANDING_DUPLICATE_WINDOW_MS) return false;
    const gapNm = calculateDistanceNm(
      this.lastLandingCoords[0],
      this.lastLandingCoords[1],
      data.coordinates[0],
      data.coordinates[1]
    );
    return gapNm <= CareerModule.LANDING_DUPLICATE_DISTANCE_NM;
  }

  /**
   * Detaches the active contract from every holder (career state, transport
   * board and persisted storage) so a closed contract can never be settled
   * or paid out again.
   */
  private clearActiveMission(): void {
    this.currentMission = null;
    this.fuelStartGal = null;
    this.lastLla = null;
    this.destArrivalTimerMs = 0;
    this.destArrivalEvidenceWarned = false;
    const transport = (unsafeWindow as any).__efiTransportModule;
    if (transport && typeof transport === "object" && "currentMission" in transport) {
      transport.currentMission = null;
    }
  }

  getTabDefinition(): TabDefinition {
    return {
      id: "career",
      title: "Career",
      icon: FlightIcon,
      order: 40,
      className: "bg-gray-800 dark:bg-black/70",
      render: async () => {
        return (await renderCareerTab(this)) as any;
      },
    };
  }

  getSettingsDefinition(): SettingsDefinition {
    return {
      id: "career",
      label: "Career & Transport",
      description: "Flight logging, fixed contract missions and aviation market economics",
    };
  }
}

export const careerModule = new CareerModule();
export default careerModule;
