/**
 * GeoFS Test Pilot — automated scenario test kit that runs ON the live
 * GeoFS simulator, driven by a simple AI pilot ("dummy aircraft" controller).
 *
 * It executes flight scenarios (engine start, takeoff/climb, autopilot modes,
 * nav/radio, flight plan, ATC, camera, instruments/map, weather, function
 * sweep), exercises the real API functions in each scenario, records per-call
 * results and produces a coverage report + per-scenario screenshots.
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
    "controls",
    "autopilot",
    "nav",
    "radio",
    "camera",
    "weather",
    "atc",
    "instruments",
    "map",
    "fx",
    "flightPlan",
    "utils",
    "api",
    "aircraft",
    "runways",
    "multiplayer",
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
      id: "env-weather",
      title: "Weather & environment controls",
      group: "weather",
      timeoutMs: 25000,
      functions: [
        "weather.setDateAndTime",
        "weather.setWindIndicatorVisibility",
        "weather.setThermals",
        "weather.getThermalStrength",
        "weather.getLocalTurbulence",
        "weather.getLocalThermal",
        "weather.getSunOcclusion",
        "weather.refresh",
      ],
      steps: [
        {
          name: "toggle wind indicator",
          run: function (ctx) {
            ctx.call("weather.setWindIndicatorVisibility", function () {
              ctx.deps.weather.setWindIndicatorVisibility(true);
            });
          },
        },
        {
          name: "thermal reads",
          run: function (ctx) {
            var t = ctx.telemetry();
            ctx.call("weather.getThermalStrength", function () {
              return ctx.deps.weather.getThermalStrength();
            });
            if (t) {
              ctx.call("weather.getLocalThermal", function () {
                return ctx.deps.weather.getLocalThermal([t.lat, t.lon, t.altitudeFt / 3.28084]);
              });
              ctx.call("weather.getSunOcclusion", function () {
                return ctx.deps.weather.getSunOcclusion([t.lat, t.lon, t.altitudeFt / 3.28084]);
              });
            }
          },
        },
        {
          name: "set thermals and refresh",
          run: function (ctx) {
            ctx.call("weather.setThermals", function () {
              ctx.deps.weather.setThermals({ intensity: 1 });
            });
            ctx.call("weather.refresh", function () {
              ctx.deps.weather.refresh();
            });
          },
        },
      ],
    },
    {
      id: "camera-tour",
      title: "Camera modes, FOV and offsets",
      group: "camera",
      timeoutMs: 25000,
      functions: [
        "geofs.camera.cycle",
        "geofs.camera.setFOV",
        "geofs.api.getFOV",
        "geofs.camera.reset",
        "geofs.camera.setToNeutral",
        "geofs.camera.setOffsets",
      ],
      steps: [
        {
          name: "cycle through camera modes",
          run: function (ctx) {
            for (var i = 0; i < 4; i++) {
              ctx.call("geofs.camera.cycle", function () {
                ctx.deps.geofs.camera.cycle();
              });
              ctx.waitSync && ctx.waitSync(120);
            }
          },
        },
        {
          name: "fov adjustments",
          run: function (ctx) {
            var fov = ctx.call("geofs.api.getFOV", function () {
              return ctx.deps.geofs.api.getFOV();
            });
            ctx.call("geofs.camera.setFOV", function () {
              ctx.deps.geofs.camera.setFOV(60);
            });
            if (fov) {
              ctx.call("geofs.camera.setFOV", function () {
                ctx.deps.geofs.camera.setFOV(fov);
              });
            }
          },
        },
        {
          name: "neutral pose",
          run: function (ctx) {
            ctx.call("geofs.camera.setOffsets", function () {
              ctx.deps.geofs.camera.setOffsets(0, 0, 0);
            });
            ctx.call("geofs.camera.setToNeutral", function () {
              ctx.deps.geofs.camera.setToNeutral();
            });
          },
        },
      ],
    },
    {
      id: "instruments-map",
      title: "Instruments and map surfaces",
      group: "instruments",
      timeoutMs: 25000,
      functions: [
        "instruments.toggle",
        "instruments.setOpacity",
        "instruments.update",
        "geofs.map.setTooltipVisibility",
        "geofs.map.showWeather",
        "geofs.map.hideWeather",
      ],
      steps: [
        {
          name: "instrument visibility",
          run: function (ctx) {
            ctx.call("instruments.setOpacity", function () {
              ctx.deps.instruments.setOpacity(0.9);
            });
            ctx.call("instruments.update", function () {
              ctx.deps.instruments.update(true);
            });
          },
        },
        {
          name: "map surface toggles",
          run: function (ctx) {
            ctx.call("geofs.map.setTooltipVisibility", function () {
              ctx.deps.geofs.map.setTooltipVisibility(true);
            });
            ctx.call("geofs.map.showWeather", function () {
              ctx.deps.geofs.map.showWeather();
            });
            ctx.call("geofs.map.hideWeather", function () {
              ctx.deps.geofs.map.hideWeather();
            });
          },
        },
      ],
    },
    {
      id: "engine-run",
      title: "Engine start and throttle sweep",
      group: "controls",
      timeoutMs: 30000,
      functions: [
        "geofs.aircraft.instance.startEngines",
        "controls.setEngineThrottles",
        "controls.trimUp",
        "controls.trimDown",
      ],
      steps: [
        {
          name: "start engines",
          run: function (ctx) {
            ctx.call("geofs.aircraft.instance.startEngines", function () {
              ctx.deps.geofs.aircraft.instance.startEngines();
            });
          },
        },
        {
          name: "throttle sweep",
          run: async function (ctx) {
            for (var t = 0.2; t <= 1.0001; t += 0.4) {
              ctx.call("controls.setEngineThrottles", function () {
                ctx.deps.controls.setEngineThrottles(t);
              });
              await ctx.wait(300);
            }
            ctx.call("controls.setEngineThrottles", function () {
              ctx.deps.controls.setEngineThrottles(0.15);
            });
          },
        },
        {
          name: "elevator trim",
          run: function (ctx) {
            ctx.call("controls.trimUp", function () {
              ctx.deps.controls.trimUp();
            });
            ctx.call("controls.trimDown", function () {
              ctx.deps.controls.trimDown();
            });
          },
        },
      ],
    },
    {
      id: "takeoff-or-climb",
      title: "AI pilot: takeoff roll / climb to +500 ft",
      group: "aircraft",
      timeoutMs: 45000,
      functions: [
        "controls.setEngineThrottles",
        "geofs.aircraft.instance.update",
      ],
      steps: [
        {
          name: "full power and rotate",
          run: async function (ctx) {
            ctx.call("controls.setEngineThrottles", function () {
              ctx.deps.controls.setEngineThrottles(1);
            });
            var start = ctx.telemetry();
            if (!start) {
              ctx.note("no telemetry — skipping flight portion");
              return;
            }
            var targetHeading = start.headingDeg;
            var targetGain = ctx.quick ? 250 : 500;
            var ROTATE_IAS = 45;
            var airborne = !start.groundContact;
            var deadline = ctx.now() + 30000;
            var pitchState = null;
            var rollState = null;
            var best = start;
            while (ctx.now() < deadline) {
              var t = ctx.telemetry();
              if (!t) break;
              best = t;
              if (t.crashed) throw new Error("aircraft crashed during takeoff/climb");
              if (t.groundContact && t.ias > ROTATE_IAS) airborne = false;
              var climbing = !t.groundContact || t.ias > ROTATE_IAS;
              if (climbing) {
                var cmds = pilotCommands(
                  { headingDeg: targetHeading, altitudeFt: start.altitudeFt + 500 },
                  t,
                  { pitchState: pitchState, rollState: rollState },
                  0.1
                );
                pitchState = cmds.pitchState;
                rollState = cmds.rollState;
                ctx.setControls(cmds.pitch, cmds.roll);
              }
              if (!t.groundContact && t.altitudeFt > start.altitudeFt + 300) {
                airborne = true;
              }
              if (airborne && t.altitudeFt >= start.altitudeFt + targetGain - 50) break;
              await ctx.wait(100);
            }
            ctx.note("climb ended at +" + Math.round(best.altitudeFt - start.altitudeFt) + " ft");
            if (best.altitudeFt - start.altitudeFt < 200 && best.groundContact) {
              throw new Error("aircraft did not become airborne or climb");
            }
          },
        },
      ],
    },
    {
      id: "autopilot-modes",
      title: "Autopilot modes, targets and PIDs",
      group: "autopilot",
      timeoutMs: 30000,
      functions: [
        "geofs.autopilot.turnOn",
        "geofs.autopilot.setMode",
        "geofs.autopilot.setAltitude",
        "geofs.autopilot.setVerticalSpeed",
        "geofs.autopilot.setSpeed",
        "geofs.autopilot.setSpeedMode",
        "geofs.autopilot.setCourse",
        "geofs.autopilot.resetPIDs",
        "geofs.autopilot.turnOff",
      ],
      steps: [
        {
          name: "engage and configure",
          run: async function (ctx) {
            var t = ctx.telemetry();
            ctx.call("geofs.autopilot.turnOn", function () {
              ctx.deps.geofs.autopilot.turnOn();
            });
            ctx.call("geofs.autopilot.setMode", function () {
              ctx.deps.geofs.autopilot.setMode("altitude");
            });
            ctx.call("geofs.autopilot.setAltitude", function () {
              ctx.deps.geofs.autopilot.setAltitude(Math.round(((t && t.altitudeFt) || 3000) / 100) * 100);
            });
            ctx.call("geofs.autopilot.setVerticalSpeed", function () {
              ctx.deps.geofs.autopilot.setVerticalSpeed(500);
            });
            ctx.call("geofs.autopilot.setSpeed", function () {
              ctx.deps.geofs.autopilot.setSpeed(120);
            });
            ctx.call("geofs.autopilot.setSpeedMode", function () {
              ctx.deps.geofs.autopilot.setSpeedMode("ias");
            });
            ctx.call("geofs.autopilot.setCourse", function () {
              ctx.deps.geofs.autopilot.setCourse(((t && t.headingDeg) || 0) + 20);
            });
            await ctx.wait(1500);
            ctx.call("geofs.autopilot.resetPIDs", function () {
              ctx.deps.geofs.autopilot.resetPIDs();
            });
            ctx.call("geofs.autopilot.turnOff", function () {
              ctx.deps.geofs.autopilot.turnOff();
            });
          },
        },
      ],
    },
    {
      id: "nav-radio",
      title: "Radio tuning and NAV/COM handling",
      group: "radio",
      timeoutMs: 30000,
      functions: [
        "geofs.radio.tuneCOMFrequency",
        "geofs.radio.displayCOMFrequency",
        "geofs.radio.isCOMOn",
        "geofs.radio.toggleCOM",
        "geofs.radio.tuneNAVFrequency",
        "geofs.radio.displayNAVFrequency",
        "geofs.radio.displayOBS",
        "geofs.radio.startIdent",
        "geofs.radio.stopIdent",
        "geofs.nav.getNavaid",
        "geofs.nav.setHDG",
        "geofs.nav.setOBS",
      ],
      steps: [
        {
          name: "COM handling",
          run: function (ctx) {
            var comUnit = pickUnitId(ctx.deps, "com");
            ctx.call("geofs.radio.tuneCOMFrequency", function () {
              return comUnit
                ? ctx.deps.geofs.radio.tuneCOMFrequency(118500, null, comUnit)
                : ctx.deps.geofs.radio.tuneCOMFrequency(118500, null);
            });
            ctx.call("geofs.radio.displayCOMFrequency", function () {
              ctx.deps.geofs.radio.displayCOMFrequency(118.5);
            });
            ctx.call("geofs.radio.isCOMOn", function () {
              return ctx.deps.geofs.radio.isCOMOn();
            });
          },
        },
        {
          name: "NAV handling",
          run: function (ctx) {
            var navUnit = pickUnitId(ctx.deps, "nav") || "nav1";
            ctx.call("geofs.radio.tuneNAVFrequency", function () {
              ctx.deps.geofs.radio.tuneNAVFrequency(110500, null, navUnit);
            });
            ctx.call("geofs.radio.displayOBS", function () {
              ctx.deps.geofs.radio.displayOBS(270);
            });
            ctx.call("geofs.nav.setHDG", function () {
              ctx.deps.geofs.nav.setHDG(null, 270);
            });
            ctx.call("geofs.nav.setOBS", function () {
              ctx.deps.geofs.nav.setOBS(null, 270);
            });
            var navaid = ctx.call("geofs.nav.getNavaid", function () {
              return ctx.deps.geofs.nav.getNavaid(0);
            });
            if (navaid) {
              ctx.call("geofs.nav.computeBearingToNavaid", function () {
                return ctx.deps.geofs.nav.computeBearingToNavaid(navaid);
              });
            }
          },
        },
        {
          name: "ident tones",
          run: function (ctx) {
            var navUnit = pickUnitId(ctx.deps, "nav") || "nav1";
            ctx.call("geofs.radio.startIdent", function () {
              ctx.deps.geofs.radio.startIdent(navUnit);
            });
            ctx.call("geofs.radio.stopIdent", function () {
              ctx.deps.geofs.radio.stopIdent(navUnit);
            });
          },
        },
      ],
    },
    {
      id: "flightplan",
      title: "Flight plan build, export and clear",
      group: "flightPlan",
      timeoutMs: 30000,
      functions: [
        "geofs.nav.generateGPSFIXNavaid",
        "geofs.nav.addGPSFIX",
        "geofs.flightPlan.addFixAsWaypoint",
        "geofs.flightPlan.export",
        "geofs.flightPlan.refreshWaypoints",
        "geofs.flightPlan.clear",
      ],
      steps: [
        {
          name: "build a fix and add waypoints",
          run: function (ctx) {
            var t = ctx.telemetry();
            var lla = t ? [t.lat + 0.1, t.lon + 0.1, t.altitudeFt / 3.28084] : [37.62, -122.37, 1000];
            var navaid = ctx.call("geofs.nav.generateGPSFIXNavaid", function () {
              return ctx.deps.geofs.nav.generateGPSFIXNavaid(lla, "TPFIX");
            });
            ctx.call("geofs.nav.addGPSFIX", function () {
              return ctx.deps.geofs.nav.addGPSFIX(lla, "TPFIX2");
            });
            ctx.call("geofs.flightPlan.addFixAsWaypoint", function () {
              ctx.deps.geofs.flightPlan.addFixAsWaypoint("TPFIX", lla, "WPT");
            });
            return navaid;
          },
        },
        {
          name: "export and clear",
          run: function (ctx) {
            ctx.call("geofs.flightPlan.refreshWaypoints", function () {
              ctx.deps.geofs.flightPlan.refreshWaypoints();
            });
            ctx.call("geofs.flightPlan.export", function () {
              return ctx.deps.geofs.flightPlan.export();
            });
            ctx.call("geofs.flightPlan.clear", function () {
              ctx.deps.geofs.flightPlan.clear();
            });
          },
        },
      ],
    },
    {
      id: "atc-fx",
      title: "ATC message composition and fx atmosphere",
      group: "atc",
      timeoutMs: 30000,
      functions: [
        "geofs.ATC.fAlt",
        "geofs.ATC.fHeading",
        "geofs.ATC.fSpeed",
        "geofs.ATC.fRunway",
        "geofs.ATC.fFrequency",
        "geofs.ATC.fWind",
        "geofs.ATC.fCallsign",
        "geofs.ATC.getSpeechInventory",
        "geofs.ATC.compose",
        "geofs.ATC.buildMessage",
        "geofs.ATC.surfaceWind",
        "geofs.fx.cloudManager.setCloudsBrightness",
      ],
      steps: [
        {
          name: "ATC formatters",
          run: function (ctx) {
            ctx.call("geofs.ATC.fAlt", function () {
              return ctx.deps.geofs.ATC.fAlt(3500);
            });
            ctx.call("geofs.ATC.fHeading", function () {
              return ctx.deps.geofs.ATC.fHeading(270);
            });
            ctx.call("geofs.ATC.fSpeed", function () {
              return ctx.deps.geofs.ATC.fSpeed(140);
            });
            ctx.call("geofs.ATC.fRunway", function () {
              return ctx.deps.geofs.ATC.fRunway("28L");
            });
            ctx.call("geofs.ATC.fFrequency", function () {
              return ctx.deps.geofs.ATC.fFrequency(118.5);
            });
            ctx.call("geofs.ATC.fWind", function () {
              return ctx.deps.geofs.ATC.fWind();
            });
            ctx.call("geofs.ATC.fCallsign", function () {
              return ctx.deps.geofs.ATC.fCallsign();
            });
          },
        },
        {
          name: "compose a message and read surface wind",
          run: function (ctx) {
            // compose() expects a phrase key from the live speech inventory
            var inventory = ctx.call("geofs.ATC.getSpeechInventory", function () {
              return ctx.deps.geofs.ATC.getSpeechInventory();
            });
            var key = null;
            if (inventory && typeof inventory === "object") {
              var keys = Object.keys(inventory);
              if (keys.length) key = keys[0];
            }
            if (!key) ctx.note("speech inventory empty — skipping compose");
            var parts = key
              ? ctx.call("geofs.ATC.compose", function () {
                  return ctx.deps.geofs.ATC.compose(key, { alt: 3500, heading: 270 });
                })
              : undefined;
            if (parts) {
              ctx.call("geofs.ATC.buildMessage", function () {
                return ctx.deps.geofs.ATC.buildMessage(parts);
              });
            }
            ctx.call("geofs.ATC.surfaceWind", function () {
              return ctx.deps.geofs.ATC.surfaceWind();
            });
          },
        },
        {
          name: "cloud brightness nudge (restored)",
          run: function (ctx) {
            ctx.call("geofs.fx.cloudManager.setCloudsBrightness", function () {
              ctx.deps.geofs.fx.cloudManager.setCloudsBrightness(1);
            });
          },
        },
      ],
    },
    {
      id: "function-sweep",
      title: "Breadth sweep: utils, api, runways, multiplayer",
      group: "utils",
      timeoutMs: 30000,
      functions: [
        "geofs.utils.knotsToMach",
        "geofs.utils.machToKnots",
        "geofs.utils.msToMach",
        "geofs.utils.machToMs",
        "geofs.utils.machToIAS",
        "geofs.utils.IAStoMach",
        "geofs.utils.IASToTAS",
        "geofs.utils.TASToIAS",
        "geofs.utils.displayAltitude",
        "geofs.utils.parseAltitude",
        "geofs.utils.llaDistanceInMeters",
        "geofs.utils.bearingBetweenLocations",
        "geofs.utils.llaDistanceInMeters3D",
        "geofs.runways.getNearestRunway",
        "geofs.runways.getNearRunways",
        "geofs.api.getFOV",
        "multiplayer.getServerTime",
      ],
      steps: [
        {
          name: "unit conversions and geometry",
          run: function (ctx) {
            ctx.call("geofs.utils.knotsToMach", function () {
              return ctx.deps.geofs.utils.knotsToMach(250);
            });
            ctx.call("geofs.utils.machToKnots", function () {
              return ctx.deps.geofs.utils.machToKnots(0.5);
            });
            ctx.call("geofs.utils.msToMach", function () {
              return ctx.deps.geofs.utils.msToMach(120);
            });
            ctx.call("geofs.utils.machToMs", function () {
              return ctx.deps.geofs.utils.machToMs(0.4);
            });
            ctx.call("geofs.utils.machToIAS", function () {
              return ctx.deps.geofs.utils.machToIAS(0.4, 200);
            });
            ctx.call("geofs.utils.IAStoMach", function () {
              return ctx.deps.geofs.utils.IAStoMach(250, 200);
            });
            ctx.call("geofs.utils.IASToTAS", function () {
              return ctx.deps.geofs.utils.IASToTAS(250, 200);
            });
            ctx.call("geofs.utils.TASToIAS", function () {
              return ctx.deps.geofs.utils.TASToIAS(300, 200);
            });
            ctx.call("geofs.utils.displayAltitude", function () {
              return ctx.deps.geofs.utils.displayAltitude(3500);
            });
            ctx.call("geofs.utils.parseAltitude", function () {
              return ctx.deps.geofs.utils.parseAltitude("3500");
            });
            ctx.call("geofs.utils.llaDistanceInMeters", function () {
              return ctx.deps.geofs.utils.llaDistanceInMeters([41, 29], [41.1, 29.1]);
            });
            ctx.call("geofs.utils.bearingBetweenLocations", function () {
              return ctx.deps.geofs.utils.bearingBetweenLocations([41, 29], [41.1, 29.1]);
            });
            ctx.call("geofs.utils.llaDistanceInMeters3D", function () {
              return ctx.deps.geofs.utils.llaDistanceInMeters3D([41, 29, 0], [41.1, 29.1, 100]);
            });
          },
        },
        {
          name: "runway queries and runtime reads",
          run: function (ctx) {
            var t = ctx.telemetry();
            var lla = t ? [t.lat, t.lon, t.altitudeFt / 3.28084] : [41.25, 29.0, 0];
            ctx.call("geofs.runways.getNearestRunway", function () {
              return ctx.deps.geofs.runways.getNearestRunway(lla);
            });
            ctx.call("geofs.runways.getNearRunways", function () {
              return ctx.deps.geofs.runways.getNearRunways(lla);
            });
            ctx.call("geofs.api.getFOV", function () {
              return ctx.deps.geofs.api.getFOV();
            });
            ctx.call("multiplayer.getServerTime", function () {
              return ctx.deps.multiplayer.getServerTime();
            });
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
        notes: notes,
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
          var timeoutFn = deps.timeout || deps.wait;
          try {
            await Promise.race([
              step.run(ctx),
              timeoutFn(timeoutMs).then(function () {
                throw new Error("scenario timeout after " + timeoutMs + "ms");
              }),
            ]);
            ctx.__stepDone();
          } catch (e) {
            stepResult.status = "fail";
            stepResult.error = String((e && e.message) || e);
            result.status = "fail";
          }
          stepResult.durationMs = deps.now() - stepStarted;
          result.steps.push(stepResult);
        }
      } catch (e) {
        result.status = "fail";
        result.notes.push(String((e && e.message) || e));
      }
      result.notes = result.notes.concat(ctx.notes);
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
      geofs: geofsView,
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
      "<div style='font-weight:bold;margin-bottom:6px'>🧪 GeoFS Test Pilot " +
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
