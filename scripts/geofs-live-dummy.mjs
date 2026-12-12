#!/usr/bin/env node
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
 *   --launch <chromium>       spawn a Chromium-family binary yourself (headless
 *                             unless --headed); opens GeoFS unless --open is set
 *   --headed                  with --launch: show the browser window
 *   --mock                    serve scripts/mock/mock-geofs.html locally and run
 *                             against it (offline smoke target)
 *   --serve-only              only serve the mock page (manual use)
 *
 * Other flags:
 *   --with-pilot              also run GeoFSTestPilot scenarios (quick mode)
 *   --out <dir>               artifact directory (default artifacts/live-dummy/<ts>)
 *   --timeout <ms>            overall budget (default 300000)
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
    mock: false,
    serveOnly: false,
    withPilot: false,
    out: null,
    timeout: 300000,
    dryRun: false,
    screenshot: true,
    headed: false,
  };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    const next = () => argv[++i];
    switch (a) {
      case "--attach": opts.attach = next(); break;
      case "--url": opts.url = next(); break;
      case "--open": opts.open = next(); break;
      case "--launch": opts.launch = next(); break;
      case "--mock": opts.mock = true; break;
      case "--serve-only": opts.serveOnly = true; opts.mock = true; break;
      case "--with-pilot": opts.withPilot = true; break;
      case "--out": opts.out = next(); break;
      case "--timeout": opts.timeout = Number(next()) || opts.timeout; break;
      case "--dry-run": opts.dryRun = true; break;
      case "--no-screenshot": opts.screenshot = false; break;
      case "--headed": opts.headed = true; break;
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

export function buildInjectionPlan(withPilot) {
  const plan = [
    { name: "prologue", source: "inline" },
    { name: "geofs-efi userscript", source: "file", path: "dist/index.user.js" },
    { name: "module tests", source: "file", path: "scripts/geofs-module-tests.js" },
  ];
  if (withPilot) plan.push({ name: "test pilot", source: "file", path: "scripts/geofs-test-pilot.js" });
  return plan;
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

const PROLOGUE = `(() => {
  window.unsafeWindow = window.unsafeWindow || window;
  // Act as a minimal userscript manager host: the extension legitimately
  // expects GM.getValue/setValue/deleteValue from Tampermonkey et al.
  if (typeof GM === "undefined" || typeof GM.getValue !== "function") {
    const backing = window.localStorage;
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
    };
    window.GM = Object.assign(typeof GM === "undefined" ? {} : GM, gmShim);
  }
  window.__GEOFS_MODULE_TESTS_NO_AUTORUN__ = true;
  window.__GEOFS_TEST_PILOT_NO_AUTORUN__ = true;
  return true;
})()`;

// ---------------------------------------------------------------------
// Minimal CDP client over Node's built-in WebSocket
// ---------------------------------------------------------------------

function createCdpClient(wsUrl) {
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
    }
  });
  async function send(method, params = {}, sessionId) {
    await ready;
    const id = ++nextId;
    return new Promise((resolvePromise, rejectPromise) => {
      const timer = setTimeout(() => {
        pending.delete(id);
        rejectPromise(new Error("CDP timeout: " + method));
      }, 60000);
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

async function evaluate(cdp, sessionId, expression, { awaitPromise = false } = {}) {
  const res = await cdp.send(
    "Runtime.evaluate",
    { expression, awaitPromise, returnByValue: true, userGesture: true },
    sessionId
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
          `Fix: open the GeoFS page (https://www.geo-fs.com/geofs.php?v=3.9 or https://beta.geo-fs.com/geofs.php?v=4)\n` +
          `in that browser window and wait until the aircraft loads, then re-run.`
      );
    }
    await new Promise((r) => setTimeout(r, 500));
  }
}

async function main() {
  const opts = parseArgs(process.argv.slice(2));
  const plan = buildInjectionPlan(opts.withPilot);

  // Validate the plan against the workspace.
  const missing = [];
  for (const item of plan) {
    if (item.source === "file" && !existsSync(join(ROOT, item.path))) missing.push(item.path);
  }
  if (missing.length) {
    throw new Error(
      "missing files: " + missing.join(", ") + " — run `npm run build` for dist/index.user.js"
    );
  }
  log(`injection plan: ${plan.map((p) => p.name).join(" → ")}`);
  if (opts.dryRun) {
    log("dry-run ok: files present, plan valid");
    return 0;
  }

  let mockHandle = null;
  let attachHost = opts.attach;
  let child = null;

  if (opts.mock || opts.serveOnly) {
    mockHandle = await startMockServer();
    log("mock GeoFS served at", mockHandle.url);
    if (opts.serveOnly) {
      log("serve-only mode: press Ctrl+C to stop");
      await new Promise(() => {});
    }
    opts.url = mockHandle.url;
  }

  if (opts.launch) {
    const port = 9400 + Math.floor(Math.random() * 200);
    const profile = mkdtempSync(join(tmpdir(), "geofs-dummy-"));
    const launchUrl =
      opts.open || (opts.mock ? mockHandle.url : "https://www.geo-fs.com/geofs.php?v=3.9");
    const args = [
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${profile}`,
      "--no-first-run",
      "--no-default-browser-check",
    ];
    if (!opts.headed) args.push("--headless=new", "--disable-gpu");
    args.push(launchUrl);
    child = spawn(opts.launch, args, { stdio: "ignore" });
    attachHost = `127.0.0.1:${port}`;
    log("launched", opts.launch, opts.headed ? "(headed)" : "(headless)", "→", attachHost);
  }

  try {
    const target = await waitForTarget(attachHost, opts.url, Math.min(opts.timeout, 60000));
    log("connected to tab:", target.url);
    const cdp = createCdpClient(target.webSocketDebuggerUrl);
    const { sessionId } = await cdp.send("Target.attachToTarget", {
      targetId: target.id,
      flatten: true,
    });
    await cdp.send("Runtime.enable", {}, sessionId);
    await cdp.send("Page.enable", {}, sessionId);

    // 1. Prologue (userscript sandbox shims + disable kit auto-run)
    await evaluate(cdp, sessionId, PROLOGUE);

    // 2. Inject the extension and the test kits
    for (const item of plan) {
      const source = item.source === "inline" ? PROLOGUE : readFileSync(join(ROOT, item.path), "utf8");
      if (item.source === "inline") continue;
      await evaluate(cdp, sessionId, source + `\n//# sourceURL=${item.path}`);
      log("injected:", item.name);
    }

    // 3. Wait for the extension to boot against the live sim
    const readyDeadline = Date.now() + 90000;
    for (;;) {
      const state = await evaluate(
        cdp,
        sessionId,
        `(() => {
          const fa = window.flightAssistant;
          return fa ? { version: fa.version, ready: !!(fa.status && fa.status.ready) } : null;
        })()`
      );
      if (state && state.ready) {
        log("geofs-efi booted, version", state.version);
        break;
      }
      if (Date.now() > readyDeadline) {
        if (state) log("extension present but not marked ready — running tests anyway");
        else throw new Error("geofs-efi did not inject within 90s (userscript failed to boot?)");
        break;
      }
      await new Promise((r) => setTimeout(r, 500));
    }

    // 4. Run the dynamic module tests against the live connection
    log("running module tests…");
    const report = await evaluate(
      cdp,
      sessionId,
      `window.GeoFSModuleTests.run({})`,
      { awaitPromise: true }
    );
    const summary = summarizeReport(report);
    log(`module tests: ${summary.pass} pass / ${summary.warn} warn / ${summary.fail} fail / ${summary.skip} skip`);

    // 5. Optional AI pilot scenarios
    let pilotReport = null;
    if (opts.withPilot) {
      log("running test pilot scenarios (quick)…");
      pilotReport = await evaluate(
        cdp,
        sessionId,
        `window.GeoFSTestPilot.run({ quick: true, frames: false })`,
        { awaitPromise: true }
      );
      const ps = summarizeReport(pilotReport);
      log(`pilot scenarios: ${ps.pass} pass / ${ps.warn} warn / ${ps.fail} fail / ${ps.skip} skip`);
    }

    // 6. Artifacts: report + screenshot
    const outDir = opts.out || join(ROOT, "artifacts", "live-dummy", new Date().toISOString().replace(/[:.]/g, "-"));
    mkdirSync(outDir, { recursive: true });
    writeFileSync(join(outDir, "report.json"), JSON.stringify({ when: new Date().toISOString(), moduleTests: report, pilot: pilotReport }, null, 2));
    if (opts.screenshot) {
      try {
        const shot = await cdp.send("Page.captureScreenshot", { format: "png" }, sessionId);
        writeFileSync(join(outDir, "frame.png"), Buffer.from(shot.data, "base64"));
        log("screenshot saved");
      } catch (e) {
        log("screenshot failed:", e.message);
      }
    }
    log("artifacts:", outDir);
    cdp.close();
    return summary.fail > 0 ? 1 : 0;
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
