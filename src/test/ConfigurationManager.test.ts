import { describe, it, expect, beforeEach, vi } from "vitest";
import ConfigurationManager, {
  GLOBAL_PROFILE_SETTING_KEYS,
  type AircraftProfile,
  type GlobalProfile,
} from "../modules/settings/ConfigurationManager";
import FuelEngine from "../modules/fuel/FuelEngine";
import RadarEngine from "../modules/radar/RadarEngine";
import Storage from "../shared/Storage";

describe("ConfigurationManager & Profiling", () => {
  let mockStore: Record<string, any> = {};

  beforeEach(() => {
    mockStore = {};
    Storage.clearCache();
    FuelEngine.capacityMultiplier = 1;
    FuelEngine.consumptionMultiplier = 1;
    RadarEngine.settings = {
      range: 50,
      showLabels: true,
      sweepSpeed: 4,
      showDestination: true,
      showAirports: true,
      showTerrainMap: true,
      showTraffic: true,
      airborneTrafficOnly: false,
      blimpEffect: true,
      blimpOpacity: 0.9,
    };
    (globalThis as any).GM = {
      setValue: vi.fn((key: string, val: any) => {
        mockStore[key] = val;
      }),
      getValue: vi.fn((key: string, defVal: any) => {
        return Promise.resolve(mockStore[key] !== undefined ? mockStore[key] : defVal);
      }),
      deleteValue: vi.fn((key: string) => {
        delete mockStore[key];
      }),
      listValues: vi.fn(() => Promise.resolve(Object.keys(mockStore))),
    };

    (globalThis as any).unsafeWindow = {
      geofs: {
        aircraft: {
          instance: {
            id: 10,
            definition: {
              name: "Airbus A380",
              mass: 400000,
              dragFactor: 0.8,
            },
            engines: [
              { name: "Engine 1", thrust: 520000, maxRPM: 20000 },
              { name: "Engine 2", thrust: 520000, maxRPM: 20000 },
            ],
          },
        },
      },
    };
  });

  it("should generate creative auto-names for both profile types", () => {
    const acName = ConfigurationManager.generateAutoName("aircraft", "Airbus A380");
    expect(typeof acName).toBe("string");
    expect(acName.length).toBeGreaterThan(5);

    const globalName = ConfigurationManager.generateAutoName("global");
    expect(typeof globalName).toBe("string");
    expect(globalName).toMatch(/^Config-[A-Za-z]+-\d{4}-\d{2}$/);
  });

  it("should save and retrieve aircraft profiles", async () => {
    const profile = await ConfigurationManager.saveAircraftProfile("Custom A380 High Thrust", "Test notes");
    expect(profile).toBeDefined();
    expect(profile?.name).toBe("Custom A380 High Thrust");
    expect(profile?.aircraftName).toBe("Airbus A380");
    expect(profile?.summary.enginesCount).toBe(2);
    expect(profile?.summary.maxThrust).toBe(520000);

    const profiles = await ConfigurationManager.getAircraftProfiles();
    expect(profiles.length).toBe(1);
    expect(profiles[0].id).toBe(profile?.id);
  });

  it("should save and retrieve global profiles with active module states", async () => {
    const globalProfile = await ConfigurationManager.saveGlobalProfile("My Suite", "Global notes");
    expect(globalProfile).toBeDefined();
    expect(globalProfile?.name).toBe("My Suite");
    expect(globalProfile?.type).toBe("global");
    expect(globalProfile?.summary).toBeDefined();

    const profiles = await ConfigurationManager.getGlobalProfiles();
    expect(profiles.length).toBe(1);
    expect(profiles[0].name).toBe("My Suite");
  });

  it("should snapshot the live fuel and radar settings under their engine keys", async () => {
    mockStore[FuelEngine.STORAGE_KEYS.capacityMultiplier] = "1.4";
    mockStore[FuelEngine.STORAGE_KEYS.consumptionMultiplier] = "2.5";
    mockStore["radar_range"] = "85";
    mockStore["radar_show_airports"] = "false";
    Storage.clearCache();

    const profile = await ConfigurationManager.saveGlobalProfile("V4 Settings Snapshot");

    expect(profile).toBeDefined();
    expect(profile?.settings[GLOBAL_PROFILE_SETTING_KEYS.fuelCapacityMultiplier]).toBe(1.4);
    expect(profile?.settings[GLOBAL_PROFILE_SETTING_KEYS.fuelConsumptionMultiplier]).toBe(2.5);
    expect(profile?.settings[GLOBAL_PROFILE_SETTING_KEYS.radarRange]).toBe(85);
    expect(profile?.settings[GLOBAL_PROFILE_SETTING_KEYS.radarShowAirports]).toBe(false);
  });

  it("should apply global fuel/radar settings to live engines", async () => {
    const setCrashSetting = vi.fn();
    (globalThis as any).unsafeWindow.__efiCareerModule = {
      setCancelMissionOnCrash: setCrashSetting,
    };

    const profile: GlobalProfile = {
      id: "global_apply_test",
      name: "Live Settings",
      type: "global",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: "1.0.0",
      modules: {},
      settings: {
        [GLOBAL_PROFILE_SETTING_KEYS.fuelCapacityMultiplier]: 1.6,
        [GLOBAL_PROFILE_SETTING_KEYS.fuelConsumptionMultiplier]: 2.7,
        [GLOBAL_PROFILE_SETTING_KEYS.radarRange]: 92,
        [GLOBAL_PROFILE_SETTING_KEYS.radarShowLabels]: false,
        [GLOBAL_PROFILE_SETTING_KEYS.cancelMissionOnCrash]: false,
      },
      summary: { enabledModules: [], disabledModules: [] },
    };

    const applied = await ConfigurationManager.applyGlobalProfile(profile);

    expect(applied).toBe(true);
    expect(FuelEngine.capacityMultiplier).toBe(1.6);
    expect(FuelEngine.consumptionMultiplier).toBe(2.7);
    expect(RadarEngine.settings.range).toBe(92);
    expect(RadarEngine.settings.showLabels).toBe(false);
    expect(setCrashSetting).toHaveBeenCalledWith(false);
    expect(await Storage.get("cancel_mission_on_crash")).toBe(false);
  });

  it("should migrate legacy global settings without inventing unsupported fuel behavior", async () => {
    const profile: GlobalProfile = {
      id: "legacy_global_profile",
      name: "Legacy Settings",
      type: "global",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: "0.7.0",
      modules: {},
      settings: {
        fuel_multiplier: "2.2",
        fuel_infinite: true,
        radar_range_nm: 75,
        radar_show_runways: false,
      },
      summary: { enabledModules: [], disabledModules: [] },
    };

    const applied = await ConfigurationManager.applyGlobalProfile(profile);

    expect(applied).toBe(true);
    expect(FuelEngine.capacityMultiplier).toBe(1);
    expect(FuelEngine.consumptionMultiplier).toBe(2.2);
    expect(RadarEngine.settings.range).toBe(75);
    expect(RadarEngine.settings.showAirports).toBe(false);
    expect(await Storage.get("fuel_infinite")).toBeUndefined();
    expect(await Storage.get("fuel_multiplier")).toBeUndefined();
  });

  it("should ignore invalid values for known profile settings", async () => {
    const profile: GlobalProfile = {
      id: "invalid_global_profile",
      name: "Invalid Settings",
      type: "global",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: "1.0.0",
      modules: {},
      settings: {
        [GLOBAL_PROFILE_SETTING_KEYS.radarRange]: "far",
        [GLOBAL_PROFILE_SETTING_KEYS.markerSelfColor]: "not-a-color",
      },
      summary: { enabledModules: [], disabledModules: [] },
    };

    expect(await ConfigurationManager.applyGlobalProfile(profile)).toBe(true);
    expect(RadarEngine.settings.range).toBe(50);
    expect(await Storage.get(GLOBAL_PROFILE_SETTING_KEYS.radarRange)).toBeUndefined();
    expect(await Storage.get(GLOBAL_PROFILE_SETTING_KEYS.markerSelfColor)).toBeUndefined();
  });

  it("should export and import profile JSON accurately", async () => {
    const mockProfile: AircraftProfile = {
      id: "ac_test_123",
      name: "Exported-Fleet-Falcon",
      type: "aircraft",
      aircraftId: 10,
      aircraftName: "Airbus A380",
      createdAt: Date.now(),
      updatedAt: Date.now(),
      version: "1.0.0",
      definition: { mass: 400000 },
      engines: [{ index: 0, name: "Engine 1", data: { thrust: 520000 } }],
      summary: { definitionPropsCount: 1, enginesCount: 1, maxThrust: 520000 },
    };

    const json = ConfigurationManager.exportProfileJson(mockProfile);
    expect(typeof json).toBe("string");
    expect(json).toContain("Exported-Fleet-Falcon");

    const imported = await ConfigurationManager.importProfileJson(json);
    expect(imported).toBeDefined();
    expect(imported?.name).toBe("Exported-Fleet-Falcon");
    expect(imported?.type).toBe("aircraft");

    const list = await ConfigurationManager.getAircraftProfiles();
    expect(list.some((p) => p.name === "Exported-Fleet-Falcon")).toBe(true);
  });

  it("should delete profiles cleanly", async () => {
    const profile = await ConfigurationManager.saveAircraftProfile("To Delete");
    expect(profile).toBeDefined();

    let list = await ConfigurationManager.getAircraftProfiles();
    expect(list.length).toBe(1);

    await ConfigurationManager.deleteProfile(profile!.id, "aircraft");
    list = await ConfigurationManager.getAircraftProfiles();
    expect(list.length).toBe(0);
  });
});
