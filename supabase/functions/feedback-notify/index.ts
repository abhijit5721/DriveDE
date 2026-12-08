// @ts-nocheck
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';
import { timingSafeEqual } from 'node:crypto';
import { composeFeedbackMail } from './format.ts';

// Called by the trg_feedback_notify trigger (migration 028) through pg_net.
// verify_jwt is off: the shared secret in x-feedback-secret is the only gate.

const sha = async (s: string) =>
  new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)));

async function secretOk(given: string | null, expected: string): Promise<boolean> {
  if (!given) return false;
  return timingSafeEqual(await sha(given), await sha(expected)); // equal-length digests
}

const json = (status: number, body: unknown) =>
  new Response(JSON.stringify(body), { status, headers: { 'Content-Type': 'application/json' } });

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

Deno.serve(async (req) => {
  if (req.method !== 'POST') return json(405, { error: 'method not allowed' });

  const expected = Deno.env.get('FEEDBACK_NOTIFY_SECRET') || '';
  const resendKey = Deno.env.get('RESEND_API_KEY') || '';
  const to = Deno.env.get('FEEDBACK_NOTIFY_TO') || '';
  const from = Deno.env.get('FEEDBACK_NOTIFY_FROM') || 'DriveDE <hello@drivede.app>';
  const dryRun = Deno.env.get('FEEDBACK_NOTIFY_DRY_RUN') === '1';

  // Config check before claiming, so a misconfig never burns notified_at
  if (!expected || (!dryRun && (!resendKey || !to))) return json(503, { error: 'not configured' });

  if (!(await secretOk(req.headers.get('x-feedback-secret'), expected))) {
    return json(401, { error: 'unauthorized' });
  }

  const raw = await req.text();
  if (new TextEncoder().encode(raw).length > 1024) return json(413, { error: 'too large' });
  let id: unknown;
  try {
    id = JSON.parse(raw)?.id;
  } catch {
    return json(400, { error: 'bad request' });
  }
  if (typeof id !== 'string' || !UUID.test(id)) return json(400, { error: 'bad request' });

  const supabase = createClient(
    Deno.env.get('SUPABASE_URL') || '',
    Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '',
  );
  const { data, error } = await supabase.rpc('claim_feedback_notification', { p_id: id });
  if (error) {
    console.error('claim failed:', error.message);
    return json(500, { error: 'claim failed' });
  }
  if (!data || data.length === 0) return new Response(null, { status: 204 });

  const { subject, text } = composeFeedbackMail(data[0]);

  if (dryRun) {
    console.log(subject + '\n' + text);
    return json(200, { dry_run: true });
  }

  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${resendKey}`,
      'Content-Type': 'application/json',
      'Idempotency-Key': `feedback-${id}`,
    },
    body: JSON.stringify({ from, to: [to], subject, text }),
  });
  if (!res.ok) {
    console.error('resend failed:', res.status);
    return json(502, { error: 'send failed' });
  }
  return json(200, { sent: true });
});
