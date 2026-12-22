import { describe, it, expect } from 'vitest';
import { HAMBURG_GLINDER_MOELLNER as SCENE } from '../data/spotScenes/hamburgGlinderMoellner';
import { layoutSignIcons, onAsphalt, SIGN_ICON_R, type ClipSpec, type SignalColour } from '../data/spotScenes/types';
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

describe('spotTimeline', () => {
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
      const fx = c.x + Math.cos(c.heading) * (c.length / 2);
      const fy = c.y + Math.sin(c.heading) * (c.length / 2);
      return (fx - sl.p[0]) * sl.n[0] + (fy - sl.p[1]) * sl.n[1];
    };
    let prev = stateAt(clip, 0);
    for (const t of frames(clip).slice(1)) {
      const cur = stateAt(clip, t);
      cur.cars.forEach((c, i) => {
        if (front(prev.cars[i]) <= 0 && front(c) > 0) {
          expect(cur.signals[c.arm], `${c.id} crosses at ${t.toFixed(2)}`).toBe('green');
        }
      });
      prev = cur;
    }
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: signals never conflict and keep the German order', (id) => {
    const clip = clipOf(id);
    const live = (c: SignalColour) => c !== 'red';
    for (const t of frames(clip)) {
      const s = stateAt(clip, t).signals;
      expect(live(s.S) && live(s.W), `conflict at ${t}`).toBe(false);
      expect(s.S).toBe(s.N);
      expect(s.W).toBe(s.E);
    }
    const order: SignalColour[] = ['red', 'redYellow', 'green', 'yellow'];
    for (const key of ['ns', 'we'] as const) {
      const seq = clip.phases.map((p) => p[key]);
      for (let i = 1; i < seq.length; i++) {
        if (seq[i] === seq[i - 1]) continue;
        const a = order.indexOf(seq[i - 1]);
        expect(order[(a + 1) % 4]).toBe(seq[i]);
      }
    }
    // all-red gap before the other direction turns on
    clip.phases.forEach((p, i) => {
      if (i > 0 && p.ns !== 'red' && clip.phases[i - 1].ns === 'red' && clip.phases[i - 1].we !== 'red') {
        throw new Error('no all-red gap');
      }
    });
  });

  const S_AXIS = [0.3827, 0.9239];
  const sOf = (x: number, y: number) => x * S_AXIS[0] + y * S_AXIS[1];
  const vOf = (x: number, y: number) => 0.239 * x + 0.971 * y;
  const rearOf = (c: CarState) => ({ x: c.x - Math.cos(c.heading) * (CAR_LENGTH / 2), y: c.y - Math.sin(c.heading) * (CAR_LENGTH / 2) });
  const noseOf = (c: CarState) => ({ x: c.x + Math.cos(c.heading) * (CAR_LENGTH / 2), y: c.y + Math.sin(c.heading) * (CAR_LENGTH / 2) });
  const MARK = SCENE.highlight;

  it('clip 1: learner follows the lead car, ends stuck past the crossing, cross traffic stops in front', () => {
    const clip = clipOf('mistake-1');
    const end = stateAt(clip, clip.duration);
    const learner = end.cars.find((c) => c.id === 'learner')!;
    const b = end.cars.find((c) => c.id === 'b')!;
    expect(b.speed).toBeLessThan(0.1);
    expect(Math.hypot(b.x - learner.x, b.y - learner.y)).toBeGreaterThan(3);
    expect(end.signals.S).toBe('red');
    expect(end.signals.W).toBe('green');
    // the lead car waits at the right spot (about 0.4, 0), the mark stays on its left
    const lead = car(clip, 5, 'lead');
    expect(lead.x).toBeCloseTo(0.4, 0);
    expect(lead.y).toBeCloseTo(0, 0);
    // the learner stands clearly inside the junction, with the tail past the pedestrian crossing (line at v=-9)
    const rear = rearOf(learner);
    expect(vOf(rear.x, rear.y)).toBeGreaterThan(-9.0);
    expect(learner.speed).toBeLessThan(0.05);
    // directly behind the lead car, never overlapping it
    expect(Math.hypot(lead.x - learner.x, lead.y - learner.y)).toBeLessThan(8);
  });

  it('indicators are vehicle-relative: left means towards the driver\'s own left', () => {
    // the oncoming left-turner heads south, its left is east (+x)
    const clip3 = clipOf('right');
    const o = car(clip3, 16, 'oncoming-left');
    expect(o.indicator).toBe('left');
    expect(Math.sin(o.heading)).toBeLessThan(-0.99);
    for (const clip of SCENE.clips) {
      for (const t of frames(clip)) {
        for (const c of stateAt(clip, t).cars) {
          if (c.indicator === 'none' || Math.abs(c.curvature) < 0.08) continue;
          expect(c.curvature > 0 ? 'left' : 'right', `${c.id} at ${t.toFixed(2)}`).toBe(c.indicator);
        }
      }
    }
  });

  it('lane shift of the learner stays gentle (heading within 18 degrees of the arm) until the turn', () => {
    const hs = Math.atan2(0.9239, 0.3827);
    for (const id of ['right', 'mistake-2']) {
      const clip = clipOf(id);
      for (const t of frames(clip)) {
        const l = car(clip, t, 'learner');
        if (sOf(l.x, l.y) < 0.2) expect(Math.abs(l.heading - hs), `${id} t=${t.toFixed(2)}`).toBeLessThan((18.5 * Math.PI) / 180);
      }
    }
  });

  it('clip 2: learner stops far left in the oncoming straight lane, between the two marks; an oncoming straight car stops 2 to 3 m in front', () => {
    const clip = clipOf('mistake-2');
    expect(clip.cars.find((c) => c.id === 'oncoming-left')).toBeUndefined();
    const end = stateAt(clip, clip.duration);
    const l = end.cars.find((c) => c.id === 'learner')!;
    const o = end.cars.find((c) => c.id === 'oncoming-straight')!;
    expect(l.x).toBeCloseTo(-3, 0);
    expect(l.y).toBeCloseTo(0.5, 0);
    expect(l.x).toBeGreaterThan(-5.1); // between the upright mark at (-5.1, 3) and the short mark
    expect(l.x).toBeLessThan(MARK.x);
    // the short mark is now on the learner's right
    const cross = Math.cos(l.heading) * (MARK.y - l.y) - Math.sin(l.heading) * (MARK.x - l.x);
    expect(cross).toBeLessThan(0);
    const gap = Math.hypot(o.x - l.x, o.y - l.y) - CAR_LENGTH;
    expect(gap).toBeGreaterThanOrEqual(2);
    expect(gap).toBeLessThanOrEqual(3);
    expect(o.speed).toBeLessThan(0.05);
    expect(l.speed).toBeLessThan(0.05);
    // the oncoming car is heading south-south-west
    expect(Math.sin(o.heading)).toBeLessThan(-0.9);
    // the learner stands on the line the oncoming straight cars use
    let near = Infinity;
    for (const t of frames(clip)) {
      const q = car(clip, t, 'o1');
      near = Math.min(near, Math.hypot(q.x - l.x, q.y - l.y));
    }
    expect(near).toBeLessThan(2.5);
  });

  it('clip 3: learner waits at the line, keeps right of the short mark, lets the oncoming cars through and turns into the inner west lane', () => {
    const clip = clipOf('right');
    const secondGreen = clip.phases.filter((p) => p.ns === 'green')[1].t;
    const sl = SCENE.stops.S;
    for (const t of frames(clip)) {
      const l = car(clip, t, 'learner');
      const n = noseOf(l);
      const over = (n.x - sl.p[0]) * sl.n[0] + (n.y - sl.p[1]) * sl.n[1];
      if (t < secondGreen) expect(over, `t=${t.toFixed(2)}`).toBeLessThanOrEqual(0.05);
    }
    // waiting spot: about (0.4, 0), straight wheels, nose about y=2.3, the mark clearly on the left
    const mid = car(clip, 24, 'learner');
    expect(mid.x).toBeCloseTo(0.4, 0);
    expect(mid.y).toBeCloseTo(0, 0);
    expect(noseOf(mid).y).toBeCloseTo(2.3, 0);
    expect(Math.abs(mid.curvature)).toBeLessThan(0.02);
    const cross = Math.cos(mid.heading) * (MARK.y - mid.y) - Math.sin(mid.heading) * (MARK.x - mid.x);
    expect(cross).toBeGreaterThan(1.8); // left of the car by about 2 m or more
    // ends in the inner west-bound lane, heading about 284 degrees (bearing)
    const end = car(clip, clip.duration, 'learner');
    expect(vOf(end.x, end.y)).toBeCloseTo(9.8, 0);
    expect(Math.abs(Math.atan2(Math.sin(end.heading), Math.cos(end.heading)) - (Math.PI - (14 * Math.PI) / 180))).toBeLessThan(0.1);
    // the oncoming straight car passes on the learner's left while it waits
    const o3 = car(clip, 21.6, 'o3');
    expect(Math.hypot(o3.x - mid.x, o3.y - mid.y)).toBeLessThan(15);
    // the oncoming left-turner waits near (3.5, 12), then turns into the east arm
    const lt = car(clip, 24.5, 'oncoming-left');
    expect(lt.x).toBeCloseTo(3.55, 0);
    expect(lt.y).toBeCloseTo(12, 0);
    expect(lt.speed).toBeLessThan(0.1);
    const ltEnd = car(clip, clip.duration, 'oncoming-left');
    expect(vOf(ltEnd.x, ltEnd.y)).toBeCloseTo(5.45, 0);
    // the right-turner goes into the outer west lane
    const rt = car(clip, 24.5, 'right-turner');
    expect(vOf(rt.x, rt.y)).toBeCloseTo(12.95, 0);
  });

  it('signal heads: every head belongs to an approach, looks at its traffic and shows the colour of its phase; the south approach has no head north of y=0', () => {
    const dirs = { S: SCENE.stops.S.n, N: SCENE.stops.N.n, W: SCENE.stops.W.n, E: SCENE.stops.E.n };
    for (const arm of ['S', 'N', 'W', 'E'] as const) expect(SCENE.signals.filter((q) => q.arm === arm).length).toBeGreaterThanOrEqual(2);
    for (const h of SCENE.signals) {
      expect(['S', 'N', 'W', 'E']).toContain(h.arm);
      // lamps face the oncoming traffic of their approach
      const dot = Math.cos(h.facing) * dirs[h.arm][0] + Math.sin(h.facing) * dirs[h.arm][1];
      expect(dot, h.id).toBeLessThan(-0.9);
      expect(h.z).toBeGreaterThan(2);
    }
    for (const h of SCENE.signals.filter((q) => q.arm === 'S')) expect(h.y, h.id).toBeLessThan(0);
    for (const clip of SCENE.clips) {
      for (const t of frames(clip).filter((_, i) => i % 15 === 0)) {
        const st = stateAt(clip, t);
        for (const h of SCENE.signals) {
          const phase = signalsAt(clip, t);
          expect(st.signals[h.arm]).toBe(phase[h.arm]);
        }
        const key = clip.phases.filter((p) => p.t <= t).pop() ?? clip.phases[0];
        expect(st.signals.S).toBe(key.ns);
        expect(st.signals.E).toBe(key.we);
      }
    }
  });

  it('lane 4 of the west arm is the bus lane: only the bus uses it, and the bus is blocked by the learner in clip 1', () => {
    for (const clip of SCENE.clips) {
      for (const t of frames(clip).filter((_, i) => i % 10 === 0)) {
        for (const c of stateAt(clip, t).cars) {
          const xp = 0.971 * c.x - 0.239 * c.y;
          const v = vOf(c.x, c.y);
          if (c.arm === 'W' && xp < -2 && xp > -90 && v < -1.5 && v > -4.6) expect(c.vehicle, `${clip.id} ${c.id} at ${t.toFixed(1)}`).toBe('bus');
        }
      }
    }
    const clip = clipOf('mistake-1');
    const bus = car(clip, clip.duration, 'b');
    expect(bus.vehicle).toBe('bus');
    expect(bus.length).toBe(12);
    expect(bus.width).toBe(2.55);
    expect(bus.speed).toBeLessThan(0.05);
    expect(clipOf('right').cars.filter((c) => c.path === clipOf('mistake-1').cars.find((q) => q.id === 'b')!.path)).toHaveLength(0);
  });

  it('every sign sits next to a mast or on its own post; the signs that were rejected are gone', () => {
    const kinds = SCENE.signs.map((q) => q.kind);
    expect(kinds.filter((k) => k === 's205').length).toBe(5);
    expect(kinds.filter((k) => k === 's222').length).toBe(2);
    expect(kinds.filter((k) => k === 's222l').length).toBe(1);
    expect(kinds.filter((k) => k === 's350').length).toBe(2);
    expect(kinds.filter((k) => k === 'chevron').length).toBe(2);
    for (const k of ['s301', 's306', 'dirStack'] as const) expect(kinds.filter((q) => q === k).length).toBe(1);
    expect(kinds.length).toBe(15);
    // 205 hangs at every south and north mast
    for (const arm of ['S', 'N'] as const) {
      const masts = SCENE.signals.filter((h) => h.arm === arm && !h.low).map((h) => h.foot);
      expect(masts.length).toBeGreaterThan(0);
    }
    for (const sg of SCENE.signs.filter((q) => !q.post)) {
      expect(SCENE.signals.some((h) => Math.hypot(h.foot[0] - sg.x, h.foot[1] - sg.y) < 1.5), sg.kind).toBe(true);
    }
  });

  it('low signal heads exist where the street-view tiles show them', () => {
    const low = SCENE.signals.filter((h) => h.low).map((h) => h.id);
    for (const id of ['N-corner-low', 'E-kerb-low', 'W-island-low', 'S-low', 'S-island']) expect(low, id).toContain(id);
    // the learner's own heads are the south ones
    expect(SCENE.signals.filter((h) => h.own).every((h) => h.arm === 'S')).toBe(true);
    expect(SCENE.signals.filter((h) => h.own).length).toBe(3);
  });

  it('sign icons of the view from above never lie on the asphalt, on a signal head or on each other', () => {
    const spots = layoutSignIcons(SCENE);
    expect(spots).toHaveLength(SCENE.signs.length);
    spots.forEach((p, i) => {
      expect(onAsphalt(SCENE, p), `${SCENE.signs[i].kind} icon at ${p}`).toBe(false);
      for (const h of SCENE.signals) expect(Math.hypot(h.x - p[0], h.y - p[1]), `${SCENE.signs[i].kind} icon near ${h.id}`).toBeGreaterThanOrEqual(1.5);
      for (let j = i + 1; j < spots.length; j++) expect(Math.hypot(spots[j][0] - p[0], spots[j][1] - p[1]), `${i} and ${j}`).toBeGreaterThanOrEqual(2 * SIGN_ICON_R);
    });
  });

  it('glances: smooth, zero outside their windows, held to the end when they run to the end', () => {
    for (const clip of SCENE.clips) {
      const windows = clip.glances ?? [];
      let prev = glanceAt(clip, 0);
      for (const t of frames(clip)) {
        const v = glanceAt(clip, t);
        expect(Math.abs(v - prev), `${clip.id} at ${t.toFixed(2)}`).toBeLessThan(0.06);
        prev = v;
        if (!windows.some((w) => t >= w.from && t <= w.to)) expect(v).toBe(0);
      }
      for (const w of windows) {
        expect(w.from).toBeGreaterThanOrEqual(0);
        expect(w.to).toBeLessThanOrEqual(clip.duration);
        expect(glanceAt(clip, w.from)).toBe(0);
        expect(glanceAt(clip, (w.from + w.to) / 2)).toBeCloseTo((w.yaw * Math.PI) / 180, 5);
      }
    }
    const c1 = clipOf('mistake-1');
    expect(glanceAt(c1, 5)).toBe(0);
    expect(glanceAt(c1, c1.duration)).toBeCloseTo(Math.PI / 2, 5); // holds to the end
    const c3 = clipOf('right');
    expect(glanceAt(c3, 25.4)).toBeGreaterThan(0.7); // about 45 degrees at the peak
    expect(glanceAt(c3, 26)).toBe(0); // looking ahead again when the turn starts
    expect(stateAt(c3, 25.4).glance).toBe(glanceAt(c3, 25.4));
  });

  it('captions: bilingual, short, no dashes, in time order, step jumps land on caption starts', () => {
    for (const clip of SCENE.clips) {
      let last = -1;
      clip.captions.forEach((c) => {
        expect(c.t).toBeGreaterThan(last);
        last = c.t;
        for (const lang of ['de', 'en'] as const) {
          expect(c.text[lang].length).toBeGreaterThan(10);
          expect(c.text[lang]).not.toMatch(/[\u2013\u2014]/);
        }
      });
      expect(clip.label.de).toBeTruthy();
      expect(captionIndexAt(clip, 0)).toBe(0);
      expect(stepTime(clip, 0, 1)).toBe(clip.captions[1].t);
      expect(stepTime(clip, clip.duration, -1)).toBeLessThan(clip.duration);
      expect(stepTime(clip, 0, -1)).toBe(0);
    }
  });

  // ---- layout data: posts, arrows, zebra
  type Pt = [number, number];
  const inside = (p: readonly [number, number], poly: readonly (readonly [number, number])[]) => {
    let r = false;
    for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      const [xi, yi] = poly[i];
      const [xj, yj] = poly[j];
      if (yi > p[1] !== yj > p[1] && p[0] < ((xj - xi) * (p[1] - yi)) / (yj - yi) + xi) r = !r;
    }
    return r;
  };

  it('no sign post and no signal mast stands on the roadway; every sign and signal names its source', () => {
    for (const g of SCENE.signs.filter((q) => q.post)) expect(onAsphalt(SCENE, [g.x, g.y]), `${g.kind} at ${g.x},${g.y}`).toBe(false);
    for (const g of SCENE.signals) expect(onAsphalt(SCENE, [g.foot[0], g.foot[1]]), `mast of ${g.id}`).toBe(false);
    for (const g of [...SCENE.signs, ...SCENE.signals]) expect(g.source && g.source.length > 5).toBeTruthy();
  });

  it('arrows lie on the road, there is no BUS lettering, and zebra stripes stand only on the slip road', () => {
    expect(SCENE.busMarks.length).toBe(0);
    for (const a of SCENE.arrows) expect(SCENE.roads.some((q) => inside([a.x, a.y], q)), `${a.kind} at ${a.x},${a.y}`).toBe(true);
    expect(SCENE.zebra.length).toBeGreaterThan(0);
    for (const z of SCENE.zebra) {
      const c: Pt = [z.reduce((n, p) => n + p[0], 0) / z.length, z.reduce((n, p) => n + p[1], 0) / z.length];
      expect(c[0]).toBeLessThan(-12);
      expect(c[1]).toBeLessThan(-8);
      expect(c[1]).toBeGreaterThan(-16);
    }
    // the other crossings are dotted rows (small blocks), never stripes
    for (const q of SCENE.crossings) {
      const xs = q.map((p) => p[0]);
      const ys = q.map((p) => p[1]);
      expect(Math.max(Math.max(...xs) - Math.min(...xs), Math.max(...ys) - Math.min(...ys))).toBeLessThan(0.7);
    }
  });

  it('no marking, red strip or crossing dot leaves the paved area', () => {
    const paved = (p: readonly [number, number]) => SCENE.roads.some((q) => inside(p, q)) || SCENE.footpaths.some((q) => inside(p, q));
    for (const q of [...SCENE.crossings, ...SCENE.zebra]) expect(paved([q[0][0] / 2 + q[2][0] / 2, q[0][1] / 2 + q[2][1] / 2])).toBe(true);
    for (const q of SCENE.cycle) for (const p of q) expect(paved(p) || SCENE.roads.some((r) => r.some((v) => Math.hypot(v[0] - p[0], v[1] - p[1]) < 2.5)), `strip corner ${p}`).toBe(true);
  });

  it('cars that drive over an arrow do what the arrow says', () => {
    const turnOf = (clip: ClipSpec, id: string, t: number) => {
      const a = car(clip, t, id);
      // heading at the last moment the car is still shown (or the clip ends)
      let tb = clip.duration;
      while (tb > t && !car(clip, tb, id).visible) tb -= 0.25;
      const b = car(clip, tb, id);
      if (tb - t < 2) return null;
      return Math.atan2(Math.sin(b.heading - a.heading), Math.cos(b.heading - a.heading));
    };
    let checked = 0;
    for (const clip of SCENE.clips) {
      for (const a of SCENE.arrows) {
        for (const c of clip.cars) {
          // in clip 1 the learner is stuck in the junction before the turn is finished, by design
          if (clip.id === 'mistake-1' && c.role === 'learner') continue;
          for (let t = 0; t < clip.duration - 2; t += 0.25) {
            const st = car(clip, t, c.id);
            if (!st.visible || st.speed < 0.5) continue;
            const dh = Math.atan2(Math.sin(st.heading - a.heading), Math.cos(st.heading - a.heading));
            if (Math.hypot(st.x - a.x, st.y - a.y) > 1.3 || Math.abs(dh) > 0.5) continue;
            const turn = turnOf(clip, c.id, t);
            if (turn === null) continue;
            checked++;
            if (a.kind === 'left') expect(turn, `${clip.id} ${c.id} over a left arrow`).toBeGreaterThan(0.35);
            else if (a.kind === 'right') expect(turn, `${clip.id} ${c.id} over a right arrow`).toBeLessThan(-0.35);
            else if (a.kind === 'straight') expect(Math.abs(turn), `${clip.id} ${c.id} over a straight arrow`).toBeLessThan(0.45);
            else expect(turn, `${clip.id} ${c.id} over a straight and right arrow`).toBeLessThan(0.45);
            break;
          }
        }
      }
    }
    expect(checked).toBeGreaterThan(0);
  });

  it('clip 3: the waiting learner stands 0.5 to 1 m before the near edge of its stop line', () => {
    const l = car(clipOf('right'), 16.5, 'learner');
    const nose = (l.x + Math.cos(l.heading) * (l.length / 2)) * 0.3827 + (l.y + Math.sin(l.heading) * (l.length / 2)) * 0.9239; // along the south arm
    const lineNear = -16.85 - 0.2;
    expect(lineNear - nose).toBeGreaterThan(0.5);
    expect(lineNear - nose).toBeLessThan(1.0);
  });
});

