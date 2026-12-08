// Pure helpers for the feedback-notify edge function. No Deno APIs, so vitest can import it.
// scripts/analytics/growth-collect.mjs mirrors cleanText and defang: keep them identical.

export type ClaimedFeedback = {
  id: string;
  kind: string;
  reason: string | null;
  rating: number | null;
  message: string | null;
  user_prefix: string;
  is_anonymous: boolean | null;
  own_traffic: boolean;
  ctx_trigger: string | null;
  trial_state: string | null;
  plan: string | null;
  exam_month: string | null;
  created_at: string;
};

export function cleanText(s: unknown, max: number): string {
  if (typeof s !== 'string') return '';
  let t = s
    .replace(/\r\n?/g, '\n')
    .replace(/[\u0000-\u0008\u000B-\u001F\u007F-\u009F]/g, '')
    .replace(/[​-\u200F\u202A-\u202E⁠-\u2069﻿]/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim();
  const cps = [...t];
  if (cps.length > max) t = cps.slice(0, max).join('') + '…';
  return t;
}

export function defang(s: string): string {
  return s
    .replace(/\b(h)(t)(t)(p)(s?):\/\//gi, (_m, _a, _b, _c, _d, tls) => `hxxp${tls.toLowerCase()}://`)
    .replace(/\b(ftp|file|javascript|data):/gi, '$1[:]')
    .replace(/\bwww\./gi, 'www[.]')
    .replace(/([a-z0-9-])\.([a-z]{2,24})\b/gi, '$1[.]$2')
    .replace(/(\w)@(\w)/g, '$1[at]$2');
}

export function composeFeedbackMail(r: ClaimedFeedback): { subject: string; text: string } {
  const kind = cleanText(r.kind, 20);
  const subject =
    `[DriveDE feedback] ${kind}` +
    (r.rating ? ` ${Number(r.rating)}/5` : '') +
    (r.own_traffic ? ' (own traffic)' : '');

  const ctx = [r.ctx_trigger, r.trial_state, r.plan, r.exam_month]
    .map((v) => defang(cleanText(v, 40)) || '-')
    .join('/');
  const message = defang(cleanText(r.message, 1000)) || '(none)';
  const text = [
    'New feedback answer',
    `kind: ${kind}`,
    `reason: ${defang(cleanText(r.reason, 60)) || '-'}`,
    `rating: ${r.rating ? `${Number(r.rating)}/5` : '-'}`,
    `user: ${cleanText(r.user_prefix, 8)} (anonymous: ${r.is_anonymous ? 'yes' : 'no'})`,
    `context: ${ctx}`,
    `created: ${cleanText(r.created_at, 40).slice(0, 16)}`,
    `own traffic: ${r.own_traffic ? 'yes' : 'no'}`,
    '',
    'Message (user-written, untrusted, links defanged):',
    message,
    '',
    'Privacy: no email address or name included. Only the user id prefix and kind.',
    'Look up: node scripts/supabase/feedback-report.mjs',
  ].join('\n');
  return { subject, text };
}
