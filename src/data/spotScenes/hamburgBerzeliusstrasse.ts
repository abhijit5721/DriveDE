/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { CarColour, CarSpec, ClipSpec, Facade, Keyframe, LevelCrossing, PathPoint, PhaseKey, Poly, SceneBlock, SceneProp, SceneSign, SpotScene } from './types';

// Berzeliusstrasse in Billbrook: a level crossing with a closed road right behind it. Metres in a frame that is turned with the road: y = in the
// learner's direction at the crossing (127 degrees, south-east), x = to the learner's right, origin = where the road crosses the track
// (OpenStreetMap node of the crossing, about 25 m after the spot's map point 53.53273 N, 10.10512 E).
// From OpenStreetMap: the course of the road and of the single track with its slant, the closed road as the only one that goes on, the service
// road behind the crossing, the outlines of the buildings (simplified) and the street trees with their crown sizes. The disused siding next to
// the track is not drawn.
// From an instructor's video (May 2026) and photos of the site: cobblestones up to about 45 m before the crossing, parked cars, vans and trucks
// on both sides, the masts with open barriers, dark signals and St Andrew's crosses, the arm over the lane, the stop line and the short centre
// line, the post behind the crossing on the right (30 zone, closed to all vehicles, "Anlieger frei") on a small grass island, the second closed
// road sign above the signal on the left mast, the skip container, the dark red houses, the white building with a wide paved driveway on the left,
// the hedge and the tree between it and the track.
// Assumed: the shape and the size of that driveway (it is not in OpenStreetMap), every exact sign and mast position and height, all widths,
// kerbs, dash lengths, the place of each parked vehicle, window rows and colours, the hedge and its tree. The signs on the post are drawn
// larger than real ones, so that they can be read. Not a survey: the real signs on site apply.

type P = [number, number];

// ------------------------------------------------------------------ road

/** Centre line (OpenStreetMap), rounded by cutting the corners three times. */
const MID = Array.from({ length: 3 }).reduce<P[]>(
  (p) => [p[0], ...p.slice(1).flatMap((b, i): P[] => { const a = p[i]; return [[a[0] * 0.75 + b[0] * 0.25, a[1] * 0.75 + b[1] * 0.25], [a[0] * 0.25 + b[0] * 0.75, a[1] * 0.25 + b[1] * 0.75]]; }), p[p.length - 1]],
  [[80, -240], [48, -153.6], [39.1, -129], [31.8, -109.7], [17.5, -71.5], [4.3, -35.8], [1.5, -23.6], [-0.5, -4.6], [0, 0], [1.7, 11.2], [7.4, 25], [14.9, 39.2], [25.4, 55.9], [43.4, 82.3], [72.2, 124.8], [87.2, 146.8], [117.8, 190.2]],
);
const midX = (y: number): number => {
  const i = Math.max(1, MID.findIndex((p) => p[1] >= y));
  const [a, b] = [MID[i - 1], MID[i]];
  return a[0] + ((b[0] - a[0]) * (y - a[1])) / (b[1] - a[1]);
};
/** Direction of the road at y (radians). */
const dirAt = (y: number) => Math.atan2(3, midX(y + 1.5) - midX(y - 1.5));
/** Point d metres to the right of the centre line. */
const off = (y: number, d: number): P => [midX(y) + d * Math.sin(dirAt(y)), y - d * Math.cos(dirAt(y))];
/** The line d metres beside the centre line from y0 to y1, a point every two metres. */
const along = (y0: number, y1: number, d: number, step = 2): P[] => {
  const n = Math.max(1, Math.ceil(Math.abs(y1 - y0) / step));
  return Array.from({ length: n + 1 }, (_, i) => off(y0 + ((y1 - y0) * i) / n, d));
};
/** A strip along the road between d0 and d1. */
const strip = (y0: number, y1: number, d0: number, d1: number): Poly => [...along(y0, y1, d0), ...along(y1, y0, d1)];

const SOUTH = -150;
const FAR = 130;
const HALF = 3.7; // half width on the last metres before the crossing
const BAY = 5.7; // with a parking strip
const NARROW = 3.4; // behind the crossing
const LANE = 1.75;
const LW = 0.14;

const rightKerb: P[] = [...along(SOUTH, -36, BAY), ...along(-34, 2, HALF), ...along(5, FAR, NARROW)];
const leftKerb: P[] = [...along(SOUTH, -50, -BAY), ...along(-48, 4, -HALF), ...along(7, FAR, -NARROW)];
/** Paved driveway in front of the white building (assumed). */
const YARD: Poly = [...along(-37, -11, -HALF + 0.05), [-12.6, -9.6], [-14.2, -23.8], [-11.2, -36]];
const serviceRoad: Poly = [[7.5, 21.5], [-3.6, 29.4], [-25, 28.3], [-76, 62.8], [-74, 66], [-24.3, 32.6], [-2.6, 33.4], [9.6, 26.6]];
const roads: Poly[] = [[...rightKerb, ...leftKerb.slice().reverse()], YARD, serviceRoad];
/** The street tree on the edge of the driveway (OpenStreetMap) in its bed. */
const BED: Poly = Array.from({ length: 10 }, (_, i): P => [-5 + Math.cos((i * Math.PI) / 5) * 1.1, -30.6 + Math.sin((i * Math.PI) / 5) * 1.1]);
/** Grass island with the post: between the road, the track and the skip. */
const ISLAND: Poly = [...along(3.5, 13, NARROW + 0.15), [9.6, 13.5], [10, 0.5], [6.5, 0.6]];

// ------------------------------------------------------------------ level crossing

const TRACK: P[] = [[83.3, -65.2], [70.5, -51.4], [55.6, -37.2], [31.8, -19.8], [0, 0], [-118.2, 75.5], [-201.5, 128.2]];
const trackY = (x: number) => (x > 0 ? (-x * 19.8) / 31.8 : (-x * 75.5) / 118.2);
const DECK: Poly = [[-4.6, trackY(-4.6) - 1.9], [4.6, trackY(4.6) - 1.9], [4.6, trackY(4.6) + 1.9], [-4.6, trackY(-4.6) + 1.9]];
const TO_LEARNER = -Math.PI / 2;
const RIGHT_MAST: P = [5.6, -6.9]; // so far to the right that the post behind the crossing stays in sight past it
const LEFT_MAST: P = [-4.9, -0.4];
const crossing: LevelCrossing = {
  track: TRACK,
  deck: DECK,
  masts: [
    { x: RIGHT_MAST[0], y: RIGHT_MAST[1], facing: TO_LEARNER, cross: true, arm: 4 },
    { x: LEFT_MAST[0], y: LEFT_MAST[1], facing: TO_LEARNER },
    { x: -4.6, y: 7.4, facing: Math.PI / 2, cross: true },
  ],
  source: 'video and photos: masts, open barriers, dark signals, crosses; OpenStreetMap: track; assumed: exact positions and heights',
};

const STOP_Y = -8.4;
const SOLID_Y = -11.6; // the short solid part of the centre line starts here
const lines: Poly[] = [
  ...[-41, -34, -27, -20].map((y) => strip(y, y + 3, -LW / 2, LW / 2)),
  strip(SOLID_Y, STOP_Y, -LW / 2, LW / 2),
];
const stopLines: Poly[] = [strip(STOP_Y, STOP_Y + 0.4, 0.1, HALF - 0.1)];
const kerbPaths: P[][] = [
  [...along(SOUTH, -36, BAY), ...along(-34, -5, HALF)],
  along(3.5, FAR, NARROW),
  [...along(SOUTH, -50, -BAY), ...along(-48, -37, -HALF)],
  along(-10.5, 0, -HALF),
  along(7, 26, -NARROW),
  along(36, FAR, -NARROW),
];
const footpaths: Poly[] = [strip(SOUTH, -12, 8.2, 10), strip(SOUTH, -40, -10, -8.2)];

// ------------------------------------------------------------------ signs

const SIGN: P = [5.3, 6.4];
const signs: SceneSign[] = [
  {
    kind: 's250', above: 's2741', plate: 'plateAnlieger', x: SIGN[0], y: SIGN[1], facing: TO_LEARNER, z: 2.6, post: true, scale: 1.5,
    source: 'photo and video: one post directly behind the crossing on the right: start of the 30 zone, closed to all vehicles, plate "Anlieger frei"; assumed: exact position',
  },
  { kind: 's250', x: LEFT_MAST[0], y: LEFT_MAST[1] - 0.12, facing: TO_LEARNER, z: 3.85, source: 'photo: closed to all vehicles, above the signal on the left mast; assumed: exact position' },
];

// ------------------------------------------------------------------ trees and buildings (OpenStreetMap)

// [x, y, crown diameter]
const TREES: [number, number, number][] = [
  [9.9, -26.9, 4], [14.3, -41.1, 8], [17.3, -48.6, 9], [20.2, -56.6, 4], [23.9, -66.5, 4], [25.9, -71.6, 8], [31.4, -86.4, 10], [34.3, -94.2, 7], [40.2, -110.2, 8], [42.9, -117.1, 8],
  [-5, -30.6, 5], [-1.2, -40.7, 6], [2, -48.8, 8], [4.8, -56.8, 8], [8.4, -66.2, 5], [13.4, -79.4, 5], [20, -97.4, 8], [27.2, -116.8, 7], [29.3, -122.3, 10],
  [8.4, 10.4, 3.4], [11.1, 20.3, 4], [15, 12.9, 4], [14.1, 28.7, 4], [17.9, 22.7, 4], [21.3, 32.3, 4], [27.5, 38.9, 4], [32.7, 47.1, 4], [38.5, 55.7, 4], [43.4, 63.8, 4], [-3.7, 17.5, 4], [4.4, 35, 4],
  [-9.4, -6.2, 5], // not in OpenStreetMap: beside the hedge between the driveway and the track (video; assumed: exact place)
  [9.7, 41.9, 4],
];
const WHITE: Facade = { wall: '#e6e4de' };
const GREY: Facade = { wall: '#b4b0a8', ground: '#97948e' };
const BRICK: Facade = { wall: '#8d6455', brick: true };
const WOOD: Facade = { wall: '#57211d', roof: '#3a3638' };
const building = (poly: Poly, facade: Facade, h: number): SceneBlock => ({ kind: 'building', poly, h, facade });
/** One of the equal houses behind the crossing, given by its first corner: 11.5 m by 14.7 m, all turned the same way. */
const woodHouse = (x: number, y: number): SceneBlock => building([[x, y], [x - 9.5, y + 6.5], [x - 1.2, y + 18.6], [x + 8.3, y + 12.1]], WOOD, 6.2);
const blocks: SceneBlock[] = [
  // left, before the crossing: the white building behind the driveway, then the industrial ones
  building([[-14.5, -24.3], [-48.9, -37.4], [-56.3, -18], [-55.4, -17.7], [-68, 15.3], [-53.5, 20.8], [-46.3, 17.9], [-36.2, -8.4], [-22.5, -3.2]], WHITE, 6.4),
  building([[-11.5, -44.6], [-7.4, -43.1], [-1, -60.7], [-11.6, -64.5], [-18, -46.9]], GREY, 6.2),
  building([[2.3, -112.5], [-4.5, -94.2], [-30.7, -84.7], [-24.3, -73.4], [6.5, -84.1], [15, -107.9]], BRICK, 9),
  building([[-16.3, -202.1], [-37.8, -144.1], [20.5, -122.6], [41.9, -180.6]], GREY, 8),
  // right
  building([[39, -52.5], [29.7, -44.4], [28.8, -45.5], [25.2, -42.4], [34.5, -31.7], [47.4, -42.9]], GREY, 6.2),
  building([[30.3, -67.8], [28, -61.7], [50.4, -52.9], [52.8, -59]], BRICK, 6.2),
  building([[41.3, -99], [34.6, -82.6], [41, -80], [43.2, -85.3], [50.3, -82.4], [54.8, -93.5]], GREY, 8),
  // behind the crossing
  woodHouse(0.8, 45.8), woodHouse(48.7, 28.2), woodHouse(16.2, 67.9), woodHouse(68.5, 14.4), woodHouse(-23.5, 62.1), woodHouse(74.4, 65.2), woodHouse(36.4, 96.7), woodHouse(-7.9, 84.7),
  { kind: 'hedge', poly: [[-5.6, -9], [-16.5, -7.4], [-16.5, -6.3], [-5.6, -7.9]], h: 1.5 },
];

// ------------------------------------------------------------------ cars

const D = (de: string, en: string) => ({ de, en });

/** Straight on in the right lane, over the crossing and into the closed road. */
const AHEAD: PathPoint[] = along(-130, FAR - 2, LANE, 1);
const ONCOMING: PathPoint[] = along(FAR - 2, -130, -LANE, 1);

const TURN_Y = -20; // the sweep starts here, 13.5 m before the cross
/** [metres, steering at the start, steering at the end], as 1/radius: one sweep to the left (radius 5.9 m), then back into the lane. */
const SWEEP: [number, number, number][] = [[2.5, 0, 0.17], [20.451, 0.17, 0.17], [2.5, 0.17, 0], [5.768, 0, 0], [2, 0, -0.14], [2.363, -0.14, -0.14], [2, -0.14, 0]];
function sweep(): P[] {
  let [x, y] = off(TURN_Y, LANE);
  let h = dirAt(TURN_Y);
  const out: P[] = [];
  for (const [len, k0, k1] of SWEEP) {
    const n = Math.max(1, Math.round(len / 0.25));
    const ds = len / n;
    for (let i = 0; i < n; i++) {
      const k = k0 + ((k1 - k0) * (i + 0.5)) / n;
      h += (k * ds) / 2;
      x += Math.cos(h) * ds;
      y += Math.sin(h) * ds;
      h += (k * ds) / 2;
      out.push([x, y]);
    }
  }
  return out;
}
const approach = along(-130, TURN_Y, LANE, 1);
const swept = sweep();
const TURN_BACK: PathPoint[] = [...approach, ...swept, ...along(swept[swept.length - 1][1] - 1.5, -130, -LANE, 1)];
const lengthOf = (p: readonly (readonly [number, number, number?])[]) => p.slice(1).reduce((s, q, i) => s + Math.hypot(q[0] - p[i][0], q[1] - p[i][1]), 0);
/** Metres along the learner's path at height y (before the crossing both paths are the same). */
const sAt = (y: number) => lengthOf(along(-130, y, LANE, 1));
const WAIT_Y = -21.2; // the bumper is about 12.5 m before the cross

/** Keyframes from a speed profile: [time, m/s] knots with straight lines between them. At time `at.t` (one of the knots) the car is `at.s` metres along its path. */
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

/** An oncoming car at a steady 25 km/h that comes out of the closed road, over the crossing, and is at height y at time t. */
const oncoming = (id: string, colour: CarColour, y: number, t: number): CarSpec => {
  const s = lengthOf(along(FAR - 2, y, -LANE, 1));
  const v = 7;
  return { id, role: 'traffic', colour, arm: 'N', path: ONCOMING, keys: [[t - s / v, 0], [t + (lengthOf(ONCOMING as P[]) - s) / v, 'end']] };
};
const parkedAt = (right: boolean, list: [number, CarColour, 'van'?][]): CarSpec[] => list.map(([y, colour, vehicle]) => {
  const d = right ? 4.55 : -4.55;
  return { id: `${right ? 'r' : 'l'}${-y}`, role: 'traffic', parked: true, colour, vehicle, arm: right ? 'S' : 'N', path: right ? [off(y, d), off(y + 1, d)] : [off(y, d), off(y - 1, d)], keys: [[0, 0]] };
});
const parked: CarSpec[] = [
  ...parkedAt(true, [[-39, 'gray'], [-45.2, 'navy'], [-60.4, 'gray', 'van'], [-67, 'bordeaux'], [-73.2, 'slate'], [-86, 'blue'], [-92.5, 'gray', 'van']]),
  ...parkedAt(false, [[-53.5, 'slate'], [-60, 'gray', 'van'], [-66.5, 'sand'], [-82, 'gray'], [-88.4, 'green'], [-95, 'navy']]),
];
const truck = (y: number, d: number): SceneProp => { const [x, py] = off(y, d); return { kind: 'truck', x, y: py, heading: dirAt(y) + (d < 0 ? Math.PI : 0) }; };
const props: SceneProp[] = [truck(-52.8, 4.45), truck(-74.2, -4.45), { kind: 'skip', x: off(20, 2.35)[0], y: off(20, 2.35)[1], heading: dirAt(20) }];

const PHASES: PhaseKey[] = []; // the signals of the crossing stay dark

const clip1: ClipSpec = {
  id: 'mistake-1',
  label: D('Fehler 1', 'Mistake 1'),
  duration: 16.6,
  phases: PHASES,
  glances: [{ from: 6.7, to: 8.2, yaw: 36, ease: 0.5 }, { from: 8.3, to: 9.8, yaw: -55, ease: 0.6 }],
  cars: [
    { id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: AHEAD, keys: drive([[-1, 9], [1.5, 9], [5.5, 3], [9.6, 3], [11, 3.9], [19, 3.9]], { t: 11, s: sAt(-12.5) }) },
    oncoming('on1', 'blue', -45, 2),
    ...parked,
  ],
  captions: [
    { t: 0, text: D('Vor dir ist ein Bahnübergang. Du wirst langsamer.', 'There is a level crossing ahead. You slow down.') },
    { t: 3.2, text: D('Die Schranken sind offen und die Lichtzeichen sind aus.', 'The barriers are open and the signals are dark.') },
    { t: 6.4, text: D('Du schaust links und rechts die Gleise entlang: kein Zug. Bis hier ist alles richtig.', 'You look left and right along the track: no train. So far everything is right.') },
    { t: 9.8, text: D('Aber du achtest nur auf die Gleise und übersiehst das Schild gleich dahinter.', 'But you only watch the track and miss the sign right behind it.') },
    { t: 12.8, text: D('Verbotsschild! Die Straße ist gesperrt. "Anlieger frei" gilt nicht für dich.', 'Prohibition sign! The road is closed. "Anlieger frei" (residents only) does not include you.') },
  ],
};

const START_T = 22.4; // the learner starts to turn
const clip2: ClipSpec = {
  id: 'right',
  label: D('Richtig', 'Right'),
  duration: 34.6,
  phases: PHASES,
  // along the track to both sides, beyond the crossing to the sign, then the mirror and the shoulder check before the turn
  glances: [
    { from: 3, to: 4.5, yaw: 32, ease: 0.5 }, { from: 4.6, to: 6.2, yaw: -46, ease: 0.6 }, { from: 7, to: 16.2, yaw: -10, ease: 1 },
    { from: 19.1, to: 20.2, yaw: 26, ease: 0.4 }, { from: 21.3, to: 22.35, yaw: 45, ease: 0.4, kind: 'shoulder' },
  ],
  cars: [
    {
      id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: TURN_BACK,
      keys: drive([[-1, 7.5], [1, 7.5], [3.2, 3.5], [7.5, 2.8], [10.8, 0], [START_T, 0], [23, 0.7], [24.9, 3.7], [33.3, 3.7], [35.3, 6.3], [36, 6.3]], { t: 10.8, s: sAt(WAIT_Y) }),
      indicators: [{ from: 19.6, to: 31, side: 'left' }],
    },
    oncoming('on1', 'blue', WAIT_Y, 20.7),
    ...parked,
  ],
  captions: [
    { t: 0, text: D('Vor dir ist ein Bahnübergang. Du wirst langsamer.', 'There is a level crossing ahead. You slow down.') },
    { t: 2.8, text: D('Schranken offen, Lichtzeichen aus. Du schaust links und rechts die Gleise entlang.', 'Barriers open, signals dark. You look left and right along the track.') },
    { t: 6.2, text: D('Schau auch hinter den Bahnübergang.', 'Look beyond the level crossing too.') },
    { t: 8.6, text: D('Rechts stehen dort das Verbotsschild und der Zusatz "Anlieger frei".', 'On the right there are the prohibition sign and the plate "Anlieger frei" (residents only).') },
    { t: 11.5, text: D('Du hast dort kein Ziel. Also darfst du nicht hineinfahren.', 'You have no destination there. So you must not drive in.') },
    { t: 13.8, text: D('Fahr nicht über die Haltlinie. Sonst sieht es so aus, als wolltest du weiterfahren.', 'Do not drive over the stop line. Otherwise it looks as if you want to drive on.') },
    { t: 16.35, text: D('Wende selbstständig, wenn es dort sicher und erlaubt ist. Sag dem Prüfer kurz, warum.', 'Turn around on your own if it is safe and allowed there. Briefly tell the examiner why.') },
    { t: 19, text: D('Spiegel, Blinker links, Schulterblick. Das Auto von vorn lässt du erst vorbei.', 'Mirrors, left indicator, shoulder check. You let the oncoming car pass first.') },
    { t: START_T, text: D('Frei. Du wendest in einem Zug über die gepflasterte Fläche links.', 'Clear. You turn around in one sweep, using the paved area on the left.') },
    { t: 29.6, text: D('Du fährst zurück. Du hast das Schild rechtzeitig gesehen.', 'You drive back. You saw the sign in time.') },
  ],
};

export const HAMBURG_BERZELIUSSTRASSE: SpotScene = {
  id: 'hamburg-berzeliusstrasse',
  topView: [-46, -62, 108, 184],
  follow: [72, 54],
  roads,
  surfaces: [{ kind: 'cobble', poly: [...rightKerb.filter((p) => p[1] < -46), ...along(-45, -45, HALF), ...along(-45, -45, -HALF), ...leftKerb.filter((p) => p[1] < -46).reverse()] }, { kind: 'paved', poly: YARD }],
  crossing,
  props,
  cuts: [],
  islands: [ISLAND, BED],
  lines,
  highlight: { x: SIGN[0] + 1.4, y: SIGN[1] + 1.3, r: 4.6 }, // the icon of the post
  stopLines,
  crossings: [],
  zebra: [],
  kerbPaths,
  cycle: [],
  footpaths,
  arrows: [],
  busMarks: [],
  signals: [],
  signs,
  trees: TREES.map(([x, y, d]) => ({ x, y, r: d * 0.42, broad: true })),
  woods: TREES.map(([x, y, d]) => ({ x, y, h: Math.max(d * 0.75, 3), broad: true, bush: false })),
  blocks,
  lamps: [],
  pylons: [],
  stops: {
    S: { p: off(STOP_Y, LANE), n: [0, 1] },
    N: { p: off(8, -LANE), n: [0, -1] },
    // nobody comes from the sides
    W: { p: [-10, 0], n: [1, 0] },
    E: { p: [10, 0], n: [-1, 0] },
  },
  clips: [clip1, clip2],
  credit: { link: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' },
};
