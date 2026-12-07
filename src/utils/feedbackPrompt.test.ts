import { describe, it, expect, beforeEach } from 'vitest';
import {
  CHECKIN_AFTER_MS,
  FEEDBACK_PROMPT_KEY,
  buildFeedbackContext,
  markFeedbackShown,
  markPaywallDismissed,
  markSituationAnswered,
  mergeFeedbackDone,
  pickFeedback,
  readFeedbackState,
  type FeedbackInput,
  type FeedbackPromptState,
} from './feedbackPrompt';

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

const NOW = new Date('2026-12-07T12:00:00Z');
const ago = (ms: number) => new Date(NOW.getTime() - ms).toISOString();
const inDays = (d: number) => new Date(NOW.getTime() + d * 86_400_000).toISOString();
const H = 3_600_000;

const input = (o: Partial<FeedbackInput> = {}): FeedbackInput => ({
  isPremium: false, trialExpired: false, trialEndedAcknowledged: false, lessonsCompleted: 0,
  premiumExpiresAt: null, paidSince: null, shownThisSession: false, now: NOW, ...o,
});
const fresh: FeedbackPromptState = { userId: 'u1', done: [], paywallDismissed: false, situationAnswered: false };
const st = (o: Partial<FeedbackPromptState>): FeedbackPromptState => ({ ...fresh, ...o });

describe('pickFeedback', () => {
  it('has nothing due for a fresh user', () => {
    expect(pickFeedback(input(), fresh)).toBeNull();
  });

  describe('paid_checkin', () => {
    const paid = (paidSince: string | null, o: Partial<FeedbackInput> = {}) => input({ isPremium: true, paidSince, ...o });
    it('waits until 3 days after the purchase', () => {
      expect(pickFeedback(paid(ago(CHECKIN_AFTER_MS - H)), fresh)).toBeNull();
    });
    it('is due at exactly 3 days', () => {
      expect(pickFeedback(paid(ago(CHECKIN_AFTER_MS)), fresh)).toEqual({ kind: 'paid_checkin', trigger: 'paid_3_days' });
    });
    it('is still due at 20 days when never shown', () => {
      expect(pickFeedback(paid(ago(20 * 24 * H)), fresh)?.kind).toBe('paid_checkin');
    });
    it('covers a lifetime buyer', () => {
      expect(pickFeedback(paid(ago(5 * 24 * H), { premiumExpiresAt: null }), fresh)?.kind).toBe('paid_checkin');
    });
    it('never for a non-premium user', () => {
      expect(pickFeedback(input({ isPremium: false, paidSince: ago(10 * 24 * H) }), fresh)).toBeNull();
    });
    it('ignores a malformed date', () => {
      expect(pickFeedback(paid('not a date'), fresh)).toBeNull();
    });
  });

  it('prefers paid_checkin when it and pre_expiry are both due, then pre_expiry next session', () => {
    const both = input({ isPremium: true, paidSince: ago(10 * 24 * H), premiumExpiresAt: inDays(3) });
    expect(pickFeedback(both, fresh)?.kind).toBe('paid_checkin');
    expect(pickFeedback({ ...both, shownThisSession: true }, fresh)).toBeNull();
    expect(pickFeedback(both, st({ done: ['paid_checkin'] }))?.kind).toBe('pre_expiry');
  });

  describe('pre_expiry', () => {
    const pass = (premiumExpiresAt: string | null) => input({ isPremium: true, premiumExpiresAt });
    it('is due within 5 days of the end', () => {
      expect(pickFeedback(pass(inDays(4)), fresh)).toEqual({ kind: 'pre_expiry', trigger: 'pass_expiring' });
    });
    it('is not due earlier, after the end or without an expiry', () => {
      expect(pickFeedback(pass(inDays(6)), fresh)).toBeNull();
      expect(pickFeedback(pass(inDays(-1)), fresh)).toBeNull();
      expect(pickFeedback(pass(null), fresh)).toBeNull();
    });
  });

  describe('why_not', () => {
    it('follows a paywall dismissal', () => {
      expect(pickFeedback(input(), st({ paywallDismissed: true }))).toEqual({ kind: 'why_not', trigger: 'paywall_close' });
    });
    it('waits for the trial-ended modal to be handled', () => {
      expect(pickFeedback(input({ trialExpired: true }), fresh)).toBeNull();
      expect(pickFeedback(input({ trialExpired: true, trialEndedAcknowledged: true }), fresh)).toEqual({ kind: 'why_not', trigger: 'trial_expired' });
    });
    it('never for a premium user', () => {
      expect(pickFeedback(input({ isPremium: true }), st({ paywallDismissed: true }))).toBeNull();
    });
  });

  describe('in_use', () => {
    it('needs 3 lessons', () => {
      expect(pickFeedback(input({ lessonsCompleted: 2 }), fresh)).toBeNull();
      expect(pickFeedback(input({ lessonsCompleted: 3 }), fresh)).toEqual({ kind: 'in_use', trigger: 'lessons_3' });
    });
    it('or an answered situation', () => {
      expect(pickFeedback(input(), st({ situationAnswered: true }))).toEqual({ kind: 'in_use', trigger: 'first_situation' });
    });
  });

  it('never picks a settled kind again', () => {
    expect(pickFeedback(input({ lessonsCompleted: 5 }), st({ done: ['in_use'] }))).toBeNull();
    expect(pickFeedback(input(), st({ paywallDismissed: true, done: ['why_not'] }))).toBeNull();
  });
});

describe('feedback state storage', () => {
  beforeEach(() => {
    Object.defineProperty(globalThis, 'localStorage', { value: memoryStorage(), configurable: true });
  });

  it('reads empty for no user, no data, corrupt data or another account', () => {
    expect(readFeedbackState(null).done).toEqual([]);
    expect(readFeedbackState('u1').done).toEqual([]);
    localStorage.setItem(FEEDBACK_PROMPT_KEY, '{not json');
    expect(readFeedbackState('u1')).toMatchObject({ done: [], paywallDismissed: false, situationAnswered: false });
    localStorage.setItem(FEEDBACK_PROMPT_KEY, JSON.stringify({ userId: 'other', done: ['why_not'], paywallDismissed: true }));
    expect(readFeedbackState('u1')).toMatchObject({ done: [], paywallDismissed: false });
  });

  it('filters unknown kinds', () => {
    localStorage.setItem(FEEDBACK_PROMPT_KEY, JSON.stringify({ userId: 'u1', done: ['why_not', 'bogus', 7], situationAnswered: true }));
    expect(readFeedbackState('u1')).toMatchObject({ done: ['why_not'], situationAnswered: true });
  });

  it('writers record per account and ignore a null user', () => {
    markFeedbackShown('u1', 'in_use');
    markPaywallDismissed('u1');
    markSituationAnswered('u1');
    expect(readFeedbackState('u1')).toMatchObject({ done: ['in_use'], paywallDismissed: true, situationAnswered: true });
    markPaywallDismissed(null);
    markSituationAnswered(null);
    expect(readFeedbackState('u2').paywallDismissed).toBe(false);
  });

  it('mergeFeedbackDone unions and drops invalid kinds', () => {
    markFeedbackShown('u1', 'in_use');
    mergeFeedbackDone('u1', ['why_not', 'in_use', 'nope', 3]);
    expect(readFeedbackState('u1').done.sort()).toEqual(['in_use', 'why_not']);
    mergeFeedbackDone('u1', 'not an array');
    expect(readFeedbackState('u1').done).toHaveLength(2);
  });
});

describe('buildFeedbackContext', () => {
  const ctx = (o: Partial<Parameters<typeof buildFeedbackContext>[0]> = {}) => buildFeedbackContext({
    trigger: 'paywall_close', trialState: 'running', plan: '90-days', isPremium: false, lessonsCompleted: 2,
    daysToExpiry: null, daysSincePurchase: null, examDate: null, language: 'de', ownTraffic: false, ...o,
  });

  it('stays small and never carries the message', () => {
    const c = ctx({ daysToExpiry: 3, daysSincePurchase: 4, examDate: '2027-01-15' });
    expect(new TextEncoder().encode(JSON.stringify(c)).length).toBeLessThan(2048);
    expect(c).not.toHaveProperty('message');
  });

  it('exam_month is YYYY-MM or absent', () => {
    expect(ctx({ examDate: '2027-01-15' }).exam_month).toBe('2027-01');
    expect(ctx()).not.toHaveProperty('exam_month');
  });

  it('passes own_traffic through and omits null day counts', () => {
    expect(ctx({ ownTraffic: true }).own_traffic).toBe(true);
    expect(ctx()).not.toHaveProperty('days_to_expiry');
    expect(ctx()).not.toHaveProperty('days_since_purchase');
  });
});
