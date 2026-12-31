import Logger from "../../shared/Logger";
import DeveloperEngine from "./DeveloperEngine";
import type { ICoreEngine, IModule } from "../../core/types";

const log = Logger.create("DeveloperModule");

/**
 * Developer & Diagnostics Module
 *
 * Provides real-time performance bottleneck monitoring, frame drop alerts,
 * local watch logs, and single-click diagnostic JSON export for developer debugging.
 */
export class DeveloperModule implements IModule {
  readonly id = "developer";
  readonly name = "Developer & Diagnostics";
  readonly version = "1.0.0";
  readonly description = "Real-time performance profiler, watch logs, and diagnostic dump exports";
  // Enabled by default like the other built-in modules; the per-frame
  // performance profiler loop itself is started lazily (only when the
  // diagnostics UI actually consumes it), so the live build carries no
  // per-frame overhead until diagnostics are opened. See
  // DeveloperEngine.ensureMonitoring.
  readonly defaultEnabled = true;

  private _isEnabled: boolean = false;

  isEnabled(): boolean {
    return this._isEnabled;
  }

  async init(_core: ICoreEngine): Promise<void> {
    await DeveloperEngine.init();
    log.info("DeveloperModule initialized.");
  }

  getState(): {
    moduleErrors: Record<string, number>;
    moduleLogCounts: Record<string, number>;
  } {
    const ids = [
      "aircraft-config",
      "definitions",
      "engines",
      "fuel",
      "markers",
      "radar",
      "career",
      "transport",
      "market",
      "developer",
      "settings",
    ];
    const moduleErrors: Record<string, number> = {};
    const moduleLogCounts: Record<string, number> = {};
    for (const id of ids) {
      moduleErrors[id] = DeveloperEngine.getModuleErrorCount(id);
      moduleLogCounts[id] = DeveloperEngine.getModuleLogs(id).length;
    }
    return { moduleErrors, moduleLogCounts };
  }

  getModuleErrorCount(moduleId: string): number {
    return DeveloperEngine.getModuleErrorCount(moduleId);
  }

  clearModuleErrors(moduleId: string): void {
    DeveloperEngine.clearModuleErrors(moduleId);
  }

  getModuleLogs(moduleId: string): unknown[] {
    return DeveloperEngine.getModuleLogs(moduleId);
  }

  async enable(): Promise<void> {
    if (this._isEnabled) return;
    this._isEnabled = true;
    log.info("DeveloperModule enabled.");
  }

  async disable(): Promise<void> {
    if (!this._isEnabled) return;
    this._isEnabled = false;
    log.info("DeveloperModule disabled.");
  }

  destroy(): void {
    DeveloperEngine.destroy();
    this._isEnabled = false;
  }
}

export const developerModule = new DeveloperModule();
export default developerModule;
