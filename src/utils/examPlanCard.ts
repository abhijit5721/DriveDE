/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 *
 * Exam-plan card (dashboard): when to show it and how long it stays quiet after a
 * dismissal. Shown only to anonymous signed-in users who are not opted in yet.
 * Dismissals: 1 -> quiet for 7 days, 2 -> 21 days, 3 or more -> never again.
 */

export const EXAM_PLAN_CARD_KEY = 'drivede_exam_plan_card';
const DAY_MS = 24 * 60 * 60 * 1000;

export interface ExamPlanCardState {
  dismissCount: number;
  lastDismissedAt: string | null;
  optedIn: boolean;
}

export interface ExamPlanCardInput {
  authStatus: 'guest' | 'signed_in';
  isAnonymous: boolean;
  /** The account already has exam_mail_opt_in_at on the server. */
  optedInServer: boolean;
  /** A drive is running right now. */
  activeSession: unknown | null;
}

const EMPTY: ExamPlanCardState = { dismissCount: 0, lastDismissedAt: null, optedIn: false };

export function readExamPlanCardState(): ExamPlanCardState {
  try {
    const raw = localStorage.getItem(EXAM_PLAN_CARD_KEY);
    if (!raw) return { ...EMPTY };
    const v = JSON.parse(raw) as Partial<ExamPlanCardState>;
    return {
      dismissCount: typeof v.dismissCount === 'number' && v.dismissCount > 0 ? Math.floor(v.dismissCount) : 0,
      lastDismissedAt: typeof v.lastDismissedAt === 'string' ? v.lastDismissedAt : null,
      optedIn: v.optedIn === true,
    };
  } catch {
    return { ...EMPTY };
  }
}

function writeExamPlanCardState(state: ExamPlanCardState): void {
  try { localStorage.setItem(EXAM_PLAN_CARD_KEY, JSON.stringify(state)); } catch { /* storage blocked */ }
}

/** Quiet period in ms after the nth dismissal; Infinity from the third on. */
export function quietPeriodMs(dismissCount: number): number {
  if (dismissCount <= 0) return 0;
  if (dismissCount === 1) return 7 * DAY_MS;
  if (dismissCount === 2) return 21 * DAY_MS;
  return Infinity;
}

export function shouldShowExamPlanCard(input: ExamPlanCardInput, state: ExamPlanCardState, now: Date = new Date()): boolean {
  if (input.authStatus !== 'signed_in' || !input.isAnonymous) return false;
  if (input.optedInServer || state.optedIn) return false;
  if (input.activeSession) return false;
  const quiet = quietPeriodMs(state.dismissCount);
  if (quiet === Infinity) return false;
  if (quiet > 0 && state.lastDismissedAt) {
    const since = now.getTime() - new Date(state.lastDismissedAt).getTime();
    if (Number.isFinite(since) && since < quiet) return false;
  }
  return true;
}

/** Records a dismissal and returns the new count. */
export function markExamPlanCardDismissed(now: Date = new Date()): number {
  const state = readExamPlanCardState();
  const next = { ...state, dismissCount: state.dismissCount + 1, lastDismissedAt: now.toISOString() };
  writeExamPlanCardState(next);
  return next.dismissCount;
}

export function markExamPlanCardOptedIn(): void {
  writeExamPlanCardState({ ...readExamPlanCardState(), optedIn: true });
}
