/**
 * GeoFS Live Dummy — a REAL test client that connects to a live GeoFS session
 * and dynamically runs the geofs-efi module test kit (and optionally the AI
 * Test Pilot scenarios) against it.
 *
 * Unlike pasting scripts into the console, this is an external dummy that
 * attaches to the actual simulator page over the Chrome DevTools Protocol and
 * drives the whole test cycle: inject the built userscript, wait for the
 * extension to boot, run the dynamic module tests, capture screenshots and
 * download the machine-readable report.
 *
 * Connection modes:
 *   --attach 127.0.0.1:9222   attach to a running Chrome/Edge started with
 *                             --remote-debugging-port=9222 (default)
 *   --url geo-fs.com          tab URL pattern to attach to (default "geo-fs.com")
 *   --open <full-url>         open the URL in a new tab of the attached browser
 *   --launch <chromium>|auto  spawn a Chromium-family binary yourself (headless
 *                             unless --headed); "auto" finds Brave/Chrome/Edge;
 *                             opens the official GeoFS v4 unless --open is set
 *   --headed                  with --launch: show the browser window (default is
 *                             headless — no window needs to be opened)
 *   --sound                   let the launched browser play audio (default muted)
 *   --verbose                 forward ALL page console output to the terminal
 *   --user-agent <ua> | --ua  custom User-Agent for the test browser (browser
 *                             launch flag + CDP Emulation override; env
 *                             LIVE_DUMMY_UA also works). Automated runners
 *                             should identify themselves honestly.
 *                             (default: errors/warnings plus [EFI:] logs)
 *   --force-extension         always inject dist/index.user.js even when an
 *                             up-to-date extension is already installed
 *   --mock                    serve scripts/mock/mock-geofs.html locally and run
 *                             against it (offline smoke target)
 *   --serve-only              only serve the mock page (manual use)
 *   --allow-ads               do NOT block third-party ads (default: ads are
 *                             blocked at the network level via CDP and purged
 *                             from the DOM, so frame captures/screenshots show
 *                             only the simulator — needed for clean artifacts)
 *
 * Other flags:
 *   --with-pilot              also run GeoFSTestPilot scenarios (quick mode)
 *   --aircraft <spec>         run the aircraft matrix (this extension's career,
 *                             fuel, instruments and definitions checks) across
 *                             aircraft: 'all' (every official aircraft — community
 *                             models are excluded) or a comma list of ids/names
 *                             (e.g. 1,2,3 or cub,f16)
 *   --out <dir>               artifact directory (default artifacts/live-dummy/<ts>)
 *
 * Injection waits for the GeoFS full-ready signal (never over the loading
 * screen). Every module test and pilot scenario runs in its own evaluate (isolated), so
 * one slow entry cannot take down the rest; each result is printed to the
 * terminal as it lands. Artifacts (report.json + frame.png screenshot) are
 * written on EVERY run — including failed ones, keeping the partial results.
 *   --timeout <ms>            overall budget; the run skips what remains and
 *                             still writes artifacts (default 1200000)
 *   --dry-run                 validate files/plan without connecting
 *
 * Zero npm dependencies (Node >= 22). Exit code 1 when any module test fails.
 */
import { readFileSync, existsSync, mkdirSync, writeFileSync, mkdtempSync } from "node:fs";
import { spawn } from "node:child_process";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join, resolve, dirname, extname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");

// ---------------------------------------------------------------------
// Pure helpers (unit-tested in src/test/LiveDummy.test.ts)
// ---------------------------------------------------------------------

export function parseArgs(argv) {
  const opts = {
    attach: "127.0.0.1:9222",
    url: "geo-fs.com",
    open: null,
    launch: null,
    forceExtension: false,
    mock: false,
    serveOnly: false,
    withPilot: false,
    out: null,
    timeout: 1200000,
    dryRun: false,
    screenshot: true,
    headed: false,
    sound: false,
    verbose: false,
    aircraft: null,
    only: null,
    skip: null,
    userAgent: null,
    allowAds: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    switch (a) {
      case "--attach": opts.attach = next(); break;
      case "--url": opts.url = next(); break;
      case "--open": opts.open = next(); break;
      case "--launch": {
        const v = argv[i + 1] && !argv[i + 1].startsWith("--") ? next() : "auto";
        opts.launch = v;
        break;
      }
      case "--force-extension": opts.forceExtension = true; break;
      case "--mock": opts.mock = true; break;
      case "--serve-only": opts.serveOnly = true; opts.mock = true; break;
      case "--with-pilot": opts.withPilot = true; break;
      case "--out": opts.out = next(); break;
      case "--timeout": opts.timeout = Number(next()) || opts.timeout; break;
      case "--dry-run": opts.dryRun = true; break;
      case "--no-screenshot": opts.screenshot = false; break;
      case "--headed": opts.headed = true; break;
      case "--sound": opts.sound = true; break;
      case "--ui": opts.ui = true; break;
      case "--verbose": opts.verbose = true; break;
      case "--aircraft": opts.aircraft = next(); break;
      case "--only": opts.only = next(); break;
      case "--skip": opts.skip = next(); break;
      case "--user-agent":
      case "--ua": opts.userAgent = next(); break;
      case "--allow-ads": opts.allowAds = true; break;
      default:
        if (a.startsWith("--")) throw new Error("unknown flag: " + a);
    }
  }
  return opts;
}

export function pickTarget(targets, urlPattern) {
  const pages = (targets || []).filter((t) => t && t.type === "page" && t.webSocketDebuggerUrl);
  const matches = pages.filter((t) => String(t.url || "").includes(urlPattern));
  return matches[0] || null;
}

export function buildInjectionPlan(options) {
  const opts = options || {};
  const plan = [{ name: "prologue", source: "inline" }];
  if (opts.injectExtension !== false) {
    plan.push({ name: "geofs-efi userscript", source: "file", path: "dist/index.user.js" });
  }
  plan.push({ name: "module tests", source: "file", path: "scripts/geofs-module-tests.js" });
  if (opts.withPilot) plan.push({ name: "test pilot", source: "file", path: "scripts/geofs-test-pilot.js" });
  if (opts.withMatrix) plan.push({ name: "aircraft matrix", source: "file", path: "scripts/geofs-aircraft-matrix.js" });
  return plan;
}

/**
 * Locate a Chromium-family browser (Brave, Chrome, Edge, Chromium) on the
 * current OS so `--launch auto` needs no manual path. Pure and injectable.
 */
export function findBrowserPath({ platform, env, existsSync }) {
  // An explicit override wins over every platform guess: CI runners and
  // containers often ship a browser in a non-standard place (or none at all
  // and a self-extracted one under /tmp).
  const override = env.EFI_BROWSER_PATH || env.CHROME_PATH || env.CHROMIUM_PATH;
  if (override && existsSync(override)) return override;
  const pf = env.PROGRAMFILES || "C:\\Program Files";
  const pf86 = env["PROGRAMFILES(X86)"] || "C:\\Program Files (x86)";
  const local = env.LOCALAPPDATA || "";
  const candidates =
    platform === "win32"
      ? [
          `${pf}\\BraveSoftware\\Brave-Browser\\Application\\brave.exe`,
          `${pf86}\\BraveSoftware\\Brave-Browser\\Application\\brave.exe`,
          local ? `${local}\\BraveSoftware\\Brave-Browser\\Application\\brave.exe` : null,
          `${pf}\\Google\\Chrome\\Application\\chrome.exe`,
          `${pf86}\\Google\\Chrome\\Application\\chrome.exe`,
          local ? `${local}\\Google\\Chrome\\Application\\chrome.exe` : null,
          `${pf86}\\Microsoft\\Edge\\Application\\msedge.exe`,
          `${pf}\\Microsoft\\Edge\\Application\\msedge.exe`,
        ]
      : platform === "darwin"
        ? [
            "/Applications/Brave Browser.app/Contents/MacOS/Brave Browser",
            "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
            "/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge",
            "/Applications/Chromium.app/Contents/MacOS/Chromium",
          ]
        : [
            "/usr/bin/brave-browser",
            "/usr/bin/brave",
            "/usr/bin/google-chrome",
            "/usr/bin/chromium",
            "/usr/bin/chromium-browser",
            "/usr/bin/microsoft-edge",
            "/snap/bin/chromium",
          ];
  for (const path of candidates) {
    if (path && existsSync(path)) return path;
  }
  return null;
}

/**
 * Filter test/scenario ids by --only/--skip comma lists (pure, unit-tested).
 * main() reports the combined miss when --only matches nothing at all.
 */
export function filterIds(ids, only, skip, what) {
  const split = (s) =>
    String(s)
      .split(",")
      .map((x) => x.trim())
      .filter(Boolean);
  const onlySet = only ? split(only) : null;
  const skipSet = skip ? split(skip) : [];
  return ids.filter((id) => (!onlySet || onlySet.indexOf(id) !== -1) && skipSet.indexOf(id) === -1);
}

export function summarizeReport(report) {
  const summary = { pass: 0, warn: 0, fail: 0, skip: 0, total: 0 };
  const results = (report && (report.results || report.scenarios)) || [];
  for (const r of results) {
    if (summary[r.status] !== undefined) summary[r.status]++;
    summary.total++;
  }
  return summary;
}

// Lower GeoFS's rendering quality for test runs: full-quality tiles and
// textures burst the renderer (software GL on CI) and the page dies after
// heavy teleports. Live runs default to no sound/visuals anyway.
const LOW_GRAPHICS = `(() => {
  try {
    const g = window.geofs;
    if (!g) return;
    if (g.preferences && g.preferences.graphics) {
      g.preferences.graphics.quality = 0;
      if ("shadowQuality" in g.preferences.graphics) g.preferences.graphics.shadowQuality = 0;
    }
    if (g.api && typeof g.api.renderingQuality === "function") g.api.renderingQuality(1, true);
    console.info("[EFI:dummy] rendering quality lowered for the test run");
  } catch (e) {
    console.info("[EFI:dummy] could not lower rendering quality: " + e.message);
  }
})();

// Freeze scene rendering entirely for test runs: a software-GL render of a
// freshly-loaded tile batch blocks the main thread for minutes (the page
// stops running timers and every later Runtime.evaluate times out). Tests
// exercise extension logic and telemetry, not imagery — tiles still load
// asynchronously (terrain sampling keeps working), they are never painted.
(() => {
  try {
    const g = window.geofs;
    const scene = g && g.api && g.api.viewer && g.api.viewer.scene;
    if (!scene) return;
    window.__efiNoRender = true;
    scene.requestRenderMode = true;
    scene.maximumRenderTimeChange = Infinity;
    if (scene.globe && "tileCacheSize" in scene.globe) scene.globe.tileCacheSize = 8;
    // Airtight: Cesium's change-driven auto-renders call scene.requestRender
    // internally — a no-op keeps marker/label updates from starting storms.
    scene.requestRender = function () {};
    console.info("[EFI:dummy] scene rendering frozen for the test run (requestRender disabled)");
  } catch (e) {
    console.info("[EFI:dummy] could not freeze scene rendering: " + e.message);
  }
})();

// Disable GeoFS's trees/buildings 3D-tile systems: their per-frame update()
// loads and processes big tile batches around the aircraft after every
// teleport, and the processing blocks the main thread for minutes (the page
// stops answering entirely — timers and Runtime.evaluate both stall).
(() => {
  try {
    const g = window.geofs;
    if (!g) return;
    if (g.preferences && g.preferences.graphics && "buildings" in g.preferences.graphics) {
      g.preferences.graphics.buildings = false;
    }
    if (g.api && typeof g.api.setBuildings === "function") g.api.setBuildings(false);
    for (const ns of [g.trees, g.buildings]) {
      if (!ns) continue;
      try { if (typeof ns.destroy === "function") ns.destroy(); } catch (e) {}
      if (typeof ns.update === "function") ns.update = function () {};
      if (typeof ns.updateScreenSpaceError === "function") ns.updateScreenSpaceError = function () {};
      if (typeof ns.addTrees3DTiles === "function") ns.addTrees3DTiles = function () { return Promise.resolve(); };
    }
    console.info("[EFI:dummy] trees/buildings 3D tiles disabled for the test run");
  } catch (e) {
    console.info("[EFI:dummy] could not disable trees/buildings: " + e.message);
  }
})();

// Pause the GeoFS simulation for test runs: the live sim's per-frame physics
// queries terrain heights, which loads and processes new terrain regions
// synchronously after every teleport and blocks the page for good. The test
// suite drives everything through synthetic ticks, so the sim can stay paused.
(() => {
  try {
    const g = window.geofs;
    if (!g) return;
    if (typeof g.pause === "function") g.pause(true);
    else if (typeof g.pause === "boolean") g.pause = true;
    else if (typeof g.paused === "boolean") g.paused = true;
    if ("userPause" in g) g.userPause = true;
    if ("absolutePause" in g) g.absolutePause = true;
    console.info("[EFI:dummy] GeoFS simulation paused for the test run");
  } catch (e) {
    console.info("[EFI:dummy] could not pause the GeoFS simulation: " + e.message);
  }
})();`;

const PROLOGUE = `(() => {
  window.unsafeWindow = window.unsafeWindow || window;
  // Act as a minimal userscript manager host: the extension legitimately
  // expects GM.getValue/setValue/deleteValue from Tampermonkey et al. Storage
  // falls back to memory when the page denies localStorage (Brave shields and
  // similar protections throw SecurityError there).
  try {
    if (typeof GM === "undefined" || typeof GM.getValue !== "function") {
      let backing;
      try {
        backing = window.localStorage;
        void backing.length;
      } catch (e) {
        const mem = new Map();
        backing = {
          getItem: (k) => (mem.has(k) ? mem.get(k) : null),
          setItem: (k, v) => mem.set(k, String(v)),
          removeItem: (k) => mem.delete(k),
          key: (i) => Array.from(mem.keys())[i] ?? null,
          get length() { return mem.size; },
        };
      }
      const gmShim = {
        getValue: async (k, d) => {
          const raw = backing.getItem("gm::" + k);
          return raw === null ? d : JSON.parse(raw);
        },
        setValue: async (k, v) => {
          backing.setItem("gm::" + k, JSON.stringify(v));
        },
        deleteValue: async (k) => {
          backing.removeItem("gm::" + k);
        },
        listValues: async () => {
          const out = [];
          for (let i = 0; i < backing.length; i++) {
            const k = backing.key(i);
            if (k && k.indexOf("gm::") === 0) out.push(k.slice(4));
          }
          return out;
        },
      };
      window.GM = Object.assign(typeof GM === "undefined" ? {} : GM, gmShim);
    }
  } catch (e) {
    // never break the host page
  }
  window.__GEOFS_MODULE_TESTS_NO_AUTORUN__ = true;
  window.__GEOFS_TEST_PILOT_NO_AUTORUN__ = true;
  return true;
})()`;

// ---------------------------------------------------------------------
// Minimal CDP client over Node's built-in WebSocket
// ---------------------------------------------------------------------

function createCdpClient(wsUrl, onNotification) {
  const ws = new WebSocket(wsUrl);
  let nextId = 0;
  const pending = new Map();
  const ready = new Promise((resolvePromise, rejectPromise) => {
    ws.addEventListener("open", () => resolvePromise());
    ws.addEventListener("error", (e) => rejectPromise(new Error("CDP socket error: " + (e.message || e))));
  });
  ws.addEventListener("message", (ev) => {
    let msg;
    try {
      msg = JSON.parse(String(ev.data));
    } catch {
      return;
    }
    if (msg.id && pending.has(msg.id)) {
      pending.get(msg.id)(msg);
      pending.delete(msg.id);
    } else if (msg.method && typeof onNotification === "function") {
      try {
        onNotification(msg);
      } catch {}
    }
  });
  async function send(method, params = {}, sessionId, timeoutMs = 60000) {
    await ready;
    const id = ++nextId;
    return new Promise((resolvePromise, rejectPromise) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        rejectPromise(new Error("CDP timeout: " + method + " (" + timeoutMs + "ms)"));
      }, timeoutMs);
      pending.set(id, (msg) => {
        clearTimeout(timer);
        if (msg.error) rejectPromise(new Error(method + ": " + msg.error.message));
        else resolvePromise(msg.result || {});
      });
      ws.send(JSON.stringify({ id, method, params, sessionId }));
    });
  }
  return { send, close: () => ws.close() };
}

async function evaluate(cdp, sessionId, expression, { awaitPromise = false, timeoutMs = 60000 } = {}) {
  const res = await cdp.send(
    "Runtime.evaluate",
    { expression, awaitPromise, returnByValue: true, userGesture: true },
    sessionId,
    timeoutMs
  );
  if (res.exceptionDetails) {
    const desc =
      (res.exceptionDetails.exception && res.exceptionDetails.exception.description) ||
      res.exceptionDetails.text ||
      "evaluate failed";
    throw new Error(desc);
  }
  return res.result ? res.result.value : undefined;
}

// Run one module test or pilot scenario in its own evaluate so a slow or hung
// entry can never take the remaining entries down with it. Returns a result
// entry shaped like the kits' own results; a timeout/error becomes a "fail"
// entry so it is kept in the report and printed like any other result.
async function runOneEntry(cdp, sessionId, kit, label, id, prefix, budgetMs = 90000, isRetry = false, force = false) {
  const cbName = label === "module-test" ? "onTest" : "onScenario";
  const pilotOpts = kit === "GeoFSTestPilot" ? "quick: true, frames: false," : "";
  if (!(await waitForPageTurn(cdp, sessionId, `${label} ${id}`, force))) {
    pageDead = true;
    artifactState.pageUnresponsive = true;
    log(`page unresponsive — skipping ${label} ${id} (run finishes with artifacts)`);
    return skipEntry(id, "page unresponsive before start (run finished with artifacts)");
  }
  consoleTail.push(`dummy: dispatching ${label} ${id} (budget ${budgetMs}ms)`);
  // Heartbeat probes while the scenario runs: a probe that answers means the
  // page is alive (the scenario's promise chain is stuck); a probe that does
  // not means the page main thread is blocked. Evidence lands in the tail.
  const heartbeat = setInterval(() => {
    Promise.race([
      evaluate(cdp, sessionId, "1", { timeoutMs: 5000 }).then(() => "ok"),
      new Promise((resolve) => setTimeout(() => resolve("blocked"), 5500)),
    ])
      .then((state) => consoleTail.push(`dummy: heartbeat ${label} ${id}: ${state}`))
      .catch(() => consoleTail.push(`dummy: heartbeat ${label} ${id}: blocked`));
  }, 30000);
  try {
    const rep = await evaluate(
      cdp,
      sessionId,
      `window.${kit}.run({
        only: [${JSON.stringify(id)}],
        ${pilotOpts}
        ${cbName}: function (result) {
          console.info("[EFI:dummy] ${label} ${prefix || ""}" + result.id + ": " + result.status +
            (result.errors && result.errors.length ? " — " + result.errors.join("; ") : "") +
            (result.notes && result.notes.length && result.status !== "pass" ? " — " + result.notes.join("; ") : ""));
        },
      })`,
      { awaitPromise: true, timeoutMs: budgetMs }
    );
    clearInterval(heartbeat);
    const results = (rep && (rep.results || rep.scenarios)) || [];
    return (
      results[0] || {
        id,
        title: id,
        status: "fail",
        errors: ["no result returned"],
        notes: [],
        warnings: [],
      }
    );
  } catch (e) {
    clearInterval(heartbeat);
    log(`${label} ${prefix || ""}${id}: fail — ${e.message}`);
    consoleTail.push(`dummy: ${label} ${id} failed: ${e.message}`);
    if (String(e.message).indexOf("CDP timeout") !== -1 && !pageDead) {
      // Transient host stalls (terrain-tile bursts / runway-collection rebuilds
      // after teleports) can block the page for minutes. Wait patiently for it
      // to answer again, then retry this entry once.
      if (!isRetry) {
        log(`waiting for the page to recover before retrying ${label} ${id}…`);
        for (let w = 0; w < 30; w++) {
          if (await probePageAlive(cdp, sessionId)) {
            log(`page recovered — retrying ${label} ${id}`);
            consoleTail.push(`dummy: page recovered — retrying ${label} ${id}`);
            return runOneEntry(cdp, sessionId, kit, label, id, prefix, budgetMs, true, force);
          }
          await new Promise((r) => setTimeout(r, 15000));
        }
      }
      if (!(await probePageAlive(cdp, sessionId))) {
        pageDead = true;
        artifactState.pageUnresponsive = true;
        log("page is unresponsive — skipping the remaining entries to finish with artifacts");
      }
    }
    return { id, title: id, status: "fail", errors: [e.message], notes: [], warnings: [] };
  }
}

// GeoFS exposes the aircraft instance while its loading screen is still up
// (isReady === false). Injecting and testing over the loading screen looks
// broken and races the terrain — wait for the full-ready signal first.
async function waitForSimReady(cdp, sessionId, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const st = await evaluate(
      cdp,
      sessionId,
      `({ ready: !!(window.geofs && window.geofs.aircraft && window.geofs.aircraft.instance), full: window.geofs ? window.geofs.isReady : null })`
    );
    if (st && st.ready && st.full !== false) {
      log(st.full === true ? "GeoFS fully ready" : "GeoFS has no isReady signal — proceeding");
      return;
    }
    if (Date.now() > deadline) {
      log("GeoFS still reports loading after 60s — continuing anyway");
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
}

// ---------------------------------------------------------------------
// Mock server (offline smoke target)
// ---------------------------------------------------------------------

function startMockServer() {
  return new Promise((resolvePromise) => {
    const server = createServer((req, res) => {
      const url = (req.url || "/").split("?")[0];
      const file = url === "/" ? "/mock-geofs.html" : url;
      const path = join(ROOT, "scripts", "mock", file.replace(/^\//, ""));
      if (!path.startsWith(join(ROOT, "scripts", "mock")) || !existsSync(path)) {
        res.writeHead(404).end("not found");
        return;
      }
      const types = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css" };
      res.writeHead(200, { "content-type": types[extname(path)] || "application/octet-stream" });
      res.end(readFileSync(path));
    });
    server.listen(0, "127.0.0.1", () => {
      resolvePromise({ server, url: `http://127.0.0.1:${server.address().port}/mock-geofs.html` });
    });
  });
}

// ---------------------------------------------------------------------
// Main flow
// ---------------------------------------------------------------------

function log(...args) {
  console.log("[live-dummy]", ...args);
}

// Shared artifact state so an interrupt (Ctrl+C) can still save whatever ran.
const artifactState = {
  outDir: null,
  failure: null,
  report: null,
  summary: null,
  pilotReport: null,
  aircraftMatrix: null,
  interrupted: false,
  pageUnresponsive: false,
};

// Ring buffer of page console output (always collected, even without
// --verbose): the report carries it so a wedge or failure can be diagnosed
// after the fact. Console events arrive via CDP independently of any pending
// Runtime.evaluate, so breadcrumbs logged just before a hang still survive.
const consoleTail = [];
const CONSOLE_TAIL_MAX = 200;

// A CDP timeout usually means the page's main thread is wedged. Probe cheaply
// and when it is, skip everything that remains so the run still finishes with
// full artifacts instead of burning one timeout budget per entry.
let pageDead = false;

// Heavy teleport scenarios run last: a spawn/teleport bursts terrain tiles and
// rebuilds GeoFS's runway collections and the host can stall for minutes
// afterwards — that stall must not eat the light scenarios.
const HEAVY_RANK = new Map([
  ["mission-transport-e2e", 1],
  ["scenario-launch", 2],
]);

// Ride out transient host stalls before dispatching work into the page: wait
// for a trivial probe to answer, then dispatch regardless — a queued evaluate
// still runs once the stall clears, and its own budget covers the wait.
async function waitForPageTurn(cdp, sessionId, label, force = false) {
  // A healthy page answers instantly (cost ≈ 0). A stalled page after a heavy
  // spawn/teleport can block for minutes — wait up to ~5 minutes for it to
  // come back before dispatching. With `force`, dispatch anyway: a queued
  // evaluate runs once the stall clears, and its budget must outlast the
  // stall (heavy entries get minutes-long budgets for exactly this reason).
  for (let attempt = 0; attempt < 20; attempt++) {
    if (pageDead) return false;
    if (await probePageAlive(cdp, sessionId)) return true;
    log(`page busy — waiting 15s before ${label} (probe ${attempt + 1}/20)`);
    await new Promise((r) => setTimeout(r, 15000));
  }
  if (force && !pageDead) {
    log(`page still busy before ${label} — dispatching anyway (the queued evaluate rides the stall out)`);
    return true;
  }
  return false;
}

async function probePageAlive(cdp, sessionId) {
  try {
    await evaluate(cdp, sessionId, "1 + 1", { timeoutMs: 4000 });
    return true;
  } catch {
    return false;
  }
}

function skipEntry(id, reason) {
  return { id, title: id, status: "skip", errors: [reason], notes: [], warnings: [] };
}

function skipReason() {
  return pageDead
    ? "page unresponsive — skipped after CDP timeout (run finished with artifacts)"
    : "overall run budget exhausted — skipped (--timeout)";
}

function writeArtifacts(opts, cdp, sessionId) {
  const st = artifactState;
  if (!st.outDir) return;
  try {
    mkdirSync(st.outDir, { recursive: true });
    writeFileSync(
      join(st.outDir, "report.json"),
      JSON.stringify(
        {
          when: new Date().toISOString(),
          interrupted: st.interrupted,
          pageUnresponsive: st.pageUnresponsive,
          error: st.failure ? st.failure.message : null,
          consoleTail: consoleTail.slice(-120),
          moduleTests: st.report,
          pilot: st.pilotReport,
          aircraftMatrix: st.aircraftMatrix,
        },
        null,
        2
      )
    );
    log("report saved:", join(st.outDir, "report.json"));
  } catch (e) {
    log("report write failed:", e.message);
  }
  if (cdp && sessionId && opts && opts.screenshot) {
    const snap = () => cdp.send("Page.captureScreenshot", { format: "png" }, sessionId);
    snap()
      .catch((e) => {
        log("screenshot failed (" + e.message + ") — retrying once…");
        return new Promise((r) => setTimeout(r, 600)).then(snap);
      })
      .then((shot) => {
        if (shot && shot.data) {
          writeFileSync(join(st.outDir, "frame.png"), Buffer.from(shot.data, "base64"));
          log("screenshot saved");
        }
      })
      .catch((e) => log("screenshot failed:", e.message));
  }
  log("artifacts:", st.outDir);
}

async function waitForPageLoad(cdp, sessionId, timeoutMs = 60000) {
  const deadline = Date.now() + timeoutMs;
  for (;;) {
    const state = await evaluate(
      cdp,
      sessionId,
      `({ readyState: document.readyState, url: location.href })`
    );
    if (state && state.readyState === "complete" && state.url && state.url !== "about:blank") {
      log("page loaded:", state.url);
      return;
    }
    if (Date.now() > deadline) {
      log(
        "page still reports readyState=" +
          (state && state.readyState) +
          " after " +
          timeoutMs +
          "ms — continuing anyway"
      );
      return;
    }
    await new Promise((r) => setTimeout(r, 500));
  }
}

async function waitForGeoFSRuntime(cdp, sessionId, timeoutMs = 90000) {
  const deadline = Date.now() + timeoutMs;
  let lastProgress = 0;
  for (;;) {
    const state = await evaluate(
      cdp,
      sessionId,
      `({ geofs: typeof window.geofs, url: location.href })`
    );
    if (state && state.geofs !== "undefined") {
      log("GeoFS runtime detected");
      return;
    }
    if (Date.now() > deadline) {
      throw new Error(
        "GeoFS runtime (window.geofs) did not appear within " +
          timeoutMs +
          "ms on " +
          (state && state.url) +
          ".\nThe tab must show the simulator (https://www.geo-fs.com or https://beta.geo-fs.com).\n" +
          "Use --open <url> to point at the right page, --headed to watch the launch, or attach mode (see the file header)."
      );
    }
    if (Date.now() - lastProgress > 15000) {
      lastProgress = Date.now();
      log("waiting for the GeoFS runtime…", JSON.stringify(state));
    }
    await new Promise((r) => setTimeout(r, 500));
  }
}

// Forward interesting page console output and exceptions to the terminal so
// live runs are visible (the extension logs with an [EFI:...] prefix).
function makeConsoleForwarder(verbose) {
  return (msg) => {
    if (msg.method === "Runtime.consoleAPICalled") {
      const type = msg.params.type;
      const text = (msg.params.args || [])
        .map((a) => (a.value !== undefined ? String(a.value) : a.description || ""))
        .filter((t) => !/^(color|font|background|text-|padding|margin|border)/.test(t))
        .join(" ")
        .replace(/%c/g, "");
      if (!text) return;
      consoleTail.push("console." + type + ": " + text);
      if (consoleTail.length > CONSOLE_TAIL_MAX) consoleTail.shift();
      if (verbose || type === "error" || type === "warn" || type === "assert" || /\[EFI:/.test(text)) {
        log("console." + type + ":", text);
      }
    } else if (msg.method === "Runtime.exceptionThrown") {
      const d = msg.params.exceptionDetails || {};
      const desc = (d.exception && d.exception.description) || d.text || "unknown page exception";
      log("page exception:", String(desc).split("\n").slice(0, 4).join(" | "));
      consoleTail.push("page exception: " + String(desc).split("\n").slice(0, 4).join(" | "));
      if (consoleTail.length > CONSOLE_TAIL_MAX) consoleTail.shift();
    }
  };
}

// ---------------------------------------------------------------------------
// Test-environment ad blocking
//
// The live dummy runs against the real GeoFS page, which serves third-party
// ads. Ad iframes/banners overlay the simulator and pollute frame captures
// and screenshots, making the artifacts hard to diagnose. Blocking has two
// layers:
//
//   1. AD_BLOCK_URLS — CDP Network.setBlockedURLs patterns, applied right
//      after attach. Stops ad requests at the network level for every request
//      type (scripts, iframes, images, xhr), in both launch and attach mode.
//
//   2. AD_BLOCK (below) — injected right after the page settles: purges ad
//      DOM that already loaded (or is same-origin), watches for late-injected
//      ad iframes/scripts via a MutationObserver, and short-circuits
//      fetch/XHR requests to ad domains as a final layer.
//
// Both layers are on by default; --allow-ads disables them for diagnosing
// ad-related page behavior.
export const AD_BLOCK_URLS = [
  "*googlesyndication*",
  "*doubleclick*",
  "*googletagservices*",
  "*adservice.google*",
  "*amazon-adsystem*",
  "*adnxs*",
  "*pubmatic*",
  "*rubiconproject*",
  "*openx.net*",
  "*scorecardresearch*",
  "*quantserve*",
  "*criteo*",
  "*taboola*",
  "*outbrain*",
];

export const AD_BLOCK = `(() => {
  try {
    const AD_DOMAINS = [
      "googlesyndication.com",
      "doubleclick.net",
      "googletagservices.com",
      "adservice.google.com",
      "amazon-adsystem.com",
      "adnxs.com",
      "pubmatic.com",
      "rubiconproject.com",
      "openx.net",
      "scorecardresearch.com",
      "quantserve.com",
      "criteo.com",
      "taboola.com",
      "outbrain.com",
    ];

    function isAdUrl(raw) {
      try {
        const u = new URL(raw, location.href);
        const h = u.hostname.toLowerCase();
        return AD_DOMAINS.some((d) => h === d || h.endsWith("." + d));
      } catch {
        return false;
      }
    }

    // Token-based ad-like detection: a clean token that is exactly "ad"/"ads"
    // or a known ad compound. "address"/"header" etc. never match.
    function adToken(tok) {
      if (/^(ad|ads)$/i.test(tok)) return true;
      return /^(advert|advertis|adbox|adbanner|adsbygoogle|adservice|adnxs|adsystem|adslot|adcontainer|adwrapper|advertising|adsterra|criteo|taboola|outbrain)/i.test(tok);
    }

    function adLike(el) {
      if (!el || el.nodeType !== 1) return false;
      const id = el.id || "";
      const cls = typeof el.className === "string" ? el.className : "";
      const tokens = (id + " " + cls).toLowerCase().split(/[\\s._:/-]+/);
      for (const t of tokens) {
        if (adToken(t)) return true;
      }
      const src = el.getAttribute("src") || "";
      if (src && (el.tagName === "IFRAME" || el.tagName === "SCRIPT" || el.tagName === "IMG") && isAdUrl(src)) {
        return true;
      }
      const dataSrc = el.getAttribute("data-src") || "";
      if (dataSrc && isAdUrl(dataSrc)) return true;
      return false;
    }

    let purged = 0;
    let blocked = 0;

    function purge(root) {
      if (!root) return;
      let targets = [];
      try {
        const walker = document.createTreeWalker(root, NodeFilter.SHOW_ELEMENT);
        let n;
        while ((n = walker.nextNode())) {
          if (adLike(n)) targets.push(n);
        }
      } catch {
        return;
      }
      for (const el of targets) {
        try {
          if (el.parentNode) {
            el.parentNode.removeChild(el);
            purged++;
          }
        } catch {}
      }
    }

    // Initial purge of ads that loaded before the blocker was injected.
    try {
      purge(document.body || document.documentElement);
    } catch {}

    // Final layer: short-circuit fetch/XHR requests to ad domains.
    try {
      const origFetch = window.fetch;
      if (typeof origFetch === "function") {
        window.fetch = function (input, init) {
          try {
            const u = typeof input === "string" ? input : (input && input.url) || "";
            if (u && isAdUrl(u)) {
              blocked++;
              return Promise.resolve(
                new Response("ad blocked by the test harness", { status: 403, statusText: "blocked" })
              );
            }
          } catch {}
          return origFetch.apply(this, arguments);
        };
      }
      const origOpen = XMLHttpRequest.prototype.open;
      XMLHttpRequest.prototype.open = function (method, url) {
        try {
          if (url && isAdUrl(url)) {
            blocked++;
            this.abort();
            return;
          }
        } catch {}
        return origOpen.apply(this, arguments);
      };
    } catch {}

    // Watch for late-injected ad iframes/scripts (ads often load after the
    // initial page settle). Removing nodes only produces removal mutations
    // (no addedNodes), so this observer loop terminates.
    let obs = null;
    try {
      obs = new MutationObserver((muts) => {
        for (const m of muts) {
          for (const node of m.addedNodes) {
            if (node.nodeType === 1) purge(node.parentNode || document.body);
          }
        }
      });
      if (document.documentElement) {
        obs.observe(document.documentElement, { childList: true, subtree: true });
      }
    } catch {}

    window.__efiAdBlock = {
      active: true,
      domains: AD_DOMAINS,
      status: () => ({ purged: purged, blockedRequests: blocked }),
      disconnect: () => {
        try {
          if (obs) obs.disconnect();
        } catch {}
      },
    };
    console.info(
      "[EFI:dummy] ad blocker active — " + AD_DOMAINS.length + " ad domains, " + purged + " element(s) purged"
    );
  } catch (e) {
    console.info("[EFI:dummy] ad blocker failed to install: " + (e && e.message));
  }
})();`;

const POPUP_SCAN = `(() => {
  const out = [];
  for (const el of document.querySelectorAll("div,section,aside")) {
    const cs = getComputedStyle(el);
    if (cs.display === "none" || cs.visibility === "hidden" || cs.opacity === "0") continue;
    if (cs.position !== "fixed" && cs.position !== "absolute") continue;
    const z = parseInt(cs.zIndex, 10) || 0;
    if (z < 1000) continue;
    const r = el.getBoundingClientRect();
    if (r.width < 220 || r.height < 100) continue;
    if (r.width > innerWidth * 0.95 && r.height > innerHeight * 0.95) continue;
    out.push({
      cls: String(el.className).slice(0, 90),
      id: el.id || "",
      text: (el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 70),
    });
    if (out.length >= 6) break;
  }
  return out;
})()`;

// First-run dialogs (welcome/news/consent) can cover the sim. Detect them,
// try a gentle Escape dismissal and log whatever remains — never block on it.
async function dismissPagePopups(cdp, sessionId) {
  let found = await evaluate(cdp, sessionId, POPUP_SCAN);
  if (!found || !found.length) return;
  log("page popup/dialog detected:", JSON.stringify(found));
  for (let i = 0; i < 2; i++) {
    await cdp.send(
      "Input.dispatchKeyEvent",
      { type: "keyDown", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 },
      sessionId
    );
    await cdp.send(
      "Input.dispatchKeyEvent",
      { type: "keyUp", key: "Escape", code: "Escape", windowsVirtualKeyCode: 27 },
      sessionId
    );
    await new Promise((r) => setTimeout(r, 500));
  }
  found = await evaluate(cdp, sessionId, POPUP_SCAN);
  if (found && found.length) {
    log("popup still present after Escape (continuing anyway):", JSON.stringify(found));
  } else {
    log("popup dismissed");
  }
}

async function waitForTarget(hostPort, urlPattern, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  let endpointSeen = false;
  for (;;) {
    try {
      const res = await fetch(`http://${hostPort}/json/list`);
      const targets = await res.json();
      endpointSeen = true;
      const target = pickTarget(targets, urlPattern);
      if (target) return target;
    } catch {
      /* browser not up yet */
    }
    if (Date.now() > deadline) {
      if (!endpointSeen) {
        throw new Error(
          `no DevTools endpoint at http://${hostPort} — the browser is not running with the debugging port.\n` +
            `Fix: close ALL browser windows (and background processes), then start it with e.g.\n` +
            `  brave.exe  --remote-debugging-port=9222 --user-data-dir=%LOCALAPPDATA%\\brave-cdp-profile\n` +
            `  chrome.exe --remote-debugging-port=9222 --user-data-dir=%LOCALAPPDATA%\\chrome-cdp-profile\n` +
            `(a separate --user-data-dir is required: Chromium 136+ blocks the debugging port on the default profile)\n` +
            `then open the GeoFS tab in that window and re-run. Alternatively let the dummy launch it:\n` +
            `  npm run live:dummy -- --launch "C:\\Program Files\\BraveSoftware\\Brave-Browser\\Application\\brave.exe" --headed\n` +
            `See AGENTS.md → Task playbooks → "Verify against the real simulator".`
        );
      }
      throw new Error(
        `browser is reachable at ${hostPort} but no tab matches "${urlPattern}".\n` +
          `Fix: open the GeoFS page (https://www.geo-fs.com/geofs.php?v=4)\n` +
          `in that browser window and wait until the aircraft loads, then re-run.`
      );
    }
    await new Promise((r) => setTimeout(r, 500));
  }
}

function validatePlan(plan) {
  const missing = [];
  for (const item of plan) {
    if (item.source === "file" && !existsSync(join(ROOT, item.path))) missing.push(item.path);
  }
  if (missing.length) {
    throw new Error(
      "missing files: " + missing.join(", ") + " — run `npm run build` for dist/index.user.js"
    );
  }
}

const EXTENSION_PROBE = `(() => {
  const fa = window.flightAssistant;
  return fa
    ? {
        version: fa.version || "unknown",
        ready: !!(fa.status && fa.status.ready),
        modern: typeof fa.captureTestFrame === "function",
        error: fa.status && fa.status.error ? String(fa.status.error) : null,
      }
    : null;
})()`;

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  if (!opts.userAgent && process.env.LIVE_DUMMY_UA) opts.userAgent = process.env.LIVE_DUMMY_UA;

  if (opts.dryRun) {
    const plan = buildInjectionPlan({
      withPilot: opts.withPilot,
      injectExtension: true,
    });
    validatePlan(plan);
    log(`injection plan: ${plan.map((p) => p.name).join(" → ")}`);
    log("dry-run ok: files present, plan valid");
    return 0;
  }

  let mockHandle = null;
  let attachHost = opts.attach;
  let child = null;

  // Artifacts dir is decided up-front so a Ctrl+C can still save partial
  // results from any point of the run (report.json + best-effort screenshot).
  artifactState.outDir = opts.out || join(ROOT, "artifacts", "live-dummy", new Date().toISOString().replace(/[:.]/g, "-"));
  process.on("SIGINT", () => {
    if (artifactState.interrupted) process.exit(130);
    artifactState.interrupted = true;
    log("interrupted — writing partial artifacts…");
    writeArtifacts(opts, null, null);
    if (child) child.kill("SIGTERM");
    if (mockHandle) mockHandle.server.close();
    process.exit(130);
  });

  // Overall run budget: when it runs out the remaining entries are skipped so
  // the run always completes and writes its artifacts (page-death does the
  // same, faster). Long jobs should target entries with --only instead.
  const runDeadline = Date.now() + opts.timeout;

  if (opts.mock || opts.serveOnly) {
    mockHandle = await startMockServer();
    log("mock GeoFS served at", mockHandle.url);
    if (opts.serveOnly) {
      log("serve-only mode: press Ctrl+C to stop");
      await new Promise(() => {});
    }
    opts.url = mockHandle.url;
  }

  if (opts.launch === "auto") {
    opts.launch = findBrowserPath({
      platform: process.platform,
      env: process.env,
      existsSync,
    });
    if (!opts.launch) {
      throw new Error(
        "--launch auto: no Chromium-family browser found (Brave/Chrome/Edge/Chromium).\n" +
          "Pass an explicit binary: npm run live:dummy -- --launch \"C:\\path\\to\\brave.exe\"\n" +
          "or attach to a running browser instead (see the file header)."
      );
    }
    log("auto-detected browser:", opts.launch);
  }

  if (opts.launch) {
    const port = 9400 + Math.floor(Math.random() * 200);
    const profile = mkdtempSync(join(tmpdir(), "geofs-dummy-"));
    const launchUrl =
      opts.open || (opts.mock ? mockHandle.url : "https://www.geo-fs.com/geofs.php?v=4");
    const args = [
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
    ];
    if (!opts.headed) args.push("--headless=new", "--disable-gpu");
    // Permit software WebGL (SwiftShader) so GPU-less machines (CI runners)
    // can still boot the real GeoFS/Cesium stack; harmless where a GPU exists.
    args.push("--enable-unsafe-swiftshader");
    // Keep shared-memory-backed surfaces off /dev/shm (tiny on some runners).
    args.push("--disable-dev-shm-usage");
    if (!opts.sound) args.push("--mute-audio");
    if (opts.userAgent) args.push("--user-agent=" + opts.userAgent);
    args.push(launchUrl);
    child = spawn(opts.launch, args, { stdio: "ignore" });
    child.on("error", (err) => log("failed to launch browser:", err.message));
    attachHost = `127.0.0.1:${port}`;
    log("launched", opts.launch, opts.headed ? "(headed)" : "(headless)", "→", attachHost);
  }

  try {
    const target = await waitForTarget(attachHost, opts.url, Math.min(opts.timeout, 60000));
    log("connected to tab:", target.url);
    const cdp = createCdpClient(target.webSocketDebuggerUrl, makeConsoleForwarder(opts.verbose));
    const { sessionId } = await cdp.send("Target.attachToTarget", {
      targetId: target.id,
      flatten: true,
    });
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send("Page.enable", {}, sessionId);
    if (!opts.allowAds) {
      // Network-level ad blocking (layer 1): stops every ad request type
      // (scripts, iframes, images, xhr) for this session, in launch and
      // attach mode alike.
      await cdp.send("Network.enable", {}, sessionId);
      await cdp.send("Network.setBlockedURLs", { urls: AD_BLOCK_URLS }, sessionId);
      log("ad requests blocked at network level:", AD_BLOCK_URLS.length, "patterns");
    }
    if (opts.userAgent) {
      await cdp.send("Emulation.setUserAgentOverride", { userAgent: opts.userAgent }, sessionId);
    }

    // From here on, a failure must still leave artifacts behind: wrap the whole
    // session flow (navigate, inject, boot, tests) and record the error.
    let failure = null;
    let report = null;
    let summary = null;
    let pilotReport = null;
    let aircraftMatrix = null;
    try {

    // Wait for the page to settle before injecting: fresh launches still
    // stream in assets here, and scripts injected into a not-yet-settled
    // context get wiped by the next navigation commit.
    await waitForPageLoad(cdp, sessionId);
    if (!opts.allowAds) {
      // Layer 2: purge ad DOM that already loaded and watch for late-injected
      // ads, so frame captures/screenshots show only the simulator.
      await evaluate(cdp, sessionId, AD_BLOCK);
    }
    await waitForGeoFSRuntime(cdp, sessionId);
    await waitForSimReady(cdp, sessionId);
    await dismissPagePopups(cdp, sessionId);

    // 1. Prologue (userscript sandbox shims + disable kit auto-run)
    await evaluate(cdp, sessionId, PROLOGUE);
    await evaluate(cdp, sessionId, LOW_GRAPHICS);
    if (!opts.ui) {
      await evaluate(
        cdp,
        sessionId,
        'try { window.__efiQuietUI = true; console.info("[EFI:dummy] UI notifications muted (use --ui to show)"); } catch (e) {}'
      );
    }

    // 2. Detect an already-installed extension (e.g. Tampermonkey) so we test
    //    what the user actually runs instead of booting a duplicate copy.
    const pre = await evaluate(cdp, sessionId, EXTENSION_PROBE);
    let injectExtension = true;
    if (pre && !opts.forceExtension) {
      if (pre.modern) {
        injectExtension = false;
        log(`using the already-installed geofs-efi ${pre.version} — not injecting a duplicate`);
      } else {
        log(
          `installed geofs-efi ${pre.version} looks outdated (no captureTestFrame) — ` +
            `injecting the fresh build; reinstall dist/index.user.js in your userscript manager`
        );
      }
    }

    const plan = buildInjectionPlan({
      withPilot: opts.withPilot,
      withMatrix: !!opts.aircraft,
      injectExtension,
    });
    validatePlan(plan);
    log(`injection plan: ${plan.map((p) => p.name).join(" → ")}`);

    // 3. Inject the extension (when needed) and the test kits
    for (const item of plan) {
      if (item.source === "inline") continue;
      const source = readFileSync(join(ROOT, item.path), "utf8");
      await evaluate(cdp, sessionId, source + `\n//# sourceURL=${item.path}`);
      log("injected:", item.name);
    }

    // 4. Wait for a fully-booted MODERN extension (captureTestFrame present).
    //    Polling for the namespace shape (not just readiness) avoids racing a
    //    half-booted fresh copy against an older pre-installed one.
    log("waiting for geofs-efi boot…");
    const readyDeadline = Date.now() + 90000;
    let lastProgress = 0;
    for (;;) {
      const state = await evaluate(cdp, sessionId, EXTENSION_PROBE);
      if (state && state.ready && state.modern) {
        log("geofs-efi booted, version", state.version);
        break;
      }
      if (state && state.error) {
        throw new Error("geofs-efi failed to boot: " + state.error);
      }
      if (Date.now() > readyDeadline) {
        if (state && state.ready) {
          log(
            "the active geofs-efi build lacks captureTestFrame — running tests against it " +
              "(namespace-shape will report the outdated build)"
          );
        } else if (state) {
          log("extension present but not marked ready — running tests anyway");
        } else {
          throw new Error(
            "geofs-efi did not appear within 90s — the injected scripts may have been wiped by " +
              "a page navigation. Try --headed to watch the launch, or attach mode (see the file header)."
          );
        }
        break;
      }
      if (Date.now() - lastProgress > 15000) {
        lastProgress = Date.now();
        const page = await evaluate(
          cdp,
          sessionId,
          `({ readyState: document.readyState, geofs: typeof window.geofs, fa: typeof window.flightAssistant })`
        );
        log(
          "still waiting for boot…",
          JSON.stringify(page),
          state ? "probe " + JSON.stringify(state) : "probe none"
        );
      }
      await new Promise((r) => setTimeout(r, 500));
    }

    // 5–6. Run the dynamic module tests and pilot scenarios. Each entry runs in
    // its own evaluate (isolated): one slow or hung entry can never take the
    // rest down with it, and every result reaches the log as it lands.
      const allTestIds = await evaluate(
        cdp,
        sessionId,
        `window.GeoFSModuleTests.MODULE_TESTS.map(function (t) { return t.id; })`
      );
      const testIds = filterIds(allTestIds, opts.only, opts.skip, "module tests");
      let scenarioIds = [];
      let allScenarioIds = [];
      if (opts.withPilot) {
        allScenarioIds = await evaluate(
          cdp,
          sessionId,
          `window.GeoFSTestPilot.SCENARIOS.map(function (s) { return s.id; })`
        );
        scenarioIds = filterIds(allScenarioIds, opts.only, opts.skip, "scenarios");
        scenarioIds.sort((a, b) => (HEAVY_RANK.get(a) || 0) - (HEAVY_RANK.get(b) || 0));
      }
      if (opts.only && testIds.length + scenarioIds.length === 0) {
        throw new Error(
          "--only matched no module tests or scenarios; module tests: " +
            allTestIds.join(", ") +
            " | scenarios: " +
            allScenarioIds.join(", ")
        );
      }
      log(`running module tests… (${testIds.length} of ${allTestIds.length} tests, isolated)`);
      const testResults = [];
      artifactState.report = { results: testResults };
      for (let i = 0; i < testIds.length; i++) {
        if (pageDead || Date.now() > runDeadline) {
          const reason = skipReason();
          log(`module-test ${i + 1}/${testIds.length} ${testIds[i]}: skip — ${reason}`);
          testResults.push(skipEntry(testIds[i], reason));
          continue;
        }
        testResults.push(
          await runOneEntry(cdp, sessionId, "GeoFSModuleTests", "module-test", testIds[i], `${i + 1}/${testIds.length} `, 45000)
        );
      }
      report = artifactState.report = { results: testResults };
      summary = artifactState.summary = summarizeReport(report);
      log(`module tests: ${summary.pass} pass / ${summary.warn} warn / ${summary.fail} fail / ${summary.skip} skip`);

      if (opts.withPilot) {
        log(`running test pilot scenarios (quick)… (${scenarioIds.length} of ${allScenarioIds.length} scenarios, isolated)`);
        const scenarioResults = [];
        artifactState.pilotReport = { results: scenarioResults };
        for (let i = 0; i < scenarioIds.length; i++) {
          if (pageDead || Date.now() > runDeadline) {
            const reason = skipReason();
            log(`scenario ${i + 1}/${scenarioIds.length} ${scenarioIds[i]}: skip — ${reason}`);
            scenarioResults.push(skipEntry(scenarioIds[i], reason));
            continue;
          }
          scenarioResults.push(
            await runOneEntry(
            cdp,
            sessionId,
            "GeoFSTestPilot",
            "scenario",
            scenarioIds[i],
            `${i + 1}/${scenarioIds.length} `,
            HEAVY_RANK.has(scenarioIds[i]) ? 600000 : 180000,
            false,
            HEAVY_RANK.has(scenarioIds[i])
          )
          );
        }
        pilotReport = artifactState.pilotReport = { results: scenarioResults };
        const ps = summarizeReport(pilotReport);
        log(`pilot scenarios: ${ps.pass} pass / ${ps.warn} warn / ${ps.fail} fail / ${ps.skip} skip`);
      }

      // 6b. Aircraft matrix: sweep the requested aircraft and verify this
      // extension's career/fuel/instruments/definitions behavior on each one.
      if (opts.aircraft && (pageDead || Date.now() > runDeadline)) {
        const reason = skipReason();
        log("skipping aircraft matrix… " + reason);
        aircraftMatrix = artifactState.aircraftMatrix = {
          results: [{ id: "matrix", name: "(skipped)", status: "skip", errors: [reason], notes: [], checks: [] }],
        };
      } else if (opts.aircraft) {
        const targets = await evaluate(
          cdp,
          sessionId,
          `window.GeoFSAircraftMatrix.resolveAircraft(${JSON.stringify(opts.aircraft)})`
        );
        const label = targets
          .slice(0, 8)
          .map((t) => `${t.name || "?"} (${t.id})`)
          .join(", ");
        log(`running aircraft matrix… (${targets.length} aircraft: ${label}${targets.length > 8 ? ", …" : ""})`);
        const matrixResults = [];
        artifactState.aircraftMatrix = { results: matrixResults };
        // A wedged entry is usually a ONE-time cost (a model's shaders/tiles
        // decode on first touch, then stay warm): wait for the page to answer
        // again and retry the aircraft once before failing it.
        const runMatrixEntry = async (target, isRetry) => {
          try {
            const rep = await evaluate(
              cdp,
              sessionId,
              `window.GeoFSAircraftMatrix.run({
                aircraft: [${JSON.stringify(target)}],
                onResult: function (r) {
                  var checks = (r.checks || []).map(function (c) { return c.check + "=" + c.status; }).join(" ");
                  console.info("[EFI:dummy] aircraft " + r.id + " (" + (r.name || "?") + "): " + r.status +
                    (checks ? " — " + checks : "") +
                    (r.errors && r.errors.length ? " — " + r.errors.join("; ") : ""));
                },
              })`,
              { awaitPromise: true, timeoutMs: 300000 }
            );
            for (const r of (rep && rep.results) || []) matrixResults.push(r);
          } catch (e) {
            log(`aircraft ${target.id} (${target.name || "?"}): fail — ${e.message}`);
            if (String(e.message).indexOf("CDP timeout") !== -1 && !pageDead && !isRetry) {
              log(`waiting for the page to recover before retrying aircraft ${target.id}…`);
              for (let w = 0; w < 30; w++) {
                if (await probePageAlive(cdp, sessionId)) {
                  log(`page recovered — retrying aircraft ${target.id}`);
                  consoleTail.push(`dummy: page recovered — retrying aircraft ${target.id}`);
                  return runMatrixEntry(target, true);
                }
                await new Promise((r) => setTimeout(r, 15000));
              }
            }
            if (String(e.message).indexOf("CDP timeout") !== -1 && !(await probePageAlive(cdp, sessionId))) {
              pageDead = true;
              artifactState.pageUnresponsive = true;
              log("page is unresponsive — skipping the remaining entries to finish with artifacts");
            }
            matrixResults.push({ id: target.id, name: target.name, status: "fail", errors: [e.message], notes: [], checks: [] });
          }
        };
        for (const target of targets) {
          if (pageDead || Date.now() > runDeadline) {
            const reason = skipReason();
            log(`aircraft ${target.id} (${target.name || "?"}): skip — ${reason}`);
            matrixResults.push({ id: target.id, name: target.name, status: "skip", errors: [reason], notes: [], checks: [] });
            continue;
          }
          if (!(await waitForPageTurn(cdp, sessionId, `aircraft ${target.id}`, true))) {
            pageDead = true;
            artifactState.pageUnresponsive = true;
            log(`aircraft ${target.id} (${target.name || "?"}): skip — page unresponsive`);
            matrixResults.push({ id: target.id, name: target.name, status: "skip", errors: ["page unresponsive before start (run finished with artifacts)"], notes: [], checks: [] });
            continue;
          }
          await runMatrixEntry(target, false);
        }
        aircraftMatrix = artifactState.aircraftMatrix = { results: matrixResults };
        const am = summarizeReport(aircraftMatrix);
        log(`aircraft matrix: ${am.pass} pass / ${am.warn} warn / ${am.fail} fail / ${am.skip} skip (${am.total} aircraft)`);
      }
    } catch (e) {
      failure = artifactState.failure = e;
      log("failed:", e.message);
    }

    // 7. Artifacts are ALWAYS written — even when a phase fails, whatever ran
    // so far is kept (report.json + screenshot) for inspection. The same
    // writer runs from the SIGINT handler, so Ctrl+C keeps partial results too.
    writeArtifacts(opts, cdp, sessionId);
    // let the async screenshot promise settle before closing the session
    await new Promise((r) => setTimeout(r, 300));
    cdp.close();
    if (failure) return 1;
    const matrixFail = aircraftMatrix ? summarizeReport(aircraftMatrix).fail : 0;
    const pilotFail = pilotReport ? summarizeReport(pilotReport).fail : 0;
    // A failing test must fail the process even though the run completed and
    // left artifacts — CI gates on the exit code. A wedged host page fails the
    // run too: skips after an unresponsive page mean the suite could not
    // verify what it promised.
    return (summary && summary.fail > 0) || pilotFail > 0 || matrixFail > 0 || artifactState.pageUnresponsive ? 1 : 0;
  } finally {
    if (child) child.kill("SIGTERM");
    if (mockHandle) mockHandle.server.close();
  }
}

if (import.meta.url === pathToFileURL(process.argv[1] || "").href) {
  main()
    .then((code) => process.exit(code))
    .catch((e) => {
      console.error("[live-dummy] failed:", e.message || e);
      process.exit(1);
    });
}
