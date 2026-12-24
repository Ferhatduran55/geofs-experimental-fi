/**
 * GeoFS-EFI Module Tests — dynamic test kit for the geofs-efi extension's own
 * modules and improvements, executed against a REAL connected GeoFS session
 * (via the live dummy client, the Test Pilot, or the browser console).
 *
 * Unlike offline unit tests, these run inside the live simulator with the real
 * extension modules: it verifies the injected namespace, the core engine and
 * event bus, every registered module (enable/disable/restore round-trips), the
 * UI registry, live telemetry flowing from GeoFS into the extension, storage
 * round-trips, and the test-frame capture improvement.
 *
 * Usage (browser console on geo-fs.com with dist/index.user.js installed):
 *        GeoFSModuleTests.run()          // run all module tests (auto-runs on load)
 *        GeoFSModuleTests.run({ only: ["live-telemetry"] })
 *        window.__GEOFS_MODULE_TEST_REPORT__   // machine-readable report
 *
 * The registry and executor core are pure and unit-tested in Node
 * (see src/test/ModuleTests.test.ts).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.GeoFSModuleTests = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var VERSION = "0.1.0";

  function SkipError(reason) {
    this.name = "SkipError";
    this.message = String(reason || "skipped");
    this.isSkip = true;
  }
  SkipError.prototype = Object.create(Error.prototype);

  var EXPECTED_MODULE_IDS = [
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

  function createModuleReport(meta) {
    return {
      version: VERSION,
      startedAt: new Date().toISOString(),
      finishedAt: null,
      meta: meta || {},
      results: [],
      summary: { pass: 0, warn: 0, fail: 0, skip: 0, total: 0 },
    };
  }

  function summarizeModuleReport(report) {
    var summary = { pass: 0, warn: 0, fail: 0, skip: 0, total: 0 };
    for (var i = 0; i < report.results.length; i++) {
      var r = report.results[i];
      if (summary[r.status] !== undefined) summary[r.status]++;
      summary.total++;
    }
    report.summary = summary;
    return summary;
  }

  function createTestContext(deps, result) {
    var ctx = {
      deps: deps,
      result: result,
      notes: [],
      warned: false,
      assert: function (cond, msg) {
        if (!cond) throw new Error("assertion failed: " + (msg || "condition"));
      },
      skip: function (reason) {
        throw new SkipError(reason);
      },
      warn: function (msg) {
        ctx.warned = true;
        ctx.notes.push("warn: " + String(msg));
      },
      note: function (msg) {
        ctx.notes.push(String(msg));
      },
      until: async function (pred, timeoutMs, everyMs) {
        var deadline = (deps.now ? deps.now() : Date.now()) + (timeoutMs || 5000);
        for (;;) {
          if (pred()) return true;
          if ((deps.now ? deps.now() : Date.now()) > deadline) {
            throw new Error("condition not met within " + (timeoutMs || 5000) + "ms");
          }
          await (deps.wait || function (ms) {
            return new Promise(function (res) {
              setTimeout(res, ms);
            });
          })(everyMs || 100);
        }
      },
    };
    return ctx;
  }

  // ---------------------------------------------------------------------
  // The dynamic module test registry
  // ---------------------------------------------------------------------

  var MODULE_TESTS = [
    {
      id: "namespace-shape",
      module: "core",
      title: "flightAssistant namespace exposes core modules and improvements",
      timeoutMs: 5000,
      run: function (ctx) {
        var fa = ctx.deps.flightAssistant;
        ctx.assert(fa, "flightAssistant namespace missing (userscript not injected?)");
        var missing = [];
        if (!(typeof fa.version === "string" && fa.version.length > 0)) missing.push("version");
        if (!(fa.core && fa.core.modules && fa.core.eventBus)) missing.push("core engine");
        if (!(fa.Storage && typeof fa.Storage.set === "function")) missing.push("Storage");
        if (typeof fa.captureTestFrame !== "function") {
          missing.push("captureTestFrame (improvement)");
          ctx.note("this build is missing captureTestFrame — the installed userscript may be outdated; reinstall dist/index.user.js");
        }
        ctx.assert(missing.length === 0, "missing from namespace: " + missing.join(", "));
        ctx.note("version " + fa.version);
      },
    },
    {
      id: "core-lifecycle",
      module: "core",
      title: "Core engine booted and event bus delivers events",
      timeoutMs: 5000,
      run: function (ctx) {
        var fa = ctx.deps.flightAssistant;
        var core = fa && fa.core;
        ctx.assert(core, "core missing");
        ctx.assert(typeof core.version === "string" && core.version.length > 0, "core.version");
        if (ctx.deps.efiCore) {
          ctx.assert(ctx.deps.efiCore === core, "__efiCore does not match flightAssistant.core");
        }
        var key = "moduleTests:probe";
        var got = null;
        var off = core.eventBus.on(key, function (payload) {
          got = payload;
        });
        core.eventBus.emit(key, { ok: 1 });
        try {
          if (typeof off === "function") off();
          else if (typeof core.eventBus.off === "function") core.eventBus.off(key, undefined);
        } catch (e) {
          /* disposer optional */
        }
        ctx.assert(got && got.ok === 1, "event bus did not deliver the probe event");
      },
    },
    {
      id: "module-registry",
      module: "modules",
      title: "All built-in modules are registered with valid descriptors",
      timeoutMs: 5000,
      run: function (ctx) {
        var runner = ctx.deps.flightAssistant.core.modules;
        var mods = runner.getAll();
        ctx.assert(Array.isArray(mods) && mods.length >= 11, "expected >= 11 modules, got " + (mods && mods.length));
        var ids = mods.map(function (m) {
          return m.id;
        });
        for (var i = 0; i < EXPECTED_MODULE_IDS.length; i++) {
          var want = EXPECTED_MODULE_IDS[i];
          if (ids.indexOf(want) === -1) ctx.warn("expected module missing: " + want);
        }
        for (var j = 0; j < mods.length; j++) {
          var m = mods[j];
          ctx.assert(m.id && m.name && m.version, "module descriptor incomplete: " + (m && m.id));
          ctx.assert(
            typeof m.init === "function" && typeof m.enable === "function" && typeof m.disable === "function",
            "module lifecycle methods missing: " + m.id
          );
        }
        ctx.note(ids.length + " modules: " + ids.join(", "));
      },
    },
    {
      id: "module-lifecycle-all",
      module: "modules",
      title: "Every module toggles off/on and restores its state",
      timeoutMs: 20000,
      run: async function (ctx) {
        var runner = ctx.deps.flightAssistant.core.modules;
        var mods = runner.getAll();
        ctx.assert(mods.length > 0, "no modules to toggle");
        var restored = 0;
        for (var i = 0; i < mods.length; i++) {
          var id = mods[i].id;
          var before = runner.isEnabled(id);
          await runner.toggle(id);
          var flipped = runner.isEnabled(id);
          if (flipped === before) ctx.warn("toggle did not flip state for " + id);
          await runner.toggle(id);
          if (runner.isEnabled(id) === before) restored++;
          else ctx.warn("state not restored for " + id);
        }
        ctx.assert(restored === mods.length, "restored " + restored + "/" + mods.length);
        ctx.note("toggled and restored " + restored + " modules");
      },
    },
    {
      id: "ui-registry",
      module: "ui",
      title: "UI registry lists module tabs",
      timeoutMs: 5000,
      run: function (ctx) {
        var ui = ctx.deps.flightAssistant.core.ui;
        ctx.assert(ui && typeof ui.getTabs === "function", "UI registry missing");
        var tabs = ui.getTabs();
        ctx.assert(Array.isArray(tabs), "getTabs() did not return an array");
        for (var i = 0; i < tabs.length; i++) {
          ctx.assert(tabs[i] && tabs[i].id, "tab without id at index " + i);
        }
        ctx.note(tabs.length + " UI tabs");
      },
    },
    {
      id: "live-telemetry",
      module: "GeoFSAdapter",
      title: "Live GeoFS flight ticks flow into the extension",
      timeoutMs: 15000,
      run: async function (ctx) {
        var geofs = ctx.deps.geofs;
        var refroze = false;
        if (typeof globalThis !== "undefined" && globalThis.__efiNoRender) {
          // Frozen test runs pause the sim on purpose. Open a short live
          // window to prove the real telemetry pipeline, then refreeze. This
          // is safe at the boot location (its terrain is already loaded —
          // teleports to new regions are what block the page).
          try {
            if (geofs) {
              if (typeof geofs.pause === "function") geofs.pause(false);
              else if (typeof geofs.pause === "boolean") geofs.pause = false;
              if ("userPause" in geofs) geofs.userPause = false;
              if ("absolutePause" in geofs) geofs.absolutePause = false;
            }
            refroze = true;
          } catch (e) {}
        } else if (geofs && (geofs.userPause || geofs.absolutePause)) {
          ctx.skip("simulator is paused");
        }
        var bus = ctx.deps.flightAssistant.core.eventBus;
        var ticks = [];
        var off = bus.on("flight:tick", function (t) {
          ticks.push(t);
        });
        try {
          await ctx.until(function () {
            return ticks.length >= 2;
          }, 8000);
        } finally {
          if (typeof off === "function") off();
          if (refroze) {
            try {
              if (typeof geofs.pause === "function") geofs.pause(true);
              else if (typeof geofs.pause === "boolean") geofs.pause = true;
              if ("userPause" in geofs) geofs.userPause = true;
              if ("absolutePause" in geofs) geofs.absolutePause = true;
            } catch (e) {}
          }
        }
        var t = ticks[0];
        ctx.assert(Number.isFinite(t.deltaTime) && t.deltaTime > 0, "deltaTime not positive");
        ctx.assert(Array.isArray(t.lla) && t.lla.length === 3, "lla missing");
        ctx.assert(Number.isFinite(t.altitudeFt), "altitudeFt not finite");
        ctx.note(
          ticks.length + " ticks, alt " + Math.round(t.altitudeFt) + " ft, kias " + Math.round(t.kias || 0)
        );
      },
    },
    {
      id: "aircraft-binding",
      module: "GeoFSAdapter",
      title: "A live aircraft instance is bound with real telemetry fields",
      timeoutMs: 5000,
      run: function (ctx) {
        var inst = ctx.deps.geofs && ctx.deps.geofs.aircraft && ctx.deps.geofs.aircraft.instance;
        ctx.assert(inst, "no live aircraft instance");
        ctx.assert(Array.isArray(inst.llaLocation) && inst.llaLocation.length === 3, "llaLocation missing");
        ctx.assert(Number.isFinite(Number(inst.llaLocation[0])), "latitude not finite");
        var name = (inst.aircraftRecord && inst.aircraftRecord.name) || inst.name || "unknown";
        ctx.note("aircraft #" + (inst.id !== undefined ? inst.id : "?") + " " + name);
      },
    },
    {
      id: "storage-roundtrip",
      module: "Storage",
      title: "Extension storage writes and reads back state",
      timeoutMs: 8000,
      run: async function (ctx) {
        var S = ctx.deps.flightAssistant.Storage;
        var key = "module_test_probe";
        var value = { ts: ctx.deps.now ? ctx.deps.now() : Date.now(), n: 42 };
        var ok = await S.set(key, value);
        ctx.assert(ok !== false, "Storage.set returned false");
        var back = await S.get(key);
        ctx.assert(back && back.n === 42, "read-back mismatch: " + JSON.stringify(back));
        if (typeof S.remove === "function") await S.remove(key);
        else if (typeof S.delete === "function") S.delete(key);
        ctx.note("set/get/remove round-trip ok");
      },
    },
    {
      id: "frame-capture",
      module: "improvements",
      title: "Test-frame capture improvement produces a structured frame",
      timeoutMs: 15000,
      run: async function (ctx) {
        var fa = ctx.deps.flightAssistant;
        if (typeof fa.captureTestFrame !== "function") {
          ctx.skip("captureTestFrame not present in this build (outdated userscript?) — see namespace-shape");
        }
        var r = await fa.captureTestFrame({ includeDomOverlay: true });
        ctx.assert(r && typeof r === "object", "capture returned no result object");
        ctx.assert(typeof r.ok === "boolean", "result.ok missing");
        ctx.assert(r.source === "geofs-efi", "unexpected source " + r.source);
        ctx.assert(
          Array.isArray(r.banner) && String(r.banner[0]).indexOf("GeoFS-EFI test frame") !== -1,
          "metadata banner missing"
        );
        ctx.assert(Array.isArray(r.regions) && r.regions.length >= 4, "UI regions missing");
        if (!r.dataUrl) {
          ctx.warn("no image produced: " + (r.warnings || []).join("; "));
        } else {
          ctx.assert(String(r.dataUrl).indexOf("data:image/") === 0, "dataUrl is not an image");
        }
        ctx.note("mode " + r.mode + (r.dataUrl ? ", " + String(r.dataUrl).length + " bytes of data URL" : ""));
      },
    },
  ];

  // ---------------------------------------------------------------------
  // Executor (deps-injected; pure enough for unit tests)
  // ---------------------------------------------------------------------

  function createModuleExecutor(deps) {
    async function runOne(test, report) {
      var started = Date.now();
      var result = {
        id: test.id,
        module: test.module,
        title: test.title,
        status: "pass",
        notes: [],
        durationMs: 0,
      };
      var ctx = createTestContext(deps, result);
      var timeoutMs = test.timeoutMs || 10000;
      var timeoutBase =
        deps.timeout ||
        deps.wait ||
        function (ms) {
          return new Promise(function (resolve) {
            setTimeout(resolve, ms);
          });
        };
      try {
        await Promise.race([
          Promise.resolve().then(function () {
            return test.run(ctx);
          }),
          timeoutBase(timeoutMs).then(function () {
            throw new Error("test timeout after " + timeoutMs + "ms");
          }),
        ]);
      } catch (e) {
        if (e && e.isSkip) {
          result.status = "skip";
          result.notes.push(String(e.message));
        } else {
          result.status = "fail";
          result.notes.push(String((e && e.message) || e));
        }
      }
      if (result.status === "pass" && ctx.warned) result.status = "warn";
      result.notes = result.notes.concat(ctx.notes);
      result.durationMs = Date.now() - started;
      return result;
    }

    async function runModuleTests(options) {
      options = options || {};
      var report = createModuleReport(deps.meta);
      if (!deps.flightAssistant) {
        report.results.push({
          id: "extension-present",
          module: "core",
          title: "geofs-efi userscript injected",
          status: "skip",
          notes: ["flightAssistant namespace not found — inject dist/index.user.js first"],
          durationMs: 0,
        });
        report.finishedAt = new Date().toISOString();
        summarizeModuleReport(report);
        return report;
      }
      var list = options.only
        ? MODULE_TESTS.filter(function (t) {
            return options.only.indexOf(t.id) !== -1;
          })
        : MODULE_TESTS;
      for (var i = 0; i < list.length; i++) {
        var result = await runOne(list[i], report);
        report.results.push(result);
        if (options.onTest) options.onTest(result, report);
      }
      report.finishedAt = new Date().toISOString();
      summarizeModuleReport(report);
      return report;
    }

    return { runModuleTests: runModuleTests, runOne: runOne };
  }

  // ---------------------------------------------------------------------
  // Browser runtime — panel, report wiring, autorun
  // ---------------------------------------------------------------------

  var IS_BROWSER = typeof window !== "undefined" && typeof document !== "undefined";

  function makeBrowserDeps() {
    var g = window;
    var uw = g.unsafeWindow || g;
    return {
      meta: {
        url: g.location && g.location.href,
        geofsVersion: uw.geofs && uw.geofs.version,
        efiVersion: (g.flightAssistant && g.flightAssistant.version) || null,
      },
      flightAssistant: g.flightAssistant || uw.flightAssistant,
      geofs: uw.geofs,
      efiCore: uw.__efiCore,
      now: function () {
        return Date.now();
      },
      wait: function (ms) {
        return new Promise(function (resolve) {
          setTimeout(resolve, ms);
        });
      },
    };
  }

  function renderPanel(report) {
    if (!IS_BROWSER) return;
    var el = document.getElementById("geofs-module-tests");
    if (!el) {
      el = document.createElement("div");
      el.id = "geofs-module-tests";
      el.style.cssText =
        "position:fixed;left:12px;bottom:12px;z-index:100000;max-width:340px;" +
        "background:rgba(12,28,20,0.92);color:#dce6f0;font:12px/1.5 monospace;" +
        "padding:10px 12px;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,0.45);";
      document.body.appendChild(el);
    }
    var rows = report.results.map(function (r) {
      var icon = r.status === "pass" ? "✅" : r.status === "warn" ? "⚠️" : r.status === "skip" ? "⏭️" : "❌";
      return "<div>" + icon + " " + r.title + "</div>";
    });
    el.innerHTML =
      "<div style='font-weight:bold;margin-bottom:6px'>🧩 EFI Module Tests " +
      (report.finishedAt ? "— " + report.summary.pass + "/" + report.summary.total + " pass" : "— running…") +
      "</div>" + rows.join("");
  }

  async function run(options) {
    if (!IS_BROWSER) throw new Error("GeoFSModuleTests.run() requires a browser");
    options = options || {};
    var deps = makeBrowserDeps();
    var executor = createModuleExecutor(deps);
    renderPanel({ results: [], summary: { pass: 0, total: 0 }, finishedAt: null });
    var report = await executor.runModuleTests(
      Object.assign({}, options, {
        onTest: function (result, rep) {
          renderPanel(rep);
          if (typeof options.onTest === "function") options.onTest(result, rep);
        },
      })
    );
    window.__GEOFS_MODULE_TEST_REPORT__ = report;
    if (window.__GEOFS_TEST_PILOT_REPORT__) window.__GEOFS_TEST_PILOT_REPORT__.moduleTests = report;
    renderPanel(report);
    return report;
  }

  if (IS_BROWSER && !window.__GEOFS_MODULE_TESTS_NO_AUTORUN__) {
    var host = window.location && window.location.hostname;
    if (host && /geo-fs\.com$/.test(host)) {
      var waited = 0;
      var poll = function () {
        if (window.flightAssistant) {
          setTimeout(function () {
            run({ frames: false });
          }, 2000);
        } else if (waited < 90000) {
          waited += 500;
          setTimeout(poll, 500);
        }
      };
      poll();
    }
  }

  var api = {
    VERSION: VERSION,
    EXPECTED_MODULE_IDS: EXPECTED_MODULE_IDS,
    MODULE_TESTS: MODULE_TESTS,
    SkipError: SkipError,
    createModuleReport: createModuleReport,
    summarizeModuleReport: summarizeModuleReport,
    createTestContext: createTestContext,
    createModuleExecutor: createModuleExecutor,
    run: run,
    downloadReport: function () {
      if (!IS_BROWSER) return;
      var report = window.__GEOFS_MODULE_TEST_REPORT__;
      if (!report) return;
      var a = document.createElement("a");
      a.href = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(report, null, 2));
      a.download = "geofs-module-tests-" + Date.now() + ".json";
      a.click();
    },
  };
  if (IS_BROWSER) window.GeoFSModuleTests = api;
  return api;
});
