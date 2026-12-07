/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

/**
 * entitlement.ts
 *
 * Single source of truth for "does this user have Pro right now?" when
 * hydrating from Supabase.
 *
 * The Stripe webhook sets profiles_secure.is_premium = true on purchase and
 * nothing clears it, so that flag alone would make every 30/90-day pass behave
 * like a lifetime licence. Purchase history is therefore authoritative whenever
 * it exists; the flag is only a fallback for users who never bought anything
 * (manual grants, legacy accounts).
 */

export interface SubscriptionRow {
  status?: string | null;
  /** null means lifetime — no expiry */
  expires_at?: string | null;
  started_at?: string | null;
  created_at?: string | null;
}

export function isSubscriptionActive(sub: SubscriptionRow, now: Date = new Date()): boolean {
  if (sub.status !== 'active') return false;
  if (!sub.expires_at) return true; // lifetime
  const expiry = new Date(sub.expires_at);
  if (Number.isNaN(expiry.getTime())) return false; // malformed date is never entitlement
  return expiry > now;
}

export function deriveIsPremium(
  profileIsPremium: boolean | null | undefined,
  subscriptions: SubscriptionRow[] | null | undefined,
  now: Date = new Date()
): boolean {
  const rows = subscriptions || [];
  if (rows.length === 0) return !!profileIsPremium;
  return rows.some((s) => isSubscriptionActive(s, now));
}

/**
 * Expiry of the pass that matters now: null for a lifetime pass or when nothing is
 * active, otherwise the latest expires_at among active rows (stacked passes).
 */
export function deriveActiveExpiry(subscriptions: SubscriptionRow[] | null | undefined, now: Date = new Date()): string | null {
  const active = (subscriptions || []).filter((s) => isSubscriptionActive(s, now));
  if (active.length === 0) return null;
  if (active.some((s) => !s.expires_at)) return null;
  let latest: string | null = null;
  let latestMs = -Infinity;
  for (const s of active) {
    const ms = new Date(s.expires_at as string).getTime();
    if (ms > latestMs) { latestMs = ms; latest = s.expires_at as string; }
  }
  return latest;
}

/** When the user first paid: earliest valid started_at (created_at as fallback) among active rows. */
export function derivePaidSince(subscriptions: SubscriptionRow[] | null | undefined, now: Date = new Date()): string | null {
  let earliest: string | null = null;
  let earliestMs = Infinity;
  for (const s of subscriptions || []) {
    if (!isSubscriptionActive(s, now)) continue;
    for (const candidate of [s.started_at, s.created_at]) {
      if (!candidate) continue;
      const ms = new Date(candidate).getTime();
      if (Number.isNaN(ms)) continue;
      if (ms < earliestMs) { earliestMs = ms; earliest = candidate; }
      break;
    }
  }
  return earliest;
}
