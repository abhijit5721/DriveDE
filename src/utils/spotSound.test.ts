import { describe, expect, it } from 'vitest';
import { engineRevs, engineTone, lampAt, tickTimes } from './spotSound';
import { revsAt } from '../components/maneuvers/spotCockpit';
import { carStateAt } from './spotTimeline';
import { getSpotScene } from '../data/spotScenes';

const left = [{ from: 1, to: 3, side: 'left' as const }];

describe('spot sound: indicator', () => {
  it('ticks and tocks in step with the lamp, only while the indicator is on', () => {
    expect(tickTimes(left, 0, 10).map((e) => [Number(e.t.toFixed(2)), e.on])).toEqual([[1, true], [1.2, false], [1.6, true], [2, false], [2.4, true], [2.8, false]]);
    expect(tickTimes(left, 1.6, 2).map((e) => e.on)).toEqual([false]);
    expect(tickTimes(left, 4, 10)).toEqual([]);
    expect(tickTimes(undefined, 0, 10)).toEqual([]);
    expect(tickTimes(left, 2, 2)).toEqual([]);
  });

  it('counts the switching on in the middle of a lit phase', () => {
    expect(tickTimes([{ from: 1.7, to: 1.9, side: 'right' }], 0, 5).map((e) => [e.t, e.on])).toEqual([[1.7, true], [1.9, false]]);
    expect(tickTimes([{ from: 0, to: 1, side: 'right' }], -0.001, 0)).toEqual([{ t: 0, on: true }]);
  });

  it('has the same phase as the own car of a real clip', () => {
    const clip = getSpotScene('hamburg-glinder-moellner')!.clips.find((c) => c.cars.some((q) => q.role === 'learner' && q.indicators?.length))!;
    const car = clip.cars.find((q) => q.role === 'learner')!;
    for (let t = 0; t < clip.duration; t += 0.05) {
      expect(lampAt(car.indicators, t)).toBe(carStateAt(car, t).indicator !== 'none' && Math.floor(t * 2.5) % 2 === 0);
    }
  });
});

describe('spot sound: engine', () => {
  it('uses the revs of the tachometer', () => {
    for (let v = 0; v <= 120; v += 0.5) expect(engineRevs(v)).toBeCloseTo(revsAt(v), 6);
  });

  it('idles when stopped and gets higher and louder with speed, staying quiet', () => {
    const [idle, mid, town] = [0, 30 / 3.6, 48 / 3.6].map(engineTone);
    expect(idle.freq).toBeCloseTo(850 / 30, 6);
    expect(mid.freq).toBeGreaterThan(idle.freq);
    expect(town.freq).toBeGreaterThan(mid.freq);
    expect(idle.level).toBeGreaterThan(0);
    expect(mid.level).toBeGreaterThan(idle.level);
    expect(town.level).toBeGreaterThan(mid.level);
    expect(engineTone(100).level).toBeLessThan(0.16);
    expect(engineTone(-1)).toEqual(idle);
  });
});
