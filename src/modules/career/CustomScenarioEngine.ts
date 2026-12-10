import Logger from "../../shared/Logger";
import Storage from "../../shared/Storage";
import Notify from "../../shared/Notify";
import SafeFlightLauncher from "./SafeFlightLauncher";
import FuelEngine from "../fuel/FuelEngine";
import { getAircraftTransportPreset } from "../../assets/json/AircraftTransportDefs";
import type { AirportInfo } from "./AirportDatabase";
import type { TransportPayload } from "./FinancialEngine";
import type { TransportMission } from "./TransportEngine";
import { calculateDistanceNm, calculateBearingDeg, formatBearingWithCompass } from "./AirportDatabase";

const log = Logger.create("CustomScenarioEngine");

export interface CustomScenario {
  id: string;
  name: string;
  aircraftId: string | number;
  aircraftName: string;
  originAirport: AirportInfo;
  destinationAirport: AirportInfo;
  fuelPercent: number;
  payload: TransportPayload;
  customReward: number;
  createdAt: number;
}

const STORAGE_KEY = "career_custom_scenarios";

function rejectLaunch(message: string, onError?: (err: any) => void): false {
  const error = new Error(message);
  Notify.errorNow(message);
  onError?.(error);
  return false;
}

function isAirport(value: any): value is AirportInfo {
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

function isCustomScenario(value: any): value is CustomScenario {
  return Boolean(
    value &&
      typeof value === "object" &&
      typeof value.id === "string" &&
      typeof value.name === "string" &&
      value.aircraftId !== undefined &&
      typeof value.aircraftName === "string" &&
      isAirport(value.originAirport) &&
      isAirport(value.destinationAirport) &&
      Number.isFinite(value.fuelPercent) &&
      value.payload &&
      (value.payload.type === "passenger" || value.payload.type === "cargo") &&
      Number.isFinite(value.payload.amount) &&
      Number.isFinite(value.customReward) &&
      Number.isFinite(value.createdAt)
  );
}

export class CustomScenarioEngine {
  static async getSavedScenarios(): Promise<CustomScenario[]> {
    try {
      const saved = await Storage.get(STORAGE_KEY);
      if (Array.isArray(saved)) return saved.filter(isCustomScenario);
      return [];
    } catch (e) {
      log.error("Failed to load custom scenarios:", e);
      return [];
    }
  }

  static async saveScenario(scenario: CustomScenario): Promise<boolean> {
    try {
      const list = await this.getSavedScenarios();
      const existingIdx = list.findIndex((s) => s.id === scenario.id);
      if (existingIdx >= 0) {
        list[existingIdx] = scenario;
      } else {
        list.push(scenario);
      }
      const stored = await Storage.writeAsync(STORAGE_KEY, list);
      if (!stored) return false;
      log.info(`Custom scenario "${scenario.name}" saved successfully`);
      return true;
    } catch (e) {
      log.error("Failed to save custom scenario:", e);
      return false;
    }
  }

  static async deleteScenario(id: string): Promise<boolean> {
    try {
      const list = await this.getSavedScenarios();
      const filtered = list.filter((s) => s.id !== id);
      const stored = await Storage.writeAsync(STORAGE_KEY, filtered);
      if (!stored) return false;
      log.info(`Custom scenario ${id} deleted`);
      return true;
    } catch (e) {
      log.error("Failed to delete custom scenario:", e);
      return false;
    }
  }

  /**
   * Converts CustomScenario into a live playable TransportMission and starts it safely!
   */
  static async launchCustomScenario(
    scenario: CustomScenario,
    onSuccess?: () => void,
    onError?: (err: any) => void
  ): Promise<boolean> {
    const careerModule = (unsafeWindow as any).__efiCareerModule;
    const canReadCareerMission = careerModule && typeof careerModule === "object" && "currentMission" in careerModule;
    const activeMission = canReadCareerMission
      ? careerModule.currentMission
      : await Storage.read("career_current_mission");
    if (activeMission) {
      return rejectLaunch("You have an active contract. Complete or abort it before launching a custom scenario.", onError);
    }
    if (!isCustomScenario(scenario)) {
      return rejectLaunch("The saved scenario is incomplete or invalid. Review its aircraft, route and payload.", onError);
    }

    const aircraftId = Number(scenario.aircraftId);
    if (!Number.isInteger(aircraftId) || aircraftId <= 0) {
      return rejectLaunch("Select a valid GeoFS aircraft before launching this scenario.", onError);
    }
    if (!isAirport(scenario.originAirport) || !isAirport(scenario.destinationAirport)) {
      return rejectLaunch("Both a valid departure and destination airfield are required.", onError);
    }
    if (!Number.isFinite(scenario.fuelPercent) || scenario.fuelPercent < 5 || scenario.fuelPercent > 100) {
      return rejectLaunch("Initial fuel must be between 5% and 100%.", onError);
    }
    if (!Number.isFinite(scenario.customReward) || scenario.customReward < 500 || scenario.customReward > 500000) {
      return rejectLaunch("Custom rewards must be between $500 and $500,000.", onError);
    }

    if (
      !scenario.payload ||
      (scenario.payload.type !== "passenger" && scenario.payload.type !== "cargo")
    ) {
      return rejectLaunch("Select a valid passenger or cargo payload.", onError);
    }

    const preset = getAircraftTransportPreset(aircraftId);
    const payloadCapacity = scenario.payload.type === "passenger"
      ? preset.maxPassengers
      : preset.maxCargoKg;
    if (
      !Number.isFinite(payloadCapacity) ||
      payloadCapacity < 1 ||
      !Number.isFinite(scenario.payload.amount) ||
      !Number.isInteger(scenario.payload.amount) ||
      scenario.payload.amount < 1 ||
      scenario.payload.amount > payloadCapacity
    ) {
      return rejectLaunch(
        scenario.payload.type === "passenger"
          ? `Passenger payload exceeds the selected aircraft's capacity (${preset.maxPassengers}).`
          : `Cargo payload exceeds the selected aircraft's capacity (${preset.maxCargoKg} kg).`,
        onError
      );
    }

    const distNm = calculateDistanceNm(
      scenario.originAirport.lat,
      scenario.originAirport.lon,
      scenario.destinationAirport.lat,
      scenario.destinationAirport.lon
    );
    if (!Number.isFinite(distNm) || distNm <= 0) {
      return rejectLaunch("Departure and destination must be different valid airfields.", onError);
    }

    const bearingDeg = calculateBearingDeg(
      scenario.originAirport.lat,
      scenario.originAirport.lon,
      scenario.destinationAirport.lat,
      scenario.destinationAirport.lon
    );

    const expectedDurationMs = Math.round((distNm / Math.max(50, preset.cruiseSpeedKts)) * 3600000);
    const mission: TransportMission = {
      id: `custom_${scenario.id}_${Date.now()}`,
      category: preset.category,
      aircraftId: String(aircraftId),
      aircraftModel: scenario.aircraftName || preset.name,
      silhouette: preset.silhouette,
      originIcao: scenario.originAirport.icao,
      originAirport: scenario.originAirport,
      destinationIcao: scenario.destinationAirport.icao,
      destinationAirport: scenario.destinationAirport,
      fixedDistanceNm: distNm,
      initialBearingDeg: bearingDeg,
      initialBearingFormatted: formatBearingWithCompass(bearingDeg),
      payload: { ...scenario.payload, maxCapacity: payloadCapacity },
      grossRevenue: Math.round(scenario.customReward),
      ratePerUnitNm: 1.5,
      baseHandlingFee: 0,
      expectedDurationMs,
      timeLimitMs: Math.round(expectedDurationMs * 2.5),
      fuelRequiredPercent: Math.round(scenario.fuelPercent),
      recommendedAircraft: scenario.aircraftName || preset.name,
      isAccepted: true,
      acceptedAt: Date.now(),
      timeSlotIndex: 0,
      cumulativeFlownNm: 0,
      elapsedFlightMs: 0,
    };

    return await SafeFlightLauncher.launchFlight({
      aircraftId,
      originAirport: scenario.originAirport,
      fuelPercent: scenario.fuelPercent,
      onSuccess: async () => {
        mission.fuelStartGal = FuelEngine.isActive && Number.isFinite(FuelEngine.currentFuelGal)
          ? Math.max(0, FuelEngine.currentFuelGal)
          : undefined;
        const careerModule = (unsafeWindow as any).__efiCareerModule;
        if (careerModule) {
          careerModule.currentMission = mission;
          careerModule.saveData();
        }
        const missionStored = await Storage.writeAsync("career_current_mission", mission);
        if (!missionStored) {
          Notify.warning("Flight started, but the active contract could not be durably saved.", "Career System");
        }
        onSuccess?.();
      },
      onError,
    });
  }
}

export default CustomScenarioEngine;
