// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { AD_HIDE } from "../../scripts/geofs-live-dummy.mjs";

describe("GeoFS live dummy client — test-environment ad hiding", () => {
  beforeEach(() => {
    document.body.innerHTML = "";
  });

  afterEach(() => {
    // Disconnect the hider's MutationObserver before clearing the DOM so
    // observers from earlier tests cannot hide nodes for this test's hider.
    (window as any).__efiAdHide?.disconnect?.();
    vi.restoreAllMocks();
    delete (window as any).__efiAdHide;
    document.body.innerHTML = "";
  });

  // The hider is an IIFE string meant for Runtime.evaluate in the page;
  // evaluate it in the jsdom global scope.
  function installHider() {
    // eslint-disable-next-line no-eval
    (0, eval)(AD_HIDE);
  }

  it("turns off existing ad DOM while keeping non-ad content", () => {
    // Ad elements that may have loaded before the hider attaches.
    const adIframe = document.createElement("iframe");
    adIframe.setAttribute("src", "https://pagead2.googlesyndication.com/pagead/ads");
    const adBanner = document.createElement("div");
    adBanner.className = "ad-banner";
    adBanner.textContent = "Buy now!";
    // Non-ad content that must stay visible.
    const header = document.createElement("header");
    header.className = "site-header";
    const address = document.createElement("div");
    address.className = "address-bar";
    const efiPanel = document.createElement("div");
    efiPanel.className = "geofs-efi-list";

    document.body.append(adIframe, adBanner, header, address, efiPanel);

    installHider();

    // Ads are turned off (hidden), not removed from the DOM.
    expect(adIframe.isConnected).toBe(true);
    expect(adIframe.style.display).toBe("none");
    expect(adBanner.isConnected).toBe(true);
    expect(adBanner.style.display).toBe("none");

    // Non-ad content is untouched.
    expect(header.style.display).toBe("");
    expect(address.style.display).toBe("");
    expect(efiPanel.style.display).toBe("");

    expect((window as any).__efiAdHide.status().hidden).toBeGreaterThanOrEqual(2);
  });

  it("turns off ads injected after the hider is installed", async () => {
    installHider();

    const lateAd = document.createElement("iframe");
    lateAd.setAttribute("src", "https://googlesyndication.com/late-ad");
    document.body.append(lateAd);

    // The MutationObserver hides asynchronously.
    await new Promise((r) => setTimeout(r, 0));

    expect(lateAd.isConnected).toBe(true);
    expect(lateAd.style.display).toBe("none");
    expect((window as any).__efiAdHide.status().hidden).toBeGreaterThanOrEqual(1);
  });

  it("exposes hider status and a disconnect handle for diagnostics", () => {
    installHider();

    const api = (window as any).__efiAdHide;
    expect(api.active).toBe(true);
    expect(api.status().hidden).toBe(0);
    expect(typeof api.disconnect).toBe("function");
  });
});
