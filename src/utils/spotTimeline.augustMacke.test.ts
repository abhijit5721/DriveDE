import { describe, it, expect } from 'vitest';
import { HAMBURG_AUGUST_MACKE_WEG as SCENE } from '../data/spotScenes/hamburgAugustMackeWeg';
import { getSpotScene } from '../data/spotScenes';
import { getSpot } from '../data/examSpots';
import { layoutSignIcons, onAsphalt, type ClipSpec, type SignKind } from '../data/spotScenes/types';
import { carCorners, captionIndexAt, glanceAt, signalsAt, stateAt, stepTime, type CarState } from './spotTimeline';

const DT = 1 / 60;
const frames = (clip: ClipSpec) => Array.from({ length: Math.round(clip.duration / DT) + 1 }, (_, i) => Math.min(i * DT, clip.duration));
const clipOf = (id: string) => SCENE.clips.find((c) => c.id === id)!;
const car = (clip: ClipSpec, t: number, id: string): CarState => stateAt(clip, t).cars.find((c) => c.id === id)!;
const learner = (clip: ClipSpec, t: number) => car(clip, t, 'learner');
const kmh = (c: CarState) => c.speed * 3.6;
const noseOf = (c: CarState) => ({ x: c.x + Math.cos(c.heading) * (c.length / 2), y: c.y + Math.sin(c.heading) * (c.length / 2) });
const sign = (k: SignKind) => SCENE.signs.find((s) => s.kind === k)!;
/** Edge of the main road across the junction mouth (the dashed line). */
const EDGE = SCENE.stops.S.p[1];
/** Centre lines: x of August-Macke-Weg, y of Havighorster Redder (OpenStreetMap). */
const SIDE_MID = -2.1;
const MAIN_MID = 28.1;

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
/** x of the stop line of the pedestrian light. */
const LIGHT = SCENE.stops.W.p[0];
/** First time from which the learner's bumper is past x (on the main road). */
const passes = (clip: ClipSpec, x: number) => frames(clip).find((t) => noseOf(learner(clip, t)).x > x)!;

describe('spot scene: August-Macke-Weg', () => {
  it('is registered, attached to its spot and has one mistake and the right way', () => {
    expect(getSpotScene('hamburg-august-macke-weg')).toBe(SCENE);
    const spot = getSpot('hamburg-august-macke-weg')!;
    expect(spot.sceneId).toBe(SCENE.id);
    expect(SCENE.clips.map((c) => c.id)).toEqual(['mistake-1', 'right']);
    expect(SCENE.clips.filter((c) => c.id.startsWith('mistake'))).toHaveLength(spot.mistakes.length);
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: no jumps in position or heading', (id) => {
    const clip = clipOf(id);
    let prev = stateAt(clip, 0);
    for (const t of frames(clip).slice(1)) {
      const cur = stateAt(clip, t);
      cur.cars.forEach((c, i) => {
        const p = prev.cars[i];
        if (!c.visible) return;
        expect(Math.hypot(c.x - p.x, c.y - p.y), `${c.id} step at ${t.toFixed(2)}`).toBeLessThan(0.25);
        const dh = Math.atan2(Math.sin(c.heading - p.heading), Math.cos(c.heading - p.heading));
        expect(Math.abs(dh), `${c.id} heading step at ${t.toFixed(2)}`).toBeLessThan(0.05);
        // no harsh braking or acceleration
        expect(Math.abs(c.speed - p.speed) / DT, `${c.id} at ${t.toFixed(2)}`).toBeLessThan(4);
      });
      prev = cur;
    }
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: no two cars ever overlap, parked ones included', (id) => {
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

  it('parked cars stand still without brake lights, well away from the junction', () => {
    for (const clip of SCENE.clips) {
      const ids = clip.cars.filter((c) => c.parked).map((c) => c.id);
      expect(ids.length).toBeGreaterThan(4);
      for (const id of ids) {
        const a = car(clip, 0, id);
        const b = car(clip, clip.duration, id);
        expect([b.x, b.y, b.speed]).toEqual([a.x, a.y, 0]);
        expect(b.brake).toBe(false);
        if (a.x < 0 && a.y < EDGE) expect(noseOf(a).y + a.length).toBeLessThan(17.3 - 5); // 5 m before the crossing footpath
      }
    }
  });

  it('every car stays on the asphalt; the learner keeps to the right half of both roads and never touches the oncoming lane', () => {
    for (const clip of SCENE.clips) {
      for (const t of frames(clip).filter((_, i) => i % 5 === 0)) {
        for (const c of stateAt(clip, t).cars) {
          if (Math.hypot(c.x, c.y) > 150) continue;
          for (const p of carCorners(c)) expect(onAsphalt(SCENE, p), `${clip.id} ${c.id} corner off the asphalt at ${t.toFixed(1)}`).toBe(true);
        }
        const me = learner(clip, t);
        if (me.y < 16) expect(Math.min(...carCorners(me).map((p) => p[0])), `side road at ${t.toFixed(1)}`).toBeGreaterThan(SIDE_MID);
        expect(Math.max(...carCorners(me).map((p) => p[1])), `main road at ${t.toFixed(1)}`).toBeLessThan(MAIN_MID);
      }
      // drives north first, ends eastbound
      expect(Math.sin(learner(clip, 0).heading)).toBeCloseTo(1, 5);
      expect(Math.cos(learner(clip, clip.duration).heading)).toBeCloseTo(1, 5);
    }
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: gives way: waits just before the line until the car from the left is through', (id) => {
    const clip = clipOf(id);
    const over = frames(clip).find((t) => noseOf(learner(clip, t)).y > EDGE)!;
    const main = car(clip, over, 'main');
    expect(main.x - main.length / 2).toBeGreaterThan(noseOf(learner(clip, over)).x + 5);
    // it came from the left and passed the junction while the learner stood
    const at = frames(clip).find((t) => car(clip, t, 'main').x > 0)!;
    expect(car(clip, 0, 'main').x).toBeLessThan(-50);
    const me = learner(clip, at);
    expect(me.speed).toBeLessThan(0.05);
    expect(EDGE - noseOf(me).y).toBeGreaterThan(0.4);
    expect(EDGE - noseOf(me).y).toBeLessThan(1.2);
    // nobody has to brake for the learner
    for (const t of frames(clip)) expect(car(clip, t, 'main').speed).toBeGreaterThan(7.9);
    // indicates right during the whole turn
    for (const t of frames(clip)) if (Math.abs(learner(clip, t).curvature) > 0.05) expect(learner(clip, t).indicator).toBe('right');
  });

  it('right: never over 30, slow at the footpath, passes the green light at about 30 and is still at 30 when the clip ends', () => {
    const clip = clipOf('right');
    for (const t of frames(clip)) {
      const me = learner(clip, t);
      expect(kmh(me), `t=${t.toFixed(2)}`).toBeLessThanOrEqual(30);
      const nose = noseOf(me).y;
      if (nose > 15 && nose < 19) expect(kmh(me), `footpath at ${t.toFixed(2)}`).toBeLessThan(10);
    }
    const at = passes(clip, LIGHT);
    expect(stateAt(clip, at).signals.W).toBe('green');
    expect(kmh(learner(clip, at))).toBeGreaterThan(27);
    const end = learner(clip, clip.duration);
    expect(kmh(end)).toBeGreaterThan(27);
    // the whole car is past the crossing, the 50 sign is still far ahead
    expect(end.x - end.length / 2).toBeGreaterThan(Math.max(...SCENE.crossings.flat().map((p) => p[0])));
    expect(sign('s274v50').x - end.x).toBeGreaterThan(50);
    // looks left and right for the footpath, left again at the line, right at the 30 sign, then the shoulder check before moving,
    // and the 30 sign again while turning
    expect(clip.glances!.map((g) => Math.sign(g.yaw))).toEqual([1, -1, 1, -1, -1, -1]);
    const last = clip.glances![4];
    expect(last.kind).toBe('shoulder');
    expect(learner(clip, last.to).speed).toBeLessThan(0.05);
  });

  it('mistake 1: passes the 30 sign, is far too fast after it, nearly 50 in the end, and the clip ends before the light', () => {
    const clip = clipOf('mistake-1');
    const at30 = passes(clip, sign('s274').x);
    expect(frames(clip).filter((t) => t > at30 && kmh(learner(clip, t)) > 35).length * DT).toBeGreaterThan(1.5);
    const end = learner(clip, clip.duration);
    expect(kmh(end)).toBeGreaterThan(45);
    expect(kmh(end)).toBeLessThan(50);
    expect(noseOf(end).x).toBeLessThan(LIGHT);
    // the "too fast" caption comes when it is true
    const c = clip.captions.find((q) => /^Zu schnell/.test(q.text.de))!;
    expect(kmh(learner(clip, c.t))).toBeGreaterThan(33);
  });

  it('captions: the hours on the plate are named; mistake 1 says it is a working day and never that 30 always applies', () => {
    const right = clipOf('right').captions.map((c) => c.text);
    expect(right).toContainEqual({ de: 'Auf dem Zusatzschild steht: werktags 6 bis 22 Uhr. In dieser Zeit gilt 30.', en: 'The plate below says: working days, 6:00 to 22:00. During these hours, 30 applies.' });
    expect(right[right.length - 1]).toEqual({ de: 'Du bleibst bei 30, bis das 50-Schild kommt.', en: 'You stay at 30 until you reach the 50 sign.' });
    const wrong = clipOf('mistake-1').captions.map((c) => c.text);
    expect(wrong[0].de).toMatch(/Werktag am Mittag/);
    expect(wrong[0].en).toMatch(/working day at noon/);
    expect(wrong[wrong.length - 1].de).toMatch(/um diese Zeit gilt hier 30/);
    expect(wrong[wrong.length - 1].en).toMatch(/at this time, 30 applies/);
    expect(JSON.stringify(wrong)).not.toMatch(/immer|sofort wieder|always|straight away/);
    // time to read: at least 2.2 s and 30 ms per character before the next caption (the last one stays on the screen)
    for (const clip of SCENE.clips) {
      clip.captions.slice(0, -1).forEach((c, i) => expect(clip.captions[i + 1].t - c.t, c.text.de).toBeGreaterThanOrEqual(Math.max(2.2, Math.max(c.text.de.length, c.text.en.length) * 0.03)));
    }
  });

  it('other traffic keeps to 30 and to its own side', () => {
    for (const clip of SCENE.clips) {
      for (const t of frames(clip).filter((_, i) => i % 10 === 0)) {
        for (const c of stateAt(clip, t).cars.filter((q) => q.speed > 0 && q.role === 'traffic')) {
          expect(kmh(c)).toBeLessThanOrEqual(30);
          expect(Math.sign(c.y - MAIN_MID)).toBe(Math.cos(c.heading) > 0 ? -1 : 1);
        }
      }
    }
  });

  it('pedestrian light: green for the main road, two heads on the right mast (one low, one over the lane), one mast on the left', () => {
    for (const clip of SCENE.clips) for (const t of [0, clip.duration]) expect(signalsAt(clip, t)).toMatchObject({ W: 'green', E: 'green' });
    const west = SCENE.signals.filter((h) => h.arm === 'W');
    expect(west).toHaveLength(2);
    expect(west[0].foot).toEqual(west[1].foot);
    const low = west.find((h) => h.low)!;
    const over = west.find((h) => !h.low)!;
    expect(onAsphalt(SCENE, [low.x, low.y])).toBe(false);
    expect(over.y).toBeGreaterThan(EDGE);
    expect(over.y).toBeLessThan(MAIN_MID);
    expect(over.z).toBeGreaterThan(4.5);
    const left = SCENE.signals.filter((h) => h.arm === 'E');
    expect(left).toHaveLength(1);
    expect(left[0].foot[1]).toBeGreaterThan(MAIN_MID);
    // heads face the traffic that obeys them; masts stand off the road beside the crossing at x = 54.7 (OpenStreetMap)
    for (const h of SCENE.signals) {
      expect(Math.cos(h.facing) * SCENE.stops[h.arm].n[0]).toBeCloseTo(-1, 5);
      expect(onAsphalt(SCENE, [h.foot[0], h.foot[1]]), h.id).toBe(false);
      expect(Math.abs(h.foot[0] - 54.7)).toBeLessThan(4);
      expect(h.source, h.id).toMatch(/assumed/);
    }
    // stop line, then the dashed crossing
    const xs = SCENE.crossings.flat().map((p) => p[0]);
    expect((Math.min(...xs) + Math.max(...xs)) / 2).toBeCloseTo(54.7, 1);
    expect(Math.max(...SCENE.stopLines[0].map((p) => p[0]))).toBeLessThan(Math.min(...xs) - 1);
  });

  it('a clip without phases (no signals at all) does not break the timeline', () => {
    expect(signalsAt({ ...SCENE.clips[0], phases: [] }, 5)).toEqual({ S: 'red', N: 'red', W: 'red', E: 'red' });
  });

  it('signs: end of zone, give way, 30, 50 in the order of the drive, on the right kerb, facing the learner', () => {
    expect(SCENE.signs.map((s) => s.kind)).toEqual(['s2742', 's205', 's274', 's274v50']);
    const [zone, giveWay, thirty, fifty] = SCENE.signs;
    expect(zone.y).toBeLessThan(giveWay.y);
    expect(giveWay.y).toBeLessThan(EDGE);
    // the 30 sign stands beside the first street tree and carries the plate; the 50 sign is about 75 m after the light
    const tree = SCENE.trees.filter((q) => q.x > 0.9 && q.y > 19 && q.y < EDGE).sort((p, q) => p.x - q.x)[0];
    expect(Math.hypot(thirty.x - tree.x, thirty.y - tree.y)).toBeLessThan(3);
    expect(SCENE.signs.filter((s) => s.plate).map((s) => [s.kind, s.plate])).toEqual([['s274', 'plateWerktags']]);
    expect(Math.abs(fifty.x - 54.7 - 75)).toBeLessThan(2);
    for (const s of SCENE.signs) {
      expect(s.post).toBe(true);
      expect(onAsphalt(SCENE, [s.x, s.y]), s.kind).toBe(false);
      expect(s.source, s.kind).toMatch(/assumed: exact position/);
      // the road is on the left of the post, seen by the learner, and close by
      const dir = [-Math.cos(s.facing), -Math.sin(s.facing)];
      expect(onAsphalt(SCENE, [s.x - dir[1] * 1.6, s.y + dir[0] * 1.6]), `${s.kind} at the kerb`).toBe(true);
    }
    for (const s of [zone, giveWay]) expect(Math.sin(s.facing)).toBeCloseTo(-1, 5);
    for (const s of [thirty, fifty]) expect(Math.cos(s.facing)).toBeCloseTo(-1, 5);
    // icons in the view from above: off the road, apart from each other, inside the picture
    const [vx, vy, vw, vh] = SCENE.topView;
    const icons = layoutSignIcons(SCENE);
    icons.slice(0, 3).forEach((p, i) => { // the 50 sign is far outside the picture
      expect(onAsphalt(SCENE, p), `icon ${i}`).toBe(false);
      expect(p[0] > vx + 1 && p[0] < vx + vw - 1 && -p[1] > vy + 1 && -p[1] < vy + vh - 1, `icon ${i} in the picture`).toBe(true);
      icons.slice(i + 1).forEach((q) => expect(Math.hypot(p[0] - q[0], p[1] - q[1])).toBeGreaterThan(1.9));
    });
    // the ring sits on the 30 sign
    expect(icons[2]).toEqual([SCENE.highlight.x, SCENE.highlight.y]);
  });

  it('the learner is in the picture from the first to the last frame of the view from above', () => {
    const [vx, vy, vw, vh] = SCENE.topView;
    for (const clip of SCENE.clips) {
      for (const t of [0, clip.duration]) {
        const me = learner(clip, t);
        expect(me.x > vx && me.x < vx + vw && -me.y > vy && -me.y < vy + vh, `${clip.id} at ${t}`).toBe(true);
      }
    }
  });

  it('markings lie on the asphalt; August-Macke-Weg has no centre line', () => {
    for (const q of SCENE.lines) {
      const c: [number, number] = [q.reduce((n, p) => n + p[0], 0) / q.length, q.reduce((n, p) => n + p[1], 0) / q.length];
      expect(onAsphalt(SCENE, [c[0], c[1] + 0.05]), `marking at ${c}`).toBe(true);
      expect(c[1]).toBeGreaterThan(EDGE - 0.1);
    }
  });

  it('credits OpenStreetMap only', () => {
    expect(SCENE.credit).toEqual({ link: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' });
  });

  it('captions: bilingual, short, no dashes, in time order; glances are smooth', () => {
    for (const clip of SCENE.clips) {
      let last = -1;
      clip.captions.forEach((c) => {
        expect(c.t).toBeGreaterThan(last);
        last = c.t;
        for (const lang of ['de', 'en'] as const) {
          expect(c.text[lang].length).toBeGreaterThan(10);
          expect(c.text[lang].length).toBeLessThan(110);
          expect(c.text[lang]).not.toMatch(/[\u2013\u2014]/);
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
});
