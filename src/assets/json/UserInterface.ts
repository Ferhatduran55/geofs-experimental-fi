export interface AssistantMountPoints {
  left: HTMLElement | null;
  bottom: HTMLElement | null;
}

/**
 * Resolve GeoFS mount nodes on demand. Capturing these at module-evaluation
 * time is too early on beta/slow loads, when the game UI may not exist yet.
 */
export function getAssistantMountPoints(): AssistantMountPoints {
  return {
    left: document.querySelector<HTMLElement>(".geofs-ui-left"),
    bottom: document.querySelector<HTMLElement>(".geofs-ui-bottom"),
  };
}

export default getAssistantMountPoints;
