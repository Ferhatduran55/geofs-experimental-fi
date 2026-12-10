import { afterEach, describe, expect, it } from "vitest";
import getAssistantMountPoints from "../assets/json/UserInterface";

describe("GeoFS Assistant mount point discovery", () => {
  afterEach(() => {
    document.querySelector(".geofs-ui-left")?.remove();
    document.querySelector(".geofs-ui-bottom")?.remove();
  });

  it("resolves mounts lazily after the game UI is inserted", () => {
    expect(getAssistantMountPoints()).toEqual({ left: null, bottom: null });

    const left = document.createElement("div");
    left.className = "geofs-ui-left";
    const bottom = document.createElement("div");
    bottom.className = "geofs-ui-bottom";
    document.body.append(left, bottom);

    expect(getAssistantMountPoints()).toEqual({ left, bottom });
  });
});
