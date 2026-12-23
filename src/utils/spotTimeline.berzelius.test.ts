import { describe, it, expect } from 'vitest';
import { HAMBURG_BERZELIUSSTRASSE as SCENE } from '../data/spotScenes/hamburgBerzeliusstrasse';
import { getSpotScene } from '../data/spotScenes';
import { getSpot } from '../data/examSpots';
import { layoutSignIcons, onAsphalt, PROP_SIZE, type ClipSpec } from '../data/spotScenes/types';
import { carCorners, captionIndexAt, glanceAt, signalsAt, stateAt, stepTime, type CarState } from './spotTimeline';

const DT = 1 / 60;
const frames = (clip: ClipSpec) => Array.from({ length: Math.round(clip.duration / DT) + 1 }, (_, i) => Math.min(i * DT, clip.duration));
const clipOf = (id: string) => SCENE.clips.find((c) => c.id === id)!;
const RIGHT = clipOf('right');
const WRONG = clipOf('mistake-1');
const car = (clip: ClipSpec, t: number, id: string): CarState => stateAt(clip, t).cars.find((c) => c.id === id)!;
const learner = (clip: ClipSpec, t: number) => car(clip, t, 'learner');
const kmh = (c: CarState) => c.speed * 3.6;
const captionTime = (clip: ClipSpec, text: RegExp) => { const i = clip.captions.findIndex((c) => text.test(c.text.de)); return [clip.captions[i].t, clip.captions[i + 1]?.t ?? clip.duration]; };
type Box = Pick<CarState, 'x' | 'y' | 'heading' | 'length' | 'width'>;
const PROPS: Box[] = SCENE.props!.map((p) => ({ ...p, length: PROP_SIZE[p.kind][0], width: PROP_SIZE[p.kind][1] }));

function overlap(a: Box, b: Box): boolean {
  if (Math.hypot(a.x - b.x, a.y - b.y) > 9) return false;
  const [pa, pb] = [carCorners(a), carCorners(b)];
  return [a, b].every((c) => [[Math.cos(c.heading), Math.sin(c.heading)], [-Math.sin(c.heading), Math.cos(c.heading)]].every(([ax, ay]) => {
    const [qa, qb] = [pa, pb].map((ps) => ps.map(([x, y]) => x * ax + y * ay));
    return Math.max(...qa) > Math.min(...qb) && Math.max(...qb) > Math.min(...qa);
  }));
}
/** Height of the track's centre line at x. */
const trackY = (x: number) => {
  const p = SCENE.crossing!.track;
  const i = p.findIndex((q, k) => k > 0 && x <= p[k - 1][0] && x >= q[0]);
  return p[i - 1][1] + ((p[i][1] - p[i - 1][1]) * (x - p[i - 1][0])) / (p[i][0] - p[i - 1][0]);
};
/** Signed distance to the track in metres, negative before it. */
const toTrack = ([x, y]: readonly [number, number]) => (y - trackY(x)) * Math.cos(Math.atan(0.63));
const POST = SCENE.signs.find((s) => s.plate)!;
const MAST = SCENE.crossing!.masts.find((m) => m.arm)!;
const front = (c: CarState) => Math.max(...carCorners(c).map((p) => p[1]));

describe('spot scene: Berzeliusstraße', () => {
  it('is registered, attached to its spot and has one mistake and the right way', () => {
    expect(getSpotScene('hamburg-berzeliusstrasse')).toBe(SCENE);
    const spot = getSpot('hamburg-berzeliusstrasse')!;
    expect(spot.sceneId).toBe(SCENE.id);
    expect(SCENE.clips.map((c) => c.id)).toEqual(['mistake-1', 'right']);
    expect(SCENE.clips.filter((c) => c.id.startsWith('mistake'))).toHaveLength(spot.mistakes.length);
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: no jumps, no harsh braking, no collisions, everyone on the asphalt', (id) => {
    const clip = clipOf(id);
    let prev = stateAt(clip, 0);
    frames(clip).slice(1).forEach((t, i) => {
      const cur = stateAt(clip, t);
      cur.cars.forEach((c, k) => {
        if (!c.visible) return;
        const p = prev.cars[k];
        expect(Math.hypot(c.x - p.x, c.y - p.y), `${c.id} step at ${t.toFixed(2)}`).toBeLessThan(0.25);
        expect(Math.abs(Math.atan2(Math.sin(c.heading - p.heading), Math.cos(c.heading - p.heading))), `${c.id} heading at ${t.toFixed(2)}`).toBeLessThan(0.05);
        expect(Math.abs(c.speed - p.speed) / DT, `${c.id} at ${t.toFixed(2)}`).toBeLessThan(3);
      });
      prev = cur;
      if (i % 4) return;
      const moving = cur.cars.filter((c) => c.speed > 0 || c.role === 'learner');
      for (const a of moving) {
        for (const b of cur.cars) if (a !== b && a.visible && b.visible) expect(overlap(a, b), `${a.id} and ${b.id} at ${t.toFixed(2)}`).toBe(false);
        for (const b of PROPS) expect(overlap(a, b), `${a.id} and a truck or skip at ${t.toFixed(2)}`).toBe(false);
        if (Math.abs(a.y) < 90) for (const p of carCorners(a)) expect(onAsphalt(SCENE, p), `${a.id} at ${t.toFixed(2)}`).toBe(true);
      }
    });
    const still = [...stateAt(clip, 0).cars.filter((c) => clip.cars.find((q) => q.id === c.id)!.parked), ...PROPS];
    still.forEach((a, i) => still.slice(i + 1).forEach((b) => expect(overlap(a, b)).toBe(false)));
    // cars, vans and trucks on both sides, all well before the crossing
    expect(still.length).toBeGreaterThan(12);
    for (const c of stateAt(clip, 0).cars.filter((q) => clip.cars.find((s) => s.id === q.id)!.parked)) for (const p of carCorners(c)) expect(onAsphalt(SCENE, p) && p[1] < -30, c.id).toBe(true);
  });

  it('level crossing: one slanted track, open barriers and dark signals; cross on the right before it, the post right behind it on the right', () => {
    expect(SCENE.signals).toHaveLength(0);
    expect(signalsAt(RIGHT, 5)).toEqual({ S: 'red', N: 'red', W: 'red', E: 'red' });
    expect(MAST.x).toBeGreaterThan(0);
    expect(MAST.cross).toBe(true);
    expect(toTrack([MAST.x, MAST.y])).toBeLessThan(-2);
    expect(SCENE.crossing!.masts.some((m) => Math.sin(m.facing) > 0 && toTrack([m.x, m.y]) > 2)).toBe(true); // and for the oncoming traffic
    for (const m of [...SCENE.crossing!.masts, ...SCENE.signs]) expect(onAsphalt(SCENE, [m.x, m.y])).toBe(false);
    expect(Math.max(...SCENE.stopLines[0].map((p) => p[1]))).toBeLessThan(MAST.y);
    expect([POST.above, POST.kind, POST.plate]).toEqual(['s2741', 's250', 'plateAnlieger']);
    expect(POST.x).toBeGreaterThan(0);
    expect(toTrack([POST.x, POST.y])).toBeGreaterThan(3);
    expect(toTrack([POST.x, POST.y])).toBeLessThan(12);
    // a second one above the signal of the left mast
    const left = SCENE.signs.filter((s) => s.kind === 's250' && s !== POST);
    expect(left).toHaveLength(1);
    expect(SCENE.crossing!.masts.some((m) => m.x < 0 && Math.hypot(m.x - left[0].x, m.y - left[0].y) < 0.3)).toBe(true);
    for (const s of SCENE.signs) {
      expect(Math.sin(s.facing)).toBeCloseTo(-1, 5);
      expect(s.source).toMatch(/assumed: exact position/);
    }
  });

  it('right: never touches the track and does not even reach the stop line', () => {
    const stop = Math.min(...SCENE.stopLines[0].map((p) => p[1]));
    for (const t of frames(RIGHT)) {
      const c = carCorners(learner(RIGHT, t));
      for (const p of c) expect(toTrack(p), `t=${t.toFixed(2)}`).toBeLessThan(-5);
      expect(front(learner(RIGHT, t)), `t=${t.toFixed(2)}`).toBeLessThan(stop - 2);
    }
  });

  it('right: waits at least 10 m before the cross, off the solid line, and lets the oncoming car pass before it turns', () => {
    const waiting = frames(RIGHT).filter((t) => t > 5 && learner(RIGHT, t).speed < 0.05);
    expect(waiting.length * DT).toBeGreaterThan(8);
    for (const t of waiting) expect(MAST.y - front(learner(RIGHT, t))).toBeGreaterThanOrEqual(10);
    const go = frames(RIGHT).find((t) => t > waiting[0] + 1 && learner(RIGHT, t).speed > 0.05)!;
    const on = (t: number) => car(RIGHT, t, 'on1');
    // the car comes over the crossing while the learner stands, and is behind the learner before the wheels turn
    expect(toTrack([on(waiting[0]).x, on(waiting[0]).y])).toBeGreaterThan(5);
    expect(on(go).y + on(go).length / 2).toBeLessThan(learner(RIGHT, go).y - learner(RIGHT, go).length / 2);
    for (const t of frames(RIGHT)) if (on(t).visible) expect(on(t).speed).toBeGreaterThan(6.5); // it never has to brake
    // mirror, indicator, then the shoulder check, all before the car moves
    const [mirror, shoulder] = RIGHT.glances!.slice(-2);
    const ind = RIGHT.cars[0].indicators![0];
    expect(shoulder.kind).toBe('shoulder');
    expect(mirror.to).toBeLessThan(shoulder.from);
    expect(shoulder.to).toBeLessThanOrEqual(go);
    expect(ind.side).toBe('left');
    expect(ind.from).toBeLessThan(shoulder.from);
  });

  it('right: turns in one sweep over the paved area with a realistic radius, crosses the centre line only where it is dashed, and drives back', () => {
    const moving = frames(RIGHT).filter((t) => t > 12 && learner(RIGHT, t).speed > 0.05);
    const yard = SCENE.surfaces!.find((s) => s.kind === 'paved')!.poly;
    const yardOnly = { roads: [yard], islands: [], cuts: [] };
    expect(moving.some((t) => { const c = learner(RIGHT, t); return onAsphalt(yardOnly, [c.x, c.y]); })).toBe(true);
    // no stop and no reversing on the way
    expect(moving[moving.length - 1] - moving[0]).toBeCloseTo((moving.length - 1) * DT, 1);
    let turned = 0;
    const solid = SCENE.lines[SCENE.lines.length - 1];
    const solidFrom = Math.min(...solid.map((p) => p[1]));
    const midX = solid[0][0];
    moving.forEach((t, i) => {
      const c = learner(RIGHT, t);
      expect(Math.abs(c.curvature), `t=${t.toFixed(2)}`).toBeLessThan(0.21);
      if (c.curvature > 0.05) expect(c.indicator, `t=${t.toFixed(2)}`).toBe('left');
      expect(c.speed ** 2 * Math.abs(c.curvature), `sideways at ${t.toFixed(2)}`).toBeLessThan(2.5);
      if (i) { const p = learner(RIGHT, moving[i - 1]); turned += Math.atan2(Math.sin(c.heading - p.heading), Math.cos(c.heading - p.heading)); }
      const xs = carCorners(c).map((p) => p[0]);
      if (Math.min(...xs) < midX && Math.max(...xs) > midX) expect(front(c), `centre line at ${t.toFixed(2)}`).toBeLessThan(solidFrom);
    });
    expect((turned * 180) / Math.PI).toBeGreaterThan(185);
    expect((turned * 180) / Math.PI).toBeLessThan(205);
    const end = learner(RIGHT, RIGHT.duration);
    expect(Math.sin(end.heading)).toBeLessThan(-0.9);
    expect(end.speed).toBeGreaterThan(5);
    // on the right-hand side for that direction: where the oncoming car drove
    const twin = frames(RIGHT).map((t) => car(RIGHT, t, 'on1')).reduce((a, b) => (Math.abs(b.y - end.y) < Math.abs(a.y - end.y) ? b : a));
    expect(Math.abs(twin.x - end.x)).toBeLessThan(0.3);
  });

  it('the post is in free sight past the mast and the barrier while the captions talk about it', () => {
    const [from] = captionTime(RIGHT, /^Rechts stehen/);
    const [, to] = captionTime(RIGHT, /kein Ziel/);
    for (let t = from; t <= to; t += 0.1) {
      const c = learner(RIGHT, t);
      const eye = [c.x + Math.cos(c.heading) * 0.25 - Math.sin(c.heading) * 0.37, c.y + Math.sin(c.heading) * 0.25 + Math.cos(c.heading) * 0.37];
      const u = (MAST.y - eye[1]) / (POST.y - eye[1]);
      const half = 0.6 * u; // half width of the signs, seen at the mast
      expect(MAST.x - 0.56 - (eye[0] + (POST.x - eye[0]) * u + half), `t=${t.toFixed(1)}`).toBeGreaterThan(0.1); // left of the cross
      for (const o of stateAt(RIGHT, t).cars.filter((q) => q.id === 'on1')) expect(o.x < POST.x - 1 || o.y > POST.y, `t=${t.toFixed(1)}`).toBe(true);
    }
  });

  it('mistake 1: slow with a look to both sides before the track, no stop on it, then past the closed road sign', () => {
    const looks = WRONG.glances!;
    expect(looks.map((g) => Math.sign(g.yaw))).toEqual([1, -1]);
    expect(toTrack([learner(WRONG, looks[1].to).x, front(learner(WRONG, looks[1].to))])).toBeLessThan(-3);
    for (const t of frames(WRONG)) if (front(learner(WRONG, t)) > -20) expect(kmh(learner(WRONG, t))).toBeGreaterThan(8);
    const end = learner(WRONG, WRONG.duration);
    expect(end.y).toBeGreaterThan(POST.y);
    expect(end.y).toBeLessThan(POST.y + 6); // just past the sign
    const [closed] = captionTime(WRONG, /gesperrt/);
    expect(front(learner(WRONG, closed))).toBeLessThan(POST.y); // still in sight
  });

  it('captions: the required ones, bilingual, short, no dashes, long enough to read; smooth glances', () => {
    const right = RIGHT.captions.map((c) => c.text.de);
    for (const s of [
      'Schau auch hinter den Bahnübergang.',
      'Rechts stehen dort das Verbotsschild und der Zusatz "Anlieger frei".',
      'Du hast dort kein Ziel. Also darfst du nicht hineinfahren.',
      'Fahr nicht über die Haltlinie. Sonst sieht es so aus, als wolltest du weiterfahren.',
      'Wende selbstständig, wenn es dort sicher und erlaubt ist. Sag dem Prüfer kurz, warum.',
    ]) expect(right).toContain(s);
    const wrong = WRONG.captions.map((c) => c.text.de).join(' ');
    expect(wrong).toMatch(/alles richtig/);
    expect(wrong).toMatch(/übersiehst das Schild.*gesperrt/);
    expect(RIGHT.duration).toBeLessThanOrEqual(35);
    for (const clip of SCENE.clips) {
      clip.captions.forEach((c, i) => {
        const next = clip.captions[i + 1]?.t ?? clip.duration;
        expect(next - c.t, c.text.de).toBeGreaterThanOrEqual(Math.max(2.2, Math.max(c.text.de.length, c.text.en.length) * 0.03) - 1e-9);
        for (const lang of ['de', 'en'] as const) {
          expect(c.text[lang].length).toBeGreaterThan(10);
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

  it('view from above: icons beside the road, the ring on the post, learner and post in the picture', () => {
    const icons = layoutSignIcons(SCENE);
    icons.forEach((p) => expect(onAsphalt(SCENE, p)).toBe(false));
    const at = icons[SCENE.signs.indexOf(POST)];
    expect(Math.hypot(SCENE.highlight.x - at[0], SCENE.highlight.y - at[1])).toBeLessThan(2);
    const [vx, vy, vw, vh] = SCENE.topView;
    const [w, h] = SCENE.follow!;
    expect(w / h).toBeCloseTo(4 / 3, 5);
    for (const clip of SCENE.clips) for (const t of frames(clip).filter((_, i) => i % 20 === 0)) {
      const me = learner(clip, t);
      expect(me.x > vx + 5 && me.x < vx + vw - 5 && -me.y > vy + 5 && -me.y < vy + vh - 5, `${clip.id} at ${t}`).toBe(true);
    }
    const me = learner(RIGHT, captionTime(RIGHT, /^Rechts stehen/)[0]);
    expect(me.y + 0.7 * h).toBeGreaterThan(SCENE.highlight.y + SCENE.highlight.r!); // the whole ring is in the window
  });

  it('cobbles end about 45 m before the crossing; markings lie on the asphalt', () => {
    const cobbles = SCENE.surfaces!.find((s) => s.kind === 'cobble')!.poly;
    expect(Math.abs(Math.max(...cobbles.map((p) => p[1])) + 45)).toBeLessThan(3);
    for (const q of [...SCENE.lines, ...SCENE.stopLines]) {
      const c: [number, number] = [q.reduce((n, p) => n + p[0], 0) / q.length, q.reduce((n, p) => n + p[1], 0) / q.length];
      expect(onAsphalt(SCENE, c), `marking at ${c}`).toBe(true);
    }
  });

  it('credits OpenStreetMap only', () => {
    expect(SCENE.credit).toEqual({ link: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' });
  });
});
