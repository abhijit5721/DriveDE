import { describe, it, expect } from 'vitest';
import { HAMBURG_SELGROS_AUSFAHRT as SCENE } from '../data/spotScenes/hamburgSelgrosAusfahrt';
import { getSpotScene } from '../data/spotScenes';
import { layoutSignIcons, onAsphalt, type ClipSpec, type SignalColour } from '../data/spotScenes/types';
import { carCorners, captionIndexAt, glanceAt, signalsAt, stateAt, stepTime, CAR_LENGTH, type CarState } from './spotTimeline';

const DT = 1 / 60;
const frames = (clip: ClipSpec) => Array.from({ length: Math.round(clip.duration / DT) + 1 }, (_, i) => Math.min(i * DT, clip.duration));
const clipOf = (id: string) => SCENE.clips.find((c) => c.id === id)!;
const car = (clip: ClipSpec, t: number, id: string): CarState => stateAt(clip, t).cars.find((c) => c.id === id)!;

function project(poly: [number, number][], ax: number, ay: number): [number, number] {
  const ps = poly.map(([x, y]) => x * ax + y * ay);
  return [Math.min(...ps), Math.max(...ps)];
}
/** Separating axis test for two car rectangles. */
function overlap(a: CarState, b: CarState): boolean {
  const pa = carCorners(a);
  const pb = carCorners(b);
  for (const c of [a, b]) {
    for (const [ax, ay] of [[Math.cos(c.heading), Math.sin(c.heading)], [-Math.sin(c.heading), Math.cos(c.heading)]]) {
      const [a0, a1] = project(pa, ax, ay);
      const [b0, b1] = project(pb, ax, ay);
      if (a1 <= b0 || b1 <= a0) return false;
    }
  }
  return true;
}

// main road frame of the scene: a along Glinder Strasse to the east, v to its left
const aOf = (x: number, y: number) => 0.943 * x - 0.334 * y;
const vOf = (x: number, y: number) => 0.334 * x + 0.943 * y;
const noseOf = (c: CarState) => ({ x: c.x + Math.cos(c.heading) * (c.length / 2), y: c.y + Math.sin(c.heading) * (c.length / 2) });
const MARK = SCENE.highlight;
const mid2 = (q: readonly (readonly [number, number])[]): [number, number] => [q.reduce((n, p) => n + p[0], 0) / q.length, q.reduce((n, p) => n + p[1], 0) / q.length];
/** The two strokes of the large X. */
const bigX = SCENE.lines.filter((q) => { const c = mid2(q); return Math.hypot(c[0] - MARK.x, c[1] - MARK.y) < 0.05; });

describe('spot scene: Selgros exit', () => {
  it('is registered and has the three clips like the first scene', () => {
    expect(getSpotScene('hamburg-selgros-ausfahrt')).toBe(SCENE);
    expect(SCENE.clips.map((c) => c.id)).toEqual(['mistake-1', 'mistake-2', 'right']);
  });

  it('is pure: same input, same output', () => {
    for (const clip of SCENE.clips) {
      expect(stateAt(clip, 6.37)).toEqual(stateAt(clip, 6.37));
      const first = JSON.stringify(stateAt(clip, 3));
      stateAt(clip, 9);
      expect(JSON.stringify(stateAt(clip, 3))).toBe(first);
    }
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: no jumps in position or heading, speeds plausible', (id) => {
    const clip = clipOf(id);
    let prev = stateAt(clip, 0);
    for (const t of frames(clip).slice(1)) {
      const cur = stateAt(clip, t);
      cur.cars.forEach((c, i) => {
        const p = prev.cars[i];
        if (!c.visible || !p.visible) return;
        expect(Math.hypot(c.x - p.x, c.y - p.y), `${c.id} step at ${t.toFixed(2)}`).toBeLessThan(0.25);
        let dh = Math.abs(c.heading - p.heading);
        if (dh > Math.PI) dh = 2 * Math.PI - dh;
        expect(dh, `${c.id} heading step at ${t.toFixed(2)}`).toBeLessThan(0.05);
      });
      prev = cur;
    }
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: no two cars ever overlap', (id) => {
    const clip = clipOf(id);
    for (const t of frames(clip)) {
      const cars = stateAt(clip, t).cars.filter((c) => c.visible);
      for (let i = 0; i < cars.length; i++) {
        for (let j = i + 1; j < cars.length; j++) {
          expect(overlap(cars[i], cars[j]), `${cars[i].id} and ${cars[j].id} at ${t.toFixed(2)}`).toBe(false);
        }
      }
    }
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: nobody crosses a stop line on red', (id) => {
    const clip = clipOf(id);
    const front = (c: CarState) => {
      const sl = SCENE.stops[c.arm];
      const n = noseOf(c);
      return (n.x - sl.p[0]) * sl.n[0] + (n.y - sl.p[1]) * sl.n[1];
    };
    let prev = stateAt(clip, 0);
    for (const t of frames(clip).slice(1)) {
      const cur = stateAt(clip, t);
      cur.cars.forEach((c, i) => {
        if (front(prev.cars[i]) <= 0 && front(c) > 0) expect(cur.signals[c.arm], `${c.id} crosses at ${t.toFixed(2)}`).toBe('green');
      });
      prev = cur;
    }
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: signals never conflict and keep the German order', (id) => {
    const clip = clipOf(id);
    const live = (c: SignalColour) => c !== 'red';
    for (const t of frames(clip)) {
      const s = stateAt(clip, t).signals;
      expect(live(s.N) && live(s.W), `conflict at ${t}`).toBe(false);
    }
    const order: SignalColour[] = ['red', 'redYellow', 'green', 'yellow'];
    for (const key of ['ns', 'we'] as const) {
      const seq = clip.phases.map((p) => p[key]);
      for (let i = 1; i < seq.length; i++) {
        if (seq[i] === seq[i - 1]) continue;
        expect(order[(order.indexOf(seq[i - 1]) + 1) % 4]).toBe(seq[i]);
      }
    }
    clip.phases.forEach((p, i) => {
      const q = clip.phases[i - 1];
      if (q && ((p.ns !== 'red' && q.ns === 'red' && q.we !== 'red') || (p.we !== 'red' && q.we === 'red' && q.ns !== 'red'))) throw new Error('no all-red gap');
    });
  });

  it('indicators are vehicle-relative and match the way the car turns', () => {
    for (const clip of SCENE.clips) {
      for (const t of frames(clip)) {
        for (const c of stateAt(clip, t).cars) {
          if (c.indicator === 'none' || Math.abs(c.curvature) < 0.08) continue;
          expect(c.curvature > 0 ? 'left' : 'right', `${clip.id} ${c.id} at ${t.toFixed(2)}`).toBe(c.indicator);
        }
      }
    }
  });

  it('the learner comes out of the car park in the left exit lane (straight and left) and stays in it up to the junction', () => {
    const lane = SCENE.arrows.find((a) => a.kind === 'straightLeft' && Math.sin(a.heading) < 0)!;
    const right = SCENE.arrows.find((a) => a.kind === 'right' && Math.sin(a.heading) < 0)!;
    expect(lane).toBeDefined();
    expect(right).toBeDefined();
    // the right-only lane is to the right of the learner's lane (west, as the learner drives south)
    expect(aOf(right.x, right.y)).toBeLessThan(aOf(lane.x, lane.y) - 2.5);
    for (const clip of SCENE.clips) {
      for (const t of frames(clip).filter((_, i) => i % 6 === 0)) {
        const l = car(clip, t, 'learner');
        if (vOf(l.x, l.y) > 0) expect(Math.abs(aOf(l.x, l.y) - aOf(lane.x, lane.y)), `${clip.id} t=${t.toFixed(1)}`).toBeLessThan(0.3);
      }
    }
  });

  it('right: waits at the line on red, rolls to the cross on green, lets straight cars and right-turners through, then turns into the left lane', () => {
    const clip = clipOf('right');
    const green = clip.phases.find((p) => p.ns === 'green')!.t;
    const sl = SCENE.stops.N;
    for (const t of frames(clip)) {
      const n = noseOf(car(clip, t, 'learner'));
      if (t < green) expect((n.x - sl.p[0]) * sl.n[0] + (n.y - sl.p[1]) * sl.n[1], `t=${t.toFixed(2)}`).toBeLessThanOrEqual(0);
    }
    // stops 0.5 to 1 m before the stop line
    const atLine = car(clip, 6.5, 'learner');
    const gapLine = -((noseOf(atLine).x - sl.p[0]) * sl.n[0] + (noseOf(atLine).y - sl.p[1]) * sl.n[1]);
    expect(gapLine).toBeGreaterThan(0.5);
    expect(gapLine).toBeLessThan(1.0);
    // in the middle: standing, the large X half a metre in front of the bumper
    const turnStart = 20.4;
    const mid = car(clip, 16, 'learner');
    expect(mid.speed).toBeLessThan(0.05);
    expect(Math.abs(mid.curvature)).toBeLessThan(0.04); // between the easing and the turn: hardly any steering in the path (radius over 25 m)
    const nose = noseOf(mid);
    const toEdge = vOf(nose.x, nose.y) - Math.max(...bigX.flat().map(([x, y]) => vOf(x, y)));
    expect(toEdge).toBeGreaterThan(0.25);
    expect(toEdge).toBeLessThan(0.75);
    // the X lies in front of the car and slightly to its right (west, as it faces south)
    const side = aOf(mid.x, mid.y) - aOf(MARK.x, MARK.y);
    expect(side).toBeGreaterThan(0.1);
    expect(side).toBeLessThan(1.2);
    // every oncoming car (straight and right-turners) has passed the learner before the turn starts
    const oncoming = clip.cars.filter((c) => c.arm === 'S');
    expect(oncoming.filter((c) => c.path === clip.cars.find((q) => q.id === 'rt1')!.path).length).toBeGreaterThanOrEqual(1);
    for (const o of oncoming) {
      const st = car(clip, turnStart, o.id);
      if (!st.visible) continue;
      // right-turners are already well east of the junction, straight cars in the car park entry
      if (o.id.startsWith('rt')) expect(aOf(st.x, st.y), o.id).toBeGreaterThan(30);
      else expect(vOf(st.x, st.y), o.id).toBeGreaterThan(20);
    }
    // the learner does not move while any oncoming car is still south of the eastbound carriageway or turning
    for (const t of frames(clip).filter((q) => q > 12.6 && q < turnStart)) expect(car(clip, t, 'learner').speed).toBeLessThan(0.05);
    // the glance to the right comes first, then the shoulder check; both end before the turn
    const [look, shoulder] = clip.glances!;
    expect(look.yaw).toBeLessThan(0);
    expect(shoulder.kind).toBe('shoulder');
    expect(look.to).toBeLessThan(shoulder.from);
    expect(shoulder.to).toBeLessThanOrEqual(turnStart);
    expect(glanceAt(clip, 17.5)).toBeLessThan(-1);
    expect(glanceAt(clip, 19.7)).toBeGreaterThan(0.7);
    expect(glanceAt(clip, turnStart + 0.1)).toBe(0);
    // cross traffic stands while the learner turns
    for (const id of ['w2', 'e2']) expect(car(clip, 24, id).speed).toBeLessThan(0.05);
    // ends in the left lane of the eastbound carriageway, heading east
    const end = car(clip, clip.duration, 'learner');
    expect(vOf(end.x, end.y)).toBeCloseTo(-6.65, 0);
    expect(Math.abs(Math.atan2(Math.sin(end.heading - Math.atan2(-0.334, 0.943)), Math.cos(end.heading - Math.atan2(-0.334, 0.943))))).toBeLessThan(0.05);
    // the right-turners end in the right lane, beside the learner's lane
    const rt = car(clip, 15.5, 'rt2');
    expect(vOf(rt.x, rt.y)).toBeCloseTo(-9.95, 0);
  });

  it.each([['mistake-1', 0, 8.2, 8.9], ['right', 6.5, 16, 20.4]])('%s: straight at the line and past the island, then angled 10 to 16 degrees left before the X, then one smooth left turn', (id, tLine, tWait, tGo) => {
    const clip = clipOf(id);
    /** Degrees left of straight ahead (south in the main road frame). */
    const leftOf = (c: CarState) => { const d = c.heading - (Math.atan2(0.943, 0.334) - Math.PI); return (Math.atan2(Math.sin(d), Math.cos(d)) * 180) / Math.PI; };
    const line = car(clip, tLine, 'learner');
    expect(line.speed).toBeLessThan(0.05);
    expect(Math.abs(leftOf(line))).toBeLessThan(0.5);
    const wait = car(clip, tWait, 'learner');
    expect(wait.speed).toBeLessThan(0.05);
    expect(leftOf(wait)).toBeGreaterThan(10);
    expect(leftOf(wait)).toBeLessThan(16);
    // no part of the car is on the X, but it stands close to it
    const gap = Math.min(...carCorners(wait).map(([x, y]) => vOf(x, y))) - Math.max(...bigX.flat().map(([x, y]) => vOf(x, y)));
    expect(gap).toBeGreaterThan(0.2);
    expect(gap).toBeLessThan(0.75);
    // the X is in front of the car: the two overlap across the lane
    expect(Math.min(...carCorners(wait).filter(([x, y]) => vOf(x, y) < -2.5).map(([x, y]) => aOf(x, y)))).toBeLessThan(aOf(MARK.x, MARK.y) + 0.8);
    let prev = car(clip, tLine, 'learner');
    for (const t of frames(clip).filter((q) => q > tLine)) {
      const c = car(clip, t, 'learner');
      const rear = vOf(c.x - Math.cos(c.heading) * 2.2, c.y - Math.sin(c.heading) * 2.2);
      if (rear > 8) expect(Math.abs(leftOf(c)), `past the island t=${t.toFixed(2)}`).toBeLessThan(0.5);
      // the heading only ever turns left, in small steps, and the car moves where it points (no sideways slide)
      expect(leftOf(c) - leftOf(prev), `t=${t.toFixed(2)}`).toBeGreaterThan(-0.05);
      expect(leftOf(c) - leftOf(prev), `t=${t.toFixed(2)}`).toBeLessThan(2);
      const step = Math.hypot(c.x - prev.x, c.y - prev.y);
      if (step > 0.01) {
        const slide = Math.atan2(c.y - prev.y, c.x - prev.x) - (c.heading + prev.heading) / 2;
        expect(Math.abs(Math.atan2(Math.sin(slide), Math.cos(slide))), `slide t=${t.toFixed(2)}`).toBeLessThan(0.05);
      }
      // a turn a car can drive
      expect(Math.abs(c.curvature)).toBeLessThan(0.21);
      if (t > tWait && t < tGo) expect(leftOf(c)).toBeCloseTo(leftOf(wait), 1);
      prev = c;
    }
    // the way for oncoming straight cars stays free by at least 1 m beside the waiting car
    const reach = Math.max(...carCorners(wait).map(([x, y]) => aOf(x, y)));
    for (const o of clip.cars.filter((q) => q.arm === 'S')) {
      for (const t of frames(clip).filter((q) => q < tGo)) {
        const c = car(clip, t, o.id);
        if (!c.visible || vOf(c.x, c.y) < -8 || vOf(c.x, c.y) > 5) continue;
        expect(Math.min(...carCorners(c).map(([x, y]) => aOf(x, y))) - reach, `${o.id} t=${t.toFixed(2)}`).toBeGreaterThan(1);
      }
    }
  });

  it('mistake 1: the learner turns as soon as the straight cars are through, and the oncoming right-turner has to brake hard', () => {
    const clip = clipOf('mistake-1');
    // the learner sets off while the right-turner is still on its way
    const go = 8.9;
    const rt = car(clip, go, 'right-turner');
    expect(rt.speed).toBeGreaterThan(4);
    expect(aOf(rt.x, rt.y)).toBeLessThan(15);
    // the right-turner brakes to a stop on its curve while the learner crosses in front of it
    let minSpeed = Infinity;
    let hardest = 0;
    for (let t = 9; t < 13.4; t += DT) {
      const s = car(clip, t, 'right-turner');
      minSpeed = Math.min(minSpeed, s.speed);
      const s2 = car(clip, t + DT, 'right-turner');
      hardest = Math.min(hardest, (s2.speed - s.speed) / DT);
    }
    expect(minSpeed).toBeLessThan(0.05);
    expect(hardest).toBeLessThan(-4); // hard braking, m/s2
    expect(car(clip, 11.5, 'right-turner').brake).toBe(true);
    // the learner drives off past it
    const l = car(clip, clip.duration, 'learner');
    expect(aOf(l.x, l.y)).toBeGreaterThan(40);
  });

  it('mistake 2: the learner misses the short green and has to stop at the line on yellow; the car ahead got through', () => {
    const clip = clipOf('mistake-2');
    const sl = SCENE.stops.N;
    const over = (c: CarState) => { const n = noseOf(c); return (n.x - sl.p[0]) * sl.n[0] + (n.y - sl.p[1]) * sl.n[1]; };
    for (const t of frames(clip)) expect(over(car(clip, t, 'learner'))).toBeLessThanOrEqual(0);
    const yellow = clip.phases.find((p) => p.ns === 'yellow')!.t;
    const atYellow = car(clip, yellow, 'learner');
    expect(-over(atYellow)).toBeGreaterThan(8); // far enough to stop calmly
    expect(car(clip, clip.duration, 'learner').speed).toBeLessThan(0.05);
    // the car ahead was over the line before the yellow
    let crossed = -1;
    for (const t of frames(clip)) if (crossed < 0 && over(car(clip, t, 'lead')) > 0) crossed = t;
    expect(crossed).toBeGreaterThan(0);
    expect(crossed).toBeLessThan(yellow);
    // cross traffic drives in front of the learner afterwards
    expect(car(clip, 12, 'w').speed).toBeGreaterThan(3);
  });

  it('signal heads: at least two per approach, facing their traffic; the learner obeys the north heads', () => {
    for (const arm of ['S', 'N', 'W', 'E'] as const) expect(SCENE.signals.filter((q) => q.arm === arm).length).toBeGreaterThanOrEqual(2);
    for (const h of SCENE.signals) {
      const n = SCENE.stops[h.arm].n;
      expect(Math.cos(h.facing) * n[0] + Math.sin(h.facing) * n[1], h.id).toBeLessThan(-0.9);
      expect(h.z).toBeGreaterThan(2);
      expect(onAsphalt(SCENE, [h.foot[0], h.foot[1]]), `mast of ${h.id}`).toBe(false);
      expect(h.source.length).toBeGreaterThan(5);
    }
    const own = SCENE.signals.filter((h) => h.own);
    // one low head on the island (left) and one on the right kerb, none on an arm over the road
    expect(own.length).toBe(2);
    const lane = SCENE.stops.N.p;
    expect(own.map((h) => Math.sign(aOf(h.x, h.y) - aOf(lane[0], lane[1]))).sort()).toEqual([-1, 1]);
    for (const h of own) {
      expect(h.low).toBe(true);
      expect(Math.hypot(h.x - h.foot[0], h.y - h.foot[1])).toBeLessThan(0.5);
    }
    expect(own.every((h) => h.arm === 'N')).toBe(true);
    for (const clip of SCENE.clips) {
      for (const t of frames(clip).filter((_, i) => i % 15 === 0)) {
        const st = stateAt(clip, t);
        expect(st.signals).toEqual(signalsAt(clip, t));
        const key = clip.phases.filter((p) => p.t <= t).pop() ?? clip.phases[0];
        expect(st.signals.N).toBe(key.ns);
        expect(st.signals.E).toBe(key.we);
      }
    }
  });

  it('signs as seen in the video: 205 and a white plate on both own masts, no entry on both sides of the off-ramp, 222 below the right one', () => {
    const of = (k: string) => SCENE.signs.filter((q) => q.kind === k);
    expect(SCENE.signs.map((q) => q.kind).sort()).toEqual(['dirMast', 'plateCyclePed', 'plateCyclePed', 's205', 's205', 's222', 's267', 's267']);
    for (const h of SCENE.signals.filter((q) => q.own)) {
      const on = (k: string) => of(k).find((q) => Math.hypot(q.x - h.x, q.y - h.y) < 0.1)!;
      expect(on('s205').z).toBeGreaterThan(h.z + 0.9);
      expect(on('plateCyclePed').z).toBeLessThan(h.z - 0.7);
    }
    // the off-ramp lies between a = 3.0 and a = 9.6; the learner faces south, so its right is the smaller a
    const [right, left] = of('s267').sort((p, q) => aOf(p.x, p.y) - aOf(q.x, q.y));
    expect(aOf(right.x, right.y)).toBeLessThan(3.0);
    expect(aOf(left.x, left.y)).toBeGreaterThan(9.6);
    const keep = of('s222')[0];
    expect(Math.hypot(keep.x - right.x, keep.y - right.y)).toBeLessThan(0.1);
    expect(keep.z).toBeLessThan(right.z - 0.7);
    expect(Math.hypot(of('dirMast')[0].x - left.x, of('dirMast')[0].y - left.y)).toBeLessThan(3);
    for (const s of SCENE.signs) {
      expect(Math.cos(s.facing) * SCENE.stops.N.n[0] + Math.sin(s.facing) * SCENE.stops.N.n[1], s.kind).toBeLessThan(-0.99);
      expect(onAsphalt(SCENE, [s.x, s.y]), s.kind).toBe(false);
    }
    // the icons of the view from above stay off the road, clear of the signal heads and apart from each other
    const icons = layoutSignIcons(SCENE);
    icons.forEach((p, i) => {
      expect(onAsphalt(SCENE, p), `icon ${i}`).toBe(false);
      for (const h of SCENE.signals) expect(Math.hypot(p[0] - h.x, p[1] - h.y), `icon ${i} and ${h.id}`).toBeGreaterThan(1.8);
      icons.slice(i + 1).forEach((q) => expect(Math.hypot(p[0] - q[0], p[1] - q[1]), `icon ${i}`).toBeGreaterThan(1.7));
    });
  });

  it('markings beyond the stop line: dashed line, red strip with blocks on both edges, one large X and four small crosses', () => {
    const vs = (qs: readonly (readonly (readonly [number, number])[])[]) => qs.flatMap((q) => q.map(([x, y]) => vOf(x, y)));
    const stop = Math.min(...vs(SCENE.stopLines.slice(0, 1)));
    const rows = [...new Set(SCENE.crossings.map((q) => Math.round(vOf(...mid2(q)) * 10) / 10))].sort((p, q) => q - p);
    expect(rows).toHaveLength(3);
    expect(stop - rows[0]).toBeCloseTo(1.5, 0);
    expect(SCENE.cycle).toHaveLength(1);
    const strip = vs(SCENE.cycle);
    const [far, near] = [Math.min(...strip), Math.max(...strip)];
    expect(rows[0] - near).toBeCloseTo(2.4, 1);
    expect(near - far).toBeCloseTo(2.5, 1);
    expect(rows[1]).toBeCloseTo(near, 1);
    expect(rows[2]).toBeCloseTo(far, 1);
    // the strip and its blocks run past the island tip over the entry too, the thin dashed line stays on the exit
    const as = (row: number) => SCENE.crossings.map(mid2).filter((c) => Math.abs(vOf(...c) - row) < 0.15).map((c) => aOf(...c));
    expect(Math.max(...as(rows[0]))).toBeLessThan(2.2);
    for (const row of rows.slice(1)) expect(as(row).filter((a) => a > 5.6 && a < 9.0).length).toBeGreaterThanOrEqual(3);
    const at = (a: number, v: number): [number, number] => [0.943 * a + 0.334 * v, -0.334 * a + 0.943 * v];
    const strips = { roads: SCENE.cycle, islands: [], cuts: [] };
    for (const [a, v] of [[-3, 9], [0.5, 9], [3.9, 8.8], [7.3, 9], [7.3, 10.2]]) {
      expect(onAsphalt(strips, at(a, v)), `strip at ${a}, ${v}`).toBe(true);
      expect(onAsphalt(SCENE, at(a, v)), `asphalt at ${a}, ${v}`).toBe(true);
    }
    expect(onAsphalt(strips, at(3.9, 10.2))).toBe(false); // not over the island
    // cars that enter the car park cross the strip in the entry lane, moving and straight
    for (const [id, ids] of [['mistake-1', ['o1', 'o2']], ['right', ['o1', 'o2']]] as const) {
      const clip = clipOf(id);
      for (const o of ids) {
        const on = frames(clip).map((t) => car(clip, t, o)).filter((c) => c.visible && onAsphalt(strips, [c.x, c.y]));
        expect(on.length, `${id} ${o}`).toBeGreaterThan(5);
        for (const c of on) {
          expect(aOf(c.x, c.y)).toBeGreaterThan(5.6 + 0.9);
          expect(aOf(c.x, c.y)).toBeLessThan(9.0 - 0.9);
          expect(c.speed).toBeGreaterThan(2);
          expect(c.speed).toBeLessThan(14);
        }
      }
    }
    // the first lane line of Glinder Strasse about 1.3 m beyond the strip
    expect(SCENE.lines.some((q) => Math.abs(far - 1.3 - vOf(...mid2(q))) < 0.15)).toBe(true);
    // the X: two strokes, about 2.8 m across, larger than the small crosses
    expect(bigX).toHaveLength(2);
    const span = (qs: typeof bigX) => { const v = vs(qs); return Math.max(...v) - Math.min(...v); };
    expect(span(bigX)).toBeGreaterThan(2.7);
    expect(span(bigX)).toBeLessThan(3.1);
    const centres = SCENE.lines.map(mid2);
    const small = centres.filter((c, i) => centres.some((d, j) => j > i && Math.hypot(c[0] - d[0], c[1] - d[1]) < 0.02) && Math.hypot(c[0] - MARK.x, c[1] - MARK.y) > 1);
    expect(small).toHaveLength(4);
    expect(small.filter((c) => Math.abs(far - 5 - vOf(...c)) < 0.5)).toHaveLength(2);
  });

  it('no brand text in the captions, and the map credit is set', () => {
    const text = JSON.stringify(SCENE.clips.map((c) => [c.label, c.captions]));
    expect(text).not.toMatch(/selgros/i);
    expect(SCENE.credit).toEqual({ link: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' });
  });

  it('glances: smooth, zero outside their windows', () => {
    for (const clip of SCENE.clips) {
      const windows = clip.glances ?? [];
      let prev = glanceAt(clip, 0);
      for (const t of frames(clip)) {
        const v = glanceAt(clip, t);
        expect(Math.abs(v - prev), `${clip.id} at ${t.toFixed(2)}`).toBeLessThan(0.06);
        prev = v;
        if (!windows.some((w) => t >= w.from && t <= w.to)) expect(v).toBe(0);
      }
    }
  });

  it('captions: bilingual, short, no dashes, in time order, the cross is named when the learner drives to it', () => {
    for (const clip of SCENE.clips) {
      let last = -1;
      clip.captions.forEach((c) => {
        expect(c.t).toBeGreaterThan(last);
        last = c.t;
        for (const lang of ['de', 'en'] as const) {
          expect(c.text[lang].length).toBeGreaterThan(10);
          expect(c.text[lang].length).toBeLessThan(120);
          expect(c.text[lang]).not.toMatch(/[\u2013\u2014]/);
        }
      });
      expect(captionIndexAt(clip, 0)).toBe(0);
      expect(stepTime(clip, 0, 1)).toBe(clip.captions[1].t);
      expect(stepTime(clip, clip.duration, -1)).toBeLessThan(clip.duration);
    }
    for (const id of ['mistake-1', 'right']) expect(clipOf(id).captions.some((c) => /Kreuz auf dem Boden/.test(c.text.de) && /cross on the ground/.test(c.text.en))).toBe(true);
  });

  it('arrows lie on the road; cars that drive over an arrow do what it says', () => {
    for (const a of SCENE.arrows) expect(onAsphalt(SCENE, [a.x, a.y]), `${a.kind} at ${a.x},${a.y}`).toBe(true);
    let checked = 0;
    for (const clip of SCENE.clips) {
      for (const a of SCENE.arrows) {
        for (const c of clip.cars) {
          for (let t = 0; t < clip.duration - 2; t += 0.25) {
            const st = car(clip, t, c.id);
            if (!st.visible || st.speed < 0.5) continue;
            const dh = Math.atan2(Math.sin(st.heading - a.heading), Math.cos(st.heading - a.heading));
            if (Math.hypot(st.x - a.x, st.y - a.y) > 1.3 || Math.abs(dh) > 0.5) continue;
            let tb = clip.duration;
            while (tb > t && !car(clip, tb, c.id).visible) tb -= 0.25;
            if (tb - t < 2) continue;
            const b = car(clip, tb, c.id);
            const turn = Math.atan2(Math.sin(b.heading - st.heading), Math.cos(b.heading - st.heading));
            checked++;
            const what = `${clip.id} ${c.id} over a ${a.kind} arrow`;
            if (a.kind === 'left') expect(turn, what).toBeGreaterThan(0.35);
            else if (a.kind === 'right') expect(turn, what).toBeLessThan(-0.35);
            else if (a.kind === 'straight') expect(Math.abs(turn), what).toBeLessThan(0.45);
            else if (a.kind === 'straightLeft') expect(turn, what).toBeGreaterThan(-0.45);
            else expect(turn, what).toBeLessThan(0.45);
            break;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(3);
  });

  it('markings and crossing dots lie on the asphalt, never on an island', () => {
    for (const q of [...SCENE.crossings, ...SCENE.lines, ...SCENE.stopLines]) {
      const c: [number, number] = [q.reduce((n, p) => n + p[0], 0) / q.length, q.reduce((n, p) => n + p[1], 0) / q.length];
      expect(onAsphalt(SCENE, c), `marking at ${c}`).toBe(true);
    }
    // every car stays on the asphalt, never on an island
    for (const clip of SCENE.clips) {
      for (const t of frames(clip).filter((_, i) => i % 10 === 0)) {
        for (const c of stateAt(clip, t).cars.filter((q) => q.visible && Math.hypot(q.x, q.y) < 75)) {
          for (const p of carCorners(c)) expect(onAsphalt(SCENE, p), `${clip.id} ${c.id} corner off the asphalt at ${t.toFixed(1)}`).toBe(true);
        }
      }
    }
  });

  it('the learner\'s car is 4.4 m long (the X test above depends on it)', () => {
    expect(car(clipOf('right'), 0, 'learner').length).toBe(CAR_LENGTH);
  });
});
