/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import type { Chapter, Lesson, LearningPathType, TransmissionType } from '../types';

// Helpers only read these flags, so the lightweight lesson index entries work too.
type LessonFlags = Pick<Lesson, 'manualOnly' | 'automaticOnly' | 'learningPath'>;

export const isLessonVisibleForTransmission = (
  lesson: LessonFlags,
  transmissionType: TransmissionType
) => {
  if (!transmissionType) return false;
  if (lesson.manualOnly) return transmissionType === 'manual';
  if (lesson.automaticOnly) return transmissionType === 'automatic';
  return true;
};

export const isLessonVisibleForLearningPath = (
  lesson: LessonFlags,
  learningPath: LearningPathType
) => {
  if (!learningPath) return false;
  if (!lesson.learningPath || lesson.learningPath === 'both') return true;
  return lesson.learningPath === learningPath;
};

export const isLessonVisible = (
  lesson: LessonFlags,
  transmissionType: TransmissionType,
  learningPath: LearningPathType
) => {
  return (
    isLessonVisibleForTransmission(lesson, transmissionType) &&
    isLessonVisibleForLearningPath(lesson, learningPath)
  );
};

export const filterLessonsForSelection = <T extends LessonFlags>(
  lessons: T[],
  transmissionType: TransmissionType,
  learningPath: LearningPathType
): T[] => {
  return lessons.filter((lesson) => isLessonVisible(lesson, transmissionType, learningPath));
};

export const filterLessonsForTransmission = <T extends LessonFlags>(
  lessons: T[],
  transmissionType: TransmissionType
): T[] => {
  return lessons.filter((lesson) => isLessonVisibleForTransmission(lesson, transmissionType));
};

export const filterChaptersForSelection = (
  chapters: Chapter[],
  transmissionType: TransmissionType,
  learningPath: LearningPathType
): Chapter[] => {
  return chapters.map((chapter) => ({
    ...chapter,
    lessons: filterLessonsForSelection(chapter.lessons, transmissionType, learningPath),
  }));
};

export const filterChaptersForTransmission = (
  chapters: Chapter[],
  transmissionType: TransmissionType
): Chapter[] => {
  return chapters.map((chapter) => ({
    ...chapter,
    lessons: filterLessonsForTransmission(chapter.lessons, transmissionType),
  }));
};
