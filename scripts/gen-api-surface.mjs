#!/usr/bin/env node
/**
 * Generates the runtime API surface map from src/types/geofs.d.ts.
 *
 * The surface is consumed by scripts/geofs-live-check.js (the live GeoFS
 * verification harness) to diff the declared API against the real runtime
 * objects when the harness runs inside the GeoFS page.
 *
 * Usage:
 *   node scripts/gen-api-surface.mjs           # regenerate JSON + embed in harness
 *   node scripts/gen-api-surface.mjs --check   # exit 1 if the embed is stale (CI)
 */
import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const DECL_PATH = join(root, "src/types/geofs.d.ts");
const SURFACE_PATH = join(root, "scripts/geofs-api-surface.json");
const HARNESS_PATH = join(root, "scripts/geofs-live-check.js");
const EMBED_START = "// API_SURFACE_JSON_START";
const EMBED_END = "// API_SURFACE_JSON_END";

const NAME_RE = /^[\w$]+$/;

/** Extract the declared identifier from a declaration line. */
function declaredName(line) {
  let m;
  if ((m = line.match(/^(?:declare\s+)?(?:export\s+)?(?:abstract\s+)?class\s+("([^"]+)"|[\w$]+)/))) {
    return m[2] || m[1];
  }
  if ((m = line.match(/^(?:declare\s+)?(?:export\s+)?function\s+("([^"]+)"|[\w$]+)/))) {
    return m[2] || m[1];
  }
  if ((m = line.match(/^(?:declare\s+)?(?:export\s+)?(?:let|const|var)\s+("([^"]+)"|[\w$]+)/))) {
    return m[2] || m[1];
  }
  return null;
}

/** Parse geofs.d.ts into { scopePath: [member names] }. */
export function parseSurface(source) {
  /** @type {Record<string, string[]>} */
  const scopes = { "": [] };
  /** @type {{path: string, hidden: boolean}[]} */
  const stack = [];
  /** @type {{path: string, hidden: boolean}} */
  let current = { path: "", hidden: false };
  let inBlockComment = false;

  const add = (name) => {
    if (!name || current.hidden || !NAME_RE.test(name)) return;
    const list = scopes[current.path] || (scopes[current.path] = []);
    if (!list.includes(name)) list.push(name);
  };
  const push = (name, hidden) => {
    stack.push(current);
    const path = current.hidden ? current.path : current.path ? `${current.path}.${name}` : name;
    current = { path, hidden: current.hidden || !!hidden };
    if (!current.hidden && !scopes[current.path]) scopes[current.path] = [];
  };
  const pop = () => {
    if (stack.length) current = stack.pop();
  };
  const netBraces = (line, consumedOpens) => {
    const opens = (line.match(/\{/g) || []).length - (consumedOpens || 0);
    const closes = (line.match(/\}/g) || []).length;
    return opens - closes;
  };

  for (const raw of source.split("\n")) {
    const line = raw.trim();
    if (inBlockComment) {
      if (line.includes("*/")) inBlockComment = false;
      continue;
    }
    if (line.startsWith("/*")) {
      inBlockComment = !line.includes("*/");
      continue;
    }
    if (line.startsWith("//") || line.startsWith("*") || !line) continue;

    let m;
    // Namespace opener.
    if ((m = line.match(/^(?:declare\s+)?(?:export\s+)?namespace\s+("([^"]+)"|[^\s{]+)\s*\{/))) {
      add(m[2] || m[1]);
      push(m[2] || m[1], false);
      continue;
    }
    // Type-only blocks (members dropped).
    if ((m = line.match(/^(?:declare\s+)?(?:export\s+)?interface\s+("([^"]+)"|[^\s{]+)/))) {
      push(`(type)${m[2] || m[1]}`, true);
      continue;
    }
    if ((m = line.match(/^(?:declare\s+)?(?:export\s+)?type\s+("([^"]+)"|[^\s=]+)\s*=\s*\{\s*$/))) {
      push(`(type)${m[2] || m[1]}`, true);
      continue;
    }
    // Object-literal type scope: `let flightPlan: {`
    if ((m = line.match(/^(?:declare\s+)?(?:let|const|var)\s+("([^"]+)"|[^\s:]+)\s*:\s*\{\s*$/))) {
      const name = m[2] || m[1];
      add(name);
      push(name, false);
      continue;
    }
    // class opens a tracked-but-dropped scope so its body does not leak.
    if ((m = line.match(/^(?:declare\s+)?(?:export\s+)?(?:abstract\s+)?class\s+("([^"]+)"|[^\s{]+)/))) {
      const name = m[2] || m[1];
      add(name);
      if (line.endsWith("{")) push(`(class)${name}`, true);
      continue;
    }
    // Plain value declarations.
    const name = declaredName(line);
    if (name) {
      add(name);
      const net = netBraces(line, 0);
      for (let i = 0; i < net; i++) push("(hidden)", true);
      for (let i = 0; i < -net; i++) pop();
      continue;
    }
    // Member declaration inside a value-type scope (and only there).
    if (!current.hidden && stack.length) {
      if ((m = line.match(/^("([^"]+)"|[^\s(]+)\s*[(:<?]/))) {
        const member = m[2] || m[1];
        if (member && !["constructor", "get", "set"].includes(member)) add(member);
      }
    }
    const net = netBraces(line, 0);
    for (let i = 0; i < net; i++) push("(hidden)", true);
    for (let i = 0; i < -net; i++) pop();
  }

  /** @type {Record<string, string[]>} */
  const out = {};
  for (const key of Object.keys(scopes).sort()) {
    out[key] = [...scopes[key]].sort();
  }
  return out;
}

function buildSurfaceJson(source) {
  return {
    $comment:
      "Generated from src/types/geofs.d.ts by scripts/gen-api-surface.mjs. Do not edit by hand.",
    generatedFrom: "src/types/geofs.d.ts",
    scopes: parseSurface(source),
  };
}

function embedInHarness(harness, json) {
  const start = harness.indexOf(EMBED_START);
  const end = harness.indexOf(EMBED_END);
  if (start === -1 || end === -1 || end < start) {
    throw new Error("Harness embed markers not found");
  }
  const before = harness.slice(0, start + EMBED_START.length);
  const after = harness.slice(end);
  return `${before}\n  const API_SURFACE = ${JSON.stringify(json)};\n  ${after}`;
}

function normEol(s) {
  return s.replace(/\r\n/g, "\n");
}

function main() {
  const check = process.argv.includes("--check");
  // normalize CRLF so Windows checkouts (git core.autocrlf) do not false-alarm
  const source = normEol(readFileSync(DECL_PATH, "utf8"));
  const json = buildSurfaceJson(source);
  const serialized = `${JSON.stringify(json, null, 2)}\n`;
  const harnessRaw = readFileSync(HARNESS_PATH, "utf8");
  const harness = normEol(harnessRaw);
  const embedded = embedInHarness(harness, json);

  if (check) {
    if (harness !== embedded) {
      console.error(
        "[api-surface] Embedded surface in scripts/geofs-live-check.js is stale. " +
          "Run `npm run live:surface` and commit the result."
      );
      process.exit(1);
    }
    console.log("[api-surface] Embedded surface is in sync with src/types/geofs.d.ts.");
    return;
  }

  writeFileSync(SURFACE_PATH, serialized);
  // preserve the file's existing line endings on write
  const eol = harnessRaw.includes("\r\n") ? "\r\n" : "\n";
  writeFileSync(HARNESS_PATH, eol === "\r\n" ? embedded.replace(/\n/g, "\r\n") : embedded);
  const scopeCount = Object.keys(json.scopes).length;
  const nameCount = Object.values(json.scopes).reduce((n, v) => n + v.length, 0);
  console.log(
    `[api-surface] Wrote scripts/geofs-api-surface.json and embedded it in the harness (${scopeCount} scopes, ${nameCount} names).`
  );
}

if (process.argv[1] && process.argv[1].endsWith("gen-api-surface.mjs")) {
  main();
}
