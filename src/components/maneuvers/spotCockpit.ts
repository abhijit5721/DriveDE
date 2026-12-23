/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

// The interior of the learner's car for the cockpit view: built once per scene, then only moved and updated.
// Loaded together with the (lazy) driver's view. Everything is our own generic design made in code: no brand, no downloads.
//
// Units are metres in eye-relative car axes: x forward, y up, z right. The driver sits 0.37 m left of the centre line, so the centre
// line is at z = 0.37. All parts are closed solids (or sheets whose edges are buried in one) and are collected per material and
// merged, so the whole cabin costs about twenty draw calls.

import {
  BoxGeometry,
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DataTexture,
  DoubleSide,
  ExtrudeGeometry,
  Float32BufferAttribute,
  Group,
  LinearFilter,
  LinearMipmapLinearFilter,
  Material,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  RepeatWrapping,
  Scene,
  Shape,
  ShapeGeometry,
  SRGBColorSpace,
  Texture,
  TorusGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  WebGLRenderTarget,
} from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import type { CarState } from '../../utils/spotTimeline';
import { lcg } from './spotLook';

/** The driver's eye in the learner's car: metres ahead of and left of the car's centre, and above the road. */
export const EYE_AHEAD = 0.25;
export const EYE_LEFT = 0.37;
export const EYE_COCKPIT = 1.22;

export interface CockpitDeps {
  renderer: WebGLRenderer;
  /** The world: the cabin is added to it and the mirrors draw it. */
  scene: Scene;
  /** Registers something for disposal together with the view. */
  track: <T extends { dispose: () => void }>(o: T) => T;
  aniso: number;
  /** Paint of our own car. */
  bonnetMat: Material;
  /** Direction towards the sun in world axes. */
  sunDir: Vector3;
}

export interface Cockpit {
  setVisible: (on: boolean) => void;
  /** Moves the cabin with the car. */
  place: (me: CarState) => void;
  /** Wheel, instruments and mirrors for this moment; `eye` is the camera position. */
  update: (me: CarState, t: number, eye: Vector3) => void;
}

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const smooth = (u: number) => { const c = clamp(u, 0, 1); return c * c * (3 - 2 * c); };
const V = (x: number, y: number, z: number) => new Vector3(x, y, z);

// ---- instruments: pure functions of the speed, so they always agree with the simulation
/** Engine revs per km/h in gears 1 to 5. */
const REVS_PER_KMH = [130, 75, 52, 40, 32];
/** Speed in km/h at which the next gear is taken. */
const SHIFT_AT = [18, 35, 52, 72];
/** 0 = neutral (standing still), otherwise 1 to 5. */
export function gearAt(kmh: number): number {
  if (kmh < 0.5) return 0;
  let g = 1;
  while (g < 5 && kmh >= SHIFT_AT[g - 1]) g++;
  return g;
}
/** Revs for a speed: idle, then speed times gear ratio, eased over 3 km/h around each gear change. */
export function revsAt(kmh: number): number {
  let ratio = REVS_PER_KMH[0];
  for (let i = 0; i < SHIFT_AT.length; i++) ratio += (REVS_PER_KMH[i + 1] - REVS_PER_KMH[i]) * smooth((kmh - SHIFT_AT[i] + 1.5) / 3);
  return Math.max(850, kmh * ratio);
}

// ---- generated surface textures
/** Tangent-space normal map from a tiling height field. */
function normalMap(size: number, height: (x: number, y: number) => number, strength: number): DataTexture {
  const h = new Float32Array(size * size);
  for (let y = 0; y < size; y++) for (let x = 0; x < size; x++) h[y * size + x] = height(x, y);
  const data = new Uint8Array(size * size * 4);
  const at = (x: number, y: number) => h[((y + size) % size) * size + ((x + size) % size)];
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const dx = (at(x - 1, y) - at(x + 1, y)) * strength;
      const dy = (at(x, y - 1) - at(x, y + 1)) * strength;
      const l = Math.hypot(dx, dy, 1);
      const i = (y * size + x) * 4;
      data[i] = 127.5 + (127.5 * dx) / l; data[i + 1] = 127.5 + (127.5 * dy) / l; data[i + 2] = 127.5 + 127.5 / l; data[i + 3] = 255;
    }
  }
  const t = new DataTexture(data, size, size);
  t.wrapS = RepeatWrapping; t.wrapT = RepeatWrapping;
  t.magFilter = LinearFilter; t.minFilter = LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.needsUpdate = true;
  return t;
}
/** Pebbled grain of soft-touch plastic and leather: rounded cells with fine creases between them. */
function pebbles(size: number, cells: number, seed: number) {
  const rnd = lcg(seed);
  const px = new Float32Array(cells * cells);
  const py = new Float32Array(cells * cells);
  for (let i = 0; i < px.length; i++) { px[i] = rnd(); py[i] = rnd(); }
  return (x: number, y: number) => {
    const u = (x / size) * cells;
    const v = (y / size) * cells;
    const cu = Math.floor(u);
    const cv = Math.floor(v);
    let f1 = 9;
    let f2 = 9;
    for (let j = -1; j <= 1; j++) {
      for (let i = -1; i <= 1; i++) {
        const k = ((cv + j + cells) % cells) * cells + ((cu + i + cells) % cells);
        const d = Math.hypot(cu + i + px[k] - u, cv + j + py[k] - v);
        if (d < f1) { f2 = f1; f1 = d; } else if (d < f2) f2 = d;
      }
    }
    return smooth((f2 - f1) / 0.4);
  };
}

// ---- geometry helpers (all return plain geometries in cabin metres, uv in metres)
type P3 = [number, number, number]; // corner x, y and its rounding radius
/** Polygon with rounded corners; the number of points depends only on the number of corners, so varying profiles can be lofted. */
function rounded(pts: readonly P3[], seg = 4): [number, number][] {
  const out: [number, number][] = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const [x, y, r] = pts[i];
    const a = pts[(i + n - 1) % n];
    const b = pts[(i + 1) % n];
    const la = Math.hypot(a[0] - x, a[1] - y) || 1;
    const lb = Math.hypot(b[0] - x, b[1] - y) || 1;
    const da = Math.min(r, la * 0.49);
    const db = Math.min(r, lb * 0.49);
    const p0 = [x + ((a[0] - x) / la) * da, y + ((a[1] - y) / la) * da];
    const p2 = [x + ((b[0] - x) / lb) * db, y + ((b[1] - y) / lb) * db];
    for (let k = 0; k <= seg; k++) {
      const u = k / seg;
      out.push([(1 - u) * (1 - u) * p0[0] + 2 * u * (1 - u) * x + u * u * p2[0], (1 - u) * (1 - u) * p0[1] + 2 * u * (1 - u) * y + u * u * p2[1]]);
    }
  }
  return out;
}
function finish(pos: number[], uv: number[], idx: number[]): BufferGeometry {
  const g = new BufferGeometry();
  g.setAttribute('position', new Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new Float32BufferAttribute(uv, 2));
  g.setIndex(idx);
  return g;
}
/** Closed solid through rings of equal size: smooth sides, flat end caps, faces pointing outwards. */
function loft(rings: Vector3[][]): BufferGeometry {
  const n = rings[0].length;
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  let along = 0;
  rings.forEach((r, j) => {
    if (j > 0) { let s = 0; for (let i = 0; i < n; i++) s += r[i].distanceTo(rings[j - 1][i]); along += s / n; }
    let round = 0;
    for (let i = 0; i <= n; i++) {
      const p = r[i % n];
      if (i > 0) round += p.distanceTo(r[i - 1]);
      pos.push(p.x, p.y, p.z); uv.push(round, along);
    }
  });
  const m = n + 1;
  for (let j = 0; j < rings.length - 1; j++) {
    for (let i = 0; i < n; i++) { const a = j * m + i; idx.push(a, a + 1, a + m + 1, a, a + m + 1, a + m); }
  }
  [rings[0], rings[rings.length - 1]].forEach((r, end) => {
    const base = pos.length / 3;
    const c = r.reduce((s, p) => s.add(p), new Vector3()).multiplyScalar(1 / n);
    pos.push(c.x, c.y, c.z); uv.push(0, 0);
    r.forEach((p) => { pos.push(p.x, p.y, p.z); uv.push(0, 0); });
    for (let i = 0; i < n; i++) { const a = base + 1 + i; const b = base + 1 + ((i + 1) % n); if (end === 0) idx.push(base, b, a); else idx.push(base, a, b); }
  });
  // signed volume: turn the faces around if they look inwards
  let vol = 0;
  for (let i = 0; i < idx.length; i += 3) {
    const [a, b, c] = [idx[i] * 3, idx[i + 1] * 3, idx[i + 2] * 3];
    vol += pos[a] * (pos[b + 1] * pos[c + 2] - pos[b + 2] * pos[c + 1]) - pos[a + 1] * (pos[b] * pos[c + 2] - pos[b + 2] * pos[c]) + pos[a + 2] * (pos[b] * pos[c + 1] - pos[b + 1] * pos[c]);
  }
  if (vol < 0) for (let i = 0; i < idx.length; i += 3) { const s = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = s; }
  const g = finish(pos, uv, idx);
  g.computeVertexNormals();
  // the first and last column are the same points: share their normal, so no seam shows
  const nm = g.attributes.normal;
  for (let j = 0; j < rings.length; j++) {
    const a = j * m;
    const b = a + n;
    const v = V(nm.getX(a) + nm.getX(b), nm.getY(a) + nm.getY(b), nm.getZ(a) + nm.getZ(b)).normalize();
    nm.setXYZ(a, v.x, v.y, v.z); nm.setXYZ(b, v.x, v.y, v.z);
  }
  return g;
}
/** Rounded-rectangle section (superellipse) around c: half size a along u, b along v. */
function section(c: Vector3, u: Vector3, v: Vector3, a: number, b: number, k = 16, pow = 0.5): Vector3[] {
  const out: Vector3[] = [];
  for (let i = 0; i < k; i++) {
    const th = (i / k) * Math.PI * 2;
    const cs = Math.cos(th);
    const sn = Math.sin(th);
    out.push(c.clone().addScaledVector(u, Math.sign(cs) * Math.abs(cs) ** pow * a).addScaledVector(v, Math.sign(sn) * Math.abs(sn) ** pow * b));
  }
  return out;
}
/** Padded bar along a path (pillars, rails, stalks). Half width `a` across the path and `hint`, half depth `b`; both may taper.
 *  Without a hint the wide side faces the eye, as a pillar does. */
function bar(path: Vector3[], a: number | number[], b: number | number[], hint: Vector3 | null = null, k = 14): BufferGeometry {
  return loft(path.map((p, i) => {
    const t = path[Math.min(i + 1, path.length - 1)].clone().sub(path[Math.max(i - 1, 0)]).normalize();
    const u = t.clone().cross(hint ?? p.clone().negate()).normalize();
    const v = u.clone().cross(t).normalize();
    return section(p, u, v, typeof a === 'number' ? a : a[i], typeof b === 'number' ? b : b[i], k);
  }));
}
/** Points on a smooth curve through the given ones. */
function curve(pts: Vector3[], n: number): Vector3[] {
  const out: Vector3[] = [];
  const at = (i: number) => pts[clamp(i, 0, pts.length - 1)];
  for (let k = 0; k <= n; k++) {
    const f = (k / n) * (pts.length - 1);
    const i = Math.min(Math.floor(f), pts.length - 2);
    const u = f - i;
    const c = (key: 'x' | 'y' | 'z') => {
      const [p0, p1, p2, p3] = [at(i - 1)[key], at(i)[key], at(i + 1)[key], at(i + 2)[key]];
      return 0.5 * (2 * p1 + (p2 - p0) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (3 * p1 - p0 - 3 * p2 + p3) * u * u * u);
    };
    out.push(V(c('x'), c('y'), c('z')));
  }
  return out;
}
/** Smooth sheet from a function of (s, t) in 0..1; its front looks at the eye. */
function sheet(ns: number, nt: number, f: (s: number, t: number) => Vector3): BufferGeometry {
  const pos: number[] = [];
  const uv: number[] = [];
  const idx: number[] = [];
  const row: Vector3[] = [];
  let along = 0;
  for (let j = 0; j <= nt; j++) {
    let across = 0;
    let prev: Vector3 | null = null;
    for (let i = 0; i <= ns; i++) {
      const p = f(i / ns, j / nt);
      if (prev) across += p.distanceTo(prev);
      if (i === ns >> 1 && j > 0) along += p.distanceTo(row[i]);
      row[i] = p; prev = p;
      pos.push(p.x, p.y, p.z); uv.push(across, along);
    }
  }
  for (let j = 0; j < nt; j++) {
    for (let i = 0; i < ns; i++) { const a = j * (ns + 1) + i; idx.push(a, a + 1, a + ns + 2, a, a + ns + 2, a + ns + 1); }
  }
  let g = finish(pos, uv, idx);
  g.computeVertexNormals();
  const nm = g.attributes.normal;
  let look = 0;
  for (let i = 0; i < nm.count; i++) look -= nm.getX(i) * pos[i * 3] + nm.getY(i) * pos[i * 3 + 1] + nm.getZ(i) * pos[i * 3 + 2];
  if (look < 0) {
    for (let i = 0; i < idx.length; i += 3) { const s = idx[i + 1]; idx[i + 1] = idx[i + 2]; idx[i + 2] = s; }
    g = finish(pos, uv, idx);
    g.computeVertexNormals();
  }
  return g;
}
function roundedShape(w: number, h: number, rad: number): Shape {
  const sh = new Shape();
  const x0 = -w / 2; const y0 = -h / 2;
  sh.moveTo(x0 + rad, y0); sh.lineTo(-x0 - rad, y0); sh.quadraticCurveTo(-x0, y0, -x0, y0 + rad);
  sh.lineTo(-x0, -y0 - rad); sh.quadraticCurveTo(-x0, -y0, -x0 - rad, -y0); sh.lineTo(x0 + rad, -y0);
  sh.quadraticCurveTo(x0, -y0, x0, -y0 - rad); sh.lineTo(x0, y0 + rad); sh.quadraticCurveTo(x0, y0, x0 + rad, y0);
  return sh;
}
/** Rounded plate, front face at z = 0 and `depth` thick behind it. */
function plate(w: number, h: number, rad: number, depth: number, bevel = 0.003): BufferGeometry {
  const fine = w > 0.055; // small buttons need few faces
  const g = new ExtrudeGeometry(roundedShape(w - 2 * bevel, h - 2 * bevel, Math.max(rad - bevel, 0.0003)), { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: fine ? 2 : 1, curveSegments: fine ? 5 : 2 });
  g.translate(0, 0, -depth - bevel);
  return g;
}
/** Rounded rectangle whose uv cover the given part of a texture (u reversed when `flip`, as a mirror shows the picture reversed). */
function card(w: number, h: number, rad: number, u0 = 0, v0 = 0, u1 = 1, v1 = 1, flip = false): BufferGeometry {
  const g = new ShapeGeometry(roundedShape(w, h, rad), 6);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) {
    const u = (pos.getX(i) + w / 2) / w;
    uv.setXY(i, u0 + (u1 - u0) * (flip ? 1 - u : u), v0 + (v1 - v0) * ((pos.getY(i) + h / 2) / h));
  }
  return g;
}
/** Transform that puts a part's x, y and z axes along the given directions at a point. */
const frame = (at: Vector3, up: Vector3, n: Vector3) => new Matrix4().makeBasis(up.clone().cross(n).normalize(), up, n).setPosition(at);
const faceEye = (at: Vector3) => new Matrix4().lookAt(new Vector3(), at, V(0, 1, 0)).setPosition(at);

// ---- baked light: how much of the sky's light reaches a point of the cabin
interface Blob { c: Vector3; r: Vector3; s: number }
const OCCLUDERS: Blob[] = [
  { c: V(0.8, -0.345, 0), r: V(0.12, 0.05, 0.24), s: 0.4 }, // under the instrument hood
  { c: V(0.66, -0.56, 0), r: V(0.14, 0.07, 0.13), s: 0.4 }, // around the steering column
  { c: V(0.76, -0.41, 0.355), r: V(0.07, 0.05, 0.15), s: 0.55 }, // behind the screen
  { c: V(0.7, -0.5, 0.355), r: V(0.05, 0.03, 0.16), s: 0.3 }, // under the screen
  { c: V(0.98, -0.42, -0.36), r: V(0.12, 0.08, 0.07), s: 0.5 }, // dash corners at the pillars
  { c: V(0.98, -0.42, 1.1), r: V(0.12, 0.08, 0.07), s: 0.5 },
  { c: V(0.72, -0.5, -0.38), r: V(0.12, 0.2, 0.05), s: 0.5 }, // gap between dash and door
  { c: V(0.72, -0.5, 1.12), r: V(0.12, 0.2, 0.05), s: 0.5 },
];
function skyLight(x: number, y: number, z: number, nx: number, ny: number): number {
  let a = 0.5 + 0.5 * smooth((y + 0.86) / 0.5);
  a *= 0.72 + 0.28 * clamp(0.3 + nx * 0.5 + ny * 0.8, 0, 1);
  if (x < 0.4) a *= 1 - 0.18 * smooth((0.4 - x) / 0.9);
  for (const o of OCCLUDERS) {
    const d = ((x - o.c.x) / o.r.x) ** 2 + ((y - o.c.y) / o.r.y) ** 2 + ((z - o.c.z) / o.r.z) ** 2;
    if (d < 6) a *= 1 - o.s * Math.exp(-d);
  }
  return a;
}

// the openings the sun can shine through (also the shape of the windows)
const HEAD = V(0.42, 0.285, 0); // windscreen header
const COWL = V(1.1, -0.445, 0); // foot of the windscreen
const Z_L = -0.37; // inner side of the doors
const Z_R = 1.11;
const SILL_Y = -0.29;

type Look = 'soft' | 'plastic' | 'fabric' | 'satin' | 'stitch';

export function buildCockpit({ renderer, scene, track, aniso, bonnetMat, sunDir }: CockpitDeps): Cockpit {
  const cabinRoot = new Group(); // follows the learner's car
  const eyeRig = new Group(); // origin = the driver's eye
  eyeRig.position.set(EYE_AHEAD, EYE_COCKPIT, -EYE_LEFT);
  cabinRoot.add(eyeRig);
  scene.add(cabinRoot);

  // ---- materials. The sun reaches a point only through the windscreen or a side window (tested per pixel against the openings), so
  // patches of light move over the dash and doors as the car turns; the sky's light is scaled by the baked occlusion.
  const uniforms = { uToCabin: { value: new Matrix4() }, uSun: { value: new Vector3() } };
  const wsN = V(-(HEAD.y - COWL.y), HEAD.x - COWL.x, 0).normalize().negate(); // out of the car
  const cabinLight = (m: MeshStandardMaterial) => {
    m.onBeforeCompile = (sh) => {
      Object.assign(sh.uniforms, uniforms);
      sh.vertexShader = sh.vertexShader
        .replace('#include <common>', '#include <common>\nattribute float sky;\nuniform mat4 uToCabin;\nvarying float vSky;\nvarying vec3 vCabin;')
        .replace('#include <begin_vertex>', '#include <begin_vertex>\nvSky = sky;\nvCabin = (uToCabin * modelMatrix * vec4(position, 1.0)).xyz;');
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform vec3 uSun;
varying float vSky;
varying vec3 vCabin;
float band(float v, float a, float b, float e) { return smoothstep(a, a + e, v) * (1.0 - smoothstep(b - e, b, v)); }
float sunThrough() {
  vec3 n = vec3(${wsN.x.toFixed(4)}, ${wsN.y.toFixed(4)}, 0.0);
  float f = 0.0;
  float dn = dot(n, uSun);
  if (dn > 0.02) {
    vec3 q = vCabin + uSun * max(0.0, (${wsN.dot(HEAD).toFixed(4)} - dot(n, vCabin)) / dn);
    f = band(q.y, ${COWL.y.toFixed(3)} - 0.03, ${HEAD.y.toFixed(3)} - 0.02, 0.05) * band(q.z, ${(Z_L + 0.05).toFixed(3)}, ${(Z_R - 0.05).toFixed(3)}, 0.04);
  }
  if (abs(uSun.z) > 0.02) {
    float wall = uSun.z < 0.0 ? ${Z_L.toFixed(3)} : ${Z_R.toFixed(3)};
    vec3 q = vCabin + uSun * max(0.0, (wall - vCabin.z) / uSun.z);
    f = max(f, band(q.y, ${SILL_Y.toFixed(3)}, 0.24, 0.04) * band(q.x + max(q.y, -0.25) * 0.85, -0.16, 0.66, 0.05));
  }
  return f;
}`)
        .replace('#include <lights_fragment_end>', `#include <lights_fragment_end>
	float cabinSun = sunThrough() * (0.35 + 0.65 * vSky) * 0.62;
	reflectedLight.directDiffuse *= cabinSun;
	reflectedLight.directSpecular *= cabinSun;
	reflectedLight.indirectDiffuse *= vSky;
	reflectedLight.indirectSpecular *= vSky * vSky;`);
    };
    m.customProgramCacheKey = () => 'cabin-light';
    return track(m);
  };
  const grainN = track(normalMap(128, pebbles(128, 24, 5), 1.1));
  grainN.repeat.set(1 / 0.08, 1 / 0.08);
  const weaveN = track(normalMap(32, (x, y) => Math.abs(Math.sin(((x + y) / 32) * Math.PI * 4)) * (0.6 + 0.4 * Math.sin(((x - y) / 32) * Math.PI * 8)), 0.8));
  weaveN.repeat.set(1 / 0.02, 1 / 0.02);
  grainN.anisotropy = weaveN.anisotropy = Math.min(4, aniso);
  const std = (o: ConstructorParameters<typeof MeshStandardMaterial>[0]) => cabinLight(new MeshStandardMaterial({ vertexColors: true, side: DoubleSide, envMapIntensity: 1.4, ...o }));
  const stitchTex = (() => {
    const c = document.createElement('canvas');
    c.width = 32; c.height = 32;
    const x = c.getContext('2d')!;
    x.fillStyle = 'rgba(0,0,0,0.45)'; x.fillRect(4, 0, 5, 32); // the seam beside the thread
    x.lineCap = 'round'; x.lineWidth = 8; x.strokeStyle = '#ffffff';
    x.beginPath(); x.moveTo(20, 8); x.lineTo(22, 24); x.stroke();
    const t = track(new CanvasTexture(c));
    t.colorSpace = SRGBColorSpace;
    t.wrapT = RepeatWrapping;
    t.anisotropy = aniso;
    return t;
  })();
  const looks: Record<Look, MeshStandardMaterial> = {
    soft: std({ roughness: 0.72, metalness: 0, normalMap: grainN, normalScale: new Vector2(0.65, 0.65) }),
    plastic: std({ roughness: 0.42, metalness: 0 }),
    fabric: std({ roughness: 0.98, metalness: 0, normalMap: weaveN, normalScale: new Vector2(0.4, 0.4), envMapIntensity: 1.5 }),
    satin: std({ roughness: 0.36, metalness: 0.75, envMapIntensity: 1.3 }),
    stitch: std({ roughness: 0.8, metalness: 0, map: stitchTex, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  };

  // ---- parts are collected per material and merged at the end, once for the cabin and once for the steering wheel
  type Bin = Partial<Record<Look, BufferGeometry[]>>;
  const cabinBin: Bin = {};
  const wheelBin: Bin = {};
  const tint = new Color();
  let bin = cabinBin;
  let toCabin: Matrix4 | null = null; // where a sub-assembly sits, for its baked light
  const put = (g: BufferGeometry, look: Look, hex: string, m: Matrix4 | null = null, light = 1) => {
    if (m) g.applyMatrix4(m);
    const pos = g.attributes.position;
    const nor = g.attributes.normal;
    const n = pos.count;
    const col = new Float32Array(n * 3);
    const sky = new Float32Array(n);
    const p = new Vector3();
    const q = new Vector3();
    tint.set(hex);
    for (let i = 0; i < n; i++) {
      col[i * 3] = tint.r; col[i * 3 + 1] = tint.g; col[i * 3 + 2] = tint.b;
      p.fromBufferAttribute(pos, i); q.fromBufferAttribute(nor, i);
      if (toCabin) { p.applyMatrix4(toCabin); q.transformDirection(toCabin); }
      sky[i] = skyLight(p.x, p.y, p.z, q.x, q.y) * light;
    }
    g.setAttribute('color', new BufferAttribute(col, 3));
    g.setAttribute('sky', new BufferAttribute(sky, 1));
    if (!g.index) g.setIndex(Array.from({ length: n }, (_, i) => i));
    (bin[look] ??= []).push(g);
  };
  const assemble = (b: Bin, parent: Object3D) => {
    for (const look of Object.keys(b) as Look[]) {
      const mesh = new Mesh(track(mergeGeometries(b[look]!)), looks[look]);
      mesh.frustumCulled = false;
      if (look === 'stitch') mesh.renderOrder = 1;
      parent.add(mesh);
      b[look]!.forEach((g) => g.dispose());
    }
  };
  /** Box between two corners. */
  const slab = (x0: number, x1: number, y0: number, y1: number, z0: number, z1: number) => {
    const g = new BoxGeometry(Math.abs(x1 - x0), Math.abs(y1 - y0), Math.abs(z1 - z0));
    g.translate((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
    return g;
  };
  /** A row of stitches along a path lying on a surface with the given normal. */
  const stitch = (path: Vector3[], normal: (i: number) => Vector3, hex: string, width = 0.0085, m: Matrix4 | null = null) => {
    const pos: number[] = [];
    const nor: number[] = [];
    const uv: number[] = [];
    const idx: number[] = [];
    let l = 0;
    path.forEach((p, i) => {
      const t = path[Math.min(i + 1, path.length - 1)].clone().sub(path[Math.max(i - 1, 0)]).normalize();
      const n = normal(i);
      const s = n.clone().cross(t).normalize().multiplyScalar(width / 2);
      if (i > 0) l += p.distanceTo(path[i - 1]);
      pos.push(p.x - s.x, p.y - s.y, p.z - s.z, p.x + s.x, p.y + s.y, p.z + s.z);
      nor.push(n.x, n.y, n.z, n.x, n.y, n.z);
      uv.push(0, l / 0.0105, 1, l / 0.0105);
      if (i > 0) { const a = i * 2; idx.push(a - 2, a - 1, a + 1, a - 2, a + 1, a); }
    });
    const g = finish(pos, uv, idx);
    g.setAttribute('normal', new Float32BufferAttribute(nor, 3));
    put(g, 'stitch', hex, m);
  };

  const DASH = '#525154';
  const DASH_LOW = '#7b7875';
  const BLACK = '#1d1f22';
  const LINING = '#cbbfc0'; // a little warmer than the pillars: it is lit from below, by the meadows
  const SATIN = '#b4b9c0';
  const TRIM = '#c4c3be'; // roof lining and pillars
  const THREAD = '#c9ced6';

  // ---- dashboard: padded upper part with a rounded nose, a recessed band with vents and a satin strip, a padded lower part.
  // One profile is lofted across the car; it curves away towards the doors and dips in front of the instruments.
  const across = (a: number, b: number, step = 0.02) => { const n = Math.ceil((b - a) / step); return Array.from({ length: n + 1 }, (_, i) => a + ((b - a) * i) / n); };
  const swing = (z: number) => 0.055 * Math.abs((z - 0.37) / 0.74) ** 2.4;
  const dip = (z: number) => 1 - smooth((Math.abs(z) - 0.188) / 0.018);
  const zs = [...across(-0.38, -0.21, 0.034), ...across(-0.206, -0.188, 0.0045), ...across(-0.16, 0.16, 0.054), ...across(0.188, 0.206, 0.0045), ...across(0.225, 1.12, 0.04)];
  const NOSE_X = 0.7;
  put(loft(zs.map((z) => {
    const o = swing(z);
    const d = 0.124 * dip(z);
    const x = NOSE_X + o;
    return rounded([[1.13, -0.452, 0.004], [0.99, -0.42, 0.08], [0.87, -0.402, 0.004], [0.858, -0.402 - d, 0.004], [x, -0.398 - d, 0.024], [x + 0.004, -0.446 - d, 0.02], [x + 0.07, -0.456 - d, 0.004], [1.13, -0.62, 0.004]], 5).map(([px, py]) => V(px, py, z));
  })), 'soft', DASH);
  // decorative seams along the pad, left and right of the instruments
  for (const [a, b] of [[-0.36, -0.215], [0.215, 1.1]]) {
    stitch(across(a, b, 0.03).map((z) => V(NOSE_X + swing(z) + 0.034, -0.3985, z)), () => V(0, 1, 0), THREAD);
  }
  const BAND_X = NOSE_X + 0.028;
  for (const [a, b] of [[-0.38, -0.2], [0.2, 1.12]]) put(loft(across(a, b, 0.05).map((z) => rounded([[BAND_X + swing(z), -0.44, 0.002], [BAND_X + swing(z), -0.545, 0.002], [1, -0.545, 0.002], [1, -0.44, 0.002]], 1).map(([x, y]) => V(x, y, z)))), 'plastic', BLACK);
  // brushed decor in front of the passenger, and the satin strip below the band
  put(loft(across(0.52, 0.93, 0.04).map((z) => rounded([[BAND_X - 0.006 + swing(z), -0.458, 0.004], [BAND_X - 0.008 + swing(z), -0.526, 0.004], [BAND_X + 0.03 + swing(z), -0.526, 0.002], [BAND_X + 0.03 + swing(z), -0.458, 0.002]], 2).map(([x, y]) => V(x, y, z)))), 'satin', '#5d6671');
  put(loft(across(-0.375, 1.115, 0.03).map((z) => section(V(NOSE_X + 0.012 + swing(z), -0.535, z), V(1, 0, 0), V(0, 1, 0), 0.014, 0.0055, 10))), 'satin', SATIN);
  put(loft(across(-0.38, 1.12, 0.03).map((z) => {
    const x = NOSE_X + swing(z);
    return rounded([[x + 0.1, -0.535, 0.004], [x + 0.002, -0.541, 0.016], [x - 0.004, -0.63, 0.05], [x + 0.09, -0.77, 0.05], [1.05, -0.84, 0.004], [1.05, -0.535, 0.004]], 4).map(([px, py]) => V(px, py, z));
  })), 'soft', DASH_LOW);
  // glove box joint
  for (const z of [0.56, 1.0]) put(slab(NOSE_X - 0.003 + swing(z), NOSE_X + 0.05 + swing(z), -0.66, -0.56, z - 0.0015, z + 0.0015), 'plastic', '#0a0b0c');

  // vents: satin frame, dark cavity, four curved-looking slats and an upright blade with its thumb wheel
  const vent = (z: number, y: number, w: number, h: number) => {
    const m = frame(V(BAND_X - 0.004 + swing(z), y, z), V(0, 1, 0), V(-1, 0, 0));
    const rim = roundedShape(w, h, h * 0.24);
    rim.holes.push(roundedShape(w - 0.007, h - 0.007, h * 0.2));
    const rg = new ExtrudeGeometry(rim, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.001, bevelSegments: 1, curveSegments: 5 });
    put(rg, 'satin', SATIN, m);
    put(plate(w - 0.004, h - 0.004, h * 0.2, 0.002, 0.001), 'plastic', '#050607', m, 0.5);
    const n = Math.max(3, Math.round(h / 0.012));
    for (let i = 0; i < n; i++) {
      const g = new BoxGeometry(w - 0.01, 0.0022, 0.009);
      g.rotateX(0.38);
      g.translate(0, -h / 2 + 0.0035 + ((h - 0.007) * (i + 0.5)) / n, 0.0035);
      put(g, 'plastic', '#3a3e44', m);
    }
    const k = new BoxGeometry(0.014, 0.012, 0.007);
    k.translate(0, 0, 0.006);
    put(k, 'satin', '#8b9199', m);
  };
  vent(-0.275, -0.4905, 0.118, 0.058);
  vent(1.02, -0.4905, 0.118, 0.058);
  vent(0.293, -0.507, 0.112, 0.036);
  vent(0.417, -0.507, 0.112, 0.036);

  // ---- instrument hood: an arch over the instruments that runs back into the dash; one sheet over the top, round the lip and back in
  const hood = (s: number, t: number) => {
    const th = Math.PI * (1 - s);
    const cs = Math.cos(th);
    const sn = Math.max(Math.sin(th), 0);
    let x: number;
    let inset: number; // 0 = outer skin, 1 = inner skin
    if (t < 0.5) { x = 1.0 - 0.3 * (t / 0.5); inset = 0; } else if (t < 0.7) {
      const u = ((t - 0.5) / 0.2) * Math.PI;
      x = NOSE_X - 0.008 * Math.sin(u); inset = 0.5 - 0.5 * Math.cos(u);
    } else { x = NOSE_X + 0.15 * ((t - 0.7) / 0.3); inset = 1; }
    const back = clamp((x - NOSE_X) / 0.3, 0, 1);
    const top = -0.303 - 0.112 * back ** 1.9 - 0.016 * inset;
    const hw = 0.212 - 0.012 * inset - 0.02 * back * (1 - inset);
    const foot = -0.505;
    // the lip leans forward at its feet, so the opening follows the slope of the instruments
    return V(x + (1 - sn ** 0.6) * 0.03 * (1 - back), foot + (top - foot) * sn ** 0.42, Math.sign(cs) * Math.abs(cs) ** 0.5 * hw);
  };
  put(sheet(36, 20, hood), 'soft', DASH);
  stitch(Array.from({ length: 31 }, (_, i) => hood(0.09 + (0.82 * i) / 30, 0.44).add(V(0, 0.0008, 0))), () => V(-0.1, 1, 0).normalize(), THREAD);
  const FACE_TOP = V(0.822, -0.382, 0);
  const FACE_BOT = V(0.8, -0.528, 0);
  const faceUp = FACE_TOP.clone().sub(FACE_BOT).normalize();
  const faceN = V(-faceUp.y, faceUp.x, 0); // towards the driver
  const faceAt = FACE_TOP.clone().lerp(FACE_BOT, 0.545);
  put(plate(0.386, 0.168, 0.05, 0.02), 'plastic', '#08090b', frame(faceAt.clone().addScaledVector(faceN, -0.004), faceUp, faceN), 0.6);

  // ---- centre: landscape touchscreen, climate row, console with gear lever
  const scrN = V(-1, 0.12, -0.13).normalize();
  const scrUp = V(0, 1, 0).addScaledVector(scrN, -scrN.y).normalize();
  const scrAt = V(0.684, -0.413, 0.356);
  const SCR_W = 0.236;
  const SCR_H = 0.127;
  const scrM = frame(scrAt, scrUp, scrN);
  put(plate(SCR_W + 0.012, SCR_H + 0.012, 0.011, 0.01), 'plastic', '#0b0c0e', scrM);
  put(plate(SCR_W + 0.0145, SCR_H + 0.0145, 0.012, 0.005), 'satin', '#7d838b', scrM.clone().multiply(new Matrix4().makeTranslation(0, 0, -0.004)));
  put(slab(0.712, 0.79, -0.46, -0.38, 0.3, 0.41), 'plastic', BLACK);
  const CLIM_X = NOSE_X - 0.002;
  const climN = V(-1, -0.02, 0).normalize();
  const climUp = V(-0.02, 1, 0).normalize();
  put(plate(0.27, 0.046, 0.012, 0.012), 'plastic', BLACK, frame(V(CLIM_X - 0.006, -0.584, 0.355), climUp, climN));
  for (const z of [0.246, 0.464]) {
    const m = frame(V(CLIM_X - 0.006, -0.584, z), climUp, climN);
    const ring = new CylinderGeometry(0.0185, 0.0195, 0.014, 24); ring.rotateX(Math.PI / 2); ring.translate(0, 0, 0.007);
    put(ring, 'satin', SATIN, m);
    const cap = new CylinderGeometry(0.0155, 0.0155, 0.003, 24); cap.rotateX(Math.PI / 2); cap.translate(0, 0, 0.0145);
    put(cap, 'plastic', '#24272b', m);
  }
  for (let i = 0; i < 6; i++) put(plate(0.022, 0.01, 0.003, 0.004, 0.001), 'plastic', '#33373d', frame(V(CLIM_X - 0.011, -0.597, 0.29 + i * 0.026), climUp, climN));
  put(loft([[0.78, -0.68, 0.13], [0.62, -0.64, 0.125], [0.4, -0.655, 0.115], [0.05, -0.64, 0.11], [-0.5, -0.62, 0.11]].map(([x, y, w]) => rounded([[0.37 - w, -1, 0.004], [0.37 - w, y, 0.03], [0.37 + w, y, 0.03], [0.37 + w, -1, 0.004]], 5).map(([z, py]) => V(x, py, z)))), 'soft', DASH);
  {
    const foot = V(0.43, -0.652, 0.37);
    const top = V(0.4, -0.535, 0.365);
    put(loft([0, 0.25, 0.5, 0.75, 1].map((u) => section(foot.clone().lerp(top, u * 0.55), V(1, 0, 0), V(0, 0, 1), 0.055 - 0.043 * u ** 0.6, 0.045 - 0.034 * u ** 0.6, 16, 0.8))), 'soft', '#2b2d31'); // gaiter
    put(bar([foot, top], 0.006, 0.006, V(1, 0, 0), 8), 'satin', SATIN);
    put(loft([[0, 0.013], [0.012, 0.02], [0.03, 0.0235], [0.046, 0.02], [0.054, 0.01], [0.056, 0.002]].map(([h, r]) => section(top.clone().add(V(-h * 0.2, h - 0.02, 0)), V(1, 0, 0), V(0, 0, 1), r, r, 16, 1))), 'soft', '#26282c');
  }

  // ---- steering wheel (own local axes: x right, y up along the rim plane, z towards the driver)
  const WHEEL_R = 0.183;
  const wheelTilt = 0.42;
  const wheelUp = V(Math.sin(wheelTilt), Math.cos(wheelTilt), 0);
  const wheelN = V(-Math.cos(wheelTilt), Math.sin(wheelTilt), 0);
  const wheelAt = V(0.47, -0.397, 0);
  const wheelM = frame(wheelAt, wheelUp, wheelN);
  bin = wheelBin;
  toCabin = wheelM;
  {
    const LEATHER = '#414145';
    const rim = new TorusGeometry(WHEEL_R, 0.0152, 14, 80);
    { // uv in metres, so the leather grain keeps its size
      const uv = rim.attributes.uv;
      for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getX(i) * 2 * Math.PI * WHEEL_R, uv.getY(i) * 0.095);
      rim.scale(1, 1, 1.12);
    }
    put(rim, 'soft', LEATHER);
    // thumb rests at ten to three and the thread along the inner side
    for (const a of [0.36, Math.PI - 0.36]) {
      put(loft([-0.2, -0.12, 0, 0.12, 0.2].map((da, i) => {
        const r = V(Math.cos(a + da), Math.sin(a + da), 0);
        const k = [0.0145, 0.0168, 0.0178, 0.0168, 0.0145][i];
        return section(r.clone().multiplyScalar(WHEEL_R - 0.001), r, V(0, 0, 1), k, k * 1.1, 16, 1);
      })), 'soft', LEATHER);
    }
    const ring = Array.from({ length: 97 }, (_, i) => (i / 96) * Math.PI * 2);
    const inner = 0.62; // around the tube, from the inner side towards the driver
    stitch(ring.map((a) => V(Math.cos(a), Math.sin(a), 0).multiplyScalar(WHEEL_R - Math.cos(inner) * 0.0156).add(V(0, 0, Math.sin(inner) * 0.0175))), (i) => V(-Math.cos(ring[i]) * Math.cos(inner), -Math.sin(ring[i]) * Math.cos(inner), Math.sin(inner)), THREAD, 0.0075);
    // hub: a padded cushion set back from the rim, with a joint line around it
    const HUB_Z = -0.012;
    const hubRing = (k: number, z: number, grow = 0) => section(V(0, -0.008, HUB_Z + z), V(1, 0, 0), V(0, 1, 0), 0.066 * k + grow, 0.052 * k + grow, 36, 0.72);
    put(loft([hubRing(1, -0.03), hubRing(1.03, -0.012), hubRing(1.02, 0), hubRing(0.96, 0.009), hubRing(0.82, 0.0145), hubRing(0.55, 0.0185), hubRing(0.25, 0.02), hubRing(0.02, 0.0203)]), 'soft', '#515256');
    put(loft([hubRing(1, -0.034, 0.005), hubRing(1, -0.008, 0.007), hubRing(1, -0.001, 0.0055), hubRing(1, -0.001, 0)]), 'plastic', '#101113');
    // spokes: two level ones with a satin inlay and a button group, a forked lower one
    for (const sd of [-1, 1]) {
      const path = [V(sd * 0.05, -0.006, HUB_Z - 0.008), V(sd * 0.1, 0.0, HUB_Z - 0.004), V(sd * 0.145, 0.006, HUB_Z + 0.002), V(sd * 0.178, 0.012, -0.002)];
      put(bar(curve(path, 10), [0.036, 0.035, 0.034, 0.033, 0.031, 0.029, 0.027, 0.0255, 0.0245, 0.024, 0.024], 0.009, V(0, 0, 1), 18), 'plastic', '#33363c');
      put(bar(curve([V(sd * 0.076, -0.032, HUB_Z + 0.004), V(sd * 0.115, -0.0235, HUB_Z + 0.006), V(sd * 0.163, -0.012, 0.0)], 8), 0.0032, 0.0042, V(0, 0, 1), 10), 'satin', SATIN);
      const pod = new Matrix4().makeRotationZ(sd * 0.08).setPosition(sd * 0.108, 0.004, HUB_Z + 0.0085);
      put(plate(0.05, 0.036, 0.011, 0.004, 0.0015), 'plastic', '#0c0d0f', pod);
      for (const [bx, by, bw, bh] of [[-0.013, 0.0085, 0.017, 0.0085], [0.011, 0.0085, 0.017, 0.0085], [-0.013, -0.0085, 0.017, 0.0085], [0.011, -0.0085, 0.017, 0.0085], [-0.001, 0, 0.04, 0.0042]]) {
        put(plate(bw, bh, 0.002, 0.003, 0.0008), 'plastic', '#4a4f56', pod.clone().multiply(new Matrix4().makeTranslation(bx, by, 0.0024)));
        if (bh > 0.005) put(plate(0.006, 0.0014, 0.0005, 0.0005, 0.0002), 'plastic', '#e8ecf0', pod.clone().multiply(new Matrix4().makeTranslation(bx, by, 0.0031)), 1.4);
      }
      put(bar(curve([V(sd * 0.022, -0.045, HUB_Z - 0.006), V(sd * 0.026, -0.1, HUB_Z), V(sd * 0.034, -0.178, 0)], 8), [0.014, 0.0125, 0.0115, 0.011, 0.011, 0.011, 0.0115, 0.012, 0.013], 0.007, V(0, 0, 1), 12), 'satin', '#8d939b');
    }
  }
  bin = cabinBin;
  toCabin = null;
  const wheelHang = new Group();
  wheelHang.applyMatrix4(wheelM);
  const wheelSteer = new Group(); // turns with the steering
  wheelHang.add(wheelSteer);
  eyeRig.add(wheelHang);
  assemble(wheelBin, wheelSteer);
  // column cover and the wiper stalk; the indicator stalk moves on its own
  put(loft([[0.045, 0.034, 0.026], [0.09, 0.044, 0.034], [0.2, 0.05, 0.04], [0.32, 0.055, 0.045]].map(([d, a, b]) => section(wheelAt.clone().addScaledVector(wheelN, -d).add(V(0, -0.03 - 0.12 * d, 0)), V(0, 0, 1), wheelUp, a, b, 20, 0.6))), 'soft', '#4a4b4f');
  const stalk = (sd: number) => {
    const c = curve([V(0, 0, 0), V(sd * 0.05, 0.008, 0.006), V(sd * 0.105, 0.02, 0.018)], 8);
    return [bar(c, [0.0055, 0.0055, 0.0055, 0.006, 0.0068, 0.0078, 0.0085, 0.0088, 0.0082], 0.0055, V(0, 0, 1), 12), bar([c[7].clone(), c[8].clone().add(V(sd * 0.006, 0.001, 0.001))], 0.0091, 0.0064, V(0, 0, 1), 12)] as const;
  };
  const stalkM = (sd: number) => frame(wheelAt.clone().addScaledVector(wheelN, -0.062).addScaledVector(wheelUp, 0.008).add(V(0, 0, sd * 0.038)), wheelUp, wheelN);
  {
    const [arm, tip] = stalk(1);
    put(arm, 'plastic', '#1b1d20', stalkM(1)); put(tip, 'satin', '#8d939b', stalkM(1));
  }
  const stalkL = new Group();
  stalkL.applyMatrix4(stalkM(-1));
  {
    const b: Bin = {};
    bin = b; toCabin = stalkM(-1);
    const [arm, tip] = stalk(-1);
    put(arm, 'plastic', '#1b1d20'); put(tip, 'plastic', '#6d737b');
    bin = cabinBin; toCabin = null;
    const lever = new Group();
    assemble(b, lever);
    stalkL.add(lever);
    eyeRig.add(stalkL);
  }
  const indicatorLever = stalkL.children[0];

  // ---- windscreen frame and roof: slim fabric pillars from the dash corners to the header, light roof lining, folded sun visor
  const pillar = curve([V(1.06, -0.46, -0.352), V(0.76, -0.095, -0.346), V(0.44, 0.255, -0.328), V(0.3, 0.3, -0.325)], 16);
  const mirrored = (p: Vector3) => V(p.x, p.y, 0.74 - p.z);
  const wide = pillar.map((_, i) => 0.029 - 0.006 * smooth(i / 8));
  put(bar(pillar, wide, 0.021), 'fabric', TRIM, null, 0.9);
  put(bar(pillar.map(mirrored), wide, 0.021), 'fabric', TRIM, null, 0.9);
  // black border of the glass (between the pillar trim and the road)
  const seal = (pts: Vector3[]) => put(bar(pts, 0.006, 0.004, null, 6), 'plastic', '#0a0b0c');
  seal(pillar.slice(0, 13).map((p) => V(p.x + 0.02, p.y + 0.01, p.z + 0.027)));
  seal(pillar.slice(0, 13).map((p) => mirrored(V(p.x + 0.02, p.y + 0.01, p.z + 0.027))));
  const header = (z: number) => HEAD.y + 0.006 - 0.028 * Math.abs((z - 0.37) / 0.7) ** 3;
  put(bar(across(-0.33, 1.07, 0.06).map((z) => V(HEAD.x, header(z), z)), 0.022, 0.018), 'fabric', TRIM);
  seal(across(-0.32, 1.06, 0.06).map((z) => V(HEAD.x + 0.03, header(z) - 0.012, z)));
  put(sheet(20, 16, (s, t) => {
    const z = -0.37 + 1.48 * s;
    const side = Math.abs(2 * s - 1);
    return V(HEAD.x - 1.46 * t, header(z) + 0.004 + 0.06 * smooth(t * 2.4) - 0.075 * side ** 5 * smooth(t * 3), z);
  }), 'fabric', LINING, null, 1.25);
  const rail = curve([V(0.44, 0.25, -0.34), V(0.1, 0.262, -0.358), V(-0.4, 0.262, -0.36), V(-1.04, 0.24, -0.36)], 12);
  put(bar(rail, 0.036, 0.024, V(0, 1, 1)), 'fabric', TRIM);
  put(bar(rail.map(mirrored), 0.036, 0.024, V(0, 1, -1)), 'fabric', TRIM);
  for (const z of [-0.09, 0.83]) {
    put(loft([0, 0.5, 1].map((u) => section(V(0.37 - 0.13 * u, 0.279 + 0.014 * u, z), V(0, 0, 1), V(0.2, 1, 0).normalize(), 0.165, 0.008, 24, 0.45))), 'fabric', '#b2b1ac');
  }

  // ---- doors: one flowing section lofted along the car: padded sill, recess with a fabric insert, armrest, pocket
  for (const sd of [-1, 1]) {
    const zIn = sd < 0 ? Z_L : Z_R;
    const zw = (d: number) => zIn - sd * d; // d > 0 = into the cabin
    const xs = [...across(-1.2, -0.35, 0.2), ...across(-0.3, 0.9, 0.06), 1.04];
    const armAt = (x: number) => smooth((x + 0.3) / 0.12) * (1 - smooth((x - 0.42) / 0.16));
    put(loft(xs.map((x) => {
      const a = armAt(x);
      const front = 1 - 0.6 * smooth((x - 0.55) / 0.2); // the door gets flatter where the dash meets it
      return rounded([
        [-0.92, -0.05, 0.004], [SILL_Y - 0.01, -0.05, 0.004], [SILL_Y, -0.03, 0.01], [SILL_Y, 0.026, 0.024], [-0.348, 0.03, 0.018], [-0.37, 0.009, 0.012],
        [-0.478, 0.007, 0.01], [-0.492, 0.01 + 0.05 * a, 0.014], [-0.545, 0.012 + 0.052 * a, 0.02], [-0.6, 0.012, 0.03], [-0.7, 0.012, 0.01], [-0.71, 0.045 * front, 0.012], [-0.84, 0.05 * front, 0.03], [-0.92, 0.02, 0.01],
      ], 3).map(([y, d]) => V(x, y, zw(d)));
    })), 'soft', DASH_LOW);
    stitch(xs.filter((x) => x > -0.2 && x < 0.75).map((x) => V(x, -0.341, zw(0.0315))), () => V(0, 0.1, -sd).normalize(), THREAD);
    const wall = (x: number, y: number, d: number) => frame(V(x, y, zw(d)), V(0, 1, 0), V(0, 0, -sd));
    put(plate(0.6, 0.086, 0.03, 0.006, 0.004), 'fabric', '#7a7e85', wall(0.16, -0.424, 0.014));
    // handle: satin lever in a dark shell; window switches on the armrest
    put(plate(0.13, 0.05, 0.024, 0.003, 0.002), 'plastic', '#121315', wall(0.565, -0.425, 0.0125));
    put(bar(curve([V(0.52, -0.421, zw(0.015)), V(0.55, -0.423, zw(0.024)), V(0.61, -0.426, zw(0.022))], 6), [0.006, 0.008, 0.0095, 0.01, 0.01, 0.009, 0.007], 0.0035, V(0, 0, 1), 10), 'satin', SATIN);
    put(slab(0.2, 0.36, -0.493, -0.487, zw(0.018), zw(0.054)), 'plastic', '#101113');
    for (const x of sd < 0 ? [0.235, 0.275, 0.325] : [0.28]) put(slab(x - 0.013, x + 0.013, -0.488, -0.483, zw(0.026), zw(0.046)), 'plastic', '#474c53');
    // corner panel that carries the wing mirror
    put(loft([0, 0.02].map((d) => rounded([[0.98, SILL_Y - 0.02, 0.01], [0.68, SILL_Y - 0.02, 0.01], [0.86, -0.16, 0.02]], 3).map(([x, y]) => V(x, y, zw(d))))), 'plastic', '#3c3d40');
    // B-pillar and C-pillar
    put(bar(curve([V(-0.19, SILL_Y - 0.05, zw(-0.014)), V(-0.25, -0.03, zw(-0.004)), V(-0.3, 0.26, zw(0.02))], 8), [0.066, 0.063, 0.06, 0.057, 0.054, 0.052, 0.051, 0.052, 0.054], 0.026), 'fabric', TRIM, null, 0.9);
    put(bar([V(-0.9, SILL_Y, zw(-0.004)), V(-0.98, 0.245, zw(0.02))], [0.14, 0.11], 0.035), 'fabric', TRIM, null, 0.8);
    // seat belt with its upper guide
    put(bar(curve([V(-0.262, 0.1, zw(0.034)), V(-0.235, -0.1, zw(0.036)), V(-0.2, -0.4, zw(0.05)), V(-0.18, -0.66, zw(0.06))], 9), 0.022, 0.0012, V(0, 0, 1), 8), 'fabric', '#33363b');
    put(plate(0.062, 0.034, 0.012, 0.01), 'plastic', '#2a2c30', wall(-0.264, 0.1, 0.044));
  }
  // floor, rear bench, and the passenger's seat: cushion, backrest with side bolsters, head restraint
  put(slab(-1.2, 1.02, -0.97, -0.92, -0.42, 1.16), 'fabric', '#77716b');
  {
    const cloth = '#7d7872';
    put(plate(1.52, 0.86, 0.08, 0.1, 0.02), 'fabric', cloth, frame(V(-1.08, -0.53, 0.37), V(0, 1, 0), V(1, 0, 0))); // rear bench
    const at = 0.76;
        put(loft([0.2, 0.17, 0.12, 0.05, -0.05, -0.15, -0.25, -0.36].map((x) => {
      const y = -0.66 - 0.05 * smooth((0.2 - x) / 0.5) - 0.035 * smooth((x - 0.12) / 0.08);
      return rounded([[at - 0.25, -0.9, 0.01], [at - 0.25, y + 0.025, 0.05], [at - 0.15, y, 0.05], [at + 0.15, y, 0.05], [at + 0.25, y + 0.025, 0.05], [at + 0.25, -0.9, 0.01]], 4).map(([z, py]) => V(x, py, z));
    })), 'fabric', cloth);
    put(loft([0, 0.12, 0.3, 0.5, 0.66, 0.78, 0.86, 0.92, 0.965, 0.99, 1].map((u) => {
      const y = -0.74 + 0.66 * u;
      const x = -0.3 - 0.17 * u;
      const top = Math.sqrt(1 - clamp((u - 0.8) / 0.2, 0, 1) ** 2 * 0.98); // round shoulders
      const w = (0.245 - 0.05 * u ** 2) * (0.45 + 0.55 * top);
      const th = 0.012 + 0.048 * top;
      return rounded([[x - th, at - w, 0.02], [x + th + 0.035 * top, at - w, 0.035], [x + th, at - w * 0.6, 0.05], [x + th, at + w * 0.6, 0.05], [x + th + 0.035 * top, at + w, 0.035], [x - th, at + w, 0.02]], 4).map(([px, z]) => V(px, y, z));
    })), 'fabric', cloth);
    put(loft([0, 0.06, 0.18, 0.5, 0.82, 0.94, 1].map((u) => {
      const k = Math.sqrt(1 - (2 * u - 1) ** 4);
      return section(V(-0.49 - 0.02 * u, -0.05 + 0.15 * u, at), V(0, 0, 1), V(1, 0, 0), 0.055 + 0.075 * k, 0.012 + 0.04 * k, 28, 0.72);
    })), 'fabric', cloth);
    for (const z of [at - 0.05, at + 0.05]) put(bar([V(-0.475, -0.12, z), V(-0.492, 0, z)], 0.006, 0.006, V(1, 0, 0), 8), 'satin', SATIN);
  }

  // ---- mirrors: render targets and cameras. Rear-view mirror below the header, wing mirror outside the left door; slim housings,
  // the glass shows the render target reversed.
  const REAR_W = 256; const REAR_H = 96;
  const WING_W = 160; const WING_H = 96;
  const rearRT = track(new WebGLRenderTarget(REAR_W, REAR_H));
  const wingRT = track(new WebGLRenderTarget(WING_W, WING_H));
  const rearCam = new PerspectiveCamera(38, REAR_W / REAR_H, 0.3, 500);
  const wingCam = new PerspectiveCamera(45, WING_W / WING_H, 0.3, 500);
  rearCam.rotation.order = 'YXZ';
  wingCam.rotation.order = 'YXZ';
  const mirror = (at: Vector3, w: number, h: number, rad: number, depth: number, rt: WebGLRenderTarget) => {
    const m = faceEye(at);
    put(plate(w + 0.009, h + 0.009, rad + 0.004, depth, 0.004), 'plastic', '#141517', m);
    const g = track(card(w, h, rad, 0, 0, 1, 1, true));
    g.applyMatrix4(m.multiply(new Matrix4().makeTranslation(0, 0, 0.0012)));
    eyeRig.add(new Mesh(g, track(new MeshBasicMaterial({ map: rt.texture, fog: false }))));
  };
  const rearAt = V(0.5, 0.18, 0.232); // high enough to leave the signs beside the road free in a glance to the right
  mirror(rearAt, 0.186, 0.186 * REAR_H / REAR_W, 0.022, 0.018, rearRT);
  put(bar(curve([rearAt.clone().add(V(0.018, 0.01, 0.012)), rearAt.clone().add(V(0.03, 0.05, 0.03)), V(0.47, 0.262, 0.28)], 6), 0.0075, 0.0075, V(0, 0, 1), 10), 'plastic', '#141517');
  const wingAt = V(1.0, -0.215, -0.565);
  mirror(wingAt, 0.17, 0.17 * WING_H / WING_W, 0.028, 0.05, wingRT);
  put(bar([V(1.0, -0.265, -0.52), V(0.9, -0.275, -0.39)], 0.026, 0.012, V(0, 1, 0)), 'plastic', '#141517');
  const wingMount = new Object3D(); // the wing camera's place, clear of the housing
  wingMount.position.copy(wingAt).add(V(0.02, 0, -0.1));
  eyeRig.add(wingMount);

  // cowl and wipers
  put(slab(1.06, 1.16, -0.5, -0.452, -0.45, 1.19), 'plastic', '#121315');
  const onBonnet = (x: number, z: number) => V(x, -0.449 + 0.044 * (1 - ((z + 0.5) / 0.87 - 1) ** 2), z);
  for (const [a, b] of [[-0.25, 0.3], [0.42, 0.98]]) put(bar(across(a, b, 0.08).map((z) => onBonnet(1.15 - 0.03 * ((z - a) / (b - a)), z)), 0.006, 0.005, V(0, 1, 0), 8), 'plastic', '#0a0b0c');
  assemble(cabinBin, eyeRig);
  // bonnet in the body colour, slightly domed, with two soft creases
  {
    const g = track(sheet(28, 8, (s, t) => {
      const c = 2 * s - 1;
      const crease = 0.008 * Math.exp(-(((Math.abs(c) - 0.62) / 0.07) ** 2));
      return V(1.1 + 0.72 * t, -0.462 - 0.185 * t ** 1.8 + (0.044 * (1 - c * c) + crease) * (1 - 0.35 * t), -0.5 + 1.74 * s);
    }));
    eyeRig.add(new Mesh(g, bonnetMat));
  }

  // ---- glass: a faint sky sheen in the side windows, and in the windscreen a trace of the dash along its foot and one soft streak.
  // At most 6 % opaque, so road, signs and signals always stay clear.
  const glass = (g: BufferGeometry, alpha: (x: number, y: number, z: number) => number) => {
    const p = g.attributes.position;
    const c = new Float32Array(p.count * 4);
    for (let i = 0; i < p.count; i++) { c[i * 4] = 0.86; c[i * 4 + 1] = 0.92; c[i * 4 + 2] = 1; c[i * 4 + 3] = alpha(p.getX(i), p.getY(i), p.getZ(i)); }
    g.setAttribute('color', new BufferAttribute(c, 4));
    return g;
  };
  const sideGlass = (z: number) => glass(sheet(4, 4, (s, t) => V(-0.2 + (1.1 - 0.52 * t) * s, SILL_Y + 0.54 * t, z)), () => 0.05);
  const wsGlass = glass(sheet(24, 16, (s, t) => V(COWL.x + (HEAD.x - COWL.x) * t + 0.015, COWL.y + (HEAD.y - COWL.y) * t, -0.32 + 1.38 * s)), (_, y, z) => {
    const v = (y - COWL.y) / (HEAD.y - COWL.y);
    return 0.05 * (1 - v) ** 3 + 0.032 * Math.exp(-(((z - 0.1 - 0.55 * v) / 0.1) ** 2)) * v;
  });
  const glassMesh = new Mesh(track(mergeGeometries([sideGlass(Z_L - 0.02), sideGlass(Z_R + 0.02), wsGlass])), track(new MeshBasicMaterial({ vertexColors: true, transparent: true, depthWrite: false, side: DoubleSide, fog: false, toneMapped: false })));
  glassMesh.frustumCulled = false;
  glassMesh.renderOrder = 2;
  eyeRig.add(glassMesh);

  // ---- screens: instruments, touchscreen and climate read-out share one canvas
  const ATLAS = 512;
  const CL_PX = 200; // height of the instrument part
  const TS_Y = 204; // touchscreen part
  const TS_PX = 275;
  const CLUSTER_W = 0.306;
  const M = CLUSTER_W / ATLAS; // metres per canvas pixel in the instruments
  const DIAL_L = 106; const DIAL_R = 406; const DIAL_Y = 114; const DIAL_RAD = 80;
  const screenTex = track(new CanvasTexture(drawScreens(ATLAS, { CL_PX, TS_Y, TS_PX, DIAL_L, DIAL_R, DIAL_Y, DIAL_RAD })));
  screenTex.colorSpace = SRGBColorSpace;
  screenTex.anisotropy = aniso;
  const lit = (map: Texture | null, hex = '#ffffff', transparent = false) => track(new MeshBasicMaterial({ map, color: hex, transparent, depthWrite: !transparent, toneMapped: false, fog: false }));
  const vOf = (y: number) => 1 - y / ATLAS;
  const clusterM = frame(faceAt.clone().addScaledVector(faceN, 0.002), faceUp, faceN);
  {
    const a = card(CLUSTER_W, CL_PX * M, 0.012, 0, vOf(CL_PX), 1, vOf(0)).applyMatrix4(clusterM);
    const b = card(SCR_W, SCR_H, 0.007, 0, vOf(TS_Y + TS_PX), 1, vOf(TS_Y)).applyMatrix4(scrM.clone().multiply(new Matrix4().makeTranslation(0, 0, 0.0012)));
    const c = card(0.16, 0.0105, 0.002, 0, vOf(ATLAS), 1, vOf(ATLAS - 32)).applyMatrix4(frame(V(CLIM_X - 0.0135, -0.5745, 0.355), climUp, climN));
    eyeRig.add(new Mesh(track(mergeGeometries([a, b, c])), lit(screenTex)));
    [a, b, c].forEach((g) => g.dispose());
  }
  const clusterG = new Group();
  clusterG.applyMatrix4(clusterM);
  eyeRig.add(clusterG);
  const at = (o: Object3D, x: number, y: number, z: number) => { o.position.set((x - ATLAS / 2) * M, (CL_PX / 2 - y) * M, z); clusterG.add(o); return o; };
  // needles: tapered pointers that run along the scale
  const needleGeo = (() => {
    const s = new Shape();
    s.moveTo(-2.6 * M, 34 * M); s.lineTo(2.6 * M, 34 * M); s.lineTo(1.3 * M, 76 * M); s.lineTo(-1.3 * M, 76 * M); s.closePath();
    return track(new ShapeGeometry(s));
  })();
  const needleMat = lit(null, '#ff5a3c');
  const needleSpeed = at(new Mesh(needleGeo, needleMat), DIAL_L, DIAL_Y, 0.0015);
  const needleRevs = at(new Mesh(needleGeo, needleMat), DIAL_R, DIAL_Y, 0.0015);
  // indicator arrows
  const arrowShape = new Shape();
  ([[13, 0], [0, 12], [0, 5], [-12, 5], [-12, -5], [0, -5], [0, -12]] as const).forEach(([x, y], i) => (i ? arrowShape.lineTo(x * M, y * M) : arrowShape.moveTo(x * M, y * M)));
  const arrowGeo = track(new ShapeGeometry(arrowShape));
  const IND_ON = new Color('#35f07a');
  const IND_OFF = new Color('#1c2a24');
  const arrowMatL = lit(null); const arrowMatR = lit(null);
  arrowMatL.side = DoubleSide;
  at(new Mesh(arrowGeo, arrowMatL), 208, 22, 0.0015).scale.x = -1;
  at(new Mesh(arrowGeo, arrowMatR), 304, 22, 0.0015);
  // digital speed (two digits) and gear: quads that show one glyph of a strip, so nothing is redrawn or uploaded while driving
  const GLYPHS = '0123456789N';
  const glyphTex = track(new CanvasTexture(drawGlyphs(GLYPHS)));
  glyphTex.colorSpace = SRGBColorSpace;
  glyphTex.anisotropy = aniso;
  const glyphMat = lit(glyphTex, '#ffffff', true);
  const glyph = (h: number, x: number, y: number) => {
    const g = track(new PlaneGeometry(h * M * 0.62, h * M));
    const mesh = at(new Mesh(g, glyphMat), x, y, 0.0015);
    let shown = -1;
    return {
      mesh,
      set: (i: number) => {
        if (i === shown) return;
        shown = i;
        const uv = g.attributes.uv;
        const a = i / GLYPHS.length; const b = (i + 1) / GLYPHS.length;
        uv.setX(0, a); uv.setX(1, b); uv.setX(2, a); uv.setX(3, b);
        uv.needsUpdate = true;
      },
    };
  };
  const tens = glyph(82, 256 - 23, 82);
  const ones = glyph(82, 256 + 23, 82);
  const gearGlyph = glyph(34, 256, 168);
  const onesX = [0, 23 * M]; // one digit is centred

  // ---- per frame
  let visible = true;
  let frameNo = 0;
  const mirrorPass = (cam: PerspectiveCamera, rt: WebGLRenderTarget) => {
    const prev = renderer.getRenderTarget();
    renderer.setRenderTarget(rt);
    cabinRoot.visible = false; // the mirrors look out of the car, not at its own interior
    renderer.render(scene, cam);
    cabinRoot.visible = visible;
    renderer.setRenderTarget(prev);
  };
  /** Scale angle: 270 degrees from the lower left clockwise. */
  const dialAngle = (f: number) => ((225 - clamp(f, 0, 1) * 270) * Math.PI) / 180 - Math.PI / 2;

  const setVisible = (on: boolean) => { visible = on; cabinRoot.visible = on; };
  const place = (me: CarState) => {
    cabinRoot.position.set(me.x, 0, -me.y);
    cabinRoot.rotation.y = me.heading;
    cabinRoot.updateMatrixWorld(true);
    uniforms.uToCabin.value.copy(eyeRig.matrixWorld).invert();
    uniforms.uSun.value.copy(sunDir).transformDirection(uniforms.uToCabin.value);
  };
  const update = (me: CarState, t: number, eye: Vector3) => {
    // wheel: follows the path curvature and the heading change ahead (positive = left = counter-clockwise)
    wheelSteer.rotation.z = clamp(me.curvature * 20 + me.lookAhead * 0.8, -1.9, 1.9);
    const kmh = me.speed * 3.6;
    needleSpeed.rotation.z = dialAngle(kmh / SPEED_MAX);
    needleRevs.rotation.z = dialAngle(revsAt(kmh) / 7000);
    const shown = Math.min(99, Math.round(kmh));
    tens.mesh.visible = shown >= 10;
    ones.mesh.position.x = onesX[shown >= 10 ? 1 : 0];
    if (shown >= 10) tens.set(Math.floor(shown / 10));
    ones.set(shown % 10);
    const gear = gearAt(kmh);
    gearGlyph.set(gear === 0 ? 10 : gear);
    // same rhythm as the lamps of the cars outside and the read-out in the other views
    const blink = Math.floor(t * 2.5) % 2 === 0;
    arrowMatL.color.copy(me.indicator === 'left' && blink ? IND_ON : IND_OFF);
    arrowMatR.color.copy(me.indicator === 'right' && blink ? IND_ON : IND_OFF);
    indicatorLever.rotation.z = me.indicator === 'left' ? 0.16 : me.indicator === 'right' ? -0.16 : 0;
    if (frameNo % 2 === 0) {
      rearCam.position.copy(eye);
      rearCam.rotation.set(-0.02, me.heading + Math.PI / 2, 0);
      mirrorPass(rearCam, rearRT);
    }
    if (frameNo % 3 === 1) {
      // outside the left door, looking back and a little outwards
      wingMount.getWorldPosition(wingCam.position);
      wingCam.rotation.set(-0.03, me.heading + Math.PI / 2 - 0.3, 0);
      mirrorPass(wingCam, wingRT);
    }
    frameNo++;
  };
  return { setVisible, place, update };
}

/** Full scale of the speedometer in km/h. */
const SPEED_MAX = 180;

interface ScreenLayout { CL_PX: number; TS_Y: number; TS_PX: number; DIAL_L: number; DIAL_R: number; DIAL_Y: number; DIAL_RAD: number }
/** Static part of all screens: dial scales and labels, the touchscreen's start page (own neutral drawing) and the climate read-out. */
function drawScreens(size: number, l: ScreenLayout): HTMLCanvasElement {
  const c = document.createElement('canvas');
  c.width = size; c.height = size;
  const x = c.getContext('2d')!;
  const text = (s: string, px: number, py: number, font: string, colour: string, align: CanvasTextAlign = 'center') => {
    x.font = `${font} system-ui, sans-serif`; x.fillStyle = colour; x.textAlign = align; x.textBaseline = 'middle'; x.fillText(s, px, py);
  };
  const bg = x.createLinearGradient(0, 0, 0, l.CL_PX);
  bg.addColorStop(0, '#0d131c'); bg.addColorStop(1, '#05070b');
  x.fillStyle = bg; x.fillRect(0, 0, size, l.CL_PX + 2);
  const dial = (cx: number, max: number, major: number, minor: number, label: number, accent: string, red = Infinity) => {
    const R = l.DIAL_RAD;
    const ang = (v: number) => (Math.PI * 3) / 4 + ((v / max) * Math.PI * 3) / 2; // canvas angles run clockwise
    const glow = x.createRadialGradient(cx, l.DIAL_Y, R * 0.3, cx, l.DIAL_Y, R);
    glow.addColorStop(0, '#0a0f17'); glow.addColorStop(0.8, '#121b29'); glow.addColorStop(1, '#1d2b40');
    x.beginPath(); x.arc(cx, l.DIAL_Y, R, 0, Math.PI * 2); x.fillStyle = glow; x.fill();
    x.lineWidth = 5; x.strokeStyle = accent;
    x.beginPath(); x.arc(cx, l.DIAL_Y, R - 2, ang(0), ang(max)); x.stroke();
    if (red < max) { x.strokeStyle = '#ff4030'; x.beginPath(); x.arc(cx, l.DIAL_Y, R - 2, ang(red), ang(max)); x.stroke(); }
    for (let v = 0; v <= max + 1e-6; v += minor) {
      const big = Math.abs(v / major - Math.round(v / major)) < 1e-6;
      const a = ang(v);
      x.lineWidth = big ? 4 : 2; x.strokeStyle = big ? '#ffffff' : '#8fa0b5';
      x.beginPath(); x.moveTo(cx + Math.cos(a) * (R - 7), l.DIAL_Y + Math.sin(a) * (R - 7));
      x.lineTo(cx + Math.cos(a) * (R - (big ? 20 : 14)), l.DIAL_Y + Math.sin(a) * (R - (big ? 20 : 14))); x.stroke();
    }
    for (let v = 0; v <= max + 1e-6; v += label) {
      const a = ang(v);
      text(String(v), cx + Math.cos(a) * (R - 37), l.DIAL_Y + Math.sin(a) * (R - 35), '700 21px', '#ffffff');
    }
  };
  dial(l.DIAL_L, SPEED_MAX, 20, 10, 60, '#4aa3ff');
  dial(l.DIAL_R, 7, 1, 0.5, 1, '#4aa3ff', 6);
  text('x1000', l.DIAL_R, l.DIAL_Y + 62, '600 13px', '#9db0c6');
  text('km/h', 256, 134, '600 21px', '#b9c7d8');
  x.strokeStyle = '#34445a'; x.lineWidth = 2; x.beginPath(); x.roundRect(236, 149, 40, 38, 8); x.stroke();

  // touchscreen: status line, a tile with the clock, a media tile and a row of plain symbols
  const y0 = l.TS_Y;
  const g = x.createLinearGradient(0, y0, size, y0 + l.TS_PX);
  g.addColorStop(0, '#17263c'); g.addColorStop(0.55, '#0f1826'); g.addColorStop(1, '#0a0f18');
  x.fillStyle = g; x.fillRect(0, y0 - 2, size, l.TS_PX + 4);
  text('18 °C', 492, y0 + 22, '600 20px', '#b9c7d8', 'right');
  const tile = (tx: number, ty: number, w: number, h: number, fill: string) => { x.fillStyle = fill; x.beginPath(); x.roundRect(tx, ty, w, h, 16); x.fill(); };
  tile(18, y0 + 42, 226, 134, '#22344f');
  text('10:24', 131, y0 + 100, '600 62px', '#ffffff');
  x.fillStyle = '#4aa3ff'; x.fillRect(48, y0 + 146, 166, 4);
  tile(258, y0 + 42, 236, 134, '#1b2839');
  // media: a cover of plain circles, two text bars, a progress line and play symbols
  x.fillStyle = '#e0774a'; x.beginPath(); x.roundRect(274, y0 + 58, 66, 66, 10); x.fill();
  x.fillStyle = '#f4c27a'; x.beginPath(); x.arc(307, y0 + 91, 20, 0, Math.PI * 2); x.fill();
  x.fillStyle = '#dfe8f2'; x.fillRect(354, y0 + 70, 116, 11);
  x.fillStyle = '#7f92a9'; x.fillRect(354, y0 + 92, 78, 9);
  x.fillStyle = '#3a4c64'; x.fillRect(274, y0 + 140, 204, 5);
  x.fillStyle = '#4aa3ff'; x.fillRect(274, y0 + 140, 88, 5);
  x.fillStyle = '#ffffff'; x.beginPath(); x.moveTo(368, y0 + 152); x.lineTo(368, y0 + 170); x.lineTo(384, y0 + 161); x.closePath(); x.fill();
  const icons = ['#3b82f6', '#22a06b', '#e0774a', '#8b6fe8', '#64748b'];
  icons.forEach((col, i) => {
    const ix = 34 + i * 95;
    tile(ix, y0 + 192, 64, 64, col);
    x.strokeStyle = '#ffffff'; x.fillStyle = '#ffffff'; x.lineWidth = 5; x.lineCap = 'round'; x.lineJoin = 'round';
    const [cx, cy] = [ix + 32, y0 + 224];
    x.beginPath();
    if (i === 0) { x.moveTo(cx, cy - 16); x.lineTo(cx + 13, cy + 14); x.lineTo(cx, cy + 6); x.lineTo(cx - 13, cy + 14); x.closePath(); x.fill(); } // direction
    if (i === 1) { x.arc(cx, cy + 20, 26, Math.PI * 1.22, Math.PI * 1.78); x.moveTo(cx, cy + 20); x.lineTo(cx + 8, cy - 8); x.stroke(); } // gauge
    if (i === 2) { x.moveTo(cx - 6, cy + 11); x.lineTo(cx - 6, cy - 13); x.lineTo(cx + 12, cy - 16); x.lineTo(cx + 12, cy + 8); x.stroke(); x.beginPath(); x.arc(cx - 11, cy + 11, 6, 0, 7); x.arc(cx + 7, cy + 8, 6, 0, 7); x.fill(); } // note
    if (i === 3) { x.roundRect(cx - 10, cy - 17, 20, 34, 5); x.moveTo(cx - 2, cy + 10); x.lineTo(cx + 2, cy + 10); x.stroke(); } // phone
    if (i === 4) { for (const [dx, dy] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) { x.moveTo(cx + dx + 5, cy + dy); x.arc(cx + dx, cy + dy, 5, 0, 7); } x.fill(); } // all functions
  });
  // climate read-out
  x.fillStyle = '#07090c'; x.fillRect(0, size - 32, size, 32);
  text('21.0', 60, size - 15, '700 27px', '#e8f1fb'); text('21.0', 452, size - 15, '700 27px', '#e8f1fb');
  for (let i = 0; i < 7; i++) { x.fillStyle = i < 3 ? '#4aa3ff' : '#2a3442'; x.fillRect(190 + i * 20, size - 14 - i * 1.6, 12, 6 + i * 1.6); }
  return c;
}

/** One row of white glyphs in cells of equal width. */
function drawGlyphs(glyphs: string): HTMLCanvasElement {
  const c = document.createElement('canvas');
  const cell = 46;
  c.width = cell * glyphs.length; c.height = 74;
  const x = c.getContext('2d')!;
  x.font = '700 76px system-ui, sans-serif'; x.fillStyle = '#ffffff'; x.textAlign = 'center'; x.textBaseline = 'middle';
  [...glyphs].forEach((ch, i) => x.fillText(ch, cell * (i + 0.5), 41, cell - 2));
  return c;
}
