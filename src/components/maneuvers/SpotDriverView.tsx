/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

// Driver's view of a junction scene. three.js is imported by name and this module is only
// loaded (lazy) when the driver's view is shown, so ordinary users never download it.

import { useEffect, useRef } from 'react';
import {
  ACESFilmicToneMapping,
  BackSide,
  BoxGeometry,
  BufferGeometry,
  CanvasTexture,
  CircleGeometry,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  DoubleSide,
  Float32BufferAttribute,
  FrontSide,
  Fog,
  Group,
  HemisphereLight,
  InstancedMesh,
  Material,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  RepeatWrapping,
  Scene,
  Shape,
  ShapeUtils,
  SphereGeometry,
  SRGBColorSpace,
  Sprite,
  SpriteMaterial,
  Texture,
  Vector2,
  Vector3,
  WebGLRenderer,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { arrowPolygons, type ArmId, type CarColour, type ClipSpec, type Poly, type SceneSign, type SignalColour, type SignKind, type SpotScene } from '../../data/spotScenes/types';
import { litLamps, stateAt } from '../../utils/spotTimeline';
import { buildVehicle, type VehicleModel, type VehicleType } from './spotCarModels';
import { buildCockpit, EYE_COCKPIT } from './spotCockpit';
import { cobbleCanvas, crossingFlats, crossingGeometry } from './spotCrossing';
import { facadeCanvas, facadeGeometry } from './spotFacade';
import { buildFigure, type FigureModel } from './spotFigures';
import { asphaltCanvas, blobCanvas, crownCards, FOG_COLOUR, grainCanvas, grassCanvas, lcg, leafCanvas, makeTexture, skyCanvas, treelineCanvas, wearCanvas, type LeafKind } from './spotLook';

const CAR_HEX: Record<CarColour, string> = {
  blue: '#2f6fdd', gray: '#a3aab5', slate: '#4b5a6e', red: '#d33a2c', green: '#2f9e5b', sand: '#d9c392', bordeaux: '#8e2b3a', navy: '#24407a',
};
const LAMP_ON = { red: '#ff2d1f', yellow: '#ffc400', green: '#19d65c' } as const;
const LAMP_OFF = { red: '#3a1412', yellow: '#3a2f0c', green: '#0d2a17' } as const;

export interface SpotDriverViewProps {
  scene: SpotScene;
  clip: ClipSpec;
  time: number;
  /** True: interior with dashboard, wheel, pillar and mirrors. False: the clean driver's view. */
  cockpit: boolean;
  /** Reports an unrecoverable problem (no WebGL, context lost) so the player can fall back. */
  onFail: (reason: string) => void;
}

interface Api {
  render: (t: number) => void;
  resize: () => void;
  dispose: () => void;
  /** Cockpit view (interior and mirrors) or the clean driver's view. */
  setCockpit: (on: boolean) => void;
}

function colourize(g0: BufferGeometry, hex: string): BufferGeometry {
  // merging needs every part non-indexed
  const g = g0.index ? g0.toNonIndexed() : g0;
  if (g !== g0) g0.dispose();
  const c = new Color(hex);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  g.setAttribute('color', new Float32BufferAttribute(arr, 3));
  return g;
}

function box(w: number, h: number, d: number, x: number, y: number, z: number, hex: string, rotZ = 0): BufferGeometry {
  const g = new BoxGeometry(w, h, d);
  if (rotZ) g.rotateZ(rotZ);
  g.translate(x, y, z);
  return colourize(g, hex);
}

/** Flat triangles (x, height, -y) from world-metre polygons (concave ones are triangulated). */
function flatGeometry(polys: readonly Poly[], h: number): BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  // every triangle counter-clockwise seen from above, so the front side (and its light) points up
  const tri = (a: readonly [number, number], b: readonly [number, number], c: readonly [number, number]) => {
    const cross = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    for (const q of cross >= 0 ? [a, b, c] : [a, c, b]) { pos.push(q[0], h, -q[1]); uv.push(q[0], q[1]); }
  };
  for (const p of polys) {
    if (p.length <= 4) {
      for (let i = 1; i < p.length - 1; i++) tri(p[0], p[i], p[i + 1]);
    } else {
      const contour = p.map(([x, y]) => new Vector2(x, y));
      for (const f of ShapeUtils.triangulateShape(contour, [])) tri(p[f[0]], p[f[1]], p[f[2]]);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2)); // world metres, scaled by the texture repeat
  // everything flat is lit as facing up, whatever the polygon winding
  g.setAttribute('normal', new Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
  return g;
}

// ---- sign atlas: own drawings (simple shapes, no copied artwork), front cells and grey backs
const ATLAS_W = 1024;
const ATLAS_H = 1024;
interface Cell { x: number; y: number; w: number; h: number }
const CELL: Record<SignKind | 'bus' | `${SignKind}Back`, Cell> = {
  s205: { x: 0, y: 0, w: 128, h: 128 }, s222: { x: 128, y: 0, w: 128, h: 128 }, s306: { x: 256, y: 0, w: 128, h: 128 }, s350: { x: 384, y: 0, w: 128, h: 128 },
  s222l: { x: 896, y: 0, w: 128, h: 128 }, s301: { x: 512, y: 384, w: 128, h: 128 },
  chevron: { x: 512, y: 0, w: 128, h: 128 }, dirStack: { x: 640, y: 0, w: 128, h: 128 }, cityLimit: { x: 768, y: 0, w: 128, h: 128 },
  plateOest: { x: 0, y: 256, w: 512, h: 96 }, plateGlinder: { x: 512, y: 256, w: 512, h: 96 },
  s205Back: { x: 0, y: 128, w: 128, h: 128 }, s222Back: { x: 128, y: 128, w: 128, h: 128 }, s306Back: { x: 256, y: 128, w: 128, h: 128 }, s350Back: { x: 384, y: 128, w: 128, h: 128 },
  s222lBack: { x: 896, y: 128, w: 128, h: 128 }, s301Back: { x: 640, y: 384, w: 128, h: 128 },
  chevronBack: { x: 512, y: 128, w: 128, h: 128 }, dirStackBack: { x: 640, y: 128, w: 128, h: 128 }, cityLimitBack: { x: 768, y: 128, w: 128, h: 128 },
  plateOestBack: { x: 768, y: 128, w: 128, h: 128 }, plateGlinderBack: { x: 768, y: 128, w: 128, h: 128 },
  bus: { x: 0, y: 384, w: 512, h: 128 },
  s267: { x: 768, y: 384, w: 128, h: 128 }, plateCyclePed: { x: 896, y: 384, w: 128, h: 128 },
  // same outlines as signs that are already there: the grey backs are shared, the direction-sign mast is grey on both sides (no text)
  s267Back: { x: 128, y: 128, w: 128, h: 128 }, plateCyclePedBack: { x: 384, y: 128, w: 128, h: 128 },
  dirMast: { x: 640, y: 128, w: 128, h: 128 }, dirMastBack: { x: 640, y: 128, w: 128, h: 128 },
  s274: { x: 0, y: 512, w: 128, h: 128 }, s274v50: { x: 128, y: 512, w: 128, h: 128 }, s2742: { x: 256, y: 512, w: 128, h: 128 },
  s274Back: { x: 128, y: 128, w: 128, h: 128 }, s274v50Back: { x: 128, y: 128, w: 128, h: 128 }, s2742Back: { x: 384, y: 128, w: 128, h: 128 },
  plateWerktags: { x: 384, y: 512, w: 256, h: 144 }, plateWerktagsBack: { x: 640, y: 512, w: 256, h: 144 },
  // in the far corner, so that the small mipmaps of the signs above stay as they are
  s274Kita: { x: 880, y: 664, w: 144, h: 360 }, s274KitaBack: { x: 720, y: 664, w: 144, h: 360 },
  // drawn only for a scene that has them (drawClosed), so the atlas of every other scene keeps each pixel and mipmap
  s250: { x: 0, y: 768, w: 128, h: 128 }, s2741: { x: 128, y: 768, w: 128, h: 128 }, plateAnlieger: { x: 256, y: 768, w: 256, h: 112 },
  // drawn only for a scene with a green arrow plate (drawArrows)
  s209: { x: 0, y: 896, w: 128, h: 128 }, s720: { x: 128, y: 896, w: 128, h: 128 }, s209Back: { x: 128, y: 128, w: 128, h: 128 }, s720Back: { x: 384, y: 128, w: 128, h: 128 },
  s250Back: { x: 128, y: 128, w: 128, h: 128 }, s2741Back: { x: 384, y: 128, w: 128, h: 128 }, plateAnliegerBack: { x: 256, y: 896, w: 256, h: 112 },
};
const SIGN_SIZE: Record<SignKind, [number, number]> = {
  s205: [1.0, 1.0], s222: [0.8, 0.8], s222l: [0.8, 0.8], s301: [1.0, 1.0], s306: [0.9, 0.9], s350: [0.8, 0.8], chevron: [0.5, 1.2], dirStack: [1.5, 1.1], cityLimit: [1.2, 0.9], plateOest: [1.5, 0.28], plateGlinder: [1.5, 0.28],
  s267: [0.8, 0.8], plateCyclePed: [0.5, 0.5], dirMast: [1.7, 1.3],
  s274: [0.8, 0.8], s274v50: [0.8, 0.8], s2742: [0.9, 0.9], plateWerktags: [0.8, 0.45],
  s274Kita: [1.0, 2.5],
  s250: [0.8, 0.8], s2741: [0.84, 0.84], plateAnlieger: [0.8, 0.35],
  s209: [0.8, 0.8], s720: [0.5, 0.5],
};

function drawAtlas(ctx: CanvasRenderingContext2D) {
  const GREY = '#8a919c';
  const at = (c: Cell, fn: () => void) => { ctx.save(); ctx.translate(c.x, c.y); ctx.beginPath(); ctx.rect(0, 0, c.w, c.h); ctx.clip(); fn(); ctx.restore(); };
  const tri = () => { ctx.beginPath(); ctx.moveTo(64, 116); ctx.lineTo(12, 22); ctx.lineTo(116, 22); ctx.closePath(); };
  const disc = () => { ctx.beginPath(); ctx.arc(64, 64, 58, 0, Math.PI * 2); };
  const diamond = () => { ctx.beginPath(); ctx.moveTo(64, 6); ctx.lineTo(122, 64); ctx.lineTo(64, 122); ctx.lineTo(6, 64); ctx.closePath(); };
  const square = () => { ctx.beginPath(); ctx.roundRect(8, 8, 112, 112, 12); };
  const plate = () => { ctx.beginPath(); ctx.roundRect(14, 40, 100, 52, 6); };
  const tall = () => { ctx.beginPath(); ctx.rect(24, 4, 80, 120); };
  const back = (k: SignKind, shape: () => void) => at(CELL[`${k}Back` as `${SignKind}Back`], () => { shape(); ctx.fillStyle = GREY; ctx.fill(); });
  ctx.clearRect(0, 0, ATLAS_W, ATLAS_H);
  ctx.lineJoin = 'round';
  // 205: give way, white triangle with red border, point down
  at(CELL.s205, () => { tri(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 15; ctx.strokeStyle = '#d4141c'; ctx.stroke(); });
  back('s205', tri);
  // 222: blue disc, white arrow pointing down to the right (pass on the right); the mirrored one points down to the left
  const s222 = (cell: Cell, flip: boolean) => at(cell, () => {
    if (flip) { ctx.translate(128, 0); ctx.scale(-1, 1); }
    disc(); ctx.fillStyle = '#0b5fb0'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 14; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(40, 38); ctx.lineTo(80, 78); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(94, 92); ctx.lineTo(62, 88); ctx.lineTo(88, 62); ctx.closePath(); ctx.fill();
  });
  s222(CELL.s222, false);
  s222(CELL.s222l, true);
  back('s222', disc);
  back('s222l', disc);
  // 301: white triangle, point up, red border, thick black arrow
  const triUp = () => { ctx.beginPath(); ctx.moveTo(64, 12); ctx.lineTo(12, 104); ctx.lineTo(116, 104); ctx.closePath(); };
  at(CELL.s301, () => {
    triUp(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 15; ctx.strokeStyle = '#d4141c'; ctx.stroke();
    ctx.fillStyle = '#111827';
    ctx.fillRect(55, 62, 18, 32);
    ctx.beginPath(); ctx.moveTo(64, 38); ctx.lineTo(40, 66); ctx.lineTo(88, 66); ctx.closePath(); ctx.fill();
  });
  back('s301', triUp);
  // 306: yellow diamond with white and black edge
  at(CELL.s306, () => {
    diamond(); ctx.fillStyle = '#111827'; ctx.fill();
    ctx.save(); ctx.translate(64, 64); ctx.scale(0.88, 0.88); ctx.translate(-64, -64); diamond(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
    ctx.save(); ctx.translate(64, 64); ctx.scale(0.72, 0.72); ctx.translate(-64, -64); diamond(); ctx.fillStyle = '#f7c600'; ctx.fill(); ctx.restore();
  });
  back('s306', diamond);
  // 350: pedestrian crossing, blue square with white triangle and a walking figure
  at(CELL.s350, () => {
    square(); ctx.fillStyle = '#0b5fb0'; ctx.fill();
    ctx.beginPath(); ctx.moveTo(64, 18); ctx.lineTo(18, 102); ctx.lineTo(110, 102); ctx.closePath(); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.fillStyle = '#111827'; ctx.strokeStyle = '#111827'; ctx.lineCap = 'round'; ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(62, 48, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(62, 58); ctx.lineTo(64, 80); ctx.moveTo(64, 80); ctx.lineTo(54, 96); ctx.moveTo(64, 80); ctx.lineTo(74, 96); ctx.moveTo(62, 62); ctx.lineTo(76, 72); ctx.stroke();
  });
  back('s350', square);
  // red and white chevron plate
  at(CELL.chevron, () => {
    tall(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.clip();
    ctx.fillStyle = '#d4141c';
    for (let k = -2; k < 6; k++) { ctx.beginPath(); ctx.moveTo(24, k * 30); ctx.lineTo(104, k * 30 + 40); ctx.lineTo(104, k * 30 + 66); ctx.lineTo(24, k * 30 + 26); ctx.closePath(); ctx.fill(); }
  });
  back('chevron', tall);
  // direction sign stack: three blank white arrow plates (no place names)
  at(CELL.dirStack, () => {
    for (let k = 0; k < 3; k++) {
      const y = 8 + k * 40;
      ctx.beginPath(); ctx.roundRect(8, y, 112, 32, 4); ctx.fillStyle = '#f3f4f6'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#6b7280'; ctx.stroke();
      ctx.fillStyle = '#374151';
      const dir = k === 1 ? -1 : 1;
      ctx.fillRect(34, y + 13, 60, 6);
      ctx.beginPath(); ctx.moveTo(dir > 0 ? 104 : 24, y + 16); ctx.lineTo(dir > 0 ? 86 : 42, y + 5); ctx.lineTo(dir > 0 ? 86 : 42, y + 27); ctx.closePath(); ctx.fill();
    }
  });
  back('dirStack', () => { ctx.beginPath(); ctx.rect(8, 8, 112, 112); });
  // city limit: plain yellow plate, no text
  at(CELL.cityLimit, () => { ctx.beginPath(); ctx.roundRect(6, 14, 116, 100, 8); ctx.fillStyle = '#f7c600'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#111827'; ctx.stroke(); });
  at(CELL.cityLimitBack, () => { ctx.beginPath(); ctx.roundRect(6, 14, 116, 100, 8); ctx.fillStyle = GREY; ctx.fill(); });
  // street name plates
  const nameplate = (c: Cell, text: string) => at(c, () => {
    ctx.beginPath(); ctx.roundRect(4, 4, c.w - 8, c.h - 8, 10); ctx.fillStyle = '#23405a'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 54px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, c.w / 2, c.h / 2 + 3, c.w - 40);
  });
  nameplate(CELL.plateOest, 'Oststeinbeker Weg');
  nameplate(CELL.plateGlinder, 'Glinder Straße');
  // 267: no entry, red disc with a white bar
  at(CELL.s267, () => { disc(); ctx.fillStyle = '#d4141c'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke(); ctx.fillStyle = '#ffffff'; ctx.fillRect(24, 52, 80, 24); });
  // white plate with a bicycle and a walking figure
  at(CELL.plateCyclePed, () => {
    square(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 4; ctx.strokeStyle = '#111827'; ctx.stroke();
    ctx.lineWidth = 5; ctx.lineCap = 'round';
    for (const cx of [30, 64]) { ctx.beginPath(); ctx.arc(cx, 82, 13, 0, Math.PI * 2); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(30, 82); ctx.lineTo(40, 60); ctx.lineTo(58, 60); ctx.lineTo(46, 82); ctx.closePath(); ctx.moveTo(64, 82); ctx.lineTo(56, 50); ctx.stroke();
    ctx.fillStyle = '#111827'; ctx.beginPath(); ctx.arc(96, 36, 7, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.moveTo(96, 48); ctx.lineTo(96, 72); ctx.lineTo(88, 96); ctx.moveTo(96, 72); ctx.lineTo(105, 96); ctx.moveTo(96, 53); ctx.lineTo(107, 64); ctx.stroke();
  });
  // 274: speed limit, white disc with a red ring
  const s274 = (cell: Cell, text: string) => at(cell, () => {
    disc(); ctx.fillStyle = '#d4141c'; ctx.fill();
    ctx.beginPath(); ctx.arc(64, 64, 44, 0, Math.PI * 2); ctx.fillStyle = '#ffffff'; ctx.fill();
    ctx.fillStyle = '#111827'; ctx.font = 'bold 54px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 64, 67);
  });
  s274(CELL.s274, '30');
  s274(CELL.s274v50, '50');
  // 274.2: end of a 30 zone, white square with everything in grey, crossed out by dark diagonal bars
  at(CELL.s2742, () => {
    square(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.clip();
    ctx.beginPath(); ctx.arc(64, 52, 32, 0, Math.PI * 2); ctx.lineWidth = 9; ctx.strokeStyle = '#7f8792'; ctx.stroke();
    ctx.fillStyle = '#7f8792'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 34px sans-serif'; ctx.fillText('30', 64, 54);
    ctx.font = 'bold 22px sans-serif'; ctx.fillText('ZONE', 64, 103);
    ctx.lineWidth = 2.5; ctx.strokeStyle = '#1f2937';
    for (const o of [-14, -7, 0, 7, 14]) { ctx.beginPath(); ctx.moveTo(8 + o, 120 + o); ctx.lineTo(120 + o, 8 + o); ctx.stroke(); }
  });
  // supplementary plate: working days, 6 to 22 h
  const wide = () => { ctx.beginPath(); ctx.roundRect(4, 4, 248, 136, 10); };
  at(CELL.plateWerktags, () => {
    wide(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#111827'; ctx.stroke();
    ctx.fillStyle = '#111827'; ctx.font = 'bold 50px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText('werktags', 128, 44, 228); ctx.fillText('6-22h', 128, 102, 228);
  });
  back('plateWerktags', wide);
  // one tall panel: 30, Kindergarten, 150 m between two arrows, Mo-Fr 6-19 h
  const panel = () => { ctx.beginPath(); ctx.roundRect(4, 4, 136, 352, 8); };
  at(CELL.s274Kita, () => {
    panel(); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#111827'; ctx.stroke();
    ctx.beginPath(); ctx.arc(72, 74, 50, 0, Math.PI * 2); ctx.lineWidth = 14; ctx.strokeStyle = '#d4141c'; ctx.stroke();
    ctx.fillStyle = '#111827'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 56px sans-serif'; ctx.fillText('30', 72, 77);
    ctx.font = 'bold 30px sans-serif'; ctx.fillText('Kindergarten', 72, 168, 124);
    ctx.fillText('150 m', 72, 220, 76);
    ctx.font = 'bold 36px sans-serif'; ctx.fillText('Mo-Fr', 72, 276, 116); ctx.fillText('6-19 h', 72, 320, 116);
    ctx.lineWidth = 5; ctx.strokeStyle = '#111827';
    for (const x of [20, 124]) { ctx.beginPath(); ctx.moveTo(x, 238); ctx.lineTo(x, 204); ctx.moveTo(x - 8, 214); ctx.lineTo(x, 203); ctx.lineTo(x + 8, 214); ctx.stroke(); }
  });
  back('s274Kita', panel);
  // road text BUS
  at(CELL.bus, () => { ctx.fillStyle = '#f4f6f8'; ctx.font = 'bold 118px sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText('BUS', 256, 66, 480); });
  void plate;
}

/** Closed to all vehicles (250), start of a 30 zone (274.1) and the plate "Anlieger frei". */
function drawClosed(ctx: CanvasRenderingContext2D) {
  const at = (c: Cell, fn: () => void) => { ctx.save(); ctx.translate(c.x, c.y); fn(); ctx.restore(); };
  const disc = (y: number, r: number, hex: string) => { ctx.beginPath(); ctx.arc(64, y, r, 0, Math.PI * 2); ctx.fillStyle = hex; ctx.fill(); };
  const text = (t: string, x: number, y: number, px: number, max: number) => { ctx.fillStyle = '#111827'; ctx.font = `bold ${px}px sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(t, x, y, max); };
  const panel = (w: number, h: number, hex: string) => { ctx.beginPath(); ctx.roundRect(3, 3, w - 6, h - 6, 10); ctx.fillStyle = hex; ctx.fill(); };
  at(CELL.s250, () => { disc(64, 60, '#d4141c'); disc(64, 42, '#ffffff'); });
  at(CELL.s2741, () => {
    panel(128, 128, '#ffffff'); ctx.lineWidth = 3; ctx.strokeStyle = '#111827'; ctx.stroke();
    disc(50, 40, '#d4141c'); disc(50, 30, '#ffffff');
    text('30', 64, 53, 38, 60); text('ZONE', 64, 109, 24, 100);
  });
  at(CELL.plateAnlieger, () => { panel(256, 112, '#ffffff'); ctx.lineWidth = 5; ctx.strokeStyle = '#111827'; ctx.stroke(); text('Anlieger', 128, 36, 46, 228); text('frei', 128, 80, 46, 228); });
  at(CELL.plateAnliegerBack, () => panel(256, 112, '#8a919c'));
}

/** Right only (209, blue disc with a white arrow) and the green arrow plate (720, black plate with a green arrow), both pointing right. */
function drawArrows(ctx: CanvasRenderingContext2D) {
  const arrow = (hex: string) => {
    ctx.fillStyle = hex;
    ctx.fillRect(24, 55, 48, 18);
    ctx.beginPath(); ctx.moveTo(106, 64); ctx.lineTo(66, 34); ctx.lineTo(66, 94); ctx.closePath(); ctx.fill();
  };
  ctx.save();
  ctx.translate(CELL.s209.x, CELL.s209.y);
  ctx.beginPath(); ctx.arc(64, 64, 58, 0, Math.PI * 2); ctx.fillStyle = '#0b5fb0'; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = '#ffffff'; ctx.stroke();
  arrow('#ffffff');
  ctx.translate(CELL.s720.x - CELL.s209.x, CELL.s720.y - CELL.s209.y);
  ctx.beginPath(); ctx.roundRect(4, 4, 120, 120, 8); ctx.fillStyle = '#0a0c0f'; ctx.fill(); ctx.lineWidth = 3; ctx.strokeStyle = '#e8edf2'; ctx.stroke();
  arrow('#12b34d');
  ctx.restore();
}

/** A tube (cylinder pieces) through 3D points, merged into one geometry. */
function tube(points: [number, number, number][], radius: number, hex: string, sides = 6): BufferGeometry[] {
  const out: BufferGeometry[] = [];
  const o = new Object3D();
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1];
    const b = points[i];
    const l = Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]);
    if (l < 1e-3) continue;
    const g = new CylinderGeometry(radius, radius, l + radius, sides);
    g.rotateX(Math.PI / 2); // axis along +z, which Object3D.lookAt turns towards the target
    o.position.set((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2);
    o.lookAt(b[0], b[1], b[2]);
    o.updateMatrix();
    g.applyMatrix4(o.matrix);
    out.push(colourize(g, hex));
  }
  return out;
}

// warm sun about 35 degrees above the horizon (0.4975 = 0.7106 * tan 35)
const SUN_DIR = new Vector3(-0.55, 0.4975, 0.45);
const EYE = 1.15;
/** Cockpit view: the eye (EYE_COCKPIT) is a little higher and the view tilted down a little, so the dash and the wheel fill the lower third. */
const COCKPIT_PITCH = 0.145; // downward tilt in radians
/** Vertical field of view of the cockpit: wider on a portrait stage, so the wheel and the instruments fit below the road. */
const cockpitFov = (aspect: number) => (aspect < 1 ? 76 : 68);
/** A shoulder check turns the head this much further in the cockpit (the scene's yaw suits the clean view). */
const SHOULDER_GAIN = 2.2;

function buildApi(canvas: HTMLCanvasElement, sc: SpotScene, clip: ClipSpec, onFail: (r: string) => void): Api {
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: false, powerPreference: 'low-power' });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.toneMapping = ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFSoftShadowMap;
  // phones: smaller shadow map and a pixel ratio of at most 1.5
  const mobile = (typeof window.matchMedia === 'function' && window.matchMedia('(pointer: coarse)').matches) || window.innerWidth < 768;
  renderer.shadowMap.autoUpdate = false; // refreshed only when a car has moved
  const aniso = Math.min(8, renderer.capabilities.getMaxAnisotropy());
  const disposables: { dispose: () => void }[] = [];
  const track = <T extends { dispose: () => void }>(o: T): T => { disposables.push(o); return o; };

  const scene = new Scene();
  scene.fog = new Fog(FOG_COLOUR, 55, 300);

  // ---- sky dome (gradient, soft clouds) and a small generated environment for reflections
  const skyTex = track(makeTexture(skyCanvas(SUN_DIR), aniso, false));
  const sky = new Mesh(track(new SphereGeometry(420, 48, 24)), track(new MeshBasicMaterial({ map: skyTex, side: BackSide, fog: false, depthWrite: false })));
  sky.renderOrder = -10;
  sky.frustumCulled = false;
  scene.add(sky);
  {
    const pmrem = new PMREMGenerator(renderer);
    const envScene = new Scene();
    const envGeo = new SphereGeometry(50, 32, 16);
    const envMat = new MeshBasicMaterial({ map: skyTex, side: BackSide });
    envScene.add(new Mesh(envGeo, envMat));
    const rt = pmrem.fromScene(envScene, 0.03);
    scene.environment = rt.texture;
    scene.environmentIntensity = 0.7;
    envGeo.dispose();
    envMat.dispose();
    pmrem.dispose();
    track(rt);
  }

  // late-afternoon sun with one soft shadow map around the junction
  const sun = new DirectionalLight('#ffe0b5', 3.0);
  sun.position.copy(SUN_DIR).multiplyScalar(110).add(new Vector3(0, 0, -4));
  sun.target.position.set(0, 0, -4);
  sun.castShadow = true;
  const shadowSize = mobile ? 1024 : 2048;
  sun.shadow.mapSize.set(shadowSize, shadowSize);
  Object.assign(sun.shadow.camera, { left: -48, right: 48, top: 48, bottom: -48, near: 1, far: 260 });
  sun.shadow.bias = -0.0004;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 3;
  scene.add(sun, sun.target);
  // soft fill from the sky and the ground
  scene.add(new HemisphereLight('#cfe3ff', '#7a8460', 0.55));

  const camera = new PerspectiveCamera(60, 4 / 3, 0.1, 700);
  camera.rotation.order = 'YXZ';
  scene.add(camera);

  // ---- textures (generated on small canvases, world metres as UVs)
  const rep = (t: Texture, perMetre: number) => { t.repeat.set(perMetre, perMetre); t.wrapS = RepeatWrapping; t.wrapT = RepeatWrapping; return t; };
  const asphaltTex = rep(track(makeTexture(asphaltCanvas(), aniso)), 1 / 12);
  const grassTex = rep(track(makeTexture(grassCanvas(), aniso)), 1 / 8);
  const grainTex = rep(track(makeTexture(grainCanvas(), aniso)), 1 / 2);
  const wearTex = rep(track(makeTexture(wearCanvas(), aniso)), 1 / 6);

  const surface = (map: Texture | null, hex: string, layer: number, rough = 0.9) => track(new MeshStandardMaterial({
    map, color: hex, roughness: rough, metalness: 0, side: layer > 0 ? DoubleSide : FrontSide,
    polygonOffset: layer > 0, polygonOffsetFactor: -layer, polygonOffsetUnits: -layer,
  }));
  const lambert = (hex: string, layer = 0) => surface(null, hex, layer, 0.85);
  const flat = (polys: readonly Poly[], mat: MeshStandardMaterial, h: number) => {
    if (polys.length === 0) return;
    const m = new Mesh(track(flatGeometry(polys, h)), mat);
    m.receiveShadow = true;
    scene.add(m);
  };

  // ---- ground (grass with large soft tone patches) and roads
  const groundGeo = track(new PlaneGeometry(900, 900, 48, 48));
  groundGeo.rotateX(-Math.PI / 2);
  {
    const gp = groundGeo.attributes.position;
    const uv = groundGeo.attributes.uv;
    const col = new Float32Array(gp.count * 3);
    const rnd = lcg(3);
    for (let i = 0; i < gp.count; i++) {
      const x = gp.getX(i);
      const z = gp.getZ(i);
      uv.setXY(i, x, -z);
      const k = 0.92 + 0.1 * Math.sin(x * 0.045 + 1.3) * Math.cos(z * 0.037) + (rnd() - 0.5) * 0.12;
      col[i * 3] = k * (0.96 + rnd() * 0.1);
      col[i * 3 + 1] = k;
      col[i * 3 + 2] = k * 0.92;
    }
    groundGeo.setAttribute('color', new Float32BufferAttribute(col, 3));
  }
  const ground = new Mesh(groundGeo, track(new MeshStandardMaterial({ map: grassTex, vertexColors: true, roughness: 1, metalness: 0 })));
  ground.position.y = -0.02;
  if (sc.wide) ground.position.set(sc.topView[0] + sc.topView[2] / 2, -0.02, sc.topView[1] + sc.topView[3] / 2);
  ground.receiveShadow = true;
  scene.add(ground);
  flat(sc.roads, surface(asphaltTex, '#ffffff', 1), 0);
  if (sc.surfaces) {
    const of = (kind: 'cobble' | 'paved') => sc.surfaces!.filter((q) => q.kind === kind).map((q) => q.poly);
    flat(of('cobble'), surface(rep(track(makeTexture(cobbleCanvas(), aniso)), 1 / 3), '#ffffff', 2, 0.95), 0.003);
    flat(of('paved'), surface(grainTex, '#a9a59d', 2, 0.95), 0.003);
  }
  flat(sc.cuts, surface(grassTex, '#ffffff', 2, 1), 0.004);
  flat(sc.islands, surface(grassTex, '#d4e2bd', 3, 1), 0.01);
  flat(sc.footpaths, surface(grainTex, '#c3c8d0', 3, 1), 0.008);
  flat(sc.cycle, surface(grainTex, '#a35b50', 3, 0.95), 0.01);
  flat([...sc.crossings, ...sc.lines, ...sc.stopLines, ...sc.zebra, ...sc.arrows.flatMap((a) => arrowPolygons(a.kind, a.x, a.y, a.heading))], surface(wearTex, '#eceef0', 4, 0.7), 0.01);

  // ---- level crossing and big things on the road: one merged mesh, plus the flat ballast and panel
  if (sc.crossing) {
    const { ballast, deck, grooves, tops } = crossingFlats(sc.crossing);
    flat(ballast, surface(grainTex, '#7d756b', 3, 1), 0.006);
    flat(deck, surface(grainTex, '#8b8e92', 5, 0.95), 0.012);
    flat(grooves, lambert('#1f2124', 6), 0.013);
    flat(tops, surface(null, '#e3e6ea', 7, 0.45), 0.014);
  }
  if (sc.crossing || sc.props) {
    const m = new Mesh(track(crossingGeometry(sc.crossing, sc.props)), track(new MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.7, metalness: 0.1 })));
    m.castShadow = true;
    m.receiveShadow = true;
    scene.add(m);
  }

  // ---- kerbs: straight pieces and corner arcs, all merged into one mesh
  const kerbs: BufferGeometry[] = [];
  for (const path of sc.kerbPaths) {
    for (let i = 1; i < path.length; i++) {
      const [x0, y0] = path[i - 1];
      const [x1, y1] = path[i];
      const len = Math.hypot(x1 - x0, y1 - y0);
      if (len < 0.01) continue;
      const g = new BoxGeometry(len + 0.05, 0.16, 0.3);
      g.rotateY(Math.atan2(y1 - y0, x1 - x0));
      g.translate((x0 + x1) / 2, 0.07, -(y0 + y1) / 2);
      kerbs.push(colourize(g, '#c9cdd4'));
    }
  }
  const kerbMesh = new Mesh(track(mergeGeometries(kerbs)), track(new MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.85, metalness: 0 })));
  kerbMesh.receiveShadow = true;
  scene.add(kerbMesh);
  kerbs.forEach((k) => k.dispose());

  // ---- woodland: crossed leaf cards (alpha textures, four variants), instanced, plus a hazy far tree line
  const dummy = new Object3D();
  const kinds: LeafKind[] = ['round', 'full', 'tall', 'conifer'];
  const crownDims: Record<LeafKind, [number, number, number]> = { round: [8.6, 7.8, 4.7], full: [10, 7.2, 4.3], tall: [6.6, 10.4, 5.6], conifer: [5.6, 10, 5.4] };
  const groups: { x: number; y: number; k: number; rot: number; tint: Color }[][] = kinds.map(() => []);
  const trng = lcg(55);
  sc.woods.forEach((t, i) => {
    const kind = t.broad ? i % 3 : 3;
    const v = 0.78 + trng() * 0.32;
    groups[kind].push({ x: t.x, y: t.y, k: (t.h / 8) * (1.3 + trng() * 0.25), rot: trng() * Math.PI, tint: new Color(v * (0.95 + trng() * 0.1), v, v * (0.9 + trng() * 0.1)) });
  });
  const treeMeshes: InstancedMesh[] = [];
  const trunkGeo = track(new CylinderGeometry(0.2, 0.32, 4.2, 5));
  trunkGeo.translate(0, 2.1, 0);
  const trunks = new InstancedMesh(trunkGeo, track(new MeshStandardMaterial({ color: '#43362a', roughness: 1, metalness: 0 })), sc.woods.length);
  let ti = 0;
  kinds.forEach((kind, ki) => {
    const list = groups[ki];
    if (list.length === 0) return;
    const [w, h, cy] = crownDims[kind];
    const tx = track(makeTexture(leafCanvas(kind, 40 + ki * 7), aniso, false));
    const mat = track(new MeshStandardMaterial({ map: tx, alphaTest: 0.5, side: DoubleSide, roughness: 1, metalness: 0, envMapIntensity: 0.5 }));
    const mesh = new InstancedMesh(track(crownCards(w, h, cy)), mat, list.length);
    list.forEach((q, i) => {
      dummy.position.set(q.x, 0, -q.y);
      dummy.rotation.set(0, q.rot, 0);
      dummy.scale.set(q.k, q.k, q.k);
      dummy.updateMatrix();
      mesh.setMatrixAt(i, dummy.matrix);
      mesh.setColorAt(i, q.tint);
      dummy.scale.set(q.k * 0.9, q.k * (kind === 'conifer' ? 0.55 : 0.85), q.k * 0.9);
      dummy.updateMatrix();
      trunks.setMatrixAt(ti++, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    if (mesh.instanceColor) mesh.instanceColor.needsUpdate = true;
    mesh.frustumCulled = false;
    treeMeshes.push(mesh);
    scene.add(mesh);
  });
  // low bushes at the foot of every third tree hide the bare stems in the depth rows
  {
    const bushTex = track(makeTexture(leafCanvas('full', 91), aniso, false));
    const bushMat = track(new MeshStandardMaterial({ map: bushTex, alphaTest: 0.5, side: DoubleSide, roughness: 1, metalness: 0, envMapIntensity: 0.5 }));
    const spots = sc.woods.filter((q, i) => i % 3 === 0 && q.bush !== false);
    const bushes = new InstancedMesh(track(crownCards(4.4, 3.2, 1.5)), bushMat, spots.length);
    spots.forEach((q, i) => {
      const k = 0.9 + trng() * 0.8;
      dummy.position.set(q.x + (trng() - 0.5) * 3, 0, -(q.y + (trng() - 0.5) * 3));
      dummy.rotation.set(0, trng() * Math.PI, 0);
      dummy.scale.set(k, k, k);
      dummy.updateMatrix();
      bushes.setMatrixAt(i, dummy.matrix);
      const v = 0.6 + trng() * 0.3;
      bushes.setColorAt(i, new Color(v, v * 1.05, v * 0.9));
    });
    bushes.instanceMatrix.needsUpdate = true;
    if (bushes.instanceColor) bushes.instanceColor.needsUpdate = true;
    bushes.frustumCulled = false;
    scene.add(bushes);
    treeMeshes.push(bushes);
  }
  trunks.count = ti;
  trunks.instanceMatrix.needsUpdate = true;
  trunks.frustumCulled = false;
  scene.add(trunks);
  disposables.push({ dispose: () => { treeMeshes.forEach((m) => m.dispose()); trunks.dispose(); } });
  let ring: Mesh;
  {
    const ringTex = track(makeTexture(treelineCanvas(), aniso, false));
    ringTex.wrapS = RepeatWrapping;
    ring = new Mesh(
      track(new CylinderGeometry(238, 238, 48, 64, 1, true)),
      track(new MeshBasicMaterial({ map: ringTex, alphaTest: 0.5, side: BackSide })),
    );
    ring.position.y = 22;
    ring.frustumCulled = false;
    scene.add(ring);
  }

  // ---- buildings and hedges: upright blocks on their ground outline
  if (sc.blocks) {
    const mats = {
      building: [surface(null, '#8d9097', 0, 0.95), surface(null, '#d3c8b8', 0, 0.95)], // roof, walls
      hedge: [surface(grassTex, '#7f9f62', 0, 1), surface(grassTex, '#6b8a52', 0, 1)],
    };
    const fronts = facadeGeometry(sc.blocks);
    if (fronts) {
      const m = new Mesh(track(fronts), track(new MeshStandardMaterial({ map: track(makeTexture(facadeCanvas(), aniso)), vertexColors: true, roughness: 0.95, metalness: 0 })));
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
    }
    for (const b of sc.blocks.filter((q) => !q.facade)) {
      const g = track(new ExtrudeGeometry(new Shape(b.poly.map(([x, y]) => new Vector2(x, y))), { depth: b.h, bevelEnabled: false }));
      g.rotateX(-Math.PI / 2); // (x, y, height) to (x, height, -y)
      const m = new Mesh(g, mats[b.kind]);
      m.castShadow = true;
      m.receiveShadow = true;
      scene.add(m);
    }
  }

  const poleGeo = track(new CylinderGeometry(0.08, 0.1, 7, 6));
  poleGeo.translate(0, 3.5, 0);
  const lampPoles = new InstancedMesh(poleGeo, lambert('#6b7686'), sc.lamps.length);
  const headGeo = track(new BoxGeometry(1.8, 0.14, 0.36));
  headGeo.translate(0.8, 7.0, 0);
  const lampHeads = new InstancedMesh(headGeo, lambert('#4b5563'), sc.lamps.length);
  sc.lamps.forEach((l, i) => {
    dummy.position.set(l.x, 0, -l.y);
    dummy.rotation.set(0, l.arm, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    lampPoles.setMatrixAt(i, dummy.matrix);
    lampHeads.setMatrixAt(i, dummy.matrix);
  });
  scene.add(lampPoles, lampHeads);

  // neutral blue advertising mast, no logos or text
  if (sc.adMast) {
    const mast = new Group();
    const mastPole = new Mesh(track(new CylinderGeometry(0.3, 0.45, 18, 8)), lambert('#cfd6df'));
    mastPole.position.y = 9;
    const panel = new Mesh(track(new BoxGeometry(5.5, 7.5, 0.4)), lambert('#aeb6c1'));
    panel.position.set(0, 16, 0);
    const panelInner = new Mesh(track(new BoxGeometry(4.6, 5.8, 0.42)), lambert('#e3e7ec'));
    panelInner.position.set(0, 16, 0);
    mast.add(mastPole, panel, panelInner);
    mast.position.set(sc.adMast.x, 0, -sc.adMast.y);
    mast.rotation.y = -0.6;
    scene.add(mast);
  }

  // power pylons (one merged lattice mast, instanced)
  const pylonGeo = track(mergeGeometries([
    ...tube([[0, 0, 0], [0, 40, 0]], 1.2, '#8793a3', 4),
    ...tube([[-9, 33, 0], [9, 33, 0]], 0.35, '#8793a3', 4),
    ...tube([[-6.5, 27, 0], [6.5, 27, 0]], 0.35, '#8793a3', 4),
    ...tube([[-3, 0, 0], [0, 40, 0], [3, 0, 0]], 0.3, '#8793a3', 4),
  ]));
  const pylons = new InstancedMesh(pylonGeo, track(new MeshStandardMaterial({ roughness: 0.8, metalness: 0.05, color: '#ffffff', vertexColors: true })), sc.pylons.length);
  sc.pylons.forEach((q, i) => {
    dummy.position.set(q.x, 0, -q.y);
    dummy.rotation.set(0, q.rot, 0);
    dummy.scale.set(1, 1, 1);
    dummy.updateMatrix();
    pylons.setMatrixAt(i, dummy.matrix);
  });
  pylons.frustumCulled = false;
  scene.add(pylons);

  const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v));
  const smooth = (u: number) => { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); };

  // ---- signs: one atlas texture, all signs merged into one mesh (front and grey back)
  const atlasCanvas = document.createElement('canvas');
  atlasCanvas.width = ATLAS_W;
  atlasCanvas.height = ATLAS_H;
  const actx = atlasCanvas.getContext('2d');
  if (actx) {
    drawAtlas(actx);
    if (sc.signs.some((q) => q.kind === 's250')) drawClosed(actx);
    if (sc.signs.some((q) => q.kind === 's720')) drawArrows(actx);
  }
  const atlas = track(new CanvasTexture(atlasCanvas));
  atlas.colorSpace = SRGBColorSpace;
  atlas.anisotropy = 4;
  const uvOf = (c: Cell) => ({ u0: c.x / ATLAS_W, u1: (c.x + c.w) / ATLAS_W, v1: 1 - c.y / ATLAS_H, v0: 1 - (c.y + c.h) / ATLAS_H });
  const signPos: number[] = [];
  const signUv: number[] = [];
  const signIdx: number[] = [];
  const addSign = (sg: SceneSign) => {
    const [w, h] = SIGN_SIZE[sg.kind].map((v) => v * (sg.scale ?? 1));
    const nx = Math.cos(sg.facing);
    const ny = Math.sin(sg.facing);
    const rx = -ny; // reader's right
    const ry = nx;
    const quad = (cell: Cell, off: number, flip: boolean) => {
      const base = signPos.length / 3;
      const cx = sg.x + nx * off;
      const cy = sg.y + ny * off;
      const { u0, u1, v0, v1 } = uvOf(cell);
      const corners: [number, number, number, number, number][] = [
        [-1, -1, u0, v0, 0], [1, -1, u1, v0, 0], [1, 1, u1, v1, 0], [-1, 1, u0, v1, 0],
      ];
      for (const [kx, kz, u, v] of corners) {
        signPos.push(cx + rx * kx * (w / 2), sg.z + kz * (h / 2), -(cy + ry * kx * (w / 2)));
        signUv.push(u, v);
      }
      if (flip) signIdx.push(base, base + 3, base + 2, base, base + 2, base + 1);
      else signIdx.push(base, base + 1, base + 2, base, base + 2, base + 3);
    };
    quad(CELL[sg.kind], 0.02, false);
    quad(CELL[`${sg.kind}Back` as `${SignKind}Back`], -0.02, true);
  };
  sc.signs.forEach((sg) => {
    addSign(sg);
    if (sg.plate) addSign({ ...sg, kind: sg.plate, z: sg.z - ((SIGN_SIZE[sg.kind][1] + SIGN_SIZE[sg.plate][1]) / 2) * (sg.scale ?? 1) - 0.03 });
    if (sg.above) addSign({ ...sg, kind: sg.above, z: sg.z + ((SIGN_SIZE[sg.kind][1] + SIGN_SIZE[sg.above][1]) / 2) * (sg.scale ?? 1) + 0.03 });
  });
  const signGeo = track(new BufferGeometry());
  signGeo.setAttribute('position', new Float32BufferAttribute(signPos, 3));
  signGeo.setAttribute('uv', new Float32BufferAttribute(signUv, 2));
  signGeo.setIndex(signIdx);
  signGeo.computeVertexNormals();
  scene.add(new Mesh(signGeo, track(new MeshStandardMaterial({ roughness: 0.8, metalness: 0.05, map: atlas, alphaTest: 0.45, side: FrontSide }))));
  // road text BUS (flat, stretched along the driving direction as on real roads)
  {
    const pos: number[] = [];
    const uv: number[] = [];
    const { u0, u1, v0, v1 } = uvOf(CELL.bus);
    // the cell is wide: write it across the lane, so the reader (driving along) sees it upright
    sc.busMarks.forEach((m) => {
      const f: [number, number] = [Math.cos(m.heading), Math.sin(m.heading)];
      const r: [number, number] = [Math.sin(m.heading), -Math.cos(m.heading)];
      const along = 3.6;
      const across = 1.5;
      const corner = (a: number, b: number): [number, number, number] => [m.x + f[0] * a * along + r[0] * b * across, 0.012, -(m.y + f[1] * a * along + r[1] * b * across)];
      // texture: wide text, so its x axis runs along the lane's forward direction rotated: letters read left to right across the lane
      const rear = -0.5;
      const front = 0.5;
      const q = [corner(rear, -0.5), corner(rear, 0.5), corner(front, 0.5), corner(front, -0.5)];
      // text baseline across the lane (left to right), top towards the driving direction
      const uvq: [number, number][] = [[u0, v0], [u1, v0], [u1, v1], [u0, v1]];
      [0, 1, 2, 0, 2, 3].forEach((k) => { pos.push(...q[k]); uv.push(...uvq[k]); });
    });
    if (pos.length) {
      const g = track(new BufferGeometry());
      g.setAttribute('position', new Float32BufferAttribute(pos, 3));
      g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
      g.setAttribute('normal', new Float32BufferAttribute(pos.map((_, i) => (i % 3 === 1 ? 1 : 0)), 3));
      scene.add(new Mesh(g, track(new MeshStandardMaterial({ roughness: 0.8, metalness: 0.05, map: atlas, alphaTest: 0.4, side: DoubleSide, polygonOffset: true, polygonOffsetFactor: -5, polygonOffsetUnits: -5 }))));
    }
  }

  // ---- signal masts, arms, heads, lamps (one merged housing mesh, one merged mesh per arm and lamp colour)
  const glowCanvas = document.createElement('canvas');
  glowCanvas.width = glowCanvas.height = 64;
  const gctx = glowCanvas.getContext('2d');
  if (gctx) {
    const grad = gctx.createRadialGradient(32, 32, 0, 32, 32, 32);
    grad.addColorStop(0, 'rgba(255,255,255,0.9)');
    grad.addColorStop(0.35, 'rgba(255,255,255,0.35)');
    grad.addColorStop(1, 'rgba(255,255,255,0)');
    gctx.fillStyle = grad;
    gctx.fillRect(0, 0, 64, 64);
  }
  const glowTex = track(new CanvasTexture(glowCanvas));
  glowTex.colorSpace = SRGBColorSpace;
  const lampGeo = new CircleGeometry(0.38, 16);
  const poleParts: BufferGeometry[] = [];
  const housingParts: BufferGeometry[] = [];
  const headMat = new Object3D();
  // masts: one per foot, as tall as the tallest head or arm on it
  const feet = new Map<string, { x: number; y: number; top: number }>();
  sc.signals.forEach((sg) => {
    const key = `${sg.foot[0].toFixed(2)},${sg.foot[1].toFixed(2)}`;
    const f = feet.get(key);
    feet.set(key, { x: sg.foot[0], y: sg.foot[1], top: Math.max(f?.top ?? 0, sg.top) });
  });
  feet.forEach((f) => poleParts.push(...tube([[f.x, 0, -f.y], [f.x, f.top, -f.y]], 0.12, '#7b8594', 8)));
  sc.signs.filter((q) => q.post).forEach((q) => {
    const h = q.above ? -SIGN_SIZE[q.kind][1] * (q.scale ?? 1) : SIGN_SIZE[q.kind][1]; // behind the lower sign up to the one above it
    poleParts.push(...tube([[q.x - Math.cos(q.facing) * 0.06, 0, -(q.y - Math.sin(q.facing) * 0.06)], [q.x - Math.cos(q.facing) * 0.06, q.z - h / 2 + 0.05, -(q.y - Math.sin(q.facing) * 0.06)]], 0.045, '#7b8594', 6));
  });
  interface LampRef { arm: ArmId; kind: 'red' | 'yellow' | 'green'; glow: Sprite; fx: number; fz: number; hx: number; hy: number; hz: number }
  const lampRefs: LampRef[] = [];
  const lampParts: Record<string, BufferGeometry[]> = {};
  sc.signals.forEach((sg) => {
    const scale = 0.37;
    headMat.position.set(sg.x, sg.z, -sg.y);
    headMat.rotation.set(0, Math.atan2(Math.cos(sg.facing), -Math.sin(sg.facing)), 0);
    headMat.scale.setScalar(scale);
    headMat.updateMatrix();
    const place = (g0: BufferGeometry) => { g0.applyMatrix4(headMat.matrix); return g0; };
    // dark green housing with a thin white rim (a frame, so the back stays dark)
    housingParts.push(place(box(1.0, 3.05, 0.3, 0, 0, 0.1, '#243d33')));
    for (const [w, h, x, y] of [[1.2, 0.1, 0, 1.55], [1.2, 0.1, 0, -1.55], [0.1, 3.2, -0.55, 0], [0.1, 3.2, 0.55, 0]]) housingParts.push(place(box(w, h, 0.1, x, y, 0.2, '#e8edf2')));
    // rounded visors (half tubes) over each lamp
    for (let i = 0; i < 3; i++) {
      const hood = new CylinderGeometry(0.44, 0.44, 0.46, 14, 1, true, Math.PI / 2, Math.PI);
      hood.rotateX(Math.PI / 2);
      hood.translate(0, 1 - i, 0.48);
      housingParts.push(place(colourize(hood, '#1b2d26')));
    }
    (['red', 'yellow', 'green'] as const).forEach((kind, i) => {
      const lg = lampGeo.clone();
      lg.translate(0, 1 - i, 0.27);
      lg.applyMatrix4(headMat.matrix);
      (lampParts[`${sg.arm}-${kind}`] ??= []).push(lg);
      const glow = new Sprite(track(new SpriteMaterial({ map: glowTex, color: LAMP_ON[kind], opacity: 0.5, depthWrite: false, transparent: true })));
      glow.position.set(sg.x + Math.cos(sg.facing) * 0.25 * scale * 1.0, sg.z + (1 - i) * scale, -(sg.y + Math.sin(sg.facing) * 0.25 * scale));
      glow.scale.set(0.95, 0.95, 1);
      glow.visible = false;
      scene.add(glow);
      lampRefs.push({ arm: sg.arm, kind, glow, fx: Math.cos(sg.facing), fz: -Math.sin(sg.facing), hx: sg.x, hy: sg.y, hz: sg.z });
    });
    // curved arm from the mast top to a head that hangs away from the mast
    if (Math.hypot(sg.x - sg.foot[0], sg.y - sg.foot[1]) > 1.2) {
      const p0: [number, number, number] = [sg.foot[0], sg.top, -sg.foot[1]];
      const p2: [number, number, number] = [sg.x, sg.z + 0.85, -sg.y];
      const p1: [number, number, number] = [p0[0] + (p2[0] - p0[0]) * 0.3, sg.top + 0.9, p0[2] + (p2[2] - p0[2]) * 0.3];
      const pts: [number, number, number][] = [];
      for (let i = 0; i <= 10; i++) {
        const u = i / 10;
        pts.push([0, 1, 2].map((k) => (1 - u) * (1 - u) * p0[k] + 2 * u * (1 - u) * p1[k] + u * u * p2[k]) as [number, number, number]);
      }
      poleParts.push(...tube(pts, 0.085, '#7b8594', 6));
    }
  });
  lampGeo.dispose();
  const poleMesh = new Mesh(track(mergeGeometries(poleParts)), track(new MeshStandardMaterial({ roughness: 0.6, metalness: 0.35, color: '#ffffff', vertexColors: true })));
  poleMesh.castShadow = true;
  scene.add(poleMesh);
  if (housingParts.length > 0) { // none in a scene without signals
    const housingMesh = new Mesh(track(mergeGeometries(housingParts)), track(new MeshStandardMaterial({ roughness: 0.55, metalness: 0.1, color: '#ffffff', vertexColors: true, side: DoubleSide })));
    housingMesh.castShadow = true;
    scene.add(housingMesh);
  }
  poleParts.forEach((q) => q.dispose());
  housingParts.forEach((q) => q.dispose());
  const lampMats: Record<string, MeshBasicMaterial> = {};
  Object.entries(lampParts).forEach(([key, parts]) => {
    const kind = key.split('-')[1] as 'red' | 'yellow' | 'green';
    const mat = track(new MeshBasicMaterial({ color: LAMP_OFF[kind] }));
    lampMats[key] = mat;
    scene.add(new Mesh(track(mergeGeometries(parts.map((q) => (q.index ? q.toNonIndexed() : q)))), mat));
  });
  const setSignals = (sig: Record<ArmId, SignalColour>) => {
    lampRefs.forEach((l) => {
      const on = litLamps(sig[l.arm])[l.kind];
      lampMats[`${l.arm}-${l.kind}`]?.color.set(on ? LAMP_ON[l.kind] : LAMP_OFF[l.kind]);
      // no halo when the camera is behind the head
      const front = (camera.position.x - l.hx) * l.fx + (camera.position.z + l.hy) * l.fz > 0;
      l.glow.visible = on && front;
      // far heads get a bigger halo so they read from the stop line, near ones a small one
      const dist = Math.hypot(camera.position.x - l.hx, camera.position.y - l.hz, camera.position.z + l.hy);
      l.glow.scale.setScalar(0.95 * clamp(dist / 22, 0.8, 2.0));
    });
  };

  // ---- other vehicles: lofted bodies (shared per type), one paint material per colour, glass, trim, dynamic lamps
  interface CarRef { id: string; group: Group; lamps: Mesh; colours: Float32Array; model: VehicleModel; lights: ReturnType<VehicleModel['makeLights']>; key: string }
  const carRefs: CarRef[] = [];
  const models = new Map<VehicleType, VehicleModel>();
  const modelOf = (t: VehicleType) => {
    let m = models.get(t);
    if (!m) {
      m = buildVehicle(t);
      track(m.paint); track(m.glass); track(m.trim);
      models.set(t, m);
    }
    return m;
  };
  const paintMats = new Map<string, MeshStandardMaterial>();
  const paintMat = (hex: string) => {
    let m = paintMats.get(hex);
    if (!m) { m = track(new MeshStandardMaterial({ color: hex, roughness: 0.3, metalness: 0.5, envMapIntensity: 1.25 })); paintMats.set(hex, m); }
    return m;
  };
  const glassMat = track(new MeshStandardMaterial({ color: '#0a1118', roughness: 0.05, metalness: 0.95, envMapIntensity: 1.6 }));
  const trimMat = track(new MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.65, metalness: 0.15 }));
  const lampMat = track(new MeshBasicMaterial({ color: '#ffffff', vertexColors: true }));
  const blobTex = track(makeTexture(blobCanvas(), aniso, false));
  const blobMat = track(new MeshBasicMaterial({ map: blobTex, transparent: true, opacity: 0.5, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -6, polygonOffsetUnits: -6 }));
  const BODY_TYPES: VehicleType[] = ['hatch', 'sedan', 'suv'];
  let carIndex = 0;
  // people on foot and on a bicycle
  const figures: { id: string; group: Group; legs: Mesh[]; model: FigureModel; x0: number; y0: number }[] = [];
  const isFigure = (c: { vehicle?: string }) => c.vehicle === 'pedestrian' || c.vehicle === 'cyclist';
  clip.cars.filter(isFigure).forEach((c) => {
    const model = buildFigure(c.vehicle as 'pedestrian' | 'cyclist', CAR_HEX[c.colour]);
    const group = new Group();
    const mat = track(new MeshStandardMaterial({ color: '#ffffff', vertexColors: true, roughness: 0.85, metalness: 0 }));
    const legs = [1, -1].map((side) => {
      const leg = new Mesh(model.leg, mat);
      leg.position.set(model.hip[0], model.hip[1], model.hip[2] * side);
      return leg;
    });
    track(model.leg);
    [new Mesh(track(model.body), mat), ...legs].forEach((m) => { m.castShadow = true; group.add(m); });
    scene.add(group);
    figures.push({ id: c.id, group, legs, model, x0: c.path[0][0], y0: c.path[0][1] });
  });
  clip.cars.filter((c) => c.role !== 'learner' && !isFigure(c)).forEach((c) => {
    const bus = c.vehicle === 'bus';
    const van = c.vehicle === 'van';
    const model = modelOf(bus ? 'bus' : van ? 'van' : BODY_TYPES[carIndex++ % BODY_TYPES.length]);
    const group = new Group();
    const hex = bus || van ? '#e6e9ee' : CAR_HEX[c.colour];
    const parts = [new Mesh(model.paint, paintMat(hex)), new Mesh(model.glass, glassMat), new Mesh(model.trim, trimMat)];
    parts.forEach((m) => { m.castShadow = true; group.add(m); });
    const lights = model.makeLights();
    track(lights.geometry);
    const n = lights.geometry.attributes.position.count;
    const colours = new Float32Array(n * 3);
    lights.geometry.setAttribute('color', new Float32BufferAttribute(colours, 3));
    const lamps = new Mesh(lights.geometry, lampMat);
    group.add(lamps);
    const blobGeo = track(new PlaneGeometry(model.length * 1.52, model.width * 1.78));
    blobGeo.rotateX(-Math.PI / 2);
    const blob = new Mesh(blobGeo, blobMat);
    blob.position.y = 0.03;
    group.add(blob);
    scene.add(group);
    carRefs.push({ id: c.id, group, lamps, colours, model, lights, key: '' });
  });
  const paintRange = (ref: CarRef, [a, b]: [number, number], col: Color) => {
    for (let i = a; i < b; i++) { ref.colours[i * 3] = col.r; ref.colours[i * 3 + 1] = col.g; ref.colours[i * 3 + 2] = col.b; }
  };
  const C_BRAKE_ON = new Color('#ff3b2a');
  const C_BRAKE_OFF = new Color('#5a1210');
  const C_IND_ON = new Color('#ffb21a');
  const C_IND_OFF = new Color('#5e4a14');

  const ownHeads = sc.signals.filter((q) => q.own);
  /** Top edge of each own signal, or of the sign mounted above it: the cockpit view must show it at the stop line. */
  const ownTops = ownHeads.map((q) => sc.signs.reduce((top, sg) => (Math.hypot(sg.x - q.x, sg.y - q.y) < 0.8 ? Math.max(top, sg.z + SIGN_SIZE[sg.kind][1] / 2) : top), q.z + 0.5));

  // the interior of the cockpit view (its own module, same lazy chunk)
  const cabin = buildCockpit({ renderer, scene, track, aniso, bonnetMat: paintMat('#4a5a72'), sunDir: SUN_DIR });
  let cockpit = true;

  // ---- adaptive pixel ratio (starts at 1.5 on phones): drops from 2 to 1.5 to 1 when frames take longer than 24 ms
  let pixelCap = mobile ? 1.5 : 2;
  let lastRender = 0;
  let slow = 0;
  let seen = 0;
  let lastCarKey = '';
  const yawSamples = [0, 0.1, 0.2, 0.32, 0.46];
  const yawWeights = [0.36, 0.26, 0.2, 0.12, 0.06];
  const wrapPi = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));

  const render = (t: number) => {
    const st = stateAt(clip, t);
    setSignals(st.signals);
    const blink = Math.floor(st.t * 2.5) % 2 === 0;
    let carKey = '';
    for (const ref of carRefs) {
      const c = st.cars.find((q) => q.id === ref.id);
      if (!c) continue;
      ref.group.visible = c.visible;
      ref.group.position.set(c.x, 0, -c.y);
      ref.group.rotation.y = c.heading;
      if (c.visible) carKey += `${c.x.toFixed(2)},${c.y.toFixed(2)};`;
      const key = `${c.brake ? 1 : 0}${c.indicator === 'left' && blink ? 1 : 0}${c.indicator === 'right' && blink ? 1 : 0}`;
      if (key !== ref.key) {
        ref.key = key;
        paintRange(ref, ref.lights.brake, c.brake ? C_BRAKE_ON : C_BRAKE_OFF);
        paintRange(ref, ref.lights.indL, c.indicator === 'left' && blink ? C_IND_ON : C_IND_OFF);
        paintRange(ref, ref.lights.indR, c.indicator === 'right' && blink ? C_IND_ON : C_IND_OFF);
        const attr = ref.lamps.geometry.attributes.color;
        attr.needsUpdate = true;
      }
    }
    for (const f of figures) {
      const c = st.cars.find((q) => q.id === f.id);
      if (!c) continue;
      f.group.visible = c.visible;
      f.group.position.set(c.x, 0, -c.y);
      f.group.rotation.y = c.heading;
      const angle = c.speed > 0.1 ? Math.sin(Math.hypot(c.x - f.x0, c.y - f.y0) * f.model.perMetre) * f.model.swing : 0;
      f.legs.forEach((l, i) => { l.rotation.z = i ? -angle : angle; });
      if (c.visible) carKey += `${c.x.toFixed(2)},${c.y.toFixed(2)};`;
    }
    // the shadow map is redrawn only when a car has moved
    if (carKey !== lastCarKey) { lastCarKey = carKey; renderer.shadowMap.needsUpdate = true; }
    const me = st.cars.find((c) => c.role === 'learner');
    if (me && sc.follow) {
      // long road: tree line and sky stay around the learner, the shadow area moves along in steps of 10 m
      ring.position.set(me.x, ring.position.y, -me.y);
      sky.position.set(me.x, 0, -me.y);
      const z = -Math.round((me.y + Math.sin(me.heading) * 22) / 10) * 10;
      const x = sc.wide ? Math.round((me.x + Math.cos(me.heading) * 22) / 10) * 10 : 0;
      if (z !== sun.target.position.z || x !== sun.target.position.x) {
        sun.target.position.set(x, 0, z);
        sun.position.copy(SUN_DIR).multiplyScalar(110).add(sun.target.position);
        renderer.shadowMap.needsUpdate = true;
      }
    }
    if (me) {
      const fx = Math.cos(me.heading);
      const fy = Math.sin(me.heading);
      // eye: driver's seat, 0.37 m left of the car centre line, 1.15 m up
      const eye = cockpit ? EYE_COCKPIT : EYE;
      // the cabin is parented to the learner's car: it follows the car's transform; the eye sits at its pivot
      cabin.place(me);
      camera.position.set(me.x + fx * 0.25 - fy * 0.37, eye, -(me.y + fy * 0.25 + fx * 0.37));
      // camera heading is a short weighted average over the last half second: no jitter, no jumps
      // in the cockpit the head anticipates the turn only a little, so the interior keeps its place in the picture
      const lookGain = cockpit ? 0.12 : 0.4;
      let yaw = 0;
      const cut = (clip.cars.find((c) => c.role === 'learner')?.skips ?? []).reduce((at, q) => (q.t <= t ? q.t : at), 0); // never look back past a skipped part
      yawSamples.forEach((lag, i) => {
        const q = lag === 0 ? me : stateAt(clip, Math.max(cut, t - lag)).cars.find((c) => c.role === 'learner') ?? me;
        yaw += yawWeights[i] * wrapPi(q.heading + q.lookAhead * lookGain - (me.heading + me.lookAhead * lookGain));
      });
      // shoulder check in the cockpit: the head turns far enough to see the door, the side window and the B-pillar, and dips a little
      const sg = cockpit ? clip.glances?.find((g) => g.kind === 'shoulder' && st.t >= g.from && st.t <= g.to) : undefined;
      const sh = sg ? clamp(Math.abs(st.glance) / ((Math.abs(sg.yaw) * Math.PI) / 180), 0, 1) : 0;
      const look = me.lookAhead * lookGain + (cockpit ? 0 : yaw) + st.glance * (1 + (SHOULDER_GAIN - 1) * sh);
      // at the stop line the driver tilts the head up a little so that both signals read (the tilt follows the distance, no jump)
      let up = 0;
      ownHeads.forEach((hd, i) => {
        const ahead = (hd.x - camera.position.x) * fx + (hd.y + camera.position.z) * fy;
        // cockpit: the whole signal and its sign stay a little below the upper edge of the picture
        const lift = cockpit
          ? Math.atan((ownTops[i] - eye) / Math.max(ahead, 0.5)) + COCKPIT_PITCH - (camera.fov * Math.PI) / 360 + 0.05
          : Math.atan((hd.z - eye) / Math.max(ahead, 0.5)) - 0.34;
        up = Math.max(up, clamp(lift, 0, 0.3) * smooth((ahead - 1.5) / 2.5));
      });
      camera.rotation.set((cockpit ? -COCKPIT_PITCH - 0.12 * sh : -0.045) + up, me.heading - Math.PI / 2 + look, 0);
    }
    if (me && cockpit) cabin.update(me, st.t, camera.position);
    const t0 = performance.now();
    renderer.render(scene, camera);
    // numbers for the performance check (read by tests and by hand), harmless in production
    canvas.dataset.calls = String(renderer.info.render.calls);
    canvas.dataset.triangles = String(renderer.info.render.triangles);
    canvas.dataset.ms = (performance.now() - t0).toFixed(2);
    // adaptive resolution: only consecutive frames while playing count
    const now = performance.now();
    if (lastRender && now - lastRender < 200) {
      seen++;
      if (now - lastRender > 24) slow++;
      if (seen >= 24) {
        if (slow > seen * 0.5 && pixelCap > 1) { pixelCap = pixelCap > 1.5 ? 1.5 : 1; resize(); }
        seen = 0;
        slow = 0;
      }
    }
    lastRender = now;
  };

  function resize() {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (w === 0 || h === 0) return;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, pixelCap));
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.fov = cockpit ? cockpitFov(camera.aspect) : 60;
    camera.updateProjectionMatrix();
  }

  const onLost = (e: Event) => { e.preventDefault(); onFail('context-lost'); };
  canvas.addEventListener('webglcontextlost', onLost);

  const dispose = () => {
    canvas.removeEventListener('webglcontextlost', onLost);
    disposables.forEach((d) => d.dispose());
    [lampPoles, lampHeads].forEach((m) => { m.dispose(); (m.material as Material).dispose(); });
    scene.traverse((o) => {
      if (o instanceof Mesh) {
        // materials created through lambert()/basic() are tracked, shared ones are disposed once
        const m = o.material as Material | Material[];
        (Array.isArray(m) ? m : [m]).forEach((x) => x.dispose());
      }
    });
    renderer.dispose();
    renderer.forceContextLoss();
  };

  resize();
  const setCockpit = (on: boolean) => { cockpit = on; cabin.setVisible(on); resize(); };
  return { render, resize, dispose, setCockpit };
}

export default function SpotDriverView({ scene, clip, time, cockpit, onFail }: SpotDriverViewProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const apiRef = useRef<Api | null>(null);
  const timeRef = useRef(time);
  timeRef.current = time;
  const failRef = useRef(onFail);
  failRef.current = onFail;
  const cockpitRef = useRef(cockpit);
  cockpitRef.current = cockpit;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return undefined;
    let api: Api;
    try {
      api = buildApi(canvas, scene, clip, (r) => failRef.current(r));
      api.setCockpit(cockpitRef.current);
      api.render(timeRef.current);
    } catch (err) {
      failRef.current(err instanceof Error ? err.message : 'webgl');
      return undefined;
    }
    apiRef.current = api;
    const ro = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => { api.resize(); api.render(timeRef.current); })
      : null;
    ro?.observe(canvas);
    return () => {
      ro?.disconnect();
      apiRef.current = null;
      api.dispose();
    };
  }, [scene, clip]);

  // the same renderer and scene serve both 3D views: switching only toggles the interior
  useEffect(() => {
    apiRef.current?.setCockpit(cockpit);
    apiRef.current?.render(timeRef.current);
  }, [cockpit]);

  // draw only when the time changes (playing, scrubbing, step buttons)
  useEffect(() => {
    apiRef.current?.render(time);
  }, [time]);

  return <canvas ref={canvasRef} className="block h-full w-full" data-testid="spot-driver-canvas" />;
}
