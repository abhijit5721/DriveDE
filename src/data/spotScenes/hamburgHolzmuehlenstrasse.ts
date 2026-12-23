/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { CarColour, CarSpec, ClipSpec, Facade, Keyframe, PathPoint, PhaseKey, Poly, SceneBlock, SceneSign, SpotScene } from './types';

// Holzmuehlenstrasse in Wandsbek: 30 for 150 m (kindergarten, Mo-Fr 6-19 h). Metres in a frame that is turned with the road: y = along the
// road in the learner's direction (17 degrees west of north), x = to the learner's right, origin = middle of the road beside the 30 panel
// (53.5812 N, 10.0807 E).
// From OpenStreetMap: the course of the road and of both side streets, the stop signs' lines in Auf dem Koenigslande, the outlines of the
// buildings (simplified to blocks) and the street trees with their crown sizes.
// From an instructor's video (winter 2026) and photos of the site: the priority sign on a lamp post before each side street, the hatched area
// and the zigzag lines at the right kerb, the dashed centre line only at the first side street, the parking lines and parked cars on both
// sides, the tall panel on the next lamp post with the white van right after it, the grey back of the panel for the other direction on the
// far left corner of Hinschenfelder Strasse, the dashed line across the mouths of that street, and the look of the houses.
// Assumed: every exact sign and lamp position and height, all widths, kerb radii, dash lengths, the place of each parked car, window rows and
// colours of the houses, the hedges. The panel is drawn about a third larger than a real one, like the other signs, so that it can be read. The
// road is drawn straight (it bends by 2 degrees at Hinschenfelder Strasse), and a few trees are moved by up to 1.5 m to keep them off the road.
// The grey back stands about 13 m after the middle of that junction, so 141 m after the panel (estimated). The plate says 150 m, so the
// learner keeps 30 until 150 m after the panel. Not a survey: the real signs on site apply.

type P = [number, number];

// ------------------------------------------------------------------ road

const KERB = 5.25; // two lanes and a parking strip on each side
const LANE = 3.25; // inner edge of the parking strips
const SOUTH = -190;
const FAR = 330;
const START = -110; // start of the learner's path
const END_Y = 141; // the back of the panel for the other direction, on the far left corner (estimated)
const LW = 0.14; // marking width
const HALF = 3; // half width of the side streets
const R = 4; // corner radius

const rect = (x0: number, y0: number, x1: number, y1: number): Poly => [[x0, y0], [x1, y0], [x1, y1], [x0, y1]];
/** A straight marking between two points. */
const stroke = (a: P, b: P): Poly => {
  const l = Math.hypot(b[0] - a[0], b[1] - a[1]) / (LW / 2);
  const nx = -(b[1] - a[1]) / l;
  const ny = (b[0] - a[0]) / l;
  return [[a[0] + nx, a[1] + ny], [a[0] - nx, a[1] - ny], [b[0] - nx, b[1] - ny], [b[0] + nx, b[1] + ny]];
};
/** Kerb of a side street that joins at height y: round the corner and on to its far end. `s` = its south (-1) or north (1) kerb. */
const corner = (y: number, far: P, s: 1 | -1): P[] => {
  const c: P = [Math.sign(far[0]) * KERB, y + s * HALF];
  const e: P = [far[0], far[1] + s * HALF];
  const l = Math.hypot(e[0] - c[0], e[1] - c[1]);
  const q: P = [c[0] + ((e[0] - c[0]) * R) / l, c[1] + ((e[1] - c[1]) * R) / l];
  return [...Array.from({ length: 9 }, (_, i): P => {
    const u = i / 8;
    const w = [(1 - u) * (1 - u), 2 * u * (1 - u), u * u];
    return [w[0] * c[0] + w[1] * c[0] + w[2] * q[0], w[0] * (c[1] + s * R) + w[1] * c[1] + w[2] * q[1]];
  }), e];
};
// [height at the kerb, far end]: Auf dem Koenigslande crosses before the panel, Hinschenfelder Strasse 128 m after it
const EAST: [number, P][] = [[-21, [120, -23]], [126, [120, 128.5]]];
const WEST: [number, P][] = [[-18.8, [-105.8, 5.5]], [129, [-126, 155]]];
const roads: Poly[] = [
  rect(-KERB, SOUTH, KERB, FAR),
  ...[...EAST, ...WEST].map(([y, far]): Poly => [...corner(y, far, -1), ...corner(y, far, 1).reverse()]),
];
const kerbPaths: P[][] = [EAST, WEST].flatMap(([a, b], i) => {
  const x = i === 0 ? KERB : -KERB;
  return [
    [[x, SOUTH], ...corner(...a, -1)],
    [...corner(...a, 1).reverse(), ...corner(...b, -1)],
    [...corner(...b, 1).reverse(), [x, FAR]],
  ] as P[][];
});
const footpaths: Poly[] = [
  rect(KERB, SOUTH, 8.2, -28), rect(KERB, -14, 8.2, 119), rect(KERB, 133, 7.3, FAR),
  rect(-7.8, SOUTH, -KERB, -25.8), rect(-7.8, -11.8, -KERB, 98), rect(-6.8, 98, -KERB, 122), rect(-7.8, 136, -KERB, FAR),
];
const HATCH: P = [-54, -30]; // hatched area at the right kerb before the side street
const ZIGZAG = [-13, 107]; // no stopping: between the side street and the panel, and at the corner of Hinschenfelder Strasse
const lines: Poly[] = [
  ...Array.from({ length: 10 }, (_, i) => rect(-LW / 2, -111 + i * 9, LW / 2, -108 + i * 9)),
  ...[-12, -6].map((y) => rect(-LW / 2, y, LW / 2, y + 3)),
  rect(LANE, HATCH[0], LANE + LW, HATCH[1]),
  ...Array.from({ length: 13 }, (_, i) => stroke([LANE + 0.1, HATCH[0] + 0.2 + i * 1.7], [KERB - 0.15, HATCH[0] + 2.2 + i * 1.7])),
  ...ZIGZAG.flatMap((y0) => Array.from({ length: 6 }, (_, i) => { const y = y0 + i * 2; const x = i % 2 ? [LANE + 0.2, KERB - 0.3] : [KERB - 0.3, LANE + 0.2]; return stroke([x[0], y], [x[1], y + 2]); })),
  // along the kerb line across both mouths of Hinschenfelder Strasse
  ...Array.from({ length: 7 }, (_, i) => rect(KERB - LW - 0.02, 119.5 + i * 2, KERB - 0.02, 120.5 + i * 2)),
  ...Array.from({ length: 7 }, (_, i) => rect(0.02 - KERB, 122.5 + i * 2, LW + 0.02 - KERB, 123.5 + i * 2)),
  // parking strips
  ...([[LANE, 3, 105], [LANE, 139, 260], [LANE, -108, -58], [-LANE, -108, -33], [-LANE, -5, 117], [-LANE, 146, 260]] as const).flatMap(([x, y0, y1]) => {
    const k = Math.sign(x) * (KERB - 0.1);
    return [rect(x - LW / 2, y0, x + LW / 2, y1), stroke([x, y0], [k, y0]), stroke([x, y1], [k, y1])];
  }),
];
const stopLines: Poly[] = [rect(-10.1, -20, -9.7, -17.4), rect(9.7, -21, 10.1, -18.2)];

// ------------------------------------------------------------------ signs and lamps

const NORTHBOUND = -Math.PI / 2; // the face looks at a driver going north
const LAMP_X = 5.75;
const lamps = [-78, -29.5, 0, 46, 91.8, 118.5, 165, 210].map((y) => ({ x: LAMP_X, y: y + 0.18, arm: Math.PI }));
const signs: SceneSign[] = [
  { kind: 's306', x: LAMP_X, y: -29.5, facing: NORTHBOUND, z: 2.6, source: 'photo: priority road, on the lamp post just before the side street; assumed: exact position' },
  { kind: 's306', x: LAMP_X, y: 118.5, facing: NORTHBOUND, z: 2.6, source: 'video: priority road, on the lamp post at the near right corner of Hinschenfelder Strasse; assumed: exact position' },
  { kind: 's274Kita', x: LAMP_X, y: 0, facing: NORTHBOUND, z: 2.75, source: 'video: one tall white panel on the next lamp post, 30, Kindergarten, 150 m between two arrows, Mo-Fr 6-19 h; assumed: exact position' },
  { kind: 's274Kita', x: -LAMP_X, y: END_Y, facing: Math.PI / 2, z: 2.75, post: true, back: true, source: 'video: grey back of the same panel for the other direction, on the far left corner of Hinschenfelder Strasse; assumed: exact position, own post' },
];

// ------------------------------------------------------------------ trees and buildings (OpenStreetMap)

// [x, y, crown diameter]
const TREES: [number, number, number][] = [
  [6.8, -68.2, 2], [6.9, -55.4, 10], [6.8, -45.2, 7], [6.8, -35.5, 8], [13.1, -28.1, 11], [7.3, 23.6, 2], [7.2, 33, 2], [7.4, 60.3, 14], [7.6, 69.2, 15],
  [6.9, 78.7, 10], [7, 86.8, 11], [7, 95.6, 12], [6.9, 112, 8], [6.8, 133.4, 8], [20.1, 131, 10], [-17.9, 138, 11],
  [-6.4, 151.2, 12], [-6.4, 168.2, 10], [-7.2, 186.3, 11], [-7.8, 200.4, 9], [-8.4, 218.5, 10], [-8.3, 247.8, 10], [-9.3, 261.4, 11],
];
// muted wall colours as in the video, no lettering
const RED: Facade = { wall: '#8f6052', brick: true };
const DARK_RED: Facade = { wall: '#74483e', brick: true, balcony: '#c9c4bb' };
const BALCONIES: Facade = { wall: '#946555', brick: true, balcony: '#dcd8cf' };
const WHITE: Facade = { wall: '#dedcd6', ground: '#b9b8b4' };
const BEIGE: Facade = { wall: '#b9ae9e', ground: '#a0978b' };
const PINK: Facade = { wall: '#d3a29c', ground: '#7e90a3' };
const house = (x0: number, y0: number, x1: number, y1: number, facade: Facade, h = 9.6): SceneBlock => ({ kind: 'building', poly: rect(x0, y0, x1, y1), h, facade });
const hedge = (y0: number, y1: number): SceneBlock => ({ kind: 'hedge', poly: rect(8.9, y0, 9.8, y1), h: 1.3 });
const blocks: SceneBlock[] = [
  // right
  house(10.4, -128, 22.8, -83.5, BEIGE), house(10.4, -83.5, 21.4, -54, RED, 12.6), { kind: 'building', poly: [[10.6, -54], [12, -47], [13.3, -43], [18.4, -38], [36.7, -35], [36.5, -46], [29, -46], [21.4, -54]], h: 12.6, facade: RED },
  house(8.4, -16.1, 26.7, -6, BEIGE, 3.6), house(8.3, -4, 16.6, 7, PINK), house(16.1, 7, 30, 34, RED), house(14, 34, 30, 44.6, RED), house(14.7, 44.6, 30.1, 63, RED),
  house(15.2, 63, 30.4, 91.1, RED), house(12.9, 103.4, 41.1, 116.1, BALCONIES), house(8, 135.4, 17, 150, WHITE, 12.6), house(8, 150, 17, 181.2, RED), house(6.9, 181.2, 17.4, 220, RED), house(8, 233.3, 56, 246, BEIGE),
  hedge(9, 31), hedge(35, 52), hedge(55, 74), hedge(77, 92), hedge(102, 116),
  // left
  house(-61, -117.7, -11.5, -34, BEIGE, 6.4), { kind: 'building', poly: [[-49.3, 0.7], [-27.4, 0.6], [-19.8, -7.6], [-14.5, -7.4], [-8.9, -1.6], [-12.7, 1.8], [-8.8, 4.3], [-8.8, 12.3], [-49, 12.3]], h: 18.6, facade: DARK_RED },
  house(-35.3, 12.3, -19.2, 28.7, DARK_RED, 18.6), house(-19.2, 12.3, -8.6, 28.6, WHITE, 12.6), house(-19.3, 28.6, -7.9, 45.1, RED), house(-19.9, 45.1, -7.9, 85.8, RED), house(-18.1, 98.2, -6.9, 116.5, BEIGE, 12.6),
  house(-40.2, 114, -18.3, 129.8, BEIGE, 6.2), house(-31, 156, -11.2, 218, RED), house(-25, 237.5, -13.3, 244.7, BEIGE, 3), house(-33, 259, -15.2, 298, RED),
];

// ------------------------------------------------------------------ cars

const D = (de: string, en: string) => ({ de, en });

const LANE_X = 1.6;
const LEARNER: PathPoint[] = [[LANE_X, START], [LANE_X, FAR]];
const ONCOMING: PathPoint[] = [[-LANE_X, FAR], [-LANE_X, SOUTH]];

/**
 * Keyframes from a speed profile: [time, m/s] knots with straight lines between them. The car passes height y at time 0. The profile starts
 * before 0 and runs past the end of the clip, so the speed display is right on the first and the last picture.
 */
function drive(knots: [number, number][], y: number): Keyframe[] {
  const [t0, v0] = knots[0];
  let s = y - START + t0 * v0; // steady until 0
  const keys: [number, number][] = [[t0, s]];
  for (let i = 1; i < knots.length; i++) {
    const [ta, va] = knots[i - 1];
    const [tb, vb] = knots[i];
    const n = Math.ceil((tb - ta) / 0.3);
    for (let k = 1; k <= n; k++) {
      const u = ((tb - ta) * k) / n;
      keys.push([ta + u, s + va * u + ((vb - va) * u * u) / (2 * (tb - ta))]);
    }
    s = keys[keys.length - 1][1];
  }
  return keys;
}

const SLOW = 8.2; // 29.5 km/h
/** An oncoming car at a steady 29 km/h that is at height y at time 0. */
const oncoming = (id: string, colour: CarColour, y: number): CarSpec => ({
  id, role: 'traffic', colour, arm: 'N', path: ONCOMING, keys: [[-1, FAR - y - 8.1], [(y - SOUTH) / 8.1, 'end']],
});
const parkedAt = (right: boolean, list: [number, CarColour][]): CarSpec[] => list.map(([y, colour]) => ({
  id: `${right ? 'r' : 'l'}${y}`, role: 'traffic', parked: true, colour, arm: right ? 'S' : 'N', path: right ? [[4.25, y], [4.25, y + 1]] : [[-4.25, y], [-4.25, y - 1]], keys: [[0, 0]],
}));
const parked: CarSpec[] = [
  // the row on the right starts directly after the panel, with a white van
  { ...parkedAt(true, [[6.2, 'gray']])[0], vehicle: 'van' },
  ...parkedAt(true, [[-73, 'navy'], [12.6, 'slate'], [18.8, 'bordeaux'], [31, 'gray'], [37.2, 'blue'], [51, 'sand'], [57.4, 'slate'], [70, 'navy'], [83, 'gray'], [96, 'green'], [146, 'slate']]),
  ...parkedAt(false, [[-60, 'gray'], [-45, 'blue'], [4, 'navy'], [21, 'gray'], [27.4, 'green'], [48, 'slate'], [66, 'bordeaux'], [84, 'gray'], [104, 'navy'], [154, 'sand'], [172, 'gray']]),
];

const PHASES: PhaseKey[] = []; // no signals

const clip1: ClipSpec = {
  id: 'mistake-1',
  label: D('Fehler 1', 'Mistake 1'),
  duration: 16.2,
  phases: PHASES,
  cars: [
    { id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: LEARNER, keys: drive([[-1, 13.3], [18, 13.3]], -70) },
    oncoming('on1', 'blue', 175),
    ...parked,
  ],
  captions: [
    { t: 0, text: D('Dienstag, 10 Uhr. Du fährst mit fast 50 durch die Holzmühlenstraße.', 'Tuesday, 10:00. You drive along Holzmühlenstraße at almost 50.') },
    { t: 2.8, text: D('Rechts am Laternenmast hängt ein hohes Schild. Gleich danach beginnt die Reihe der parkenden Autos.', 'A tall sign hangs on the lamp post on the right. The row of parked cars starts right after it.') },
    { t: 6.2, text: D('Du achtest nur auf die parkenden Autos und übersiehst das Schild.', 'You only watch the parked cars and miss the sign.') },
    { t: 9.2, text: D('Zu schnell! Heute ist ein Wochentag, und es ist Vormittag. Also gilt hier die 30: Mo-Fr 6-19 h.', 'Too fast! It is a weekday morning, so the 30 applies here: Mo-Fr 6-19 h.') },
    { t: 12.8, text: D('Die 30 gilt 150 m lang. Du fährst hier fast 20 km/h zu schnell.', 'The 30 applies for 150 m. You are almost 20 km/h too fast here.') },
  ],
};

const clip2: ClipSpec = {
  id: 'right',
  label: D('Richtig', 'Right'),
  duration: 32.4,
  phases: PHASES,
  // the panel on the right while reading it, the grey back on the left at the end
  glances: [{ from: 5, to: 8.1, yaw: -14, ease: 0.6 }, { from: 21.6, to: 24.8, yaw: 14, ease: 0.7 }],
  cars: [
    { id: 'learner', role: 'learner', colour: 'red', arm: 'S', path: LEARNER, keys: drive([[-1, 13.3], [1.6, 13.3], [6.2, SLOW], [26.9, SLOW], [31.4, 13.4], [34, 13.4]], -88) },
    oncoming('on1', 'blue', 190),
    ...parked,
  ],
  captions: [
    { t: 0, text: D('Rechts am Laternenmast siehst du früh ein hohes weißes Schild mit einer 30. Du wirst langsamer.', 'You spot a tall white sign with a 30 early, on the lamp post on the right. You slow down.') },
    { t: 3.6, text: D('Unter der 30 stehen drei Zusätze: Kindergarten, 150 m und Mo-Fr 6-19 h.', 'Below the 30 there are three plates: Kindergarten, 150 m and Mo-Fr 6-19 h.') },
    { t: 7.8, text: D('Heute ist Dienstag, 10 Uhr: Die 30 gilt für dich.', 'Today is Tuesday, 10:00: the 30 applies to you.') },
    { t: 11.2, text: D('Du bleibst die ganzen 150 m bei 30 und achtest auf Kinder zwischen den Autos.', 'You stay at 30 for the whole 150 m and watch for children between the cars.') },
    { t: 15.8, text: D('Tipp vom Fahrlehrer: Zähl die Laternen. Drei Laternen nach dem Schild sind hier etwa 150 m.', 'Tip from an instructor: count the lamp posts. Three lamp posts after the sign are about 150 m here.') },
    { t: 20.6, text: D('Links siehst du die graue Rückseite vom Schild der Gegenrichtung. Hier endet die 30.', 'On the left you see the grey back of the sign for the other direction. The 30 ends here.') },
    { t: 26.9, text: D('Jetzt gilt wieder 50, wenn kein anderes Schild steht.', 'Now 50 applies again, unless another sign says otherwise.') },
  ],
};

export const HAMBURG_HOLZMUEHLENSTRASSE: SpotScene = {
  id: 'hamburg-holzmuehlenstrasse',
  topView: [-48, -242, 96, 360],
  follow: [56, 42],
  roads,
  cuts: [],
  islands: [],
  lines,
  highlight: { x: LAMP_X + 1.7, y: 1, r: 3 }, // the icon of the panel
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
  lamps,
  pylons: [],
  stops: {
    // nobody has to wait for the learner's road; the side streets have stop lines
    S: { p: [LANE_X, -28], n: [0, 1] },
    N: { p: [-LANE_X, -12], n: [0, -1] },
    W: { p: [-9.7, -20], n: [1, 0] },
    E: { p: [9.7, -20], n: [-1, 0] },
  },
  clips: [clip1, clip2],
  credit: { link: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' },
};
