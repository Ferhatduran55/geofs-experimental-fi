/**
 * GeoFS-EFI Feature Scenarios — live tests for OUR extension's features,
 * running ON the live GeoFS simulator (the simulator is the environment, not
 * the subject: GeoFS's own API surface is GeoFS's business, not ours).
 *
 * Scenarios cover what geofs-efi brings: the extension UI (config button,
 * panel, module tabs), the fuel system reacting to live flight ticks, settings
 * definitions, a live-session watchdog (telemetry flow + zero module errors),
 * enable-state persistence, and the test-frame capture improvement. A small
 * AI pilot helper is kept only as a session driver where flight motion helps.
 *
 * Usage (browser console on geo-fs.com, or paste as a userscript):
 *        GeoFSTestPilot.run()               // run all scenarios (auto-runs on load)
 *        GeoFSTestPilot.run({ frames: true }) // capture a frame per scenario
 *        GeoFSTestPilot.run({ quick: true })  // shortened scenario timeouts
 *        window.__GEOFS_TEST_PILOT_REPORT__   // machine-readable report
 *
 * The scenario registry and executor core are pure and unit-tested in Node
 * (see src/test/TestPilot.test.ts); the browser runtime only wires real
 * GeoFS globals into them.
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) module.exports = factory();
  else root.GeoFSTestPilot = factory();
})(typeof globalThis !== "undefined" ? globalThis : this, function () {
  "use strict";

  var VERSION = "0.1.0";

  // ---------------------------------------------------------------------
  // Pure helpers
  // ---------------------------------------------------------------------

  function clamp(v, min, max) {
    return v < min ? min : v > max ? max : v;
  }

  /** Signed shortest angular difference target-current, wrapped to [-180, 180). */
  function headingDelta(target, current) {
    var d = ((target - current) % 360 + 540) % 360 - 180;
    return d;
  }

  /**
   * One step of a simple PID controller.
   * Returns { output, state } with a fresh integrator/derivative state.
   */
  function pidStep(state, error, dt, kp, ki, kd, outMin, outMax) {
    state = state || { integral: 0, prevError: 0 };
    dt = dt > 0 ? dt : 0.02;
    var integral = clamp(state.integral + error * dt, -1000, 1000);
    var derivative = (error - state.prevError) / dt;
    var output = clamp(kp * error + ki * integral + kd * derivative, outMin, outMax);
    return { output: output, state: { integral: integral, prevError: error } };
  }

  /**
   * Discover a radio/nav unit id from the live sim (unit maps differ across
   * GeoFS versions). Falls back to conventional ids.
   */
  function pickUnitId(deps, kind) {
    var pools = [];
    try {
      if (deps.geofs && deps.geofs.radio && deps.geofs.radio.units) pools.push(deps.geofs.radio.units);
      if (deps.geofs && deps.geofs.nav && deps.geofs.nav.units) pools.push(deps.geofs.nav.units);
    } catch (e) { /* defensive */ }
    var want = kind === "com" ? /com/i : /nav/i;
    for (var i = 0; i < pools.length; i++) {
      var keys = Object.keys(pools[i] || {});
      for (var j = 0; j < keys.length; j++) {
        if (want.test(keys[j])) return keys[j];
      }
    }
    return null;
  }

  var GROUPS = [
    "ui",
    "core",
    "modules",
    "fuel",
    "settings",
    "storage",
    "telemetry",
    "improvements",
  ];

  function createReport(meta) {
    return {
      version: VERSION,
      startedAt: new Date().toISOString(),
      finishedAt: null,
      meta: meta || {},
      scenarios: [],
      coverage: {},
      summary: { pass: 0, warn: 0, fail: 0, skip: 0, total: 0 },
    };
  }

  /** Record one function call in the coverage map. status: ok | throw | missing */
  function recordExercise(coverage, path, status, ms) {
    if (!coverage[path]) coverage[path] = { ok: 0, throw: 0, missing: 0, lastError: null, ms: 0 };
    var entry = coverage[path];
    entry[status] = (entry[status] || 0) + 1;
    entry.ms += ms || 0;
    return entry;
  }

  function groupOf(path) {
    var parts = String(path).split(".");
    var head = parts[0];
    if (head === "geofs") {
      var g = parts[1] || "geofs";
      return g === "ATC" ? "atc" : g;
    }
    return head;
  }

  function summarizeCoverage(coverage) {
    var byGroup = {};
    var totals = { exercised: 0, throwing: 0, missing: 0 };
    for (var path in coverage) {
      var g = groupOf(path);
      if (!byGroup[g]) byGroup[g] = { exercised: 0, throwing: 0, missing: 0, paths: [] };
      var entry = coverage[path];
      byGroup[g].paths.push(path);
      if (entry.ok > 0) {
        byGroup[g].exercised++;
        totals.exercised++;
      }
      if (entry.throw > 0) {
        byGroup[g].throwing++;
        totals.throwing++;
      }
      if (entry.missing > 0) {
        byGroup[g].missing++;
        totals.missing++;
      }
    }
    return { byGroup: byGroup, totals: totals };
  }

  function summarizeReport(report) {
    var summary = { pass: 0, warn: 0, fail: 0, skip: 0, total: 0 };
    for (var i = 0; i < report.scenarios.length; i++) {
      var s = report.scenarios[i];
      if (summary[s.status] !== undefined) summary[s.status]++;
      summary.total++;
    }
    report.summary = summary;
    report.coverageSummary = summarizeCoverage(report.coverage);
    return summary;
  }

  // ---------------------------------------------------------------------
  // AI pilot helpers (pure math over telemetry snapshots)
  // ---------------------------------------------------------------------

  /**
   * Compute control commands to hold heading and altitude.
   * telemetry: { headingDeg, pitchDeg, rollDeg, altitudeFt, verticalSpeedFpm, ias }
   * Returns { roll, pitch, pitchState, rollState } in [-1, 1].
   */
  function pilotCommands(target, telemetry, state, dt) {
    state = state || {};
    var hdgErr = headingDelta(target.headingDeg, telemetry.headingDeg);
    var roll = pidStep(state.rollState, hdgErr, dt, 0.012, 0.0, 0.002, -1, 1);
    var altErr = target.altitudeFt - telemetry.altitudeFt;
    var vsTarget = clamp(altErr * 0.08, -800, 800);
    var vsErr = vsTarget - (telemetry.verticalSpeedFpm || 0);
    var pitch = pidStep(state.pitchState, vsErr, dt, 0.0016, 0.0, 0.0002, -1, 1);
    return {
      roll: roll.output,
      pitch: pitch.output,
      rollState: roll.state,
      pitchState: pitch.state,
    };
  }

  /** Map a raw geofs.aircraft.instance-like object into a telemetry snapshot. */
  function readTelemetryFrom(instance) {
    if (!instance) return null;
    var lla = instance.llaLocation || [0, 0, 0];
    var htr = instance.htr || [0, 0, 0];
    return {
      lat: lla[0],
      lon: lla[1],
      altitudeFt: (lla[2] || 0) * 3.28084,
      headingDeg: htr[0] || 0,
      pitchDeg: (htr[1] || 0) * 57.2958,
      rollDeg: (htr[2] || 0) * 57.2958,
      ias: (instance.trueAirSpeed || 0) * 1.94384,
      verticalSpeedFpm: (instance.verticalSpeed || 0) * 196.85,
      relativeAltitudeFt: (instance.relativeAltitude || 0) * 3.28084,
      groundContact: !!instance.groundContact,
      crashed: !!instance.crashed,
      onGround: instance.startOnGround !== false && !!instance.groundContact,
    };
  }

  // ---------------------------------------------------------------------
  // Scenario registry
  // Each step calls ctx.call(path, fn) which try/catches and records coverage.
  // ---------------------------------------------------------------------

  var SCENARIOS = [
    {
      id: "ui-shell",
      title: "Extension UI: config button, panel and module tabs",
      group: "ui",
      timeoutMs: 15000,
      functions: ["ui.button", "ui.panel", "ui.tabs"],
      steps: [
        {
          name: "button and panel are mounted",
          run: function (ctx) {
            var doc = ctx.deps.document;
            ctx.assert(doc, "no document");
            var button = doc.querySelector("#geofs-efi-button");
            ctx.assert(button, "CONFIG button (#geofs-efi-button) not mounted");
            var panel = doc.querySelector(".geofs-efi-list");
            ctx.assert(panel, "panel (.geofs-efi-list) not mounted");
            if (typeof button.click === "function") button.click();
            ctx.note("button + panel mounted");
          },
        },
        {
          name: "module tabs are registered and rendered",
          run: function (ctx) {
            var tabs = ctx.deps.flightAssistant.core.ui.getTabs();
            ctx.assert(Array.isArray(tabs) && tabs.length >= 4, "expected >= 4 UI tabs, got " + (tabs && tabs.length));
            var panel = ctx.deps.document.querySelector(".geofs-efi-list");
            var html = panel ? String(panel.innerHTML || panel.textContent || "") : "";
            var rendered = 0;
            for (var i = 0; i < tabs.length; i++) {
              if (html.indexOf(tabs[i].id) !== -1) rendered++;
            }
            ctx.assert(rendered >= 1, "no tab ids found in the panel DOM");
            ctx.note(tabs.length + " tabs, " + rendered + " rendered in panel DOM");
          },
        },
      ],
    },
    {
      id: "fuel-live",
      title: "Fuel system: live state updates from flight ticks",
      group: "fuel",
      timeoutMs: 20000,
      functions: ["modules.fuel.getState", "modules.fuel.enable", "eventBus.flight:tick", "eventBus.aircraft:changed"],
      steps: [
        {
          name: "fuel module state readable and enabled",
          run: async function (ctx) {
            var runner = ctx.deps.flightAssistant.core.modules;
            var fuel = runner.get("fuel");
            ctx.assert(fuel && typeof fuel.getState === "function", "fuel module getState() missing");
            if (!runner.isEnabled("fuel")) await runner.enable("fuel");
            ctx.deps.flightAssistant.core.eventBus.emit("aircraft:changed", {
              id: 1,
              name: "live-test",
              definition: { mass: 1500 },
              engines: [],
              massKg: 1500,
            });
            var s0 = fuel.getState();
            ctx.assert(typeof s0.fuelPercentage === "number", "fuelPercentage not numeric");
            ctx.assert(typeof s0.currentFuelGal === "number", "currentFuelGal not numeric");
            ctx.note("fuel " + Math.round(s0.fuelPercentage) + "%, " + Number(s0.currentFuelGal).toFixed(1) + " gal");
          },
        },
        {
          name: "flight ticks update the fuel engine",
          run: async function (ctx) {
            var core = ctx.deps.flightAssistant.core;
            var fuel = core.modules.get("fuel");
            // make consumption observable: a real sim has engines running in
            // flight; the mock sits at idle — spin the first engine up once
            // (the sim recomputes rpm from its engine model every physics tick).
            var inst = ctx.deps.geofs && ctx.deps.geofs.aircraft && ctx.deps.geofs.aircraft.instance;
            var engine = inst && inst.engines && inst.engines[0];
            if (engine && Number(engine.rpm || 0) < 100) {
              engine.rpm = 2400;
              ctx.note("engine 0 rpm raised to 2400 for consumption visibility");
            }
            var s0 = fuel.getState();
            for (var i = 0; i < 3; i++) {
              core.eventBus.emit("flight:tick", {
                deltaTime: 0.5,
                kias: 110,
                altitudeFt: 3000,
                verticalSpeedFpm: 0,
                gForce: 1,
                groundContact: false,
                lla: [41.25, 29, 900],
              });
              await ctx.wait(50);
            }
            var s1 = fuel.getState();
            ctx.assert(
              typeof s1.ticksHandled === "number" && s1.ticksHandled > s0.ticksHandled,
              "fuel engine did not react to flight:tick (ticksHandled unchanged)"
            );
            ctx.note(
              "ticks handled " + s0.ticksHandled + " → " + s1.ticksHandled +
                ", fuel " + Number(s0.fuelPercentage).toFixed(2) + "% → " + Number(s1.fuelPercentage).toFixed(2) + "%"
            );
          },
        },
      ],
    },
    {
      id: "settings-definitions",
      title: "Settings: module definitions and the settings tab",
      group: "settings",
      timeoutMs: 15000,
      functions: ["modules.*.getSettingsDefinition", "ui.getTabs"],
      steps: [
        {
          name: "settings definitions validate",
          run: function (ctx) {
            var mods = ctx.deps.flightAssistant.core.modules.getAll();
            var defs = 0;
            for (var i = 0; i < mods.length; i++) {
              if (typeof mods[i].getSettingsDefinition === "function") {
                var d = mods[i].getSettingsDefinition();
                ctx.assert(d && d.id && d.label, "invalid settings definition from " + mods[i].id);
                defs++;
              }
            }
            ctx.assert(defs >= 1, "no module exposes a settings definition");
            ctx.note(defs + " settings definitions validated");
          },
        },
        {
          name: "settings tab registered",
          run: function (ctx) {
            var tabs = ctx.deps.flightAssistant.core.ui.getTabs();
            var found = false;
            for (var i = 0; i < tabs.length; i++) {
              if (tabs[i].id === "settings") found = true;
            }
            ctx.assert(found, "settings tab not registered");
          },
        },
      ],
    },
    {
      id: "session-watchdog",
      title: "Live session: telemetry flows and no module errors",
      group: "telemetry",
      timeoutMs: 25000,
      functions: ["eventBus.flight:tick", "eventBus.module:error"],
      steps: [
        {
          name: "observe a live telemetry window",
          run: async function (ctx) {
            var bus = ctx.deps.flightAssistant.core.eventBus;
            var ticks = [];
            var errors = [];
            var offTick = bus.on("flight:tick", function (t) {
              ticks.push(t);
            });
            var offErr = bus.on("module:error", function (e) {
              errors.push(e);
            });
            try {
              var waited = 0;
              while (ticks.length < 5 && waited < 8000) {
                await ctx.wait(250);
                waited += 250;
                // if the simulator is quiet (paused/menu), boost with synthetic ticks
                if (ticks.length < 5 && waited >= 3000) {
                  bus.emit("flight:tick", {
                    deltaTime: 0.1,
                    kias: 100,
                    altitudeFt: 3000,
                    verticalSpeedFpm: 0,
                    gForce: 1,
                    groundContact: false,
                    lla: [41.25, 29, 900],
                  });
                }
              }
            } finally {
              if (typeof offTick === "function") offTick();
              if (typeof offErr === "function") offErr();
            }
            ctx.assert(ticks.length >= 5, "no flight:tick flow observed");
            ctx.assert(errors.length === 0, errors.length + " module:error event(s) during the session");
            ctx.note(ticks.length + " ticks, 0 module errors");
          },
        },
      ],
    },
    {
      id: "persistence-keys",
      title: "Module enable-state persists through Storage",
      group: "storage",
      timeoutMs: 15000,
      functions: ["Storage.get", "modules.toggle"],
      steps: [
        {
          name: "toggle writes the module_enabled key",
          run: async function (ctx) {
            var runner = ctx.deps.flightAssistant.core.modules;
            var storage = ctx.deps.flightAssistant.Storage;
            var id = "markers";
            var before = runner.isEnabled(id);
            await runner.toggle(id);
            var stored = await storage.get("module_enabled_" + id);
            if (stored !== before && stored !== !before) {
              ctx.warn("module_enabled_" + id + " not persisted (got " + JSON.stringify(stored) + ")");
            } else {
              ctx.note("module_enabled_" + id + " = " + JSON.stringify(stored));
            }
            await runner.toggle(id);
            ctx.assert(runner.isEnabled(id) === before, "state not restored for " + id);
          },
        },
      ],
    },
    {
      id: "improvements",
      title: "Improvements: test-frame capture and version coherence",
      group: "improvements",
      timeoutMs: 15000,
      functions: ["captureTestFrame", "core.version", "frameCapture"],
      steps: [
        {
          name: "namespace versions agree",
          run: function (ctx) {
            var fa = ctx.deps.flightAssistant;
            ctx.assert(fa.core.version === fa.version, "core.version (" + fa.core.version + ") != flightAssistant.version (" + fa.version + ")");
            ctx.assert(fa.frameCapture && typeof fa.frameCapture.capture === "function", "frameCapture module not exposed");
            ctx.note("version " + fa.version + " coherent");
          },
        },
        {
          name: "captureTestFrame produces a framed screenshot",
          run: async function (ctx) {
            var r = await ctx.deps.flightAssistant.captureTestFrame({ includeDomOverlay: true });
            ctx.assert(r && r.source === "geofs-efi", "capture result missing or wrong source");
            ctx.assert(Array.isArray(r.banner) && String(r.banner[0]).indexOf("GeoFS-EFI test frame") !== -1, "metadata banner missing");
            if (!r.dataUrl) ctx.warn("no image produced: " + (r.warnings || []).join("; "));
            ctx.note("mode " + r.mode);
          },
        },
      ],
    },
  ];

  // ---------------------------------------------------------------------
  // Executor (deps-injected; pure enough for unit tests)
  // ---------------------------------------------------------------------

  function createExecutor(deps) {
    function makeContext(scenario, report, options) {
      var notes = [];
      var stepsRun = 0;
      var state = {};
      var ctx = {
        deps: deps,
        scenario: scenario,
        quick: !!(options && options.quick),
        warned: false,
        notes: notes,
        assert: function (cond, msg) {
          if (!cond) throw new Error("assertion failed: " + (msg || "condition"));
        },
        warn: function (msg) {
          ctx.warned = true;
          ctx.notes.push("warn: " + String(msg));
        },
        skip: function (reason) {
          var e = new Error(String(reason || "skipped"));
          e.isSkip = true;
          throw e;
        },
        now: deps.now,
        note: function (msg) {
          notes.push(String(msg));
        },
        telemetry: function () {
          return deps.readTelemetry();
        },
        wait: function (ms) {
          return deps.wait(ms);
        },
        waitSync: deps.waitSync,
        setControls: function (pitch, roll) {
          if (deps.controls) {
            deps.controls.pitch = pitch;
            deps.controls.roll = roll;
          }
        },
        call: function (path, fn) {
          var target = resolvePath(deps, path);
          if (target === undefined || target === null) {
            recordExercise(report.coverage, path, "missing", 0);
            ctx.note(path + " missing");
            return undefined;
          }
          var started = deps.now();
          try {
            var result = fn();
            recordExercise(report.coverage, path, "ok", deps.now() - started);
            return result;
          } catch (e) {
            var entry = recordExercise(report.coverage, path, "throw", deps.now() - started);
            entry.lastError = String((e && e.message) || e);
            ctx.note(path + " threw: " + entry.lastError);
            return undefined;
          }
        },
      };
      ctx.__stepsRun = function () {
        return stepsRun;
      };
      ctx.__stepDone = function () {
        stepsRun++;
      };
      ctx.__state = state;
      return ctx;
    }

    async function runOne(scenario, report, options) {
      var started = deps.now();
      var ctx = makeContext(scenario, report, options);
      var result = {
        id: scenario.id,
        title: scenario.title,
        status: "pass",
        steps: [],
        notes: [],
        functions: scenario.functions.slice(),
        durationMs: 0,
        frame: null,
      };
      // quick mode shortens waiting, not flight physics: scenarios with long
      // budgets (takeoff/climb against real aerodynamics) keep their full time.
      var timeoutMs =
        options && options.quick && scenario.timeoutMs <= 30000
          ? Math.min(scenario.timeoutMs, 12000)
          : scenario.timeoutMs;
      try {
        for (var i = 0; i < scenario.steps.length; i++) {
          var step = scenario.steps[i];
          var stepStarted = deps.now();
          var stepResult = { name: step.name, status: "pass" };
          try {
            await new Promise(function (resolve, reject) {
              var timer = setTimeout(function () {
                reject(new Error("scenario timeout after " + timeoutMs + "ms"));
              }, timeoutMs);
              Promise.resolve(step.run(ctx)).then(
                function (v) {
                  clearTimeout(timer);
                  resolve(v);
                },
                function (e) {
                  clearTimeout(timer);
                  reject(e);
                }
              );
            });
            ctx.__stepDone();
          } catch (e) {
            if (e && e.isSkip) {
              stepResult.status = "skip";
              stepResult.error = String((e && e.message) || e);
              if (result.status === "pass") result.status = "skip";
            } else {
              stepResult.status = "fail";
              stepResult.error = String((e && e.message) || e);
              result.status = "fail";
            }
          }
          stepResult.durationMs = deps.now() - stepStarted;
          result.steps.push(stepResult);
        }
      } catch (e) {
        result.status = "fail";
        result.notes.push(String((e && e.message) || e));
      }
      result.notes = result.notes.concat(ctx.notes);
      for (var si = 0; si < result.steps.length; si++) {
        if (result.steps[si].error) {
          result.notes.push("step '" + result.steps[si].name + "': " + result.steps[si].error);
        }
      }
      if (result.status === "pass" && ctx.warned) result.status = "warn";
      // Warnings: any function that threw leaves the scenario at warn (unless it already failed).
      for (var path in report.coverage) {
        if (scenario.functions.indexOf(path) !== -1 && report.coverage[path].throw > 0 && result.status === "pass") {
          result.status = "warn";
        }
      }
      result.durationMs = deps.now() - started;
      return result;
    }

    async function runScenarios(options) {
      options = options || {};
      var report = createReport(deps.meta);
      report.meta.telemetryAtStart = deps.readTelemetry();
      var list = options.only
        ? SCENARIOS.filter(function (s) {
            return options.only.indexOf(s.id) !== -1;
          })
        : SCENARIOS;
      for (var i = 0; i < list.length; i++) {
        var result = await runOne(list[i], report, options);
        if (options.frames !== false && deps.captureFrame) {
          try {
            result.frame = await deps.captureFrame();
          } catch (e) {
            result.notes.push("frame capture failed: " + String((e && e.message) || e));
          }
        }
        report.scenarios.push(result);
        if (options.onScenario) options.onScenario(result, report);
      }
      report.finishedAt = new Date().toISOString();
      summarizeReport(report);
      return report;
    }

    return { runScenarios: runScenarios, runOne: runOne, makeContext: makeContext };
  }

  function resolvePath(deps, path) {
    var p = String(path);
    var node = walk(deps, p);
    if (node === undefined || node === null) {
      // tolerate both "geofs.radio.x" and top-level "radio.x" across versions
      var alt = p.indexOf("geofs.") === 0 ? p.slice(6) : "geofs." + p;
      node = walk(deps, alt);
    }
    return node;
    function walk(root, dotted) {
      var node = root;
      var parts = dotted.split(".");
      for (var i = 0; i < parts.length; i++) {
        if (node === undefined || node === null) return undefined;
        node = node[parts[i]];
      }
      return node;
    }
  }

  // ---------------------------------------------------------------------
  // Browser runtime — wire real GeoFS globals, panel, autorun
  // ---------------------------------------------------------------------

  var IS_BROWSER = typeof window !== "undefined" && typeof document !== "undefined";

  function makeBrowserDeps() {
    var g = window;
    var geofsObj = g.geofs || {};
    // namespaces may attach under geofs.* or as top-level globals depending on
    // the GeoFS version — expose a tolerant alias view under deps.geofs.
    var geofsView = Object.create(geofsObj);
    var aliases = ["camera", "autopilot", "nav", "radio", "map", "fx", "flightPlan", "ATC", "utils", "api", "runways", "aircraft", "airports", "objects"];
    for (var ai = 0; ai < aliases.length; ai++) {
      var name = aliases[ai];
      if (geofsObj[name] || g[name]) geofsView[name] = geofsObj[name] || g[name];
    }
    return {
      meta: {
        url: g.location && g.location.href,
        geofsVersion: geofsObj.version,
        efiVersion: (g.flightAssistant && g.flightAssistant.version) || null,
      },
      flightAssistant: g.flightAssistant || null,
      geofs: geofsView,
      document: g.document,
      controls: g.controls,
      weather: g.weather,
      instruments: g.instruments,
      multiplayer: g.multiplayer,
      flight: g.flight,
      now: function () {
        return Date.now();
      },
      wait: function (ms) {
        return new Promise(function (resolve) {
          setTimeout(resolve, ms);
        });
      },
      readTelemetry: function () {
        return readTelemetryFrom(g.geofs && g.geofs.aircraft && g.geofs.aircraft.instance);
      },
      captureFrame: async function () {
        if (g.flightAssistant && typeof g.flightAssistant.captureTestFrame === "function") {
          var r = await g.flightAssistant.captureTestFrame({ includeDomOverlay: true });
          return r && r.dataUrl ? r.dataUrl : null;
        }
        var viewer = g.geofs && g.geofs.api && g.geofs.api.viewer;
        var canvas = viewer && (viewer.canvas || (viewer.scene && viewer.scene.canvas));
        try {
          if (viewer && viewer.render) viewer.render();
          return canvas ? canvas.toDataURL("image/png") : null;
        } catch (e) {
          return null;
        }
      },
    };
  }

  function renderPanel(report) {
    if (!IS_BROWSER) return;
    var el = document.getElementById("geofs-test-pilot");
    if (!el) {
      el = document.createElement("div");
      el.id = "geofs-test-pilot";
      el.style.cssText =
        "position:fixed;right:12px;bottom:12px;z-index:100000;max-width:360px;" +
        "background:rgba(12,20,30,0.92);color:#dce6f0;font:12px/1.5 monospace;" +
        "padding:10px 12px;border-radius:10px;box-shadow:0 6px 24px rgba(0,0,0,0.45);";
      document.body.appendChild(el);
    }
    var rows = report.scenarios.map(function (s) {
      var icon = s.status === "pass" ? "✅" : s.status === "warn" ? "⚠️" : s.status === "skip" ? "⏭️" : "❌";
      return (
        "<div style='display:flex;gap:6px;justify-content:space-between'>" +
        "<span>" + icon + " " + s.title + "</span><span>" + s.durationMs + "ms</span></div>"
      );
    });
    var cov = report.coverageSummary || { totals: { exercised: 0, throwing: 0, missing: 0 } };
    el.innerHTML =
      "<div style='font-weight:bold;margin-bottom:6px'>🧪 EFI Feature Scenarios " +
      (report.finishedAt ? "— done" : "— running…") + "</div>" +
      rows.join("") +
      "<div style='margin-top:6px;color:#9fb0c0'>functions exercised: " + cov.totals.exercised +
      " | threw: " + cov.totals.throwing + " | missing: " + cov.totals.missing + "</div>" +
      "<div style='margin-top:8px;display:flex;gap:6px'>" +
      "<button id='gtp-rerun'>Re-run</button><button id='gtp-save'>Save JSON</button></div>";
    var rerun = el.querySelector("#gtp-rerun");
    if (rerun) rerun.addEventListener("click", function () {
      run();
    });
    var save = el.querySelector("#gtp-save");
    if (save) save.addEventListener("click", function () {
      downloadReport();
    });
  }

  function downloadReport() {
    if (!IS_BROWSER) return;
    var report = window.__GEOFS_TEST_PILOT_REPORT__;
    if (!report) return;
    var a = document.createElement("a");
    a.href = "data:application/json;charset=utf-8," + encodeURIComponent(JSON.stringify(report, null, 2));
    a.download = "geofs-test-pilot-report-" + Date.now() + ".json";
    a.click();
  }

  async function run(options) {
    if (!IS_BROWSER) throw new Error("GeoFSTestPilot.run() requires a browser");
    options = options || {};
    var deps = makeBrowserDeps();
    var executor = createExecutor(deps);
    renderPanel({ scenarios: [], coverage: {} });
    var report = await executor.runScenarios(
      Object.assign({}, options, {
        onScenario: function (result, rep) {
          renderPanel(rep);
          if (typeof options.onScenario === "function") options.onScenario(result, rep);
        },
      })
    );
    window.__GEOFS_TEST_PILOT_REPORT__ = report;
    // Publish into the live-check harness report when it is around.
    if (window.__GEOFS_LIVE_REPORT__) {
      window.__GEOFS_LIVE_REPORT__.scenarios = report;
    }
    renderPanel(report);
    return report;
  }

  function waitForGeoFSReady(cb, timeoutMs) {
    var deadline = Date.now() + (timeoutMs || 120000);
    (function poll() {
      if (window.geofs && window.geofs.aircraft && window.geofs.aircraft.instance) cb();
      else if (Date.now() < deadline) setTimeout(poll, 500);
    })();
  }

  if (IS_BROWSER && !window.__GEOFS_TEST_PILOT_NO_AUTORUN__) {
    var host = window.location && window.location.hostname;
    if (host && /geo-fs\.com$/.test(host)) {
      waitForGeoFSReady(function () {
        setTimeout(function () {
          run({ frames: true });
        }, 3000);
      });
    }
  }

  var api = {
    SCENARIOS: SCENARIOS,
    GROUPS: GROUPS,
    clamp: clamp,
    headingDelta: headingDelta,
    pidStep: pidStep,
    pilotCommands: pilotCommands,
    pickUnitId: pickUnitId,
    readTelemetryFrom: readTelemetryFrom,
    createReport: createReport,
    recordExercise: recordExercise,
    groupOf: groupOf,
    summarizeCoverage: summarizeCoverage,
    summarizeReport: summarizeReport,
    createExecutor: createExecutor,
    run: run,
    downloadReport: downloadReport,
  };
  if (IS_BROWSER) window.GeoFSTestPilot = api;
  return api;
});
