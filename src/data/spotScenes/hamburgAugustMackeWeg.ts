/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { CarColour, CarSpec, ClipSpec, Keyframe, PathPoint, PhaseKey, Poly, SceneBlock, SceneSign, SceneSignal, SpotScene } from './types';

// August-Macke-Weg (30 zone) ends in a T junction at Havighorster Redder in Muemmelmannsberg. Metres: x = east, y = north, origin = the
// spot's map point (53.52720 N, 10.14197 E), about 25 m south of the main road. The learner drives north and turns right (east).
// From OpenStreetMap: the course of both roads, the 6 m width of August-Macke-Weg, the footpath along the south side of the main road, the
// street trees with their crown sizes, the buildings and the place of the pedestrian light (x = 54.7).
// From photos of the site: which signs stand on the right in August-Macke-Weg (end of the zone first, then give way), the dashed line
// along the junction mouth, the dashed centre line, the hedge and the parked cars.
// From an instructor's video (February 2026): the 30 sign on the right in the grass just after the corner, beside the first street tree,
// with a white plate "werktags 6-22h" below it; the pedestrian light with one mast on the right kerb (a low head and a head on an arm over
// the lane), a mast on the left side, the stop line, the dashed crossing and a hatched area at the left kerb; parked cars on the right
// after the light; the 50 sign about 75 m after the light (estimated, so about x = 130).
// Assumed: every exact sign and mast position and height, what hangs on the left mast, kerb radii, the width of the main road, the parking
// strips, dash lengths, the shape of the hatched area and the place of each parked car. Max-Klinger-Strasse, which joins from the north at
// x = 120, is not drawn. Not a survey: the real signs on site apply.

type P = [number, number];

// ------------------------------------------------------------------ roads

const W_KERB = -5.1; // August-Macke-Weg: centre line x = -2.1, 6 m wide
const E_KERB = 0.9;
const S_KERB = 24.7; // Havighorster Redder: centre line y = 28.1
const MID = 28.1;
const N_KERB = 31.5;
const BAY = 33.5; // parking strip on the far side
const R = 6; // corner radius
const SOUTH = -90;
const FAR = 170;
// pedestrian light: the crossing runs from CROSS_W to CROSS_E, a stop line on each side
const CROSS_W = 52.7;
const CROSS_E = 56.7;
const STOP_W = 50.7;
const STOP_E = 58.7;

const LW = 0.14; // marking width
const arc = (cx: number, cy: number, from: number, to: number, n = 10): P[] =>
  Array.from({ length: n + 1 }, (_, i) => { const a = from + ((to - from) * i) / n; return [cx + Math.cos(a) * R, cy + Math.sin(a) * R]; });
/** Dashes along the x axis at height y. */
const dashedX = (x0: number, x1: number, y: number, dash: number, gap: number): Poly[] => {
  const out: Poly[] = [];
  for (let x = x0; x + dash <= x1 + 1e-6; x += dash + gap) out.push([[x, y - LW / 2], [x + dash, y - LW / 2], [x + dash, y + LW / 2], [x, y + LW / 2]]);
  return out;
};

/** Dashes across the main road (along y) at x. */
const dashedY = (y0: number, y1: number, x: number, dash: number, gap: number): Poly[] => {
  const out: Poly[] = [];
  for (let y = y0; y + dash <= y1 + 1e-6; y += dash + gap) out.push([[x - LW / 2, y], [x + LW / 2, y], [x + LW / 2, y + dash], [x - LW / 2, y + dash]]);
  return out;
};

const eastCorner = arc(E_KERB + R, S_KERB - R, Math.PI, Math.PI / 2); // from August-Macke-Weg round to the east
const westCorner = arc(W_KERB - R, S_KERB - R, 0, Math.PI / 2);
const northKerb: P[] = [[-FAR, N_KERB], [-36, N_KERB], [-34.5, BAY], [50.4, BAY], [51.9, N_KERB], [FAR, N_KERB]];
// parking strip on the right after the light
const southKerbEast: P[] = [[66, S_KERB], [67.5, S_KERB - 2], [114, S_KERB - 2], [115.5, S_KERB], [FAR, S_KERB]];
const roads: Poly[] = [
  [[-FAR, S_KERB], ...southKerbEast, ...northKerb.slice().reverse()],
  [[W_KERB, SOUTH], [E_KERB, SOUTH], ...eastCorner, ...westCorner.slice().reverse()],
];
const kerbPaths: P[][] = [
  [[E_KERB, SOUTH], ...eastCorner, ...southKerbEast],
  [[W_KERB, SOUTH], ...westCorner, [-FAR, S_KERB]],
  northKerb,
];
const footpaths: Poly[] = [
  // along August-Macke-Weg, both sides
  [[E_KERB, SOUTH], [3.0, SOUTH], [3.0, 16.3], [E_KERB, 16.3]],
  [[W_KERB, SOUTH], [-7.2, SOUTH], [-7.2, 16.3], [W_KERB, 16.3]],
  // south side of the main road; it crosses August-Macke-Weg at y = 17.3
  [[E_KERB, 16.3], [5.5, 16.3], [11.3, 17.5], [FAR, 17.3], [FAR, 19.3], [11.3, 19.5], [5.5, 18.3], [E_KERB, 18.3]],
  [[W_KERB, 16.3], [-11.4, 16.8], [-18.4, 18.1], [-FAR, 18.1], [-FAR, 20.1], [-18.4, 20.1], [-11.4, 18.8], [W_KERB, 18.3]],
  // north side
  [[-FAR, 35.8], [FAR, 35.8], [FAR, 37.6], [-FAR, 37.6]],
  // to the pedestrian crossing, both sides
  [[CROSS_W + 0.4, 19.3], [CROSS_E - 0.4, 19.3], [CROSS_E - 0.4, S_KERB], [CROSS_W + 0.4, S_KERB]],
  [[CROSS_W + 0.4, N_KERB], [CROSS_E - 0.4, N_KERB], [CROSS_E - 0.4, 35.8], [CROSS_W + 0.4, 35.8]],
];
const lines: Poly[] = [
  ...dashedX(-129, STOP_W - 0.5, MID, 3, 6),
  ...dashedX(STOP_E + 1, FAR - 1, MID, 3, 6),
  ...dashedX(W_KERB - R + 0.5, E_KERB + R, S_KERB, 1, 1), // edge of the main road across the junction mouth
  // hatched area at the left kerb before the crossing: outline and diagonal bars
  [[42, N_KERB], [50, N_KERB], [50, N_KERB + LW], [42, N_KERB + LW]],
  ...Array.from({ length: 6 }, (_, i): Poly => { const x = 42.2 + i * 1.2; return [[x, N_KERB + LW], [x + 0.35, N_KERB + LW], [x + 1.95, BAY - 0.1], [x + 1.6, BAY - 0.1]]; }),
];
const crossings: Poly[] = [CROSS_W, CROSS_E].flatMap((x) => dashedY(S_KERB + 0.2, N_KERB, x, 0.5, 0.4));
const stopLines: Poly[] = [
  [[STOP_W, S_KERB + 0.1], [STOP_W + 0.4, S_KERB + 0.1], [STOP_W + 0.4, MID - 0.1], [STOP_W, MID - 0.1]],
  [[STOP_E - 0.4, MID + 0.1], [STOP_E, MID + 0.1], [STOP_E, N_KERB - 0.1], [STOP_E - 0.4, N_KERB - 0.1]],
];

// ------------------------------------------------------------------ signs, all on the learner's right

const NORTHBOUND = -Math.PI / 2; // the face looks south, at a driver going north
const EASTBOUND = Math.PI;
const SIGN_30_X = 13.5;
const SIGN_50_X = 130;
const SIGN_Y = 23.7;
const signs: SceneSign[] = [
  { kind: 's2742', x: 1.5, y: 4, facing: NORTHBOUND, z: 2.4, post: true, source: 'photo: end of the 30 zone, first sign on the right; assumed: exact position' },
  { kind: 's205', x: 1.5, y: 15.4, facing: NORTHBOUND, z: 2.4, post: true, source: 'photo: give way, nearer to the junction, on the right; assumed: exact position' },
  { kind: 's274', x: SIGN_30_X, y: SIGN_Y, facing: EASTBOUND, z: 2.4, post: true, plate: 'plateWerktags', source: 'video: 30 sign in the grass just after the corner, beside the first street tree, with the plate "werktags 6-22h" below it; assumed: exact position' },
  { kind: 's274v50', x: SIGN_50_X, y: SIGN_Y, facing: EASTBOUND, z: 2.4, post: true, source: 'video: 50 sign about 75 m after the pedestrian light (estimated); assumed: exact position' },
];

// ------------------------------------------------------------------ pedestrian light (green for the traffic in both clips)

const RIGHT_MAST: P = [51.9, 24.1];
const LEFT_MAST: P = [57.5, 32.1];
const signals: SceneSignal[] = [
  { id: 'W-low', arm: 'W', x: RIGHT_MAST[0] - 0.2, y: RIGHT_MAST[1], facing: Math.PI, foot: RIGHT_MAST, low: true, z: 2.7, top: 5.6, source: 'video: low head on the mast on the right kerb; assumed: exact position and height' },
  { id: 'W-arm', arm: 'W', x: RIGHT_MAST[0] - 0.2, y: 26.6, facing: Math.PI, foot: RIGHT_MAST, z: 5.2, top: 5.6, source: 'video: head on an arm over the lane, same mast; assumed: exact position and height' },
  { id: 'E-low', arm: 'E', x: LEFT_MAST[0] + 0.2, y: LEFT_MAST[1], facing: 0, foot: LEFT_MAST, low: true, z: 2.7, top: 3.3, source: 'video: mast on the left side; assumed: a low head for the traffic from the east, exact position' },
];

// ------------------------------------------------------------------ trees and buildings (OpenStreetMap)

// [x, y, crown diameter]
const TREES: [number, number, number][] = [
  [-68.5, 21.7, 7], [-57.2, 22.0, 8], [-52.4, 24.1, 8], [-42.8, 21.7, 8], [-35.1, 21.4, 7], [-26.7, 21.2, 9], [-20.3, 23.7, 9], [-13.4, 22.3, 8],
  [15.1, 22.3, 8], [21.8, 21.7, 9], [38.9, 21.2, 8], [47.7, 21.6, 8], [58.7, 23.1, 6], [63.6, 23.0, 6], [69.4, 20.7, 7], [75.4, 20.6, 8], [81.8, 20.7, 6],
  [88.1, 20.5, 5], [94.2, 20.5, 7], [100.0, 20.6, 7], [106.1, 20.5, 6], [112.3, 22.0, 7], [124.6, 22.0, 8],
  [-80.0, 34.5, 5], [-73.1, 34.5, 6], [-66.5, 34.4, 6], [-60.1, 34.5, 6], [-54.2, 34.5, 7], [-47.8, 34.6, 7], [-41.4, 34.6, 5], [-29.2, 34.6, 7],
  [-23.2, 34.7, 6], [-16.9, 34.4, 7], [-5.7, 34.7, 7], [2.9, 34.8, 4], [22.1, 34.9, 5], [28.1, 34.4, 6], [34.2, 34.3, 8], [40.3, 34.5, 7],
  [64.2, 34.1, 7], [70.2, 34.1, 8], [82.3, 34.1, 10], [88.6, 34.1, 8], [94.6, 34.0, 8], [100.2, 33.9, 11], [52.7, 45.6, 12], [117.1, 55.8, 10],
  [116.6, 62.3, 6], [117.3, 67.7, 7], [51.7, 3.6, 10], [51.6, -8.7, 11], [51.7, -20.9, 7], [51.5, -45.2, 9],
];
const rect = (x0: number, y0: number, x1: number, y1: number): Poly => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
const house = (x0: number, y0: number, x1: number, y1: number): SceneBlock => ({ kind: 'building', poly: rect(x0, y0, x1, y1), h: 6 });
const garage = (x0: number, y0: number, x1: number, y1: number): SceneBlock => ({ kind: 'building', poly: rect(x0, y0, x1, y1), h: 2.6 });
const blocks: SceneBlock[] = [
  // low building opposite (kindergarten)
  { kind: 'building', poly: [[5.9, 87.0], [6.0, 94.4], [12.3, 94.3], [11.9, 63.0], [4.2, 63.1], [4.2, 60.1], [-14.0, 60.3], [-14.1, 53.6], [-20.0, 53.6], [-19.6, 81.5], [-26.2, 81.6], [-26.1, 87.4]], h: 3.6 },
  { kind: 'building', poly: [[71.7, 59.7], [71.6, 44.3], [90.3, 44.1], [90.5, 56.2], [82.6, 56.3], [82.6, 55.5], [77.6, 55.5], [77.7, 59.6]], h: 9 },
  { kind: 'building', poly: [[104.8, 8.6], [104.6, -3.3], [122.0, -3.4], [122.1, 8.3]], h: 12 },
  // houses and garages east of August-Macke-Weg
  house(11.4, -9.9, 23.5, 1.1), house(23.5, -7.3, 46.6, 3.9), garage(12.7, -57.1, 19.0, -27.5), house(19.0, -36.6, 38.6, -27.5),
  // and west of it
  garage(-18.7, -18.6, -12.9, 8.7), house(-31.8, 3.4, -18.7, 11.8), house(-44.8, 3.5, -31.8, 12.0), house(-18.9, -37.7, -9.7, -18.7), house(-19.1, -50.4, -9.9, -37.8), garage(-19.2, -85.5, -12.7, -59.2),
  // hedge on the right
  { kind: 'hedge', poly: rect(3.5, -60, 4.5, 14.5), h: 1.5 },
];

// ------------------------------------------------------------------ cars

const D = (de: string, en: string) => ({ de, en });

const LANE_X = -0.7; // learner in August-Macke-Weg, right of the parked cars
const EAST_Y = 26.4;
const WEST_Y = 29.8;
const START_Y = -80;
const TURN = 7; // the turn starts 7 m before the corner of the path
const LEARNER: PathPoint[] = [[LANE_X, START_Y], [LANE_X, EAST_Y, TURN], [FAR, EAST_Y]];
/** Metres along the learner's path at y (straight part). */
const sAt = (y: number) => y - START_Y;
const TURN_S = sAt(EAST_Y - TURN);
/** Waiting at the sight line: 2.07 m into the turn, the bumper about 1.1 m before the dashed line. */
const WAIT_S = TURN_S + 2.07;

/**
 * Keyframes from a speed profile: [time, m/s] knots with straight lines between them. `at` fixes one point: at this time the car is
 * `s` metres along its path. A profile that starts before 0 and runs past the end of the clip keeps the speed display right on the first and the last picture.
 */
function drive(knots: [number, number][], at: { t: number; s: number }): Keyframe[] {
  const dist: P[] = [[knots[0][0], 0]];
  for (let i = 1; i < knots.length; i++) {
    const [t0, v0] = knots[i - 1];
    const [t1, v1] = knots[i];
    const n = Math.max(1, Math.ceil((t1 - t0) / 0.3));
    const base = dist[dist.length - 1][1];
    for (let k = 1; k <= n; k++) {
      const u = ((t1 - t0) * k) / n;
      dist.push([t0 + u, base + v0 * u + ((v1 - v0) * u * u) / (2 * (t1 - t0))]);
    }
  }
  const ref = dist.find(([t]) => Math.abs(t - at.t) < 1e-6)![1];
  return dist.map(([t, d]) => [t, at.s + d - ref] as const);
}

const EASTWARD: PathPoint[] = [[-FAR, EAST_Y], [FAR, EAST_Y]];
const WESTWARD: PathPoint[] = [[FAR, WEST_Y], [-FAR, WEST_Y]];
const CRUISE = 8.1; // 29 km/h
/** A car on the main road at a steady 29 km/h that passes the junction (x = 0) at time t. */
const passing = (id: string, colour: CarColour, east: boolean, t: number): CarSpec => ({
  id, role: 'traffic', colour, arm: east ? 'W' : 'E', path: east ? EASTWARD : WESTWARD,
  keys: [[-1, FAR - CRUISE * (t + 1)], [t + FAR / CRUISE, 'end']],
});
const parkedCar = (id: string, colour: CarColour, x: number, y: number, south: boolean): CarSpec => ({
  id, role: 'traffic', parked: true, colour, arm: south ? 'N' : 'E', path: south ? [[x, y], [x, y - 1]] : [[x, y], [x - 1, y]], keys: [[0, 0]],
});
const parked: CarSpec[] = [
  parkedCar('p1', 'gray', -4.1, 7, true),
  parkedCar('p2', 'navy', -4.1, 1, true),
  parkedCar('p3', 'sand', -4.1, -11, true),
  parkedCar('p4', 'slate', -4.1, -23, true),
  parkedCar('p5', 'blue', -27, 32.55, false),
  parkedCar('p6', 'gray', -20.5, 32.55, false),
  parkedCar('p7', 'bordeaux', 9, 32.55, false),
  parkedCar('p8', 'slate', 15.5, 32.55, false),
  parkedCar('p9', 'sand', 30, 32.55, false),
  // on the right after the light, facing east
  ...([['p10', 'navy', 71], ['p11', 'gray', 77.5], ['p12', 'green', 90], ['p13', 'slate', 96.5]] as [string, CarColour, number][]).map(([id, colour, x]): CarSpec => ({
    id, role: 'traffic', parked: true, colour, arm: 'W', path: [[x, 23.65], [x + 1, 23.65]], keys: [[0, 0]],
  })),
];

// the pedestrian light stays green for the main road; `ns` has no signal here (August-Macke-Weg has only the give way sign)
const PHASES: PhaseKey[] = [{ t: 0, ns: 'red', we: 'green' }];

const clip1: ClipSpec = {
  id: 'mistake-1',
  label: D('Fehler 1', 'Mistake 1'),
  duration: 17.4,
  phases: PHASES,
  glances: [{ from: 7, to: 9.6, yaw: 60 }],
  cars: [
    {
      id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: LEARNER,
      keys: drive([[-1, 7.5], [1.6, 7.5], [5, 2.5], [6.8, 2.5], [8.6, 0], [10.3, 0], [10.9, 0.6], [13, 5], [13.2, 5], [16.8, 13.4], [19, 13.4]], { t: 8.6, s: WAIT_S }),
      indicators: [{ from: 1, to: 13.9, side: 'right' }],
    },
    passing('main', 'green', true, 9),
    ...parked,
  ],
  captions: [
    { t: 0, text: D('Ein Werktag am Mittag. Am Schild "Ende der Tempo-30-Zone" denkst du: Jetzt darf ich 50 fahren.', 'A working day at noon. At the sign "end of 30 zone" you think: now I can drive 50.') },
    { t: 5, text: D('An der Einmündung gilt "Vorfahrt gewähren". Du lässt das Auto von links vorbei.', 'At the junction you have to give way. You let the car from the left pass.') },
    { t: 9.6, text: D('Frei. Du biegst rechts ab.', 'Clear. You turn right.') },
    { t: 12, text: D('Du gibst Gas bis fast 50. Das eigene 30-Schild rechts übersiehst du.', 'You speed up to almost 50. You miss the road\'s own 30 sign on the right.') },
    { t: 15.2, text: D('Zu schnell! Das Ende der Zone heißt nicht automatisch 50. Heute um diese Zeit gilt hier 30.', 'Too fast! The end of the zone does not automatically mean 50. Today at this time, 30 applies here.') },
  ],
};

const clip2: ClipSpec = {
  id: 'right',
  label: D('Richtig', 'Right'),
  duration: 27.8,
  phases: PHASES,
  // footpath and cycle traffic left and right, the main road to the left, the 30 sign on the right, the shoulder check,
  // and the 30 sign once more during the turn
  glances: [
    { from: 4.4, to: 6.2, yaw: 50 }, { from: 6.4, to: 8.2, yaw: -50 }, { from: 10.2, to: 12.6, yaw: 65 },
    { from: 12.9, to: 15.6, yaw: -50 }, { from: 15.8, to: 16.6, yaw: -45, ease: 0.35, kind: 'shoulder' },
    { from: 18.4, to: 20.6, yaw: -19, ease: 0.5 },
  ],
  cars: [
    {
      id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: LEARNER,
      keys: drive([[-1, 7.5], [1.2, 7.5], [4.4, 1.5], [9, 1.5], [10.2, 0], [16.7, 0], [17.3, 0.6], [19.3, 4.2], [20.2, 4.2], [22.4, CRUISE], [29, CRUISE]], { t: 10.2, s: WAIT_S }),
      indicators: [{ from: 1.6, to: 20.4, side: 'right' }],
    },
    passing('main', 'green', true, 12.2),
    passing('west', 'blue', false, 7),
    ...parked,
  ],
  captions: [
    { t: 0, text: D('Rechts steht "Ende der Tempo-30-Zone". Das heißt noch nicht, dass gleich 50 gilt.', 'On the right you see "end of 30 zone". That does not mean 50 applies next.') },
    { t: 2.6, text: D('Du bremst ab und achtest vor der Einmündung auf Fußgänger und Radfahrer.', 'You slow down and check for pedestrians and cyclists before the junction.') },
    { t: 7.4, text: D('Du tastest dich langsam vor, bis du die Straße gut siehst. Hier musst du Vorfahrt gewähren.', 'You creep forward until you can see the road well. You have to give way here.') },
    { t: 10.4, text: D('Von links kommt ein Auto. Du lässt es vorbei.', 'A car is coming from the left. You let it pass.') },
    { t: 12.9, text: D('Blick nach rechts: Im Gras gleich hinter der Ecke steht ein eigenes 30-Schild.', 'Look right: in the grass just round the corner this road has its own 30 sign.') },
    { t: 15.8, text: D('Schulterblick nach rechts, dann biegst du ab.', 'Shoulder check to the right, then you turn.') },
    { t: 18.4, text: D('Auf dem Zusatzschild steht: werktags 6 bis 22 Uhr. In dieser Zeit gilt 30.', 'The plate below says: working days, 6:00 to 22:00. During these hours, 30 applies.') },
    { t: 22.6, text: D('Die Fußgängerampel ist grün. Du fährst mit 30 weiter.', 'The pedestrian light is green for you. You drive on at 30.') },
    { t: 25.2, text: D('Du bleibst bei 30, bis das 50-Schild kommt.', 'You stay at 30 until you reach the 50 sign.') },
  ],
};

export const HAMBURG_AUGUST_MACKE_WEG: SpotScene = {
  id: 'hamburg-august-macke-weg',
  topView: [-12, -36, 80, 60],
  roads,
  cuts: [],
  islands: [],
  lines,
  highlight: { x: SIGN_30_X + 1, y: SIGN_Y, r: 2 }, // the icon of the 30 sign
  stopLines,
  crossings,
  zebra: [],
  kerbPaths,
  cycle: [],
  footpaths,
  arrows: [],
  busMarks: [],
  signals,
  signs,
  trees: TREES.map(([x, y, d]) => ({ x, y, r: d * 0.42, broad: true })),
  woods: TREES.map(([x, y, d]) => ({ x, y, h: d * 0.75, broad: true, bush: false })),
  blocks,
  lamps: [],
  pylons: [],
  stops: {
    S: { p: [LANE_X, S_KERB], n: [0, 1] }, // give way line, no signal
    W: { p: [STOP_W, EAST_Y], n: [1, 0] },
    E: { p: [STOP_E, WEST_Y], n: [-1, 0] },
    N: { p: [LANE_X, N_KERB], n: [0, -1] }, // T junction: no road and no traffic from the north
  },
  clips: [clip1, clip2],
  credit: { link: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' },
};
