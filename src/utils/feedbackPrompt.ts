/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

/**
 * feedbackPrompt.ts
 *
 * When to ask for feedback inside the app. Four one-shot questions per account:
 * why a visitor did not buy (why_not), what is missing while someone is still
 * learning (in_use), what to improve before a pass runs out (pre_expiry) and a
 * founder check-in three days after a purchase (paid_checkin). At most one sheet per
 * app session, and the secure-account sheet always goes first. The local state is
 * bookkeeping per account in localStorage; the settled kinds also arrive from the
 * profile (profiles_secure.feedback_done), so an answer on one device holds on all.
 */

import { Capacitor } from '@capacitor/core';
import { isInternalHost, isOwnTraffic } from './ownTraffic';

export type FeedbackKind = 'why_not' | 'in_use' | 'pre_expiry' | 'paid_checkin';
export type WhyNotReason = 'too_expensive' | 'not_useful_enough' | 'exam_done' | 'just_looking' | 'other';
export type BuyReason = 'exam_soon' | 'lessons_helpful' | 'exam_scenarios' | 'cost_tracking' | 'other';
export type FeedbackReason = WhyNotReason | BuyReason;
export type FeedbackTrigger = 'paywall_close' | 'trial_expired' | 'lessons_3' | 'first_situation' | 'pass_expiring' | 'paid_3_days';

export const WHY_NOT_REASONS: WhyNotReason[] = ['too_expensive', 'not_useful_enough', 'exam_done', 'just_looking', 'other'];
export const BUY_REASONS: BuyReason[] = ['exam_soon', 'lessons_helpful', 'exam_scenarios', 'cost_tracking', 'other'];

const KINDS: FeedbackKind[] = ['why_not', 'in_use', 'pre_expiry', 'paid_checkin'];

export const FEEDBACK_PROMPT_KEY = 'drivede_feedback_prompt';
export const FEEDBACK_STATE_EVENT = 'drivede:feedback-state';
export const MESSAGE_MAX = 1000;
export const PRE_EXPIRY_DAYS = 5;
export const CHECKIN_AFTER_MS = 3 * 24 * 60 * 60 * 1000;

export interface FeedbackPromptState {
  /** Account this state belongs to; a mismatch with the current account reads as empty. */
  userId: string | null;
  done: FeedbackKind[];
  paywallDismissed: boolean;
  situationAnswered: boolean;
}

export interface FeedbackInput {
  isPremium: boolean;
  /** !!trialEndsAt && trialEndsAt <= now && !isPremium */
  trialExpired: boolean;
  /** The "your trial ended" modal was already handled. */
  trialEndedAcknowledged: boolean;
  lessonsCompleted: number;
  /** null = lifetime or no pass. */
  premiumExpiresAt: string | null;
  /** Earliest start among active passes. */
  paidSince: string | null;
  shownThisSession: boolean;
  now?: Date;
}

export interface FeedbackPick { kind: FeedbackKind; trigger: FeedbackTrigger; }

const EMPTY: FeedbackPromptState = { userId: null, done: [], paywallDismissed: false, situationAnswered: false };

function validKinds(v: unknown): FeedbackKind[] {
  return Array.isArray(v) ? v.filter((k): k is FeedbackKind => KINDS.includes(k as FeedbackKind)) : [];
}

export function readFeedbackState(userId: string | null): FeedbackPromptState {
  if (!userId) return { ...EMPTY };
  try {
    const raw = localStorage.getItem(FEEDBACK_PROMPT_KEY);
    if (!raw) return { ...EMPTY, userId };
    const v = JSON.parse(raw) as Partial<FeedbackPromptState> | null;
    if (!v || typeof v !== 'object' || v.userId !== userId) return { ...EMPTY, userId };
    return {
      userId,
      done: validKinds(v.done),
      paywallDismissed: v.paywallDismissed === true,
      situationAnswered: v.situationAnswered === true,
    };
  } catch {
    return { ...EMPTY, userId };
  }
}

function writeFeedbackState(state: FeedbackPromptState): void {
  try { localStorage.setItem(FEEDBACK_PROMPT_KEY, JSON.stringify(state)); } catch { /* storage blocked */ }
  try { window.dispatchEvent(new Event(FEEDBACK_STATE_EVENT)); } catch { /* no window */ }
}

export function markFeedbackShown(userId: string, kind: FeedbackKind): void {
  if (!userId) return;
  const state = readFeedbackState(userId);
  if (!state.done.includes(kind)) writeFeedbackState({ ...state, done: [...state.done, kind] });
}

export function markPaywallDismissed(userId: string | null): void {
  if (!userId) return;
  writeFeedbackState({ ...readFeedbackState(userId), paywallDismissed: true });
}

export function markSituationAnswered(userId: string | null): void {
  if (!userId) return;
  writeFeedbackState({ ...readFeedbackState(userId), situationAnswered: true });
}

/** Adds the kinds the profile says are settled (another device answered); unknown values are dropped. */
export function mergeFeedbackDone(userId: string, remote: unknown): void {
  if (!userId) return;
  const incoming = validKinds(remote);
  const state = readFeedbackState(userId);
  const merged = Array.from(new Set([...state.done, ...incoming]));
  if (merged.length !== state.done.length) writeFeedbackState({ ...state, done: merged });
}

/** Whole days from now until iso (rounded up), or null for a missing or malformed date. */
export function daysUntil(iso: string | null, now: Date = new Date()): number | null {
  if (!iso) return null;
  const ms = new Date(iso).getTime();
  if (Number.isNaN(ms)) return null;
  return Math.ceil((ms - now.getTime()) / 86_400_000);
}

/**
 * The question to ask now, or null. Order: the founder check-in, the pass running out,
 * why a visitor did not buy, then what is missing for a learner. Settled kinds are never
 * picked again and a second sheet in the same session never appears.
 */
export function pickFeedback(input: FeedbackInput, state: FeedbackPromptState): FeedbackPick | null {
  if (input.shownThisSession) return null;
  const now = input.now ?? new Date();
  const open = (k: FeedbackKind) => !state.done.includes(k);

  if (open('paid_checkin') && input.isPremium && input.paidSince) {
    const since = new Date(input.paidSince).getTime();
    if (Number.isFinite(since) && now.getTime() >= since + CHECKIN_AFTER_MS) return { kind: 'paid_checkin', trigger: 'paid_3_days' };
  }
  if (open('pre_expiry') && input.isPremium && input.premiumExpiresAt) {
    const days = daysUntil(input.premiumExpiresAt, now);
    if (days !== null && days > 0 && days <= PRE_EXPIRY_DAYS) return { kind: 'pre_expiry', trigger: 'pass_expiring' };
  }
  if (open('why_not') && !input.isPremium) {
    if (state.paywallDismissed) return { kind: 'why_not', trigger: 'paywall_close' };
    if (input.trialExpired && input.trialEndedAcknowledged) return { kind: 'why_not', trigger: 'trial_expired' };
  }
  if (open('in_use')) {
    if (input.lessonsCompleted >= 3) return { kind: 'in_use', trigger: 'lessons_3' };
    if (state.situationAnswered) return { kind: 'in_use', trigger: 'first_situation' };
  }
  return null;
}

/** Small, fixed-shape context stored with the answer. Never the message. */
export function buildFeedbackContext(a: {
  trigger: FeedbackTrigger;
  trialState: 'running' | 'expired' | 'none';
  plan: string | null;
  isPremium: boolean;
  lessonsCompleted: number;
  daysToExpiry: number | null;
  daysSincePurchase: number | null;
  examDate: string | null;
  language: string;
  ownTraffic: boolean;
}): Record<string, string | number | boolean> {
  const ctx: Record<string, string | number | boolean> = {
    trigger: a.trigger,
    trial_state: a.trialState,
    plan: a.plan ?? 'none',
    premium: a.isPremium,
    lessons_completed: a.lessonsCompleted,
  };
  if (a.daysToExpiry !== null) ctx.days_to_expiry = a.daysToExpiry;
  if (a.daysSincePurchase !== null) ctx.days_since_purchase = a.daysSincePurchase;
  if (a.examDate) ctx.exam_month = a.examDate.slice(0, 7);
  ctx.lang = a.language;
  ctx.app = String(import.meta.env.VITE_VERCEL_GIT_COMMIT_SHA ?? 'dev').slice(0, 7);
  ctx.platform = Capacitor.isNativePlatform() ? 'native' : 'web';
  ctx.own_traffic = a.ownTraffic;
  return ctx;
}

/** Own devices, staging and previews are still recorded, but flagged so the report can leave them out. */
export function isOwnFeedbackTraffic(): boolean {
  return isOwnTraffic() || isInternalHost();
}
