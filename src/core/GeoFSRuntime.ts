type GeoFSRuntime = {
  pause?: unknown;
  paused?: unknown;
  isPaused?: unknown;
  setPaused?: (paused: boolean) => unknown;
  api?: {
    pause?: (paused: boolean) => unknown;
  };
  [key: string]: any;
};

type PauseMethodHook = {
  original: Function;
  wrapped: Function;
  references: number;
};

const locallyRequestedPause = new WeakMap<object, boolean>();
const pauseMethodHooks = new WeakMap<object, PauseMethodHook>();

/**
 * Observe function-based pause calls while preserving the original GeoFS
 * method. The returned disposer restores that method when the adapter stops.
 */
export function observeGeoFSPause(geofs: GeoFSRuntime | null | undefined): () => void {
  if (!geofs || typeof geofs.pause !== "function") return () => undefined;

  const existing = pauseMethodHooks.get(geofs);
  if (existing && geofs.pause === existing.wrapped) {
    existing.references += 1;
    return () => releasePauseHook(geofs, existing);
  }

  const original = geofs.pause as (...args: any[]) => any;
  const hook: PauseMethodHook = {
    original,
    wrapped: function (this: any, ...args: any[]) {
      if (typeof args[0] === "boolean") {
        locallyRequestedPause.set(geofs, args[0]);
      }
      return original.apply(this, args);
    },
    references: 1,
  };

  try {
    geofs.pause = hook.wrapped;
    pauseMethodHooks.set(geofs, hook);
  } catch {
    return () => undefined;
  }

  return () => releasePauseHook(geofs, hook);
}

const releasePauseHook = (geofs: GeoFSRuntime, hook: PauseMethodHook): void => {
  hook.references = Math.max(0, hook.references - 1);
  if (hook.references > 0) return;

  if (geofs.pause === hook.wrapped) {
    try {
      geofs.pause = hook.original;
    } catch {
      // If GeoFS replaced/froze this API, leave its current value untouched.
    }
  }
  pauseMethodHooks.delete(geofs);
  locallyRequestedPause.delete(geofs);
};

/**
 * Returns the best available pause state without treating a pause method as a
 * truthy "paused" flag. GeoFS builds have exposed pause as both a boolean and
 * a function, so callers should go through this compatibility helper.
 */
export function isGeoFSPaused(geofs: GeoFSRuntime | null | undefined = (unsafeWindow as any).geofs): boolean {
  if (!geofs || (typeof geofs !== "object" && typeof geofs !== "function")) {
    return false;
  }

  if (typeof geofs.pause === "boolean") return geofs.pause;

  const locallyObserved = locallyRequestedPause.get(geofs);
  if (locallyObserved !== undefined) return locallyObserved;
  if (typeof geofs.paused === "boolean") return geofs.paused;
  if (typeof geofs.isPaused === "boolean") return geofs.isPaused;

  if (typeof geofs.isPaused === "function") {
    try {
      return Boolean(geofs.isPaused());
    } catch {
      // No queryable state is exposed by this GeoFS build.
    }
  }

  return false;
}

/**
 * Pause/resume GeoFS while preserving a function-valued `geofs.pause` API.
 * Returns false only when no supported pause mechanism is exposed.
 */
export function setGeoFSPaused(
  geofs: GeoFSRuntime | null | undefined,
  paused: boolean
): boolean {
  if (!geofs || (typeof geofs !== "object" && typeof geofs !== "function")) {
    return false;
  }

  try {
    if (typeof geofs.pause === "function") {
      geofs.pause(paused);
    } else if (typeof geofs.pause === "boolean") {
      geofs.pause = paused;
    } else if (typeof geofs.setPaused === "function") {
      geofs.setPaused(paused);
    } else if (typeof geofs.api?.pause === "function") {
      geofs.api.pause(paused);
    } else {
      return false;
    }

    locallyRequestedPause.set(geofs, paused);
    return true;
  } catch {
    return false;
  }
}
