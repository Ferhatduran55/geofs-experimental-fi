/**
 * GeoFS Experimental Flight Interface — Aircraft Matrix test kit (v1.0.0)
 *
 * Sweeps aircraft and verifies THIS extension's features on each airframe:
 *   - switch:      the aircraft loads and the adapter sees it
 *   - definitions: AircraftSetupStore re-captured the pristine setup for it
 *   - fuel:        FuelModule re-bound to the new aircraft and tracks it
 *   - instruments: our cockpit instruments are attached on this airframe
 *   - career:      the flight state machine reacts to telemetry on it
 *   - module-errors: no module:error event fired during the pass
 *
 * The aircraft list comes from the official GeoFS sources when available
 * (`geofs.aircraft.list`, `geofs.aircraftList`, `geofs.listOfAircraft`, or the
 * aircraft menu DOM); explicit IDs/names work without any list source.
 *
 * Runs in the browser as window.GeoFSAircraftMatrix and in Node via require()
 * (pass `deps` to run() in unit tests).
 */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory();
  } else {
    root.GeoFSAircraftMatrix = factory();
  }
})(typeof self !== "undefined" ? self : this, function () {
  "use strict";

  var VERSION = "1.0.0";

  function defaultDeps() {
    var win = typeof unsafeWindow !== "undefined" ? unsafeWindow : window;
    return { geofs: win.geofs, fa: win.flightAssistant, win: win, document: win.document };
  }

  // "f16" must match "F-16 Fighting Falcon" — compare alphanumeric-only forms.
  function normName(s) {
    return String(s).toLowerCase().replace(/[^a-z0-9]/g, "");
  }

  function sleep(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  function waitFor(fn, timeoutMs, stepMs) {
    var deadline = Date.now() + timeoutMs;
    return new Promise(function (resolve, reject) {
      (function poll() {
        var ok = false;
        try {
          ok = !!fn();
        } catch (e) {
          ok = false;
        }
        if (ok) return resolve(true);
        if (Date.now() > deadline) return reject(new Error("timed out after " + timeoutMs + "ms"));
        setTimeout(poll, stepMs || 200);
      })();
    });
  }

  // ------------------------------------------------------------------
  // Listing & resolving
  // ------------------------------------------------------------------

  function normalizeList(map) {
    var out = [];
    if (!map) return out;
    // Community-contributed aircraft carry a `community` / `isCommunity` flag.
    // The dummy suite only exercises the game's own original models, so those
    // entries are filtered out here — `--aircraft all` then resolves to the
    // official (non-community) fleet only. Real GeoFS v4 records mark
    // community models with a numeric `isCommunity: 1` (see the aircraft
    // load payload), so every truthy form is accepted while `false`, `0` and
    // `"0"` stay official.
    function isCommunity(def) {
      if (!def) return false;
      var c = def.community;
      var i = def.isCommunity;
      return (
        c === true ||
        c === 1 ||
        c === "1" ||
        c === "true" ||
        i === true ||
        i === 1 ||
        i === "1" ||
        i === "true"
      );
    }
    if (Array.isArray(map)) {
      for (var i = 0; i < map.length; i++) {
        var item = map[i];
        if (item == null) continue;
        if (typeof item === "number" || typeof item === "string") {
          out.push({ id: Number(item), name: String(item) });
        } else {
          if (isCommunity(item)) continue;
          var id = Number(item.id != null ? item.id : item.aircraftId);
          if (Number.isFinite(id)) {
            out.push({ id: id, name: String(item.name || item.title || id) });
          }
        }
      }
      return out;
    }
    if (typeof map === "object") {
      for (var key in map) {
        if (!Object.prototype.hasOwnProperty.call(map, key)) continue;
        var def = map[key];
        if (isCommunity(def)) continue;
        var kid = Number(def && def.id != null ? def.id : key);
        if (!Number.isFinite(kid)) continue;
        var name = def && (def.name || def.title);
        out.push({ id: kid, name: String(name || kid) });
      }
      out.sort(function (a, b) {
        return a.id - b.id;
      });
    }
    return out;
  }

  /**
   * Enumerate the official (non-community) aircraft list. Community-contributed
   * aircraft carry a `community` / `isCommunity` flag and are filtered out, so
   * the dummy suite only exercises the game's own original models. Tries several
   * GeoFS sources and the aircraft menu DOM; throws a self-explaining error
   * listing what was tried.
   */
  function listAircraft(deps) {
    deps = deps || defaultDeps();
    var geofs = deps.geofs;
    var doc = deps.document || (typeof document !== "undefined" ? document : null);
    var tried = [];
    // Real GeoFS v4 keeps the aircraft records (with the `community` flag)
    // nested under `aircraftList.aircraft` / `aircraftList.t` rather than at
    // the top level of `aircraftList`. Read the nested collections first so
    // the community filter actually applies; fall back to the top-level shape
    // (and other sources) when there is no nesting.
    var candidates = [
      ["geofs.aircraft.list", geofs && geofs.aircraft && geofs.aircraft.list],
      ["geofs.aircraftList.aircraft", geofs && geofs.aircraftList && geofs.aircraftList.aircraft],
      ["geofs.aircraftList.t", geofs && geofs.aircraftList && geofs.aircraftList.t],
      ["geofs.aircraftList", geofs && geofs.aircraftList],
      ["geofs.listOfAircraft", geofs && geofs.listOfAircraft],
    ];
    for (var i = 0; i < candidates.length; i++) {
      tried.push(candidates[i][0]);
      var list = normalizeList(candidates[i][1]);
      if (list.length) return list;
    }
    if (doc && typeof doc.querySelectorAll === "function") {
      tried.push("aircraft menu DOM");
      var nodes = doc.querySelectorAll("[data-aircraftid], [data-aircraft-id]");
      var out = [];
      for (var n = 0; n < nodes.length; n++) {
        var el = nodes[n];
        var id = Number(el.getAttribute("data-aircraftid") || el.getAttribute("data-aircraft-id"));
        if (Number.isFinite(id)) out.push({ id: id, name: String(el.textContent || id).trim().slice(0, 60) });
      }
      if (out.length) return out;
    }
    throw new Error(
      "could not enumerate the GeoFS aircraft list (tried " +
        tried.join(", ") +
        ") — pass explicit IDs or names instead (e.g. aircraft '1,2,3')"
    );
  }

  /**
   * Resolve a spec into [{id, name}]. Accepts "all", "1,2,3", "cub,f16",
   * arrays of ids/names, or already-resolved {id, name} objects.
   */
  function resolveAircraft(spec, deps) {
    deps = deps || defaultDeps();
    if (spec == null) throw new Error("aircraft spec is required ('all' or a list of ids/names)");
    var entries = [];
    if (Array.isArray(spec)) {
      for (var i = 0; i < spec.length; i++) {
        var item = spec[i];
        if (item && typeof item === "object") {
          entries.push({ id: Number(item.id), name: String(item.name || item.id) });
        } else {
          entries.push(item);
        }
      }
    } else {
      entries = String(spec)
        .split(",")
        .map(function (s) {
          return s.trim();
        })
        .filter(Boolean);
    }

    var allResolved = entries.length > 0;
    for (var e = 0; e < entries.length; e++) {
      if (typeof entries[e] === "string" || typeof entries[e] === "number") {
        allResolved = false;
        break;
      }
    }
    if (allResolved) {
      for (var r = 0; r < entries.length; r++) {
        if (!Number.isFinite(entries[r].id)) throw new Error("invalid aircraft entry: " + JSON.stringify(entries[r]));
      }
      return entries;
    }

    var wantsAll = entries.some(function (x) {
      return String(x).toLowerCase() === "all";
    });
    var official = listAircraft(deps);
    if (wantsAll) {
      if (!official.length) throw new Error("aircraft spec 'all' needs an enumerable official list");
      return official;
    }

    var resolved = [];
    var missing = [];
    for (var k = 0; k < entries.length; k++) {
      var raw = String(entries[k]);
      var asNum = Number(raw);
      var hit = null;
      if (Number.isFinite(asNum) && raw.trim() !== "") {
        for (var j = 0; j < official.length; j++) {
          if (official[j].id === asNum) {
            hit = official[j];
            break;
          }
        }
        if (!hit) hit = { id: asNum, name: raw };
      } else {
        var needle = normName(raw);
        for (var m = 0; m < official.length; m++) {
          if (needle && normName(official[m].name).indexOf(needle) !== -1) {
            hit = official[m];
            break;
          }
        }
      }
      if (hit) resolved.push(hit);
      else missing.push(raw);
    }
    if (missing.length) {
      throw new Error("unknown aircraft: " + missing.join(", ") + " — use IDs or name fragments present in the official list");
    }
    return resolved;
  }

  // ------------------------------------------------------------------
  // Aircraft switching
  // ------------------------------------------------------------------

  function switchAircraft(id, geofs, options) {
    options = options || {};
    var inst = geofs && geofs.aircraft && geofs.aircraft.instance;
    var current = inst ? Number(inst.id) : NaN;
    if (current === id) return Promise.resolve(false);
    if (!geofs) return Promise.reject(new Error("GeoFS engine not available"));
    var loadRequest;
    if (typeof geofs.setAircraft === "function") {
      loadRequest = geofs.setAircraft(id);
    } else if (geofs.aircraft && typeof geofs.aircraft.loadAircraft === "function") {
      loadRequest = geofs.aircraft.loadAircraft(id);
    } else if (inst && typeof inst.change === "function") {
      loadRequest = inst.change(id);
    } else {
      return Promise.reject(new Error("no supported aircraft loader (geofs.setAircraft / aircraft.loadAircraft / instance.change)"));
    }
    if (loadRequest === false) return Promise.reject(new Error("GeoFS rejected aircraft " + id));
    // Some GeoFS builds return a promise that never settles — watch the instance.
    return waitFor(
      function () {
        var cur = geofs.aircraft && geofs.aircraft.instance;
        return cur && Number(cur.id) === id;
      },
      options.switchWaitMs || 20000,
      200
    ).then(function () {
      return true;
    });
  }

  // ------------------------------------------------------------------
  // Checks (each: { check, status, errors, notes })
  // ------------------------------------------------------------------

  function result(check, status, errors, notes) {
    return { check: check, status: status, errors: errors || [], notes: notes || [] };
  }

  function checkSwitch(entry, geofs) {
    var inst = geofs && geofs.aircraft && geofs.aircraft.instance;
    if (!inst || Number(inst.id) !== entry.id) {
      return result("switch", "fail", ["aircraft " + entry.id + " not loaded (instance id " + (inst && inst.id) + ")"]);
    }
    var name = (inst.aircraftRecord && inst.aircraftRecord.name) || entry.name || String(entry.id);
    return result("switch", "pass", [], ["loaded as \"" + name + "\""]);
  }

  function checkDefinitions(entry, fa) {
    var cfg = fa.core.modules.get("aircraft-config");
    if (!cfg || typeof cfg.getState !== "function") {
      return result("definitions", "fail", ["aircraft-config module or getState() missing"]);
    }
    var st = cfg.getState();
    if (String(st.capturedAircraftId) !== String(entry.id)) {
      return result("definitions", "fail", [
        "pristine setup captured for aircraft " + st.capturedAircraftId + ", not " + entry.id + " (did not reload on switch)",
      ]);
    }
    var props = Number(st.definitionCount) || 0;
    var engines = Number(st.engineCount) || 0;
    if (props + engines < 1) {
      return result("definitions", "fail", ["no definition properties or engines captured for aircraft " + entry.id]);
    }
    return result("definitions", "pass", [], [props + " definition props, " + engines + " engines"]);
  }

  function checkFuel(entry, fa) {
    var fuel = fa.core.modules.get("fuel");
    if (!fuel || typeof fuel.getState !== "function") {
      return result("fuel", "fail", ["fuel module or getState() missing"]);
    }
    if (!fa.core.modules.isEnabled("fuel")) {
      return result("fuel", "skip", [], ["fuel module disabled"]);
    }
    var st = fuel.getState();
    var errors = [];
    if (!st.isActive) errors.push("fuel engine not active");
    if (Number(st.currentAircraftId) !== entry.id) {
      errors.push("fuel bound to aircraft " + st.currentAircraftId + ", not " + entry.id + " (did not rebind on switch)");
    }
    if (!(Number(st.currentFuelGal) >= 0)) errors.push("current fuel not readable (" + st.currentFuelGal + ")");
    if (!(Number(st.fuelPercentage) >= 0)) errors.push("fuel percentage not readable (" + st.fuelPercentage + ")");
    if (errors.length) return result("fuel", "fail", errors);
    return result("fuel", "pass", [], [
      st.fuelPercentage + "% (" + st.currentFuelGal + " gal), ticks " + st.ticksHandled,
    ]);
  }

  function checkInstruments(entry, geofs, fa, options) {
    var deps = (options && options.deps) || defaultDeps();
    var win = deps.win || (typeof window !== "undefined" ? window : {});
    var errors = [];
    var notes = [];
    var fuelOn = fa.core.modules.isEnabled("fuel");

    // Source of truth: our own InstrumentManager (exposed as
    // __efiInstrumentManager). Fall back to the GeoFS cockpit instrument list
    // (window.instruments.list is the global our engine binds to) and finally
    // to the rendered DOM.
    var mgr = win.__efiInstrumentManager;
    var gaugeActive = null;
    var gaugeAttached = null;
    if (mgr && typeof mgr.getActiveInstruments === "function") {
      var snap = mgr.getActiveInstruments();
      for (var s = 0; s < snap.length; s++) {
        if (snap[s].name === "efiFuelGauge") {
          gaugeActive = !!snap[s].isActive;
          gaugeAttached = !!snap[s].attached;
        }
      }
    } else if (mgr && typeof mgr.isActive === "function") {
      gaugeActive = !!mgr.isActive("efiFuelGauge");
    }
    var list = (win.instruments && win.instruments.list) || (geofs && geofs.instruments && geofs.instruments.list) || {};
    var names = Object.keys(list);
    if (gaugeActive === null) gaugeActive = names.indexOf("efiFuelGauge") !== -1;
    if (!gaugeActive && deps.document && typeof deps.document.querySelector === "function") {
      var el = deps.document.querySelector('[data-instrument="efiFuelGauge"]');
      if (el) {
        gaugeActive = true;
        notes.push("gauge present in DOM only");
      }
    }
    if (fuelOn && gaugeActive && gaugeAttached === false) {
      // registered but its DOM died with a cockpit rebuild — exactly the
      // "invisible until toggled" failure this matrix must catch.
      errors.push("efiFuelGauge registered but detached from the cockpit DOM (aircraft switch left a dead indicator)");
    } else if (fuelOn && !gaugeActive) {
      errors.push("efiFuelGauge not attached on this airframe (instrument list: " + names.join(", ") + ")");
    }
    if (names.indexOf("efi-radar") !== -1) notes.push("efi-radar attached");
    if (errors.length) return result("instruments", "fail", errors, notes);
    notes.push(names.length + " instruments in cockpit list");
    return result("instruments", "pass", [], notes);
  }

  function checkCareer(entry, fa, options) {
    var career = fa.core.modules.get("career");
    if (!career || typeof career.getState !== "function") {
      return result("career", "fail", ["career module or getState() missing"]);
    }
    if (!fa.core.modules.isEnabled("career")) {
      return result("career", "skip", [], ["career module disabled"]);
    }
    var bus = fa.core.eventBus;
    var s0 = career.getState();
    if (typeof s0.flightState !== "string") {
      return result("career", "fail", ["career flight state not readable"]);
    }
    var stepWait = (options && options.stepWaitMs) || 50;
    var ticks = (options && options.careerTicks) || 3;
    var seq = Promise.resolve();
    for (var i = 0; i < ticks; i++) {
      (function (idx) {
        seq = seq.then(function () {
          bus.emit("flight:tick", {
            deltaTime: 0.5,
            kias: 130,
            altitudeFt: 3000 + idx * 100,
            verticalSpeedFpm: 900,
            gForce: 1,
            groundContact: false,
            lla: [41.25, 29, 900],
          });
          return sleep(stepWait);
        });
      })(i);
    }
    return seq.then(function () {
      var s1 = career.getState();
      var advanced = !!s1.isAirborne || (s1.flightState !== "PARKED" && s1.flightState !== "TAXI");
      var note = "state " + s0.flightState + " → " + s1.flightState + (s1.isAirborne ? " (airborne)" : "");
      if (!advanced) {
        // A tick can be lost to event churn right after a heavy switch — one
        // authoritative tick retries the transition before failing the check.
        bus.emit("flight:tick", {
          deltaTime: 1,
          kias: 130,
          altitudeFt: 3000,
          verticalSpeedFpm: 900,
          gForce: 1,
          groundContact: false,
          lla: [41.25, 29, 900],
        });
        s1 = career.getState();
        advanced = !!s1.isAirborne || (s1.flightState !== "PARKED" && s1.flightState !== "TAXI");
        note += " | retried → " + s1.flightState + (s1.isAirborne ? " (airborne)" : "");
      }
      if (!advanced) {
        return result("career", "fail", ["flight state machine did not react to airborne ticks on this airframe (still " + s1.flightState + ")"], [note]);
      }
      return result("career", "pass", [], [note]);
    });
  }

  // ------------------------------------------------------------------
  // Per-aircraft run
  // ------------------------------------------------------------------

  function summarizeChecks(checks) {
    var errors = [];
    var notes = [];
    for (var i = 0; i < checks.length; i++) {
      for (var e = 0; e < checks[i].errors.length; e++) errors.push(checks[i].check + ": " + checks[i].errors[e]);
      for (var n = 0; n < checks[i].notes.length; n++) notes.push(checks[i].check + ": " + checks[i].notes[n]);
    }
    return { errors: errors, notes: notes };
  }

  function runOne(entry, options, onResult) {
    options = options || {};
    var deps = options.deps || defaultDeps();
    /* deps is used by the switch-wait chain below */
    var geofs = deps.geofs;
    var fa = deps.fa;
    if (!fa || !fa.core) return Promise.reject(new Error("flightAssistant namespace not available"));
    var checks = [];
    var moduleErrors = [];
    var bus = fa.core.eventBus;
    var offErr =
      bus && typeof bus.on === "function"
        ? bus.on("module:error", function (err) {
            moduleErrors.push(err && err.message ? err.message : String(err));
          })
        : null;

    var flow = switchAircraft(entry.id, geofs, options)
      .then(function (switched) {
        if (switched) {
          // The adapter polls ~1s and the config module re-captures on
          // aircraft:changed — give that pipeline a bounded moment.
          return waitFor(
            function () {
              var cfg = fa.core.modules.get("aircraft-config");
              var st = cfg && typeof cfg.getState === "function" ? cfg.getState() : null;
              return st && String(st.capturedAircraftId) === String(entry.id);
            },
            options.rebindWaitMs || 8000,
            200
          ).catch(function () {
            /* the definitions check reports the stale capture */
          }).then(function () {
            // FuelEngine re-initializes a beat after the switch — wait for the
            // rebind (bounded) so the fuel check judges the steady state; a
            // module that never rebinds still fails the fuel check.
            return waitFor(
              function () {
                if (!fa.core.modules.isEnabled("fuel")) return true;
                var fuel = fa.core.modules.get("fuel");
                var st = fuel && typeof fuel.getState === "function" ? fuel.getState() : null;
                // Steady state = id bound AND numbers finite: the id matches
                // immediately but the deferred initialize() is what computes
                // the tank figures — judging mid-init read the NaN window.
                return (
                  !st ||
                  (Number(st.currentAircraftId) === entry.id &&
                    Number.isFinite(st.currentFuelGal) &&
                    Number.isFinite(st.fuelPercentage))
                );
              },
              options.fuelRebindWaitMs || 5000,
              200
            ).catch(function () {});
          }).then(function () {
            // Instruments re-attach asynchronously after the cockpit rebuild —
            // wait for the steady state; a genuinely broken re-attach still
            // times out and the instruments check reports the detachment.
            return waitFor(
              function () {
                var mgr = deps.win && deps.win.__efiInstrumentManager;
                if (!mgr || typeof mgr.getActiveInstruments !== "function") return true;
                var snap = mgr.getActiveInstruments();
                for (var i = 0; i < snap.length; i++) {
                  if (snap[i].name === "efiFuelGauge") return !!snap[i].attached;
                }
                return true;
              },
              options.instrumentsWaitMs || 5000,
              200
            ).catch(function () {});
          });
        }
        return null;
      })
      .then(function () {
        checks.push(checkSwitch(entry, geofs));
        checks.push(checkDefinitions(entry, fa));
        checks.push(checkFuel(entry, fa));
        checks.push(checkInstruments(entry, geofs, fa, options));
        return checkCareer(entry, fa, options);
      })
      .then(function (careerResult) {
        checks.push(careerResult);
      })
      .catch(function (err) {
        checks.push(result("switch", "fail", [String(err && err.message ? err.message : err)]));
      })
      .then(function () {
        if (typeof offErr === "function") offErr();
        if (moduleErrors.length) {
          checks.push(result("module-errors", "fail", moduleErrors));
        } else {
          checks.push(result("module-errors", "pass"));
        }
        var status = "pass";
        for (var i = 0; i < checks.length; i++) {
          if (checks[i].status === "fail") status = "fail";
          else if (checks[i].status === "skip" && status === "pass") status = "warn";
        }
        var agg = summarizeChecks(checks);
        var out = {
          id: entry.id,
          name: entry.name,
          status: status,
          checks: checks,
          errors: agg.errors,
          notes: agg.notes,
        };
        if (typeof onResult === "function") onResult(out);
        return out;
      });

    return flow;
  }

  // ------------------------------------------------------------------
  // Public API
  // ------------------------------------------------------------------

  function summarizeReport(report) {
    var summary = { pass: 0, warn: 0, fail: 0, skip: 0, total: 0 };
    var results = (report && (report.results || report.aircraft)) || [];
    for (var i = 0; i < results.length; i++) {
      if (summary[results[i].status] !== undefined) summary[results[i].status]++;
      summary.total++;
    }
    return summary;
  }

  async function run(options) {
    options = options || {};
    var deps = options.deps || defaultDeps();
    var targets = resolveAircraft(options.aircraft, deps);
    var report = {
      version: VERSION,
      startedAt: new Date().toISOString(),
      finishedAt: null,
      results: [],
      summary: { pass: 0, warn: 0, fail: 0, skip: 0, total: 0 },
    };
    for (var i = 0; i < targets.length; i++) {
      var res = await runOne(targets[i], options, options.onResult);
      report.results.push(res);
    }
    report.finishedAt = new Date().toISOString();
    report.summary = summarizeReport(report);
    return report;
  }

  return {
    VERSION: VERSION,
    listAircraft: listAircraft,
    resolveAircraft: resolveAircraft,
    switchAircraft: switchAircraft,
    checkSwitch: checkSwitch,
    checkDefinitions: checkDefinitions,
    checkFuel: checkFuel,
    checkInstruments: checkInstruments,
    checkCareer: checkCareer,
    runOne: runOne,
    run: run,
    summarizeReport: summarizeReport,
  };
});
