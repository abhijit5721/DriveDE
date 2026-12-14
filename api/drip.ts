import { Resend } from 'resend';
import postgres from 'postgres';
import { APP_URL, escapeHtml, isoWeekKey, examMail, unsubscribeFooter, trialEndingEmail, type ExamMailKind } from './_lib/examMail.js';

/**
 * GRO-8: Daily drip email job, invoked by Vercel Cron (see vercel.json).
 *
 * Campaigns (idempotent via email_log UNIQUE(email, campaign)):
 *  - day3_nudge:  signed up 3+ days ago, never completed a lesson or logged a
 *                 drive → "your first practice drive is waiting"
 *  - day7_upsell: signed up 7+ days ago, still not premium and no active
 *                 subscription -> soft Pro upsell (only with marketing_opt_in_at)
 *  - trial_ending: trial ends within 2 days -> service mail (end date, progress is kept)
 *  - exam plan mails (need exam_mail_opt_in_at): exam_reminder_d1, exam_reminder_d7,
 *                 exam_plan_start, weekly plan (per ISO week key). Keys live in email_log.campaign.
 *  At most one mail per address per run, in that priority order.
 *
 * Guards: recency windows so a first run never blasts the historical user
 * base; per-campaign batch cap; suppression via campaign='unsubscribed'.
 */

const resend = new Resend(process.env.RESEND_API_KEY);
const BATCH_LIMIT = 50;

function day3Email(rawName: string, isDe: boolean): { subject: string; html: string } {
  const name = escapeHtml(rawName);
  const subject = isDe
    ? 'Deine erste Übungsfahrt wartet auf dich 🚗'
    : 'Your first practice drive is waiting 🚗';
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1e293b;">
      <h1 style="color: #3b82f6; font-size: 26px; font-weight: 900;">${isDe ? `Hey ${name}, bereit für den Start?` : `Hey ${name}, ready to get rolling?`}</h1>
      <p style="font-size: 16px; line-height: 1.6;">
        ${isDe
          ? 'Du hast dich vor ein paar Tagen bei DriveDE angemeldet, aber noch keine Lektion abgeschlossen oder Fahrt aufgezeichnet. Der schnellste Weg zur Prüfungsreife beginnt mit einer einzigen Fahrstunde:'
          : 'You joined DriveDE a few days ago but haven\'t completed a lesson or tracked a drive yet. The fastest path to exam readiness starts with a single lesson:'}
      </p>
      <div style="background-color: #f8fafc; border-radius: 16px; padding: 24px; margin: 20px 0; border: 1px solid #e2e8f0;">
        <ol style="padding-left: 20px; margin: 0; line-height: 1.9;">
          <li>${isDe ? 'Öffne DriveDE vor deiner nächsten Fahrstunde' : 'Open DriveDE before your next driving lesson'}</li>
          <li>${isDe ? 'Tippe auf „Start", GPS zeichnet Route und Tempolimits auf' : 'Tap "Start", GPS records your route and speed limits'}</li>
          <li>${isDe ? 'Erhalte danach deine KI-Auswertung und Prüfungsreife' : 'Get your AI debriefing and exam-readiness score after'}</li>
        </ol>
      </div>
      <a href="${APP_URL}" style="display: inline-block; background-color: #3b82f6; color: #ffffff; font-weight: 800; padding: 14px 28px; border-radius: 12px; text-decoration: none;">${isDe ? 'Jetzt loslegen' : 'Start now'}</a>
    </div>`;
  return { subject, html };
}

function day7Email(rawName: string, isDe: boolean): { subject: string; html: string } {
  const name = escapeHtml(rawName);
  const subject = isDe
    ? 'So bestehen DriveDE-Nutzer im ersten Anlauf'
    : 'How DriveDE users pass on the first try';
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1e293b;">
      <h1 style="color: #3b82f6; font-size: 26px; font-weight: 900;">${isDe ? `${name}, eine Woche geschafft!` : `${name}, one week in!`}</h1>
      <p style="font-size: 16px; line-height: 1.6;">
        ${isDe
          ? 'Eine Fahrstunde kostet bis zu 95 €. Wer durchfällt, zahlt 600 €+ für Zusatzstunden und neue Prüfungsgebühren. DriveDE Pro kostet weniger als 15 Minuten einer einzigen Fahrstunde:'
          : 'A driving lesson costs up to €95. Failing the exam costs €600+ in extra lessons and re-test fees. DriveDE Pro costs less than 15 minutes of a single lesson:'}
      </p>
      <div style="background-color: #f8fafc; border-radius: 16px; padding: 24px; margin: 20px 0; border: 1px solid #e2e8f0;">
        <ul style="padding-left: 20px; margin: 0; line-height: 1.9;">
          <li>${isDe ? 'Unbegrenztes GPS-Fahrtenbuch mit Tempolimit-Warnungen' : 'Unlimited GPS drive tracking with speed-limit warnings'}</li>
          <li>${isDe ? 'KI-Fahrlehrer-Auswertung nach jeder Fahrt' : 'AI instructor debriefing after every drive'}</li>
          <li>${isDe ? '3D-Manöversimulationen (Einparken, Autobahn)' : '3D maneuver simulations (Einparken, Autobahn)'}</li>
          <li>${isDe ? 'Objektive Prüfungsreife: wisse genau, wann du bereit bist' : 'Objective exam readiness: know exactly when you\'re ready'}</li>
        </ul>
      </div>
      <p style="font-size: 15px; line-height: 1.6;">
        ${isDe
          ? '90 Tage voller Zugang für einmalig 19,99 €, kein Abo.'
          : '90 days of full access for a one-time €19.99, no subscription.'}
      </p>
      <a href="${APP_URL}" style="display: inline-block; background-color: #10b981; color: #ffffff; font-weight: 800; padding: 14px 28px; border-radius: 12px; text-decoration: none;">${isDe ? 'Pro freischalten' : 'Unlock Pro'}</a>
    </div>`;
  return { subject, html };
}

type Candidate = {
  email: string;
  display_name: string | null;
  language: string;
  /** Per-row email_log key (exam campaigns); falls back to the campaign name. */
  campaign?: string;
  exam_date?: string | null;
  completed?: number;
  trial_ends_at?: Date | null;
};

type Mail = { subject: string; html: string };
type Campaign = { name: string; candidates: Candidate[]; build: (user: Candidate, name: string, isDe: boolean) => Mail };

const examBuild = (kind: ExamMailKind) => (user: Candidate, name: string, isDe: boolean): Mail =>
  examMail({ kind, name, isDe, examDate: user.exam_date ?? null, completed: user.completed ?? 0 });

// NOTE: these queries read public.profiles_secure, NOT the public.profiles view.
// The view masks email as NULL unless auth.uid() = id, and this job connects
// directly via DATABASE_URL (no JWT), so every email would come back NULL.
// Emails are compared lowercase everywhere (email_log rows are written lowercase).

export default async function handler(req: any, res: any) {
  // Vercel Cron sends GET with Authorization: Bearer <CRON_SECRET> when configured
  const expected = process.env.CRON_SECRET;
  if (expected && req.headers['authorization'] !== `Bearer ${expected}`) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  const connectionString = process.env.DATABASE_URL;
  if (!connectionString) {
    console.error('[Drip] DATABASE_URL env var is not set.');
    return res.status(500).json({ error: 'Server configuration error' });
  }

  // ?dryRun=1 reports campaign candidates without claiming or sending anything
  const dryRun = req.query?.dryRun === '1';

  const sql = postgres(connectionString, { max: 1, prepare: false });
  const results: Record<string, { sent: number; failed: number }> = {};

  try {
    // Expire lapsed passes before selecting campaign candidates, so users whose
    // 30/90-day pass just ran out are correctly seen as free again.
    const [sweep] = await sql<Array<{ expired_subscriptions: number; downgraded_profiles: number }>>`
      SELECT * FROM public.expire_stale_subscriptions()
    `;
    console.log('[Drip] Subscription sweep:', sweep);

    const campaigns: Campaign[] = [];
    const weekKey = isoWeekKey(new Date());

    // ---- exam plan mails: opted in, confirmed non-anonymous email, not suppressed ----
    // Exam date and completed lessons ride along for the templates.
    const examRows = sql`
      lower(p.email) AS email, p.display_name, p.language::text AS language,
      p.exam_date::text AS exam_date,
      (SELECT count(*)::int FROM public.lesson_progress lp WHERE lp.user_id = p.id AND lp.status = 'completed') AS completed
    `;
    const examFrom = sql`
      FROM public.profiles_secure p
      JOIN auth.users u ON u.id = p.id
      WHERE p.email IS NOT NULL
        AND u.email_confirmed_at IS NOT NULL
        AND coalesce(u.is_anonymous, false) = false
        AND p.exam_mail_opt_in_at IS NOT NULL
        AND NOT EXISTS (SELECT 1 FROM public.email_log el WHERE el.email = lower(p.email) AND el.campaign = 'unsubscribed')
    `;

    // Exam tomorrow
    const d1 = await sql<Candidate[]>`
      SELECT ${examRows}, 'exam_reminder_d1_' || p.exam_date::text AS campaign
      ${examFrom}
        AND p.exam_date = current_date + 1
        AND NOT EXISTS (SELECT 1 FROM public.email_log el WHERE el.email = lower(p.email) AND el.campaign = 'exam_reminder_d1_' || p.exam_date::text)
      LIMIT ${BATCH_LIMIT}
    `;
    campaigns.push({ name: 'exam_reminder_d1', candidates: d1, build: examBuild('d1') });

    // Exam in 5-7 days
    const d7 = await sql<Candidate[]>`
      SELECT ${examRows}, 'exam_reminder_d7_' || p.exam_date::text AS campaign
      ${examFrom}
        AND p.exam_date - current_date BETWEEN 5 AND 7
        AND NOT EXISTS (SELECT 1 FROM public.email_log el WHERE el.email = lower(p.email) AND el.campaign = 'exam_reminder_d7_' || p.exam_date::text)
      LIMIT ${BATCH_LIMIT}
    `;
    campaigns.push({ name: 'exam_reminder_d7', candidates: d7, build: examBuild('d7') });

    // First plan after opting in
    const planStart = await sql<Candidate[]>`
      SELECT ${examRows}, 'exam_plan_start' AS campaign
      ${examFrom}
        AND (p.exam_date IS NULL OR p.exam_date > current_date)
        AND NOT EXISTS (SELECT 1 FROM public.email_log el WHERE el.email = lower(p.email) AND el.campaign = 'exam_plan_start')
      LIMIT ${BATCH_LIMIT}
    `;
    campaigns.push({ name: 'exam_plan_start', candidates: planStart, build: examBuild('start') });

    // Weekly plan: Monday to Wednesday, exam more than 7 days away or no date (capped at 12 weeks),
    // first plan at least 4 days old, one mail per ISO week
    const weekly = await sql<Candidate[]>`
      SELECT ${examRows}, ${weekKey}::text AS campaign
      ${examFrom}
        AND extract(isodow FROM current_date) <= 3
        AND (p.exam_date IS NULL OR p.exam_date - current_date > 7)
        AND (p.exam_date IS NOT NULL OR p.exam_mail_opt_in_at > now() - interval '12 weeks')
        AND EXISTS (SELECT 1 FROM public.email_log el WHERE el.email = lower(p.email) AND el.campaign = 'exam_plan_start' AND el.sent_at < now() - interval '4 days')
        AND NOT EXISTS (SELECT 1 FROM public.email_log el WHERE el.email = lower(p.email) AND el.campaign = ${weekKey}::text)
      LIMIT ${BATCH_LIMIT}
    `;
    campaigns.push({ name: 'exam_plan_weekly', candidates: weekly, build: examBuild('weekly') });

    // Day 3 nudge: 3-14 days old, zero activity, not yet contacted, not suppressed
    const day3 = await sql<Candidate[]>`
      SELECT lower(p.email) AS email, p.display_name, p.language::text AS language
      FROM public.profiles_secure p
      WHERE p.email IS NOT NULL
        AND p.created_at BETWEEN now() - interval '14 days' AND now() - interval '3 days'
        AND NOT EXISTS (SELECT 1 FROM public.lesson_progress lp WHERE lp.user_id = p.id AND lp.status = 'completed')
        AND NOT EXISTS (SELECT 1 FROM public.driving_sessions ds WHERE ds.user_id = p.id)
        AND NOT EXISTS (SELECT 1 FROM public.email_log el WHERE el.email = lower(p.email) AND el.campaign IN ('day3_nudge', 'unsubscribed'))
      LIMIT ${BATCH_LIMIT}
    `;
    campaigns.push({ name: 'day3_nudge', candidates: day3, build: (_u, name, isDe) => day3Email(name, isDe) });

    // Day 7 upsell: 7-28 days old, still free, not yet contacted, not suppressed.
    // Sales mail: only with a separate marketing consent.
    const day7 = await sql<Candidate[]>`
      SELECT lower(p.email) AS email, p.display_name, p.language::text AS language
      FROM public.profiles_secure p
      WHERE p.email IS NOT NULL
        AND p.marketing_opt_in_at IS NOT NULL
        AND p.created_at BETWEEN now() - interval '28 days' AND now() - interval '7 days'
        AND p.is_premium = false
        AND NOT EXISTS (SELECT 1 FROM public.subscriptions s WHERE s.user_id = p.id AND s.status = 'active')
        AND NOT EXISTS (SELECT 1 FROM public.email_log el WHERE el.email = lower(p.email) AND el.campaign IN ('day7_upsell', 'unsubscribed'))
      LIMIT ${BATCH_LIMIT}
    `;
    campaigns.push({ name: 'day7_upsell', candidates: day7, build: (_u, name, isDe) => day7Email(name, isDe) });

    // Trial ending: trial expires within the next 2 days, user hasn't paid.
    // Service mail (end date, progress is kept), so no marketing consent needed.
    // Reads the account-level trial columns added in migration 021.
    const trialEnding = await sql<Candidate[]>`
      SELECT lower(p.email) AS email, p.display_name, p.language::text AS language, p.trial_ends_at
      FROM public.profiles_secure p
      WHERE p.email IS NOT NULL
        AND p.is_premium = false
        AND p.trial_ends_at IS NOT NULL
        AND p.trial_ends_at BETWEEN now() AND now() + interval '2 days'
        AND NOT EXISTS (SELECT 1 FROM public.subscriptions s WHERE s.user_id = p.id AND s.status = 'active')
        AND NOT EXISTS (SELECT 1 FROM public.email_log el WHERE el.email = lower(p.email) AND el.campaign IN ('trial_ending', 'unsubscribed'))
      LIMIT ${BATCH_LIMIT}
    `;
    campaigns.push({ name: 'trial_ending', candidates: trialEnding, build: (u, name, isDe) => trialEndingEmail(name, isDe, u.trial_ends_at ?? null) });

    if (dryRun) {
      const totalProfiles = await sql<Array<{ n: number }>>`SELECT count(*)::int AS n FROM public.profiles_secure`;
      const preview = Object.fromEntries(campaigns.map((c) => [
        c.name,
        {
          candidates: c.candidates.length,
          // mask addresses: ab***@domain.com
          emails: c.candidates.map((u) => u.email.replace(/^(.{2}).*(@.*)$/, '$1***$2')),
        },
      ]));
      return res.status(200).json({
        success: true,
        dryRun: true,
        totalProfiles: totalProfiles[0]?.n ?? 0,
        sweep,
        preview,
      });
    }

    // At most one mail per address per run: the campaigns above are in priority order.
    const mailedThisRun = new Set<string>();

    for (const c of campaigns) {
      results[c.name] = { sent: 0, failed: 0 };
      for (const user of c.candidates) {
        const email = user.email.toLowerCase();
        if (mailedThisRun.has(email)) continue;
        mailedThisRun.add(email);
        const key = user.campaign ?? c.name;

        // Claim the send first (UNIQUE constraint = idempotency even across concurrent runs)
        const claimed = await sql`
          INSERT INTO public.email_log (email, campaign) VALUES (${email}, ${key})
          ON CONFLICT (email, campaign) DO NOTHING RETURNING id
        `;
        if (claimed.length === 0) continue;

        try {
          const isDe = user.language === 'de';
          const name = user.display_name || (isDe ? 'Fahrschüler' : 'future driver');
          const { subject, html } = c.build(user, name, isDe);
          await resend.emails.send({
            from: 'DriveDE <hello@drivede.app>',
            to: [email],
            subject,
            html: html + unsubscribeFooter(email, isDe),
          });
          results[c.name].sent++;
        } catch (err) {
          // Release the claim so tomorrow's run retries this user
          await sql`DELETE FROM public.email_log WHERE email = ${email} AND campaign = ${key}`;
          results[c.name].failed++;
          console.error(`[Drip] ${c.name} failed for a recipient:`, err);
        }
      }
    }

    console.log('[Drip] Run complete:', JSON.stringify(results));
    return res.status(200).json({ success: true, results });
  } catch (error) {
    console.error('[Drip] Run failed:', error);
    return res.status(500).json({ error: 'Drip run failed' });
  } finally {
    await sql.end();
  }
}
