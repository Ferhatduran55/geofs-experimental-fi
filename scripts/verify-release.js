#!/usr/bin/env node

import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
} from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const packageJson = JSON.parse(
  readFileSync(path.join(projectRoot, "package.json"), "utf8")
);
const packageLock = JSON.parse(
  readFileSync(path.join(projectRoot, "package-lock.json"), "utf8")
);
const args = process.argv.slice(2);
const syncReleaseArtifact = args.includes("--sync-release");
const releaseTag = args.find((arg) => !arg.startsWith("--"));

function fail(message) {
  console.error(`[release-check] ERROR: ${message}`);
  process.exit(1);
}

if (!/^\d+\.\d+\.\d+(\.\d+)?$/.test(packageJson.version)) {
  fail(`package.json version must be a stable x.y.z (or x.y.z.w) version; got "${packageJson.version}".`);
}

if (
  packageLock.version !== packageJson.version ||
  packageLock.packages?.[""]?.version !== packageJson.version
) {
  fail("package-lock.json root version does not match package.json.");
}

if (releaseTag && releaseTag !== `v${packageJson.version}`) {
  fail(`tag ${releaseTag} does not match package.json version v${packageJson.version}.`);
}

const bundlePath = path.join(projectRoot, "dist", "index.user.js");
if (!existsSync(bundlePath)) {
  fail(`expected built userscript at ${path.relative(projectRoot, bundlePath)}; run npm run build first.`);
}

const bundle = readFileSync(bundlePath, "utf8");
if (bundle.includes("__EFI_VERSION__")) {
  fail("the runtime version token was not replaced by the Vite build.");
}

const metadataStart = bundle.indexOf("// ==UserScript==");
const metadataEnd = bundle.indexOf("// ==/UserScript==", metadataStart);
if (metadataStart === -1 || metadataEnd === -1) {
  fail("the generated userscript is missing its Tampermonkey metadata block.");
}

const metadata = new Map();
const metadataBlock = bundle.slice(metadataStart, metadataEnd);
for (const line of metadataBlock.split(/\r?\n/)) {
  const match = line.match(/^\s*\/\/\s*@([^\s]+)\s+(.+?)\s*$/);
  if (!match) continue;
  const values = metadata.get(match[1]) ?? [];
  values.push(match[2]);
  metadata.set(match[1], values);
}

const configuredMetadata = packageJson.userscript?.meta;
if (!configuredMetadata) {
  fail("package.json is missing userscript.meta configuration.");
}

const expectedValues = {
  name: configuredMetadata.name,
  version: packageJson.version,
  description: configuredMetadata.description,
  namespace: configuredMetadata.namespace,
  homepage: configuredMetadata.homepage,
  author: configuredMetadata.author,
  supportURL: configuredMetadata.supportURL,
  downloadURL: configuredMetadata.downloadURL,
  updateURL: configuredMetadata.updateURL,
  "run-at": configuredMetadata["run-at"],
  license: packageJson.license,
};

if (packageJson.repository?.url) {
  expectedValues.source = packageJson.repository.url.replace(/^git\+/, "");
}

for (const [key, expectedValue] of Object.entries(expectedValues)) {
  if (expectedValue === undefined || expectedValue === null) continue;
  const actualValues = metadata.get(key) ?? [];
  if (!actualValues.includes(String(expectedValue))) {
    fail(`generated metadata @${key} must include "${expectedValue}".`);
  }
}

const expectedMatches = Array.isArray(configuredMetadata.match)
  ? configuredMetadata.match
  : [configuredMetadata.match];
for (const match of expectedMatches) {
  if (!match || !(metadata.get("match") ?? []).includes(match)) {
    fail(`generated userscript is missing configured @match "${match}".`);
  }
}

const expectedGrants = Array.isArray(configuredMetadata.grant)
  ? configuredMetadata.grant
  : [configuredMetadata.grant];
for (const grant of expectedGrants) {
  if (!grant || !(metadata.get("grant") ?? []).includes(grant)) {
    fail(`generated userscript is missing configured @grant "${grant}".`);
  }
}

if (releaseTag) {
  console.log(`[release-check] Tag ${releaseTag} matches package version ${packageJson.version}.`);
}

if (syncReleaseArtifact) {
  const releasePath = path.join(projectRoot, "release", "index.user.js");
  mkdirSync(path.dirname(releasePath), { recursive: true });
  copyFileSync(bundlePath, releasePath);
  console.log(`[release-check] Synced ${path.relative(projectRoot, releasePath)}.`);
}

console.log(
  `[release-check] Verified ${path.relative(projectRoot, bundlePath)} (${Buffer.byteLength(bundle)} bytes).`
);
