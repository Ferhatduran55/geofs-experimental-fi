import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import Storage from "../shared/Storage";

describe("Storage read/write persistence semantics", () => {
  let values: Map<string, unknown>;
  let previousOptions: { prefix: string };

  beforeEach(() => {
    values = new Map();
    previousOptions = Storage.options;
    Storage.options = { prefix: "" };
    Storage.clearCache();
    vi.stubGlobal("GM", {
      getValue: vi.fn(async (key: string, defaultValue?: unknown) =>
        values.has(key) ? values.get(key) : defaultValue
      ),
      setValue: vi.fn(async (key: string, value: unknown) => {
        values.set(key, value);
      }),
      deleteValue: vi.fn(async (key: string) => {
        values.delete(key);
      }),
    });
  });

  afterEach(() => {
    Storage.clearCache();
    Storage.options = previousOptions;
    vi.unstubAllGlobals();
    vi.restoreAllMocks();
  });

  it("distinguishes a missing key from an explicitly stored null", async () => {
    expect(await Storage.read("missing-key")).toBeUndefined();

    values.set("cleared-key", "null");
    expect(await Storage.read("cleared-key")).toBeNull();
  });

  it("awaits userscript storage writes and reports rejected writes", async () => {
    expect(await Storage.writeAsync("saved-key", { ready: true })).toBe(true);
    expect(values.get("saved-key")).toBe('{"ready":true}');

    vi.mocked((globalThis as any).GM.setValue).mockRejectedValueOnce(new Error("storage unavailable"));
    expect(await Storage.writeAsync("failed-key", { ready: false })).toBe(false);
  });
});
