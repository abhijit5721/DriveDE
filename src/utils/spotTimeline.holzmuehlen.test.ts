import { describe, it, expect } from 'vitest';
import { HAMBURG_HOLZMUEHLENSTRASSE as SCENE } from '../data/spotScenes/hamburgHolzmuehlenstrasse';
import { getSpotScene } from '../data/spotScenes';
import { getSpot } from '../data/examSpots';
import { layoutSignIcons, onAsphalt, type ClipSpec } from '../data/spotScenes/types';
import { carCorners, captionIndexAt, glanceAt, signalsAt, stateAt, stepTime, type CarState } from './spotTimeline';

const DT = 1 / 60;
const frames = (clip: ClipSpec) => Array.from({ length: Math.round(clip.duration / DT) + 1 }, (_, i) => Math.min(i * DT, clip.duration));
const clipOf = (id: string) => SCENE.clips.find((c) => c.id === id)!;
const learner = (clip: ClipSpec, t: number): CarState => stateAt(clip, t).cars.find((c) => c.role === 'learner')!;
const kmh = (c: CarState) => c.speed * 3.6;
const [PANEL, END] = SCENE.signs.filter((s) => s.kind === 's274Kita');
/** Every car here drives or stands along the road (the y axis), so the rectangles are upright. */
const box = (c: CarState) => { const p = carCorners(c); return { x0: Math.min(...p.map((q) => q[0])), x1: Math.max(...p.map((q) => q[0])), y0: Math.min(...p.map((q) => q[1])), y1: Math.max(...p.map((q) => q[1])) }; };
/** The plate says 150 m: the 30 applies this far, whatever stands on the left. */
const LIMIT_END = PANEL.y + 150;
const eyeOf = (c: CarState) => ({ x: c.x - 0.37, y: c.y + 0.25 });
/** Degrees from the straight-ahead view to the sign, positive = right. */
const bearing = (c: CarState, s: { x: number; y: number }) => { const e = eyeOf(c); return (Math.atan2(s.x - e.x, s.y - e.y) * 180) / Math.PI; };
/** A car stands between the learner's eye and the sign post. */
const hidden = (clip: ClipSpec, t: number, s: { x: number; y: number }) => {
  const e = eyeOf(learner(clip, t));
  return stateAt(clip, t).cars.filter((c) => c.role !== 'learner' && c.visible).some((c) => {
    const b = box(c);
    return Array.from({ length: 200 }, (_, i) => i / 200).some((u) => { const x = e.x + (s.x - e.x) * u; const y = e.y + (s.y - e.y) * u; return x > b.x0 && x < b.x1 && y > b.y0 && y < b.y1; });
  });
};
const captionTime = (clip: ClipSpec, text: RegExp) => { const i = clip.captions.findIndex((c) => text.test(c.text.de)); return [clip.captions[i].t, clip.captions[i + 1]?.t ?? clip.duration]; };

describe('spot scene: Holzmühlenstraße', () => {
  it('is registered, attached to its spot and has one mistake and the right way', () => {
    expect(getSpotScene('hamburg-holzmuehlenstrasse')).toBe(SCENE);
    const spot = getSpot('hamburg-holzmuehlenstrasse')!;
    expect(spot.sceneId).toBe(SCENE.id);
    expect(SCENE.clips.map((c) => c.id)).toEqual(['mistake-1', 'right']);
    expect(SCENE.clips.filter((c) => c.id.startsWith('mistake'))).toHaveLength(spot.mistakes.length);
  });

  it('the panel stands on the right, its twin for the other direction on the far left corner of the next side street and shows its back', () => {
    expect(END.y - PANEL.y).toBeGreaterThanOrEqual(135);
    expect(END.y - PANEL.y).toBeLessThanOrEqual(150);
    // Hinschenfelder Strasse crosses 128 m after the panel (OpenStreetMap); the back stands 10 to 15 m after its middle
    expect(onAsphalt(SCENE, [-9, 129.9])).toBe(true);
    expect(onAsphalt(SCENE, [9, 126.1])).toBe(true);
    expect(END.y - 128).toBeGreaterThanOrEqual(10);
    expect(END.y - 128).toBeLessThanOrEqual(15);
    expect(PANEL.x).toBeGreaterThan(0);
    expect(END.x).toBeLessThan(0);
    expect(Math.sin(PANEL.facing)).toBeCloseTo(-1, 5);
    expect(Math.sin(END.facing)).toBeCloseTo(1, 5);
    expect([PANEL.back, END.back]).toEqual([undefined, true]);
    // three lamp posts after the panel within the 150 m; panel and priority sign hang on lamp posts
    expect(SCENE.lamps.filter((l) => l.y > PANEL.y + 1 && l.y < PANEL.y + 150)).toHaveLength(3);
    const priority = SCENE.signs.filter((s) => s.kind === 's306');
    for (const s of [PANEL, ...priority]) expect(SCENE.lamps.some((l) => Math.hypot(l.x - s.x, l.y - s.y) < 0.3)).toBe(true);
    expect(priority.map((s) => Math.round(s.y / 10))).toEqual([-3, 12]); // before each side street
    // no other sign: no "end of 30" for the learner, no pedestrian light
    expect(SCENE.signs).toHaveLength(4);
    expect(SCENE.signals).toHaveLength(0);
    for (const s of SCENE.signs) {
      expect(onAsphalt(SCENE, [s.x, s.y]), s.kind).toBe(false);
      expect(s.source).toMatch(/assumed: exact position/);
    }
  });

  it.each(SCENE.clips.map((c) => [c.id]))('%s: no jumps, no harsh braking, no collisions, everyone on the asphalt and on the own side', (id) => {
    const clip = clipOf(id);
    let prev = stateAt(clip, 0);
    for (const t of frames(clip).slice(1)) {
      const cur = stateAt(clip, t);
      const boxes = cur.cars.filter((c) => c.visible).map((c) => ({ id: c.id, ...box(c) }));
      cur.cars.forEach((c, i) => {
        if (!c.visible) return;
        const p = prev.cars[i];
        expect(Math.hypot(c.x - p.x, c.y - p.y), `${c.id} step at ${t.toFixed(2)}`).toBeLessThan(0.25);
        expect(Math.abs(c.speed - p.speed) / DT, `${c.id} at ${t.toFixed(2)}`).toBeLessThan(3);
      });
      boxes.forEach((a, i) => boxes.slice(i + 1).forEach((b) => {
        if (a.x0 < b.x1 && b.x0 < a.x1 && a.y0 < b.y1 && b.y0 < a.y1) throw new Error(`${a.id} and ${b.id} at ${t.toFixed(2)}`);
      }));
      const me = boxes.find((b) => b.id === 'learner')!;
      expect(me.x0).toBeGreaterThan(0);
      expect(me.x1).toBeLessThan(3.25 - 0.5); // clear of the parking strip
      prev = cur;
    }
    for (const c of stateAt(clip, 0).cars) for (const p of carCorners(c)) expect(onAsphalt(SCENE, p), c.id).toBe(true);
  });

  it('parked cars: a white van directly after the panel, none between the side street and the panel, none in a side street mouth', () => {
    for (const clip of SCENE.clips) {
      const parked = stateAt(clip, 0).cars.filter((c) => clip.cars.find((q) => q.id === c.id)!.parked);
      const right = parked.filter((c) => c.x > 0 && c.y > PANEL.y).sort((a, b) => a.y - b.y);
      expect(right[0].vehicle).toBe('van');
      expect(box(right[0]).y0 - PANEL.y).toBeGreaterThan(1);
      expect(box(right[0]).y0 - PANEL.y).toBeLessThan(6);
      expect(parked.some((c) => c.x > 0 && c.y > -56 && c.y < PANEL.y)).toBe(false);
      expect(parked.some((c) => c.x < 0)).toBe(true);
      for (const c of parked) {
        const b = box(c);
        for (const [y0, y1] of [[-31, -8], [107, 143]]) expect(b.y1 < y0 || b.y0 > y1, c.id).toBe(true);
        expect(stateAt(clip, clip.duration).cars.find((q) => q.id === c.id)).toMatchObject({ y: c.y, speed: 0, brake: false });
      }
    }
  });

  it('right: 30 before the panel, at most 30 over the whole 150 m, back to about 50 only after the end', () => {
    const clip = clipOf('right');
    expect(clip.duration).toBeLessThanOrEqual(35);
    expect(kmh(learner(clip, 0))).toBeGreaterThan(45);
    for (const t of frames(clip)) {
      const me = learner(clip, t);
      expect(kmh(me), `t=${t.toFixed(2)}`).toBeLessThanOrEqual(50);
      if (me.y + me.length / 2 >= PANEL.y - 5 && me.y - me.length / 2 <= LIMIT_END) {
        expect(kmh(me), `t=${t.toFixed(2)}`).toBeLessThanOrEqual(30);
        expect(kmh(me), `t=${t.toFixed(2)}`).toBeGreaterThan(28);
      }
    }
    expect(learner(clip, clip.duration).y).toBeGreaterThan(LIMIT_END + 30);
    expect(kmh(learner(clip, clip.duration))).toBeGreaterThan(46);
    const [now50] = captionTime(clip, /wieder 50/);
    expect(learner(clip, now50).y).toBeGreaterThanOrEqual(LIMIT_END);
  });

  it('right: the panel is in sight while its plates are read, the grey back when the caption names it', () => {
    const clip = clipOf('right');
    const [from] = captionTime(clip, /drei Zusätze/);
    // until 10.3 m before the panel, where the cockpit's mirror starts to cover it (seen in the picture)
    const last = frames(clip).find((t) => eyeOf(learner(clip, t)).y > PANEL.y - 10.3)!;
    expect(last - from).toBeGreaterThan(2.8);
    for (let t = from; t <= last; t += 0.1) {
      expect(hidden(clip, t, PANEL), `t=${t.toFixed(1)}`).toBe(false);
      expect(Math.abs(bearing(learner(clip, t), PANEL) + (glanceAt(clip, t) * 180) / Math.PI), `t=${t.toFixed(1)}`).toBeLessThan(28);
    }
    const [end, after] = captionTime(clip, /graue Rückseite/);
    expect(learner(clip, end).y).toBeLessThan(END.y - 30); // named while it is still ahead
    expect(learner(clip, after).y).toBeGreaterThanOrEqual(LIMIT_END);
    for (let t = end; t <= end + 2.5; t += 0.1) {
      expect(hidden(clip, t, END), `t=${t.toFixed(1)}`).toBe(false);
      expect(Math.abs(bearing(learner(clip, t), END))).toBeLessThan(22); // right of the A-pillar
    }
    expect(clip.glances!.map((g) => Math.sign(g.yaw))).toEqual([-1, 1]);
  });

  it('mistake 1: about 48 all the way past the panel, and the clip ends within the 150 m', () => {
    const clip = clipOf('mistake-1');
    for (const t of frames(clip)) {
      expect(kmh(learner(clip, t))).toBeGreaterThan(47);
      expect(kmh(learner(clip, t))).toBeLessThan(49);
    }
    expect(learner(clip, 0).y).toBeLessThan(PANEL.y - 50);
    const [fast] = captionTime(clip, /^Zu schnell/);
    expect(learner(clip, fast).y).toBeGreaterThan(PANEL.y + 20);
    expect(learner(clip, clip.duration).y).toBeLessThan(LIMIT_END);
    // the row of cars starts after the panel: up to there it could have been seen
    expect(hidden(clip, captionTime(clip, /hohes Schild/)[0], PANEL)).toBe(false);
  });

  it('captions: the required ones, bilingual, short, no dashes, long enough to read', () => {
    const right = clipOf('right').captions.map((c) => c.text.de);
    for (const s of [
      'Unter der 30 stehen drei Zusätze: Kindergarten, 150 m und Mo-Fr 6-19 h.',
      'Heute ist Dienstag, 10 Uhr: Die 30 gilt für dich.',
      'Links siehst du die graue Rückseite vom Schild der Gegenrichtung. Hier endet die 30.',
      'Jetzt gilt wieder 50, wenn kein anderes Schild steht.',
    ]) expect(right).toContain(s);
    expect(right.find((s) => /Laternen/.test(s) && /Zähl/.test(s))).toMatch(/^Tipp vom Fahrlehrer/);
    expect(clipOf('mistake-1').captions.map((c) => c.text.de).join(' ')).toMatch(/Wochentag.*Vormittag.*30/);
    for (const clip of SCENE.clips) {
      clip.captions.forEach((c, i) => {
        const next = clip.captions[i + 1]?.t ?? clip.duration;
        expect(next - c.t, c.text.de).toBeGreaterThanOrEqual(Math.max(2.2, Math.max(c.text.de.length, c.text.en.length) * 0.03));
        for (const lang of ['de', 'en'] as const) {
          expect(c.text[lang].length).toBeGreaterThan(10);
          expect(c.text[lang].length).toBeLessThan(110);
          expect(c.text[lang]).not.toMatch(/[\u2013\u2014]|durchgefallen|failed/);
        }
      });
      expect(captionIndexAt(clip, 0)).toBe(0);
      expect(stepTime(clip, 0, 1)).toBe(clip.captions[1].t);
      expect(signalsAt(clip, 5)).toEqual({ S: 'red', N: 'red', W: 'red', E: 'red' }); // no signals here
      let prev = glanceAt(clip, 0);
      for (const t of frames(clip)) {
        const v = glanceAt(clip, t);
        expect(Math.abs(v - prev)).toBeLessThan(0.06);
        prev = v;
      }
    }
  });

  it('view from above: icons beside the road, the ring on the panel, the window inside the drawn area for the whole drive', () => {
    const icons = layoutSignIcons(SCENE);
    icons.forEach((p) => expect(onAsphalt(SCENE, p)).toBe(false));
    const at = icons[SCENE.signs.indexOf(PANEL)];
    expect(Math.hypot(SCENE.highlight.x - at[0], SCENE.highlight.y - at[1])).toBeLessThan(2);
    const [vx, vy, vw, vh] = SCENE.topView;
    const [w, h] = SCENE.follow!;
    expect(w / h).toBeCloseTo(4 / 3, 5);
    expect(w).toBeLessThan(vw);
    for (const clip of SCENE.clips) for (const t of [0, clip.duration]) {
      const me = learner(clip, t);
      expect(me.x > vx + w / 4 && me.x < vx + vw - w / 4 && -me.y > vy + h / 4 && -me.y < vy + vh - h / 4, `${clip.id} at ${t}`).toBe(true);
    }
  });

  it('markings lie on the asphalt; the centre line ends at the panel', () => {
    for (const q of [...SCENE.lines, ...SCENE.stopLines]) {
      const c: [number, number] = [q.reduce((n, p) => n + p[0], 0) / q.length, q.reduce((n, p) => n + p[1], 0) / q.length];
      expect(onAsphalt(SCENE, c), `marking at ${c}`).toBe(true);
      if (Math.abs(c[0]) < 0.5) expect(c[1]).toBeLessThan(PANEL.y);
    }
  });

  it('credits OpenStreetMap only', () => {
    expect(SCENE.credit).toEqual({ link: '© OpenStreetMap contributors', href: 'https://www.openstreetmap.org/copyright' });
  });
});
