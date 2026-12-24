import { createStore } from "solid-js/store";
import { onMount } from "solid-js";
import type { Component } from "solid-js";

import Storage from "./shared/Storage";
import Logger from "./shared/Logger";
import Notify from "./shared/Notify";
import { Container, Button } from "./layouts/Assistant";
import getAssistantMountPoints from "./assets/json/UserInterface";
import FrameCapture from "./shared/FrameCapture";
import Toaster from "./components/Toaster";
import { ModalUI } from "./components/Modal";
import { core } from "./core/CoreEngine";
import { registerBuiltinModules } from "./modules";

const log = Logger.create("App");

const waitForGeoFSReady = (timeoutMs = 60_000): Promise<void> =>
  new Promise((resolve, reject) => {
    let settled = false;
    let pollTimer: number | null = null;
    let timeoutTimer: number | null = null;

    const finish = (error?: Error) => {
      if (settled) return;
      settled = true;
      if (pollTimer !== null) window.clearInterval(pollTimer);
      if (timeoutTimer !== null) window.clearTimeout(timeoutTimer);
      if (error) reject(error);
      else resolve();
    };

    const checkState = () => {
      const geofs = (unsafeWindow as any).geofs;
      if (!geofs) return;
      // Prefer the full-readiness signal: the aircraft instance exists while
      // the GeoFS loading screen is still up, and booting over it looks broken.
      // Builds without isReady keep the old instance-based behavior.
      if (geofs.isReady === true || (!("isReady" in geofs) && geofs.aircraft?.instance)) {
        finish();
      }
    };

    pollTimer = window.setInterval(checkState, 200);
    timeoutTimer = window.setTimeout(() => {
      // Degrade instead of failing: if an aircraft instance exists, boot over
      // a possibly-still-loading sim rather than never booting at all.
      const geofs = (unsafeWindow as any).geofs;
      if (geofs?.aircraft?.instance) finish();
      else finish(new Error("GeoFS did not signal readiness within 60 seconds."));
    }, timeoutMs);

    const registerReadyCallback = (unsafeWindow as any).executeOnEventDone;
    if (typeof registerReadyCallback === "function") {
      try {
        registerReadyCallback("geofsStarted", () => finish());
      } catch (error) {
        log.warn("Could not subscribe to GeoFS startup event; continuing to poll readiness.", error);
      }
    }

    checkState();
  });

const waitForAssistantMountPoints = async (timeoutMs = 15_000): Promise<void> => {
  const startedAt = Date.now();
  while (Date.now() - startedAt < timeoutMs) {
    const mounts = getAssistantMountPoints();
    if (mounts.left && mounts.bottom) return;
    await new Promise<void>((resolve) => window.setTimeout(resolve, 100));
  }

  throw new Error(
    "GeoFS Assistant mount points (.geofs-ui-left and .geofs-ui-bottom) were not found."
  );
};

const App: Component = () => {
  const [status, setStatus] = createStore({
    loading: true,
    ready: false,
    error: undefined as string | undefined,
  });

  const bootstrapApplication = async (): Promise<void> => {
    try {
      await waitForGeoFSReady();
      await waitForAssistantMountPoints();
      log.info("Bootstrapping GeoFS Flight Assistant Core...");

      // 1. Expose global namespace
      (unsafeWindow as any).flightAssistant = {
        version:
          typeof GM !== "undefined" && GM.info?.script?.version
            ? GM.info.script.version
            : __EFI_VERSION__,
        core,
        refs: {},
        instance: { icons: {} },
        status,
        Storage,
        frameCapture: FrameCapture,
        captureTestFrame: (options?: Parameters<typeof FrameCapture.capture>[0]) =>
          FrameCapture.capture(options),
      };

      // 2. Register all built-in modules into CoreEngine
      registerBuiltinModules(core);

      // 3. Mount UI Frames
      Container();
      Button();

      // 4. Start CoreEngine (initializes GeoFSAdapter, Storage and all Modules)
      await core.start();

      setStatus({ ready: true, loading: false, error: undefined });
      Notify.successNow("Flight Assistant ready! ✈️");
      log.info("Flight Assistant bootstrapped successfully!");
    } catch (error) {
      const msg = error instanceof Error ? error.message : String(error);
      log.error("Bootstrap error:", error);
      // The failing render may have broken the UI system as well — never let
      // that swallow the boot error itself (the live runner reads status.error).
      try {
        setStatus({ loading: false, ready: false, error: msg });
      } catch {}
      try {
        Notify.errorNow(`Error starting Assistant: ${msg}`);
      } catch {}
    }
  };

  onMount(() => {
    void bootstrapApplication();
  });

  return (
    <>
      <Toaster />
      <ModalUI />
    </>
  );
};

export default App;
