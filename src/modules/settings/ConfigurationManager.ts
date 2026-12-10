import Logger from "../../shared/Logger";
import Notify from "../../shared/Notify";
import Storage from "../../shared/Storage";
import Props from "../../shared/Props";
import FuelEngine from "../fuel/FuelEngine";
import { MARKER_STORAGE_KEYS, MarkerEngine } from "../markers/MarkerEngine";
import { RADAR_STORAGE_KEYS } from "../radar/RadarEngine";
import RadarEngine from "../radar/RadarEngine";
import { core } from "../../core/CoreEngine";
import { reloadUI } from "../../layouts/Assistant";

const log = Logger.create("ConfigurationManager");

const AIRCRAFT_PROFILES_KEY = "addon_aircraft_profiles";
const GLOBAL_PROFILES_KEY = "addon_global_profiles";

export const GLOBAL_PROFILE_SETTING_KEYS = {
  fuelCapacityMultiplier: FuelEngine.STORAGE_KEYS.capacityMultiplier,
  fuelConsumptionMultiplier: FuelEngine.STORAGE_KEYS.consumptionMultiplier,
  radarRange: RADAR_STORAGE_KEYS.range,
  radarShowLabels: RADAR_STORAGE_KEYS.showLabels,
  radarSweepSpeed: RADAR_STORAGE_KEYS.sweepSpeed,
  radarShowDestination: RADAR_STORAGE_KEYS.showDestination,
  radarShowAirports: RADAR_STORAGE_KEYS.showAirports,
  radarShowTerrainMap: RADAR_STORAGE_KEYS.showTerrainMap,
  radarShowTraffic: RADAR_STORAGE_KEYS.showTraffic,
  radarAirborneOnly: RADAR_STORAGE_KEYS.airborneTrafficOnly,
  radarBlimpEffect: RADAR_STORAGE_KEYS.blimpEffect,
  radarBlimpOpacity: RADAR_STORAGE_KEYS.blimpOpacity,
  markerSelfColor: MARKER_STORAGE_KEYS.selfColor,
  markerOtherColor: MARKER_STORAGE_KEYS.otherColor,
  markerStrokeColor: MARKER_STORAGE_KEYS.strokeColor,
  cancelMissionOnCrash: "cancel_mission_on_crash",
  careerLogbookHideCrashes: "career_logbook_hide_crashes",
} as const;

const GLOBAL_PROFILE_SETTING_DEFAULTS: Record<string, any> = {
  [GLOBAL_PROFILE_SETTING_KEYS.fuelCapacityMultiplier]: 1,
  [GLOBAL_PROFILE_SETTING_KEYS.fuelConsumptionMultiplier]: 1,
  [GLOBAL_PROFILE_SETTING_KEYS.radarRange]: 50,
  [GLOBAL_PROFILE_SETTING_KEYS.radarShowLabels]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarSweepSpeed]: 4,
  [GLOBAL_PROFILE_SETTING_KEYS.radarShowDestination]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarShowAirports]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarShowTerrainMap]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarShowTraffic]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarAirborneOnly]: false,
  [GLOBAL_PROFILE_SETTING_KEYS.radarBlimpEffect]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.radarBlimpOpacity]: 0.9,
  [GLOBAL_PROFILE_SETTING_KEYS.markerSelfColor]: "#ffc107",
  [GLOBAL_PROFILE_SETTING_KEYS.markerOtherColor]: "#3155B1",
  [GLOBAL_PROFILE_SETTING_KEYS.markerStrokeColor]: "#ffffff",
  [GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash]: true,
  [GLOBAL_PROFILE_SETTING_KEYS.careerLogbookHideCrashes]: false,
};

export type ProfileType = "aircraft" | "global";

export interface EngineProfileData {
  index: number;
  name: string;
  data: Record<string, any>;
}

export interface AircraftProfile {
  id: string;
  name: string;
  type: "aircraft";
  aircraftId: number | string;
  aircraftName: string;
  createdAt: number;
  updatedAt: number;
  version: string;
  notes?: string;
  definition: Record<string, any>;
  engines: EngineProfileData[];
  summary: {
    definitionPropsCount: number;
    enginesCount: number;
    maxThrust?: number;
    maxRPM?: number;
  };
}

export interface GlobalProfile {
  id: string;
  name: string;
  type: "global";
  createdAt: number;
  updatedAt: number;
  version: string;
  notes?: string;
  modules: Record<string, boolean>;
  settings: Record<string, any>;
  summary: {
    enabledModules: string[];
    disabledModules: string[];
  };
}

export type Profile = AircraftProfile | GlobalProfile;

const NATO_PHONETIC = [
  "Alpha", "Bravo", "Charlie", "Delta", "Echo", "Foxtrot", "Golf", "Hotel",
  "India", "Kilo", "Lima", "Mike", "Nova", "Omega", "Phantom", "Sierra",
  "Tango", "Victor", "Vortex", "Whiskey", "Zenith"
];

const FLEET_TAGS = [
  "Fleet", "Cruiser", "Skyline", "Heavy", "Aero", "Stratosphere",
  "Horizon", "Mach", "Viper", "Titan", "Falcon"
];

export class ConfigurationManager {
  /**
   * Generates creative auto-names like Config-Alpha-2026 or Fleet-Heavy-9X
   */
  static generateAutoName(type: ProfileType, customAcName?: string): string {
    const year = new Date().getFullYear();
    const phonetic = NATO_PHONETIC[Math.floor(Math.random() * NATO_PHONETIC.length)];

    if (type === "global") {
      const num = Math.floor(10 + Math.random() * 90);
      return `Config-${phonetic}-${year}-${num}`;
    } else {
      const tag = FLEET_TAGS[Math.floor(Math.random() * FLEET_TAGS.length)];
      let acPart = customAcName ? customAcName.replace(/[^a-zA-Z0-9]/g, "").slice(0, 10) : "";
      if (!acPart) acPart = "Heavy";
      return `${tag}-${acPart}-${phonetic}`;
    }
  }

  // --- AIRCRAFT PROFILES ---

  static async getAircraftProfiles(): Promise<AircraftProfile[]> {
    try {
      const list = await Storage.get<AircraftProfile[]>(AIRCRAFT_PROFILES_KEY, []);
      return Array.isArray(list) ? list : [];
    } catch (e) {
      log.error("Failed to read aircraft profiles:", e);
      return [];
    }
  }

  static async saveAircraftProfile(name?: string, notes?: string): Promise<AircraftProfile | null> {
    try {
      const geofs = (unsafeWindow as any).geofs;
      const ac = geofs?.aircraft?.instance;
      if (!ac?.id) {
        Notify.errorNow("No active aircraft loaded in GeoFS");
        return null;
      }

      const acName = ac.definition?.name || `Aircraft ${ac.id}`;
      const profileName = name?.trim() || this.generateAutoName("aircraft", acName);

      // Extract definitions
      const defData: Record<string, any> = {};
      const allowedDef = (Props as any).Definition?.allowed || [];
      if (ac.definition) {
        if (allowedDef.length > 0) {
          for (const item of allowedDef) {
            if (item.name && item.name in ac.definition) {
              defData[item.name] = ac.definition[item.name];
            }
          }
        } else {
          // Fallback: copy primitive properties from definition
          for (const [k, v] of Object.entries(ac.definition)) {
            if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") {
              defData[k] = v;
            }
          }
        }
      }

      // Extract engines
      const enginesData: EngineProfileData[] = [];
      const allowedEngines = (Props as any).Engines?.allowed || [];
      let maxThrust = 0;
      let maxRPM = 0;

      if (Array.isArray(ac.engines)) {
        for (let i = 0; i < ac.engines.length; i++) {
          const eng = ac.engines[i];
          const engObj: Record<string, any> = {};

          if (allowedEngines.length > 0) {
            for (const item of allowedEngines) {
              if (item.name && item.name in eng) {
                engObj[item.name] = eng[item.name];
              }
            }
          } else {
            for (const [k, v] of Object.entries(eng)) {
              if (typeof v === "number" || typeof v === "string" || typeof v === "boolean") {
                engObj[k] = v;
              }
            }
          }

          if (typeof eng.thrust === "number" && eng.thrust > maxThrust) maxThrust = eng.thrust;
          if (typeof eng.maxRPM === "number" && eng.maxRPM > maxRPM) maxRPM = eng.maxRPM;

          enginesData.push({
            index: i,
            name: eng.name || `Engine ${i + 1}`,
            data: engObj,
          });
        }
      }

      const profile: AircraftProfile = {
        id: `ac_profile_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: profileName,
        type: "aircraft",
        aircraftId: ac.id,
        aircraftName: acName,
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: Storage.version,
        notes: notes?.trim() || undefined,
        definition: defData,
        engines: enginesData,
        summary: {
          definitionPropsCount: Object.keys(defData).length,
          enginesCount: enginesData.length,
          maxThrust: maxThrust || undefined,
          maxRPM: maxRPM || undefined,
        },
      };

      const profiles = await this.getAircraftProfiles();
      profiles.unshift(profile);
      await Storage.set(AIRCRAFT_PROFILES_KEY, profiles);

      Notify.successNow(`Saved Aircraft Profile: "${profile.name}" (${profile.summary.definitionPropsCount} props, ${profile.summary.enginesCount} engines)`);
      return profile;
    } catch (e) {
      log.error("Failed to save aircraft profile:", e);
      Notify.errorNow("Failed to save aircraft profile: " + String(e));
      return null;
    }
  }

  static async applyAircraftProfile(profile: AircraftProfile): Promise<boolean> {
    try {
      const geofs = (unsafeWindow as any).geofs;
      const ac = geofs?.aircraft?.instance;
      if (!ac) {
        Notify.errorNow("No active aircraft in GeoFS");
        return false;
      }

      let defApplied = 0;
      if (ac.definition && profile.definition) {
        for (const [key, value] of Object.entries(profile.definition)) {
          if (key in ac.definition) {
            ac.definition[key] = value;
            defApplied++;
          }
        }
      }

      let engApplied = 0;
      if (Array.isArray(ac.engines) && Array.isArray(profile.engines)) {
        for (const engProfile of profile.engines) {
          if (engProfile.index < ac.engines.length) {
            const targetEng = ac.engines[engProfile.index];
            for (const [key, value] of Object.entries(engProfile.data)) {
              if (key in targetEng) {
                targetEng[key] = value;
                engApplied++;
              }
            }
          }
        }
      }

      Notify.successNow(`Applied Profile "${profile.name}": ${defApplied} definitions, ${engApplied} engine props updated`);
      return true;
    } catch (e) {
      log.error("Failed to apply aircraft profile:", e);
      Notify.errorNow("Failed to apply aircraft profile: " + String(e));
      return false;
    }
  }

  // --- GLOBAL ADDON PROFILES ---

  static async getGlobalProfiles(): Promise<GlobalProfile[]> {
    try {
      const list = await Storage.get<GlobalProfile[]>(GLOBAL_PROFILES_KEY, []);
      return Array.isArray(list) ? list : [];
    } catch (e) {
      log.error("Failed to read global profiles:", e);
      return [];
    }
  }

  static async saveGlobalProfile(name?: string, notes?: string): Promise<GlobalProfile | null> {
    try {
      const profileName = name?.trim() || this.generateAutoName("global");

      // Capture all module states
      const allModules = core.modules.getAll();
      const moduleStates: Record<string, boolean> = {};
      const enabledList: string[] = [];
      const disabledList: string[] = [];

      for (const mod of allModules) {
        const isEn = core.modules.isEnabled(mod.id);
        moduleStates[mod.id] = isEn;
        if (isEn) enabledList.push(mod.name || mod.id);
        else disabledList.push(mod.name || mod.id);
      }

      // Snapshot the same storage keys the fuel, radar, marker and career
      // engines actually read. Older releases used several stale aliases here.
      const settingsData: Record<string, any> = {};
      for (const [key, defaultValue] of Object.entries(GLOBAL_PROFILE_SETTING_DEFAULTS)) {
        settingsData[key] = await Storage.get(key, defaultValue);
      }

      const profile: GlobalProfile = {
        id: `global_profile_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
        name: profileName,
        type: "global",
        createdAt: Date.now(),
        updatedAt: Date.now(),
        version: Storage.version,
        notes: notes?.trim() || undefined,
        modules: moduleStates,
        settings: settingsData,
        summary: {
          enabledModules: enabledList,
          disabledModules: disabledList,
        },
      };

      const profiles = await this.getGlobalProfiles();
      profiles.unshift(profile);
      await Storage.set(GLOBAL_PROFILES_KEY, profiles);

      Notify.successNow(`Saved Global Profile: "${profile.name}" (${enabledList.length} modules active)`);
      return profile;
    } catch (e) {
      log.error("Failed to save global profile:", e);
      Notify.errorNow("Failed to save global profile: " + String(e));
      return null;
    }
  }

  static async applyGlobalProfile(profile: GlobalProfile): Promise<boolean> {
    try {
      if (
        !profile ||
        !profile.modules ||
        typeof profile.modules !== "object" ||
        Array.isArray(profile.modules)
      ) {
        throw new Error("Global profile is missing its module-state map.");
      }
      if (
        profile.settings !== undefined &&
        (!profile.settings || typeof profile.settings !== "object" || Array.isArray(profile.settings))
      ) {
        throw new Error("Global profile contains an invalid settings map.");
      }

      // Apply modules first so their engines are ready before settings are set.
      for (const [moduleId, shouldEnable] of Object.entries(profile.modules)) {
        if (typeof shouldEnable !== "boolean") continue;
        if (!core.modules.get(moduleId)) {
          log.warn(`Skipping unknown module "${moduleId}" in global profile.`);
          continue;
        }

        const current = core.modules.isEnabled(moduleId);
        if (current === shouldEnable) continue;

        const changed = shouldEnable
          ? await core.modules.enable(moduleId)
          : await core.modules.disable(moduleId);
        if (!changed) {
          throw new Error(`Could not ${shouldEnable ? "enable" : "disable"} module "${moduleId}".`);
        }
      }

      await this.applyGlobalSettings(profile.settings || {});

      const enabledCount = core.modules
        .getAll()
        .filter((module) => core.modules.isEnabled(module.id)).length;
      Notify.successNow(`Applied Global Profile "${profile.name}" (${enabledCount} modules active)`);
      reloadUI();
      return true;
    } catch (e) {
      log.error("Failed to apply global profile:", e);
      Notify.errorNow("Failed to apply global profile: " + String(e));
      return false;
    }
  }

  private static async applyGlobalSettings(settings: Record<string, any>): Promise<void> {
    const values = { ...settings };
    const legacyKeys = new Set([
      "fuel_multiplier",
      "fuel_infinite",
      "radar_range_nm",
      "radar_show_runways",
    ]);

    // Migrate aliases emitted by earlier builds without overriding newer keys.
    // The legacy single fuel multiplier controlled burn rate; newer profiles
    // expose tank capacity and consumption as separate settings.
    if (values.fuel_multiplier !== undefined) {
      const legacyFuelMultiplier = Number(values.fuel_multiplier);
      if (Number.isFinite(legacyFuelMultiplier)) {
        values[GLOBAL_PROFILE_SETTING_KEYS.fuelConsumptionMultiplier] ??= legacyFuelMultiplier;
      }
    }
    if (values.radar_range_nm !== undefined) {
      values[GLOBAL_PROFILE_SETTING_KEYS.radarRange] ??= values.radar_range_nm;
    }
    if (values.radar_show_runways !== undefined) {
      values[GLOBAL_PROFILE_SETTING_KEYS.radarShowAirports] ??= values.radar_show_runways;
    }
    if (values.fuel_infinite !== undefined) {
      log.warn("Ignoring legacy fuel_infinite profile setting; unlimited fuel is not supported by the current fuel engine.");
    }

    const handled = new Set<string>();
    const applyNumber = (key: string, apply: (value: number) => void) => {
      const value = values[key];
      if (typeof value === "number" && Number.isFinite(value)) {
        apply(value);
        handled.add(key);
      }
    };
    const applyBoolean = (key: string, apply: (value: boolean) => void) => {
      const value = values[key];
      if (typeof value === "boolean") {
        apply(value);
        handled.add(key);
      }
    };
    const applyColor = (key: string, apply: (value: string) => void) => {
      const value = values[key];
      if (typeof value === "string" && /^#[0-9a-f]{6}$/i.test(value)) {
        apply(value);
        handled.add(key);
      }
    };

    applyNumber(GLOBAL_PROFILE_SETTING_KEYS.fuelCapacityMultiplier, (v) => FuelEngine.setCapacityMultiplier(v));
    applyNumber(GLOBAL_PROFILE_SETTING_KEYS.fuelConsumptionMultiplier, (v) => FuelEngine.setConsumptionMultiplier(v));
    applyNumber(GLOBAL_PROFILE_SETTING_KEYS.radarRange, (v) => RadarEngine.setRange(v));
    applyNumber(GLOBAL_PROFILE_SETTING_KEYS.radarSweepSpeed, (v) => RadarEngine.setSweepSpeed(v));
    applyNumber(GLOBAL_PROFILE_SETTING_KEYS.radarBlimpOpacity, (v) => RadarEngine.setBlimpOpacity(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarShowLabels, (v) => RadarEngine.setShowLabels(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarShowDestination, (v) => RadarEngine.setShowDestination(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarShowAirports, (v) => RadarEngine.setShowAirports(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarShowTerrainMap, (v) => RadarEngine.setShowTerrainMap(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarShowTraffic, (v) => RadarEngine.setShowTraffic(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarAirborneOnly, (v) => RadarEngine.setAirborneTrafficOnly(v));
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.radarBlimpEffect, (v) => RadarEngine.setBlimpEffect(v));
    applyColor(GLOBAL_PROFILE_SETTING_KEYS.markerSelfColor, (v) => MarkerEngine.setSelfColor(v));
    applyColor(GLOBAL_PROFILE_SETTING_KEYS.markerOtherColor, (v) => MarkerEngine.setOtherColor(v));
    applyColor(GLOBAL_PROFILE_SETTING_KEYS.markerStrokeColor, (v) => MarkerEngine.setStrokeColor(v));

    const crashSetting = values[GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash];
    applyBoolean(GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash, (value) => {
      (unsafeWindow as any).__efiCareerModule?.setCancelMissionOnCrash?.(value);
    });

    const hideCrashes = values[GLOBAL_PROFILE_SETTING_KEYS.careerLogbookHideCrashes];
    if (typeof hideCrashes === "boolean") {
      await Storage.set(GLOBAL_PROFILE_SETTING_KEYS.careerLogbookHideCrashes, hideCrashes);
      handled.add(GLOBAL_PROFILE_SETTING_KEYS.careerLogbookHideCrashes);
    }

    const knownSettingKeys = new Set(Object.keys(GLOBAL_PROFILE_SETTING_DEFAULTS));
    // Career settings and future keys with no dedicated in-memory engine setter.
    for (const [key, value] of Object.entries(values)) {
      if (handled.has(key) || legacyKeys.has(key)) continue;
      if (knownSettingKeys.has(key)) {
        log.warn(`Ignoring invalid value for global profile setting "${key}".`);
        continue;
      }
      await Storage.set(key, value);
    }

    // Ensure the crash setting uses the canonical key even for imported profiles.
    if (typeof crashSetting === "boolean") {
      await Storage.set(GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash, crashSetting);
    }
  }

  // --- DELETE & MANAGEMENT ---

  static async deleteProfile(id: string, type: ProfileType): Promise<boolean> {
    try {
      if (type === "aircraft") {
        const profiles = await this.getAircraftProfiles();
        const filtered = profiles.filter((p) => p.id !== id);
        await Storage.set(AIRCRAFT_PROFILES_KEY, filtered);
      } else {
        const profiles = await this.getGlobalProfiles();
        const filtered = profiles.filter((p) => p.id !== id);
        await Storage.set(GLOBAL_PROFILES_KEY, filtered);
      }
      Notify.successNow("Profile deleted successfully");
      return true;
    } catch (e) {
      log.error("Failed to delete profile:", e);
      Notify.errorNow("Failed to delete profile");
      return false;
    }
  }

  // --- IMPORT / EXPORT ---

  static exportProfileJson(profile: Profile): string {
    return JSON.stringify(profile, null, 2);
  }

  static async importProfileJson(jsonStr: string): Promise<Profile | null> {
    try {
      const parsed = JSON.parse(jsonStr) as Profile;
      if (!parsed || !parsed.type || !parsed.name) {
        throw new Error("Invalid profile JSON structure: missing type or name");
      }

      parsed.id = `${parsed.type}_imported_${Date.now()}`;
      parsed.updatedAt = Date.now();

      if (parsed.type === "aircraft") {
        const profiles = await this.getAircraftProfiles();
        profiles.unshift(parsed as AircraftProfile);
        await Storage.set(AIRCRAFT_PROFILES_KEY, profiles);
      } else if (parsed.type === "global") {
        const profiles = await this.getGlobalProfiles();
        profiles.unshift(parsed as GlobalProfile);
        await Storage.set(GLOBAL_PROFILES_KEY, profiles);
      } else {
        throw new Error(`Unsupported profile type: ${(parsed as any).type}`);
      }

      Notify.successNow(`Imported ${parsed.type} profile: "${parsed.name}"`);
      return parsed;
    } catch (e) {
      log.error("Failed to import profile JSON:", e);
      Notify.errorNow("Failed to import profile: " + String(e));
      return null;
    }
  }
}

export default ConfigurationManager;
