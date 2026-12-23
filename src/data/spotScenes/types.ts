/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

// Reusable description of a junction animation. Metres, x = east, y = north, origin = junction centre.
// Heading is the angle from +x, counter-clockwise (north = PI/2).

export interface Bi { de: string; en: string }

export type ArmId = 'S' | 'N' | 'W' | 'E';
export type SignalColour = 'red' | 'redYellow' | 'green' | 'yellow';
export type CarColour = 'blue' | 'gray' | 'slate' | 'red' | 'green' | 'sand' | 'bordeaux' | 'navy';

/** Polygon in world metres (concave allowed, no holes, no self intersection). */
export type Poly = readonly (readonly [number, number])[];

/** [x, y, setback]. The corner at this point is rounded, starting `setback` metres before it. */
export type PathPoint = readonly [x: number, y: number, setback?: number];
/** Where on the path: metres from the start, first crossing of a coordinate, or the end. */
export type PathAnchor = number | { x: number } | { y: number } | 'end';
/** [time in s, where]. Speed is interpolated smoothly between keys (flat = standing still). */
export type Keyframe = readonly [t: number, at: PathAnchor];

export interface CarSpec {
  id: string;
  role: 'learner' | 'lead' | 'traffic';
  colour: CarColour;
  /** Default is a car (4.4 m); a bus is 12 m long and 2.55 m wide, a van (always white) 5 m and 1.95 m. People take `colour` as the colour of their jacket. */
  vehicle?: 'car' | 'bus' | 'van' | 'pedestrian' | 'cyclist';
  /** Stands parked for the whole clip: no brake lights. */
  parked?: boolean;
  /** Arm whose stop line and signal this car obeys. */
  arm: ArmId;
  path: readonly PathPoint[];
  keys: readonly Keyframe[];
  /** Long road: at time t the car goes on `metres` further along its path; that part is not shown and the player says so. `keys` count only the metres really driven. */
  skips?: readonly { t: number; metres: number }[];
  indicators?: readonly { from: number; to: number; side: 'left' | 'right' }[];
}

export interface PhaseKey { t: number; ns: SignalColour; we: SignalColour }

/**
 * A glance of the learner, shown as a soft view cone from the learner's car. `yaw` is in degrees, vehicle-relative,
 * positive = to the left. It eases in over `ease` seconds (default 0.8), holds, and eases out over the
 * last `ease` seconds, unless the window runs to the end of the clip (then it holds).
 */
export interface Glance {
  from: number;
  to: number;
  yaw: number;
  ease?: number;
  /** 'shoulder' = the check over the shoulder before a turn (named so in the picture); default = a look to the side. */
  kind?: 'shoulder';
}

export interface ClipSpec {
  id: string;
  label: Bi;
  duration: number;
  cars: readonly CarSpec[];
  /** Signal phases; empty in a scene without signals. */
  phases: readonly PhaseKey[];
  glances?: readonly Glance[];
  captions: readonly { t: number; text: Bi }[];
}

export interface SceneSignal {
  id: string;
  arm: ArmId;
  /** Where the lamp head hangs over the ground, in metres. */
  x: number;
  y: number;
  /** World angle the lamps face (towards approaching traffic). */
  facing: number;
  /** Mast foot. A head farther than 1 m from the foot hangs from an arm that starts here. */
  foot: readonly [number, number];
  /** A low head on the mast (the others hang on an arm over the road). */
  low?: boolean;
  /** One of the heads the learner has to obey (drawn a little larger). */
  own?: boolean;
  /** Tile of the street-view sheets that shows it (the position is read from there and the aerial photo). */
  source: string;
  /** Head height in metres (driver's view only). */
  z: number;
  /** Mast height in metres (driver's view only). */
  top: number;
}

export type SignKind = 's205' | 's222' | 's222l' | 's301' | 's306' | 's350' | 'chevron' | 'plateOest' | 'plateGlinder' | 'dirStack' | 'cityLimit' | 's267' | 'plateCyclePed' | 'dirMast' | 's274' | 's274v50' | 's2742' | 'plateWerktags' | 's274Kita' | 's250' | 's2741' | 'plateAnlieger' | 's209' | 's720';
export interface SceneSign {
  kind: SignKind;
  x: number;
  y: number;
  /** World angle of the face normal (the way the sign looks at its readers). */
  facing: number;
  /** Supplementary plate right below the sign, on the same post. */
  plate?: SignKind;
  /** Another sign right above it, on the same post. */
  above?: SignKind;
  /** Drawn this much larger than the other signs, so that it can be read from farther away (default 1). */
  scale?: number;
  /** The learner sees only its back: the icon in the view from above is plain grey. */
  back?: boolean;
  /** Stands on its own post from the ground (otherwise it hangs on a signal mast). */
  post?: boolean;
  /** Tile of the street-view sheets that shows it. */
  source: string;
  /** Centre height in metres (driver's view only). */
  z: number;
}

/** Upright block on a ground outline: a building (plain walls, flat roof) or a clipped hedge. Height in metres (driver's view only). */
export interface SceneBlock { kind: 'building' | 'hedge'; poly: Poly; h: number; /** Windows and storeys instead of a plain wall (driver's view only). */ facade?: Facade }

/** Wall colours (hex); `ground` = another colour for the ground floor, `balcony` = colour of balconies on the long walls. */
export interface Facade { wall: string; brick?: boolean; ground?: string; balcony?: string; /** Roof colour (default grey). */ roof?: string; /** Colour of a band along the top of the walls. */ fascia?: string }

/** Level crossing with open barriers and dark signals: nothing moves. */
export interface LevelCrossing {
  /** Centre line of the single track. */
  track: Poly;
  /** Flush panel where the road crosses the track. */
  deck: Poly;
  /** `facing` = towards the drivers it is meant for. Every mast has an upright barrier; `cross` = St Andrew's cross (201) under its signal, `arm` = arm of this length over the lane, with a second signal and cross. */
  masts: readonly { x: number; y: number; facing: number; cross?: boolean; arm?: number }[];
  source: string;
}

/** A big thing standing on the road for the whole clip: a parked truck or a skip container. */
export interface SceneProp { kind: 'truck' | 'skip'; x: number; y: number; heading: number }
/** Length and width in metres. */
export const PROP_SIZE: Record<SceneProp['kind'], readonly [number, number]> = { truck: [7.6, 2.4], skip: [4.6, 2] };

/** A point on the road and the direction of travel across it. A car front crossing it needs green. */
export interface StopLine { p: readonly [number, number]; n: readonly [number, number] }

export type ArrowKind = 'straight' | 'left' | 'right' | 'straightRight' | 'straightLeft';

export interface SpotScene {
  id: string;
  /** SVG viewBox for the view from above, in svg units (y flipped: svgY = -y). */
  topView: readonly [x: number, y: number, w: number, h: number];
  /**
   * Long road: the view from above is a window of this size [w, h] that moves with the learner inside `topView`, and in the driver's view
   * the shadows and the far tree line move along too.
   */
  follow?: readonly [w: number, h: number];
  /** The road also runs far to the east or west: ground and shadows are centred on it in that direction too (driver's view only). */
  wide?: boolean;
  /** Asphalt pieces. */
  roads: readonly Poly[];
  /** Other surfaces drawn on top of the asphalt pieces. */
  surfaces?: readonly { kind: 'cobble' | 'paved'; poly: Poly }[];
  crossing?: LevelCrossing;
  props?: readonly SceneProp[];
  /** Ground coloured cutouts that round corners of the asphalt. */
  cuts: readonly Poly[];
  /** Grass islands and medians (drawn over the asphalt). */
  islands: readonly Poly[];
  /** White markings, dashes already expanded. */
  lines: readonly Poly[];
  /** The marking the animation points at (short mark in the middle of the junction). */
  highlight: { x: number; y: number; /** Ring radius in metres (default 1.9). */ r?: number };
  stopLines: readonly Poly[];
  /** Signal-controlled pedestrian crossings (Furt): dashed lines, dashes already expanded. */
  crossings: readonly Poly[];
  /** Real zebra crossing (slip road). */
  zebra: readonly Poly[];
  /** Kerb lines. */
  kerbPaths: readonly (readonly [number, number])[][];
  cycle: readonly Poly[];
  /** Paved footpath (light surface) next to the road. */
  footpaths: readonly Poly[];
  arrows: readonly { x: number; y: number; heading: number; kind: ArrowKind }[];
  /** Road lettering such as BUS (none at this spot since the markings were renewed). */
  busMarks: readonly { x: number; y: number; heading: number }[];
  signals: readonly SceneSignal[];
  signs: readonly SceneSign[];
  /** Tree crowns at the edge of the picture (soft shapes). */
  trees: readonly { x: number; y: number; r: number; broad: boolean }[];
  /** Driver's view only: street lamps (arm = direction of the arm, radians), trees with a height, a mast with a poster and far pylons. */
  lamps: readonly { x: number; y: number; arm: number }[];
  /** `bush: false` = a street tree, never with a bush at its foot. */
  woods: readonly { x: number; y: number; h: number; broad: boolean; bush?: boolean }[];
  adMast?: { x: number; y: number };
  blocks?: readonly SceneBlock[];
  pylons: readonly { x: number; y: number; rot: number }[];
  stops: Record<ArmId, StopLine>;
  clips: readonly ClipSpec[];
  /** Source credit that this scene's data needs, shown under the animation: a link with optional text around it. */
  credit?: { before?: Bi; link: string; after?: string; href: string };
}

/** Polygons of a road arrow in world metres (convex pieces). */
export function arrowPolygons(kind: ArrowKind, x: number, y: number, heading: number): [number, number][][] {
  const rot = heading - Math.PI / 2;
  const c = Math.cos(rot);
  const s = Math.sin(rot);
  const tf = (p: [number, number]): [number, number] => [x + p[0] * c - p[1] * s, y + p[0] * s + p[1] * c];
  const head = (tip: [number, number], dx: number, dy: number): [number, number][] => {
    // triangle with tip, pointing along (dx, dy)
    const px = -dy;
    const py = dx;
    return [tip, [tip[0] - dx * 1.2 + px * 0.42, tip[1] - dy * 1.2 + py * 0.42], [tip[0] - dx * 1.2 - px * 0.42, tip[1] - dy * 1.2 - py * 0.42]];
  };
  const quad = (a: [number, number], dx: number, dy: number, len: number, w: number): [number, number][] => {
    const px = -dy * w;
    const py = dx * w;
    const b: [number, number] = [a[0] + dx * len, a[1] + dy * len];
    return [[a[0] + px, a[1] + py], [b[0] + px, b[1] + py], [b[0] - px, b[1] - py], [a[0] - px, a[1] - py]];
  };
  const out: [number, number][][] = [];
  // German direction arrow, about 4.6 m long: long slim shaft, slim triangular head (local y = driving direction)
  const hw = 0.13;
  const branch = (sg: number, y0: number) => {
    const d = Math.SQRT1_2;
    const start: [number, number] = [0, y0];
    out.push(quad(start, sg * d, d, 1.4, hw));
    out.push(head([sg * d * 2.4, y0 + d * 2.4], sg * d, d));
  };
  if (kind === 'straight' || kind === 'straightRight' || kind === 'straightLeft') {
    out.push(quad([0, -2.3], 0, 1, 3.4, hw), head([0, 2.3], 0, 1));
    if (kind === 'straightRight') branch(1, -0.2);
    if (kind === 'straightLeft') branch(-1, -0.2);
  } else {
    const sg = kind === 'left' ? -1 : 1;
    out.push(quad([0, -2.6], 0, 1, 3.0, hw));
    branch(sg, 0.35);
  }
  return out.map((poly) => poly.map(tf));
}

const inside = (p: readonly [number, number], poly: Poly): boolean => {
  let r = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const [xi, yi] = poly[i];
    const [xj, yj] = poly[j];
    if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) r = !r;
  }
  return r;
};

/** True where the point lies on the asphalt (not on an island, a cut-out or a footpath). */
export function onAsphalt(scene: Pick<SpotScene, 'roads' | 'islands' | 'cuts'>, p: readonly [number, number]): boolean {
  return scene.roads.some((q) => inside(p, q)) && !scene.islands.some((q) => inside(p, q)) && !scene.cuts.some((q) => inside(p, q));
}

/** Half width of a sign icon in the view from above, in metres. */
export const SIGN_ICON_R = 0.95;

/**
 * Where the small icon of every sign is drawn: next to its post, never on the asphalt, and clear of the signal heads and the other
 * icons. The first of a few candidates (behind the post, to its sides, farther back) that satisfies all of it is taken.
 */
export function layoutSignIcons(scene: Pick<SpotScene, 'roads' | 'islands' | 'cuts' | 'signals' | 'signs'>): [number, number][] {
  const placed: [number, number][] = [];
  const cands: [number, number][][] = scene.signs.map((g) => {
    const c = Math.cos(g.facing);
    const s = Math.sin(g.facing);
    return ([[1, 0], [0, 1.3], [0, -1.3], [1.8, 0], [1, 1.3], [1, -1.3], [0, 2.4], [0, -2.4], [2.6, 0], [1.8, 2], [1.8, -2], [3, 3], [3, -3], [-1.6, 0], [-0.6, 0], [2.3, 0]] as const).map(([back, side]): [number, number] => [g.x - c * back - s * side, g.y - s * back + c * side]);
  });
  const clear = (p: [number, number], r: number, skip: number) => scene.signals.every((g) => Math.hypot(g.x - p[0], g.y - p[1]) >= r) && placed.every((q, j) => j === skip || Math.hypot(q[0] - p[0], q[1] - p[1]) >= 2 * SIGN_ICON_R + 0.1);
  const gap = (p: [number, number], skip: number) => Math.min(...placed.filter((_, j) => j !== skip).map((q) => Math.hypot(q[0] - p[0], q[1] - p[1])), 99);
  // first pass looks only at the icons already placed; the later passes re-pick each icon against all the others (also the later ones)
  for (let pass = 0; pass < 4; pass++) {
    cands.forEach((cs, i) => {
      const off = cs.filter((p) => !onAsphalt(scene, p));
      // no fully clear spot: take the off-asphalt one that is furthest from the other icons
      const pick = off.find((p) => clear(p, 1.9, i)) ?? off.sort((x, y) => gap(y, i) - gap(x, i))[0] ?? cs[0];
      if (pass === 0) placed.push(pick);
      else if (!(clear(placed[i], 1.9, i) && !onAsphalt(scene, placed[i]))) placed[i] = pick;
    });
  }
  return placed;
}
