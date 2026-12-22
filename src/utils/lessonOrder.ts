/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 *
 * lessonOrder.ts
 *
 * Pure rule for the curriculum order gate. Order = chapters/lessons as displayed.
 * A completed lesson is always open. Otherwise a lesson is open only when every
 * earlier lesson the user can access is completed, which means only the first
 * unfinished accessible lesson ("next lesson") is open. Pro lessons are skipped
 * for non-Pro users, so they never block anyone (the paywall gates them instead).
 */

import type { Chapter, Lesson } from '../types';

type OrderLesson = Pick<Lesson, 'id' | 'isPremium'>;
type OrderChapter<L extends OrderLesson> = { lessons: L[] };

export interface LessonOrder<L extends OrderLesson> {
  /** First unfinished accessible lesson, null when nothing accessible is left. */
  nextLesson: L | null;
  /** Ids of accessible, unfinished lessons that are not the next lesson. */
  lockedIds: Set<string>;
}

export function computeLessonOrder<L extends OrderLesson = Lesson>(
  chapters: ReadonlyArray<OrderChapter<L>> | Chapter[],
  completedLessons: readonly string[],
  isPro: boolean
): LessonOrder<L> {
  const done = new Set(completedLessons);
  const lockedIds = new Set<string>();
  let nextLesson: L | null = null;

  for (const chapter of chapters as ReadonlyArray<OrderChapter<L>>) {
    for (const lesson of chapter.lessons) {
      if (lesson.isPremium && !isPro) continue;
      if (done.has(lesson.id)) continue;
      if (!nextLesson) nextLesson = lesson;
      else lockedIds.add(lesson.id);
    }
  }

  return { nextLesson, lockedIds };
}
