import { describe, expect, it } from 'vitest';
import { gearAt, revsAt } from './spotCockpit';

describe('cockpit instruments', () => {
  it('shows neutral at a standstill and a plausible gear for the speed', () => {
    expect([0, 10, 25, 45, 60, 90].map(gearAt)).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('keeps the revs between idle and the red area, without jumps', () => {
    expect(revsAt(0)).toBe(850);
    for (let v = 0; v <= 100; v += 0.1) {
      const r = revsAt(v);
      expect(r).toBeGreaterThanOrEqual(850);
      expect(r).toBeLessThan(6000);
      expect(Math.abs(revsAt(v + 0.1) - r)).toBeLessThan(100);
    }
  });
});
