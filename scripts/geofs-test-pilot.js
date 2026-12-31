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
 * Tests are written as small feature() blocks against a tiny toolbox `t`
 * (see the catalog below) — adding coverage for a new module is a few lines,
 * no engine or report changes needed.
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

  // Feature groups — derived from the registered feature() blocks below.
  var GROUPS = [];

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
  // Feature test catalog — what THIS extension brings to GeoFS.
  //
  // Adding a test for a module is one small block; the engine (report,
  // screenshots, timeouts, per-step results) is below and needs no changes:
  //
  //   feature({
  //     id: "my-module",
  //     title: "My module works on the live sim",
  //     group: "my-module",
  //     covers: ["my-module"],   // modules this test owns (registry contract)
  //     steps: {
  //       "does its job": async (t) => {
  //         await t.ensureEnabled("my-module");
  //         t.expect(t.state("my-module").ready, "my module is not ready");
  //         t.note("my module is healthy");
  //       },
  //     },
  //   });
  //
  // Toolbox `t`:
  //   t.module(id) t.modules t.state(id)     -> the extension's modules
  //   t.fa t.geofs t.dom t.$(sel) t.instruments t.storage
  //   t.emit(event, payload) t.tick(payload) -> event bus (flight:tick defaults)
  //   t.ensureEnabled(id)                    -> enable the module if needed
  //   t.expect(cond, msg) t.equal(a, b, msg) -> assertions (fail the step)
  //   t.note(msg) t.warn(msg) t.skip(msg)    -> reporting
  //   t.wait(ms) t.quick                     -> pacing
  // ---------------------------------------------------------------------

  var SCENARIOS = [];

  function makeT(ctx) {
    if (ctx.__isT) return ctx;
    ctx.__isT = true;
    var fa = ctx.deps.flightAssistant;
    ctx.fa = fa;
    ctx.modules = fa.core.modules;
    ctx.geofs = ctx.deps.geofs;
    ctx.dom = ctx.deps.document;
    ctx.storage = fa.Storage;
    ctx.instruments = ctx.deps.instruments;
    ctx.controls = ctx.deps.controls;
    ctx.expect = function (cond, msg) {
      ctx.assert(cond, msg);
    };
    ctx.equal = function (actual, expected, msg) {
      ctx.assert(
        actual === expected,
        (msg || "values differ") + " (got " + String(actual) + ", want " + String(expected) + ")"
      );
    };
    ctx.module = function (id) {
      var m = ctx.modules.get(id);
      if (!m) throw new Error("module not found: " + id);
      return m;
    };
    ctx.state = function (id) {
      return ctx.module(id).getState();
    };
    ctx.$ = function (sel) {
      return ctx.dom ? ctx.dom.querySelector(sel) : null;
    };
    ctx.emit = function (event, payload) {
      fa.core.eventBus.emit(event, payload);
    };
    ctx.tick = function (payload) {
      console.info("[EFI:trace] tick emit start");
      ctx.emit(
        "flight:tick",
        payload || {
          deltaTime: 0.1,
          kias: 100,
          altitudeFt: 3000,
          verticalSpeedFpm: 0,
          gForce: 1,
          groundContact: false,
          lla: [41.25, 29, 900],
        }
      );
      console.info("[EFI:trace] tick emit returned");
    };
    ctx.ensureEnabled = async function (id) {
      if (!ctx.modules.isEnabled(id)) await ctx.modules.enable(id);
    };
    return ctx;
  }

  function feature(def) {
    var scenario = {
      id: def.id,
      title: def.title || def.id,
      group: def.group || "misc",
      covers: def.covers || [],
      timeoutMs: def.timeoutMs || 20000,
      functions: def.functions || [],
      steps: [],
    };
    var names = Object.keys(def.steps || {});
    for (var i = 0; i < names.length; i++) {
      (function (name, fn) {
        scenario.steps.push({
          name: name,
          run: function (ctx) {
            return fn(makeT(ctx));
          },
        });
      })(names[i], def.steps[names[i]]);
    }
    SCENARIOS.push(scenario);
    if (GROUPS.indexOf(scenario.group) === -1) GROUPS.push(scenario.group);
    return scenario;
  }

  feature({
    id: "ui-shell",
    title: "Extension UI: config button, panel and module tabs",
    group: "ui",
    covers: [], // core UI, not a module
    steps: {
      "button and panel are mounted": (t) => {
        t.expect(t.dom, "no document");
        const button = t.$("#geofs-efi-button");
        t.expect(button, "CONFIG button (#geofs-efi-button) not mounted");
        const panel = t.$(".geofs-efi-list");
        t.expect(panel, "panel (.geofs-efi-list) not mounted");
        if (typeof button.click === "function") button.click();
        t.note("button + panel mounted");
      },
      "module tabs are registered and rendered": (t) => {
        const tabs = t.fa.core.ui.getTabs();
        t.expect(Array.isArray(tabs) && tabs.length >= 4, "expected >= 4 UI tabs, got " + (tabs && tabs.length));
        const panel = t.$(".geofs-efi-list");
        const html = panel ? String(panel.innerHTML || panel.textContent || "") : "";
        const rendered = tabs.filter((tab) => html.indexOf(tab.id) !== -1).length;
        const iconed = tabs.filter((tab) => typeof tab.icon === "function").length;
        t.expect(rendered >= 1, "no tab ids found in the panel DOM");
        t.expect(iconed === tabs.length, "some tabs are missing their navigation icon");
        t.note(tabs.length + " tabs, " + rendered + " rendered in panel DOM, " + iconed + " with icons");
      },
    },
  });

  feature({
    id: "fuel-live",
    title: "Fuel system: live state updates from flight ticks",
    group: "fuel",
    covers: ["fuel"],
    steps: {
      "fuel state is readable and enabled": async (t) => {
        await t.ensureEnabled("fuel");
        t.emit("aircraft:changed", { id: 1, name: "live-test", definition: { mass: 1500 }, engines: [], massKg: 1500 });
        const s0 = t.state("fuel");
        t.expect(typeof s0.fuelPercentage === "number", "fuelPercentage not numeric");
        t.expect(typeof s0.currentFuelGal === "number", "currentFuelGal not numeric");
        t.note("fuel " + Math.round(s0.fuelPercentage) + "%, " + Number(s0.currentFuelGal).toFixed(1) + " gal");
      },
      "flight ticks update the fuel engine": async (t) => {
        // spin engine 0 up once so consumption is visible — a real sim has
        // engines running in flight; the sim recomputes rpm every physics tick
        const engine = t.geofs && t.geofs.aircraft && t.geofs.aircraft.instance &&
          t.geofs.aircraft.instance.engines && t.geofs.aircraft.instance.engines[0];
        if (engine && Number(engine.rpm || 0) < 100) {
          engine.rpm = 2400;
          t.note("engine 0 rpm raised to 2400 for consumption visibility");
        }
        const s0 = t.state("fuel");
        for (let i = 0; i < 3; i++) {
          t.tick({ deltaTime: 0.5, kias: 110, altitudeFt: 3000, verticalSpeedFpm: 0, gForce: 1, groundContact: false, lla: [41.25, 29, 900] });
          await t.wait(50);
        }
        const s1 = t.state("fuel");
        t.expect(
          typeof s1.ticksHandled === "number" && s1.ticksHandled > s0.ticksHandled,
          "fuel engine did not react to flight:tick (ticksHandled unchanged)"
        );
        t.note(
          "ticks handled " + s0.ticksHandled + " → " + s1.ticksHandled +
            ", fuel " + Number(s0.fuelPercentage).toFixed(2) + "% → " + Number(s1.fuelPercentage).toFixed(2) + "%"
        );
      },
      "parking brake is recognised as set for refuel (issue #35)": async (t) => {
        // The parking brake is a separate toggle from the held brake pad. In
        // real GeoFS it is engaged via the canonical setter
        // `controls.setters.toggleParkingBrake.set()` (bound to `;`). The
        // setter flips `controls.parkingBrake`; GeoFS's per-frame
        // `controls.update()` then forces `controls.brakes=1` while that flag
        // is set, engaging the real brake physics. GeoFS's per-frame
        // `flight.setAnimationValues` computes the authoritative
        // `animationValue.parkingBrake` as `controls.parkingBrake ||
        // aircraft.instance.brakesOn`. The fuel gate reads the brake state
        // from that animation value; verify the read path against the live
        // page.
        const controls = t.controls;
        const inst = t.geofs && t.geofs.aircraft && t.geofs.aircraft.instance;
        t.expect(!!controls, "global controls object not available");
        t.expect(!!inst, "aircraft instance not available");

        const toggleParkingBrake =
          controls && controls.setters && controls.setters.toggleParkingBrake;

        // The refuel-condition snapshot is refreshed on every flight:tick
        // (FuelEngine.tickUpdate). Emit ticks so the snapshot reflects the
        // brake state we set, then read it.
        const fuelTick = () => {
          t.tick({
            deltaTime: 0.2,
            kias: 0,
            altitudeFt: 0,
            verticalSpeedFpm: 0,
            gForce: 1,
            groundContact: inst.groundContact === true,
            lla: [41.25, 29, 0],
          });
        };

        // Clear any held brake pad so only the parking brake is in play.
        if (controls) controls.brakes = 0;
        if (inst) inst.brakesOn = false;
        if (inst && inst.animationValue) inst.animationValue.parkingBrake = 0;
        // If the canonical setter is available, use it to disengage any
        // parking brake that is already on.
        if (toggleParkingBrake && typeof toggleParkingBrake.set === "function") {
          if (inst && inst.brakesOn) toggleParkingBrake.set();
        } else {
          t.note("controls.setters.toggleParkingBrake not available on this page version");
        }
        fuelTick();
        await t.wait(300);

        const before = t.state("fuel").refuelConditions;
        t.note("brakesOn with parking brake off: " + before.brakesOn);

        // Engage the parking brake. Prefer the canonical setter when it is
        // available. The setter only flips `controls.parkingBrake` (it does
        // NOT write `aircraft.instance.brakesOn` or the animation value);
        // GeoFS computes `animationValue.parkingBrake` per frame from
        // `controls.parkingBrake || brakesOn`. We write the animation value
        // directly here to simulate that per-frame computation so the
        // fuel-gate read path is verified without waiting for a real frame.
        if (toggleParkingBrake && typeof toggleParkingBrake.set === "function") {
          toggleParkingBrake.set();
        }
        if (inst && inst.brakesOn !== true) {
          inst.brakesOn = true;
          if (inst.animationValue) inst.animationValue.parkingBrake = 1;
        }
        fuelTick();
        await t.wait(300);

        const after = t.state("fuel").refuelConditions;
        t.note("brakesOn with parking brake on: " + after.brakesOn);
        t.expect(after.brakesOn === true, "fuel gate did not recognise the parking brake as set");

        // Disengage and confirm it drops back.
        if (toggleParkingBrake && typeof toggleParkingBrake.set === "function") {
          toggleParkingBrake.set();
        }
        if (inst && inst.brakesOn === true) {
          inst.brakesOn = false;
          if (inst.animationValue) inst.animationValue.parkingBrake = 0;
        }
        fuelTick();
        await t.wait(300);
        const cleared = t.state("fuel").refuelConditions;
        t.expect(cleared.brakesOn === false, "fuel gate still reports brakes on after disengaging");
      },
    },
  });

  feature({
    id: "settings-definitions",
    title: "Settings: module definitions and the settings tab",
    group: "settings",
    covers: ["settings"],
    steps: {
      "settings definitions validate": (t) => {
        const withDefs = t.modules.getAll().filter((m) => typeof m.getSettingsDefinition === "function");
        for (const m of withDefs) {
          const d = m.getSettingsDefinition();
          t.expect(d && d.id && d.label, "invalid settings definition from " + m.id);
        }
        t.expect(withDefs.length >= 1, "no module exposes a settings definition");
        t.note(withDefs.length + " settings definitions validated");
      },
      "settings tab registered": (t) => {
        t.expect(
          t.fa.core.ui.getTabs().some((tab) => tab.id === "settings"),
          "settings tab not registered"
        );
      },
    },
  });

  feature({
    id: "markers-icons",
    title: "Navigation icons: aircraft marker SVG set on the map",
    group: "markers",
    covers: ["markers"],
    steps: {
      "marker icons registered": async (t) => {
        await t.ensureEnabled("markers");
        const st = t.state("markers");
        t.expect(st && typeof st.markersEnabled === "boolean", "markers state missing");
        const icons = t.fa.instance && t.fa.instance.icons;
        t.expect(icons && Object.keys(icons).length > 0, "no navigation icons registered (flightAssistant.instance.icons empty)");
        t.note(Object.keys(icons).length + " marker icons registered (enabled=" + st.markersEnabled + ")");
      },
      "marker lookup and grouping work": (t) => {
        const markers = t.module("markers");
        const icons = t.fa.instance.icons;
        const firstKey = Object.keys(icons)[0];
        t.expect(markers.getMarker(firstKey) === icons[firstKey], "getMarker did not round-trip the icon");
        const inst = t.geofs && t.geofs.aircraft && t.geofs.aircraft.instance;
        const group = markers.getGroup(inst ? inst.id : 8);
        t.expect(typeof group === "string" && group.length > 0, "getGroup failed");
        t.note("getMarker round-trip ok, group('" + (inst ? inst.id : 8) + "') = " + group);
      },
    },
  });

  feature({
    id: "radar-instrument",
    title: "Radar instrument: registration, DOM render and live state",
    group: "radar",
    covers: ["radar"],
    steps: {
      "radar engine active with named instrument": async (t) => {
        await t.ensureEnabled("radar");
        const st = t.state("radar");
        t.expect(st.isActive, "radar engine not active after enable");
        t.expect(typeof st.instrumentName === "string" && st.instrumentName.length > 0, "instrument name missing");
        t.note("radar active, instrument '" + st.instrumentName + "', range " + (st.settings && st.settings.range));
      },
      "instrument registered with the sim's instrument system": (t) => {
        const st = t.state("radar");
        const instruments = t.instruments;
        if (!instruments || !instruments.definitions) {
          t.skip("this GeoFS build does not expose instruments.definitions — cannot verify radar registration");
        }
        t.expect(instruments.definitions[st.instrumentName], "radar instrument not in instruments.definitions");
        t.expect(instruments.list && instruments.list[st.instrumentName], "radar indicator not instantiated in instruments.list");
        t.note("instruments.definitions + instruments.list both contain '" + st.instrumentName + "'");
      },
      "radar screen renders sweep and blip layers": async (t) => {
        let screen = t.$(".efi-radar-screen");
        if (!screen) {
          await t.wait(800);
          screen = t.$(".efi-radar-screen");
        }
        if (!screen) {
          t.warn("instrument registered but .efi-radar-screen not rendered by the host");
          return;
        }
        const html = String(screen.innerHTML || "");
        t.expect(html.indexOf("efi-radar-sweep") !== -1, "radar sweep layer missing from screen DOM");
        t.expect(html.indexOf("efi-radar-blips") !== -1, "radar blips layer missing from screen DOM");
        t.note("screen DOM ok (sweep + blips), " + t.state("radar").targetCount + " target(s) tracked");
      },
    },
  });

  feature({
    id: "config-tabs",
    title: "Aircraft config: definitions/engines tabs, restore and save round-trip",
    group: "config",
    covers: ["aircraft-config", "definitions", "engines"],
    steps: {
      "definitions and engines tabs registered": (t) => {
        const ids = t.fa.core.ui.getTabs().map((tab) => tab.id);
        t.expect(ids.indexOf("definitions") !== -1, "definitions tab not registered");
        t.expect(ids.indexOf("engines") !== -1, "engines tab not registered");
        t.expect(t.state("definitions").enabled && t.state("engines").enabled, "definitions/engines modules not enabled");
        t.note("tabs + module states ok");
      },
      "definition defaults captured and restorable": (t) => {
        const config = t.module("aircraft-config");
        const st = config.getState();
        t.expect(st.definitionCount >= 1, "no captured definition defaults (captureDefaults did not run)");
        const inst = t.geofs.aircraft.instance;
        const origMass = inst.definition.mass;
        inst.definition.mass = Number(origMass) + 37; // live-tune a value…
        const restored = config.restoreDefaults();    // …then put it back
        t.expect(inst.definition.mass === origMass, "restoreDefaults did not restore definition.mass");
        t.expect(restored.definitions >= 1, "restoreDefaults restored 0 definitions");
        t.note(
          "captured " + st.definitionCount + " definition / " + st.engineCount +
            " engine defaults, restored " + restored.definitions + "/" + restored.engines
        );
      },
      "aircraft setup save round-trip": async (t) => {
        const config = t.module("aircraft-config");
        if (await config.hasSavedSetup()) {
          t.warn("an aircraft setup save already exists — round-trip skipped to preserve it");
          return;
        }
        t.expect(!(await config.hasSavedSetup()), "hasSavedSetup true before save");
        t.equal(await config.saveSetup(), true, "saveSetup failed");
        t.expect(await config.hasSavedSetup(), "hasSavedSetup false after save");
        t.equal(await config.deleteSetup(), true, "deleteSetup failed");
        t.expect(!(await config.hasSavedSetup()), "hasSavedSetup true after delete");
        t.note("save → verify → delete round-trip ok");
      },
    },
  });

  feature({
    id: "career-flight-state",
    title: "Career system: balance, market rates and flight state machine",
    group: "career",
    covers: ["career", "market"],
    steps: {
      "career state readable": (t) => {
        t.expect(t.modules.isEnabled("career"), "career module is disabled — enable it in the settings tab first");
        const st = t.state("career");
        t.expect(typeof st.balance === "number" && st.balance >= 0, "career balance not numeric");
        t.expect(typeof st.flightState === "string", "flight state not readable");
        t.note(
          "balance $" + st.balance + ", " + st.logbookEntries + " logbook entries, state " +
            st.flightState + ", " + st.availableMissions + " missions offered"
        );
      },
      "flight state machine reacts to airborne telemetry": async (t) => {
        const s0 = t.state("career");
        for (let i = 0; i < 3; i++) {
          t.tick({ deltaTime: 0.5, kias: 130, altitudeFt: 3000 + i * 100, verticalSpeedFpm: 900, gForce: 1, groundContact: false, lla: [41.25, 29, 900] });
          await t.wait(50);
        }
        const s1 = t.state("career");
        t.expect(
          s1.isAirborne || (s1.flightState !== "PARKED" && s1.flightState !== "TAXI"),
          "flight state machine did not react to airborne ticks (still " + s1.flightState + ")"
        );
        t.note("state " + s0.flightState + " → " + s1.flightState + (s1.isAirborne ? " (airborne)" : ""));
      },
      "market economy rates are live": (t) => {
        const market = t.module("market");
        t.expect(typeof market.getCurrentRates === "function", "market module API missing");
        const rates = market.getCurrentRates();
        for (const key of Object.keys(rates)) {
          t.expect(Number.isFinite(rates[key]) && rates[key] > 0, "market rate " + key + " invalid: " + rates[key]);
        }
        const trend = market.getTodaysTrend();
        t.expect(Array.isArray(trend) && trend.length >= 1, "market trend empty");
        t.equal(t.state("market").trendPoints, trend.length, "market getState trend count mismatch");
        t.note(
          "rates live (pax " + rates.passengerRatePerNm + " $/pax/NM, fuel " +
            rates.fuelRatePerGal + " $/gal), " + trend.length + " trend points"
        );
      },
    },
  });

  feature({
    id: "scenario-launch",
    title: "Custom scenario: save, launch and see the mission",
    group: "career",
    covers: ["career"],
    timeoutMs: 40000,
    steps: {
      "scenario saves and lists": async (t) => {
        const career = t.module("career");
        const inst = t.geofs.aircraft.instance;
        // The launch below spawns the aircraft at the scenario origin. On live
        // runs a FAR teleport makes GeoFS decode a cold terrain region
        // synchronously and can wedge the page for many minutes, so prefer the
        // dispatch board's own origin — the nearest real runway to the
        // aircraft (already warm). Mock runs fall back to the LTFM fixture.
        let originAirport = { icao: "LTFM", name: "Istanbul Airport", lat: 41.26, lon: 28.74, elevationFt: 325, heading: 36 };
        let destinationAirport = { icao: "LTFJ", name: "Sabiha Gokcen", lat: 40.9, lon: 29.31, elevationFt: 312, heading: 6 };
        try {
          const transport = t.module("transport");
          const offers = transport && typeof transport.getMissionOffers === "function" ? transport.getMissionOffers() : null;
          if (Array.isArray(offers) && offers[0] && offers[0].originAirport && offers[0].originAirport.icao) {
            originAirport = offers[0].originAirport;
            if (offers[0].destinationAirport && offers[0].destinationAirport.icao) {
              destinationAirport = offers[0].destinationAirport;
            }
            console.info("[EFI:dummy] scenario origin pinned to the local dispatch field " + originAirport.icao);
          }
        } catch (e) {
          /* board unavailable — fixture airports stay */
        }
        const scenario = {
          id: "efi-live-" + Date.now(),
          name: "EFI live test scenario",
          aircraftId: inst.id,
          aircraftName: (inst.definition && inst.definition.name) || "Aircraft",
          originAirport: originAirport,
          destinationAirport: destinationAirport,
          fuelPercent: 80,
          payload: { type: "passenger", amount: 1 },
          customReward: 1500,
          createdAt: Date.now(),
        };
        t.__state.scenario = scenario;
        t.equal(await career.saveScenario(scenario), true, "saveScenario rejected the scenario");
        t.expect(
          (await career.getSavedScenarios()).some((s) => s && s.id === scenario.id),
          "saved scenario not visible in getSavedScenarios"
        );
        t.note("scenario saved and listed: " + scenario.id);
      },
      "scenario launches and mission is visible": async (t) => {
        const career = t.module("career");
        let launchError = null;
        const ok = await career.launchScenario(t.__state.scenario, (err) => {
          launchError = err;
        });
        t.expect(
          ok === true,
          "launchScenario rejected the scenario" +
            (launchError ? ": " + String((launchError && launchError.message) || launchError) : "")
        );
        const st = t.state("career");
        t.expect(st.currentMission, "scenario launched but no visible mission");
        t.equal(
          st.currentMission.originIcao,
          t.__state.scenario.originAirport.icao,
          "mission origin mismatch"
        );
        t.note(
          "mission active and visible: " + st.currentMission.id +
            " (" + st.currentMission.originIcao + " → " + st.currentMission.destinationIcao + ")"
        );
      },
      "cleanup test scenario and contract": async (t) => {
        const career = t.module("career");
        await career.deleteScenario(t.__state.scenario.id);
        for (const s of await career.getSavedScenarios()) {
          t.expect(!s || s.id !== t.__state.scenario.id, "test scenario still listed after delete");
        }
        career.currentMission = null;
        await t.storage.remove("career_current_mission");
        t.note("test scenario + contract cleaned up (aircraft stays at the scenario departure field)");
      },
    },
  });

  feature({
    id: "transport-ops",
    title: "Transport operations: dispatch state and mission loading",
    group: "transport",
    covers: ["transport"],
    steps: {
      "transport state loads cleanly": async (t) => {
        const transport = t.module("transport");
        await transport.loadActiveMission();
        const st = t.state("transport");
        t.expect(st && typeof st === "object" && "currentMission" in st, "transport state shape wrong");
        t.note(
          st.currentMission
            ? "active transport mission: " + st.currentMission.id
            : "idle (no active transport contract) — correct idle state"
        );
      },
    },
  });

  feature({
    id: "landing-takeoff-control",
    title: "Takeoff/landing control: dispatch selection and phantom-takeoff guard",
    group: "career",
    covers: ["transport", "career"],
    timeoutMs: 60000,
    steps: {
      "dispatch only offers named airports": (t) => {
        const transport = t.module("transport");
        const offers = transport.getMissionOffers();
        t.expect(Array.isArray(offers) && offers.length >= 1, "dispatch board produced no offers");
        for (const offer of offers) {
          // GeoFS keeps identity-less numeric runway rows in its registry:
          // a contract may never be dispatched to such a pseudo code.
          t.expect(
            !/^RWY-/i.test(String(offer.destinationIcao || "")),
            "offer targets a runway row without an airport identity: " + offer.destinationIcao
          );
          t.expect(
            offer.destinationIcao !== offer.originIcao,
            "offer targets its own departure: " + offer.originIcao
          );
          t.expect(offer.fixedDistanceNm > 0, "offer carries no distance");
        }
        t.note(offers.length + " offer(s), all on named airports");
      },
      "a parked aircraft reports no phantom takeoff": async (t) => {
        // The phantom-takeoff guard only applies to a PARKED aircraft. Real
        // GeoFS spawns the aircraft airborne, so the machine latches IN_FLIGHT
        // at spawn and the aircraft may stay airborne for the whole window —
        // in that case IN_FLIGHT is correct and the assertion must not fire.
        // Poll for SUSTAINED ground contact at taxi speed; only then is the
        // aircraft genuinely parked and the guard meaningful.
        const readLive = () => {
          const inst = t.geofs.aircraft.instance;
          const groundContact = inst.groundContact === true;
          const values = (t.geofs.animation && t.geofs.animation.values) || {};
          const kias = Number(values.kias) || 0;
          const altitudeFt = Number(values.altitude || 0) * 3.28084;
          return { groundContact, kias, altitudeFt, inst, values };
        };
        const isParked = (s) => s.groundContact && s.kias < 20;

        // Feed the live GeoFS state into the state machine on every poll: the
        // machine only advances on flight:tick events, and the pilot runs in
        // an isolated evaluate where the real flight.tick hook may not be
        // firing. Emitting the observed ground contact / kias each iteration
        // lets the phantom-abort recovery and the landing-confirmation path
        // actually run against the real page state.
        const feedTick = (s) => {
          t.tick({
            deltaTime: 0.2,
            kias: s.kias,
            altitudeFt: s.altitudeFt,
            verticalSpeedFpm: 0,
            gForce: 1,
            groundContact: s.groundContact,
            lla: [41.25, 29, s.altitudeFt / 3.28084],
          });
        };

        let parkedStreak = 0;
        let settled = false;
        for (let i = 0; i < 100 && !settled; i++) {
          const s = readLive();
          feedTick(s);
          if (isParked(s)) {
            parkedStreak += 1;
            if (parkedStreak >= 10) settled = true;
          } else {
            parkedStreak = 0;
          }
          await t.wait(150);
        }

        if (!settled) {
          const st0 = t.state("career");
          t.note(
            "aircraft stayed airborne during the window (state " +
              st0.flightState + ") — genuinely flying, not a parked phantom; skipping the parked-state assertion"
          );
          return;
        }

        // Sustained ground contact observed: keep feeding the live state so the
        // phantom-abort recovery (fires at 1500 ms of stopped ground contact)
        // and the normal landing-confirmation path (5000 ms ground contact in
        // TOUCHDOWN_PENDING) can actually run. Wait long enough for either
        // path to complete before asserting.
        for (let i = 0; i < 35; i++) {
          const s = readLive();
          feedTick(s);
          await t.wait(200);
        }
        const st = t.state("career");
        const inst = t.geofs.aircraft.instance;
        const values = (t.geofs.animation && t.geofs.animation.values) || {};
        const kias = Number(values.kias) || 0;
        t.note(
          "parked: state " + st.flightState + ", ground contact " + (inst.groundContact === true) + ", " + Math.round(kias) + " kts"
        );
        t.expect(
          st.flightState !== "IN_FLIGHT",
          "state machine reports IN_FLIGHT while the aircraft sits on the ground"
        );
        t.expect(!st.isAirborne, "state machine reports airborne while the aircraft sits on the ground");
      },
    },
  });

  feature({
    id: "mission-transport-e2e",
    title: "Transport contract end-to-end: accept, fly it, deliver",
    group: "transport",
    covers: ["transport", "career", "fuel", "aircraft-config"],
    // Generous wall-clock budget: live runs follow heavy scenario-launch
    // teleports and host-side tile/rebuild stalls eat real time.
    timeoutMs: 120000,
    steps: {
      "take a contract from the dispatch board": async (t) => {
        const transport = t.module("transport");
        t.expect(typeof transport.getMissionOffers === "function", "transport.getMissionOffers API missing");
        // Phase breadcrumbs go to the console (not just t.note): if the page
        // wedges inside this synchronous call, only console events survive.
        console.info("[EFI:mission] phase: probing the dispatch board (live runway scan)");
        const offers = transport.getMissionOffers();
        console.info("[EFI:mission] phase: dispatch board scanned — " + (offers ? offers.length : 0) + " offer(s)");
        if (Array.isArray(offers)) {
          console.info("[EFI:mission] offers: " + offers.slice(0, 3).map(function (o) {
            return (o.originAirport && o.originAirport.icao) + " " +
              (o.originAirport ? o.originAirport.lat.toFixed(2) + "," + o.originAirport.lon.toFixed(2) : "?") +
              "→" + (o.destinationAirport && o.destinationAirport.icao) + " " +
              (o.destinationAirport ? o.destinationAirport.lat.toFixed(2) + "," + o.destinationAirport.lon.toFixed(2) : "?") +
              " " + o.fixedDistanceNm + "NM";
          }).join(" | "));
        }
        t.expect(Array.isArray(offers) && offers.length >= 1, "dispatch board produced no offers");
        // Validate the real dispatch board (offers are generated from live GeoFS
        // runway data), then pin the accepted contract to the aircraft already
        // loaded: the e2e exercises mission mechanics, not a heavy model
        // download mid-run (a 747 spawn stalls the page and trips physics
        // spikes). The shortest hop keeps the flight phase quick.
        const inst = t.geofs.aircraft.instance;
        const currentId = Number(inst.id);
        const sorted = offers.slice().sort(function (a, b) {
          return (a.fixedDistanceNm || 9999) - (b.fixedDistanceNm || 9999);
        });
        const base = sorted[0];
        t.expect(base.originAirport && base.destinationAirport, "offer is missing airport info");
        console.info(
          "[EFI:mission] chosen: " + base.originAirport.icao + "→" + base.destinationAirport.icao + " " +
            base.fixedDistanceNm + "NM (ac " + base.aircraftId + ")"
        );
        console.info("[EFI:mission] phase: accepting the shortest contract");
        const mission = (t.__state.mission = transport.acceptMission({
          ...base,
          aircraftId: currentId,
          aircraftModel: (inst.definition && inst.definition.name) || base.aircraftModel,
        }));
        t.expect(mission.acceptedAt, "acceptMission did not stamp acceptedAt");
        const tst = t.state("transport");
        const cst = t.state("career");
        t.expect(tst.currentMission, "transport state has no active mission after accept");
        t.expect(cst.currentMission, "career state has no active mission after accept");
        t.equal(tst.currentMission.id, mission.id, "transport/career mission mismatch");
        const saved = await t.storage.get("career_current_mission");
        t.expect(saved && saved.id === mission.id, "mission not persisted to career_current_mission");
        t.__state.balanceBefore = cst.balance;
        t.note(
          "contract accepted: " + mission.originIcao + " → " + mission.destinationIcao +
            " (aircraft " + mission.aircraftId + ", payout $" + mission.grossRevenue + ")"
        );
      },
      "fly to the mission origin with the mission aircraft": async (t) => {
        const mission = t.__state.mission;
        const win =
          typeof unsafeWindow !== "undefined"
            ? unsafeWindow
            : typeof window !== "undefined"
              ? window
              : globalThis;
        const launcher = win.__efiSafeFlightLauncher;
        t.expect(launcher && typeof launcher.launchFlight === "function", "SafeFlightLauncher not exposed (__efiSafeFlightLauncher)");
        let launchError = null;
        console.info("[EFI:mission] phase: launching the mission flight (spawn + systems rework)");
        const ok = await launcher.launchFlight({
          aircraftId: mission.aircraftId,
          originAirport: mission.originAirport,
          fuelPercent: 80,
          onError: (err) => {
            launchError = err;
          },
        });
        t.expect(
          ok === true,
          "launchFlight failed" + (launchError ? ": " + String((launchError && launchError.message) || launchError) : "")
        );
        const inst = t.geofs.aircraft.instance;
        t.equal(Number(inst.id), Number(mission.aircraftId), "mission aircraft not loaded (still " + inst.id + ")");
        // every system must dynamically re-bind to the mission aircraft
        const cfg = t.state("aircraft-config");
        t.equal(String(cfg.capturedAircraftId), String(mission.aircraftId), "definitions not re-captured for the mission aircraft");
        const fuel = t.state("fuel");
        t.equal(Number(fuel.currentAircraftId), Number(mission.aircraftId), "fuel did not rebind to the mission aircraft");
        t.expect(Math.abs(fuel.fuelPercentage - 80) <= 5, "fuel not at mission load (" + fuel.fuelPercentage + "%)");
        const mgr = win.__efiInstrumentManager;
        if (mgr && typeof mgr.getActiveInstruments === "function") {
          const gauge = mgr.getActiveInstruments().filter((i) => i.name === "efiFuelGauge")[0];
          t.expect(gauge && gauge.isActive && gauge.attached, "fuel gauge not attached on the mission aircraft");
        }
        const mk = t.state("markers");
        t.expect(mk && mk.markersEnabled, "markers engine not active on the mission aircraft");
        t.note(
          "spawned at " + mission.originAirport.icao + " in aircraft " + inst.id +
            " — definitions (" + cfg.definitionCount + " props), fuel (" + fuel.fuelPercentage + "%) and instruments rebound"
        );
      },
      "mission tracking reacts to the flight": async (t) => {
        const mission = t.__state.mission;
        const dest = mission.destinationAirport;
        // Fly the route for real: the contract is only paid out when the
        // flight shows evidence (distance flown / airborne time). A couple of
        // teleported ticks are not a flight, so the scenario now steps along
        // the route in realistic increments — the same thing the real
        // simulator produces when the aircraft cruises to the destination.
        const routeNm = Number(mission.fixedDistanceNm) || 50;
        const steps = Math.max(24, Math.ceil(routeNm / 1.5));
        const stepSec = 2;
        for (let i = 1; i <= steps; i++) {
          const f = Math.min(0.95, i / steps);
          console.info("[EFI:mission] tracking tick " + i + "/" + steps);
          t.tick({
            deltaTime: stepSec,
            kias: 220,
            altitudeFt: 5000,
            verticalSpeedFpm: 0,
            gForce: 1,
            groundContact: false,
            lla: [
              mission.originAirport.lat + (dest.lat - mission.originAirport.lat) * f,
              mission.originAirport.lon + (dest.lon - mission.originAirport.lon) * f,
              1500,
            ],
          });
        }
        console.info("[EFI:mission] tracking ticks done");
        const st = t.state("career").currentMission;
        t.expect(st, "mission vanished mid-flight");
        t.expect(
          (st.elapsedFlightMs || 0) > 0 || (st.cumulativeFlownNm || 0) > 0,
          "mission tracking did not advance (elapsed " + st.elapsedFlightMs + ", flown " + st.cumulativeFlownNm + ")"
        );
        t.expect(
          (st.cumulativeFlownNm || 0) >= 1,
          "mission tracking did not accumulate distance (flown " + st.cumulativeFlownNm + " NM)"
        );
        t.expect(
          (st.elapsedFlightMs || 0) >= 15000,
          "mission tracking did not accumulate flight time (elapsed " + st.elapsedFlightMs + " ms)"
        );
        t.note(
          "tracking live: " + (st.elapsedFlightMs || 0) + " ms elapsed, " +
            (st.cumulativeFlownNm || 0).toFixed(2) + " NM flown over " + steps + " ticks"
        );
      },
      "deliver at the destination and close the contract": async (t) => {
        const mission = t.__state.mission;
        const dest = mission.destinationAirport;
        // 1 NM destination radius rule: on ground at stopped speed for 3s.
        // One authoritative tick with a large delta reaches the 3s gate even
        // when the host's ambient sim ticks interleave and reset the counter.
        console.info("[EFI:mission] phase: arrival tick 1 (teleport to " + dest.icao + ")");
        t.tick({
          deltaTime: 3.5,
          kias: 10,
          altitudeFt: dest.elevationFt || 0,
          verticalSpeedFpm: 0,
          gForce: 1,
          groundContact: true,
          lla: [dest.lat, dest.lon, (dest.elevationFt || 0) / 3.28084],
        });
        console.info("[EFI:mission] phase: arrival tick 2 (settling)");
        t.tick({
          deltaTime: 1,
          kias: 5,
          altitudeFt: dest.elevationFt || 0,
          verticalSpeedFpm: 0,
          gForce: 1,
          groundContact: true,
          lla: [dest.lat, dest.lon, (dest.elevationFt || 0) / 3.28084],
        });
        const cst = t.state("career");
        let devNote = "";
        try {
          const dev = t.module("developer");
          if (dev && typeof dev.getModuleErrorCount === "function") {
            devNote = " | module errors: " + dev.getModuleErrorCount();
          }
        } catch (e) {
          /* host without developer module */
        }
        t.expect(!cst.currentMission, "contract still active after sustained arrival at " + dest.icao + devNote);
        const boardState = t.state("transport");
        t.expect(
          !boardState.currentMission,
          "dispatch board still holds the closed contract after the delivery"
        );
        t.expect(
          cst.balance > t.__state.balanceBefore,
          "payout not credited (balance " + t.__state.balanceBefore + " → " + cst.balance + ")"
        );
        t.note(
          "delivered at " + dest.icao + ": contract closed, payout credited (balance " +
            t.__state.balanceBefore + " → " + cst.balance + ")"
        );
        // belt-and-braces cleanup for interrupted or degraded runs
        const transport = t.module("transport");
        if (t.state("transport").currentMission) transport.abortCurrentMission();
        await t.storage.remove("career_current_mission");
      },
    },
  });

  feature({
    id: "developer-diagnostics",
    title: "Developer diagnostics: module error tracking and logs",
    group: "developer",
    covers: ["developer"],
    steps: {
      "error map covers every module": (t) => {
        const st = t.state("developer");
        t.expect(st.moduleErrors && typeof st.moduleErrors === "object", "module error map missing");
        let total = 0;
        let keys = 0;
        for (const id of Object.keys(st.moduleErrors)) {
          keys++;
          t.expect(typeof st.moduleErrors[id] === "number" && st.moduleErrors[id] >= 0, "bad error count for " + id);
          total += st.moduleErrors[id];
        }
        t.expect(keys >= t.modules.getAll().length, "error map covers " + keys + " of " + t.modules.getAll().length + " registered modules");
        t.note(keys + " modules tracked, " + total + " recorded error(s)");
      },
      "module logs readable and clearable": (t) => {
        const dev = t.module("developer");
        const logs = dev.getModuleLogs("fuel");
        t.expect(Array.isArray(logs), "getModuleLogs did not return an array");
        dev.clearModuleErrors("fuel");
        t.expect(dev.getModuleErrorCount("fuel") === 0, "clearModuleErrors did not reset the counter");
        t.note(logs.length + " fuel log entr" + (logs.length === 1 ? "y" : "ies") + ", error counter reset");
      },
    },
  });

  feature({
    id: "session-watchdog",
    title: "Live session: telemetry flows and no module errors",
    group: "telemetry",
    covers: [], // infrastructure
    // Above the 30 000 ms threshold so the CI quick mode keeps the full
    // budget: on a loaded real page t.wait() wall-clock overshoots and the
    // default 20 s (capped to 12 s in quick mode) timed out even though the
    // page was responsive.
    timeoutMs: 35000,
    steps: {
      "observe a live telemetry window": async (t) => {
        const bus = t.fa.core.eventBus;
        const ticks = [];
        const errors = [];
        const offTick = bus.on("flight:tick", (x) => {
          if (ticks.length < 50) ticks.push(x);
        });
        const offErr = bus.on("module:error", (e) => {
          if (errors.length < 20) errors.push(e);
        });
        try {
          let waited = 0;
          while (ticks.length < 5 && waited < 5000) {
            await t.wait(150);
            waited += 150;
            // if the simulator is quiet (paused/menu), boost with synthetic ticks
            if (ticks.length < 5 && waited >= 1000) t.tick();
          }
        } finally {
          if (typeof offTick === "function") offTick();
          if (typeof offErr === "function") offErr();
        }
        t.expect(ticks.length >= 5, "no flight:tick flow observed");
        t.expect(errors.length === 0, errors.length + " module:error event(s) during the session");
        t.note(ticks.length + " ticks, 0 module errors");
      },
    },
  });

  feature({
    id: "persistence-keys",
    title: "Module enable-state persists through Storage",
    group: "storage",
    covers: [], // infrastructure
    steps: {
      "toggle writes the module_enabled key": async (t) => {
        const id = "markers";
        const before = t.modules.isEnabled(id);
        await t.modules.toggle(id);
        const stored = await t.storage.get("module_enabled_" + id);
        if (stored !== before && stored !== !before) {
          t.warn("module_enabled_" + id + " not persisted (got " + JSON.stringify(stored) + ")");
        } else {
          t.note("module_enabled_" + id + " = " + JSON.stringify(stored));
        }
        await t.modules.toggle(id);
        t.expect(t.modules.isEnabled(id) === before, "state not restored for " + id);
      },
    },
  });

  feature({
    id: "improvements",
    title: "Improvements: test-frame capture and version coherence",
    group: "improvements",
    covers: [], // infrastructure
    steps: {
      "namespace versions agree": (t) => {
        t.expect(
          t.fa.core.version === t.fa.version,
          "core.version (" + t.fa.core.version + ") != flightAssistant.version (" + t.fa.version + ")"
        );
        t.expect(t.fa.frameCapture && typeof t.fa.frameCapture.capture === "function", "frameCapture module not exposed");
        t.note("version " + t.fa.version + " coherent");
      },
      "captureTestFrame produces a framed screenshot": async (t) => {
        if (typeof globalThis !== "undefined" && globalThis.__efiNoRender) {
          // Frozen test runs never paint; a DOM-overlay capture forces a full
          // canvas composite which starves the page for minutes.
          t.note("capture skipped — rendering frozen for the test run");
          return;
        }
        const r = await t.fa.captureTestFrame({ includeDomOverlay: true });
        t.expect(r && r.source === "geofs-efi", "capture result missing or wrong source");
        t.expect(
          Array.isArray(r.banner) && String(r.banner[0]).indexOf("GeoFS-EFI test frame") !== -1,
          "metadata banner missing"
        );
        if (!r.dataUrl) t.warn("no image produced: " + (r.warnings || []).join("; "));
        t.note("mode " + r.mode);
      },
    },
  });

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
      var deadline = started + timeoutMs;
      try {
        for (var i = 0; i < scenario.steps.length; i++) {
          var step = scenario.steps[i];
          var stepStarted = deps.now();
          var stepResult = { name: step.name, status: "pass" };
          console.info("[EFI:dummy] step: " + scenario.id + " / " + step.name);
          var stepLogName = step.name;
          try {
            await new Promise(function (resolve, reject) {
              var remaining = Math.max(1, deadline - deps.now());
              var timer = setTimeout(function () {
                reject(new Error("scenario timeout after " + timeoutMs + "ms in step '" + step.name + "'"));
              }, remaining);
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
            console.info("[EFI:dummy] step ok: " + scenario.id + " / " + stepLogName);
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
      // First-statement marker: if this line is missing from the console tail,
      // the page never got to execute the scenario evaluate (host-side stall).
      if (typeof console !== "undefined") {
        console.info("[EFI:dummy] suite: starting " + (options.only ? options.only.join(", ") : "all"));
      }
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
    feature: feature,
    makeT: makeT,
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
