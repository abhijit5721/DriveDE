import { describe, it, expect, beforeEach, vi } from 'vitest';
import {
  EXAM_CITIES,
  EXAM_SPOTS,
  spotsForCity,
  streetViewUrl,
  mapsUrl,
  appleMapsUrl,
  addCityWish,
  readCityWishes,
  visibleSpotsForCity,
} from './examSpots';
import { EXAM_SCENARIOS } from './examScenarios';
import { captureExamSpotsPreview, examSpotsVisible, isExamSpotsPreview } from '../utils/examSpotsFlag';

const memoryStorage = () => {
  const m = new Map<string, string>();
  return {
    getItem: (k: string) => (m.has(k) ? m.get(k)! : null),
    setItem: (k: string, v: string) => { m.set(k, String(v)); },
    removeItem: (k: string) => { m.delete(k); },
    clear: () => m.clear(),
  };
};

function texts(spot: (typeof EXAM_SPOTS)[number]): string[] {
  const out: string[] = [spot.streets];
  const push = (b?: { de: unknown; en: unknown }) => {
    if (!b) return;
    for (const v of [b.de, b.en]) if (Array.isArray(v)) out.push(...(v as string[]));
      else out.push(v as string);
  };
  push(spot.name);
  push(spot.route);
  push(spot.localTip);
  for (const m of spot.mistakes) { push(m.title); push(m.why); push(m.fix); }
  return out;
}

describe('exam spots data', () => {
  it('every spot is bilingual with a valid city and existing scenario', () => {
    const cityIds = EXAM_CITIES.map((c) => c.id);
    for (const s of EXAM_SPOTS) {
      expect(cityIds).toContain(s.cityId);
      expect(EXAM_SCENARIOS.some((x) => x.id === s.scenarioId)).toBe(true);
      for (const b of [s.name, s.route, ...(s.localTip ? [s.localTip] : [])]) {
        expect(b.de.trim().length).toBeGreaterThan(0);
        expect(b.en.trim().length).toBeGreaterThan(0);
      }
      expect(s.mistakes.length).toBeGreaterThan(0);
      for (const m of s.mistakes) {
        expect(m.title.de && m.title.en && m.why.de && m.why.en).toBeTruthy();
        expect(m.fix.de.length).toBeGreaterThan(0);
        expect(m.fix.de.length).toBe(m.fix.en.length);
      }
    }
  });

  it('Hamburg spots sit near Hamburg and are approved by the founder (2026-12-22)', () => {
    const hh = EXAM_SPOTS.filter((s) => s.cityId === 'hamburg');
    expect(hh).toHaveLength(6);
    for (const s of hh) {
      expect(s.lat).toBeGreaterThan(53.3);
      expect(s.lat).toBeLessThan(53.8);
      expect(s.lng).toBeGreaterThan(9.7);
      expect(s.lng).toBeLessThan(10.4);
      expect(s.approved).toBe(true);
    }
    expect(EXAM_CITIES[0].id).toBe('hamburg');
  });

  it('has no em or en dashes in copy', () => {
    for (const s of EXAM_SPOTS) for (const t of texts(s)) expect(t).not.toMatch(/[\u2013\u2014]/);
  });

  it('counts come from data and unapproved spots are excluded unless asked', () => {
    expect(spotsForCity('hamburg', true)).toHaveLength(EXAM_SPOTS.filter((s) => s.cityId === 'hamburg').length);
    expect(spotsForCity('hamburg', false)).toHaveLength(EXAM_SPOTS.filter((s) => s.cityId === 'hamburg' && s.approved).length);
    expect(spotsForCity('berlin', true)).toHaveLength(0);
  });

  it('builds Street View and Maps urls', () => {
    const a = EXAM_SPOTS.find((s) => s.heading !== undefined)!;
    expect(streetViewUrl(a)).toBe(`https://www.google.com/maps/@?api=1&map_action=pano&viewpoint=${a.lat},${a.lng}&heading=${a.heading}&pitch=5&fov=80`);
    const b = EXAM_SPOTS.find((s) => s.heading === undefined)!;
    expect(streetViewUrl(b)).not.toContain('heading');
    expect(mapsUrl(b)).toBe(`https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lng}`);
  });

  it('builds an encoded Apple Maps url per language', () => {
    const s = EXAM_SPOTS[0];
    for (const lang of ['de', 'en'] as const) {
      expect(appleMapsUrl(s, lang)).toBe(`https://maps.apple.com/?ll=${s.lat},${s.lng}&q=${encodeURIComponent(s.name[lang])}&z=18`);
    }
    const url = new URL(appleMapsUrl(s, 'de'));
    expect(url.searchParams.get('q')).toBe(s.name.de);
    expect(url.searchParams.get('z')).toBe('18');
  });
});

describe('preview flag and wishes', () => {
  beforeEach(() => {
    vi.stubGlobal('localStorage', memoryStorage());
    window.history.replaceState({}, '', '/');
    captureExamSpotsPreview();
  });

  it('is public without the preview, with approved spots only', () => {
    window.history.replaceState({}, '', '/?spots=0');
    captureExamSpotsPreview();
    expect(isExamSpotsPreview()).toBe(false);
    expect(examSpotsVisible()).toBe(true);
    const spots = visibleSpotsForCity('hamburg');
    expect(spots.length).toBeGreaterThan(0);
    expect(spots.every((s) => s.approved)).toBe(true);
  });

  it('?spots=1 stores the flag and survives a rewritten URL, ?spots=0 clears it', () => {
    window.history.replaceState({}, '', '/?spots=1');
    captureExamSpotsPreview();
    window.history.replaceState({}, '', '/');
    captureExamSpotsPreview();
    expect(isExamSpotsPreview()).toBe(true);
    window.history.replaceState({}, '', '/?spots=0');
    captureExamSpotsPreview();
    expect(isExamSpotsPreview()).toBe(false);
  });

  it('a wish is new once', () => {
    expect(addCityWish('berlin')).toBe(true);
    expect(addCityWish('berlin')).toBe(false);
    expect(readCityWishes()).toEqual(['berlin']);
  });
});
