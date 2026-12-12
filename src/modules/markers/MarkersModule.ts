import Logger from "../../shared/Logger";
import MarkerEngine from "./MarkerEngine";
import type { ICoreEngine, IModule, SettingsDefinition } from "../../core/types";

const log = Logger.create("MarkersModule");

export class MarkersModule implements IModule {
  readonly id = "markers";
  readonly name = "Aircraft Markers";
  readonly version = "1.0.0";
  readonly description = "Custom SVG 2D aircraft silhouettes on GeoFS map and multiplayer traffic";
  readonly defaultEnabled = true;

  private _isEnabled: boolean = false;

  isEnabled(): boolean {
    return this._isEnabled;
  }

  async init(_core: ICoreEngine): Promise<void> {
    log.info("MarkersModule initialized.");
  }

  async enable(): Promise<void> {
    if (this._isEnabled) return;

    await MarkerEngine.enable();
    this._isEnabled = true;
    log.info("MarkersModule enabled");
  }

  async disable(): Promise<void> {
    if (!this._isEnabled) return;
    this._isEnabled = false;

    try {
      MarkerEngine.disable();
    } catch (error) {
      log.error("MarkerEngine cleanup failed during disable:", error);
    }
    log.info("MarkersModule disabled");
  }

  getState(): {
    markersEnabled: boolean;
    settings: typeof MarkerEngine.settings;
  } {
    return {
      markersEnabled: MarkerEngine.markersEnabled,
      settings: { ...MarkerEngine.settings },
    };
  }

  getMarker(id: string, isSelf: boolean = false): unknown {
    return MarkerEngine.getMarker(id, isSelf);
  }

  getGroup(aircraftId: string | number): string {
    return MarkerEngine.getGroup(aircraftId);
  }

  getSettingsDefinition(): SettingsDefinition {
    return {
      id: "markers",
      label: "Aircraft Markers",
      description: "Custom SVG markers representing aircraft types on the map",
    };
  }
}

export const markersModule = new MarkersModule();
export default markersModule;
