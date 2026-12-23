import { describe, it, expect } from 'vitest';
import { HAMBURG_BAUERBERG as SCENE } from '../data/spotScenes/hamburgBauerberg';
import { getSpotScene } from '../data/spotScenes';
import { getSpot } from '../data/examSpots';
import { layoutSignIcons, onAsphalt, type ArmId, type ClipSpec } from '../data/spotScenes/types';
import { carCorners, captionIndexAt, glanceAt, signalsAt, stateAt, stepTime, type CarState } from './spotTimeline';

const DT = 1 / 60;
const frames = (clip: ClipSpec) => Array.from({ length: Math.round(clip.duration / DT) + 1 }, (_, i) => Math.min(i * DT, clip.duration));
const clipOf = (id: string) => SCENE.clips.find((c) => c.id === id)!;
const ROLL = clipOf('mistake-1');
const RUN = clipOf('mistake-2');
const RIGHT = clipOf('right');
const car = (clip: ClipSpec, t: number, id: string): CarState => stateAt(clip, t).cars.find((c) => c.id === id)!;
const learner = (clip: ClipSpec, t: number) => car(clip, t, 'learner');
const isParked = (clip: ClipSpec, id: string) => !!clip.cars.find((q) => q.id === id)!.parked;
const captionStart = (clip: ClipSpec, text: RegExp) => clip.captions.find((c) => text.test(c.text.de))!.t;
const SKIPS = RIGHT.cars[0].skips!;

function overlap(a: CarState, b: CarState): boolean {
  if (Math.hypot(a.x - b.x, a.y - b.y) > 9) return false;
  const [pa, pb] = [carCorners(a), carCorners(b)];
  return [a, b].every((c) => [[Math.cos(c.heading), Math.sin(c.heading)], [-Math.sin(c.heading), Math.cos(c.heading)]].every(([ax, ay]) => {
    const [qa, qb] = [pa, pb].map((ps) => ps.map(([x, y]) => x * ax + y * ay));
    return Math.max(...qa) > Math.min(...qb) && Math.max(...qb) > Math.min(...qa);
  }));
}
/** Metres of the car's front beyond the stop line of an arm, negative before it. */
const past = (arm: ArmId, c: CarState) => {
  const { p, n } = SCENE.stops[arm];
  return Math.max(...carCorners(c).map((q) => (q[0] - p[0]) * n[0] + (q[1] - p[1]) * n[1]));
};
/** The learner is near the last light. */
const atEnd = (c: CarState) => c.x > 364;
const SIGN = (kind: string) => SCENE.signs.filter((s) => s.kind === kind);

describe('spot scene: Bauerberg', () => {
  it('is registered, attached to its spot and has both mistakes and the right way', () => {
    expect(getSpotScene('hamburg-bauerberg')).toBe(SCENE);
    const spot = getSpot('hamburg-bauerberg')!;
    expect(spot.sceneId).toBe(SCENE.id);
    expect(SCENE.clips.map((c) => c.id)).toEqual(['mistake-1', 'mistake-2', 'right']);
    expect(spot.mistakes).toHaveLength(2);
    expect(spot.mistakes[1].why.de).toBe('Nach dem Zebrastreifen musst du Vorfahrt gewähren und darfst nur nach rechts. Die Ampel kommt erst beim Abbiegen, deshalb übersieht man sie leicht. Über Rot beendet die Prüfung sofort.');
    expect(spot.localTip!.de).toMatch(/Stand der Strecke: März 2026\. Wegen der U-Bahn-Baustelle kann sich die Lage geändert haben\.$/);
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: no jumps outside the skipped parts, no speed jumps, no collisions, everyone on the asphalt', (id) => {
    const clip = clipOf(id);
    let prev = stateAt(clip, 0);
    frames(clip).slice(1).forEach((t, i) => {
      const cur = stateAt(clip, t);
      const cut = clip.cars[0].skips?.some((q) => prev.t < q.t && t >= q.t);
      cur.cars.forEach((c, k) => {
        const p = prev.cars[k];
        if (!c.visible) return;
        if (!(cut && c.role === 'learner')) {
          expect(Math.hypot(c.x - p.x, c.y - p.y), `${c.id} step at ${t.toFixed(2)}`).toBeLessThan(0.25);
          expect(Math.abs(Math.atan2(Math.sin(c.heading - p.heading), Math.cos(c.heading - p.heading))), `${c.id} heading at ${t.toFixed(2)}`).toBeLessThan(0.05);
        }
        // people set off at once
        if (c.vehicle !== 'pedestrian' && c.vehicle !== 'cyclist') expect(Math.abs(c.speed - p.speed) / DT, `${c.id} at ${t.toFixed(2)}`).toBeLessThan(clip === RUN && t > 12 ? 6 : 4); // the instructor brakes hard
      });
      prev = cur;
      if (i % 4) return;
      for (const a of cur.cars.filter((c) => c.visible && (c.speed > 0 || c.role === 'learner'))) {
        for (const b of cur.cars) if (a !== b && b.visible) expect(overlap(a, b), `${a.id} and ${b.id} at ${t.toFixed(2)}`).toBe(false);
        if (a.vehicle === 'car') for (const p of carCorners(a)) expect(onAsphalt(SCENE, p), `${a.id} at ${t.toFixed(2)}`).toBe(true);
      }
    });
    const still = stateAt(clip, 0).cars.filter((c) => isParked(clip, c.id));
    expect(still.length).toBeGreaterThan(3);
    still.forEach((a, i) => {
      still.slice(i + 1).forEach((b) => expect(overlap(a, b), `${a.id} and ${b.id}`).toBe(false));
      for (const p of carCorners(a)) expect(onAsphalt(SCENE, p), a.id).toBe(true);
    });
  });

  it('the learner turns with a realistic radius, indicates right in both turns and keeps to the right lane before the first light', () => {
    for (const clip of SCENE.clips) for (const t of frames(clip)) {
      const c = learner(clip, t);
      expect(Math.abs(c.curvature), `${clip.id} at ${t.toFixed(2)}`).toBeLessThan(0.2);
      expect(c.speed ** 2 * Math.abs(c.curvature), `${clip.id} sideways at ${t.toFixed(2)}`).toBeLessThan(4);
      if (c.curvature < -0.12 && c.speed > 1) expect(c.indicator, `${clip.id} at ${t.toFixed(2)}`).toBe('right');
      if (c.y < 0 && past('S', c) < 0) {
        // the lane is 3.2 m wide
        const { p, n } = SCENE.stops.S;
        for (const q of carCorners(c)) expect(Math.abs((q[0] - p[0]) * -n[1] + (q[1] - p[1]) * n[0]), `${clip.id} at ${t.toFixed(2)}`).toBeLessThan(1.6);
      }
    }
  });

  it('green arrow: mast on the right with the priority sign, the plate right of the red lamp, everything facing the learner', () => {
    const { n } = SCENE.stops.S;
    const right = [n[1], -n[0]];
    const mast = SCENE.signals.find((s) => s.arm === 'S' && s.low)!;
    const [plate] = SIGN('s720');
    expect((plate.x - mast.x) * right[0] + (plate.y - mast.y) * right[1]).toBeGreaterThan(0.3);
    expect(plate.z).toBeCloseTo(mast.z + 0.37, 1); // height of the red lamp
    for (const s of [mast, plate, SIGN('s306')[0]]) expect(Math.cos(s.facing) * n[0] + Math.sin(s.facing) * n[1]).toBeLessThan(-0.99);
    expect(SCENE.signals.some((s) => s.arm === 'S' && !s.low)).toBe(true); // and one on the arm over the lanes
    expect(onAsphalt(SCENE, mast.foot)).toBe(false);
  });

  it('right: about three seconds of full stop before the first line, look left, shoulder check, then the turn; the light stays red', () => {
    const still = frames(RIGHT).filter((t) => t < 12 && learner(RIGHT, t).speed < 0.05);
    expect(still.length * DT).toBeGreaterThan(2.9);
    for (const t of still) { expect(past('S', learner(RIGHT, t))).toBeLessThan(-0.3); expect(past('S', learner(RIGHT, t))).toBeGreaterThan(-1.5); }
    const over = frames(RIGHT).find((t) => past('S', learner(RIGHT, t)) > 0)!;
    expect(over).toBeGreaterThan(still[still.length - 1]);
    const [left, shoulder] = RIGHT.glances!;
    expect(left.yaw).toBeGreaterThan(0);
    expect(shoulder.kind).toBe('shoulder');
    expect(shoulder.yaw).toBeLessThan(0);
    const turn = frames(RIGHT).find((t) => learner(RIGHT, t).curvature < -0.05)!;
    expect(left.to).toBeLessThan(shoulder.from);
    expect(shoulder.to).toBeLessThan(turn);
    for (const clip of SCENE.clips) for (const t of frames(clip)) expect(signalsAt(clip, t).S).toBe('red');
    // the car from the left is through before the learner rolls into the junction
    expect(car(RIGHT, over, 'left').y).toBeGreaterThan(10);
  });

  it('mistake 1: rolls over the first line at red and never stands', () => {
    for (const t of frames(ROLL)) expect(learner(ROLL, t).speed, `t=${t.toFixed(2)}`).toBeGreaterThan(2.5);
    const over = frames(ROLL).find((t) => past('S', learner(ROLL, t)) > 0)!;
    expect(signalsAt(ROLL, over).S).toBe('red');
    expect(captionStart(ROLL, /rollst bei Rot/)).toBeCloseTo(over, 0);
    expect(learner(ROLL, ROLL.duration).y).toBeGreaterThan(15); // round the corner in Bauerberg
  });

  it('right: skips two straight parts forwards along the same road, announced and named in the captions', () => {
    expect(SKIPS).toHaveLength(2);
    SKIPS.forEach((q) => {
      expect(q.metres).toBeGreaterThan(100);
      const [a, b] = [learner(RIGHT, q.t - 1e-4), learner(RIGHT, q.t)];
      expect(Math.hypot(b.x - a.x, b.y - a.y)).toBeGreaterThan(100);
      expect(Math.abs(a.speed - b.speed)).toBeLessThan(0.05);
      expect(Math.abs(a.curvature)).toBeLessThan(0.02);
    });
    expect(captionStart(RIGHT, /überspringen wir ein Stück/)).toBeLessThan(SKIPS[0].t);
    expect(captionStart(RIGHT, /Wieder ein Stück weiter/)).toBe(SKIPS[1].t);
    for (const clip of [ROLL, RUN]) expect(clip.cars[0].skips).toBeUndefined();
  });

  it('right: stays at 30 in Bauerberg, keeps a metre from the parked cars and looks right before the one-way street', () => {
    const inside = frames(RIGHT).filter((t) => { const c = learner(RIGHT, t); return c.y > 12 && c.x < 355; });
    for (const t of inside) expect(learner(RIGHT, t).speed * 3.6, `t=${t.toFixed(2)}`).toBeLessThan(30.5);
    let nearest = 99;
    for (const t of inside) {
      const c = learner(RIGHT, t);
      for (const p of stateAt(RIGHT, t).cars.filter((q) => isParked(RIGHT, q.id))) {
        const along = (p.x - c.x) * Math.cos(c.heading) + (p.y - c.y) * Math.sin(c.heading);
        const side = Math.abs(-(p.x - c.x) * Math.sin(c.heading) + (p.y - c.y) * Math.cos(c.heading));
        if (Math.abs(along) < 4) nearest = Math.min(nearest, side - (p.width + c.width) / 2);
      }
    }
    expect(nearest).toBeGreaterThan(0.95);
    const look = RIGHT.glances![2];
    expect(look.yaw).toBeLessThan(0);
    const [a, b] = [learner(RIGHT, look.from), learner(RIGHT, look.to)];
    expect(Math.hypot(a.x - 140, a.y - 196)).toBeLessThan(30);
    expect(b.y).toBeLessThan(196); // done before the mouth
    expect(b.y).toBeGreaterThan(a.y);
  });

  it('right: waits before the zebra crossing for the pedestrian and the cyclist, then for the car from the left', () => {
    const zebra = Math.min(...SCENE.zebra.flat().map((p) => p[0]));
    const strip = SCENE.cycle[0];
    const wait = frames(RIGHT).filter((t) => t > SKIPS[1].t && learner(RIGHT, t).x < 358 && learner(RIGHT, t).speed < 0.05);
    expect(wait.length * DT).toBeGreaterThan(2);
    for (const t of wait) expect(Math.max(...carCorners(learner(RIGHT, t)).map((p) => p[0]))).toBeLessThan(zebra);
    const go = wait[wait.length - 1];
    // while it waits both cross in front of it; when it drives, the pedestrian has left its half of the road and the cyclist is over
    const bike = (t: number) => car(RIGHT, t, 'bike');
    expect(wait.some((t) => onAsphalt({ roads: [strip], islands: [], cuts: [] }, [bike(t).x, bike(t).y]))).toBe(true);
    expect(car(RIGHT, wait[0], 'ped1').y).toBeGreaterThan(learner(RIGHT, go).y + 1);
    const enter = frames(RIGHT).find((t) => t > go && Math.max(...carCorners(learner(RIGHT, t)).map((p) => p[0])) > zebra)!;
    expect(onAsphalt(SCENE, [car(RIGHT, enter, 'ped1').x, car(RIGHT, enter, 'ped1').y])).toBe(false);
    expect(bike(enter).y).toBeLessThan(324);
    // the car with priority is past the mouth before the learner reaches its road, and brakes only for its own red light
    const edge = frames(RIGHT).find((t) => Math.max(...carCorners(learner(RIGHT, t)).map((p) => p[0])) > 367.4)!;
    expect(car(RIGHT, edge, 'right-of-way').y).toBeLessThan(learner(RIGHT, edge).y + 3);
    expect(past('W', car(RIGHT, edge + 3, 'right-of-way'))).toBeLessThan(0);
  });

  it('right: never crosses red at the last light, stands at the line in the turn and goes on green', () => {
    const at = frames(RIGHT).filter((t) => atEnd(learner(RIGHT, t)));
    const still = at.filter((t) => learner(RIGHT, t).speed < 0.05);
    expect(still.length * DT).toBeGreaterThan(2);
    for (const t of still) expect(past('W', learner(RIGHT, t))).toBeGreaterThan(-2);
    const over = at.find((t) => past('W', learner(RIGHT, t)) > 0)!;
    for (const t of at) if (past('W', learner(RIGHT, t)) > 0) expect(signalsAt(RIGHT, t).W, `t=${t.toFixed(2)}`).toBe('green');
    expect(over).toBeGreaterThan(still[still.length - 1]);
    // nobody is on the crossing any more
    expect(onAsphalt(SCENE, [car(RIGHT, over, 'ped2').x, car(RIGHT, over, 'ped2').y])).toBe(false);
  });

  it('mistake 2: gives way properly, then the instructor stops it just past the red line, clear of the pedestrian', () => {
    const edge = frames(RUN).filter((t) => t < 11 && learner(RUN, t).speed < 0.05);
    expect(edge.length * DT).toBeGreaterThan(1);
    expect(past('W', learner(RUN, edge[0]))).toBeLessThan(-1);
    expect(RUN.glances!.map((g) => Math.sign(g.yaw))).toEqual([1, -1]);
    for (const t of frames(RUN)) expect(signalsAt(RUN, t).W).toBe('red');
    const end = learner(RUN, RUN.duration);
    expect(end.speed).toBeLessThan(0.05);
    expect(past('W', end)).toBeGreaterThan(0.5);
    expect(past('W', end)).toBeLessThan(2.5);
    const ped = car(RUN, RUN.duration, 'ped2');
    expect(Math.min(...carCorners(end).map((p) => Math.hypot(p[0] - ped.x, p[1] - ped.y)))).toBeGreaterThan(1.5);
    expect(captionStart(RUN, /^Rot!/)).toBeGreaterThan(frames(RUN).find((t) => past('W', learner(RUN, t)) > 0)!);
  });

  it('the end: 30 zone ends, zebra signs on both sides, give way with right only, and no light before the turn', () => {
    const [zone, giveWay] = [SIGN('s2742')[0], SIGN('s205')[0]];
    expect(SIGN('s350')).toHaveLength(2);
    expect(zone.x).toBeLessThan(SIGN('s350')[0].x);
    expect(giveWay.x).toBeGreaterThan(SIGN('s350')[0].x);
    expect(giveWay.plate).toBe('s209');
    for (const s of [zone, giveWay, ...SIGN('s350')]) expect(Math.cos(s.facing)).toBeLessThan(-0.95); // towards the west
    for (const s of SCENE.signals.filter((q) => q.arm === 'W')) {
      expect(Math.sin(s.facing)).toBeGreaterThan(0.95); // towards Rennbahnstrasse, not towards Bauerberg
      expect(s.y).toBeLessThan(SCENE.stops.W.p[1]);
      expect(s.source).toMatch(/not visible; assumed/);
    }
    for (const s of [...SCENE.signs, ...SCENE.signals.map((q) => ({ x: q.foot[0], y: q.foot[1] })), ...SCENE.lamps, ...SCENE.woods]) expect(onAsphalt(SCENE, [s.x, s.y]), `${s.x} ${s.y}`).toBe(false);
  });

  it('captions: bilingual, short, no dashes, long enough to read; smooth glances', () => {
    for (const clip of SCENE.clips) {
      clip.captions.forEach((c, i) => {
        const next = clip.captions[i + 1]?.t ?? clip.duration;
        expect(next - c.t, c.text.de).toBeGreaterThanOrEqual(Math.max(2.2, Math.max(c.text.de.length, c.text.en.length) * 0.03) - 1e-9);
        for (const lang of ['de', 'en'] as const) {
          expect(c.text[lang].length).toBeLessThan(110);
          expect(c.text[lang]).not.toMatch(/[\u2013\u2014]|durchgefallen|failed/);
        }
      });
      expect(captionIndexAt(clip, 0)).toBe(0);
      expect(stepTime(clip, 0, 1)).toBe(clip.captions[1].t);
      let prev = glanceAt(clip, 0);
      for (const t of frames(clip)) {
        const v = glanceAt(clip, t);
        expect(Math.abs(v - prev), `${clip.id} at ${t.toFixed(2)}`).toBeLessThan(0.06);
        prev = v;
      }
    }
  });

  it('view from above: icons beside the road, learner always inside the map, markings on the asphalt', () => {
    layoutSignIcons(SCENE).forEach((p) => expect(onAsphalt(SCENE, p)).toBe(false));
    const [vx, vy, vw, vh] = SCENE.topView;
    for (const clip of SCENE.clips) for (const t of frames(clip).filter((_, i) => i % 20 === 0)) {
      const me = learner(clip, t);
      expect(me.x > vx + 5 && me.x < vx + vw - 5 && -me.y > vy + 5 && -me.y < vy + vh - 5, `${clip.id} at ${t}`).toBe(true);
    }
    for (const q of [...SCENE.lines, ...SCENE.stopLines, ...SCENE.crossings, ...SCENE.zebra]) {
      const c: [number, number] = [q.reduce((n, p) => n + p[0], 0) / q.length, q.reduce((n, p) => n + p[1], 0) / q.length];
      expect(onAsphalt(SCENE, c), `marking at ${c}`).toBe(true);
    }
  });

  it('shows the date of the route and credits OpenStreetMap', () => {
    expect(SCENE.credit!.before).toEqual({ de: 'Stand der Strecke: März 2026. ', en: 'Route as of March 2026. ' });
    expect(SCENE.credit!.link).toBe('© OpenStreetMap contributors');
  });
});
