import { describe, it, expect } from 'vitest';
import { getAllLessons } from './curriculum';
import { TRANSLATIONS } from './translations';

const LESSONS: Record<string, string> = {
  'basics-1': 'basics1Steps',
  'basics-1b': 'basics1bSteps',
  'basics-2': 'basics2Steps',
  'basics-2a': 'basics2aSteps',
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
        const de = (TRANSLATIONS.de.curriculumData as any)[arrayName] as any[];
        const en = (TRANSLATIONS.en.curriculumData as any)[arrayName] as any[];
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
          de: (TRANSLATIONS.de.curriculumData as any)[arrayName],
          en: (TRANSLATIONS.en.curriculumData as any)[arrayName],
          lessonDe: (TRANSLATIONS.de.curriculumData as any).lessons[lessonId],
          lessonEn: (TRANSLATIONS.en.curriculumData as any).lessons[lessonId],
        });
        expect(text).not.toMatch(/[–—]/);
      });
    });
  });
});
