#!/usr/bin/env node
/**
 * One-shot transformation of src/types/geofs.d.ts:
 *  - make it a module importing real `cesium`
 *  - wrap all ambient declarations in `declare global { ... }`
 *  - drop the hand-rolled structural Cesium/JQuery stand-ins (keep Vec2)
 *  - replace every CesiumXxx token with the real Cesium.Xxx reference
 *  - replace JQueryLike with the real global JQuery type
 */
import fs from 'fs';

const FILE = 'src/types/geofs.d.ts';
let s = fs.readFileSync(FILE, 'utf8');

// 1. Remove the structural stand-in block (comment .. JQueryLike), keep Vec2.
const startMarker = '/**\n * Structural stand-ins';
const endMarker = 'interface Math {';
const startIdx = s.indexOf(startMarker);
const endIdx = s.indexOf(endMarker);
if (startIdx === -1 || endIdx === -1) throw new Error('structural block markers not found');
const block = s.slice(startIdx, endIdx);
const vec2Match = block.match(/type Vec2 = \{ x: number; y: number \};/);
const vec2 = vec2Match ? vec2Match[0] : 'type Vec2 = { x: number; y: number };';
s = s.slice(0, startIdx) + vec2 + '\n\n' + s.slice(endIdx);

// 2. Insert the cesium import + open `declare global` before the first declaration.
const bodyStart = s.indexOf('declare const GRAVITY');
if (bodyStart === -1) throw new Error('body start not found');
s = s.slice(0, bodyStart) + "import * as Cesium from 'cesium';\n\ndeclare global {\n" + s.slice(bodyStart);

// 3. Close `declare global` and make it a module.
s = s.replace(/\s*$/, '\n') + '\n}\n\nexport {};\n';

// 4. Token replacements — word-boundary, all map to real Cesium exports.
const reps = [
  ['CesiumWebMercatorTilingScheme', 'Cesium.WebMercatorTilingScheme'],
  ['CesiumEllipsoidSurfaceAppearance', 'Cesium.EllipsoidSurfaceAppearance'],
  ['CesiumGroundPrimitive', 'Cesium.GroundPrimitive'],
  ['CesiumPostProcessStage', 'Cesium.PostProcessStage'],
  ['CesiumPrimitiveCollection', 'Cesium.PrimitiveCollection'],
  ['CesiumLabelCollection', 'Cesium.LabelCollection'],
  ['CesiumBillboardCollection', 'Cesium.BillboardCollection'],
  ['CesiumImageryLayer', 'Cesium.ImageryLayer'],
  ['CesiumDistanceDisplayCondition', 'Cesium.DistanceDisplayCondition'],
  ['CesiumNearFarScalar', 'Cesium.NearFarScalar'],
  ['CesiumCartographic', 'Cesium.Cartographic'],
  ['CesiumCartesian3', 'Cesium.Cartesian3'],
  ['CesiumTilingScheme', 'Cesium.TilingScheme'],
  ['CesiumTileset', 'Cesium.Cesium3DTileset'],
  ['CesiumModelNode', 'Cesium.ModelNode'],
  ['CesiumModel', 'Cesium.Model'],
  ['CesiumScene', 'Cesium.Scene'],
  ['CesiumViewer', 'Cesium.Viewer'],
  ['CesiumCamera', 'Cesium.Camera'],
  ['CesiumEntity', 'Cesium.Entity'],
  ['CesiumColor', 'Cesium.Color'],
  ['CesiumQuaternion', 'Cesium.Quaternion'],
  ['CesiumMaterial', 'Cesium.Material'],
  ['JQueryLike', 'JQuery'],
];
for (const [from, to] of reps) {
  const re = new RegExp('\\b' + from + '\\b', 'g');
  s = s.replace(re, to);
}

fs.writeFileSync(FILE, s);
console.log('Done. lines:', s.split('\n').length, '| any left:', (s.match(/\bany\b/g) || []).length);
