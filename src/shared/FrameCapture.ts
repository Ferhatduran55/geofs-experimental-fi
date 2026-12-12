import Logger from "./Logger";

const log = Logger.create("FrameCapture");

/**
 * Captures a test frame from the running GeoFS session for extension
 * verification: the live WebGL render plus the GeoFS-EFI UI (rendered DOM
 * overlay when possible, annotated regions otherwise) and a metadata banner
 * (versions, aircraft, timestamp) so the image proves the extension is active
 * in the game.
 */

export interface FrameRegion {
  label: string;
  selector: string;
  found: boolean;
  visible: boolean;
  rect: { x: number; y: number; width: number; height: number } | null;
}

export interface FrameCaptureResult {
  ok: boolean;
  mode: "dom" | "annotated" | "game-only" | "unavailable";
  dataUrl: string | null;
  width: number;
  height: number;
  warnings: string[];
  regions: FrameRegion[];
  banner: string[];
  source: "geofs-efi";
  capturedAt: string;
}

export interface FrameCaptureOptions {
  /** Try to overlay the real EFI DOM on the frame (default true). */
  includeDomOverlay?: boolean;
  /** Overrides for testing. */
  win?: any;
  doc?: Document;
}

const BANNER_HEIGHT = 44;

const REGION_SELECTORS: Array<{ label: string; selector: string }> = [
  { label: "EFI menu panel", selector: ".geofs-efi-list" },
  { label: "EFI config button", selector: "#geofs-efi-button" },
  { label: "GeoFS left UI", selector: ".geofs-ui-left" },
  { label: "GeoFS bottom UI", selector: ".geofs-ui-bottom" },
];

/** Describe the on-screen EFI/GeoFS UI regions (pure aside from DOM reads). */
export function describeRegions(doc: Document): FrameRegion[] {
  return REGION_SELECTORS.map(({ label, selector }) => {
    const el = doc.querySelector<HTMLElement>(selector);
    if (!el) return { label, selector, found: false, visible: false, rect: null };
    const r = el.getBoundingClientRect();
    const style = doc.defaultView ? doc.defaultView.getComputedStyle(el) : null;
    const hidden =
      style?.display === "none" ||
      style?.visibility === "hidden" ||
      Number(style?.opacity || 1) === 0 ||
      r.width === 0 ||
      r.height === 0;
    return {
      label,
      selector,
      found: true,
      visible: !hidden,
      rect: { x: r.x, y: r.y, width: r.width, height: r.height },
    };
  });
}

export interface BannerInfo {
  capturedAt: string;
  geofsVersion: string | number;
  efiVersion: string;
  aircraft: string;
  url: string;
  mode: string;
}

/** Two-line metadata banner text (pure). */
export function buildBanner(info: BannerInfo): string[] {
  return [
    `GeoFS-EFI test frame | ${info.capturedAt} | geofs ${info.geofsVersion} | EFI ${info.efiVersion} | ${info.mode}`,
    `aircraft: ${info.aircraft} | ${info.url}`,
  ];
}

function pageWindow(options?: FrameCaptureOptions): any {
  if (options?.win) return options.win;
  if (typeof unsafeWindow !== "undefined") return unsafeWindow as any;
  return typeof window !== "undefined" ? window : undefined;
}

function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("image load failed"));
    img.src = src;
  });
}

function collectPageCss(doc: Document): string {
  const chunks: string[] = [];
  for (const sheet of Array.from(doc.styleSheets)) {
    try {
      const rules = (sheet as CSSStyleSheet).cssRules;
      if (!rules) continue;
      for (const rule of Array.from(rules)) chunks.push(rule.cssText);
    } catch {
      /* cross-origin stylesheet: skip */
    }
  }
  return chunks.join("\n");
}

/**
 * Serialize EFI DOM nodes into an SVG foreignObject image source so the real
 * extension UI can be drawn over the game frame. Returns null on failure.
 */
function buildDomOverlaySource(win: any, doc: Document, regions: FrameRegion[]): string | null {
  try {
    const width = win.innerWidth || doc.documentElement.clientWidth;
    const height = win.innerHeight || doc.documentElement.clientHeight;
    if (!width || !height) return null;
    const clones: string[] = [];
    for (const region of regions) {
      if (!region.found || !region.visible || !region.rect) continue;
      if (!region.selector.startsWith(".geofs-efi") && !region.selector.startsWith("#geofs-efi")) continue;
      const el = doc.querySelector<HTMLElement>(region.selector);
      if (!el) continue;
      const clone = el.cloneNode(true) as HTMLElement;
      clone.setAttribute(
        "style",
        `position:absolute;left:${region.rect.x}px;top:${region.rect.y}px;` +
          `width:${region.rect.width}px;height:${region.rect.height}px;margin:0;`
      );
      clones.push(new XMLSerializer().serializeToString(clone));
    }
    if (!clones.length) return null;
    const css = collectPageCss(doc);
    const svg =
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}">` +
      `<foreignObject width="100%" height="100%">` +
      `<div xmlns="http://www.w3.org/1999/xhtml" style="position:relative;width:${width}px;height:${height}px;">` +
      `<style>${css}</style>${clones.join("")}</div></foreignObject></svg>`;
    return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
  } catch (e) {
    log.debug("DOM overlay serialization failed:", e);
    return null;
  }
}

function drawAnnotations(
  ctx: CanvasRenderingContext2D,
  regions: FrameRegion[],
  scaleX: number,
  scaleY: number,
  offsetY: number
): void {
  for (const region of regions) {
    if (!region.found || !region.rect || region.rect.width === 0) continue;
    const x = region.rect.x * scaleX;
    const y = region.rect.y * scaleY + offsetY;
    const w = region.rect.width * scaleX;
    const h = region.rect.height * scaleY;
    ctx.lineWidth = 2;
    ctx.strokeStyle = region.visible ? "rgba(80,220,120,0.9)" : "rgba(255,120,120,0.9)";
    ctx.fillStyle = region.visible ? "rgba(80,220,120,0.12)" : "rgba(255,120,120,0.12)";
    ctx.fillRect(x, y, w, h);
    ctx.strokeRect(x, y, w, h);
    const chip = `${region.label}${region.visible ? "" : " (hidden)"}`;
    ctx.font = "12px sans-serif";
    const tw = ctx.measureText(chip).width + 10;
    ctx.fillStyle = "rgba(10,16,24,0.85)";
    ctx.fillRect(x, Math.max(y - 18, 0), tw, 18);
    ctx.fillStyle = "#dce6f0";
    ctx.fillText(chip, x + 5, Math.max(y - 5, 13));
  }
}

/**
 * Capture a test frame. Never throws: failures are reported in the result.
 */
export async function capture(options?: FrameCaptureOptions): Promise<FrameCaptureResult> {
  const warnings: string[] = [];
  const capturedAt = new Date().toISOString();
  const win = pageWindow(options);
  const doc: Document | undefined = options?.doc || (win && win.document) || (typeof document !== "undefined" ? document : undefined);

  const empty: FrameCaptureResult = {
    ok: false,
    mode: "unavailable",
    dataUrl: null,
    width: 0,
    height: 0,
    warnings,
    regions: [],
    banner: [],
    source: "geofs-efi",
    capturedAt,
  };

  if (!win || !doc) {
    warnings.push("no document/window available");
    return empty;
  }

  const geofs = win.geofs;
  const viewer = geofs?.api?.viewer;
  const canvas: any =
    viewer?.canvas || viewer?.scene?.canvas || doc.querySelector("canvas");
  if (!canvas) {
    warnings.push("no game canvas found (GeoFS not rendering yet?)");
    return empty;
  }

  // Force a fresh render so the drawing buffer holds the current frame.
  try {
    viewer?.render?.();
    geofs?.api?.triggerExplicitRendering?.();
  } catch (e) {
    warnings.push(`render failed: ${String(e)}`);
  }

  let gameDataUrl: string | null = null;
  try {
    gameDataUrl = canvas.toDataURL("image/png");
  } catch (e) {
    warnings.push(`canvas.toDataURL failed: ${String(e)}`);
    // Fall back to GeoFS' own screenshot helper with an intercepted anchor.
    try {
      const stubAnchor = { href: "", download: "", click: () => undefined } as any;
      geofs?.api?.takeCanvasScreenShot?.(stubAnchor);
      if (stubAnchor.href && stubAnchor.href.startsWith("data:image/")) gameDataUrl = stubAnchor.href;
      else warnings.push("takeCanvasScreenShot did not produce an image");
    } catch (e2) {
      warnings.push(`takeCanvasScreenShot failed: ${String(e2)}`);
    }
  }

  const regions = describeRegions(doc);
  const efiVersion = String(win.flightAssistant?.version || "not injected");
  const geofsVersion = String(geofs?.version ?? "unknown");
  const aircraft = String(
    geofs?.aircraft?.instance?.aircraftRecord?.name || geofs?.aircraft?.instance?.name || "unknown"
  );

  if (!gameDataUrl) return empty;

  const width = canvas.width || 1280;
  const height = canvas.height || 720;

  const buildResult = (mode: FrameCaptureResult["mode"], dataUrl: string | null, ok: boolean): FrameCaptureResult => ({
    ok,
    mode,
    dataUrl,
    width,
    height: height + BANNER_HEIGHT,
    warnings,
    regions,
    banner: buildBanner({ capturedAt, geofsVersion, efiVersion, aircraft, url: win.location?.href || "", mode }),
    source: "geofs-efi",
    capturedAt,
  });

  // Composite requires a 2D canvas; degrade to the raw game frame without it.
  let ctx: CanvasRenderingContext2D | null = null;
  let composite: HTMLCanvasElement | null = null;
  try {
    composite = doc.createElement("canvas");
    composite.width = width;
    composite.height = height + BANNER_HEIGHT;
    ctx = composite.getContext("2d");
    if (!ctx) throw new Error("2d context unavailable");
  } catch (e) {
    warnings.push(`composite canvas unavailable: ${String(e)}`);
    return buildResult("game-only", gameDataUrl, true);
  }

  try {
    const gameImage = await loadImage(gameDataUrl);
    ctx.drawImage(gameImage, 0, 0, width, height);
  } catch (e) {
    warnings.push(`game frame draw failed: ${String(e)}`);
    return buildResult("game-only", gameDataUrl, true);
  }

  let mode: FrameCaptureResult["mode"] = "annotated";
  if (options?.includeDomOverlay !== false) {
    const overlaySrc = buildDomOverlaySource(win, doc, regions);
    if (overlaySrc) {
      try {
        const overlayImg = await loadImage(overlaySrc);
        ctx.drawImage(overlayImg, 0, 0, width, height);
        mode = "dom";
      } catch (e) {
        warnings.push(`DOM overlay rasterization failed, using annotations: ${String(e)}`);
      }
    }
  }
  if (mode !== "dom") {
    const scaleX = width / (canvas.clientWidth || win.innerWidth || width);
    const scaleY = height / (canvas.clientHeight || win.innerHeight || height);
    drawAnnotations(ctx, regions, scaleX, scaleY, 0);
  }

  // Metadata banner.
  const banner = buildBanner({ capturedAt, geofsVersion, efiVersion, aircraft, url: win.location?.href || "", mode });
  ctx.fillStyle = "rgba(10,16,24,0.92)";
  ctx.fillRect(0, height, width, BANNER_HEIGHT);
  ctx.fillStyle = "#dce6f0";
  ctx.font = "13px monospace";
  ctx.fillText(banner[0], 8, height + 18);
  ctx.fillStyle = "#9fb0c0";
  ctx.font = "11px monospace";
  ctx.fillText(banner[1], 8, height + 36);

  try {
    return buildResult(mode, composite.toDataURL("image/png"), true);
  } catch (e) {
    warnings.push(`composite export failed: ${String(e)}`);
    return buildResult("game-only", gameDataUrl, true);
  }
}

/** Trigger a PNG download for a captured frame. */
export function download(result: FrameCaptureResult, filename?: string): boolean {
  if (!result.dataUrl || typeof document === "undefined") return false;
  try {
    const a = document.createElement("a");
    a.href = result.dataUrl;
    a.download = filename || `geofs-efi-frame-${result.capturedAt.replace(/[:.]/g, "-")}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    return true;
  } catch (e) {
    log.error("Frame download failed:", e);
    return false;
  }
}

const FrameCapture = { capture, download, describeRegions, buildBanner, BANNER_HEIGHT };
export default FrameCapture;
