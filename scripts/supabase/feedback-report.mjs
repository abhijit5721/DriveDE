#!/usr/bin/env node
/**
 * In-app feedback watch (read-only): what visitors and customers answered.
 *
 *   node scripts/supabase/feedback-report.mjs [project-ref] [--days N] [--all]
 *
 * Summary per kind (answered, dismissed, reason counts, average in_use rating) for the
 * last N days (default 30, 1-365), then the 50 latest rows. Own traffic (rows tagged
 * context.own_traffic = true and accounts tagged own_traffic) is left out unless --all.
 * Never prints an email. Runs through the Management API with the CLI login token
 * (~/.supabase/access-token or SUPABASE_ACCESS_TOKEN). Table: migration 027.
 */
import { readFileSync } from 'node:fs';
import { homedir } from 'node:os';
import { join } from 'node:path';

const args = process.argv.slice(2);
const all = args.includes('--all');
const di = args.indexOf('--days');
const parsedDays = di >= 0 ? parseInt(args[di + 1], 10) : 30;
// only a clamped integer ever reaches the SQL text
const days = Math.min(365, Math.max(1, Number.isFinite(parsedDays) ? parsedDays : 30));
const positional = args.filter((a, i) => !a.startsWith('--') && !(di >= 0 && i === di + 1));
const ref = positional[0] || 'zgmhkvpctiineanjmvga';

let token = process.env.SUPABASE_ACCESS_TOKEN;
if (!token) { try { token = readFileSync(join(homedir(), '.supabase', 'access-token'), 'utf8').trim(); } catch { /* none */ } }
if (!token) { console.error('no Supabase access token found'); process.exit(2); }

const ownFilter = all ? '' : `
  and coalesce(f.context->>'own_traffic', '') <> 'true'
  and coalesce(u.raw_user_meta_data->>'own_traffic', '') <> 'true'`;
const base = `
  from public.feedback f
  join auth.users u on u.id = f.user_id
  where f.created_at > now() - interval '${days} days'${ownFilter}`;

async function run(query) {
  const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ query }),
  });
  if (!res.ok) { console.error(`query ${res.status}: ${await res.text()}`); process.exit(1); }
  return res.json();
}

const summary = await run(`
select f.kind,
       count(*) filter (where not f.dismissed) as answered,
       count(*) filter (where f.dismissed)     as dismissed,
       round(avg(f.rating)::numeric, 2)        as avg_rating,
       coalesce(jsonb_object_agg(f.reason, n) filter (where f.reason is not null), '{}'::jsonb) as reasons
from (
  select f.kind, f.dismissed, f.rating, f.reason, count(*) over (partition by f.kind, f.reason) as n
  ${base}
) f
group by f.kind
order by f.kind;`);

const latest = await run(`
select f.created_at, f.kind, f.dismissed, f.reason, f.rating, left(f.user_id::text, 8) as user,
       u.is_anonymous, f.context->>'trigger' as trigger, f.context->>'trial_state' as trial_state,
       f.context->>'plan' as plan, f.context->>'exam_month' as exam_month, f.message
  ${base}
order by f.created_at desc
limit 50;`);

console.log(`feedback report ${new Date().toISOString().slice(0, 10)} (${ref}, last ${days} days${all ? ', incl. own traffic' : ''})`);
console.log('\nper kind');
for (const r of summary) {
  console.log(`  ${r.kind.padEnd(13)} answered ${r.answered}  dismissed ${r.dismissed}  avg_rating ${r.avg_rating ?? '-'}  reasons ${JSON.stringify(r.reasons)}`);
}
if (summary.length === 0) console.log('  (none)');
console.log('\nlatest 50');
for (const r of latest) {
  const meta = [r.trigger, r.trial_state, r.plan, r.exam_month].filter(Boolean).join('/');
  console.log(`  ${r.created_at.slice(0, 16)} ${r.kind} ${r.dismissed ? 'dismissed' : `reason=${r.reason ?? '-'} rating=${r.rating ?? '-'}`} user=${r.user} anon=${r.is_anonymous} [${meta}]${r.message ? ` "${r.message.replace(/\s+/g, ' ')}"` : ''}`);
}
