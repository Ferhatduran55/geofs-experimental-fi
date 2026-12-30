// @vitest-environment jsdom
import { describe, it, expect, beforeEach, afterEach, vi } from "vitest";
import { AD_BLOCK, AD_BLOCK_URLS } from "../../scripts/geofs-live-dummy.mjs";

describe("GeoFS live dummy client — test-environment ad blocking", () => {
  let fetchMock: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    // jsdom has no fetch/Response — provide minimal stubs so the blocker's
    // network short-circuit layer can run.
    fetchMock = vi.fn().mockResolvedValue({ ok: true });
    (globalThis as any).fetch = fetchMock;
    (globalThis as any).Response = class Response {
      status: number;
      statusText: string;
      constructor(_body: string, init?: { status?: number; statusText?: string }) {
        this.status = init?.status ?? 200;
        this.statusText = init?.statusText ?? "OK";
      }
    };
  });

  afterEach(() => {
    // Disconnect the blocker's MutationObserver before clearing the DOM so
    // observers from earlier tests cannot purge nodes for this test's blocker.
    (window as any).__efiAdBlock?.disconnect?.();
    vi.restoreAllMocks();
    delete (window as any).__efiAdBlock;
    document.body.innerHTML = "";
  });

  function installBlocker() {
    // The blocker is an IIFE string meant for Runtime.evaluate in the page;
    // evaluate it in the jsdom global scope.
    // eslint-disable-next-line no-eval
    (0, eval)(AD_BLOCK);
  }

  it("exposes network-level glob patterns for every known ad domain", () => {
    expect(AD_BLOCK_URLS.length).toBeGreaterThan(5);
    for (const pattern of AD_BLOCK_URLS) {
      expect(pattern).toMatch(/^\*.+\*$/);
    }
    // The most common ad networks must be covered.
    expect(AD_BLOCK_URLS.join(",")).toContain("googlesyndication");
    expect(AD_BLOCK_URLS.join(",")).toContain("doubleclick");
  });

  it("purges existing ad DOM while keeping non-ad content", () => {
    // Ad elements that may have loaded before the blocker attaches.
    const adIframe = document.createElement("iframe");
    adIframe.setAttribute("src", "https://pagead2.googlesyndication.com/pagead/ads");
    const adBanner = document.createElement("div");
    adBanner.className = "ad-banner";
    adBanner.textContent = "Buy now!";
    const adScript = document.createElement("script");
    adScript.setAttribute("src", "https://doubleclick.net/ad.js");
    // Non-ad content that must survive.
    const header = document.createElement("header");
    header.className = "site-header";
    const address = document.createElement("div");
    address.className = "address-bar";
    const efiPanel = document.createElement("div");
    efiPanel.className = "geofs-efi-list";

    document.body.append(adIframe, adBanner, adScript, header, address, efiPanel);

    installBlocker();

    expect(document.querySelector("iframe")).toBeNull();
    expect(document.querySelector(".ad-banner")).toBeNull();
    expect(document.querySelector("script[src*='doubleclick']")).toBeNull();
    expect(header.isConnected).toBe(true);
    expect(address.isConnected).toBe(true);
    expect(efiPanel.isConnected).toBe(true);

    const status = (window as any).__efiAdBlock.status();
    expect(status.purged).toBeGreaterThanOrEqual(3);
  });

  it("removes ads injected after the blocker is installed", async () => {
    installBlocker();

    const lateAd = document.createElement("iframe");
    lateAd.setAttribute("src", "https://googlesyndication.com/late-ad");
    document.body.append(lateAd);

    // The MutationObserver purges asynchronously.
    await new Promise((r) => setTimeout(r, 0));

    expect(lateAd.isConnected).toBe(false);
    expect((window as any).__efiAdBlock.status().purged).toBeGreaterThanOrEqual(1);
  });

  it("blocks fetch/XHR requests to ad domains but passes normal requests", async () => {
    installBlocker();

    const adResp = await (window as any).fetch("https://googlesyndication.com/ads");
    expect(adResp.status).toBe(403);
    expect(fetchMock).not.toHaveBeenCalledWith(
      "https://googlesyndication.com/ads",
      undefined
    );

    const okResp = await (window as any).fetch("https://www.geo-fs.com/geofs.php");
    expect(okResp.ok).toBe(true);
    expect(fetchMock).toHaveBeenCalled();

    // XHR: an ad URL is aborted (readyState stays UNSENT), a normal URL opens.
    const adXhr = new XMLHttpRequest();
    adXhr.open("GET", "https://doubleclick.net/xhr-ad");
    expect(adXhr.readyState).toBe(0);
    const okXhr = new XMLHttpRequest();
    okXhr.open("GET", "https://www.geo-fs.com/data.json");
    expect(okXhr.readyState).toBe(1);
  });
});
