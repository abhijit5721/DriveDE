/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { describe, it, expect } from 'vitest';
import { computeLessonOrder } from './lessonOrder';

const ch = (lessons: Array<{ id: string; isPremium?: boolean }>) => ({ lessons });
const CHAPTERS = [
  ch([{ id: 'a1' }, { id: 'a2' }, { id: 'a3' }]),
  ch([{ id: 'b1' }, { id: 'b2' }]),
];
const ALL = ['a1', 'a2', 'a3', 'b1', 'b2'];

describe('computeLessonOrder', () => {
  it('new user: only first lesson is open', () => {
    const r = computeLessonOrder(CHAPTERS, [], false);
    expect(r.nextLesson?.id).toBe('a1');
    expect([...r.lockedIds]).toEqual(['a2', 'a3', 'b1', 'b2']);
  });

  it('finishing a lesson unlocks the next', () => {
    const r = computeLessonOrder(CHAPTERS, ['a1'], false);
    expect(r.nextLesson?.id).toBe('a2');
    expect(r.lockedIds.has('a2')).toBe(false);
    expect(r.lockedIds.has('a3')).toBe(true);
  });

  it('chapter 2 stays locked until all of chapter 1 is done', () => {
    let r = computeLessonOrder(CHAPTERS, ['a1', 'a2'], false);
    expect(r.lockedIds.has('b1')).toBe(true);
    r = computeLessonOrder(CHAPTERS, ['a1', 'a2', 'a3'], false);
    expect(r.nextLesson?.id).toBe('b1');
    expect(r.lockedIds.has('b1')).toBe(false);
    expect(r.lockedIds.has('b2')).toBe(true);
  });

  it('free user is not blocked by premium lessons', () => {
    const chs = [ch([{ id: 'a1' }, { id: 'p1', isPremium: true }, { id: 'a2' }])];
    const r = computeLessonOrder(chs, ['a1'], false);
    expect(r.nextLesson?.id).toBe('a2');
    expect(r.lockedIds.has('p1')).toBe(false);
    expect(r.lockedIds.size).toBe(0);
  });

  it('pro user is blocked by an unfinished premium lesson', () => {
    const chs = [ch([{ id: 'a1' }, { id: 'p1', isPremium: true }, { id: 'a2' }])];
    const r = computeLessonOrder(chs, ['a1'], true);
    expect(r.nextLesson?.id).toBe('p1');
    expect(r.lockedIds.has('a2')).toBe(true);
  });

  it('completed lessons are always open', () => {
    const r = computeLessonOrder(CHAPTERS, ['a3', 'b2'], false);
    expect(r.lockedIds.has('a3')).toBe(false);
    expect(r.lockedIds.has('b2')).toBe(false);
  });

  it('out-of-order completion: next is still the first gap', () => {
    const r = computeLessonOrder(CHAPTERS, ['a1', 'a3'], false);
    expect(r.nextLesson?.id).toBe('a2');
    expect([...r.lockedIds]).toEqual(['b1', 'b2']);
  });

  it('everything done: no locks, no next lesson', () => {
    const r = computeLessonOrder(CHAPTERS, ALL, false);
    expect(r.nextLesson).toBeNull();
    expect(r.lockedIds.size).toBe(0);
  });

  it('reset: only first open again', () => {
    const r = computeLessonOrder(CHAPTERS, [], true);
    expect(r.nextLesson?.id).toBe('a1');
    expect(r.lockedIds.size).toBe(4);
  });
});
