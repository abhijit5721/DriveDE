/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

// Own low-poly vehicle models for the driver's view: bodies are lofted from cross sections
// (smooth normals, tumblehome, crowned deck), glass is a separate mesh, trim/wheels/lamps are
// merged. No brands, no lettering, no third-party assets.

import { BoxGeometry, BufferGeometry, Color, CylinderGeometry, Float32BufferAttribute } from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';

export type VehicleType = 'hatch' | 'sedan' | 'suv' | 'van' | 'bus';

export interface VehicleModel {
  /** Body paint (one shared material per colour), smooth normals. */
  paint: BufferGeometry;
  /** Dark reflective glass. */
  glass: BufferGeometry;
  /** Tyres, rims, bumper trim, plates, headlights (vertex colours). */
  trim: BufferGeometry;
  length: number;
  width: number;
  /** Local x of the rear and front light positions are baked into makeLights(). */
  makeLights: () => LightSet;
}

export interface LightSet {
  geometry: BufferGeometry;
  /** Vertex ranges [start, end) of the dynamic groups. */
  brake: [number, number];
  indL: [number, number];
  indR: [number, number];
}

type P2 = [number, number];

/** Smooth (cosine eased) interpolation through control points sorted by x. */
function curve(points: readonly P2[], x: number): number {
  if (x <= points[0][0]) return points[0][1];
  const last = points[points.length - 1];
  if (x >= last[0]) return last[1];
  for (let i = 1; i < points.length; i++) {
    if (x <= points[i][0]) {
      const [x0, y0] = points[i - 1];
      const [x1, y1] = points[i];
      const u = (x - x0) / (x1 - x0);
      const s = (1 - Math.cos(u * Math.PI)) / 2;
      return y0 + (y1 - y0) * s;
    }
  }
  return last[1];
}

/** Loft: `half` gives the half section (z >= 0) from the bottom centre over the side to the top centre. */
function loft(xs: readonly number[], half: (x: number, k: number) => P2[]): BufferGeometry {
  const pos: number[] = [];
  let ringSize = 0;
  xs.forEach((x, k) => {
    const h = half(x, k);
    const ring: P2[] = [...h];
    for (let i = h.length - 2; i >= 1; i--) ring.push([-h[i][0], h[i][1]]);
    ringSize = ring.length;
    for (const [z, y] of ring) pos.push(x, y, z);
  });
  const idx: number[] = [];
  for (let k = 0; k < xs.length - 1; k++) {
    for (let i = 0; i < ringSize; i++) {
      const a = k * ringSize + i;
      const b = k * ringSize + ((i + 1) % ringSize);
      const c = (k + 1) * ringSize + i;
      const d = (k + 1) * ringSize + ((i + 1) % ringSize);
      idx.push(a, b, d, a, d, c);
    }
  }
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  // make sure the faces look outwards (sum of normal . (point - ring centre))
  const p = g.attributes.position;
  const n = g.attributes.normal;
  let score = 0;
  for (let k = 0; k < xs.length; k++) {
    let cy = 0;
    for (let i = 0; i < ringSize; i++) cy += p.getY(k * ringSize + i);
    cy /= ringSize;
    for (let i = 0; i < ringSize; i++) {
      const v = k * ringSize + i;
      score += n.getY(v) * (p.getY(v) - cy) + n.getZ(v) * p.getZ(v);
    }
  }
  if (score < 0) {
    const flipped = idx.slice();
    for (let i = 0; i < flipped.length; i += 3) { const t = flipped[i + 1]; flipped[i + 1] = flipped[i + 2]; flipped[i + 2] = t; }
    g.setIndex(flipped);
    g.computeVertexNormals();
  }
  return g;
}

/** Station positions clustered towards both ends (where the shape changes fastest). */
function stations(a: number, b: number, n: number): number[] {
  const out: number[] = [];
  for (let k = 0; k <= n; k++) {
    const s = Math.sin(Math.PI * (k / n - 0.5));
    out.push(a + ((s + 1) / 2) * (b - a));
  }
  return out;
}

function plain(g0: BufferGeometry): BufferGeometry {
  const g = g0.index ? g0.toNonIndexed() : g0;
  if (g !== g0) g0.dispose();
  g.deleteAttribute('uv');
  return g;
}

function tint(g0: BufferGeometry, hex: string): BufferGeometry {
  const g = plain(g0);
  const c = new Color(hex);
  const n = g.attributes.position.count;
  const arr = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { arr[i * 3] = c.r; arr[i * 3 + 1] = c.g; arr[i * 3 + 2] = c.b; }
  g.setAttribute('color', new Float32BufferAttribute(arr, 3));
  return g;
}

function boxAt(w: number, h: number, d: number, x: number, y: number, z: number, hex: string, rotY = 0): BufferGeometry {
  const g = new BoxGeometry(w, h, d);
  if (rotY) g.rotateY(rotY);
  g.translate(x, y, z);
  return tint(g, hex);
}

interface Spec {
  length: number;
  width: number;
  clearance: number;
  /** Side top (belt line) and deck height along the car (x forward). */
  deck: P2[];
  /** Roof height over the glasshouse; the first and last x are where glass meets the deck. */
  roof: P2[];
  wheelR: number;
  wheelX: number;
  endPow: number;
}

const SPECS: Record<Exclude<VehicleType, 'bus'>, Spec> = {
  hatch: {
    length: 4.05, width: 1.78, clearance: 0.24, wheelR: 0.32, wheelX: 1.28, endPow: 7,
    deck: [[-2.025, 0.62], [-1.96, 0.86], [-1.8, 0.97], [0.55, 0.99], [1.0, 1.0], [1.5, 0.93], [1.9, 0.85], [2.025, 0.64]],
    roof: [[-1.83, 0.99], [-1.55, 1.3], [-1.1, 1.47], [-0.3, 1.5], [0.4, 1.4], [0.85, 1.0]],
  },
  sedan: {
    length: 4.5, width: 1.8, clearance: 0.24, wheelR: 0.33, wheelX: 1.4, endPow: 7,
    deck: [[-2.25, 0.72], [-2.17, 0.94], [-1.9, 0.99], [0.85, 1.0], [1.35, 0.95], [1.95, 0.87], [2.25, 0.66]],
    roof: [[-1.5, 0.99], [-1.1, 1.3], [-0.6, 1.45], [0.25, 1.44], [0.55, 1.3], [0.9, 1.0]],
  },
  suv: {
    length: 4.4, width: 1.9, clearance: 0.3, wheelR: 0.37, wheelX: 1.38, endPow: 7,
    deck: [[-2.2, 0.8], [-2.12, 1.12], [-1.9, 1.2], [0.8, 1.21], [1.4, 1.14], [2.0, 1.02], [2.2, 0.82]],
    roof: [[-2.08, 1.22], [-2.0, 1.55], [-1.7, 1.78], [-0.4, 1.8], [0.35, 1.72], [0.9, 1.21]],
  },
  // panel van: the body reaches up to the roof, glass only at the front
  van: {
    length: 5, width: 1.95, clearance: 0.3, wheelR: 0.35, wheelX: 1.6, endPow: 14,
    deck: [[-2.5, 1.6], [-2.44, 1.92], [-2.3, 1.96], [0.6, 1.96], [1.1, 1.24], [1.8, 1.14], [2.35, 0.98], [2.5, 0.75]],
    roof: [[0.45, 1.99], [0.8, 2], [1.05, 1.9], [1.85, 1.16]],
  },
};

function carModel(type: Exclude<VehicleType, 'bus'>): VehicleModel {
  const s = SPECS[type];
  const hl = s.length / 2;
  const hw0 = s.width / 2;
  const endScale = (x: number) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / hl, s.endPow)), 0.42);
  /** |x| at which the rounded end is just wide enough to carry a part at lateral offset z. */
  const edgeX = (z: number) => hl * Math.pow(Math.max(0, 1 - Math.pow(Math.min(0.999, (Math.abs(z) + 0.02) / hw0), 1 / 0.42)), 1 / s.endPow);

  // ---- body (paint): underside, flanks, shoulder, crowned deck
  const body = loft(stations(-hl, hl, 34), (x) => {
    const es = endScale(x);
    const hw = hw0 * es;
    const top = curve(s.deck, x);
    const yb = s.clearance + (1 - es) * 0.22;
    const hgt = top - yb;
    return [
      [0, yb], [hw * 0.8, yb], [hw * 0.96, yb + 0.04],
      [hw, yb + hgt * 0.3], [hw, yb + hgt * 0.72],
      [hw * 0.985, top - 0.03], [hw * 0.9, top + 0.005], [hw * 0.5, top + 0.032], [0, top + 0.042],
    ];
  });

  // ---- glasshouse (glass) and roof panel (paint)
  const xA = s.roof[0][0];
  const xD = s.roof[s.roof.length - 1][0];
  const x0 = Math.min(xA, xD);
  const x1 = Math.max(xA, xD);
  const glassHalf = (x: number): P2[] => {
    const es = endScale(x);
    const top = curve(s.deck, x) + 0.04;
    const r = Math.max(curve(s.roof, x), top);
    const wb = hw0 * es * 0.9;
    return [[0, top - 0.03], [wb, top - 0.03], [wb, top], [wb * 0.95, top + (r - top) * 0.5], [wb * 0.86, Math.max(top, r - 0.07)], [wb * 0.74, r - 0.014], [wb * 0.45, r + 0.006], [0, r + 0.012]];
  };
  const glass = loft(stations(x0, x1, 26), (x) => glassHalf(x));
  const cap = loft(stations(x0, x1, 26), (x) => {
    const es = endScale(x);
    const top = curve(s.deck, x) + 0.04;
    const r = Math.max(curve(s.roof, x), top);
    const wb = hw0 * es * 0.9;
    // the roof panel narrows to nothing where the windscreen and rear window start
    const rise = r - top;
    const f = Math.min(1, Math.max(0, (rise - 0.1) / 0.28));
    const g = (f * f * (3 - 2 * f)) * wb;
    return [[0, r + 0.004], [g * 0.45, r + 0.002], [g * 0.74, r - 0.02], [g * 0.74, r - 0.0], [g * 0.45, r + 0.014], [0, r + 0.02]];
  });

  // ---- small parts
  const paintParts: BufferGeometry[] = [plain(body), plain(cap)];
  const mirrorX = type === 'van' ? 1.25 : xA - 0.12;
  const mirrorY = curve(s.deck, mirrorX) + 0.13;
  const mirrorZ = hw0 + 0.09;
  for (const side of [1, -1]) {
    paintParts.push(plain(new BoxGeometry(0.1, 0.075, 0.17).translate(mirrorX, mirrorY, side * mirrorZ)));
    paintParts.push(plain(new BoxGeometry(0.05, 0.04, 0.1).translate(mirrorX + 0.02, mirrorY - 0.06, side * (hw0 + 0.02))));
  }
  const paint = mergeGeometries(paintParts) as BufferGeometry;
  paintParts.forEach((p) => p.dispose());

  const trimParts: BufferGeometry[] = [];
  for (const sx of [1, -1]) {
    for (const sz of [1, -1]) {
      const wx = sx * s.wheelX;
      const wz = sz * (hw0 - 0.06);
      const tyre = new CylinderGeometry(s.wheelR, s.wheelR, 0.22, 20).rotateX(Math.PI / 2).translate(wx, s.wheelR, wz);
      trimParts.push(tint(tyre, '#16181c'));
      const rim = new CylinderGeometry(s.wheelR * 0.62, s.wheelR * 0.62, 0.23, 12).rotateX(Math.PI / 2).translate(wx, s.wheelR, wz);
      trimParts.push(tint(rim, '#6d747e'));
      const arch = new CylinderGeometry(s.wheelR + 0.06, s.wheelR + 0.06, 0.05, 20).rotateX(Math.PI / 2).translate(wx, s.wheelR, sz * (hw0 + 0.005));
      trimParts.push(tint(arch, '#0d0f12'));
    }
  }
  // bumper trim strips, grille, number plates (no text), headlights
  const noseX = hl - 0.03;
  trimParts.push(boxAt(0.05, 0.1, hw0 * 1.5, noseX - 0.04, s.clearance + 0.12, 0, '#14161a'));
  trimParts.push(boxAt(0.05, 0.14, hw0 * 0.9, noseX - 0.03, s.clearance + 0.3, 0, '#1b1e23'));
  trimParts.push(boxAt(0.05, 0.1, hw0 * 1.5, -noseX + 0.04, s.clearance + 0.12, 0, '#14161a'));
  trimParts.push(boxAt(0.03, 0.11, 0.5, noseX + 0.005, s.clearance + 0.22, 0, '#e8ecef'));
  trimParts.push(boxAt(0.03, 0.11, 0.5, -noseX - 0.005, s.clearance + 0.3, 0, '#e8ecef'));
  if (type === 'van') for (const sz of [1, -1]) trimParts.push(boxAt(0.03, 0.4, 0.6, -hl + 0.01, 1.55, sz * 0.38, '#1e2c3a')); // rear windows
  for (const sz of [1, -1]) {
    const hz = hw0 * 0.62;
    const hx = edgeX(hz) - 0.05;
    trimParts.push(boxAt(0.07, 0.09, 0.38, hx, curve(s.deck, hx) - 0.13, sz * hz, '#e6edf5', sz * 0.3));
  }
  const trim = mergeGeometries(trimParts) as BufferGeometry;
  trimParts.forEach((p) => p.dispose());

  const makeLights = (): LightSet => {
    const parts: BufferGeometry[] = [];
    const rearTop = (x: number) => Math.min(curve(s.deck, x), 1.3); // the van's body reaches up to the roof, its lamps do not
    for (const sz of [1, -1]) {
      const z = hw0 * 0.66;
      const x = -(edgeX(z) - 0.04);
      parts.push(boxAt(0.06, 0.1, 0.4, x, rearTop(x) - 0.1, sz * z, '#ffffff', -sz * 0.3));
    }
    const brakeEnd = parts.length * 36;
    const indA: BufferGeometry[] = [];
    const indB: BufferGeometry[] = [];
    // indicators: one front and one rear unit per side (z > 0 is the right side of a car driving along +x)
    const ind = (sz: number, list: BufferGeometry[]) => {
      const z = hw0 * 0.86;
      const x = edgeX(z) - 0.03;
      list.push(boxAt(0.05, 0.07, 0.16, x, curve(s.deck, x) - 0.2, sz * z, '#ffffff', sz * 0.5));
      list.push(boxAt(0.05, 0.07, 0.16, -x, rearTop(-x) - 0.19, sz * z, '#ffffff', -sz * 0.5));
    };
    ind(-1, indA);
    ind(1, indB);
    parts.push(...indA, ...indB);
    const geometry = mergeGeometries(parts) as BufferGeometry;
    parts.forEach((p) => p.dispose());
    return { geometry, brake: [0, brakeEnd], indL: [brakeEnd, brakeEnd + 72], indR: [brakeEnd + 72, brakeEnd + 144] };
  };

  return { paint, glass: plain(glass), trim, length: s.length, width: s.width, makeLights };
}

function busModel(): VehicleModel {
  const L = 12;
  const W = 2.55;
  const hl = L / 2;
  const hw0 = W / 2;
  const top = 3.12;
  const yb = 0.34;
  const es = (x: number) => Math.pow(Math.max(0, 1 - Math.pow(Math.abs(x) / hl, 14)), 0.3);
  const body = loft(stations(-hl, hl, 22), (x) => {
    const e = es(x);
    const hw = hw0 * e;
    return [[0, yb], [hw * 0.92, yb], [hw, yb + 0.1], [hw, top - 0.3], [hw * 0.95, top - 0.06], [hw * 0.7, top], [0, top + 0.03]];
  });
  const paint = plain(body);

  const glassParts: BufferGeometry[] = [];
  const x0 = -5.3;
  for (let i = 0; i < 7; i++) {
    const cx = x0 + 0.78 + i * 1.5;
    for (const sz of [1, -1]) glassParts.push(plain(new BoxGeometry(1.32, 1.1, 0.03).translate(cx, 1.95, sz * (hw0 + 0.006))));
  }
  glassParts.push(plain(new BoxGeometry(0.04, 1.35, 2.25).translate(hl - 0.02, 2.2, 0)));
  glassParts.push(plain(new BoxGeometry(0.04, 0.95, 2.05).translate(-hl + 0.02, 2.2, 0)));
  const glass = mergeGeometries(glassParts) as BufferGeometry;
  glassParts.forEach((p) => p.dispose());

  const trimParts: BufferGeometry[] = [];
  for (const wx of [3.7, -3.5]) {
    for (const sz of [1, -1]) {
      trimParts.push(tint(new CylinderGeometry(0.5, 0.5, 0.3, 22).rotateX(Math.PI / 2).translate(wx, 0.5, sz * (hw0 - 0.1)), '#15171b'));
      trimParts.push(tint(new CylinderGeometry(0.3, 0.3, 0.31, 14).rotateX(Math.PI / 2).translate(wx, 0.5, sz * (hw0 - 0.1)), '#6d747e'));
      const arch = new CylinderGeometry(0.6, 0.6, 0.05, 22).rotateX(Math.PI / 2).translate(wx, 0.5, sz * (hw0 + 0.005));
      trimParts.push(tint(arch, '#0d0f12'));
    }
  }
  for (const sz of [1, -1]) {
    trimParts.push(boxAt(11.2, 0.14, 0.02, 0, 0.98, sz * (hw0 + 0.008), '#4a7aa8')); // low stripe
    trimParts.push(boxAt(0.04, 1.9, 0.02, 3.1, 1.45, sz * (hw0 + 0.01), '#1b1e23')); // door gap
  }
  trimParts.push(boxAt(0.04, 0.26, 1.6, hl + 0.01, 3.0, 0, '#101419')); // blank display
  trimParts.push(boxAt(0.05, 0.2, 2.0, hl - 0.01, 0.46, 0, '#14161a'));
  trimParts.push(boxAt(0.05, 0.2, 2.0, -hl + 0.01, 0.46, 0, '#14161a'));
  trimParts.push(boxAt(0.03, 0.12, 0.5, hl + 0.01, 0.5, 0, '#e8ecef'));
  for (const sz of [1, -1]) trimParts.push(boxAt(0.06, 0.2, 0.4, hl - 0.01, 0.78, sz * 0.88, '#e6edf5'));
  trimParts.push(boxAt(5.2, 0.1, 1.5, -2.0, top + 0.07, 0, '#c4c9d0')); // roof unit
  const trim = mergeGeometries(trimParts) as BufferGeometry;
  trimParts.forEach((p) => p.dispose());

  const makeLights = (): LightSet => {
    const parts: BufferGeometry[] = [];
    for (const sz of [1, -1]) parts.push(boxAt(0.06, 0.26, 0.4, -hl + 0.01, 0.95, sz * 0.95, '#ffffff'));
    parts.push(boxAt(0.05, 0.08, 0.2, hl, 0.95, -1.12, '#ffffff'), boxAt(0.05, 0.08, 0.2, -hl, 1.1, -1.12, '#ffffff'));
    parts.push(boxAt(0.05, 0.08, 0.2, hl, 0.95, 1.12, '#ffffff'), boxAt(0.05, 0.08, 0.2, -hl, 1.1, 1.12, '#ffffff'));
    const geometry = mergeGeometries(parts) as BufferGeometry;
    parts.forEach((p) => p.dispose());
    return { geometry, brake: [0, 72], indL: [72, 144], indR: [144, 216] };
  };
  return { paint, glass, trim, length: L, width: W, makeLights };
}

export function buildVehicle(type: VehicleType): VehicleModel {
  return type === 'bus' ? busModel() : carModel(type);
}
