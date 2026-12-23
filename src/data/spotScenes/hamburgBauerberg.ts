/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { ArmId, CarColour, CarSpec, ClipSpec, Facade, Keyframe, PathPoint, PhaseKey, Poly, SceneBlock, SceneSign, SceneSignal, SpotScene } from './types';

// Bauerberg in Horn: a green arrow plate at the start (Horner Landstrasse) and a light in the last turn (Rennbahnstrasse), about 500 m apart.
// Metres: x = east, y = north, origin = the junction Horner Landstrasse / Bauerberg (53.55029 N, 10.07851 E).
// From OpenStreetMap: the course of all roads, the lanes of Horner Landstrasse, the width of Bauerberg (8.8 m), the end of the one-way street
// Beim Pachthof, the zebra crossing, the signalled crossings, the outlines of the buildings, the lamps and the street trees with their crowns.
// From an instructor's video (March 2026): the arm over the lanes, the mast on the right with the priority sign and the green arrow plate, the
// yellow and the dark red brick houses on the corners, parked cars on both sides, the tall building with red balconies and the low one with a
// red edge near the end, the end of the 30 zone, the zebra crossing with a sign on both sides, "give way" with "right only" below it, the red
// cycle strip, no light at the mouth of Bauerberg itself. OpenStreetMap has the last metres as one-way INTO Bauerberg; the video clearly shows
// cars leaving there, so the exit is open here (right only).
// Assumed: the place of the last light. It could not be seen exactly in the video, so it stands at the signalled crossing that OpenStreetMap has
// at (371, 317), just south of the corner, with a stop line before the crossing and the heads right behind it. Also assumed: every exact sign and mast position and height, kerbs, dash
// lengths, widths other than the 8.8 m, the outline of the low building, the place of each parked car, the trees of the park. Signals of the other
// directions are not drawn. The green arrow plate is drawn a little larger than a real one. Not a survey: the real signs on site apply.

type P = [number, number];
const add = (p: P, h: number, d: number): P => [p[0] + Math.cos(h) * d, p[1] + Math.sin(h) * d];

// ------------------------------------------------------------------ lines with an offset

/** A road's centre line, its corners cut three times; `at(s, d)` = the point s metres along it and d metres to the right of it. */
function road(points: P[]) {
  const pts = Array.from({ length: 3 }).reduce<P[]>(
    (p) => [p[0], ...p.slice(1).flatMap((b, i): P[] => { const a = p[i]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), p[p.length - 1]],
    points,
  );
  const cum = [0];
  for (let i = 1; i < pts.length; i++) cum.push(cum[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
  const length = cum[cum.length - 1];
  const mid = (s: number): P => {
    const i = Math.min(pts.length - 1, Math.max(1, cum.findIndex((c) => c >= s)) || 1);
    const k = s >= length ? pts.length - 1 : i;
    const u = (s - cum[k - 1]) / (cum[k] - cum[k - 1]);
    return [pts[k - 1][0] + (pts[k][0] - pts[k - 1][0]) * u, pts[k - 1][1] + (pts[k][1] - pts[k - 1][1]) * u];
  };
  const dir = (s: number) => { const [a, b] = [mid(s - 1.5), mid(s + 1.5)]; return Math.atan2(b[1] - a[1], b[0] - a[0]); };
  const at = (s: number, d: number): P => add(mid(s), dir(s) - Math.PI / 2, d);
  const along = (s0: number, s1: number, d: number | ((s: number) => number), step = 2): P[] => {
    const n = Math.max(1, Math.ceil(Math.abs(s1 - s0) / step));
    return Array.from({ length: n + 1 }, (_, i) => { const s = s0 + ((s1 - s0) * i) / n; return at(s, typeof d === 'number' ? d : d(s)); });
  };
  const strip = (s0: number, s1: number, d0: number, d1: number): Poly => [...along(s0, s1, d0), ...along(s1, s0, d1)];
  /** Metres along the line at the place nearest to a point. */
  const near = (p: P) => { let best = 0; for (let s = 0; s <= length; s += 0.1) { const [q, r] = [mid(s), mid(best)]; if (Math.hypot(q[0] - p[0], q[1] - p[1]) < Math.hypot(r[0] - p[0], r[1] - p[1])) best = s; } return best; };
  return { length, dir, at, along, strip, near };
}

const LW = 0.14;
// Horner Landstrasse towards the north-west (the learner's side), s = 0 at the edge of the picture
const HORN = road([[104.4, -63.8], [62.4, -37.9], [18.4, -10.7], [14.4, -8.3], [0, 0], [-12.5, 7.5], [-27.1, 14.4], [-37.1, 19], [-70.9, 29.4]]);
const HORN_BACK = road([[-70.9, 26.4], [-47.6, 12.4], [-23.5, 0.2], [-7.2, -8.9], [8.2, -17.6], [59.4, -46.9], [98, -71]]);
const WEG = road([[-48.5, -53.3], [-38, -42.2], [-16.6, -19.1], [-7.2, -8.9], [0, 0.2]]);
const BERG = road([
  [-4, -6.4], [0, 0], [3.6, 6], [7.5, 12.3], [21.8, 35.1], [60.5, 89.7], [65.5, 96.7], [88, 128.5], [112.7, 164.2], [133, 188.6], [139.9, 196], [147, 204], [180.1, 237], [203.8, 258.9], [215.6, 266.5],
  [259.5, 294.9], [281.2, 307.2], [293.6, 311.7], [309.3, 317.4], [335, 323.1], [359.2, 327], [370.7, 328.4],
]);
const RENN = road([[357.3, 422.5], [362.7, 407], [368.7, 389.7], [369.4, 373.6], [370, 361.4], [370.7, 328.4], [370.9, 317.3], [373.7, 284.5], [380, 208]]);
const RENN_BACK = road([[386, 200], [384.4, 258.5], [383.9, 272.8], [384.2, 283.9], [387.2, 308.7], [389.1, 320], [393.2, 337.9], [395.6, 351.7], [397, 367.6], [397.8, 420]]);

const LINE_S = HORN.near([18.4, -10.7]); // the stop line stands at the mapped signal
const H = HORN.dir(LINE_S - 4);
const HALF = 4.4; // half width of Bauerberg
const LANES = 4.8; // half width of the three lanes
const R_HALF = 3.4; // half width of Rennbahnstrasse towards the south
const ZEBRA_S = BERG.near([359.2, 327]);
const EDGE_S = BERG.near([370.7, 328.4]) - R_HALF; // edge of Rennbahnstrasse
const FURT_S = RENN.near([370.9, 317.3]);
const STOP2_S = FURT_S - 3.1;

// ------------------------------------------------------------------ asphalt

const PACHTHOF = road([[268.7, 107.3], [214, 144.9], [195.9, 157], [144.6, 192], [139.9, 196]]);
/** Side streets: a line that starts in the middle of Bauerberg, and the half width. */
const SIDES: { line: ReturnType<typeof road>; half: number; right?: boolean }[] = [
  { line: road([[60.5, 89.7], [45.7, 99.6], [24.1, 115.5], [-28.2, 161.1]]), half: 3 },
  { line: road([[112.7, 164.2], [105.6, 169.8], [91.8, 180.5], [72.8, 208.5], [57.2, 250.9]]), half: 2.8 },
  { line: road([[139.9, 196], [144.6, 192], [195.9, 157], [214, 144.9], [268.7, 107.3]]), half: 2.6, right: true },
  { line: road([[203.8, 258.9], [196.1, 263.4], [171.2, 265.2], [126.6, 268.9]]), half: 2.8 },
  { line: road([[281.2, 307.2], [277.4, 323.5], [280.8, 334.9], [292.1, 352.2], [298.3, 376.8]]), half: 2.8 },
];
/** Rounded corner between two edges: tangent points a and b, corner point c. */
const arc = (a: P, c: P, b: P): P[] => Array.from({ length: 11 }, (_, i): P => { const u = i / 10; const [p, q, r] = [(1 - u) ** 2, 2 * u * (1 - u), u * u]; return [p * a[0] + q * c[0] + r * b[0], p * a[1] + q * c[1] + r * b[1]]; });
/** Both kerbs of a side street from Bauerberg's kerb on, with rounded corners; `from` and `to` = where they meet that kerb. */
const mouths = SIDES.map(({ line, half, right }) => {
  const d = right ? HALF : -HALF;
  const s0 = BERG.near(line.at(0, 0));
  const kerb = [half, -half].map((off) => {
    let best = { gap: 99, s: 0, l: 0 };
    for (let l = 1; l < 14; l += 0.1) {
      const p = line.at(l, off);
      const s = BERG.near(p);
      const q = BERG.at(s, d);
      const gap = Math.hypot(p[0] - q[0], p[1] - q[1]);
      if (gap < best.gap) best = { gap, s, l };
    }
    return { s: best.s, l: best.l, off };
  }).sort((a, b) => a.s - b.s);
  const R = 3;
  const lines = kerb.map((k, i) => {
    const s = k.s + (i ? R : -R);
    return { s, pts: [...arc(BERG.at(s, d), line.at(k.l, k.off), line.at(k.l + R, k.off)), ...line.along(k.l + R + 1, line.length, k.off)] };
  });
  return { d, s0, from: lines[0].s, to: lines[1].s, a: lines[0].pts, b: lines[1].pts };
});

// corners of Horner Landstrasse and Bauerberg (radius 6 and 5), and of Bauerberg and Rennbahnstrasse
const A = (a: number, v: number): P => add(add([18.4, -10.7], H, a), H - Math.PI / 2, v); // a = metres after the stop line, v = metres to the right
const BERG_START = BERG.near(A(21.2, 11));
const hornCorner: P[] = arc(A(10.3, LANES), A(16.9, LANES), BERG.at(BERG_START, HALF));
const farCorner: P[] = arc(BERG.at(BERG_START, -HALF), A(25.7, LANES - 0.6), HORN.at(HORN.near(A(32, 0)), LANES - 1.4));
const JUNCTION: Poly = [A(-2, -4.8), A(-2, LANES), ...hornCorner, ...farCorner, A(40, 3.4), A(40, -6), A(34, -17), A(27, -17), A(17, -18), A(8, -14)];
const CORNER_S = EDGE_S - 4.2; // Bauerberg's right kerb bends into Rennbahnstrasse from here
const cornerY = RENN.near(BERG.at(EDGE_S, HALF - 0.7));
const southCorner: P[] = arc(BERG.at(CORNER_S, HALF - 0.6), RENN.at(cornerY, R_HALF), RENN.at(cornerY + 4.2, R_HALF));
const northCornerS = RENN.near(BERG.at(EDGE_S, -HALF + 0.4));
const northCorner: P[] = arc(BERG.at(CORNER_S, -HALF + 0.4), RENN.at(northCornerS, R_HALF), RENN.at(northCornerS - 4.2, R_HALF));
/** The road is a little narrower at the zebra crossing. */
const taper = (side: 1 | -1) => (s: number) => side * (HALF - (side > 0 ? 0.6 : 0.4) * Math.min(1, Math.max(0, (s - ZEBRA_S + 24) / 14)));
const RIGHT_KERB = BERG.along(BERG_START, CORNER_S, taper(1));
const LEFT_KERB = BERG.along(BERG_START, CORNER_S, taper(-1));

const roads: Poly[] = [
  HORN.strip(0, LINE_S + 4, -LANES, LANES),
  HORN.strip(LINE_S + 34, HORN.length, -LANES + 1.4, LANES - 1.4),
  HORN_BACK.strip(0, HORN_BACK.length, -3.3, 3.3),
  WEG.strip(0, WEG.length, -4, 4),
  JUNCTION,
  [...RIGHT_KERB, ...LEFT_KERB.slice().reverse()],
  [...BERG.along(CORNER_S - 0.2, EDGE_S + 1, HALF - 0.6), ...BERG.along(EDGE_S + 1, CORNER_S - 0.2, -HALF + 0.4)],
  [...southCorner, RENN.at(cornerY + 4.2, 0), BERG.at(EDGE_S + 1, 0), BERG.at(CORNER_S, 0)],
  [...northCorner, RENN.at(northCornerS - 4.2, 0), BERG.at(EDGE_S + 1, 0), BERG.at(CORNER_S, 0)],
  RENN.strip(0, RENN.length, -R_HALF, R_HALF),
  RENN_BACK.strip(0, RENN_BACK.length, -5, 5),
  ...mouths.map((m): Poly => [BERG.at(m.from, m.d * 0.5), ...m.a, ...m.b.slice().reverse(), BERG.at(m.to, m.d * 0.5)]),
];
/** Median of Horner Landstrasse before and after the crossing, and behind the junction. */
const ISLANDS: Poly[] = [
  [A(-60, -5), A(-60, -5.9), A(1.8, -7.8), A(2.4, -6.4), A(1.8, -5)],
  [A(7.2, -5), A(8.6, -5.4), A(8.8, -7.2), A(7.2, -7.8)],
  [A(34, -4.4), A(33.2, -5.6), A(34, -6.6), A(44, -6), A(44, -4.2)],
];

/** Kerb of one side of Bauerberg, left open at the mouths of the side streets. */
const kerbSide = (d: number, first: P[], last: P[]): P[][] => {
  const out: P[][] = [];
  let run = [...first];
  let s = BERG_START;
  for (const m of mouths.filter((q) => q.d === d)) {
    out.push([...run, ...BERG.along(s, m.from, taper(d > 0 ? 1 : -1)), ...m.a]);
    run = m.b.slice().reverse();
    s = m.to;
  }
  return [...out, [...run, ...BERG.along(s, CORNER_S, taper(d > 0 ? 1 : -1)), ...last]];
};
const closed = (q: Poly): P[] => [...q, q[0]] as P[];
const kerbPaths: P[][] = [
  ...kerbSide(HALF, [...HORN.along(0, LINE_S + 2, LANES), ...hornCorner], [...southCorner, ...RENN.along(cornerY + 4.4, RENN.length, R_HALF)]),
  ...kerbSide(-HALF, [...HORN.along(HORN.length, HORN.near(A(32.5, 0)), LANES - 1.4), ...farCorner.slice().reverse()], [...northCorner, ...RENN.along(northCornerS - 4.4, 0, R_HALF)]),
  RENN.along(0, RENN.length, -R_HALF),
  RENN_BACK.along(0, RENN_BACK.length, -5),
  RENN_BACK.along(0, RENN_BACK.length, 5),
  ...ISLANDS.map(closed),
];

// ------------------------------------------------------------------ markings, footpaths

const dashes = (r: ReturnType<typeof road>, s0: number, s1: number, d: number, dash = 3, gap = 6, w = LW): Poly[] => Array.from({ length: Math.floor((s1 - s0 + gap) / (dash + gap)) }, (_, i) => r.strip(s0 + i * (dash + gap), s0 + i * (dash + gap) + dash, d - w / 2, d + w / 2));
/** Short dashes from one point to another. */
const dots = (a: P, b: P, dash = 0.5, gap = 0.4, w = 0.2): Poly[] => {
  const h = Math.atan2(b[1] - a[1], b[0] - a[0]);
  const n = Math.floor((Math.hypot(b[0] - a[0], b[1] - a[1]) + gap) / (dash + gap));
  return Array.from({ length: n }, (_, i): Poly => { const [p, q] = [add(a, h, i * (dash + gap)), add(a, h, i * (dash + gap) + dash)]; const n1 = h + Math.PI / 2; return [add(p, n1, w / 2), add(q, n1, w / 2), add(q, n1, -w / 2), add(p, n1, -w / 2)]; });
};
const lines: Poly[] = [
  ...[-1.6, 1.6].flatMap((d) => [HORN.strip(LINE_S - 22, LINE_S - 0.2, d - LW / 2, d + LW / 2), ...dashes(HORN, 2, LINE_S - 26, d)]),
  ...dashes(HORN_BACK, HORN_BACK.near([12, -19.8]), HORN_BACK.length, 0),
  ...dashes(HORN, HORN.near(A(38, 0)), HORN.length, 0),
  ...dashes(RENN, 3, STOP2_S - 14, 0), RENN.strip(STOP2_S - 9, STOP2_S - 0.2, -LW / 2, LW / 2), ...dashes(RENN, FURT_S + 6, RENN.length, 0),
  ...[-1.7, 1.7].flatMap((d) => dashes(RENN_BACK, 3, RENN_BACK.near([387.2, 308.7]), d)),
];
const stopLines: Poly[] = [
  HORN.strip(LINE_S, LINE_S + 0.5, -LANES + 0.1, LANES - 0.1),
  BERG.strip(BERG_START + 2.6, BERG_START + 3.1, -HALF + 0.1, -0.1),
  RENN.strip(STOP2_S, STOP2_S + 0.5, -R_HALF + 0.1, R_HALF - 0.1),
];
const STRIP: P = [ZEBRA_S + 2.7, ZEBRA_S + 4.7]; // red cycle strip across the mouth
const crossings: Poly[] = [
  ...[3, 6.4].flatMap((a) => dots(A(a, -4.6), A(a, LANES - 0.1))),
  ...[3, 6.4].flatMap((a) => dots(A(a, -14.2), A(a, -8.2))),
  ...[7.4, 10.4].flatMap((v) => dots(A(v > 9 ? 17.2 : 18.2, v), A(25, v))),
  ...STRIP.flatMap((s) => dots(BERG.at(s, -HALF + 0.5), BERG.at(s, HALF - 0.7))),
  ...[-2, 2].flatMap((s) => dots(RENN.at(FURT_S + s, R_HALF - 0.1), RENN.at(FURT_S + s, -R_HALF + 0.1))),
];
const zebra: Poly[] = Array.from({ length: 8 }, (_, i) => BERG.strip(ZEBRA_S - 2.2, ZEBRA_S + 1.8, -3.7 + i, -3.2 + i));
const footpaths: Poly[] = [
  HORN.strip(0, LINE_S + 9, LANES + 0.2, LANES + 4),
  ...[HALF, -HALF].flatMap((d) => {
    const sg = Math.sign(d);
    let s = BERG_START + 2;
    const ms = mouths.filter((m) => m.d === d);
    return [...ms.map((m): Poly => { const q = BERG.strip(s, m.from, d + sg * 0.2, d + sg * 2.8); s = m.to; return q; }), BERG.strip(s, CORNER_S - 1, d + sg * 0.1, d + sg * 2.8)];
  }),
  // path for pedestrians and cyclists along Rennbahnstrasse, on both sides of the mouth
  [BERG.at(STRIP[0], -HALF + 0.2), BERG.at(STRIP[1], -HALF + 0.2), [364.2, 341], [363.4, 358], [364.3, 368], [362.3, 368], [361.4, 358], [361.6, 341]],
  [BERG.at(STRIP[0], HALF - 0.4), [364, 322.4], [366.9, 319.4], [367.2, 315.3], [367.9, 300], [364.4, 300], [361, 314]],
];
const arrows: SpotScene['arrows'] = [-12, -34].flatMap((a) => ([['left', -3.2], ['straight', 0], ['straightRight', 3.2]] as const).map(([kind, v]) => { const p = A(a, v); return { x: p[0], y: p[1], heading: H, kind }; }));

// ------------------------------------------------------------------ signals and signs

const HEAD = { source: '', z: 2.7, top: 3.2, low: true, own: true } as const;
const SOUTHBOUND = RENN.dir(STOP2_S);
const front = (p: P, facing: number, d = 0.2): P => add(p, facing, d);
const signal = (id: string, arm: ArmId, foot: P, facing: number, source: string, extra: Partial<SceneSignal> = {}): SceneSignal => {
  const [x, y] = front(foot, facing);
  return { ...HEAD, id, arm, x, y, facing, foot, source, ...extra };
};
// a few metres beyond the pedestrian crossing, so that the plate can be read from the driver's seat at the stop line
const MAST = A(7.6, LANES + 0.6);
const armHead = A(7.6, 1.2);
// also beyond the crossing: a car that stops here still stands at an angle and could not see a head right beside the line
const LIGHT2: P[] = [RENN.at(FURT_S + 3, R_HALF + 0.7), RENN.at(FURT_S + 3, -R_HALF - 0.7)];
const ASSUMED = 'video: there is a light in the turn, its exact place is not visible; assumed: at the signalled crossing of OpenStreetMap';
const signals: SceneSignal[] = [
  signal('S-mast', 'S', MAST, H + Math.PI, 'video: mast on the right with a low head; assumed: exact position and heights', { top: 5.9 }),
  signal('S-arm', 'S', MAST, H + Math.PI, 'video: head on the arm over the lanes; assumed: exact position', { x: armHead[0], y: armHead[1], z: 5.2, top: 5.9, low: false, own: false }),
  signal('W-kerb', 'W', LIGHT2[0], SOUTHBOUND + Math.PI, ASSUMED),
  signal('W-median', 'W', LIGHT2[1], SOUTHBOUND + Math.PI, ASSUMED),
];
/** The plate hangs to the right of the red lamp (seen by the driver), on the same mast. */
const PLATE = add(front(MAST, H + Math.PI, 0.24), H - Math.PI / 2, 0.54);
const sign = (kind: SceneSign['kind'], p: P, facing: number, z: number, source: string, extra: Partial<SceneSign> = {}): SceneSign => ({ kind, x: p[0], y: p[1], facing, z, source: `${source}; assumed: exact position`, post: true, ...extra });
const facingAt = (s: number) => BERG.dir(s) + Math.PI;
const GIVE_WAY = BERG.at(EDGE_S - 1.7, HALF + 0.5);
const signs: SceneSign[] = [
  sign('s306', front(MAST, H + Math.PI, 0.2), H + Math.PI, 3.8, 'video: priority road above the head', { post: undefined }),
  sign('s720', PLATE, H + Math.PI, 3.07, 'video: green arrow plate right of the red lamp', { post: undefined, scale: 1.3 }),
  sign('s222', A(35, -5.4), H + Math.PI, 1.6, 'OpenStreetMap and video: median with a keep right sign'),
  sign('s222', A(8, -6.4), H, 1.6, 'the same for the other direction'),
  sign('s2742', BERG.at(ZEBRA_S - 17, HALF + 0.7), facingAt(ZEBRA_S - 17), 2.5, 'video: end of the 30 zone'),
  ...[1, -1].map((side) => sign('s350', BERG.at(ZEBRA_S - 2.6, side * (HALF + 0.5)), facingAt(ZEBRA_S), 2.5, 'video: zebra crossing sign on both sides')),
  sign('s205', GIVE_WAY, facingAt(EDGE_S), 2.75, 'video: give way on the right corner, blue "right only" below it', { plate: 's209' }),
];

// ------------------------------------------------------------------ trees, lamps and buildings (OpenStreetMap)

// [x, y, crown diameter]; crowns without a size in OpenStreetMap are drawn 7 m wide
const TREES: [number, number, number][] = [
  [62, 101.4, 13], [67.9, 113.1, 3], [73.5, 121.5, 3], [80.4, 130.9, 3], [85.9, 138.8, 3], [99.5, 153.8, 5], [88.6, 173.7, 10], [49, 104.4, 12], [36.6, 112.8, 12], [50.6, 84.9, 3], [95.3, 188.3, 10],
  [108.9, 134.9, 7], [114.9, 123.2, 7], [108.6, 125.1, 7], [130.4, 148.4, 7], [136.6, 150.7, 7], [134.4, 135.6, 7], [143.9, 153.7, 7], [134.8, 184.5, 4], [162.1, 184.5, 9], [149.9, 201.1, 9], [180, 231.2, 10],
  [160, 262.1, 9], [172.8, 260.9, 8], [183.5, 260.4, 7], [181.8, 269.3, 8], [192.2, 253.9, 3], [194.5, 268.3, 8], [211.3, 270.1, 10], [263, 304.3, 12], [275.3, 298.6, 9], [281, 302.3, 7], [287.6, 305.2, 8],
  [298.2, 319.5, 9], [310.1, 323.3, 9], [325.5, 326.8, 8], [337.9, 329.9, 8], [354, 345.6, 12], [353.3, 354.3, 11],
  [377.4, 330.5, 2.5], [381, 334.6, 2.5], [381.4, 339.3, 2.5], [376.5, 343.2, 2.5], [384.5, 347.5, 2.5], [376.8, 351, 2.5], [380.6, 356.1, 2.5], [376.5, 361.4, 2.5], [400.1, 315.2, 9], [405.3, 319.6, 3],
  // park and trees on the right: along the footpath, places assumed
  ...[118, 129, 140, 151, 163, 174, 186, 198, 210, 222].flatMap((s, i): [number, number, number][] => [[...BERG.at(s, 12 + (i % 3) * 2.2), 8], [...BERG.at(s + 5, 23 + (i % 2) * 4), 9]]),
  ...[262, 276, 291, 305, 319, 334, 349, 364, 379, 394, 409].flatMap((s, i): [number, number, number][] => [[...BERG.at(s, 9.5 + (i % 3) * 1.6), 7], [...BERG.at(s + 6, 19 + (i % 2) * 4), 9]]),
  ...[442, 453, 464, 475, 486].map((s, i): [number, number, number] => [...BERG.at(s, 11 + (i % 2) * 3), 7]),
];
/** Trees that would stand on the asphalt (its kerbs are assumed) are moved to just behind the kerb. */
const besideRoad = ([x, y, d]: [number, number, number]): [number, number, number] => {
  const s = BERG.near([x, y]);
  const m = BERG.at(s, 0);
  if (s < BERG_START || Math.hypot(x - m[0], y - m[1]) >= 5.4) return [x, y, d];
  const right = (x - m[0]) * Math.sin(BERG.dir(s)) - (y - m[1]) * Math.cos(BERG.dir(s)) > 0;
  return [...BERG.at(s, right ? 5.4 : -5.4), d];
};
const LAMPS: P[] = [[2.4, 18.5], [85.4, 135.6], [115.9, 178.2], [157.3, 222.7], [186.5, 251.3], [232, 286.2], [378, 361.6], [370.8, 273.9]];
const YELLOW: Facade = { wall: '#b9a680', brick: true };
const DARK_RED: Facade = { wall: '#6d463d', brick: true };
const RED: Facade = { wall: '#8a5f52', brick: true, balcony: '#d9d3c8' };
const TOWER: Facade = { wall: '#d9d6cf', balcony: '#a8322b' };
const LOW: Facade = { wall: '#cfcac0', fascia: '#a8322b' };
const PLAIN: Facade = { wall: '#c4beb3' };
const building = (h: number, facade: Facade, ...poly: P[]): SceneBlock => ({ kind: 'building', poly, h, facade });
const blocks: SceneBlock[] = [
  // far right corner of the first junction and the left side of Bauerberg
  building(12.6, YELLOW, [-18, 31.9], [-13.4, 29.9], [-10.2, 36.8], [-0.4, 32.2], [1.8, 31.2], [-0.8, 28.1], [-2.4, 28.1], [-6.3, 19.4], [-8.5, 20.4], [-10.3, 16.5], [-22.4, 21.8]),
  building(15.6, YELLOW, [6.7, 41.9], [1.2, 31.4], [-7.8, 35.7], [-2, 47.4]),
  building(15.6, YELLOW, [-2, 47.4], [5.4, 58.5], [12.9, 52.4], [6.7, 41.9]),
  building(15.6, YELLOW, [26.3, 62.7], [16.6, 49.7], [8.6, 55.6], [18.3, 68.6]),
  building(15.6, YELLOW, [18.3, 68.6], [28, 81.7], [35.9, 75.8], [26.3, 62.7]),
  building(3.6, PLAIN, [-39.2, 29.2], [-35.2, 38.5], [-20.6, 32.1], [-24.6, 22.8]),
  // near right corner
  building(15.6, DARK_RED, [35.4, 10.3], [40.8, 7.2], [32, -6.9], [15.8, 3.5], [15.7, 5.9], [23.4, 17.8]),
  building(15.6, DARK_RED, [52.5, -19.8], [32, -6.9], [40.8, 7.2], [59.7, -9.6]),
  building(15.6, DARK_RED, [63.8, -27], [52.5, -19.8], [59.7, -9.6], [70.9, -18.2]),
  building(3.6, PLAIN, [78.2, -35.7], [63.8, -27], [70.9, -18.2], [84, -26.4]),
  building(3.6, PLAIN, [23.4, 17.8], [32.8, 32.5], [44.1, 24.7], [35.4, 10.3]),
  building(15.6, RED, [34.7, 35.3], [49.8, 55.7], [59.2, 48.7], [44.2, 28.3]),
  building(6.4, PLAIN, [93, 110.3], [104.7, 101.7], [119.3, 88.7], [109.2, 75], [80.7, 93.5]),
  // south of Horner Landstrasse
  building(12.6, RED, [20.5, -38.3], [36.9, -48], [26.6, -65.4], [10.2, -55.7]),
  building(12.6, RED, [20.5, -38.3], [15.2, -47.2], [1.5, -39.1], [6.8, -30.2]),
  building(18.6, PLAIN, [6.8, -30.2], [-3.1, -46.2], [-15.9, -36.9], [-3.6, -24.3]),
  building(12.6, RED, [-42.1, -15.3], [-30.1, -22.3], [-22.3, -12.8], [-36, -4.9]),
  // left, in the middle
  building(12.6, RED, [72.7, 173.7], [83, 147.5], [73, 143.5], [62.7, 169.8]),
  building(12.6, RED, [143.3, 219], [133.2, 207.5], [128.8, 211], [110.4, 188.9], [104.6, 190.9], [97.1, 197.9], [84.3, 218.3], [94, 223.4], [107.8, 203.7], [125.4, 223.9], [130.6, 221.5], [135.2, 226.5]),
  building(12.6, RED, [135.2, 226.5], [145.6, 237.7], [153.6, 230.3], [143.3, 219]),
  building(12.6, RED, [145.6, 237.7], [152, 243.9], [143.9, 245.7], [144.4, 256.3], [161, 254.4], [171.3, 244.8], [164.5, 237.7], [153.6, 230.3]),
  building(12.6, RED, [222.7, 304.7], [193.4, 281.9], [200.2, 273.2], [229.5, 295.9]),
  building(12.6, RED, [227.9, 308.7], [236.6, 313.6], [244.1, 304], [230.4, 294.8]),
  // right: kindergarten and school
  building(3.6, PLAIN, [188, 210.2], [172.2, 194.6], [195.1, 179.8], [209.6, 183.9], [191.9, 195.4], [207.7, 209.3], [220.2, 217.2], [210.7, 228]),
  building(3.6, PLAIN, [259.1, 279], [288.6, 280.8], [289.7, 265.3], [260.1, 262.9]),
  // near the end, left: the tall one and the low one (the outline of the low one is assumed)
  building(27, TOWER, [317.5, 370.7], [318.6, 357.2], [325.4, 357.7], [327, 336.6], [338.8, 337.5], [337.2, 358.7], [345, 359.3], [343.9, 372.8]),
  building(3.4, LOW, [341.5, 332.6], [351.8, 334.4], [350.4, 342.6], [340.1, 340.8]),
  // beyond Rennbahnstrasse
  building(12.6, RED, [411, 257.6], [409.8, 272.4], [398.9, 271.7], [400, 256.9]),
  building(12.6, RED, [418.8, 296.5], [404.2, 295.2], [405.2, 284.1], [419.8, 285.4]),
];

// ------------------------------------------------------------------ paths

const D = (de: string, en: string) => ({ de, en });
const LANE_V = 3.2; // middle of the right lane before the light
const BERG_LANE = 2; // in Bauerberg where nobody parks
const PAST_PARKED = 0.5; // beside parked cars: 1.1 m between the doors
const PARK_D = 3.4;
const EXIT_LANE = 1.8;
const RENN_LANE = 1.6;

/** A right turn between two straight lines (steering builds up and goes back over `ramp` metres), from the first line's point p on. */
function turnRight(p: P, h0: number, q: P, h1: number, radius: number, ramp: number): P[] {
  const k = 1 / radius;
  const hold = (Math.abs(Math.atan2(Math.sin(h1 - h0), Math.cos(h1 - h0))) - k * ramp) / k;
  let [x, y, h] = [0, 0, h0];
  const rel: P[] = [];
  for (const [len, k0, k1] of [[ramp, 0, k], [hold, k, k], [ramp, k, 0]]) {
    const n = Math.round(len / 0.25);
    for (let i = 0; i < n; i++) {
      const dh = ((k0 + ((k1 - k0) * (i + 0.5)) / n) * len) / n;
      h -= dh / 2;
      x += (Math.cos(h) * len) / n;
      y += (Math.sin(h) * len) / n;
      h -= dh / 2;
      rel.push([x, y]);
    }
  }
  // slide the start along the first line until the end lies on the second one
  const n1: P = [-Math.sin(h1), Math.cos(h1)];
  const t = ((q[0] - p[0] - x) * n1[0] + (q[1] - p[1] - y) * n1[1]) / (Math.cos(h0) * n1[0] + Math.sin(h0) * n1[1]);
  const s = add(p, h0, t);
  return [s, ...rel.map(([a, b]): P => [s[0] + a, s[1] + b])];
}
const ease = (s: number, a: number, b: number) => { const u = Math.min(1, Math.max(0, (s - a) / (b - a))); return u * u * (3 - 2 * u); };
const TURN1 = turnRight(A(0, LANE_V), H, BERG.at(BERG_START + 6, BERG_LANE), BERG.dir(BERG_START + 6), 7, 3);
const EXIT_FROM = ZEBRA_S + 1;
const TURN2 = turnRight(BERG.at(EXIT_FROM, EXIT_LANE), BERG.dir(EXIT_FROM), RENN.at(STOP2_S + 2, RENN_LANE), SOUTHBOUND, 6, 2.2);
/** Distance from the middle of the road: the right lane, but closer to the middle beside the parked cars. */
const laneD = (s: number) => BERG_LANE + (PAST_PARKED - BERG_LANE) * ease(s, BERG_START + 14, BERG_START + 38) + (EXIT_LANE - PAST_PARKED) * ease(s, ZEBRA_S - 38, ZEBRA_S - 14);
const LEARNER: PathPoint[] = [
  ...HORN.along(LINE_S - 58, LINE_S, LANE_V), ...TURN1,
  ...BERG.along(BERG.near(TURN1[TURN1.length - 1]) + 1, EXIT_FROM, laneD, 1), ...TURN2,
  ...RENN.along(RENN.near(TURN2[TURN2.length - 1]) + 1, RENN.length, RENN_LANE),
];
const cumOf = (path: readonly PathPoint[]) => path.slice(1).reduce<number[]>((c, q, i) => [...c, c[i] + Math.hypot(q[0] - path[i][0], q[1] - path[i][1])], [0]);
/** Metres along a path at the place nearest to p. */
const pathS = (path: readonly PathPoint[], p: P): number => {
  const cum = cumOf(path);
  let best = [Infinity, 0];
  for (let i = 1; i < path.length; i++) {
    const [a, l] = [path[i - 1], cum[i] - cum[i - 1]];
    const e: P = [(path[i][0] - a[0]) / l, (path[i][1] - a[1]) / l];
    const u = Math.min(l, Math.max(0, (p[0] - a[0]) * e[0] + (p[1] - a[1]) * e[1]));
    const gap = Math.hypot(a[0] + e[0] * u - p[0], a[1] + e[1] * u - p[1]);
    if (gap < best[0]) best = [gap, cum[i - 1] + u];
  }
  return best[1];
};
const NOSE = 2.2; // centre to bumper
const S_LINE = pathS(LEARNER, A(0, LANE_V)) - NOSE - 0.7; // full stop at the first line
const S_ZEBRA = pathS(LEARNER, BERG.at(ZEBRA_S - 2.2, EXIT_LANE)) - NOSE - 1.2; // waiting for a pedestrian
const S_EDGE = pathS(LEARNER, BERG.at(EDGE_S, EXIT_LANE)) - NOSE - 0.5; // looking into Rennbahnstrasse
const STOP2_GAP = 1.6; // the car still stands at an angle there, so one front corner is ahead of the middle
const S_STOP2 = pathS(LEARNER, RENN.at(STOP2_S, RENN_LANE)) - NOSE - STOP2_GAP; // at the second line

/**
 * Keyframes from a speed profile: [time, m/s] knots with straight lines between them. At time `t` (one of the knots) the car is `s` metres along
 * its path. `skips` = parts that are not shown: at that knot the car goes on at the place `to`; the keyframes count only the metres really driven.
 */
function drive(knots: P[], t: number, s: number, cuts: { t: number; to: number }[] = []): Pick<CarSpec, 'keys' | 'skips'> {
  const dist: P[] = [[knots[0][0], 0]];
  for (let i = 1; i < knots.length; i++) {
    const [[t0, v0], [t1, v1]] = [knots[i - 1], knots[i]];
    const n = Math.max(1, Math.ceil((t1 - t0) / 0.3));
    const base = dist[dist.length - 1][1];
    for (let k = 1; k <= n; k++) {
      const u = ((t1 - t0) * k) / n;
      dist.push([t0 + u, base + v0 * u + ((v1 - v0) * u * u) / (2 * (t1 - t0))]);
    }
  }
  const at = (x: number) => dist.find((q) => Math.abs(q[0] - x) < 1e-6)![1];
  const zero = s - at(t);
  let gone = 0;
  const skips = cuts.map((c) => { const metres = c.to - (at(c.t) + zero + gone); gone += metres; return { t: c.t, metres }; });
  return { keys: dist.map(([x, d]): Keyframe => [x, d + zero]), ...(skips.length ? { skips } : {}) };
}
/** Metres driven between two knots of a speed profile. */
const metres = (knots: P[], from: number, to: number) => knots.slice(1).reduce((s, [t1, v1], i) => { const [t0, v0] = knots[i]; return t0 >= from - 1e-6 && t1 <= to + 1e-6 ? s + ((v0 + v1) / 2) * (t1 - t0) : s; }, 0);

// ------------------------------------------------------------------ others on the road

const parkedAt = (right: boolean, list: [number, CarColour, 'van'?][]): CarSpec[] => list.map(([s, colour, vehicle]) => {
  const d = right ? PARK_D : -PARK_D;
  return { id: `${right ? 'r' : 'l'}${s}`, role: 'traffic', parked: true, colour, vehicle, arm: 'N', path: [BERG.at(s, d), BERG.at(s + (right ? 1 : -1), d)], keys: [[0, 0]] };
});
const PARKED: CarSpec[] = [
  ...parkedAt(true, [[62, 'gray'], [68.4, 'navy'], [75, 'slate'], [88, 'bordeaux'], [94.5, 'gray', 'van'], [101, 'blue'], [135, 'gray'], [142, 'sand'], [205, 'slate'], [211.4, 'gray'], [217.8, 'navy'], [224.4, 'gray', 'van'], [264, 'green'], [270.5, 'slate'], [277, 'gray'], [289, 'blue'], [462, 'gray'], [468.6, 'navy']]),
  ...parkedAt(false, [[56, 'slate'], [63, 'sand'], [70, 'gray'], [83, 'blue'], [89.5, 'slate'], [134, 'gray'], [141, 'green'], [219, 'gray'], [226, 'bordeaux'], [233, 'slate'], [247, 'gray'], [254, 'blue'], [261, 'gray', 'van'], [274, 'navy'], [448, 'slate'], [454.6, 'gray'], [461.4, 'sand']]),
];
const near = (from: number, to: number) => PARKED.filter((c) => { const s = Number(c.id.slice(1)); return s >= from && s <= to; });
/** A car that waits at the first light in the middle lane. */
const waiting: CarSpec = { id: 'wait', role: 'traffic', colour: 'sand', arm: 'S', path: [A(-3.2, 0), A(10, 0)], keys: [[0, 0]] };
const walk = (id: string, colour: CarColour, from: P, to: P, start: number, speed = 1.4): CarSpec => ({
  id, role: 'traffic', vehicle: 'pedestrian', colour, arm: 'E', path: [from, to], keys: [[start, 0], [start + Math.hypot(to[0] - from[0], to[1] - from[1]) / speed, Math.hypot(to[0] - from[0], to[1] - from[1])]],
});

// 'ns' = the light of Horner Landstrasse, 'we' = the light in the last turn
const RED_ALL: PhaseKey[] = [{ t: 0, ns: 'red', we: 'red' }];

const clip1: ClipSpec = {
  id: 'mistake-1',
  label: D('Fehler 1', 'Mistake 1'),
  duration: 15.4,
  phases: RED_ALL,
  cars: [
    {
      id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: LEARNER,
      ...drive([[-1, 9], [1, 9], [4.4, 3], [5.6, 3], [11.6, 3], [14.8, 7.5], [17, 7.5]], 5.6, S_LINE + 0.7),
      indicators: [{ from: 0, to: 13.4, side: 'right' }],
    },
    waiting, ...near(0, 145),
  ],
  captions: [
    { t: 0, text: D('Die Ampel ist rot. Rechts neben der roten Lampe hängt ein Schild: der Grünpfeil.', 'The light is red. To the right of the red lamp there is a plate: the green arrow.') },
    { t: 3.2, text: D('Du bremst nur und hältst nicht an.', 'You only slow down and do not stop.') },
    { t: 5.6, text: D('Du rollst bei Rot über die Haltlinie. Das ist ein Fehler, auch mit Grünpfeil.', 'You roll over the stop line at red. That is a mistake, even with the green arrow.') },
    { t: 9, text: D('Der Grünpfeil ist kein grünes Licht. Erst musst du an der Haltlinie ganz anhalten.', 'The green arrow plate is not a green light. First you must come to a full stop at the stop line.') },
    { t: 12.4, text: D('Danach darfst du vorsichtig rechts abbiegen, wenn alles frei ist.', 'After that you may carefully turn right if everything is clear.') },
  ],
};

const ROLL2: P[] = [[-1, 8], [1, 8], [5.4, 2.6], [6.2, 2.6], [8, 0], [9.8, 0], [11.5, 3]];
/** Seconds at 3 m/s from the edge until the front is a metre past the second line, then the instructor brakes. */
const BRAKE_AT = 11.5 + (S_STOP2 + STOP2_GAP + 1 - S_EDGE - 2.55 - 1.65) / 3;
const clip2: ClipSpec = {
  id: 'mistake-2',
  label: D('Fehler 2', 'Mistake 2'),
  duration: 17,
  phases: RED_ALL,
  glances: [{ from: 6.3, to: 7.9, yaw: 55, ease: 0.5 }, { from: 8, to: 9.6, yaw: -50, ease: 0.5 }],
  cars: [
    {
      id: 'learner', role: 'learner', colour: 'red', arm: 'W', path: LEARNER,
      ...drive([...ROLL2, [BRAKE_AT, 3], [BRAKE_AT + 1.1, 0], [18, 0]], 8, S_EDGE),
      indicators: [{ from: 2.4, to: 17, side: 'right' }],
    },
    walk('ped2', 'navy', RENN.at(FURT_S, -R_HALF - 1.6), RENN.at(FURT_S, -R_HALF + 0.9), 11.2, 1.2),
    ...near(440, 500),
  ],
  captions: [
    { t: 0, text: D('Kurz vor dem Ende vom Bauerberg. Am Zebrastreifen ist niemand.', 'Shortly before the end of Bauerberg. Nobody is at the zebra crossing.') },
    { t: 2.8, text: D('Hier musst du Vorfahrt gewähren und darfst nur nach rechts.', 'Here you must give way and may only turn right.') },
    { t: 6, text: D('Du schaust nach links und rechts. Niemand kommt. Bis hier ist alles richtig.', 'You look left and right. Nobody is coming. So far everything is right.') },
    { t: 9.8, text: D('Beim Abbiegen übersiehst du aber die Ampel. Sie ist rot.', 'But while turning you miss the light. It is red.') },
    { t: 12.7, text: D('Rot! Der Fahrlehrer bremst für dich. Über Rot beendet die Prüfung sofort.', 'Red! The instructor brakes for you. Running a red light ends the exam at once.') },
  ],
};

// the right way: three parts of the drive, two stretches of Bauerberg are left out (and the viewer is told so)
const CUT1 = 17.4;
const CUT2 = 24.8;
const STOP_Z = 32.2; // stands before the zebra crossing
const GO_Z = 35.4;
const FULL: P[] = [
  [-1, 9], [0.2, 9], [4, 0.7], [4.6, 0], [7.7, 0], [8.6, 1.6], [11, 1.6], [12.8, 3.7], [16.4, 3.9], [CUT1, 5.5], [CUT1 + 1.5, 8], [CUT2, 8], [26, 8], [STOP_Z, 0], [GO_Z, 0], [37.4, 2.6],
];
/** From the zebra crossing to a crawl at the edge, then round the corner to the second line. */
const CRAWL = 37.4 + (S_EDGE - S_ZEBRA - 0.5 * 1.6 * 2.6 - 0.5 * 1.6 * 3.5) / 2.6;
const TURN_T = CRAWL + 2.8;
const HOLD2 = TURN_T + 1 + (S_STOP2 - S_EDGE - 1.2 * 0.9 - 0.5 * 2.7 - 0.5 * 1.8 * 1.6) / 1.8;
const STAND2 = HOLD2 + 1.6;
const GREEN2 = STAND2 + 2.6;
FULL.push([CRAWL, 2.6], [CRAWL + 1.6, 0.9], [TURN_T, 0.9], [TURN_T + 1, 1.8], [HOLD2, 1.8], [STAND2, 0], [GREEN2 + 0.5, 0], [GREEN2 + 4.5, 7], [GREEN2 + 6, 7]);
const RED_CAR: PathPoint[] = RENN.along(4, RENN.length, -RENN_LANE);
const S_RED_CAR = pathS(RED_CAR, RENN.at(STOP2_S, -RENN_LANE)) - NOSE - 0.8;
const WEG_CAR: PathPoint[] = [...WEG.along(0, WEG.length - 9, 1.9), ...BERG.along(BERG.near([0, 0.2]) + 9, BERG.near([0, 0.2]) + (CUT1 - 6.4) * 8, (s) => BERG_LANE + (PAST_PARKED - BERG_LANE) * ease(s, BERG_START + 14, BERG_START + 38))];
const S_WEG_CAR = pathS(WEG_CAR, [0, 0.2]); // in the middle of the junction 6.4 s after the start, at a steady 29 km/h
const wheels = BERG.along(STRIP[0] + 1, STRIP[0] + 1.02, 0)[0];
const across = BERG.dir(ZEBRA_S) - Math.PI / 2;
const BIKE: PathPoint[] = [[362.4, 366], [362.4, 356], [362.8, 342], [...add(wheels, across, -5.5), 2], add(wheels, across, 0), [...add(wheels, across, 4.6), 2], [363.4, 316], [365.4, 302]];
const S_BIKE = pathS(BIKE, wheels);
const T_BIKE = GO_Z - 0.6; // in the middle of the mouth
const PED_MID = STOP_Z + 1; // the pedestrian is in the middle of the road

const clip3: ClipSpec = {
  id: 'right',
  label: D('Richtig', 'Right'),
  duration: Math.round((GREEN2 + 3.6) * 10) / 10,
  phases: [{ t: 0, ns: 'red', we: 'red' }, { t: GREEN2 - 1, ns: 'red', we: 'redYellow' }, { t: GREEN2, ns: 'red', we: 'green' }],
  glances: [
    { from: 7.9, to: 10.1, yaw: 60, ease: 0.5 }, { from: 10.5, to: 11.8, yaw: -45, ease: 0.4, kind: 'shoulder' },
    { from: 19.4, to: 21.2, yaw: -45, ease: 0.6 },
    { from: CRAWL - 0.2, to: TURN_T - 0.1, yaw: 55, ease: 0.6 },
  ],
  cars: [
    {
      id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: LEARNER,
      ...drive(FULL, 4.6, S_LINE, [{ t: CUT1, to: pathS(LEARNER, BERG.at(BERG.near([139.9, 196]), 1)) - 38 }, { t: CUT2, to: S_ZEBRA - metres(FULL, CUT2, STOP_Z) }]),
      indicators: [{ from: 0, to: 17.1, side: 'right' }, { from: 29, to: GREEN2 + 3, side: 'right' }],
    },
    waiting,
    { id: 'left', role: 'traffic', colour: 'blue', arm: 'E', path: WEG_CAR, keys: [[-1, S_WEG_CAR - 7.4 * 8], [CUT1, 'end']] },
    walk('ped1', 'bordeaux', BERG.at(ZEBRA_S - 0.4, -9), BERG.at(ZEBRA_S - 0.4, 8), PED_MID - 9 / 1.5, 1.5),
    { id: 'bike', role: 'traffic', vehicle: 'cyclist', colour: 'green', arm: 'E', path: BIKE, keys: [[T_BIKE - S_BIKE / 4.2, 0], [T_BIKE + (cumOf(BIKE)[BIKE.length - 1] - S_BIKE) / 4.2, 'end']] },
    { id: 'right-of-way', role: 'traffic', colour: 'slate', arm: 'W', path: RED_CAR, ...drive([[0, 0], [TURN_T - 9.6, 0], [TURN_T - 4, 10], [TURN_T - 3.7, 10], [TURN_T + 0.4, 1.2], [TURN_T + 1.5, 0], [GREEN2 + 0.4, 0], [GREEN2 + 4.8, 7.5], [GREEN2 + 7, 7.5]], TURN_T + 1.5, S_RED_CAR) },
    walk('ped2', 'navy', RENN.at(FURT_S, -R_HALF - 1.4), RENN.at(FURT_S, R_HALF + 1.2), GREEN2 - 7.6, 1.45),
    ...near(0, 145), ...near(200, 300), ...near(440, 500),
  ],
  captions: [
    { t: 0, text: D('Rot mit Grünpfeil. Du willst rechts abbiegen und bremst bis zum Stillstand.', 'Red with a green arrow plate. You want to turn right and brake to a standstill.') },
    { t: 4, text: D('Du hältst ganz an der Haltlinie an, etwa drei Sekunden.', 'You come to a full stop at the stop line, for about three seconds.') },
    { t: 7.4, text: D('Dann rollst du langsam vor und schaust nach links.', 'Then you roll forward slowly and look left.') },
    { t: 10.2, text: D('Schulterblick nach rechts: kein Radfahrer, kein Fußgänger. Du biegst ab.', 'Shoulder check to the right: no cyclist, no pedestrian. You turn.') },
    { t: 13.6, text: D('Im Bauerberg gilt 30. Gleich überspringen wir ein Stück der Straße.', 'The limit in Bauerberg is 30. We are about to skip a part of the street.') },
    { t: CUT1, text: D('Halte genug Abstand zu den parkenden Autos. Rechts endet gleich eine Einbahnstraße.', 'Keep enough distance from the parked cars. A one-way street ends on the right just ahead.') },
    { t: 21.2, text: D('Von dort können Autos und Radfahrer kommen. Du schaust nach rechts: alles frei.', 'Cars and cyclists can come from there. You look right: all clear.') },
    { t: CUT2, text: D('Wieder ein Stück weiter: Die 30-Zone endet und der Zebrastreifen kommt.', 'Another part further on: the 30 zone ends and the zebra crossing comes.') },
    { t: 28.6, text: D('Jemand will über die Straße. Du hältst vor dem Zebrastreifen an.', 'Someone wants to cross the street. You stop before the zebra crossing.') },
    { t: 32.4, text: D('Du lässt auch den Radfahrer auf dem roten Streifen durch.', 'You also let the cyclist on the red strip pass.') },
    { t: GO_Z, text: D('Vorfahrt gewähren, nur nach rechts. Du lässt das Auto von links fahren.', 'Give way, right turn only. You let the car from the left go.') },
    { t: TURN_T - 0.2, text: D('Die Ampel kommt erst jetzt, beim Abbiegen. Rot: Du hältst an der Haltlinie.', 'The light only comes now, while you turn. Red: you stop at the stop line.') },
    { t: GREEN2, text: D('Grün. Jetzt fährst du weiter.', 'Green. Now you drive on.') },
  ],
};

const LIGHT = signals[2];
export const HAMBURG_BAUERBERG: SpotScene = {
  id: 'hamburg-bauerberg',
  topView: [-46, -400, 460, 460],
  follow: [64, 48],
  wide: true,
  roads,
  cuts: [],
  islands: ISLANDS,
  lines,
  highlight: { x: LIGHT.x, y: LIGHT.y, r: 2.6 }, // the light in the last turn
  stopLines,
  crossings,
  zebra,
  kerbPaths,
  cycle: [BERG.strip(STRIP[0], STRIP[1], -HALF + 0.2, HALF - 0.4)],
  footpaths,
  arrows,
  busMarks: [],
  signals,
  signs,
  trees: TREES.map(besideRoad).map(([x, y, d]) => ({ x, y, r: d * 0.42, broad: true })),
  woods: TREES.map(besideRoad).map(([x, y, d]) => ({ x, y, h: Math.max(d * 0.75, 3), broad: true, bush: false })),
  blocks,
  lamps: LAMPS.map(([x, y]) => { const r = x > 365 ? RENN : BERG; const m = r.at(r.near([x, y]), 0); return { x, y, arm: Math.atan2(m[1] - y, m[0] - x) }; }),
  pylons: [],
  stops: {
    S: { p: A(0, LANE_V), n: [Math.cos(H), Math.sin(H)] },
    N: { p: BERG.at(BERG_START + 3.1, -BERG_LANE), n: [-Math.cos(BERG.dir(BERG_START)), -Math.sin(BERG.dir(BERG_START))] },
    W: { p: RENN.at(STOP2_S, RENN_LANE), n: [Math.cos(SOUTHBOUND), Math.sin(SOUTHBOUND)] },
    E: { p: PACHTHOF.at(PACHTHOF.length - 6, 0), n: [Math.cos(PACHTHOF.dir(PACHTHOF.length - 6)), Math.sin(PACHTHOF.dir(PACHTHOF.length - 6))] },
  },
  clips: [clip1, clip2, clip3],
  credit: { before: D('Stand der Strecke: März 2026. ', 'Route as of March 2026. '), link: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' },
};
