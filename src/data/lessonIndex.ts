/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { Lesson } from '../types';

// Lightweight lesson index: ids and flags only, no lesson text.
// Single source of truth for these flags: curriculum.ts spreads lessonMeta(id) into each lesson.
// Keep this file free of imports from curriculum.ts / curriculumData.ts so the app entry stays small.
export interface LessonMeta {
  id: string;
  chapterId: string;
  isPremium?: boolean;
  licenseType?: Lesson['licenseType'];
  learningPath?: Lesson['learningPath'];
  manualOnly?: boolean;
  automaticOnly?: boolean;
  isInteractive?: boolean;
}

export const LESSON_INDEX: LessonMeta[] = [
  { id: 'basics-0', chapterId: 'chapter-1', isPremium: true, licenseType: 'both', learningPath: 'both' },
  { id: 'basics-1', chapterId: 'chapter-1', isPremium: false, licenseType: 'both' },
  { id: 'basics-1b', chapterId: 'chapter-1', isPremium: false, licenseType: 'both' },
  { id: 'basics-1a', chapterId: 'chapter-1', isPremium: true, licenseType: 'both', isInteractive: true },
  { id: 'basics-2', chapterId: 'chapter-1', isPremium: false, licenseType: 'manual', manualOnly: true },
  { id: 'basics-2a', chapterId: 'chapter-1', isPremium: false, licenseType: 'automatic', automaticOnly: true },
  { id: 'basics-3', chapterId: 'chapter-1', isPremium: true, licenseType: 'manual', manualOnly: true },
  { id: 'basics-3a', chapterId: 'chapter-1', isPremium: true, licenseType: 'automatic', automaticOnly: true },
  { id: 'basics-4', chapterId: 'chapter-1', isPremium: true, licenseType: 'both' },
  { id: 'basics-5', chapterId: 'chapter-1', isPremium: true, licenseType: 'manual', manualOnly: true },
  { id: 'basics-5a', chapterId: 'chapter-1', isPremium: true, licenseType: 'automatic', automaticOnly: true },
  { id: 'maneuver-1', chapterId: 'chapter-2', isPremium: false, isInteractive: true },
  { id: 'maneuver-2', chapterId: 'chapter-2', isPremium: true },
  { id: 'maneuver-3', chapterId: 'chapter-2', isPremium: true },
  { id: 'maneuver-4', chapterId: 'chapter-2', isPremium: true, licenseType: 'manual', manualOnly: true, isInteractive: true },
  { id: 'maneuver-4a', chapterId: 'chapter-2', isPremium: true, licenseType: 'automatic', automaticOnly: true, isInteractive: true },
  { id: 'city-1', chapterId: 'chapter-3', isPremium: false, isInteractive: true },
  { id: 'city-2', chapterId: 'chapter-3', isPremium: false, isInteractive: true },
  { id: 'city-3', chapterId: 'chapter-3', isPremium: true, isInteractive: true },
  { id: 'city-4', chapterId: 'chapter-3', isPremium: true },
  { id: 'city-5', chapterId: 'chapter-3', isPremium: true, isInteractive: true },
  { id: 'city-5a', chapterId: 'chapter-3', isPremium: true, learningPath: 'both' },
  { id: 'city-5b', chapterId: 'chapter-3', isPremium: true },
  { id: 'city-5c', chapterId: 'chapter-3', isPremium: true },
  { id: 'city-6', chapterId: 'chapter-3', isPremium: true, isInteractive: true },
  { id: 'city-7', chapterId: 'chapter-3', isPremium: true },
  { id: 'city-8', chapterId: 'chapter-3', isPremium: true },
  { id: 'city-9', chapterId: 'chapter-3', isPremium: true },
  { id: 'city-10', chapterId: 'chapter-3', isPremium: true },
  { id: 'city-11', chapterId: 'chapter-3', isPremium: true },
  { id: 'city-12', chapterId: 'chapter-3', isPremium: false, isInteractive: true },
  { id: 'city-13', chapterId: 'chapter-3', isPremium: true },
  { id: 'special-1', chapterId: 'chapter-4' },
  { id: 'special-2', chapterId: 'chapter-4', isPremium: true },
  { id: 'special-2a', chapterId: 'chapter-4', isPremium: true },
  { id: 'special-3', chapterId: 'chapter-4', isPremium: true },
  { id: 'special-4', chapterId: 'chapter-4', isPremium: true },
  { id: 'exam-1', chapterId: 'chapter-5', isPremium: true },
  { id: 'exam-1a', chapterId: 'chapter-5', isPremium: true },
  { id: 'exam-2', chapterId: 'chapter-5', isPremium: true },
  { id: 'exam-2a', chapterId: 'chapter-5', isPremium: true },
  { id: 'exam-3', chapterId: 'chapter-5', isPremium: true },
  { id: 'exam-sim', chapterId: 'chapter-5', isPremium: true, isInteractive: true },
];

const BY_ID = new Map<string, LessonMeta>(LESSON_INDEX.map((meta) => [meta.id, meta]));

export const lessonMeta = (id: string): LessonMeta => {
  const meta = BY_ID.get(id);
  if (!meta) throw new Error(`Unknown lesson id: ${id}`);
  return meta;
};
