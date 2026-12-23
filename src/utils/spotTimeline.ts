/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { ArmId, CarSpec, ClipSpec, PathAnchor, PathPoint, SignalColour } from '../data/spotScenes/types';

// Pure functions: the same clip and time always give the same state. No clocks, no randomness.

export const CAR_LENGTH = 4.4;
export const CAR_WIDTH = 1.8;
export const BUS_LENGTH = 12;
export const BUS_WIDTH = 2.55;
export const VAN_LENGTH = 5;
export const VAN_WIDTH = 1.95;
/** Length and width of the other vehicles and of people. */
const SIZES: Record<NonNullable<CarSpec['vehicle']>, readonly [number, number]> = {
  car: [CAR_LENGTH, CAR_WIDTH], bus: [BUS_LENGTH, BUS_WIDTH], van: [VAN_LENGTH, VAN_WIDTH], pedestrian: [0.5, 0.6], cyclist: [1.8, 0.6],
};

export interface CarState {
  id: string;
  role: CarSpec['role'];
  colour: CarSpec['colour'];
  vehicle: NonNullable<CarSpec['vehicle']>;
  length: number;
  width: number;
  arm: ArmId;
  x: number;
  y: number;
  /** Radians from +x, counter-clockwise. */
  heading: number;
  /** m/s along the path. */
  speed: number;
  brake: boolean;
  indicator: 'left' | 'right' | 'none';
  /** Path curvature in 1/m, positive = turning left. */
  curvature: number;
  /** Heading 8 m further along minus current heading (radians, clamped). */
  lookAhead: number;
  /** False once the car has driven off the end of its path. */
  visible: boolean;
}

export interface TimelineState {
  t: number;
  cars: CarState[];
  signals: Record<ArmId, SignalColour>;
  captionIndex: number;
  /** Yaw of the learner's glance in radians, vehicle-relative, positive = left. */
  glance: number;
}

interface PathRuntime {
  xs: number[];
  ys: number[];
  cum: number[];
  /** tangent angle of each segment and the arc length of its midpoint */
  segAngle: number[];
  segMid: number[];
  length: number;
}

interface CarRuntime {
  path: PathRuntime;
  kt: number[];
  ks: number[];
  m: number[];
}

const pathCache = new WeakMap<readonly PathPoint[], PathRuntime>();
const carCache = new WeakMap<CarSpec, CarRuntime>();

function buildPath(points: readonly PathPoint[]): PathRuntime {
  const cached = pathCache.get(points);
  if (cached) return cached;
  const xs: number[] = [];
  const ys: number[] = [];
  const push = (x: number, y: number) => { xs.push(x); ys.push(y); };
  const line = (x0: number, y0: number, x1: number, y1: number) => {
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / 1));
    for (let i = 1; i <= n; i++) push(x0 + ((x1 - x0) * i) / n, y0 + ((y1 - y0) * i) / n);
  };
  push(points[0][0], points[0][1]);
  let cx = points[0][0];
  let cy = points[0][1];
  for (let i = 1; i < points.length; i++) {
    const [px, py, sb = 0] = points[i];
    const next = points[i + 1];
    if (!next || sb <= 0) {
      line(cx, cy, px, py);
      cx = px; cy = py;
      continue;
    }
    const inLen = Math.hypot(px - cx, py - cy);
    const outLen = Math.hypot(next[0] - px, next[1] - py);
    const d = Math.min(sb, inLen / 2, outLen / 2);
    const ax = px + ((cx - px) / inLen) * d;
    const ay = py + ((cy - py) / inLen) * d;
    const bx = px + ((next[0] - px) / outLen) * d;
    const by = py + ((next[1] - py) / outLen) * d;
    line(cx, cy, ax, ay);
    const steps = 24;
    for (let k = 1; k <= steps; k++) {
      const u = k / steps;
      const w0 = (1 - u) * (1 - u);
      const w1 = 2 * u * (1 - u);
      const w2 = u * u;
      push(w0 * ax + w1 * px + w2 * bx, w0 * ay + w1 * py + w2 * by);
    }
    cx = bx; cy = by;
  }
  const cum = [0];
  const segAngle: number[] = [];
  const segMid: number[] = [];
  for (let i = 1; i < xs.length; i++) {
    const dx = xs[i] - xs[i - 1];
    const dy = ys[i] - ys[i - 1];
    const len = Math.hypot(dx, dy);
    segAngle.push(Math.atan2(dy, dx));
    segMid.push(cum[i - 1] + len / 2);
    cum.push(cum[i - 1] + len);
  }
  const rt = { xs, ys, cum, segAngle, segMid, length: cum[cum.length - 1] };
  pathCache.set(points, rt);
  return rt;
}

function findSegment(cum: number[], s: number): number {
  let lo = 0;
  let hi = cum.length - 2;
  while (lo < hi) {
    const mid = (lo + hi + 1) >> 1;
    if (cum[mid] <= s) lo = mid; else hi = mid - 1;
  }
  return lo;
}

function pointAt(p: PathRuntime, s0: number): { x: number; y: number } {
  const s = Math.min(Math.max(s0, 0), p.length);
  const i = findSegment(p.cum, s);
  const len = p.cum[i + 1] - p.cum[i];
  const u = len > 0 ? (s - p.cum[i]) / len : 0;
  return { x: p.xs[i] + (p.xs[i + 1] - p.xs[i]) * u, y: p.ys[i] + (p.ys[i + 1] - p.ys[i]) * u };
}

function wrapDelta(a: number): number {
  let d = a;
  while (d > Math.PI) d -= 2 * Math.PI;
  while (d < -Math.PI) d += 2 * Math.PI;
  return d;
}

function headingAt(p: PathRuntime, s0: number): number {
  const s = Math.min(Math.max(s0, 0), p.length);
  const mids = p.segMid;
  if (s <= mids[0]) return p.segAngle[0];
  if (s >= mids[mids.length - 1]) return p.segAngle[p.segAngle.length - 1];
  const i = findSegment(mids, s);
  const u = (s - mids[i]) / (mids[i + 1] - mids[i]);
  return p.segAngle[i] + wrapDelta(p.segAngle[i + 1] - p.segAngle[i]) * u;
}

function resolveAnchor(p: PathRuntime, a: PathAnchor): number {
  if (typeof a === 'number') return a;
  if (a === 'end') return p.length;
  const axis = 'x' in a ? p.xs : p.ys;
  const v = 'x' in a ? a.x : a.y;
  for (let i = 1; i < axis.length; i++) {
    const lo = axis[i - 1] - v;
    const hi = axis[i] - v;
    if (lo === 0) return p.cum[i - 1];
    if (lo * hi < 0 || hi === 0) return p.cum[i - 1] + ((p.cum[i] - p.cum[i - 1]) * lo) / (lo - hi);
  }
  throw new Error(`anchor ${JSON.stringify(a)} is not on the path`);
}

function buildCar(car: CarSpec): CarRuntime {
  const cached = carCache.get(car);
  if (cached) return cached;
  const path = buildPath(car.path);
  const kt = car.keys.map((k) => k[0]);
  const ks = car.keys.map((k) => resolveAnchor(path, k[1]));
  const n = kt.length;
  const d: number[] = [];
  for (let i = 0; i < n - 1; i++) d.push((ks[i + 1] - ks[i]) / (kt[i + 1] - kt[i]));
  const m: number[] = new Array(n).fill(0);
  if (n > 1) {
    m[0] = Math.max(d[0], 0);
    m[n - 1] = Math.max(d[n - 2], 0);
    for (let i = 1; i < n - 1; i++) {
      if (d[i - 1] * d[i] <= 0) { m[i] = 0; continue; }
      const h0 = kt[i] - kt[i - 1];
      const h1 = kt[i + 1] - kt[i];
      const w1 = 2 * h1 + h0;
      const w2 = h1 + 2 * h0;
      m[i] = (w1 + w2) / (w1 / d[i - 1] + w2 / d[i]);
    }
  }
  const rt = { path, kt, ks, m };
  carCache.set(car, rt);
  return rt;
}

/** Distance along the path, speed and acceleration at time t (cubic Hermite, monotone). */
function motion(rt: CarRuntime, t: number): { s: number; v: number; a: number } {
  const { kt, ks, m } = rt;
  const n = kt.length;
  if (t <= kt[0]) return { s: ks[0], v: 0, a: 0 };
  if (t >= kt[n - 1]) return { s: ks[n - 1], v: 0, a: 0 };
  let i = 0;
  while (i < n - 2 && t >= kt[i + 1]) i++;
  const h = kt[i + 1] - kt[i];
  const u = (t - kt[i]) / h;
  const u2 = u * u;
  const u3 = u2 * u;
  const h00 = 2 * u3 - 3 * u2 + 1;
  const h10 = u3 - 2 * u2 + u;
  const h01 = -2 * u3 + 3 * u2;
  const h11 = u3 - u2;
  const s = h00 * ks[i] + h10 * h * m[i] + h01 * ks[i + 1] + h11 * h * m[i + 1];
  const dh00 = 6 * u2 - 6 * u;
  const dh10 = 3 * u2 - 4 * u + 1;
  const dh01 = -dh00;
  const dh11 = 3 * u2 - 2 * u;
  const v = (dh00 * ks[i] + dh01 * ks[i + 1]) / h + dh10 * m[i] + dh11 * m[i + 1];
  const ddh00 = 12 * u - 6;
  const ddh10 = 6 * u - 4;
  const ddh11 = 6 * u - 2;
  const a = ((ddh00 * (ks[i] - ks[i + 1])) / h + ddh10 * m[i] + ddh11 * m[i + 1]) / h;
  return { s, v, a };
}

export function carStateAt(car: CarSpec, t: number): CarState {
  const rt = buildCar(car);
  const { s: driven, v, a } = motion(rt, t);
  const s = (car.skips ?? []).reduce((sum, q) => (t >= q.t ? sum + q.metres : sum), driven);
  const p = rt.path;
  const pos = pointAt(p, s);
  const heading = headingAt(p, s);
  const curvature = wrapDelta(headingAt(p, s + 0.75) - headingAt(p, s - 0.75)) / 1.5;
  const ahead = headingAt(p, s + 8);
  const ind = car.indicators?.find((i) => t >= i.from && t < i.to);
  const finished = car.keys[car.keys.length - 1][1] === 'end' && t >= rt.kt[rt.kt.length - 1];
  return {
    id: car.id,
    role: car.role,
    colour: car.colour,
    vehicle: car.vehicle ?? 'car',
    length: SIZES[car.vehicle ?? 'car'][0],
    width: SIZES[car.vehicle ?? 'car'][1],
    arm: car.arm,
    x: pos.x,
    y: pos.y,
    heading,
    speed: Math.max(v, 0),
    brake: !car.parked && (v < 0.12 || a < -0.7),
    indicator: ind ? ind.side : 'none',
    curvature,
    lookAhead: Math.max(-0.6, Math.min(0.6, wrapDelta(ahead - heading))),
    visible: !finished,
  };
}

/** Colour per arm. A clip without phases (no signals at the junction) reports red everywhere; nothing draws or obeys it. */
export function signalsAt(clip: ClipSpec, t: number): Record<ArmId, SignalColour> {
  if (clip.phases.length === 0) return { S: 'red', N: 'red', W: 'red', E: 'red' };
  let key = clip.phases[0];
  for (const k of clip.phases) if (k.t <= t) key = k;
  return { S: key.ns, N: key.ns, W: key.we, E: key.we };
}

const smooth = (u: number) => u * u * (3 - 2 * u);

/** Learner's glance (radians, positive = left) at time t: eased in and out, zero outside its windows. */
export function glanceAt(clip: ClipSpec, t: number): number {
  let total = 0;
  for (const g of clip.glances ?? []) {
    if (t < g.from || t > g.to) continue;
    const ease = Math.min(g.ease ?? 0.8, (g.to - g.from) / 2);
    const up = smooth(Math.min(1, (t - g.from) / ease));
    const down = g.to >= clip.duration ? 1 : smooth(Math.min(1, (g.to - t) / ease));
    total += ((g.yaw * Math.PI) / 180) * Math.min(up, down);
  }
  return total;
}

export function captionIndexAt(clip: ClipSpec, t: number): number {
  let idx = 0;
  clip.captions.forEach((c, i) => { if (c.t <= t + 1e-6) idx = i; });
  return idx;
}

export function stateAt(clip: ClipSpec, time: number): TimelineState {
  const t = Math.min(Math.max(time, 0), clip.duration);
  return {
    t,
    cars: clip.cars.map((c) => carStateAt(c, t)),
    signals: signalsAt(clip, t),
    captionIndex: captionIndexAt(clip, t),
    glance: glanceAt(clip, t),
  };
}

/** Caption step to jump to: previous steps back to the current caption start first. */
export function stepTime(clip: ClipSpec, t: number, direction: 1 | -1): number {
  const idx = captionIndexAt(clip, t);
  if (direction === 1) return clip.captions[Math.min(idx + 1, clip.captions.length - 1)].t;
  const here = clip.captions[idx].t;
  return t - here > 0.6 ? here : clip.captions[Math.max(idx - 1, 0)].t;
}

/** Corners of a car rectangle (for overlap tests). */
export function carCorners(c: Pick<CarState, 'x' | 'y' | 'heading'> & Partial<Pick<CarState, 'length' | 'width'>>): [number, number][] {
  const cos = Math.cos(c.heading);
  const sin = Math.sin(c.heading);
  const hl = (c.length ?? CAR_LENGTH) / 2;
  const hw = (c.width ?? CAR_WIDTH) / 2;
  return ([[hl, hw], [hl, -hw], [-hl, -hw], [-hl, hw]] as [number, number][]).map(([lx, ly]) => [
    c.x + lx * cos - ly * sin,
    c.y + lx * sin + ly * cos,
  ]);
}

/** Which of the three lamps (top to bottom) are lit for a signal colour. */
export function litLamps(c: SignalColour): { red: boolean; yellow: boolean; green: boolean } {
  return { red: c === 'red' || c === 'redYellow', yellow: c === 'yellow' || c === 'redYellow', green: c === 'green' };
}
