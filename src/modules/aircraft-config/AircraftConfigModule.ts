import Logger from "../../shared/Logger";
import Props from "../../shared/Props";
import Aircraft from "../../shared/Aircraft";
import propsData from "../../assets/json/Props";
import AircraftSetupStore from "./AircraftSetupStore";
import SaveManager from "./SaveManager";
import type { ICoreEngine, IModule } from "../../core/types";

const log = Logger.create("AircraftConfigModule");

export class AircraftConfigModule implements IModule {
  readonly id = "aircraft-config";
  readonly name = "Aircraft Tuning & Definitions";
  readonly version = "1.0.0";
  readonly description = "Real-time live tuning for aerodynamic definitions and engine parameters";
  readonly defaultEnabled = true;

  private core: ICoreEngine | null = null;
  private _isEnabled: boolean = false;
  private unbindListeners: (() => void)[] = [];

  isEnabled(): boolean {
    return this._isEnabled;
  }

  async init(core: ICoreEngine): Promise<void> {
    this.core = core;
    await Props.load(propsData);
    Aircraft.refresh();
    AircraftSetupStore.captureDefaults();
    log.info("AircraftConfigModule initialized.");
  }

  getState(): {
    capturedAircraftId: string | number | null;
    definitionCount: number;
    engineCount: number;
  } {
    return {
      capturedAircraftId: AircraftSetupStore.capturedAircraftId,
      definitionCount: Object.keys(AircraftSetupStore.originalDefinitions).length,
      engineCount: AircraftSetupStore.originalEngines.length,
    };
  }

  /** Restore live-tuned definition/engine values to the captured defaults. */
  restoreDefaults(): { definitions: number; engines: number } {
    return {
      definitions: AircraftSetupStore.restoreDefinitions(),
      engines: AircraftSetupStore.restoreEngines(),
    };
  }

  async saveSetup(): Promise<boolean> {
    return SaveManager.save();
  }

  async deleteSetup(): Promise<boolean> {
    return SaveManager.delete();
  }

  async hasSavedSetup(): Promise<boolean> {
    return SaveManager.hasSaved();
  }

  async enable(): Promise<void> {
    if (this._isEnabled || !this.core) return;
    this._isEnabled = true;

    AircraftSetupStore.captureDefaults();

    this.unbindListeners.push(
      this.core.eventBus.on("aircraft:changed", async () => {
        if (!this._isEnabled) return;
        try {
          Props.cleanup();
          await Props.load(propsData);
          Aircraft.refresh();
          AircraftSetupStore.captureDefaults(undefined, true);
          log.info("Aircraft configuration reloaded for new aircraft");
          this.core?.ui.requestReload();
        } catch (e) {
          log.error("Failed to reload aircraft config:", e);
        }
      })
    );

    log.info("AircraftConfigModule enabled");
  }

  async disable(): Promise<void> {
    if (!this._isEnabled || !this.core) return;
    this._isEnabled = false;

    for (const unbind of this.unbindListeners) {
      unbind();
    }
    this.unbindListeners = [];

    log.info("AircraftConfigModule disabled");
  }
}

export const aircraftConfigModule = new AircraftConfigModule();
export default aircraftConfigModule;
