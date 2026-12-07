/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

/**
 * feedback.ts
 *
 * Stores one in-app feedback answer or dismissal (migration 027). Clients may only
 * INSERT: there is no SELECT grant, so the insert must never chain .select().
 * id, user_id and created_at come from column defaults and are never sent.
 */

import { getSupabase } from '../lib/supabase';
import { MESSAGE_MAX, type FeedbackKind, type FeedbackReason } from '../utils/feedbackPrompt';

export interface FeedbackSubmission {
  kind: FeedbackKind;
  dismissed: boolean;
  reason?: FeedbackReason | null;
  rating?: number | null;
  message?: string | null;
  context: Record<string, string | number | boolean>;
}

/** 'ok' also when the row already exists (23505): the kind is settled either way. Never throws. */
export async function submitFeedback(s: FeedbackSubmission): Promise<'ok' | 'error'> {
  try {
    const supabase = await getSupabase();
    if (!supabase) return 'error';
    const message = s.dismissed ? '' : (s.message ?? '').trim().slice(0, MESSAGE_MAX).trim();
    const { error } = await supabase.from('feedback').insert({
      kind: s.kind,
      dismissed: s.dismissed,
      reason: s.dismissed ? null : (s.reason ?? null),
      rating: s.dismissed ? null : (s.rating ?? null),
      message: message || null,
      context: s.context,
    });
    if (error && error.code !== '23505') return 'error';
    return 'ok';
  } catch {
    return 'error';
  }
}
