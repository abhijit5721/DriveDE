/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { CarSpec, ClipSpec, PathPoint, PhaseKey, Poly, SceneSign, SceneSignal, SignalColour, SpotScene } from './types';

// The exit of the wholesale market car park in Oejendorf onto Glinder Strasse, about 250 m west of the Glinder Strasse /
// Moellner Landstrasse junction. Metres: x = east, y = north, origin = the spot's map point (53.5436 N, 10.1487 E), which lies
// in the exit lane about 4 m north of the westbound carriageway. Glinder Strasse is a dual carriageway here: the car park exit
// and entry come from the north, the A1 ramps leave and join to the south. The road geometry comes from OpenStreetMap; markings, signs
// and masts on the learner's side and at the off-ramp come from an instructor's video of this exit (distances estimated from a 4.5 m
// car, so about 0.5 m). Not a survey: the real signs and markings on site apply.

type P = [number, number];

// main road frame: a along Glinder Strasse to the east (bearing 109.5 degrees), v to the left of it (north-north-east)
const eM: P = [0.943, -0.334];
const nM: P = [0.334, 0.943];
/** Main road frame to world. */
const L = (a: number, v: number): P => [eM[0] * a + nM[0] * v, eM[1] * a + nM[1] * v];
const HE = Math.atan2(eM[1], eM[0]);
const HW = HE + Math.PI;
const HN = Math.atan2(nM[1], nM[0]);
const HS = HN - Math.PI;

// ------------------------------------------------------------------ small geometry helpers

const LW = 0.14; // marking width
const sub = (a: P, b: P): P => [a[0] - b[0], a[1] - b[1]];
const lerp = (a: P, b: P, t: number): P => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const len = (a: P) => Math.hypot(a[0], a[1]);

/** Thick segment as a quad. */
function seg(a: P, b: P, w: number): Poly {
  const d = sub(b, a);
  const l = len(d) || 1;
  const nx = (-d[1] / l) * (w / 2);
  const ny = (d[0] / l) * (w / 2);
  return [[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]];
}
/** Dashes along a segment, starting at a. */
function dashed(a: P, b: P, w: number, dash: number, gap: number): Poly[] {
  const l = len(sub(b, a));
  const out: Poly[] = [];
  for (let t = 0; t + dash <= l + 1e-6; t += dash + gap) out.push(seg(lerp(a, b, t / l), lerp(a, b, (t + dash) / l), w));
  return out;
}
function bezier(a: P, c: P, b: P, n = 10): P[] {
  const out: P[] = [];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    out.push([(1 - u) * (1 - u) * a[0] + 2 * u * (1 - u) * c[0] + u * u * b[0], (1 - u) * (1 - u) * a[1] + 2 * u * (1 - u) * c[1] + u * u * b[1]]);
  }
  return out;
}
function hermite(p0: P, t0: P, p1: P, t1: P, n = 24): P[] {
  const out: P[] = [];
  for (let i = 1; i <= n; i++) {
    const u = i / n;
    const u2 = u * u;
    const u3 = u2 * u;
    const a = 2 * u3 - 3 * u2 + 1;
    const b = u3 - 2 * u2 + u;
    const c = -2 * u3 + 3 * u2;
    const d = u3 - u2;
    out.push([a * p0[0] + b * t0[0] + c * p1[0] + d * t1[0], a * p0[1] + b * t0[1] + c * p1[1] + d * t1[1]]);
  }
  return out;
}
function inPoly(p: P, poly: Poly): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) inside = !inside;
  }
  return inside;
}
const centroid = (q: Poly): P => [q.reduce((s, p) => s + p[0], 0) / q.length, q.reduce((s, p) => s + p[1], 0) / q.length];
/** Points given in the main road frame, to world. */
const Ls = (pts: P[]): P[] => pts.map(([a, v]) => L(a, v));

// ------------------------------------------------------------------ roads (all corners in the main road frame [a, v])

// north kerb of the westbound carriageway: the road is widest at the junction, it narrows to the west and to the east
const N_KERB: P[] = [[-95, 4.3], [-60, 4.6], [-48, 5.4], [-30, 6.6], [-20, 7.4], [-10, 8.2], [-6, 8.4], [12, 8.4], [22, 7.4], [32, 6.4], [95, 6.4]];
// south kerb; the A1 ramps leave it between a = -4.6 and a = 9.6, the slip road to the A1 branches off at a = -48
const S_KERB_W: P[] = [[-95, -12.2], [-48, -12.4], [-20, -12.6], [-4.6, -12.6]];
const S_KERB_E: P[] = [[9.6, -12.6], [23, -11.6], [36, -11.6], [46, -13.4], [95, -13.4]];
const MAIN: Poly = Ls([...N_KERB, ...S_KERB_E.slice().reverse(), ...S_KERB_W.slice().reverse()]);

// car park exit (two lanes, a -4.4 to 2.2), island, entry (one lane, a 5.6 to 9.0); the exit is the learner's approach
const EX_W = -4.4;
const EX_DIV = -1.1;
const EX_E = 2.2;
const EN_W = 5.6;
const EN_E = 9.0;
const EXIT: Poly = Ls([[EX_W, 8], [EN_E, 8], [EN_E, 50], [EX_W, 50]]);
const PARK: Poly = Ls([[-34, 49], [36, 49], [36, 66], [-34, 66]]);
const nwArc = bezier([-9.0, 8.3], [EX_W, 8.4], [EX_W, 12.6], 10);
const neArc = bezier([EN_E, 12.6], [EN_E, 8.4], [13.4, 8.3], 10);

// A1 ramps to the south: on-ramp (southbound, a -4.6 to -0.4), island, off-ramp (northbound, two lanes, a 3.0 to 9.6)
const ON_W = -4.6;
const ON_E = -0.4;
const OFF_W = 3.0;
const OFF_DIV = 6.3;
const OFF_E = 9.6;
const ON_RAMP: Poly = Ls([[ON_W, -12], [ON_E, -12], [ON_E, -80], [ON_W, -80]]);
const OFF_RAMP: Poly = Ls([[OFF_W, -12], [OFF_E, -12], [OFF_E, -80], [OFF_W, -80]]);
// south-east corner: the right lane of the off-ramp bends into Glinder Strasse
const seArc = bezier([OFF_E, -25], [12, -15], [23, -11.6], 12);
// slip road from the eastbound carriageway to the on-ramp (south-west), outer kerb
const SLIP_OUT: P[] = [[-48, -12.4], [-40, -13.2], [-28, -16.4], [-18, -18.8], [-13, -20.4], [-9.6, -22.4], [-7.0, -25.6], [-5.4, -29.6], [ON_W, -34]];

const roads: Poly[] = [
  MAIN,
  EXIT,
  PARK,
  ON_RAMP,
  OFF_RAMP,
  Ls([...nwArc, [EX_W, 8.4]]),
  Ls([...neArc, [EN_E, 8.4]]),
  Ls([...seArc, [OFF_E, -11.6]]),
  Ls([...SLIP_OUT, [ON_W, -12.6]]),
  Ls([[ON_E, -12], [OFF_W, -12], [OFF_W, -15.6], [ON_E, -15.6]]), // asphalt up to the tip of the island between the ramps
];

// islands: median west of the junction (a lens), median east of it, the island between exit and entry, the island between
// the ramps and the triangle between the slip road and the on-ramp
const islandW: Poly = Ls([[-48, -3.4], [-36, -2.2], [-20, -1.4], [-12, -1.2], [-10.6, -0.4], [-11.4, 0.7], [-20, 1.0], [-36, 0.0]]);
const islandE: Poly = Ls([[11.2, -3.2], [12.2, -1.8], [22, -2.0], [30, -2.6], [38, -3.6], [30, -5.0], [14, -5.0], [11.8, -4.4]]);
const islandN: Poly = Ls([[EX_E, 49], [EX_E, 10.4], [3.0, 9.6], [4.8, 9.6], [EN_W, 10.4], [EN_W, 49]]);
const islandR: Poly = Ls([[ON_E, -80], [ON_E, -15.2], [1.3, -14.6], [OFF_W, -15.4], [OFF_W, -80]]);
const islandSW: Poly = Ls([[-13.8, -14.2], [-9.0, -15.0], [ON_W, -16.0], [ON_W, -26.0], [-5.4, -23.4], [-7.4, -19.6], [-11.0, -16.6]]);
const islands: Poly[] = [islandW, islandE, islandN, islandR, islandSW];
const outsideIslands = (q: Poly) => { const c = centroid(q); return !islands.some((i) => inPoly(c, i)); };
const closed = (q: Poly): P[] => [...q, q[0]] as P[];

const kerbPaths: P[][] = [
  Ls([[EX_W, 49], [EX_W, 12.6]]).concat(Ls(nwArc.slice().reverse()), Ls(N_KERB.filter((p) => p[0] < -9).reverse())),
  Ls([[EN_E, 49], [EN_E, 12.6]]).concat(Ls(neArc), Ls(N_KERB.filter((p) => p[0] > 13.4))),
  Ls([[ON_W, -80], [ON_W, -34], ...SLIP_OUT.slice().reverse(), ...S_KERB_W.filter((p) => p[0] < -48)]),
  Ls([[OFF_E, -80], ...seArc, ...S_KERB_E.slice(1)]),
  closed(islandW),
  closed(islandE),
  closed(islandN),
  closed(islandR),
  closed(islandSW),
];

// ------------------------------------------------------------------ markings

const lines: Poly[] = [];
const crossings: Poly[] = [];
const stopLines: Poly[] = [];
const addLine = (a: P, b: P, w = LW) => lines.push(seg(L(a[0], a[1]), L(b[0], b[1]), w));
const dashLine = (a: P, b: P, dash = 3, gap = 6) => lines.push(...dashed(L(a[0], a[1]), L(b[0], b[1]), LW, dash, gap).filter(outsideIslands));

// crosses on the ground, [a, v, half size]. Video: one large X (about 2.8 m, slightly right of the lane centre) where left-turners from
// the exit wait (the mark the animation points at), and small thin ones (about 1.7 m) where the guide lines meet: two in a row about 5 m
// beyond the red strip and one on each side of the waiting car's rear. How far the X is from the strip is assumed.
const MARK: P = [0.2, -5.5];
const MARK_HALF = 1.4;
const GUIDE_W = -1.1; // guide lines that carry the edges of the learner's lane into the junction
const GUIDE_E = 2.3;
const SMALL_CROSSES: P[] = [[GUIDE_W, 3.2], [GUIDE_E, 3.2], [GUIDE_W, 0.55], [GUIDE_E, 0.55]];
const cross = (c: P, half: number, w: number) => {
  for (const s of [1, -1]) lines.push(seg(L(c[0] - half, c[1] - half * s), L(c[0] + half, c[1] + half * s), w));
};
cross(MARK, MARK_HALF, 0.3);
SMALL_CROSSES.forEach((c) => cross(c, 0.85, 0.12));
/** Guide line through the junction: short dashes along a polyline, left out where a cross lies. */
const guide = (pts: P[]) => {
  const clear = (q: Poly) => {
    const c = centroid(q);
    return ([[MARK, MARK_HALF], ...SMALL_CROSSES.map((p) => [p, 0.85])] as [P, number][]).every(([p, half]) => len(sub(c, L(p[0], p[1]))) > half + 0.6);
  };
  for (let i = 1; i < pts.length; i++) lines.push(...dashed(L(pts[i - 1][0], pts[i - 1][1]), L(pts[i][0], pts[i][1]), LW, 1.5, 1.5).filter((q) => outsideIslands(q) && clear(q)));
};

// exit: lane line between left (straight and left) and right (right only), solid near the stop line, dashed further back
addLine([EX_DIV, 15.0], [EX_DIV, 32]);
dashLine([EX_DIV, 35], [EX_DIV, 48]);
stopLines.push(seg(L(EX_W, 14.6), L(EX_E, 14.6), 0.4));
// off-ramp: lane line, stop line over both lanes
addLine([OFF_DIV, -22.2], [OFF_DIV, -40]);
dashLine([OFF_DIV, -43], [OFF_DIV, -80]);
stopLines.push(seg(L(OFF_W, -21.8), L(OFF_E, -21.8), 0.4));
// eastbound approach from the west: three lanes (left, straight, straight), stop line at a = -14.6
addLine([-14.8, -5.07], [-34, -4.7]);
addLine([-14.8, -8.83], [-34, -8.6]);
stopLines.push(seg(L(-14.6, -12.6), L(-14.6, -1.3), 0.4));
// westbound approach from the east: three lanes (left, straight, straight), stop line at a = 28.4
addLine([28.6, 0.55], [40, 0.1]);
addLine([28.6, 3.65], [40, 3.1]);
stopLines.push(seg(L(28.4, -2.5), L(28.4, 6.8), 0.4));
// lane lines outside the junction (dashed)
dashLine([13, -8.3], [44, -8.3]);
dashLine([-40, 3.9], [-12, 4.6]);
// guide lines through the junction. Video: dashed lane lines run through it in both directions, the first one about 1.3 m beyond the red
// strip. Assumed: dash length and the exact course, which joins the lane lines on both sides
guide([[27, 6.7], [-5, 6.7]]);
guide([[27, 3.65], [GUIDE_E, 3.2], [GUIDE_W, 3.2], [-11, 4.5]]);
guide([[27, 0.55], [-9.5, 0.55]]);
guide([[-13.8, -5.07], [11, -4.9]]);
guide([[-13.8, -8.83], [12, -8.3]]);
guide([[GUIDE_W, 6.0], [GUIDE_W, 0.55], [ON_W, -12]]);
guide([[GUIDE_E, 6.0], [GUIDE_E, 0.55], [ON_E, -12]]);
// exit, beyond the stop line (video): one dashed white line about 1.5 m on, then about 2.4 m further a red cycle strip about 2.5 m wide
// with short white blocks on both edges. The part of the strip over the entry is assumed from the strip continuing past the island in
// the video. The thin dashed line is on the exit only
const onRoad = (q: Poly) => { const c = centroid(q); return roads.some((r) => inPoly(c, r)) && outsideIslands(q); };
const STRIP_N = 10.5;
const STRIP_S = 8.0;
crossings.push(...dashed(L(EX_W, 12.9), L(EX_E, 12.9), 0.15, 0.6, 0.4).filter(onRoad));
for (const [v, a0, a1] of [[STRIP_N, -4.7, EX_E], [STRIP_N, EN_W, 9.3], [STRIP_S, -6.0, 10.5]]) crossings.push(...dashed(L(a0, v), L(a1, v), 0.25, 0.5, 0.4).filter(onRoad));
const cycle: Poly[] = [Ls([[-4.75, STRIP_N], [EX_E, STRIP_N], [EX_E, 10.4], [3.0, 9.6], [4.8, 9.6], [EN_W, 10.4], [EN_W, STRIP_N], [9.35, STRIP_N], [9.9, 9.65], [10.6, 9.05], [10.6, STRIP_S], [-6.05, STRIP_S], [-6.05, 9.05], [-5.3, 9.65]])];

type ArrowKindName = SpotScene['arrows'][number]['kind'];
/** Arrow in the main road frame: position [a, v] and the driving direction as a world heading. */
const arrow = (kind: ArrowKindName, a: number, v: number, heading: number): SpotScene['arrows'][number] => { const p = L(a, v); return { x: p[0], y: p[1], heading, kind }; };
// lane arrows follow the lane use that is mapped for this junction (OpenStreetMap turn lanes); positions are typical, not measured
const arrows: SpotScene['arrows'] = [
  arrow('straightLeft', 0.55, 20.5, HS), arrow('right', -2.75, 20.5, HS),
  arrow('straightLeft', 4.65, -28, HN), arrow('right', 7.95, -28, HN),
  arrow('left', -22, -3.2, HE), arrow('straight', -22, -6.95, HE), arrow('straight', -22, -10.7, HE),
  arrow('left', 35, -1.4, HW), arrow('straight', 35, 1.8, HW), arrow('straight', 35, 4.9, HW),
];

// ------------------------------------------------------------------ signals

// Learner's side (video): one mast on the island (left) and one on the right kerb, each with a low head, a give way sign above it and a
// white cycle and pedestrian plate below it, no head over the road. Assumed: how far beyond the stop line the masts stand, and heights.
// The other approaches are not in the video: masts at the mapped stop line, right kerb and island, low heads.
const ownFoot = L(-5.3, 11.6);
const islandFoot = L(3.2, 11.6);
const offKerbFoot = L(11.8, -22.6);
const rampIslandFoot = L(1.4, -21.6);
const wIslandFoot = L(-13.2, -0.2);
const swFoot = L(-12.6, -14.8);
const eKerbFoot = L(29, 8.0);
const eIslandFoot = L(29, -3.8);
/** A point just in front of a mast (towards the readers), so that the mast does not run through the head or the sign. */
const inFront = (foot: P, facing: number, d = 0.2): P => [foot[0] + Math.cos(facing) * d, foot[1] + Math.sin(facing) * d];
const head = (id: string, arm: SceneSignal['arm'], foot: P, facing: number, extra: Partial<SceneSignal> = {}): SceneSignal => {
  const p = inFront(foot, facing);
  return { id, arm, x: p[0], y: p[1], facing, foot, low: true, z: 2.7, top: 3.3, source: 'assumed: mast at the mapped stop line, not in the video', ...extra };
};
const OWN_SOURCE = 'video: mast with a low head, 205 above, white plate below; assumed: exact position and heights';
const signals: SceneSignal[] = [
  head('N-kerb', 'N', ownFoot, HN, { own: true, top: 4.15, source: OWN_SOURCE }),
  head('N-island', 'N', islandFoot, HN, { own: true, top: 4.15, source: OWN_SOURCE }),
  head('S-kerb', 'S', offKerbFoot, HS),
  head('S-island', 'S', rampIslandFoot, HS),
  head('W-island', 'W', wIslandFoot, HW),
  head('W-sw', 'W', swFoot, HW),
  head('E-kerb', 'E', eKerbFoot, HE),
  head('E-island', 'E', eIslandFoot, HE),
];

const sign = (kind: SceneSign['kind'], p: P, z: number, source: string, post = false): SceneSign => ({ kind, x: p[0], y: p[1], facing: HN, z, source, ...(post ? { post } : {}) });
const rampRight = L(1.7, -17.0); // on the ramp island
const rampLeft = L(12.7, -20.2); // on the outer kerb of the off-ramp
const signs: SceneSign[] = [
  ...[ownFoot, islandFoot].flatMap((foot) => [
    sign('s205', inFront(foot, HN), 3.72, 'video: 205 above the head'),
    sign('plateCyclePed', inFront(foot, HN), 1.84, 'video: white cycle and pedestrian plate below the head'),
  ]),
  sign('s267', rampRight, 2.6, 'video: no entry, right of the off-ramp; assumed: exact position', true),
  sign('s222', rampRight, 1.7, 'video: 222 (arrow down right) below the right no-entry sign', true),
  sign('s267', rampLeft, 2.6, 'video: no entry, left of the off-ramp; assumed: exact position', true),
  sign('dirMast', L(14.3, -19.6), 3.2, 'video: grey direction-sign mast at the left no-entry sign, text not readable; assumed: size', true),
];

// ------------------------------------------------------------------ trees and woods (seeded: the same on every load)

function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
function segDist(p: P, a: P, b: P): number {
  const d = sub(b, a);
  const l2 = d[0] * d[0] + d[1] * d[1] || 1;
  const t = Math.min(1, Math.max(0, ((p[0] - a[0]) * d[0] + (p[1] - a[1]) * d[1]) / l2));
  return Math.hypot(p[0] - a[0] - d[0] * t, p[1] - a[1] - d[1] * t);
}
/** Distance from a point to the asphalt in metres (0 on it). */
function roadDistance(x: number, y: number): number {
  const p: P = [x, y];
  let best = Infinity;
  for (const r of roads) {
    if (inPoly(p, r)) return 0;
    for (let i = 0, j = r.length - 1; i < r.length; j = i++) best = Math.min(best, segDist(p, r[j] as P, r[i] as P));
  }
  return best;
}
const onGrass = (x: number, y: number, margin: number) => roadDistance(x, y) > margin && !islands.some((i) => inPoly([x, y], i));
const trees = (() => {
  const rnd = lcg(19);
  const out: { x: number; y: number; r: number; broad: boolean }[] = [];
  for (let x = -40; x < 52; x += 6) {
    for (let y = -40; y < 44; y += 6) {
      const t = { x: x + (rnd() - 0.5) * 4, y: y + (rnd() - 0.5) * 4, r: 1.8 + rnd() * 1.6, broad: rnd() < 0.7 };
      if (onGrass(t.x, t.y, 4.5)) out.push(t);
    }
  }
  return out;
})();
/** Driver's view only: the woods beyond the picture, as tall trees. The ground north of the car park stays open (the market hall). */
function woods(x0: number, y0: number, x1: number, y1: number, seed: number, gap = 7, margin = 5): { x: number; y: number; h: number; broad: boolean }[] {
  const rnd = lcg(seed);
  const out: { x: number; y: number; h: number; broad: boolean }[] = [];
  for (let x = x0; x < x1; x += gap) {
    for (let y = y0; y < y1; y += gap) {
      const t = { x: x + (rnd() - 0.5) * 4, y: y + (rnd() - 0.5) * 4, h: 6 + rnd() * 5, broad: rnd() < 0.68 };
      if (onGrass(t.x, t.y, margin)) out.push(t);
    }
  }
  return out;
}
const driverWoods = [
  ...woods(-170, -170, -8, -6, 29),
  ...woods(8, -170, 170, -20, 31),
  ...woods(40, -20, 170, 40, 37, 8, 7),
  ...woods(-170, -6, -40, 70, 41, 8, 7),
];
const lamps = [
  ...([[L(-30, 9.4), HS], [L(-6.5, 16), HS], [L(18, 10.4), HS], [L(44, 8.8), HS], [L(-24, -0.2), HN], [L(24, -3.6), HS], [L(-36, -15), HN], [L(40, -15.6), HN]] as [P, number][]).map(([p, a]) => ({ x: p[0], y: p[1], arm: a })),
];

// ------------------------------------------------------------------ paths

const D = (de: string, en: string) => ({ de, en });
const g: SignalColour = 'green';
const y: SignalColour = 'yellow';
const rd: SignalColour = 'red';
const ry: SignalColour = 'redYellow';
const ph = (t: number, ns: SignalColour, we: SignalColour): PhaseKey => ({ t, ns, we });
const pp = (p: P): PathPoint => [p[0], p[1]];

// learner: left exit lane from the car park (v = 52) to the cross, then a left turn into the left lane of the eastbound carriageway
const LANE_A = 0.55;
const START_V = 52;
const EAST_LEFT = -6.65; // eastbound, left lane after the junction
const EAST_RIGHT = -9.95; // eastbound, right lane after the junction
// Waiting (instructor's video): with a traffic island on the left at the stop line the car stands slightly angled to the left in the
// junction, front just before the large X; without an island it would stand straight. The angle is estimated from the picture (12 to 15).
const WAIT_ANGLE = (13 * Math.PI) / 180;
const WAIT_V = -1.35; // learner's centre while waiting (nose 0.6 m, right front corner 0.4 m before the near edge of the X at v = -4.1)
const EASE_LEN = 4.4; // metres over which the car eases into that angle, long after its rear has passed the island tip
const LINE_V = 17.7; // learner's centre at the stop line (front bumper 0.7 m before its near edge at v = 14.8)
/** Share of a turn done after the share u of its length: the steering builds up and goes back over a quarter each, so there is no kink. */
const turnShare = (u: number) => (u < 0.25 ? (u * u) / 0.375 : u > 0.75 ? 1 - ((1 - u) * (1 - u)) / 0.375 : (u - 0.125) / 0.75);
/** A curve in the main road frame that starts at p; angles are left of the straight-ahead (south) direction, drop = metres towards south. */
function curve(p: P, from: number, to: number, drop: number, n = 48): { pts: P[]; length: number } {
  const dir = (i: number) => from + (to - from) * turnShare((i + 0.5) / n);
  let mean = 0;
  for (let i = 0; i < n; i++) mean += Math.cos(dir(i)) / n;
  const length = drop / mean;
  const pts: P[] = [];
  let [a, v] = p;
  for (let i = 0; i < n; i++) {
    a += (Math.sin(dir(i)) * length) / n;
    v -= (Math.cos(dir(i)) * length) / n;
    pts.push([a, v]);
  }
  return { pts, length };
}
const EASE = curve([LANE_A, WAIT_V + EASE_LEN], 0, WAIT_ANGLE, EASE_LEN);
const WAIT_P = EASE.pts[EASE.pts.length - 1];
const TURN = curve(WAIT_P, WAIT_ANGLE, Math.PI / 2, WAIT_V - EAST_LEFT);
/** Metres along the learner's path to a centre at v (straight part). */
const sAt = (v: number) => START_V - v;
/** Metres along the learner's path to the waiting spot. */
const S_WAIT = sAt(WAIT_V + EASE_LEN) + EASE.length;
const LEFT_PATH: PathPoint[] = [
  pp(L(LANE_A, START_V)),
  pp(L(LANE_A, WAIT_V + EASE_LEN)),
  ...Ls(EASE.pts).map(pp),
  ...Ls(TURN.pts).map(pp),
  pp(L(95, EAST_LEFT)),
];
/** World x of a point on an east-bound lane (first crossing is on the eastward part for a > 20). */
const ex = (a: number, v = EAST_LEFT) => ({ x: L(a, v)[0] });

// oncoming cars from the A1 off-ramp: left lane straight across into the car park entry
const ON_LEFT_A = 4.65;
const ONCOMING_STRAIGHT: PathPoint[] = [pp(L(ON_LEFT_A, -80)), [...L(ON_LEFT_A, -13), 6], [...L(7.3, 8), 6], pp(L(7.3, 50))];
/** World y of the oncoming straight path at v (its a is interpolated along the jog). */
const oy = (v: number) => {
  const a = v <= -13 ? ON_LEFT_A : v >= 8 ? 7.3 : ON_LEFT_A + ((7.3 - ON_LEFT_A) * (v + 13)) / 21;
  return { y: L(a, v)[1] };
};
// oncoming right-turners: right lane of the off-ramp, round the south-east corner into the right lane of Glinder Strasse
const RT_A = 7.95;
const RT_FROM = L(RT_A, -23.5);
const RT_TO = L(20, EAST_RIGHT);
const RT_CURVE = hermite(RT_FROM, [nM[0] * 14, nM[1] * 14], RT_TO, [eM[0] * 14, eM[1] * 14], 20);
const RIGHT_TURN: PathPoint[] = [pp(L(RT_A, -80)), pp(RT_FROM), ...RT_CURVE.map(pp), pp(L(95, EAST_RIGHT))];
const rx = (a: number, v: number) => ({ x: L(a, v)[0] });
/** Where a right-turner waits on its curve when it has to brake (mistake 1). */
const RT_BRAKE = RT_CURVE[6];

// cross traffic on Glinder Strasse: eastbound in the middle lane, westbound in the middle lane
const W_PATH: PathPoint[] = [pp(L(-95, -6.95)), [...L(-20, -6.95), 0], [...L(14, EAST_LEFT), 0], pp(L(95, EAST_LEFT))];
const wx = (a: number) => ({ x: L(a, -6.95)[0] });
const E_PATH: PathPoint[] = [pp(L(95, 2.1)), [...L(4, 1.9), 4], [...L(-14, 2.6), 4], pp(L(-95, 2.6))];
const exW = (a: number) => ({ x: L(a, 2.1)[0] });
// a car that goes straight on to the A1 (mistake 2): left exit lane, across, then the on-ramp
const STRAIGHT_A1: PathPoint[] = [pp(L(LANE_A, START_V)), [...L(LANE_A, 1), 6], [...L(-2.5, -14), 6], pp(L(-2.5, -60))];
const ly = (a: number, v: number) => ({ y: L(a, v)[1] });

const W_WAIT = -17.5; // centre of the first eastbound car at the red light
const E_WAIT = 31.5; // centre of the first westbound car at the red light
const OFF_WAIT = -24.9; // centre of the first car on the off-ramp at the red light
const car = (c: CarSpec): CarSpec => c;

const clip1: ClipSpec = {
  id: 'mistake-1',
  label: D('Fehler 1', 'Mistake 1'),
  duration: 19,
  phases: [ph(0, rd, rd), ph(0.8, ry, rd), ph(1.8, g, rd)],
  cars: [
    car({
      id: 'learner', role: 'learner', colour: 'red', arm: 'N', path: LEFT_PATH,
      keys: [[0, sAt(LINE_V)], [2.3, sAt(LINE_V)], [7.4, S_WAIT], [8.9, S_WAIT], [13.6, ex(24)], [19, ex(70)]],
      indicators: [{ from: 0, to: 19, side: 'left' }],
    }),
    car({
      id: 'o1', role: 'traffic', colour: 'navy', arm: 'S', path: ONCOMING_STRAIGHT,
      keys: [[0, oy(OFF_WAIT)], [2.4, oy(OFF_WAIT)], [6.0, oy(-4)], [8.5, oy(20)], [12, 'end']],
    }),
    car({
      id: 'o2', role: 'traffic', colour: 'sand', arm: 'S', path: ONCOMING_STRAIGHT,
      keys: [[0, oy(OFF_WAIT - 6.1)], [3.2, oy(OFF_WAIT - 6.1)], [7.6, oy(-6)], [10, oy(18)], [13.5, 'end']],
    }),
    car({
      id: 'right-turner', role: 'traffic', colour: 'green', arm: 'S', path: RIGHT_TURN,
      keys: [[0, rx(RT_A, -70)], [6.0, rx(RT_A, -40)], [9.0, rx(RT_A, -22.5)], [10.7, { x: RT_BRAKE[0] }], [13.4, { x: RT_BRAKE[0] }], [16, rx(30, EAST_RIGHT)], [19, rx(62, EAST_RIGHT)]],
      indicators: [{ from: 0, to: 19, side: 'right' }],
    }),
    car({ id: 'w', role: 'traffic', colour: 'slate', arm: 'W', path: W_PATH, keys: [[0, wx(W_WAIT)], [19, wx(W_WAIT)]] }),
    car({ id: 'e', role: 'traffic', colour: 'gray', arm: 'E', path: E_PATH, keys: [[0, exW(E_WAIT)], [19, exW(E_WAIT)]] }),
  ],
  captions: [
    { t: 0, text: D('Grün. Du rollst langsam bis in die Mitte, zum Kreuz auf dem Boden.', 'Green. You roll slowly to the middle, to the cross on the ground.') },
    { t: 4.6, text: D('Die Autos von vorne fahren geradeaus an dir vorbei.', 'The oncoming cars drive straight past you.') },
    { t: 8.8, text: D('Das letzte Auto geradeaus ist durch und du biegst sofort ab.', 'The last car going straight is through and you turn straight away.') },
    { t: 10.2, text: D('Von vorne kommt aber noch ein Rechtsabbieger. Er muss stark bremsen.', 'But a right-turner is still coming from the front. It has to brake hard.') },
    { t: 13.4, text: D('Er hatte Vorrang: Auch die Rechtsabbieger aus der Gegenrichtung fahren vor dir.', 'It had priority: oncoming right-turners also go before you.') },
  ],
};

const clip2: ClipSpec = {
  id: 'mistake-2',
  label: D('Fehler 2', 'Mistake 2'),
  duration: 16,
  phases: [ph(0, g, rd), ph(4.4, y, rd), ph(6.4, rd, rd), ph(7.6, rd, ry), ph(8.6, rd, g)],
  cars: [
    car({
      id: 'lead', role: 'lead', colour: 'gray', arm: 'N', path: STRAIGHT_A1,
      keys: [[0, ly(LANE_A, 23)], [2.6, ly(LANE_A, 4)], [5.6, ly(-2.5, -30)], [8.6, 'end']],
    }),
    car({
      id: 'learner', role: 'learner', colour: 'red', arm: 'N', path: LEFT_PATH,
      keys: [[0, 0], [4.4, sAt(30)], [7.0, sAt(LINE_V)], [16, sAt(LINE_V)]],
      indicators: [{ from: 0, to: 16, side: 'left' }],
    }),
    car({
      id: 'w', role: 'traffic', colour: 'slate', arm: 'W', path: W_PATH,
      keys: [[0, wx(W_WAIT)], [9.2, wx(W_WAIT)], [13, wx(20)], [16, wx(55)]],
    }),
    car({
      id: 'e', role: 'traffic', colour: 'green', arm: 'E', path: E_PATH,
      keys: [[0, exW(E_WAIT)], [9.5, exW(E_WAIT)], [13.3, exW(-5)], [16, exW(-40)]],
    }),
  ],
  captions: [
    { t: 0, text: D('Die Ampel ist schon Grün. Du rollst gemütlich vom Parkplatz los und schaust nicht hin.', 'The light is already green. You roll off slowly from the car park without looking at it.') },
    { t: 2.4, text: D('Das Auto vor dir nutzt die kurze Grünphase und fährt durch.', 'The car ahead uses the short green phase and drives through.') },
    { t: 4.4, text: D('Jetzt wird es Gelb. Du musst bremsen und an der Linie halten.', 'Now it turns yellow. You have to brake and stop at the line.') },
    { t: 8.6, text: D('Der Querverkehr hat Grün. Du wartest die ganze nächste Runde.', 'The cross traffic has green. You wait for the whole next cycle.') },
    { t: 11.6, text: D('Besser: Schon vom Parkplatz aus auf die Ampel schauen und in der linken Spur startklar sein.', 'Better: watch the light from the car park and be ready to go in the left lane.') },
  ],
};

const clip3: ClipSpec = {
  id: 'right',
  label: D('Richtig', 'Right'),
  duration: 28,
  phases: [ph(0, rd, g), ph(2.6, rd, y), ph(4.6, rd, rd), ph(5.8, ry, rd), ph(6.8, g, rd), ph(24.6, y, rd), ph(26.6, rd, rd)],
  // a glance to the right at the cross traffic, then the shoulder check before turning left
  glances: [{ from: 16.6, to: 18.4, yaw: -70 }, { from: 19.3, to: 20.1, yaw: 45, ease: 0.35, kind: 'shoulder' }],
  cars: [
    car({
      id: 'learner', role: 'learner', colour: 'red', arm: 'N', path: LEFT_PATH,
      keys: [[0, 0], [1.0, 3], [5.8, sAt(LINE_V)], [7.3, sAt(LINE_V)], [12.6, S_WAIT], [20.4, S_WAIT], [26, ex(26)], [28, ex(42)]],
      indicators: [{ from: 1, to: 28, side: 'left' }],
    }),
    car({
      id: 'w1', role: 'traffic', colour: 'slate', arm: 'W', path: W_PATH,
      keys: [[0, wx(-30)], [1.8, wx(-10)], [4.5, wx(25)], [10.5, 'end']],
    }),
    car({ id: 'w2', role: 'traffic', colour: 'sand', arm: 'W', path: W_PATH, keys: [[0, wx(-42)], [4.4, wx(W_WAIT)], [28, wx(W_WAIT)]] }),
    car({
      id: 'e1', role: 'traffic', colour: 'green', arm: 'E', path: E_PATH,
      keys: [[0, exW(44)], [2.0, exW(22)], [5.4, exW(-15)], [11, 'end']],
    }),
    car({ id: 'e2', role: 'traffic', colour: 'gray', arm: 'E', path: E_PATH, keys: [[0, exW(60)], [4.5, exW(E_WAIT)], [28, exW(E_WAIT)]] }),
    car({
      id: 'o1', role: 'traffic', colour: 'navy', arm: 'S', path: ONCOMING_STRAIGHT,
      keys: [[0, oy(OFF_WAIT)], [7.4, oy(OFF_WAIT)], [11.0, oy(-4)], [14.0, oy(20)], [18, 'end']],
    }),
    car({
      id: 'o2', role: 'traffic', colour: 'bordeaux', arm: 'S', path: ONCOMING_STRAIGHT,
      keys: [[0, oy(OFF_WAIT - 6.1)], [8.2, oy(OFF_WAIT - 6.1)], [12.4, oy(-8)], [14.8, oy(16)], [19, 'end']],
    }),
    car({
      id: 'rt1', role: 'traffic', colour: 'blue', arm: 'S', path: RIGHT_TURN,
      keys: [[0, rx(RT_A, OFF_WAIT)], [7.9, rx(RT_A, OFF_WAIT)], [11.6, { x: RT_TO[0] }], [14, rx(45, EAST_RIGHT)], [18.5, 'end']],
      indicators: [{ from: 0, to: 13, side: 'right' }],
    }),
    car({
      id: 'rt2', role: 'traffic', colour: 'green', arm: 'S', path: RIGHT_TURN,
      keys: [[0, rx(RT_A, -75)], [9, rx(RT_A, -45)], [12.6, rx(RT_A, -22)], [14.6, { x: RT_TO[0] }], [16.6, rx(45, EAST_RIGHT)], [20.5, 'end']],
      indicators: [{ from: 0, to: 15, side: 'right' }],
    }),
  ],
  captions: [
    { t: 0, text: D('Du fährst vom Parkplatz zur Ampel und behältst sie schon jetzt im Blick.', 'You drive from the car park to the light and keep an eye on it already.') },
    { t: 2.8, text: D('Du nimmst die linke Spur für geradeaus und links. Die rechte Spur ist nur für rechts.', 'You take the left lane for straight on and left. The right lane is for turning right only.') },
    { t: 6.8, text: D('Grün. Du bist startklar und rollst langsam bis zum Kreuz auf dem Boden.', 'Green. You are ready and roll slowly to the cross on the ground.') },
    { t: 12, text: D('Links von dir ist eine Verkehrsinsel. Darum wartest du leicht schräg nach links und lässt die Autos von vorne durch.', 'There is a traffic island on your left. So you wait slightly angled to the left and let the oncoming cars through.') },
    { t: 14.6, text: D('Auch die Rechtsabbieger von vorne haben Vorrang. Du lässt sie fahren.', 'The oncoming right-turners also have priority. You let them go.') },
    { t: 16.6, text: D('Kurzer Blick nach rechts: Der Querverkehr steht noch.', 'A quick glance to the right: the cross traffic is still stopped.') },
    { t: 19.2, text: D('Schulterblick, auf Fußgänger und Radfahrer achten, dann biegst du in die linke Spur ab.', 'Shoulder check, watch for pedestrians and cyclists, then turn into the left lane.') },
  ],
};

export const HAMBURG_SELGROS_AUSFAHRT: SpotScene = {
  id: 'hamburg-selgros-ausfahrt',
  topView: [-36, -38, 84, 63],
  roads,
  cuts: [],
  islands,
  lines,
  highlight: (() => { const p = L(MARK[0], MARK[1]); return { x: p[0], y: p[1], r: 2.4 }; })(),
  stopLines,
  crossings,
  zebra: [],
  kerbPaths,
  cycle,
  footpaths: [],
  arrows,
  busMarks: [],
  signals,
  signs,
  trees,
  woods: driverWoods,
  lamps,
  // neutral mast and power line pylons east, near the next junction (same world spots as in the Glinder Strasse scene)
  adMast: { x: 224, y: -62 },
  pylons: [
    { x: 160, y: -55, rot: 1.25 },
    { x: 113, y: -33, rot: 1.25 },
  ],
  stops: {
    N: { p: L(LANE_A, 14.8), n: [-nM[0], -nM[1]] },
    S: { p: L(ON_LEFT_A, -22.0), n: nM },
    W: { p: L(-14.8, -6.95), n: eM },
    E: { p: L(28.6, 2.1), n: [-eM[0], -eM[1]] },
  },
  clips: [clip1, clip2, clip3],
  credit: { link: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' },
};
