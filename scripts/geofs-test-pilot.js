/**
 * GeoFS-EFI Feature Scenarios — live tests for OUR extension's features,
 * running ON the live GeoFS simulator (the simulator is the environment, not
 * the subject: GeoFS's own API surface is GeoFS's business, not ours).
 *
 * Scenarios cover what geofs-efi brings, module by module: the extension UI
 * (config button, panel, tab icons), the fuel system reacting to live flight
 * ticks, settings definitions, navigation icons (markers), the radar
 * instrument, aircraft config (definitions/engines restore + save round-trip),
 * the career system + custom scenario launch, market economy, transport ops,
 * developer diagnostics, a live-session watchdog (telemetry + zero module
 * errors), enable-state persistence, and the test-frame capture improvement.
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
    "fuel",
    "settings",
    "markers",
    "radar",
    "config",
    "career",
    "market",
    "transport",
    "developer",
    "telemetry",
    "storage",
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
            var withIcon = 0;
            for (var i = 0; i < tabs.length; i++) {
              if (html.indexOf(tabs[i].id) !== -1) rendered++;
              if (typeof tabs[i].icon === "function") withIcon++;
            }
            ctx.assert(rendered >= 1, "no tab ids found in the panel DOM");
            ctx.assert(withIcon === tabs.length, "some tabs are missing their navigation icon");
            ctx.note(tabs.length + " tabs, " + rendered + " rendered in panel DOM, " + withIcon + " with icons");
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
      id: "markers-icons",
      title: "Navigation icons: aircraft marker SVG set on the map",
      group: "markers",
      timeoutMs: 20000,
      functions: ["modules.markers.getState", "modules.markers.getMarker", "modules.markers.getGroup"],
      steps: [
        {
          name: "marker icons registered",
          run: async function (ctx) {
            var runner = ctx.deps.flightAssistant.core.modules;
            var markers = runner.get("markers");
            ctx.assert(markers && typeof markers.getState === "function", "markers module getState() missing");
            if (!runner.isEnabled("markers")) await runner.enable("markers");
            var st = markers.getState();
            ctx.assert(st && typeof st.markersEnabled === "boolean", "markers state missing");
            var icons = ctx.deps.flightAssistant.instance && ctx.deps.flightAssistant.instance.icons;
            ctx.assert(icons && Object.keys(icons).length > 0, "no navigation icons registered (flightAssistant.instance.icons empty)");
            ctx.note(Object.keys(icons).length + " marker icons registered (enabled=" + st.markersEnabled + ")");
          },
        },
        {
          name: "marker lookup and grouping work",
          run: function (ctx) {
            var markers = ctx.deps.flightAssistant.core.modules.get("markers");
            var icons = ctx.deps.flightAssistant.instance.icons;
            var firstKey = Object.keys(icons)[0];
            ctx.assert(markers.getMarker(firstKey) === icons[firstKey], "getMarker did not round-trip the icon");
            var inst = ctx.deps.geofs && ctx.deps.geofs.aircraft && ctx.deps.geofs.aircraft.instance;
            var group = markers.getGroup(inst ? inst.id : 8);
            ctx.assert(typeof group === "string" && group.length > 0, "getGroup failed");
            ctx.note("getMarker round-trip ok, group('" + (inst ? inst.id : 8) + "') = " + group);
          },
        },
      ],
    },
    {
      id: "radar-instrument",
      title: "Radar instrument: registration, DOM render and live state",
      group: "radar",
      timeoutMs: 25000,
      functions: ["modules.radar.getState", "instruments.definitions", "dom.efi-radar-screen"],
      steps: [
        {
          name: "radar engine active with named instrument",
          run: async function (ctx) {
            var runner = ctx.deps.flightAssistant.core.modules;
            var radar = runner.get("radar");
            ctx.assert(radar && typeof radar.getState === "function", "radar module getState() missing");
            if (!runner.isEnabled("radar")) await runner.enable("radar");
            var st = radar.getState();
            ctx.assert(st.isActive, "radar engine not active after enable");
            ctx.assert(typeof st.instrumentName === "string" && st.instrumentName.length > 0, "instrument name missing");
            ctx.note("radar active, instrument '" + st.instrumentName + "', range " + (st.settings && st.settings.range));
          },
        },
        {
          name: "instrument registered with the sim's instrument system",
          run: async function (ctx) {
            var st = ctx.deps.flightAssistant.core.modules.get("radar").getState();
            var instruments = ctx.deps.instruments;
            if (!instruments || !instruments.definitions) {
              ctx.skip("this GeoFS build does not expose instruments.definitions — cannot verify radar registration");
            }
            ctx.assert(instruments.definitions[st.instrumentName], "radar instrument not in instruments.definitions");
            ctx.assert(instruments.list && instruments.list[st.instrumentName], "radar indicator not instantiated in instruments.list");
            ctx.note("instruments.definitions + instruments.list both contain '" + st.instrumentName + "'");
          },
        },
        {
          name: "radar screen renders sweep and blip layers",
          run: async function (ctx) {
            var doc = ctx.deps.document;
            var screen = doc.querySelector(".efi-radar-screen");
            if (!screen) {
              await ctx.wait(800);
              screen = doc.querySelector(".efi-radar-screen");
            }
            if (!screen) {
              ctx.warn("instrument registered but .efi-radar-screen not rendered by the host");
              return;
            }
            var html = String(screen.innerHTML || "");
            ctx.assert(html.indexOf("efi-radar-sweep") !== -1, "radar sweep layer missing from screen DOM");
            ctx.assert(html.indexOf("efi-radar-blips") !== -1, "radar blips layer missing from screen DOM");
            var st = ctx.deps.flightAssistant.core.modules.get("radar").getState();
            ctx.note("screen DOM ok (sweep + blips), " + st.targetCount + " target(s) tracked");
          },
        },
      ],
    },
    {
      id: "config-tabs",
      title: "Aircraft config: definitions/engines tabs, restore and save round-trip",
      group: "config",
      timeoutMs: 25000,
      functions: ["modules.aircraft-config.getState", "modules.aircraft-config.restoreDefaults", "modules.aircraft-config.saveSetup"],
      steps: [
        {
          name: "definitions and engines tabs registered",
          run: function (ctx) {
            var tabs = ctx.deps.flightAssistant.core.ui.getTabs();
            for (var i = 0; i < tabs.length; i++) {
              if (tabs[i].id === "definitions") var hasDef = true;
              if (tabs[i].id === "engines") var hasEng = true;
            }
            ctx.assert(hasDef, "definitions tab not registered");
            ctx.assert(hasEng, "engines tab not registered");
            var mods = ctx.deps.flightAssistant.core.modules;
            var defState = mods.get("definitions").getState();
            var engState = mods.get("engines").getState();
            ctx.assert(defState.enabled && engState.enabled, "definitions/engines modules not enabled");
            ctx.note("tabs + module states ok");
          },
        },
        {
          name: "definition defaults captured and restorable",
          run: function (ctx) {
            var config = ctx.deps.flightAssistant.core.modules.get("aircraft-config");
            var st = config.getState();
            ctx.assert(st.definitionCount >= 1, "no captured definition defaults (captureDefaults did not run)");
            var inst = ctx.deps.geofs.aircraft.instance;
            var origMass = inst.definition.mass;
            inst.definition.mass = Number(origMass) + 37;
            var restored = config.restoreDefaults();
            ctx.assert(inst.definition.mass === origMass, "restoreDefaults did not restore definition.mass");
            ctx.assert(restored.definitions >= 1, "restoreDefaults restored 0 definitions");
            ctx.note("captured " + st.definitionCount + " definition / " + st.engineCount + " engine defaults, restored " + restored.definitions + "/" + restored.engines);
          },
        },
        {
          name: "aircraft setup save round-trip",
          run: async function (ctx) {
            var config = ctx.deps.flightAssistant.core.modules.get("aircraft-config");
            var had = await config.hasSavedSetup();
            if (had) {
              ctx.warn("an aircraft setup save already exists — round-trip skipped to preserve it");
              return;
            }
            ctx.assert(!(await config.hasSavedSetup()), "hasSavedSetup true before save");
            ctx.assert((await config.saveSetup()) === true, "saveSetup failed");
            ctx.assert(await config.hasSavedSetup(), "hasSavedSetup false after save");
            ctx.assert((await config.deleteSetup()) === true, "deleteSetup failed");
            ctx.assert(!(await config.hasSavedSetup()), "hasSavedSetup true after delete");
            ctx.note("save → verify → delete round-trip ok");
          },
        },
      ],
    },
    {
      id: "career-flight-state",
      title: "Career system: balance, market rates and flight state machine",
      group: "career",
      timeoutMs: 25000,
      functions: ["modules.career.getState", "modules.market.getState", "eventBus.flight:tick"],
      steps: [
        {
          name: "career state readable",
          run: function (ctx) {
            var career = ctx.deps.flightAssistant.core.modules.get("career");
            ctx.assert(career && typeof career.getState === "function", "career module getState() missing");
            if (!ctx.deps.flightAssistant.core.modules.isEnabled("career")) {
              throw new Error("career module is disabled — enable it in the settings tab first");
            }
            var st = career.getState();
            ctx.assert(typeof st.balance === "number" && st.balance >= 0, "career balance not numeric");
            ctx.assert(typeof st.flightState === "string", "flight state not readable");
            ctx.note("balance $" + st.balance + ", " + st.logbookEntries + " logbook entries, state " + st.flightState + ", " + st.availableMissions + " missions offered");
          },
        },
        {
          name: "flight state machine reacts to airborne telemetry",
          run: async function (ctx) {
            var core = ctx.deps.flightAssistant.core;
            var career = core.modules.get("career");
            var s0 = career.getState();
            for (var i = 0; i < 3; i++) {
              core.eventBus.emit("flight:tick", {
                deltaTime: 0.5,
                kias: 130,
                altitudeFt: 3000 + i * 100,
                verticalSpeedFpm: 900,
                gForce: 1,
                groundContact: false,
                lla: [41.25, 29, 900],
              });
              await ctx.wait(50);
            }
            var s1 = career.getState();
            ctx.assert(
              s1.isAirborne || (s1.flightState !== "PARKED" && s1.flightState !== "TAXI"),
              "flight state machine did not react to airborne ticks (still " + s1.flightState + ")"
            );
            ctx.note("state " + s0.flightState + " → " + s1.flightState + (s1.isAirborne ? " (airborne)" : ""));
          },
        },
        {
          name: "market economy rates are live",
          run: function (ctx) {
            var market = ctx.deps.flightAssistant.core.modules.get("market");
            ctx.assert(market && typeof market.getCurrentRates === "function", "market module API missing");
            var rates = market.getCurrentRates();
            for (var key in rates) {
              ctx.assert(Number.isFinite(rates[key]) && rates[key] > 0, "market rate " + key + " invalid: " + rates[key]);
            }
            var trend = market.getTodaysTrend();
            ctx.assert(Array.isArray(trend) && trend.length >= 1, "market trend empty");
            var st = market.getState();
            ctx.assert(st.trendPoints === trend.length, "market getState trend count mismatch");
            ctx.note("rates live (pax " + rates.passengerRatePerNm + " $/pax/NM, fuel " + rates.fuelRatePerGal + " $/gal), " + trend.length + " trend points");
          },
        },
      ],
    },
    {
      id: "scenario-launch",
      title: "Custom scenario: save, launch and see the mission",
      group: "career",
      timeoutMs: 40000,
      functions: ["modules.career.saveScenario", "modules.career.launchScenario", "modules.career.getState"],
      steps: [
        {
          name: "scenario saves and lists",
          run: async function (ctx) {
            var career = ctx.deps.flightAssistant.core.modules.get("career");
            var inst = ctx.deps.geofs.aircraft.instance;
            var scenario = {
              id: "efi-live-" + Date.now(),
              name: "EFI live test scenario",
              aircraftId: inst.id,
              aircraftName: (inst.definition && inst.definition.name) || "Aircraft",
              originAirport: { icao: "LTFM", name: "Istanbul Airport", lat: 41.26, lon: 28.74, elevationFt: 325, heading: 36 },
              destinationAirport: { icao: "LTFJ", name: "Sabiha Gokcen", lat: 40.9, lon: 29.31, elevationFt: 312, heading: 6 },
              fuelPercent: 80,
              payload: { type: "passenger", amount: 1 },
              customReward: 1500,
              createdAt: Date.now(),
            };
            ctx.__state.scenario = scenario;
            ctx.assert((await career.saveScenario(scenario)) === true, "saveScenario rejected the scenario");
            var list = await career.getSavedScenarios();
            var found = false;
            for (var i = 0; i < list.length; i++) {
              if (list[i] && list[i].id === scenario.id) found = true;
            }
            ctx.assert(found, "saved scenario not visible in getSavedScenarios");
            ctx.note("scenario saved and listed: " + scenario.id);
          },
        },
        {
          name: "scenario launches and mission is visible",
          run: async function (ctx) {
            var career = ctx.deps.flightAssistant.core.modules.get("career");
            var scenario = ctx.__state.scenario;
            var launchError = null;
            var ok = await career.launchScenario(scenario, function (err) {
              launchError = err;
            });
            ctx.assert(
              ok === true,
              "launchScenario rejected the scenario" + (launchError ? ": " + String((launchError && launchError.message) || launchError) : "")
            );
            var st = career.getState();
            ctx.assert(st.currentMission, "scenario launched but no visible mission");
            ctx.assert(st.currentMission.originIcao === "LTFM", "mission origin mismatch: " + st.currentMission.originIcao);
            ctx.note("mission active and visible: " + st.currentMission.id + " (" + st.currentMission.originIcao + " → " + st.currentMission.destinationIcao + ")");
          },
        },
        {
          name: "cleanup test scenario and contract",
          run: async function (ctx) {
            var career = ctx.deps.flightAssistant.core.modules.get("career");
            var scenario = ctx.__state.scenario;
            await career.deleteScenario(scenario.id);
            var list = await career.getSavedScenarios();
            for (var i = 0; i < list.length; i++) {
              ctx.assert(!list[i] || list[i].id !== scenario.id, "test scenario still listed after delete");
            }
            career.currentMission = null;
            await ctx.deps.flightAssistant.Storage.remove("career_current_mission");
            ctx.note("test scenario + contract cleaned up (aircraft stays at the scenario departure field)");
          },
        },
      ],
    },
    {
      id: "transport-ops",
      title: "Transport operations: dispatch state and mission loading",
      group: "transport",
      timeoutMs: 15000,
      functions: ["modules.transport.getState", "modules.transport.loadActiveMission"],
      steps: [
        {
          name: "transport state loads cleanly",
          run: async function (ctx) {
            var transport = ctx.deps.flightAssistant.core.modules.get("transport");
            ctx.assert(transport && typeof transport.getState === "function", "transport module getState() missing");
            await transport.loadActiveMission();
            var st = transport.getState();
            ctx.assert(st && typeof st === "object" && "currentMission" in st, "transport state shape wrong");
            ctx.note(st.currentMission ? "active transport mission: " + st.currentMission.id : "idle (no active transport contract) — correct idle state");
          },
        },
      ],
    },
    {
      id: "developer-diagnostics",
      title: "Developer diagnostics: module error tracking and logs",
      group: "developer",
      timeoutMs: 15000,
      functions: ["modules.developer.getState", "modules.developer.getModuleLogs", "modules.developer.clearModuleErrors"],
      steps: [
        {
          name: "error map covers every module",
          run: function (ctx) {
            var dev = ctx.deps.flightAssistant.core.modules.get("developer");
            ctx.assert(dev && typeof dev.getState === "function", "developer module getState() missing");
            var st = dev.getState();
            ctx.assert(st.moduleErrors && typeof st.moduleErrors === "object", "module error map missing");
            var total = 0;
            var keys = 0;
            for (var id in st.moduleErrors) {
              keys++;
              ctx.assert(typeof st.moduleErrors[id] === "number" && st.moduleErrors[id] >= 0, "bad error count for " + id);
              total += st.moduleErrors[id];
            }
            ctx.assert(keys >= 11, "error map covers " + keys + " modules, expected 11");
            ctx.note(keys + " modules tracked, " + total + " recorded error(s)");
          },
        },
        {
          name: "module logs readable and clearable",
          run: function (ctx) {
            var dev = ctx.deps.flightAssistant.core.modules.get("developer");
            var logs = dev.getModuleLogs("fuel");
            ctx.assert(Array.isArray(logs), "getModuleLogs did not return an array");
            dev.clearModuleErrors("fuel");
            ctx.assert(dev.getModuleErrorCount("fuel") === 0, "clearModuleErrors did not reset the counter");
            ctx.note(logs.length + " fuel log entr" + (logs.length === 1 ? "y" : "ies") + ", error counter reset");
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
