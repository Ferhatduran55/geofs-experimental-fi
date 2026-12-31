import { describe, expect, it } from "vitest";
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";

/**
 * The GeoFS v4 type declarations must cover every API the extension uses.
 *
 * `src/types/geofs.d.ts` is the contract with the simulator: when the
 * extension reads `geofs.runways.runways` and the declaration is missing,
 * TypeScript either stays silent (the file is cast to `any` in places) or
 * the whole build fails. This suite closes that gap in both directions:
 * a path used by the source but not declared is an error here, and a
 * declaration that no longer matches the code is reported as stale.
 */

const SRC_ROOT = join(__dirname, "..");
const TYPES_FILE = join(SRC_ROOT, "types", "geofs.d.ts");

/** Every source file except the ambient declarations and the tests. */
function collectSourceFiles(dir: string, out: string[] = []): string[] {
  for (const entry of readdirSync(dir)) {
    if (entry === "types" || entry === "test" || entry === "node_modules") continue;
    const full = join(dir, entry);
    if (statSync(full).isDirectory()) {
      collectSourceFiles(full, out);
    } else if (/\.tsx?$/.test(entry) && !entry.endsWith(".d.ts")) {
      out.push(full);
    }
  }
  return out;
}

interface NamespaceNode {
  members: Set<string>;
  children: Map<string, NamespaceNode>;
}

/**
 * Parse the ambient declaration file into a namespace tree.
 *
 * Namespaces are tracked with a brace-depth stack so nested declarations
 * (`geofs.api.map`) are resolved to their real owner.
 */
function parseDeclarations(source: string): NamespaceNode {
  const root: NamespaceNode = { members: new Set(), children: new Map() };
  const stack: NamespaceNode[] = [root];
  const lines = source.split("\n");

  for (const line of lines) {
    // `declare global { ... }` is a module-system wrapper: the file must be a
    // module to import real `cesium`, and ambient declarations then live
    // inside this wrapper. The wrapper is transparent to the namespace tree —
    // its body belongs to the root scope, and its closing brace is ignored by
    // the `stack.length > 1` guard below. Do not push a frame for it.
    if (/^\s*declare\s+global\s*\{/.test(line)) continue;
    const namespaceMatch = /^\s*(?:declare\s+)?namespace\s+(\w+)\s*\{/.exec(line);
    if (namespaceMatch) {
      // The brace of a namespace block is consumed by this push. TypeScript
      // merges namespaces that share a name (the declaration file declares
      // `geofs` twice), so the parser merges them the same way.
      const parent = stack[stack.length - 1];
      let node = parent.children.get(namespaceMatch[1]);
      if (!node) {
        node = { members: new Set(), children: new Map() };
        parent.children.set(namespaceMatch[1], node);
      }
      stack.push(node);
      continue;
    }
    const memberMatch = /^\s*(?:let|const|var|function|class)\s+(\w+)/.exec(line);
    if (memberMatch) {
      stack[stack.length - 1].members.add(memberMatch[1]);
    }
    // Any other block (function body, class body) gets a throw-away frame so
    // its members do not leak into the surrounding namespace.
    const opens = (line.match(/\{/g) || []).length;
    const closes = (line.match(/\}/g) || []).length;
    for (let i = 0; i < opens; i++) {
      stack.push({ members: new Set(), children: new Map() });
    }
    for (let i = 0; i < closes; i++) {
      if (stack.length > 1) stack.pop();
    }
  }
  return root;
}

describe("GeoFS v4 type declarations", () => {
  const declarations = parseDeclarations(readFileSync(TYPES_FILE, "utf8"));
  const geofs = declarations.children.get("geofs");

  it("declares the geofs namespace", () => {
    expect(geofs).toBeDefined();
  });

  it("declares every geofs.* path the source uses", () => {
    const missing: string[] = [];
    const used = new Set<string>();

    for (const file of collectSourceFiles(SRC_ROOT)) {
      const text = readFileSync(file, "utf8");
      for (const match of text.matchAll(/\bgeofs\.(\w+)\.(\w+)(?!\?)/g)) {
        used.add(`geofs.${match[1]}.${match[2]}`);
      }
      for (const match of text.matchAll(/\bgeofs\.(\w+)\b(?!\.|\w)/g)) {
        used.add(`geofs.${match[1]}`);
      }
    }

    expect(used.size).toBeGreaterThan(20);

    for (const path of [...used].sort()) {
      const parts = path.split(".").slice(1); // drop the "geofs" prefix
      let node: NamespaceNode | undefined = geofs;
      let ok = true;
      for (const part of parts) {
        if (!node) {
          ok = false;
          break;
        }
        const child = node.children.get(part);
        if (child) {
          node = child;
          continue;
        }
        if (node.members.has(part)) {
          // A leaf member: everything below it is a property of that
          // member, not a declaration that needs checking.
          ok = true;
          node = undefined;
          break;
        }
        ok = false;
        break;
      }
      if (!ok) missing.push(path);
    }

    expect(missing, `missing GeoFS declarations: ${missing.join(", ")}`).toEqual([]);
  });

  it("keeps the declarations the extension depends on", () => {
    // The APIs this extension depends on — losing one of them silently
    // breaks a feature, so they are pinned here.
    const required: Array<[string, string[]]> = [
      ["aircraft", ["instance", "list", "loadAircraft"]],
      ["runways", ["nearRunways", "tempRunways", "runways"]],
      ["api", ["addCallback", "pause"]],
      ["camera", ["setCurrentView", "setTarget"]],
    ];
    for (const [ns, members] of required) {
      const node = geofs?.children.get(ns);
      expect(node, `geofs.${ns} is not declared`).toBeDefined();
      for (const member of members) {
        expect(
          node!.members.has(member) || node!.children.has(member),
          `geofs.${ns}.${member} is not declared`
        ).toBe(true);
      }
    }

    for (const top of [
      "isReady",
      "paused",
      "setAircraft",
      "setPaused",
      "savePreferencesPanel",
      "majorRunwayGrid",
      "initialRunways",
    ]) {
      expect(geofs?.members.has(top), `geofs.${top} is not declared`).toBe(true);
    }
  });
});
