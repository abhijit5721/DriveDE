import { describe, it, expect, beforeEach, vi } from 'vitest';
import { shouldShowExamPlanCard, quietPeriodMs, markExamPlanCardDismissed, readExamPlanCardState, EXAM_PLAN_CARD_KEY, type ExamPlanCardInput, type ExamPlanCardState } from './examPlanCard';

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

const DAY = 86_400_000;
const now = new Date('2026-12-14T12:00:00Z');
const input: ExamPlanCardInput = { authStatus: 'signed_in', isAnonymous: true, optedInServer: false, activeSession: null };
const state = (o: Partial<ExamPlanCardState> = {}): ExamPlanCardState => ({ dismissCount: 0, lastDismissedAt: null, optedIn: false, ...o });
const ago = (days: number) => new Date(now.getTime() - days * DAY).toISOString();

describe('shouldShowExamPlanCard', () => {
  it('shows for a fresh anonymous signed-in user', () => {
    expect(shouldShowExamPlanCard(input, state(), now)).toBe(true);
  });

  it('hides for guests, users with an email and opted-in accounts', () => {
    expect(shouldShowExamPlanCard({ ...input, authStatus: 'guest' }, state(), now)).toBe(false);
    expect(shouldShowExamPlanCard({ ...input, isAnonymous: false }, state(), now)).toBe(false);
    expect(shouldShowExamPlanCard({ ...input, optedInServer: true }, state(), now)).toBe(false);
    expect(shouldShowExamPlanCard(input, state({ optedIn: true }), now)).toBe(false);
  });

  it('hides during a live drive', () => {
    expect(shouldShowExamPlanCard({ ...input, activeSession: { id: 'x' } }, state(), now)).toBe(false);
  });

  it('stays quiet 7 days after the first dismissal', () => {
    expect(shouldShowExamPlanCard(input, state({ dismissCount: 1, lastDismissedAt: ago(6) }), now)).toBe(false);
    expect(shouldShowExamPlanCard(input, state({ dismissCount: 1, lastDismissedAt: ago(8) }), now)).toBe(true);
  });

  it('stays quiet 21 days after the second dismissal', () => {
    expect(shouldShowExamPlanCard(input, state({ dismissCount: 2, lastDismissedAt: ago(20) }), now)).toBe(false);
    expect(shouldShowExamPlanCard(input, state({ dismissCount: 2, lastDismissedAt: ago(22) }), now)).toBe(true);
  });

  it('never returns after the third dismissal', () => {
    expect(shouldShowExamPlanCard(input, state({ dismissCount: 3, lastDismissedAt: ago(400) }), now)).toBe(false);
    expect(quietPeriodMs(5)).toBe(Infinity);
  });
});

describe('dismissal bookkeeping', () => {
  beforeEach(() => { vi.stubGlobal('localStorage', memoryStorage()); });

  it('counts dismissals and survives garbage', () => {
    expect(markExamPlanCardDismissed(now)).toBe(1);
    expect(markExamPlanCardDismissed(now)).toBe(2);
    expect(readExamPlanCardState()).toEqual({ dismissCount: 2, lastDismissedAt: now.toISOString(), optedIn: false });
    localStorage.setItem(EXAM_PLAN_CARD_KEY, 'nope');
    expect(readExamPlanCardState().dismissCount).toBe(0);
  });
});
