import { describe, it, expect } from 'vitest';
import { getAllLessons } from './curriculum';
import { CURRICULUM_DATA } from './curriculumData';
import { LESSON_INDEX } from './lessonIndex';

const LESSONS: Record<string, string> = {
  'basics-1': 'basics1Steps',
  'basics-1b': 'basics1bSteps',
  'basics-2': 'basics2Steps',
  'basics-2a': 'basics2aSteps',
};

// Batch 2: city / country lessons (5+ steps)
const BATCH2: Record<string, string> = {
  'city-1': 'city1Steps',
  'city-2': 'city2Steps',
  'city-12': 'city12Steps',
  'special-1': 'special1Steps',
  'city-11': 'city11Steps',
};

// Batch 4: basics 3 to 5a (5+ steps)
const BATCH4: Record<string, string> = {
  'basics-3': 'basics3Steps',
  'basics-3a': 'basics3aSteps',
  'basics-4': 'basics4Steps',
  'basics-5': 'basics5Steps',
  'basics-5a': 'basics5aSteps',
};

// Batch 5: city 3 to 5b (5+ steps)
const BATCH5: Record<string, string> = {
  'city-3': 'city3Steps',
  'city-4': 'city4Steps',
  'city-5': 'city5Steps',
  'city-5a': 'city5aSteps',
  'city-5b': 'city5bSteps',
};

// Batch 3: remaining free-form lessons (5+ steps)
const BATCH3: Record<string, string> = {
  'basics-0': 'basics0Steps',
  'city-8': 'city8Steps',
  'city-9': 'city9Steps',
  'city-10': 'city10Steps',
  'special-4': 'special4Steps',
  'exam-1a': 'exam1aSteps',
  'exam-2a': 'exam2aSteps',
};

const all = getAllLessons();
const get = (id: string) => all.find((l) => l.id === id)!;

describe('basics lesson content', () => {
  it('has unique quiz ids across the whole curriculum', () => {
    // Shared quiz consts are reused by several lessons, so dedupe by question object.
    const questions = new Set<any>();
    all.forEach((l) => (l.quiz || []).forEach((q) => questions.add(q)));
    const ids = [...questions].map((q) => q.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  Object.entries(LESSONS).forEach(([lessonId, arrayName]) => {
    describe(lessonId, () => {
      const lesson = get(lessonId);

      it('has at least 6 steps, equal in DE and EN', () => {
        const de = (CURRICULUM_DATA.de as any)[arrayName] as any[];
        const en = (CURRICULUM_DATA.en as any)[arrayName] as any[];
        expect(de.length).toBeGreaterThanOrEqual(6);
        expect(en.length).toBe(de.length);
        expect(lesson.steps?.length).toBe(de.length);
        en.forEach((s) => {
          expect(s.title).toBeTruthy();
          expect(s.description).toBeTruthy();
        });
      });

      it('has at least 5 valid quiz questions', () => {
        expect(lesson.quiz!.length).toBeGreaterThanOrEqual(5);
        lesson.quiz!.forEach((q) => {
          expect(q.options.map((o) => o.id)).toContain(q.correctOptionId);
        });
      });

      it('has no en or em dashes in its copy', () => {
        const text = JSON.stringify({
          steps: lesson.steps,
          quiz: lesson.quiz,
          tips: lesson.tips,
          de: (CURRICULUM_DATA.de as any)[arrayName],
          en: (CURRICULUM_DATA.en as any)[arrayName],
          lessonDe: (CURRICULUM_DATA.de as any).lessons[lessonId],
          lessonEn: (CURRICULUM_DATA.en as any).lessons[lessonId],
        });
        expect(text).not.toMatch(/[–—]/);
      });
    });
  });

  it('city-2 quiz no longer contains the stop-sign questions used by city-12', () => {
    const cityTwoIds = get('city-2').quiz!.map((q) => q.id);
    const stopIds = get('city-12').quiz!.map((q) => q.id);
    expect(stopIds).toContain('quiz-stop-line');
    stopIds.forEach((id) => expect(cityTwoIds).not.toContain(id));
  });
});

describe('batch 2 lesson content', () => {
  Object.entries(BATCH2).forEach(([lessonId, arrayName]) => {
    describe(lessonId, () => {
      const lesson = get(lessonId);
      const de = (CURRICULUM_DATA.de as any)[arrayName] as any[];
      const en = (CURRICULUM_DATA.en as any)[arrayName] as any[];

      it('has at least 5 steps, equal in DE and EN', () => {
        expect(de.length).toBeGreaterThanOrEqual(5);
        expect(en.length).toBe(de.length);
        expect(lesson.steps?.length).toBe(de.length);
      });

      it('has at least 5 valid quiz questions', () => {
        expect(lesson.quiz!.length).toBeGreaterThanOrEqual(5);
        lesson.quiz!.forEach((q) => {
          expect(q.options.map((o) => o.id)).toContain(q.correctOptionId);
        });
      });

      it('has no en or em dashes in its copy', () => {
        const text = JSON.stringify({
          steps: lesson.steps,
          quiz: lesson.quiz,
          tips: lesson.tips,
          de,
          en,
          lessonDe: (CURRICULUM_DATA.de as any).lessons[lessonId],
          lessonEn: (CURRICULUM_DATA.en as any).lessons[lessonId],
        });
        expect(text).not.toMatch(/[–—]/);
      });
    });
  });
});

describe('batch 3 lesson content', () => {
  Object.entries(BATCH3).forEach(([lessonId, arrayName]) => {
    describe(lessonId, () => {
      const lesson = get(lessonId);
      const de = (CURRICULUM_DATA.de as any)[arrayName] as any[];
      const en = (CURRICULUM_DATA.en as any)[arrayName] as any[];

      it('has at least 5 steps, equal in DE and EN', () => {
        expect(de.length).toBeGreaterThanOrEqual(5);
        expect(en.length).toBe(de.length);
        expect(lesson.steps?.length).toBe(de.length);
      });

      it('has at least 5 valid quiz questions', () => {
        expect(lesson.quiz!.length).toBeGreaterThanOrEqual(5);
        lesson.quiz!.forEach((q) => {
          expect(q.options.map((o) => o.id)).toContain(q.correctOptionId);
        });
      });

      it('has no en or em dashes in its copy', () => {
        const text = JSON.stringify({
          steps: lesson.steps,
          quiz: lesson.quiz,
          tips: lesson.tips,
          de,
          en,
          lessonDe: (CURRICULUM_DATA.de as any).lessons[lessonId],
          lessonEn: (CURRICULUM_DATA.en as any).lessons[lessonId],
        });
        expect(text).not.toMatch(/[–—]/);
      });
    });
  });

  it('city-9 and city-10 no longer contain the Rechts-vor-Links question', () => {
    ['city-9', 'city-10'].forEach((id) => {
      expect(get(id).quiz!.map((q) => q.id)).not.toContain('quiz-rvl');
    });
  });

  it('special-4 no longer contains the wild-animal question', () => {
    expect(get('special-4').quiz!.map((q) => q.id)).not.toContain('quiz-wildlife');
  });
});

describe('batch 4 lesson content', () => {
  Object.entries(BATCH4).forEach(([lessonId, arrayName]) => {
    describe(lessonId, () => {
      const lesson = get(lessonId);
      const de = (CURRICULUM_DATA.de as any)[arrayName] as any[];
      const en = (CURRICULUM_DATA.en as any)[arrayName] as any[];

      it('has at least 5 steps, equal in DE and EN', () => {
        expect(de.length).toBeGreaterThanOrEqual(5);
        expect(en.length).toBe(de.length);
        expect(lesson.steps?.length).toBe(de.length);
        en.forEach((s) => {
          expect(s.title).toBeTruthy();
          expect(s.description).toBeTruthy();
        });
      });

      it('has at least 5 valid quiz questions', () => {
        expect(lesson.quiz!.length).toBeGreaterThanOrEqual(5);
        lesson.quiz!.forEach((q) => {
          expect(q.options.map((o) => o.id)).toContain(q.correctOptionId);
        });
      });

      it('does not use the shared seat question', () => {
        expect(lesson.quiz!.map((q) => q.id)).not.toContain('quiz-seat');
      });

      it('has no en or em dashes in its copy', () => {
        const text = JSON.stringify({
          steps: lesson.steps,
          quiz: lesson.quiz,
          tips: lesson.tips,
          de,
          en,
          lessonDe: (CURRICULUM_DATA.de as any).lessons[lessonId],
          lessonEn: (CURRICULUM_DATA.en as any).lessons[lessonId],
        });
        expect(text).not.toMatch(/[–—]/);
      });
    });
  });

  it('only basics-1 uses the seat question', () => {
    all
      .filter((l) => l.id !== 'basics-1')
      .forEach((l) => expect((l.quiz || []).map((q) => q.id)).not.toContain('quiz-seat'));
  });
});

describe('batch 5 lesson content', () => {
  Object.entries(BATCH5).forEach(([lessonId, arrayName]) => {
    describe(lessonId, () => {
      const lesson = get(lessonId);
      const de = (CURRICULUM_DATA.de as any)[arrayName] as any[];
      const en = (CURRICULUM_DATA.en as any)[arrayName] as any[];

      it('has at least 5 steps, equal in DE and EN', () => {
        expect(de.length).toBeGreaterThanOrEqual(5);
        expect(en.length).toBe(de.length);
        expect(lesson.steps?.length).toBe(de.length);
        en.forEach((s) => {
          expect(s.title).toBeTruthy();
          expect(s.description).toBeTruthy();
        });
      });

      it('has at least 5 valid quiz questions', () => {
        expect(lesson.quiz!.length).toBeGreaterThanOrEqual(5);
        lesson.quiz!.forEach((q) => {
          expect(q.options.map((o) => o.id)).toContain(q.correctOptionId);
        });
      });

      it('has no en or em dashes in its copy', () => {
        const text = JSON.stringify({
          steps: lesson.steps,
          quiz: lesson.quiz,
          tips: lesson.tips,
          de,
          en,
          lessonDe: (CURRICULUM_DATA.de as any).lessons[lessonId],
          lessonEn: (CURRICULUM_DATA.en as any).lessons[lessonId],
        });
        expect(text).not.toMatch(/[–—]/);
      });
    });
  });

  it('city-5 no longer contains the shoulder-check question', () => {
    expect(get('city-5').quiz!.map((q) => q.id)).not.toContain('quiz-sb');
  });

  it('city-5a and city-5b no longer contain the Rechts-vor-Links question', () => {
    ['city-5a', 'city-5b'].forEach((id) => {
      expect(get(id).quiz!.map((q) => q.id)).not.toContain('quiz-rvl');
    });
  });

  it('city-3 and city-4 keep their original first question', () => {
    expect(get('city-3').quiz![0].id).toBe('quiz-roundabout');
    expect(get('city-4').quiz![0].id).toBe('quiz-zebra');
  });
});

describe('lesson index', () => {
  it('matches getAllLessons() ids and flags in the same order', () => {
    const keys = ['id', 'chapterId', 'isPremium', 'licenseType', 'learningPath', 'manualOnly', 'automaticOnly', 'isInteractive'] as const;
    const fromLessons = all.map((l) => Object.fromEntries(keys.filter((k) => (l as any)[k] !== undefined).map((k) => [k, (l as any)[k]])));
    expect(LESSON_INDEX).toEqual(fromLessons);
  });
});
