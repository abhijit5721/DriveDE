import { describe, it, expect, beforeEach, vi } from 'vitest';
import { MAX_PROMPTS, setPendingExamPlan, setPendingMarketing, SECURE_PROMPT_KEY, markPromptDismissed, markPromptShown, pickTrigger, readPromptState, setLinkConflict, setPendingSecure, setPendingTrigger, type SecurePromptState } from './securePrompt';

// Node's experimental localStorage global shadows jsdom's here (no clear()), so use a plain map.
const memoryStorage = (): Storage => {
  const map = new Map<string, string>();
  return {
    get length() { return map.size; },
    clear: () => map.clear(),
    getItem: (k: string) => map.get(k) ?? null,
    key: (i: number) => [...map.keys()][i] ?? null,
    removeItem: (k: string) => { map.delete(k); },
    setItem: (k: string, v: string) => { map.set(k, String(v)); },
  } as Storage;
};

const base = { isAnonymous: true, lessons: 0, drives: 0, onTrial: true, trialDaysLeft: 6 };
const fresh: SecurePromptState = { shown: [], lastDismissedAt: null, pendingEmail: null, pendingTrigger: null, linkConflict: false, pendingExamPlan: null, pendingMarketing: false };
const st = (o: Partial<SecurePromptState>): SecurePromptState => ({ ...fresh, ...o });

describe('pickTrigger', () => {
  it('never asks a user who already has an email', () => {
    expect(pickTrigger({ ...base, isAnonymous: false, lessons: 3, drives: 2 }, fresh)).toBeNull();
  });

  it('does not ask before there is anything to lose', () => {
    expect(pickTrigger(base, fresh)).toBeNull();
  });

  it('never picks first_lesson (the exam-plan card replaced it) but still asks after a drive', () => {
    expect(pickTrigger({ ...base, lessons: 1 }, fresh)).toBeNull();
    expect(pickTrigger({ ...base, lessons: 5, drives: 0, trialDaysLeft: 6 }, fresh)).not.toBe('first_lesson');
    expect(pickTrigger({ ...base, lessons: 1, drives: 1 }, fresh)).toBe('first_drive');
  });

  it('asks in the last two trial days only', () => {
    expect(pickTrigger({ ...base, trialDaysLeft: 3 }, fresh)).toBeNull();
    expect(pickTrigger({ ...base, trialDaysLeft: 2 }, fresh)).toBe('trial_ending');
    expect(pickTrigger({ ...base, trialDaysLeft: 0, onTrial: false }, fresh)).toBeNull();
  });

  it('uses each moment once', () => {
    expect(pickTrigger({ ...base, lessons: 2 }, st({ shown: ['first_lesson'], lastDismissedAt: null }))).toBeNull();
    expect(pickTrigger({ ...base, lessons: 2, drives: 1 }, st({ shown: ['first_lesson'], lastDismissedAt: null }))).toBe('first_drive');
  });

  it('stays quiet for three days after a dismissal', () => {
    const now = new Date('2026-09-24T12:00:00Z');
    const oneDayAgo = new Date(now.getTime() - 86_400_000).toISOString();
    const fourDaysAgo = new Date(now.getTime() - 4 * 86_400_000).toISOString();
    expect(pickTrigger({ ...base, drives: 1 }, st({ shown: ['first_lesson'], lastDismissedAt: oneDayAgo }), now)).toBeNull();
    expect(pickTrigger({ ...base, drives: 1 }, st({ shown: ['first_lesson'], lastDismissedAt: fourDaysAgo }), now)).toBe('first_drive');
  });

  it(`asks at most ${MAX_PROMPTS} times`, () => {
    expect(pickTrigger({ ...base, lessons: 1, drives: 1, trialDaysLeft: 1 }, st({ shown: ['first_drive', 'first_lesson', 'trial_ending'], lastDismissedAt: null }))).toBeNull();
  });
});

describe('prompt bookkeeping', () => {
  beforeEach(() => { vi.stubGlobal('localStorage', memoryStorage()); });

  it('remembers what was shown and when it was dismissed', () => {
    markPromptShown('first_lesson');
    markPromptShown('first_lesson');
    markPromptDismissed(new Date('2026-09-24T12:00:00Z'));
    expect(readPromptState()).toEqual(st({ shown: ['first_lesson'], lastDismissedAt: '2026-09-24T12:00:00.000Z' }));
  });

  it('survives garbage in storage', () => {
    localStorage.setItem(SECURE_PROMPT_KEY, '{"shown":["nonsense",5],"lastDismissedAt":3}');
    expect(readPromptState()).toEqual(st({ shown: [], lastDismissedAt: null }));
    localStorage.setItem(SECURE_PROMPT_KEY, 'not json');
    expect(readPromptState()).toEqual(st({ shown: [], lastDismissedAt: null }));
  });

  it('keeps the pending email and where the ask came from, and clears the email', () => {
    setPendingSecure('a@b.de', 'checkout');
    expect(readPromptState()).toEqual(st({ pendingEmail: 'a@b.de', pendingTrigger: 'checkout' }));
    setPendingSecure(null, null);
    expect(readPromptState().pendingEmail).toBeNull();
    expect(readPromptState().pendingTrigger).toBe('checkout');
    setPendingTrigger(null);
    expect(readPromptState()).toEqual(fresh);
  });

  it('keeps the link conflict flag and survives other setters', () => {
    setLinkConflict(true);
    expect(readPromptState().linkConflict).toBe(true);
    setPendingTrigger('first_drive');
    markPromptShown('first_lesson');
    expect(readPromptState().linkConflict).toBe(true);
    setLinkConflict(false);
    expect(readPromptState().linkConflict).toBe(false);
    expect(readPromptState().pendingTrigger).toBe('first_drive');
  });

  it('reads a non-boolean link conflict as false', () => {
    localStorage.setItem(SECURE_PROMPT_KEY, '{"linkConflict":"true"}');
    expect(readPromptState().linkConflict).toBe(false);
    localStorage.setItem(SECURE_PROMPT_KEY, '{"linkConflict":1}');
    expect(readPromptState().linkConflict).toBe(false);
  });

  it('knows the new triggers in storage', () => {
    markPromptShown('trial_ended');
    markPromptShown('first_situation');
    expect(readPromptState().shown).toEqual(['trial_ended', 'first_situation']);
  });

  it('keeps exam_plan as a pending trigger source', () => {
    localStorage.setItem(SECURE_PROMPT_KEY, '{"pendingTrigger":"exam_plan"}');
    expect(readPromptState().pendingTrigger).toBe('exam_plan');
    setPendingTrigger('exam_plan');
    expect(readPromptState().pendingTrigger).toBe('exam_plan');
  });

  it('round-trips pendingExamPlan and survives other setters', () => {
    setPendingExamPlan({ examDate: '2027-01-15', marketing: true });
    expect(readPromptState().pendingExamPlan).toEqual({ examDate: '2027-01-15', marketing: true });
    setPendingTrigger('exam_plan');
    setLinkConflict(false);
    expect(readPromptState().pendingExamPlan).toEqual({ examDate: '2027-01-15', marketing: true });
    setPendingExamPlan({ examDate: null, marketing: false });
    expect(readPromptState().pendingExamPlan).toEqual({ examDate: null, marketing: false });
    setPendingExamPlan(null);
    expect(readPromptState().pendingExamPlan).toBeNull();
  });

  it('reads a malformed pendingExamPlan as null', () => {
    localStorage.setItem(SECURE_PROMPT_KEY, '{"pendingExamPlan":"x"}');
    expect(readPromptState().pendingExamPlan).toBeNull();
  });

  it('round-trips pendingMarketing', () => {
    setPendingMarketing(true);
    expect(readPromptState().pendingMarketing).toBe(true);
    setPendingTrigger('exam_plan');
    expect(readPromptState().pendingMarketing).toBe(true);
    setPendingMarketing(false);
    expect(readPromptState().pendingMarketing).toBe(false);
  });
});
