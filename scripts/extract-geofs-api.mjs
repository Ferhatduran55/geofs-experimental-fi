#!/usr/bin/env node
/**
 * Extract the real GeoFS v4 API surface from the bundled geofs.js.
 * Parses with acorn and collects:
 *  - top-level var/let/const/function/class declaration names (globals)
 *  - every `geofs.NAME` / `window.geofs.NAME` assignment target + value kind
 *  - namespace member writes (e.g. geofs.aircraft.X = ...)
 * Output: JSON to stdout or file.
 */
import fs from 'fs';
import { createRequire } from 'module';
const require = createRequire(import.meta.url);
const acorn = require('acorn');

const SRC = process.argv[2] || '/tmp/arena-coding-uploads/geofs.js';
const OUT = process.argv[3] || null;

const code = fs.readFileSync(SRC, 'utf8');

const ast = acorn.parse(code, {
  ecmaVersion: 'latest',
  sourceType: 'script',
  allowReturnOutsideFunction: true,
  allowAwaitOutsideFunction: true,
});

const topLevel = { var: [], let: [], const: [], function: [], class: [] };
const geofsWrites = []; // { path: ['geofs','aircraft','X'], kind }
const geofsReads = new Set();

function nameOf(node) {
  if (!node) return null;
  if (node.type === 'Identifier') return node.name;
  if (node.type === 'MemberExpression' && !node.computed) return nameOf(node.property);
  return null;
}

function memberPath(node) {
  const path = [];
  let cur = node;
  while (cur && cur.type === 'MemberExpression') {
    path.unshift(nameOf(cur.property) || '[computed]');
    cur = cur.object;
  }
  if (cur && cur.type === 'Identifier') path.unshift(cur.name);
  return path;
}

function valueKind(node) {
  if (!node) return 'unknown';
  switch (node.type) {
    case 'FunctionExpression':
    case 'ArrowFunctionExpression':
      return 'function';
    case 'ClassExpression':
      return 'class';
    case 'ObjectExpression':
      return 'object';
    case 'ArrayExpression':
      return 'array';
    case 'Literal':
      if (node.value === null) return 'null';
      return typeof node.value;
    case 'TemplateLiteral':
      return 'string';
    case 'NewExpression':
      return 'new:' + nameOf(node.callee);
    case 'CallExpression':
      return 'call:' + nameOf(node.callee);
    case 'Identifier':
      return 'ref:' + node.name;
    case 'AssignmentExpression':
      return 'assign';
    default:
      return 'unknown';
  }
}

function walk(node, parent) {
  if (!node || typeof node.type !== 'string') return;

  // top-level declarations
  if (parent === null && node.type === 'VariableDeclaration') {
    for (const d of node.declarations) {
      const nm = nameOf(d.id);
      if (nm) topLevel[node.kind].push(nm);
    }
  }
  if (parent === null && node.type === 'FunctionDeclaration' && node.id) {
    topLevel.function.push(node.id.name);
  }
  if (parent === null && node.type === 'ClassDeclaration' && node.id) {
    topLevel.class.push(node.id.name);
  }

  // assignment targets that are geofs.* member expressions
  if (node.type === 'AssignmentExpression' && node.left && node.left.type === 'MemberExpression') {
    const path = memberPath(node.left);
    if (path[0] === 'geofs' || (path[0] === 'window' && path[1] === 'geofs')) {
      geofsWrites.push({ path: path.slice(1), kind: valueKind(node.right) });
    }
  }

  // reads of geofs.X (to capture namespace usage even without writes)
  if (node.type === 'MemberExpression') {
    const path = memberPath(node);
    if (path[0] === 'geofs' && path.length > 1) {
      geofsReads.add(path.slice(1).join('.'));
    }
  }

  for (const key of Object.keys(node)) {
    if (key === 'type' || key === 'start' || key === 'end' || key === 'loc' || key === 'range') continue;
    const child = node[key];
    if (Array.isArray(child)) {
      for (const c of child) walk(c, node);
    } else if (child && typeof child.type === 'string') {
      walk(child, node);
    }
  }
}

walk(ast, null);

// de-dup geofsWrites by path, keep first kind
const writeMap = new Map();
for (const w of geofsWrites) {
  const k = w.path.join('.');
  if (!writeMap.has(k)) writeMap.set(k, w);
}

const result = {
  topLevel,
  geofsWrites: Array.from(writeMap.values()),
  geofsReads: Array.from(geofsReads).sort(),
};

const json = JSON.stringify(result, null, 2);
if (OUT) {
  fs.writeFileSync(OUT, json);
  console.log('Wrote', OUT, json.length, 'bytes');
} else {
  console.log(json);
}
