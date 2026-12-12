// @vitest-environment jsdom
import { describe, expect, it } from "vitest";
import FrameCapture, {
  buildBanner,
  capture,
  describeRegions,
} from "../shared/FrameCapture";

function makeFakeWin() {
  const fakeCanvas = {
    width: 100,
    height: 50,
    clientWidth: 100,
    clientHeight: 50,
    toDataURL: () => "data:image/png;base64,AAAA",
  };
  return {
    innerWidth: 100,
    innerHeight: 50,
    location: { href: "https://beta.geo-fs.com/geofs.php?v=4" },
    flightAssistant: { version: "1.2.3" },
    geofs: {
      version: 4,
      api: { viewer: { canvas: fakeCanvas, render: () => undefined } },
      aircraft: { instance: { aircraftRecord: { name: "Test Aircraft" } } },
    },
  };
}

describe("FrameCapture (game + extension test frame)", () => {
  it("builds a metadata banner naming the extension and simulator", () => {
    const banner = buildBanner({
      capturedAt: "2026-12-12T00:00:00.000Z",
      geofsVersion: 4,
      efiVersion: "1.2.3",
      aircraft: "Test Aircraft",
      url: "https://beta.geo-fs.com/geofs.php?v=4",
      mode: "dom",
    });
    expect(banner).toHaveLength(2);
    expect(banner[0]).toContain("GeoFS-EFI test frame");
    expect(banner[0]).toContain("geofs 4");
    expect(banner[0]).toContain("EFI 1.2.3");
    expect(banner[1]).toContain("Test Aircraft");
    expect(banner[1]).toContain("geofs.php?v=4");
  });

  it("describes EFI and GeoFS UI regions from the live DOM", () => {
    const left = document.createElement("div");
    left.className = "geofs-ui-left";
    const button = document.createElement("button");
    button.id = "geofs-efi-button";
    document.body.append(left, button);

    const regions = describeRegions(document);
    expect(regions).toHaveLength(4);
    const buttonRegion = regions.find((r) => r.selector === "#geofs-efi-button")!;
    expect(buttonRegion.found).toBe(true);
    const missing = regions.find((r) => r.selector === ".geofs-efi-list")!;
    expect(missing.found).toBe(false);
    left.remove();
    button.remove();
  });

  it("captures the game frame when no 2D composite canvas exists (game-only fallback)", async () => {
    const result = await capture({ win: makeFakeWin(), doc: document, includeDomOverlay: false });
    expect(result.ok).toBe(true);
    expect(result.mode).toBe("game-only");
    expect(result.dataUrl).toBe("data:image/png;base64,AAAA");
    expect(result.source).toBe("geofs-efi");
    expect(result.banner[0]).toContain("EFI 1.2.3");
    expect(result.regions).toHaveLength(4);
    expect(result.warnings.join(" ")).toContain("composite canvas unavailable");
  });

  it("reports an unavailable result instead of throwing without a game canvas", async () => {
    const result = await capture({ win: { location: { href: "" } }, doc: document });
    expect(result.ok).toBe(false);
    expect(result.mode).toBe("unavailable");
    expect(result.dataUrl).toBeNull();
    expect(result.warnings.join(" ")).toContain("no game canvas");
  });

  it("exposes the module API used by geofs-efi and the live harness", () => {
    expect(typeof FrameCapture.capture).toBe("function");
    expect(typeof FrameCapture.download).toBe("function");
    expect(FrameCapture.BANNER_HEIGHT).toBeGreaterThan(0);
    expect(FrameCapture.buildBanner).toBe(buildBanner);
  });
});
