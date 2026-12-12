#!/usr/bin/env node
/**
 * Registry sync — keep every derived module/feature registry in step.
 *
 * Sources of truth:
 *   modules  -> register() order in src/modules/index.ts, ids/names in the
 *               module class files (a module file that is not registered, or a
 *               registration without a file, is an error)
 *   features -> feature({ ... }) blocks in scripts/geofs-test-pilot.js
 *
 * Derived targets (rewritten with --write, drift = failure with --check):
 *   scripts/geofs-module-tests.js        EXPECTED_MODULE_IDS
 *   src/modules/developer/DeveloperModule.ts   getState() id list
 *   src/test/TestPilot.test.ts           EXPECTED_SCENARIO_IDS
 *   src/test/ModuleTests.test.ts         EXPECTED_MODULE_IDS length
 *   AGENTS.md                            <!-- efisync:modules --> / <!-- efisync:feature-ids -->
 *   README.md                            <!-- efisync:features -->
 *
 * Contracts enforced in both modes:
 *   - every module id is covered by at least one feature's `covers: [...]`
 *   - feature ids are unique, registered module ids are unique
 *
 * Usage: node scripts/sync-registries.mjs --write   (update everything)
 *        node scripts/sync-registries.mjs --check   (CI gate, part of npm run check)
 */
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

const ROOT = process.cwd();
const args = process.argv.slice(2);
const write = args.includes("--write");
const check = args.includes("--check") || !write;

const problems = [];
const drift = [];

function fail(msg) {
  problems.push(msg);
}
function read(rel) {
  return readFileSync(join(ROOT, rel), "utf8");
}
function walk(dir, out = []) {
  for (const entry of readdirSync(join(ROOT, dir))) {
    const rel = join(dir, entry);
    if (statSync(join(ROOT, rel)).isDirectory()) walk(rel, out);
    else if (rel.endsWith(".ts") && !rel.endsWith(".d.ts")) out.push(rel);
  }
  return out;
}

// ---------------------------------------------------------------- modules
const indexSrc = read("src/modules/index.ts");
const registeredIdents = [...indexSrc.matchAll(/core\.modules\.register\((\w+)\)/g)].map((m) => m[1]);
const moduleFiles = walk("src/modules");
const modules = [];
for (const ident of registeredIdents) {
  const file = moduleFiles.find((f) => new RegExp(`export const ${ident}\\b`).test(read(f)));
  if (!file) {
    fail(`cannot locate the module class for registered '${ident}' (src/modules/index.ts)`);
    continue;
  }
  const src = read(file);
  const id = (/\breadonly id = "([^"]+)"/.exec(src) || [])[1];
  const name = (/\breadonly name = "([^"]+)"/.exec(src) || [])[1];
  if (!id) {
    fail(`no 'readonly id = "..."' found in ${file}`);
    continue;
  }
  modules.push({ ident, id, name: name || id, file });
}
for (const f of moduleFiles) {
  const src = read(f);
  if (/implements IModule\b/.test(src) && /\breadonly id = "/.test(src) && !modules.some((m) => m.file === f)) {
    fail(`module file is not registered in src/modules/index.ts: ${f}`);
  }
}
const dupModules = modules.map((m) => m.id).filter((id, i, a) => a.indexOf(id) !== i);
if (dupModules.length) fail(`duplicate module id(s): ${[...new Set(dupModules)].join(", ")}`);

// --------------------------------------------------------------- features
const pilotSrc = read("scripts/geofs-test-pilot.js")
  // strip // comments so the catalog's usage example is not parsed as a test
  .replace(/^\s*\/\/.*$/gm, "");
const featureBlocks = [...pilotSrc.matchAll(/feature\(\{([\s\S]*?)steps: \{/g)].map((m) => m[1]);
const features = featureBlocks.map((head) => {
  const id = (/\bid: "([^"]+)"/.exec(head) || [])[1];
  const title = (/\btitle: "([^"]+)"/.exec(head) || [])[1];
  const group = (/\bgroup: "([^"]+)"/.exec(head) || [])[1];
  const coversRaw = /\bcovers: \[([^\]]*)\]/.exec(head);
  const covers = coversRaw ? (coversRaw[1].match(/"[^"]+"/g) || []).map((s) => s.slice(1, -1)) : [];
  if (!id) fail("a feature() block has no id");
  return { id, title: title || id, group: group || "misc", covers };
});
const dupFeatures = features.map((f) => f.id).filter((id, i, a) => a.indexOf(id) !== i);
if (dupFeatures.length) fail(`duplicate feature id(s): ${[...new Set(dupFeatures)].join(", ")}`);

// coverage contract: every module must be owned by at least one feature
const covered = new Set(features.flatMap((f) => f.covers));
for (const m of modules) {
  if (!covered.has(m.id)) {
    fail(`module '${m.id}' has no feature test — add covers: ["${m.id}"] to a feature() block in scripts/geofs-test-pilot.js`);
  }
}
for (const f of features) {
  for (const id of f.covers) {
    if (!modules.some((m) => m.id === id)) fail(`feature '${f.id}' covers unknown module '${id}'`);
  }
}

// --------------------------------------------------------------- targets
function renderIdList(ids, indent, closeIndent) {
  return `[\n${ids.map((id) => `${indent}"${id}",`).join("\n")}\n${closeIndent}]`;
}

function desiredContent(file, src) {
  if (file === "scripts/geofs-module-tests.js") {
    return src.replace(
      /  var EXPECTED_MODULE_IDS = \[[\s\S]*?\n  \];/,
      `  var EXPECTED_MODULE_IDS = ${renderIdList(modules.map((m) => m.id), "    ", "  ")};`
    );
  }
  if (file === "src/modules/developer/DeveloperModule.ts") {
    return src.replace(
      /    const ids = \[[\s\S]*?\n    \];/,
      `    const ids = ${renderIdList(modules.map((m) => m.id), "      ", "    ")};`
    );
  }
  if (file === "src/test/TestPilot.test.ts") {
    return src.replace(
      /const EXPECTED_SCENARIO_IDS = \[[\s\S]*?\n\];/,
      `const EXPECTED_SCENARIO_IDS = ${renderIdList(features.map((f) => f.id), "  ", "")};`
    );
  }
  if (file === "src/test/ModuleTests.test.ts") {
    return src.replace(
      /expect\(kit\.EXPECTED_MODULE_IDS\)\.toHaveLength\(\d+\)/,
      `expect(kit.EXPECTED_MODULE_IDS).toHaveLength(${modules.length})`
    );
  }
  return src;
}

// generated doc blocks
function upsertBlock(src, name, content) {
  const re = new RegExp(`<!-- efisync:${name} -->[\\s\\S]*?<!-- efisync:end -->`);
  const block = `<!-- efisync:${name} -->\n${content}\n<!-- efisync:end -->`;
  if (!re.test(src)) {
    fail(`missing <!-- efisync:${name} --> block (add the markers, then re-run --write)`);
    return src;
  }
  return src.replace(re, block);
}

function desiredDoc(file, src) {
  if (file === "AGENTS.md") {
    let out = upsertBlock(
      src,
      "modules",
      `${modules.length} built-in modules: ${modules.map((m) => "`" + m.id + "`").join(", ")}`
    );
    out = upsertBlock(
      out,
      "feature-ids",
      `${features.length} live feature tests: ${features.map((f) => "`" + f.id + "`").join(", ")}`
    );
    return out;
  }
  if (file === "README.md") {
    const table = [
      "| Feature test | Covers | What it verifies |",
      "|---|---|---|",
      ...features.map(
        (f) => `| \`${f.id}\` | ${f.covers.length ? f.covers.map((c) => "`" + c + "`").join(", ") : "—"} | ${f.title} |`
      ),
    ].join("\n");
    return upsertBlock(src, "features", table);
  }
  return src;
}

// --------------------------------------------------------------- apply
const allTargets = [
  { file: "scripts/geofs-module-tests.js", render: (src) => desiredContent("scripts/geofs-module-tests.js", src) },
  { file: "src/modules/developer/DeveloperModule.ts", render: (src) => desiredContent("src/modules/developer/DeveloperModule.ts", src) },
  { file: "src/test/TestPilot.test.ts", render: (src) => desiredContent("src/test/TestPilot.test.ts", src) },
  { file: "src/test/ModuleTests.test.ts", render: (src) => desiredContent("src/test/ModuleTests.test.ts", src) },
  { file: "AGENTS.md", render: (src) => desiredDoc("AGENTS.md", src) },
  { file: "README.md", render: (src) => desiredDoc("README.md", src) },
];

const normEol = (s) => s.replace(/\r\n/g, "\n");

for (const target of allTargets) {
  const srcRaw = read(target.file);
  const src = normEol(srcRaw);
  const next = target.render(src);
  if (next !== src) {
    drift.push(target.file);
    if (write) {
      // preserve the file's existing line endings (Windows checkouts)
      const eol = srcRaw.includes("\r\n") ? "\r\n" : "\n";
      writeFileSync(join(ROOT, target.file), eol === "\r\n" ? next.replace(/\n/g, "\r\n") : next);
    }
  }
}

// --------------------------------------------------------------- report
if (problems.length) {
  for (const p of problems) console.error(`[registries] ERROR ${p}`);
}
if (drift.length) {
  for (const d of drift) console.error(`[registries] ${write ? "updated" : "DRIFT in"} ${d}`);
}
if (problems.length) {
  console.error("[registries] fix the errors above, then re-run");
  process.exit(1);
}
if (check && drift.length) {
  console.error("[registries] registries are out of sync — run `npm run registries:sync` and commit the result");
  process.exit(1);
}
console.log(
  `[registries] ${modules.length} modules, ${features.length} features — ` +
    (write ? "registries synchronized" : "all registries in sync")
);
