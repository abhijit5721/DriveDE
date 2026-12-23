/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { CarSpec, ClipSpec, PathPoint, PhaseKey, Poly, SceneSign, SceneSignal, SignalColour, SpotScene } from './types';

// Layout after the 2026 aerial photo of the Hamburg Open Data portal (Free and Hanseatic City of
// Hamburg, LGV, dl-de/by-2-0), measured in metres: x = east, y = north, origin = junction centre.
// The arms stand at their real angles. Not a survey: the real signs and markings on site apply.

type P = [number, number];
const H = Math.PI / 2;

// frames: south arm (Oststeinbeker Weg, heading 22.5 degrees east of north), main road (Glinder Strasse /
// Moellner Landstrasse, bearing 104 degrees), north arm (Willinghusener Weg, due north)
const dS: P = [0.3827, 0.9239];
const rS: P = [0.9239, -0.3827];
const eM: P = [0.971, -0.239];
const nM: P = [0.239, 0.971];
/** South frame: s along the arm towards the junction, u to the right. */
const S = (s: number, u: number): P => [dS[0] * s + rS[0] * u, dS[1] * s + rS[1] * u];
/** Main road frame: x along the road to the east, v to the left (north). */
const M = (x: number, v: number): P => [eM[0] * x + nM[0] * v, eM[1] * x + nM[1] * v];
const HS = Math.atan2(dS[1], dS[0]);
const HE = Math.atan2(eM[1], eM[0]);
const HW = HE + Math.PI;

// ------------------------------------------------------------------ small geometry helpers

const LW = 0.14; // marking width
const smooth = (u: number) => { const c = Math.min(1, Math.max(0, u)); return c * c * (3 - 2 * c); };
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

// ------------------------------------------------------------------ roads

const quadOf = (f: (a: number, b: number) => P, a0: number, a1: number, b0: number, b1: number): Poly => [f(a0, b0), f(a1, b0), f(a1, b1), f(a0, b1)];
const N = (y: number, x: number): P => [x, y]; // north arm frame: along y, across x

// carriageway limits
const S_L = -5.6; // south arm left kerb (u)
const S_R = 5.4;
const M_SOUTH_W = -4.8; // west arm south kerb (v)
const M_NORTH_W = 15.6;
const M_SOUTH_E = -0.4; // east arm south kerb
const M_NORTH_E = 18.1;
const N_L = -6.4;
const N_R = 15.0;

// south-east fillet (large radius) and north-west fillet
const SE_C = M(5.4, M_SOUTH_E);
// the south-east fillet follows the white curve of the 2026 photo (points read from it), ending where the east arm widens to its exit carriageway
const seArc: P[] = [S(-12, S_R), [2.8, -8.2], [5, -6.4], [7.6, -5.2], [10.5, -4.6], [12.9, -4.9], [14.9, -5.5], [16.7, -5.9], M(24, -3.2)];
const NW_C: P = [N_L, (M_NORTH_W - nM[0] * N_L) / nM[1]];
const nwArc = bezier([N_L, 26], NW_C, [NW_C[0] - eM[0] * 8.5, NW_C[1] - eM[1] * 8.5], 14);
// east of x' = 24 the arm is a dual carriageway: median strip at v = 2.6 to 4.8 (24,-1.5)->(52,-8), exit carriageway to the south
// (concrete barrier at v about -3.2) and three approach lanes to the north (kerb at v 15.7, narrower than the junction flare)
const E_FAR_N: Poly = [M(24, M_NORTH_E), M(40, 15.7), M(80, 15.7), M(80, 4.8), M(24, 4.8)];
const E_FAR_S: Poly = [M(24, -3.2), M(80, -3.2), M(80, 2.6), M(24, 2.6)];
// rounded north-east corner: asphalt is cut back along an arc
const NE_C: P = [N_R, (M_NORTH_E - nM[0] * N_R) / nM[1]];
const neXc = NE_C[0] * eM[0] + NE_C[1] * eM[1];
const neA: P = [N_R, NE_C[1] + 5];
const neB = M(neXc + 5, M_NORTH_E);
const neArc = bezier(neA, NE_C, neB, 12);
const cuts: Poly[] = [[...neArc, NE_C]];

const T_TIP = S(-6, S_L); // tip of the south-west island
// slip road: runs beside the exit lane as an extra lane and merges into the south arm far down (outer kerb after the photo)
const SLIP_END: P = [-17.6, -28];
const SLIP_OUTER: P[] = [M(-34, M_SOUTH_W), [-28, -3.6], [-20.5, -9], [-17, -14], SLIP_END];
const K_PT = S(-14.5, S_L);
const ISLAND_SW: P[] = [T_TIP, M(-27, M_SOUTH_W), [-19.2, -5.5], [-13.7, -10.4], K_PT];
const slipPoly: Poly = [...SLIP_OUTER, K_PT, [-13.7, -10.4], [-19.2, -5.5], M(-27, M_SOUTH_W)];

// north arm above the crossing: the carriageway narrows northwards (edges measured in the 2026 photo)
const N_WEST: P[] = [[-6.0, 80], [-5.4, 60], [-4.6, 45], [-4.7, 33]];
const N_EAST: P[] = [[8.5, 80], [10.1, 60], [11.2, 55], [12.2, 45], [13.5, 41], [14.6, 36], [15.0, 30]];
const N_ROAD: Poly = [[-6.4, 29.5], ...N_WEST.slice().reverse(), ...N_EAST, [N_R, 29.5]];

const roads: Poly[] = [
  quadOf(S, -80, 3, S_L, S_R),
  quadOf(M, -80, 5, M_SOUTH_W, M_NORTH_W),
  quadOf(M, -3, 24, M_SOUTH_E, M_NORTH_E),
  E_FAR_N,
  E_FAR_S,
  quadOf(N, 11, 29.5, N_L, N_R),
  N_ROAD,
  [...seArc, M(24, M_SOUTH_E), SE_C],
  [...nwArc, NW_C],
  slipPoly,
];

const islandSW: Poly = ISLAND_SW;
const islandSmall: Poly = [[-2.9, 16.5], [-2.3, 17.3], [-2.3, 19.4], [-3.5, 19.4], [-3.5, 17.3]];
const islandNorth: Poly = [[6.95, 23.1], [8.2, 24.1], [8.4, 30], [7.0, 31.4], [5.7, 30], [5.7, 24.1]];
const medianE: Poly = [M(17.6, 8.15), M(18.8, 7.4), M(23, 7.4), M(23, 8.9), M(18.8, 8.9)];
const medianFar: Poly = [M(24, 2.6), M(54, 2.6), M(54, 4.8), M(24, 4.8)];
const islands: Poly[] = [islandSW, islandSmall, islandNorth, medianE, medianFar];
const outsideIslands = (q: Poly) => { const c = centroid(q); return !islands.some((i) => inPoly(c, i)); };

const kerbPaths: P[][] = [
  [S(-80, S_L), SLIP_END],
  [SLIP_END, ...SLIP_OUTER.slice(0, 4).reverse()],
  [...ISLAND_SW, ISLAND_SW[0]],
  [S(-80, S_R), ...seArc, M(80, -3.2)],
  [...N_WEST, N(26, N_L), ...nwArc, M(-80, M_NORTH_W)],
  [...N_EAST, neA, ...neArc, M(24, M_NORTH_E), M(40, 15.7), M(80, 15.7)],
  [...islandSmall, islandSmall[0]] as P[],
  [...islandNorth, islandNorth[0]] as P[],
  [...medianE, medianE[0]] as P[],
  [...medianFar, medianFar[0]] as P[],
];

// ------------------------------------------------------------------ markings

const lines: Poly[] = [];
const crossings: Poly[] = [];
const zebra: Poly[] = [];
const cycle: Poly[] = [];
const footpaths: Poly[] = [];
const stopLines: Poly[] = [];
const addLine = (a: P, b: P, w = LW) => lines.push(seg(a, b, w));
/**
 * Dashes read from the photo, one [start, end] each, in driving-independent order along the line. Between two read dashes the
 * missing ones are interpolated at the measured period; beyond the ends the first/last dash direction and period carry on
 * up to `before` / `after` extra dashes. Each dash keeps its own endpoints and phase.
 */
function photoDashes(read: [P, P][], before = 0, after = 0): Poly[] {
  const out: Poly[] = [];
  const put = (a: P, b: P) => { const q = seg(a, b, LW); if (outsideIslands(q)) out.push(q); };
  const first = read[0];
  const last = read[read.length - 1];
  const per = (u: [P, P], v: [P, P]) => len(sub(v[0], u[0]));
  const period = read.length > 1 ? per(first, read[1]) / Math.max(1, Math.round(per(first, read[1]) / 5.9)) : 5.9;
  read.forEach((d, i) => {
    put(d[0], d[1]);
    const n = read[i + 1];
    if (!n) return;
    const k = Math.max(1, Math.round(per(d, n) / period));
    for (let j = 1; j < k; j++) put(lerp(d[0], n[0], j / k), lerp(d[1], n[1], j / k));
  });
  const ext = (d: [P, P], dir: 1 | -1, count: number, ref: [P, P]) => {
    const u = sub(ref[1], ref[0]);
    const step: P = [(u[0] / len(u)) * period * dir, (u[1] / len(u)) * period * dir];
    for (let j = 1; j <= count; j++) put([d[0][0] + step[0] * j, d[0][1] + step[1] * j], [d[1][0] + step[0] * j, d[1][1] + step[1] * j]);
  };
  ext(first, -1, before, first);
  ext(last, 1, after, last);
  return out;
}
/** Dashes of a polyline (each leg dashed from its own start). */
const dashPoly = (pts: P[], w: number, dash: number, gap: number, out: Poly[]) => { for (let i = 1; i < pts.length; i++) out.push(...dashed(pts[i - 1], pts[i], w, dash, gap).filter(outsideIslands)); };

// all marking positions below are read from the 2026 aerial photo (grid crops, 37.5 px/m) and the 2025 photo for the shaded east arm
const addPoly = (pts: P[], w = LW) => { for (let i = 1; i < pts.length; i++) addLine(pts[i - 1], pts[i], w); };
// south arm (Oststeinbeker Weg)
addPoly([[-6.9, -11], [-8.5, -15], [-12.8, -25.2], [-18.1, -43.6]]); // line between the directions
addLine([-4.5, -13.1], [-8.2, -21.6]); // line between the two approach lanes, solid ...
lines.push(...photoDashes([[[-10.1, -25.2], [-10.8, -27.2]], [[-12.2, -30], [-12.9, -32.4]], [[-14.4, -35.3], [-15, -37.7]]] as [P, P][], 0, 2)); // ... then dashes read from the photo
for (const d of [[-13.2, -14.9, -13.45, -16.3], [-13.96, -17.59, -14.57, -19.08], [-15.19, -20.27, -15.76, -21.73]]) addLine([d[0], d[1]], [d[2], d[3]]); // short dashes between the slip road and the exit lane (read from the photo)
stopLines.push(seg(S(-16.85, -2.05), S(-16.85, 0.85), 0.4), seg(S(-13.5, 0.85), S(-13.5, 4.3), 0.4));
// west arm (lines along the main road): four lanes, the right one runs on towards the slip road
addPoly([[-62, 26.5], [-25.7, 15], [-12.4, 11.7]]); // divider to the oncoming lanes, solid
addLine([-28, 12.4], [-12.2, 8.2]); // lane line 2, solid close to the junction, dashed further west
lines.push(...photoDashes([[[-56.5, 21.2], [-53.6, 20.4]], [[-50.7, 19.4], [-48, 18.6]], [[-45, 17.6], [-42.1, 16.8]]] as [P, P][], 4, 2)); // dashes read from the photo
addLine([-28.8, 9.2], [-13.7, 5]); // lane line 3
lines.push(...photoDashes([[[-57.3, 18], [-54.6, 17.2]], [[-51.7, 16.2], [-48.8, 15.3]], [[-46, 14.4], [-43.1, 13.5]]] as [P, P][], 4, 2));
addPoly([[-54, 13.5], [-37, 8.2], [-11, 1.2]]); // line 4, solid
addPoly([[-37, 7], [-35, 5.8], [-30, 2.6], [-25, -1.3], [-19.2, -5.5], [-13.7, -10.4]]); // edge line towards the slip road, solid, on along the island
addLine([-28, 1.8], [-22.7, 0.7]); // short thin line
lines.push(...photoDashes([[[-56.8, 28.2], [-54, 27.4]], [[-51.1, 26.4], [-48.4, 25.6]], [[-45.5, 24.6], [-42.6, 23.8]], [[-34, 21], [-31.3, 20.3]]] as [P, P][], 4, 3));
// guide dashes through the junction: every dash read from the 2026 photo (white-pixel detection, centre line [x1, y1, x2, y2])
const GUIDE_DASHES: [number, number, number, number][] = [
  [-4.49, -4.39, -2.98, -4.79],
  [-7.32, -3.62, -5.97, -4.02],
  [-1.17, -1.47, 0.23, -1.85],
  [1.57, -2.16, 3.2, -2.57],
  [-7.06, 0.0, -5.58, -0.36],
  [-4.12, -0.71, -2.57, -1.12],
  [7.02, 0.16, 8.45, -0.17],
  [-9.91, 0.75, -8.4, 0.29],
  [1.27, 1.47, 2.73, 1.13],
  [4.07, 0.84, 5.67, 0.44],
  [-4.48, 2.81, -3.0, 2.49],
  [-13.72, 5.06, -5.81, 3.14],
  [9.31, 5.99, 10.02, 5.98],
  [-9.73, 7.59, -6.59, 6.78],
  [2.87, 7.68, 4.46, 7.35],
  [-3.04, 9.2, -1.33, 8.78],
  [-0.08, 8.48, 1.53, 8.03],
  [-8.8, 10.69, -7.15, 10.25],
  [-5.74, 9.92, -4.37, 9.54],
  [-8.58, 14.0, -7.82, 13.98],
  [6.89, 13.64, 8.24, 13.31],
  [9.93, 12.88, 10.55, 12.75],
  [-10.71, 14.65, -8.75, 14.14],
  [1.07, 15.1, 2.46, 14.74],
  [4.05, 14.36, 5.47, 13.98],
  [-2.9, 16.16, -0.21, 15.44],
  [-14.3, 19.0, -13.2, 18.7],
  [-11.7, 18.3, -10.5, 17.97],
  [-8.5, 17.5, -7.2, 17.2],
  [-5.8, 16.85, -4.6, 16.55],
  [-15.4, 10.0, -14.3, 9.8],
  [-1.5, -5.2, -0.1, -5.6],
  [1.5, -6.0, 2.8, -6.4],
  // east arm, partly in tree shadow: only the dashes that stand out clearly are listed
  [15.7, 11.45, 17.2, 11.1],
  [18.4, 10.85, 19.8, 10.5],
  [14.0, 8.4, 15.8, 7.9],
  [17.0, 7.75, 19.1, 7.15],
  [12.7, -1.15, 14.0, -1.4],
  [15.4, -1.8, 16.8, -2.02],
  ];
for (const d of GUIDE_DASHES) addLine([d[0], d[1]], [d[2], d[3]]);
stopLines.push(seg([-12.5, 11.6], [-14.8, 2.3], 0.4), seg([-11.2, 1.2], [-11.8, -2], 0.4));
// east arm: no lane arrows are readable, none are drawn
lines.push(...photoDashes([[[33, 2.1], [37.3, 1.2]]] as [P, P][]), ...photoDashes([[[39.7, -1.2], [42.4, -1.9]], [[45.5, -2.6], [48.2, -3.3]], [[51.5, -4.2], [54, -4.8]]] as [P, P][], 1, 0)); // dashes read from the photo
stopLines.push(seg([26.8, -1.3], [27.7, 5], 0.4)); // only as far as the photo proves
// north arm (Willinghusener Weg): three lanes, stop line over all of them
addLine([-0.4, 38.5], [-0.3, 29]);
addLine([2.6, 41.5], [3.1, 29]);
// inbound dashes read from the photo (the lane lines drift west going north), carried on to y = 80 at the same period
lines.push(...photoDashes([[[-1.0, 44.3], [-1.4, 47.1]], [[-1.6, 50.3], [-2.1, 53.1]], [[-2.3, 56.3], [-2.7, 59.1]]] as [P, P][], 0, 3));
lines.push(...photoDashes([[[2.2, 44.4], [1.8, 47.5]], [[1.5, 50.5], [1.1, 53.5]], [[0.9, 56.4], [0.5, 59.3]]] as [P, P][], 0, 3));
// outbound dashed line along the east side
for (const d of [[[6.7, 60], [7, 58]], [[8, 51.7], [8.4, 48.8]], [[9.4, 43], [9.8, 40]], [[10.4, 36], [10.8, 34]], [[11.4, 31], [11.6, 28.4]]] as [P, P][]) lines.push(seg(d[0], d[1], LW));
addLine([3.8, 57.7], [6.2, 38]); // line between the directions
stopLines.push(seg([-3.7, 29.4], [5.8, 28.3], 0.4));
// short marks in the middle of the junction
addLine([1.7, 15.9], [1.7, 17.1]);
addLine([5.4, 14.9], [5.4, 16.1]);
for (const c of [[-2.7, 12.7], [0.8, 11.7], [7.5, 10.2], [13.2, 8.7]] as P[]) { addLine([c[0] - 0.3, c[1]], [c[0] + 0.3, c[1]]); addLine([c[0], c[1] - 0.3], [c[0], c[1] + 0.3]); }
addLine([-5.1, 2.4], [-5.1, 3.6]);
// the short mark the animation points at: a short upright mark on the guide line (drawn a little thicker so that it stands out)
const MARK: P = [-1.6, 2.1];
lines.push(seg([-1.6, 1.5], [-1.6, 2.7], 0.26));

// pedestrian crossings (Furt) and red cycle strips. Each row is a line of dots fitted on the 2026 photo ([x1, y1, x2, y2], the first dot
// starts at x1, y1); the dots are 0.72 m apart (period measured on the photo), 0.4 m long
type Row = readonly [number, number, number, number];
const onAsphalt = (q: Poly) => { const c = centroid(q); return roads.some((r) => inPoly(c, r)) && outsideIslands(q) && !cuts.some((r) => inPoly(c, r)); };
const furt = (r: Row) => crossings.push(...dashed([r[0], r[1]], [r[2], r[3]], 0.3, 0.4, 0.32).filter(onAsphalt));
const rowY = (r: Row, x: number) => r[1] + ((r[3] - r[1]) * (x - r[0])) / (r[2] - r[0]);
/** Red strip between two rows from x0 to x1. */
const strip = (top: Row, bottom: Row, x0: number, x1: number) => cycle.push([[x0, rowY(top, x0)], [x1, rowY(top, x1)], [x1, rowY(bottom, x1)], [x0, rowY(bottom, x0)]]);
// south arm: rows A and B bound the red strip, B and C the pedestrian crossing
const ROW_SA: Row = [-8.65, -4.8, 3.4, -7.05];
const ROW_SB: Row = [-7.91, -7.25, 3.2, -9.25];
const ROW_SC: Row = [-9.89, -10.47, -2.5, -12.45];
for (const r of [ROW_SA, ROW_SB, ROW_SC]) furt(r);
strip(ROW_SA, ROW_SB, -8.2, 2.3);
// the red paint runs on over the paved kerb corner west of the south arm (2026 photo)
footpaths.push([[-8.8, -4.3], [-7.4, -4.3], [-7.4, -7.6], [-8.8, -7.6]]);
// north arm: rows 1 and 2 are the pedestrian crossing, rows 3 and 4 bound the red strip south of it
const ROW_N1: Row = [-3.99, 27.53, 15.9, 23.66];
const ROW_N2: Row = [-4.16, 23.45, 15.9, 19.53];
const ROW_N3: Row = [-8.37, 23.13, 17.0, 17.57];
const ROW_N4: Row = [-8.65, 20.43, 17.0, 14.91];
for (const r of [ROW_N1, ROW_N2, ROW_N3, ROW_N4]) furt(r);
strip(ROW_N3, ROW_N4, -8.9, 17);
// the red paint runs on over the paved north-east corner (2026 photo)
footpaths.push([[14.6, 14.4], [17.6, 14.4], [17.6, 18.4], [14.6, 18.4]]);
// paved footpath at the north-west corner (light surface, the red strip ends on it)
footpaths.push([[-8.9, 20.4], [-8.9, 23.2], [-10.7, 24.8], [-12.5, 27.3], [-13.5, 29.5], [-8, 29.5], [-6.6, 27], [-6.5, 24]]);
// east arm: two dashed crossing lines, no cycle strip (as measured in the photos)
const eLine = (pts: P[]) => { const d: Poly[] = []; dashPoly(pts, 0.25, 0.6, 0.8, d); crossings.push(...d.filter(onAsphalt)); };
eLine([[21.05, 13.45], [19.5, 7], [17.3, -2], [17, -6], [16.3, -9]]);
eLine([[23.4, 12.9], [22, 7], [20, -2], [19.4, -6], [18.6, -9.5]]);
// real zebra crossing on the slip road, the only one at this junction. Four stripes read from the photo: each runs along the traffic
// (bearing 131 degrees, 4.1 m long, 0.5 m wide) and they stand 0.9 m apart across the road
{
  const along: P = [-0.656, 0.755];
  const across: P = [-0.755, -0.656];
  const at = (a: number, n: number): P => [along[0] * a + across[0] * n, along[1] * a + across[1] * n];
  for (const n of [18.75, 19.65, 20.55, 21.45]) zebra.push(seg(at(0.1, n), at(4.2, n), 0.5));
  // red cycle crossing in front of the zebra, outline from the photo
  cycle.push([[-18.99, -10.97], [-19.84, -10.71], [-20.33, -10.21], [-20.31, -9.2], [-19.53, -8.61], [-19.32, -8.05], [-18.43, -7.11], [-17.84, -7.11], [-17.44, -7.32], [-17.13, -7.79], [-17.13, -9.41], [-17.41, -9.69], [-17.84, -9.72], [-18.12, -10.0], [-18.33, -10.59], [-18.64, -10.89]]);
}

type ArrowIn = [ArrowKindName, P, P];
type ArrowKindName = 'left' | 'right' | 'straight' | 'straightRight';
/** Arrow from tail to tip as read in the photo: placed at the middle, pointing along the reading. */
const arrowFrom = ([kind, a, b]: ArrowIn): SpotScene['arrows'][number] => ({ x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2, heading: Math.atan2(b[1] - a[1], b[0] - a[0]), kind });
const arrows: SpotScene['arrows'] = ([
  // west arm, near the stop line
  ['left', [-22.8, 12.3], [-18.7, 11.7]], ['left', [-23.8, 9.3], [-19.5, 8.4]], ['straight', [-24.7, 6.3], [-20.2, 5.1]], ['right', [-32.3, 2.4], [-28.7, -0.6]],
  // west arm, further back
  ['left', [-46.5, 19.5], [-42.3, 18.4]], ['left', [-47.3, 16.5], [-43, 15.2]], ['straight', [-48.4, 13.3], [-43.9, 12.2]], ['right', [-49.5, 10.5], [-45.2, 9]],
  // south arm (the right-lane arrow is read as straight and right combined)
  ['left', [-9.6, -21.8], [-8.2, -17.5]], ['straightRight', [-6.9, -23], [-5.3, -18.8]],
  // north arm, driving south: right, straight, left (west to east)
  ['right', [-3.5, 41], [-3.5, 37]], ['straight', [0.8, 41], [0.8, 37]], ['left', [4.0, 41], [4.0, 37]],
] as ArrowIn[]).map(arrowFrom);
// the BUS lettering of the 2022 photos is gone since the markings were renewed
const busMarks: SpotScene['busMarks'] = [];

// ------------------------------------------------------------------ signals and signs

// "sgs0 rXcY" / "sgs1 rXcY" = row X, column Y of the two 2x3 street-view sheets (Jun to Aug 2022 images; the signs and masts stood the
// same in 2026). Feet of masts and posts are read from the 2026 aerial photo, heads and signs from the street-view tiles, so a position
// is good to about 1 to 2 m. Signs hang on a signal mast or stand on their own post; every entry names the tile that proves it.

const sFoot = S(-11.4, 6.1);
const sHeadArm = S(-11.4, -0.6);
const sHeadLow = S(-11.4, 5.55);
const swFoot: P = [-8.0, -3.6];
const swHead: P = [swFoot[0] + dS[0] * -0.5, swFoot[1] + dS[1] * -0.5];
const FS = Math.atan2(-dS[1], -dS[0]); // lamps of the south approach look back down the arm
const smallFoot: P = [-3.0, 17.4];
const neFoot = M(21.8, 18.9);
const medFoot = M(21.8, 8.15);
const nFoot: P = [-6.8, 28.4];

const rawSignals: Omit<SceneSignal, 'z' | 'top'>[] = [
  { id: 'S-arm', arm: 'S', x: sHeadArm[0], y: sHeadArm[1], facing: FS, foot: sFoot, own: true, source: 'sgs0 r1c1, r2c1: head on the curved arm of the right-kerb mast (south approach)' },
  { id: 'S-low', arm: 'S', x: sHeadLow[0], y: sHeadLow[1], facing: FS, foot: sFoot, low: true, own: true, source: 'sgs0 r2c1: low head on the same right-kerb mast' },
  { id: 'S-island', arm: 'S', x: swHead[0], y: swHead[1], facing: FS, foot: swFoot, low: true, own: true, source: 'sgs0 r2c1: low head of the south approach on the south-west island mast' },
  (() => { const p = M(-13.2, 2.0); return { id: 'W-island', arm: 'W' as const, x: p[0], y: p[1], facing: HW, foot: swFoot, source: 'sgs0 r2c2: head of the west approach on the long arm of the island mast' }; })(),
  { id: 'W-island-low', arm: 'W', x: swFoot[0] - eM[0] * 0.5, y: swFoot[1] - eM[1] * 0.5, facing: HW, foot: swFoot, low: true, source: 'sgs1 r2c1: low head of the west approach on the south-west island mast (right of the road)' },
  (() => { const p = M(-9.3, 12.0); return { id: 'W-small', arm: 'W' as const, x: p[0], y: p[1], facing: HW, foot: smallFoot, source: 'sgs1 r2c1: head on the arm of the mast on the small north-west island (left edge of the tile)' }; })(),
  { id: 'N-corner', arm: 'N', x: -1.0, y: 28.3, facing: H, foot: nFoot, source: 'sgs1 r2c2: head on the arm of the north-west corner mast (top right of the tile)' },
  { id: 'N-corner-low', arm: 'N', x: nFoot[0] + 0.35, y: nFoot[1] - 0.45, facing: H, foot: nFoot, low: true, source: 'sgs1 r2c2: low head on the north-west corner mast (right edge of the tile)' },
  { id: 'N-island', arm: 'N', x: 6.9, y: 27.6, facing: H, foot: [6.9, 27.5], low: true, source: 'sgs1 r2c2, r3c2: low head on the north island mast' },
  (() => { const p = M(21.8, 13.0); return { id: 'E-kerb', arm: 'E' as const, x: p[0], y: p[1], facing: HE, foot: neFoot, source: 'sgs0 r3c1, r3c2: east approach head on the arm of the right-kerb mast' }; })(),
  { id: 'E-kerb-low', arm: 'E', x: neFoot[0] - nM[0] * 0.45, y: neFoot[1] - nM[1] * 0.45, facing: HE, foot: neFoot, low: true, source: 'sgs0 r3c1: low head on the east right-kerb mast' },
  (() => { const p = M(21.8, 8.15); return { id: 'E-median', arm: 'E' as const, x: p[0] + 0.4 * eM[0], y: p[1] + 0.4 * eM[1], facing: HE, foot: medFoot, low: true, source: 'sgs0 r3c2: low head on the east median mast' }; })(),
];

const rawSigns: Omit<SceneSign, 'z'>[] = [
  { kind: 's205', x: sHeadLow[0], y: sHeadLow[1], facing: FS, source: 'sgs0 r1c1, r2c1: 205 under the head of the south right-kerb mast' },
  { kind: 's205', x: swHead[0], y: swHead[1], facing: FS, source: 'sgs0 r2c1: 205 on the south-west island mast' },
  { kind: 's205', x: -6.5, y: 28.4, facing: H, source: 'sgs1 r2c2: 205 on the north corner mast' },
  { kind: 's205', x: 6.9, y: 28.0, facing: H, source: 'sgs1 r3c2, r2c2: 205 on the north island mast' },
  // outer kerb of the slip road, 7 m before the zebra, facing the traffic that comes from the west
  { kind: 's205', x: -24.1, y: -6.9, facing: 2.52, post: true, source: 'sgs1 r2c1 (right edge, front) and sgs0 r1c2 (back of the plate); position estimated from both pictures, about 2 m' },
  { kind: 's222l', x: -3.0, y: 17.0, facing: -H, post: true, source: 'sgs0 r2c2: 222 down-left on the small north-west island, facing south' },
  { kind: 's222', ...(() => { const p = M(19.2, 8.15); return { x: p[0], y: p[1] }; })(), facing: HW, post: true, source: 'sgs0 r3c2: 222 on the east median, facing west' },
  { kind: 's222', x: 7.4, y: 24.8, facing: H, post: true, source: 'sgs1 r2c2, r3c2: 222 on the north island, facing north' },
  { kind: 's301', x: -9.2, y: -4.7, facing: HS, post: true, source: 'sgs1 r1c1: 301 on the south-west island, facing the junction' },
  { kind: 's306', x: -26.3, y: 1.4, facing: HW, post: true, source: 'sgs1 r2c1: 306 (diamond with a blue sign under it) on the south-west island, facing west' },
  { kind: 's350', x: -15.3, y: -7.6, facing: Math.atan2(0.631, -0.776), post: true, source: 'sgs1 r1c1, r2c1: 350 at the zebra, island end' },
  { kind: 's350', x: -18.3, y: -13.4, facing: 2.28, post: true, source: 'sgs1 r2c1 (front) and sgs0 r1c2 (back of the square plate): 350 on the outer kerb at the zebra' },
  { kind: 'chevron', x: -26, y: 0.8, facing: HW, post: true, source: 'sgs1 r2c1: chevron at the west tip of the south-west island, facing west' },
  { kind: 'chevron', x: -2.9, y: 16.8, facing: H, post: true, source: 'sgs1 r2c2, r3c2: chevron at the foot of the small north-west island, facing north' },
  { kind: 'dirStack', x: 18.2, y: 15.6, facing: Math.atan2(-1, -0.9), post: true, source: 'sgs0 r3c1: direction signs on their own post at the north-east corner' },
];

// heights for the driver's view (the view from above ignores them): heads on an arm hang at 5 m, low heads at 2.7 m; a mast with
// only low heads is 3.3 m, the others 5.9 m
const mastKey = (g: { foot: readonly [number, number] }) => `${g.foot[0].toFixed(2)},${g.foot[1].toFixed(2)}`;
const tallMasts = new Set(rawSignals.filter((g) => !g.low).map(mastKey));
const signals: SceneSignal[] = rawSignals.map((g) => ({ ...g, z: g.low ? 2.7 : 5.0, top: tallMasts.has(mastKey(g)) ? 5.9 : 3.3 }));
const SIGN_Z: Record<string, number> = { s222: 1.9, s222l: 1.9, s301: 2.2, s306: 2.2, s350: 2.2, chevron: 1.0, dirStack: 2.4 };
const signs: SceneSign[] = rawSigns.map((g) => ({ ...g, z: g.kind === 's205' ? (g.post ? 2.2 : 4.1) : SIGN_Z[g.kind] ?? 2.2 }));

// ------------------------------------------------------------------ trees at the edge (seeded: the same on every load)

function lcg(seed: number) {
  let s = seed;
  return () => {
    s = (s * 1664525 + 1013904223) % 4294967296;
    return s / 4294967296;
  };
}
/** Distance from a point to the road pieces that matter, in metres (rough, for keeping trees off the asphalt). */
function roadDistance(x: number, y: number): number {
  const inFrameDist = (along: number, across: number, a0: number, a1: number, b0: number, b1: number) => Math.hypot(Math.max(a0 - along, 0, along - a1), Math.max(b0 - across, 0, across - b1));
  const ds = inFrameDist(x * dS[0] + y * dS[1], x * rS[0] + y * rS[1], -90, 6, S_L, S_R);
  const dw = inFrameDist(x * eM[0] + y * eM[1], x * nM[0] + y * nM[1], -90, 6, M_SOUTH_W, M_NORTH_W);
  const de = inFrameDist(x * eM[0] + y * eM[1], x * nM[0] + y * nM[1], -4, 90, M_SOUTH_E, M_NORTH_E);
  const dn = inFrameDist(y, x, 11, 90, N_L, N_R);
  const dsl = Math.min(...SLIP_OUTER.map((p) => Math.hypot(p[0] - x, p[1] - y))) - 3;
  return Math.min(ds, dw, de, dn, dsl);
}
const trees = (() => {
  const rnd = lcg(11);
  const out: { x: number; y: number; r: number; broad: boolean }[] = [];
  for (let x = -40; x < 44; x += 6) {
    for (let y = -30; y < 38; y += 6) {
      const t = { x: x + (rnd() - 0.5) * 4, y: y + (rnd() - 0.5) * 4, r: 1.8 + rnd() * 1.6, broad: rnd() < 0.68 };
      if (roadDistance(t.x, t.y) > 5 && !islands.some((i) => inPoly([t.x, t.y], i)) && !footpaths.some((i) => inPoly([t.x, t.y], i))) out.push(t);
    }
  }
  return out;
})();

/** Driver's view only: the woods beyond the picture, as tall trees (seeded like the crowns above). */
function woods(x0: number, y0: number, x1: number, y1: number, seed: number, gap = 6, margin = 5): { x: number; y: number; h: number; broad: boolean }[] {
  const rnd = lcg(seed);
  const out: { x: number; y: number; h: number; broad: boolean }[] = [];
  for (let x = x0; x < x1; x += gap) {
    for (let y = y0; y < y1; y += gap) {
      const t = { x: x + (rnd() - 0.5) * 4, y: y + (rnd() - 0.5) * 4, h: 6 + rnd() * 5, broad: rnd() < 0.68 };
      if (roadDistance(t.x, t.y) > margin && !islands.some((i) => inPoly([t.x, t.y], i)) && !footpaths.some((i) => inPoly([t.x, t.y], i))) out.push(t);
    }
  }
  return out;
}
const driverWoods = [
  ...woods(17, 20, 170, 170, 11, 7),
  ...woods(20, -2, 170, 20, 17, 7, 7),
  ...woods(2, -170, 170, -6, 23, 7),
  ...woods(-170, -170, -2, -14, 37, 7),
  ...woods(-170, 24, -10, 170, 41, 7, 6),
  ...woods(-170, 3, -34, 24, 43, 8, 8),
];
const lamps = [
  { x: -28.2, y: 24.7, arm: -0.5 },
  { x: -18, y: -1, arm: 0.9 },
  { x: 17.2, y: 27, arm: Math.PI },
  { x: -7.2, y: 50, arm: 0 },
  ...[[S(-30, 6.4), 2.75], [S(-52, -6.4), -0.4], [M(-30, 16.4), -1.8], [M(-52, -5.6), 1.3], [M(32, 19.2), -1.8], [M(55, -1.2), 1.3]].map(([p, a]) => ({ x: (p as P)[0], y: (p as P)[1], arm: a as number })),
];

// ------------------------------------------------------------------ paths

const D = (de: string, en: string) => ({ de, en });
const g: SignalColour = 'green';
const y: SignalColour = 'yellow';
const rd: SignalColour = 'red';
const ry: SignalColour = 'redYellow';
const ph = (t: number, ns: SignalColour, we: SignalColour): PhaseKey => ({ t, ns, we });
const pp = (p: P): PathPoint => [p[0], p[1]];

/** South arm, left-turn lane, easing slightly to the right up to the waiting spot. */
// the waiting spot is S(0.15, 0.37), about (0.4, 0)
function leftLane(until: number): PathPoint[] {
  const out: PathPoint[] = [];
  for (let s = -45; s <= until + 1e-6; s += 1) out.push(pp(S(s, -0.58 + 0.95 * smooth((s + 13) / 10.15))));
  return out;
}
/** The correct left turn: from the waiting spot in a curve to the inner west-bound lane, heading about 284 degrees. */
const LANE_IN = M(-12.9, 9.8); // about (-10.2, 12.6)
const L = 12;
const LEAVE = S(2.15, 0.37); // two metres of straight wheels after the waiting spot
const LEFT_PATH: PathPoint[] = [
  ...leftLane(0.15),
  pp(LEAVE),
  ...hermite(LEAVE, [dS[0] * L, dS[1] * L], LANE_IN, [-eM[0] * L, -eM[1] * L], 26).map(pp),
  pp(M(-95, 9.8)),
];
/** Mistake 2: far too left, into the middle and the lane of the oncoming straight cars. */
const WRONG_END: P = [-3.0, 0.5];
const WRONG_HEAD = (84 * Math.PI) / 180;
const WRONG_PATH: PathPoint[] = [
  ...leftLane(-17),
  ...hermite(S(-17, -0.58), [dS[0] * 14, dS[1] * 14], WRONG_END, [Math.cos(WRONG_HEAD) * 14, Math.sin(WRONG_HEAD) * 14], 20).map(pp),
  pp([WRONG_END[0] + Math.cos(WRONG_HEAD) * 40, WRONG_END[1] + Math.sin(WRONG_HEAD) * 40]),
];

/** Catmull-Rom through the points (uniform), n samples per piece. */
function catmull(pts: P[], n = 8): P[] {
  const out: P[] = [pts[1]];
  for (let i = 1; i < pts.length - 2; i++) {
    const [p0, p1, p2, p3] = [pts[i - 1], pts[i], pts[i + 1], pts[i + 2]];
    for (let k = 1; k <= n; k++) {
      const t = k / n;
      const t2 = t * t;
      const t3 = t2 * t;
      const f = (a: number, b: number, c: number, d: number) => 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (-a + 3 * b - 3 * c + d) * t3);
      out.push([f(p0[0], p1[0], p2[0], p3[0]), f(p0[1], p1[1], p2[1], p3[1])]);
    }
  }
  return out;
}
/** Oncoming straight cars from the north arm: through the middle of the junction into the south-bound lane. */
const ONCOMING_STRAIGHT: PathPoint[] = [
  [-0.45, 95],
  ...catmull([[-0.45, 46], [-0.45, 40], [-0.45, 24], [-0.5, 17], [-0.95, 12.2], [-3.35, 2.5], S(-6, -3.9), S(-18, -3.9), S(-30, -3.9)], 8).map(pp),
  pp(S(-100, -3.9)),
];
/** Oncoming left-turner: waits in the left lane, then turns into the inner east-bound lane of the east arm. */
const LT_WAIT: P = [3.55, 12];
const LT_OUT = M(10, 5.45);
const ONCOMING_LEFT: PathPoint[] = [
  [3.55, 95], [3.55, 12],
  ...hermite(LT_WAIT, [0, -10], LT_OUT, [eM[0] * 10, eM[1] * 10], 20).map(pp),
  pp(M(95, 5.45)),
];
/** Oncoming right-turner: from the right lane into the outer west-bound lane. */
const RT_OUT = M(-14, 12.95);
const RIGHT_TURN: PathPoint[] = [
  [-5.0, 95], [-5.0, 23],
  ...hermite([-5.0, 23], [0, -9], RT_OUT, [-eM[0] * 9, -eM[1] * 9], 18).map(pp),
  pp(M(-95, 12.95)),
];
/** A lane along the main road that shifts sideways between two x positions. */
function laneShift(v0: number, v1: number, xa: number, xb: number, dirSign: 1 | -1 = 1): PathPoint[] {
  const xs: number[] = [];
  for (let x = xa; x <= xb + 1e-6; x += 1) xs.push(x);
  const vAt = (x: number) => (dirSign > 0 ? v0 + (v1 - v0) * smooth((x - xa) / (xb - xa)) : v1 + (v0 - v1) * smooth((x - xa) / (xb - xa)));
  const pts = xs.map((x) => M(x, vAt(x)));
  const out: P[] = dirSign > 0 ? [M(-95, v0), ...pts, M(95, v1)] : [M(95, v0), ...[...pts].reverse(), M(-95, v1)];
  return out.map(pp);
}
const WEST_LANE3 = laneShift(0.3, 1.55, 2, 14); // through, third lane
const WEST_LANE2 = laneShift(3.6, 5.45, 2, 14);
const WEST_LANE4 = laneShift(-3.05, -3.05, 0, 20); // the bus lane
const EAST_THROUGH = laneShift(10.4, 9.85, -14, -2, -1); // west-bound from the east arm, inner lane

/** World anchors for cars on the main road lanes: first crossing of the world x of a lane position. */
const ax = (xp: number, v: number) => ({ x: M(xp, v)[0] });
const ay = (xp: number, v: number) => ({ y: M(xp, v)[1] });
const yAtS = (s: number, u = -0.58) => ({ y: S(s, u)[1] });
void ay;

const car = (c: CarSpec): CarSpec => c;
const LEAD_WAIT = -20.0; // centre of a car waiting before the learner's stop line (front bumper 0.7 m before the line, whose near edge is at s = -17.05)

const clip1: ClipSpec = {
  id: 'mistake-1',
  label: D('Fehler 1', 'Mistake 1'),
  duration: 15,
  phases: [ph(0, g, rd), ph(5.2, y, rd), ph(7.2, rd, rd), ph(9, rd, ry), ph(10, rd, g)],
  // from caption 5 on the learner looks left at the cross traffic that has to stop
  glances: [{ from: 9.6, to: 15, yaw: 90 }],
  cars: [
    car({
      id: 'lead', role: 'lead', colour: 'gray', arm: 'S', path: LEFT_PATH,
      keys: [[0, yAtS(LEAD_WAIT)], [0.4, yAtS(LEAD_WAIT)], [4.2, { y: 0 }], [5.4, { y: 0 }], [10.5, { x: -30 }], [15, { x: -75 }]],
      indicators: [{ from: 3, to: 9, side: 'left' }],
    }),
    car({
      id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: LEFT_PATH,
      keys: [[0, yAtS(LEAD_WAIT - 6.1)], [1.4, yAtS(LEAD_WAIT - 6.1)], [5.0, { y: -5.0 }], [15, { y: -5.0 }]],
      indicators: [{ from: 1, to: 15, side: 'left' }],
    }),
    car({
      id: 'o1', role: 'traffic', colour: 'navy', arm: 'N', path: ONCOMING_STRAIGHT,
      keys: [[0, { y: 34 }], [2.5, { y: 12 }], [5.5, { y: -20 }], [12, 'end']],
    }),
    car({
      id: 'o2', role: 'traffic', colour: 'sand', arm: 'N', path: ONCOMING_STRAIGHT,
      keys: [[0, { y: 44 }], [3.5, { y: 15 }], [6.5, { y: -12 }], [13, 'end']],
    }),
    car({
      id: 'a', role: 'traffic', colour: 'slate', arm: 'W', path: WEST_LANE3,
      keys: [[0, ax(-17.3, 0.3)], [10.3, ax(-17.3, 0.3)], [13.4, ax(12, 1.5)], [15, ax(24, 1.55)]],
    }),
    // the bus (12 m) has the right lane to itself: it waits at its own stop line and is blocked by the learner
    car({
      id: 'b', role: 'traffic', colour: 'gray', vehicle: 'bus', arm: 'W', path: WEST_LANE4,
      keys: [[0, ax(-16.9, -3.05)], [10.8, ax(-16.9, -3.05)], [14.4, ax(-8.6, -3.05)], [15, ax(-8.6, -3.05)]],
    }),
  ],
  captions: [
    { t: 0, text: D('Die Ampel ist Grün. Das Auto vor dir fährt bis in die Mitte.', 'The light is green. The car ahead drives into the middle.') },
    { t: 2.6, text: D('Du fährst hinterher und hältst direkt hinter ihm. Du stehst schon mitten in der Kreuzung.', 'You follow and stop right behind it. You are already in the middle of the junction.') },
    { t: 5.2, text: D('Deine Ampel ist jetzt hinter dir. Du siehst nicht, dass sie auf Gelb und Rot springt.', 'Your light is behind you now. You do not see it change to yellow and red.') },
    { t: 7.4, text: D('Das Auto vor dir ist abgebogen. Du stehst noch mitten auf der Kreuzung, obwohl für dich Rot ist.', 'The car ahead has turned. You are still in the middle of the junction although your light is red.') },
    { t: 10, text: D('Du schaust nach links: Der Querverkehr hat Grün und fährt los.', 'You look left: the cross traffic has green and sets off.') },
    { t: 12.6, text: D('Du stehst im Weg. Der Bus muss vor dir anhalten und du sitzt fest.', 'You are in the way. The bus has to stop in front of you and you are stuck.') },
  ],
};

const clip2: ClipSpec = {
  id: 'mistake-2',
  label: D('Fehler 2', 'Mistake 2'),
  duration: 10,
  phases: [ph(0, g, rd), ph(8.2, y, rd)],
  cars: [
    car({
      id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: WRONG_PATH,
      keys: [[0, yAtS(LEAD_WAIT)], [0.8, yAtS(LEAD_WAIT)], [5.6, { y: WRONG_END[1] }], [10, { y: WRONG_END[1] }]],
      indicators: [{ from: 0.4, to: 10, side: 'left' }],
    }),
    car({
      id: 'o1', role: 'traffic', colour: 'sand', arm: 'N', path: ONCOMING_STRAIGHT,
      keys: [[0, { y: 34 }], [2.0, { y: 12 }], [3.8, { y: -10 }], [8, { y: -60 }]],
    }),
    car({
      id: 'oncoming-straight', role: 'traffic', colour: 'navy', arm: 'N', path: ONCOMING_STRAIGHT,
      keys: [[0, { y: 52 }], [3.2, { y: 22 }], [6.5, { y: 7.2 }], [10, { y: 7.2 }]],
    }),
  ],
  captions: [
    { t: 0, text: D('Die Ampel ist Grün und du fährst los.', 'The light is green and you set off.') },
    { t: 3.4, text: D('Du fährst zu weit links in die Mitte. Der kurze weiße Strich ist jetzt rechts von dir.', 'You drive too far left into the middle. The short white line is now on your right.') },
    { t: 5.8, text: D('Du stehst in der Spur vom Gegenverkehr.', 'You are standing in the lane of the oncoming traffic.') },
    { t: 7.2, text: D('Das Auto von vorne will geradeaus und muss wegen dir anhalten.', 'The car from the front wants to go straight and has to stop because of you.') },
  ],
};

const clip3: ClipSpec = {
  id: 'right',
  label: D('Richtig', 'Right'),
  duration: 31,
  phases: [ph(0, g, rd), ph(5, y, rd), ph(7, rd, rd), ph(8.6, rd, ry), ph(9.6, rd, g), ph(13, rd, y), ph(15, rd, rd), ph(16.4, ry, rd), ph(17.4, g, rd)],
  // shoulder check just before turning left
  glances: [{ from: 25.05, to: 25.75, yaw: 45, ease: 0.35, kind: 'shoulder' }],
  cars: [
    car({
      id: 'lead', role: 'lead', colour: 'gray', arm: 'S', path: LEFT_PATH,
      keys: [[0, yAtS(LEAD_WAIT)], [0.4, yAtS(LEAD_WAIT)], [4.0, { y: 0 }], [5.4, { y: 0 }], [10.2, { x: -30 }], [19, 'end']],
      indicators: [{ from: 3, to: 9, side: 'left' }],
    }),
    car({
      id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: LEFT_PATH,
      keys: [[0, yAtS(LEAD_WAIT - 6.1)], [2.6, yAtS(LEAD_WAIT - 6.1)], [5.0, yAtS(LEAD_WAIT)], [17.8, yAtS(LEAD_WAIT)], [22.7, { y: 0 }], [25.85, { y: 0 }], [31, ax(-24, 9.8)]],
      indicators: [{ from: 17.4, to: 31, side: 'left' }],
    }),
    car({
      id: 'o1', role: 'traffic', colour: 'navy', arm: 'N', path: ONCOMING_STRAIGHT,
      keys: [[0, { y: 36 }], [3, { y: 12 }], [6, { y: -20 }], [13, 'end']],
    }),
    car({
      id: 'a', role: 'traffic', colour: 'slate', arm: 'W', path: WEST_LANE2,
      keys: [[0, ax(-17.3, 3.6)], [9.9, ax(-17.3, 3.6)], [12.4, ax(2, 3.6)], [20, 'end']],
    }),
    car({
      id: 'e', role: 'traffic', colour: 'green', arm: 'E', path: EAST_THROUGH,
      keys: [[0, ax(28, 10.4)], [10.2, ax(28, 10.4)], [13, ax(0, 10.1)], [21, 'end']],
    }),
    car({
      id: 'o3', role: 'traffic', colour: 'sand', arm: 'N', path: ONCOMING_STRAIGHT,
      keys: [[0, { y: 70 }], [9, { y: 31.3 }], [17.6, { y: 31.3 }], [21.0, { y: 2.5 }], [26, { y: -40 }], [31, 'end']],
    }),
    car({
      id: 'oncoming-left', role: 'traffic', colour: 'blue', arm: 'N', path: ONCOMING_LEFT,
      keys: [[0, { y: 80 }], [10, { y: 31.3 }], [18.6, { y: 31.3 }], [22.2, { y: 12 }], [25.9, { y: 12 }], [29, { x: 20 }], [31, { x: 36 }]],
      indicators: [{ from: 14, to: 31, side: 'left' }],
    }),
    car({
      id: 'right-turner', role: 'traffic', colour: 'green', arm: 'N', path: RIGHT_TURN,
      keys: [[0, { y: 90 }], [10, { y: 31.3 }], [17.8, { y: 31.3 }], [21.6, ax(-14, 12.95)], [30, 'end']],
      indicators: [{ from: 14, to: 22, side: 'right' }],
    }),
  ],
  captions: [
    { t: 0, text: D('Die Ampel ist Grün. Das Auto vor dir fährt bis in die Mitte.', 'The light is green. The car ahead drives into the middle.') },
    { t: 3.2, text: D('Du bleibst mit deinem Auto an der Haltelinie stehen.', 'You stay at the stop line with your car.') },
    { t: 5.6, text: D('Das Auto vor dir biegt ab und die Ampel wird Rot. Du stehst sicher an der Linie.', 'The car ahead turns and the light turns red. You are safe at the line.') },
    { t: 9.6, text: D('Der Querverkehr fährt kurz durch.', 'The cross traffic drives through briefly.') },
    { t: 15, text: D('Gleich kommt die nächste Grünphase.', 'The next green phase is coming.') },
    { t: 17.8, text: D('Du fährst langsam los und hältst dich leicht rechts. Der kurze weiße Strich in der Mitte bleibt links von dir.', 'You pull away slowly and keep slightly to the right. The short white line in the middle stays on your left.') },
    { t: 22.4, text: D('In der Mitte wartest du mit geraden Rädern und lässt die Autos von vorne durch.', 'In the middle you wait with straight wheels and let the oncoming cars through.') },
    { t: 23.8, text: D('Auch von vorne will jemand links abbiegen. Ihr biegt voreinander ab.', 'Someone from the front also wants to turn left. You each turn in front of the other.') },
    { t: 25.0, text: D('Jetzt ist frei. Nach dem Schulterblick biegst du auf die linke Spur ab.', 'Now it is clear. After your shoulder check you turn into the left lane.') },
  ],
};

export const HAMBURG_GLINDER_MOELLNER: SpotScene = {
  id: 'hamburg-glinder-moellner',
  topView: [-30, -28, 64, 48],
  roads,
  cuts,
  islands,
  lines,
  highlight: { x: MARK[0], y: MARK[1] },
  stopLines,
  crossings,
  zebra,
  kerbPaths,
  cycle,
  footpaths,
  arrows,
  busMarks,
  signals,
  signs,
  trees,
  woods: driverWoods,
  lamps,
  adMast: { x: -14, y: 27 },
  pylons: [
    { x: -78, y: 34, rot: 1.25 },
    { x: -125, y: 56, rot: 1.25 },
    { x: 118, y: -26, rot: 1.25 },
    { x: 172, y: -52, rot: 1.25 },
  ],
  stops: {
    S: { p: S(-16.85, -0.6), n: dS },
    N: { p: [0, 29.0], n: [0, -1] },
    W: { p: M(-15, 3), n: eM },
    E: { p: M(25.65, 13), n: [-eM[0], -eM[1]] },
  },
  clips: [clip1, clip2, clip3],
  credit: {
    before: {
      de: 'Lage nach Luftbild 2026: Freie und Hansestadt Hamburg, LGV (',
      en: 'Layout based on 2026 aerial photo: Free and Hanseatic City of Hamburg, LGV (',
    },
    link: 'dl-de/by-2-0',
    after: ')',
    href: 'https://www.govdata.de/dl-de/by-2-0',
  },
};
void HW;
