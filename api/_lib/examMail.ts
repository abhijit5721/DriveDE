import { createHmac } from 'node:crypto';

/**
 * Exam-plan mails (weekly plan, 7 day and 1 day reminders) and the pieces of api/drip.ts
 * they share with the older campaigns. Pure functions only, so the tests can cover them.
 *
 * Links carry utm_campaign=exam_plan|exam_reminder and never the email address.
 */

export const APP_URL = 'https://drivede.app';

// ---- shared helpers (also used by the older drip templates) ----

export function escapeHtml(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function unsubscribeToken(email: string): string {
  const secret = process.env.CRON_SECRET || process.env.RESEND_API_KEY || '';
  return createHmac('sha256', secret).update(email.toLowerCase()).digest('hex').slice(0, 32);
}

export function unsubscribeFooter(email: string, isDe: boolean): string {
  const url = `${APP_URL}/api/unsubscribe?email=${encodeURIComponent(email)}&token=${unsubscribeToken(email)}`;
  return `
    <p style="font-size: 12px; color: #94a3b8; margin-top: 32px; border-top: 1px solid #e2e8f0; padding-top: 16px;">
      DriveDE, Hamburg, Germany ·
      <a href="${url}" style="color: #94a3b8;">${isDe ? 'Keine weiteren E-Mails erhalten' : 'Unsubscribe from these emails'}</a>
    </p>`;
}

// ---- keys ----

/** ISO 8601 week key for the weekly plan mail, e.g. 'exam_plan_2026-W51'. Correct across year boundaries. */
export function isoWeekKey(d: Date): string {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dayNum = t.getUTCDay() || 7; // Mon=1 .. Sun=7
  t.setUTCDate(t.getUTCDate() + 4 - dayNum); // the Thursday of this week decides the ISO year
  const yearStart = Date.UTC(t.getUTCFullYear(), 0, 1);
  const week = Math.ceil(((t.getTime() - yearStart) / 86400000 + 1) / 7);
  return `exam_plan_${t.getUTCFullYear()}-W${String(week).padStart(2, '0')}`;
}

/** Reminder key, e.g. 'exam_reminder_d7_2027-01-15': a changed exam date earns a fresh reminder. */
export function reminderKey(kind: 'd7' | 'd1', examDate: string): string {
  return `exam_reminder_${kind}_${examDate}`;
}

// ---- plan maths: pure copy of buildExamPlan in src/utils/examPlan.ts (api/ cannot import from src/) ----

export const TOTAL_TRAINERS = 11;

export function daysUntil(examDate: string, now: Date = new Date()): number {
  const [y, m, d] = examDate.split('-').map(Number);
  if (!y || !m || !d) return NaN;
  const exam = Date.UTC(y, m - 1, d);
  const today = Date.UTC(now.getFullYear(), now.getMonth(), now.getDate());
  return Math.round((exam - today) / 86400000);
}

export interface ExamPlan {
  daysLeft: number | null;
  remaining: number;
  perWeek: number | null;
  pace: 'none' | 'past' | 'urgent' | 'soon' | 'relaxed';
}

export function buildExamPlan(examDate: string | null, doneTrainers: number, now: Date = new Date(), total = TOTAL_TRAINERS): ExamPlan {
  const remaining = Math.max(0, total - Math.max(0, doneTrainers));
  if (!examDate) return { daysLeft: null, remaining, perWeek: null, pace: 'none' };
  const daysLeft = daysUntil(examDate, now);
  if (Number.isNaN(daysLeft)) return { daysLeft: null, remaining, perWeek: null, pace: 'none' };
  if (daysLeft < 0) return { daysLeft, remaining, perWeek: null, pace: 'past' };
  const weeks = Math.max(1, daysLeft / 7);
  const perWeek = remaining === 0 ? 0 : Math.max(1, Math.ceil(remaining / weeks));
  const pace = daysLeft < 14 ? 'urgent' : daysLeft < 45 ? 'soon' : 'relaxed';
  return { daysLeft, remaining, perWeek, pace };
}

// ---- templates ----

export type ExamMailKind = 'start' | 'weekly' | 'd7' | 'd1';

export interface ExamMailInput {
  kind: ExamMailKind;
  name: string;
  isDe: boolean;
  /** YYYY-MM-DD or null */
  examDate: string | null;
  /** Completed lessons (trainers) so far */
  completed: number;
  now?: Date;
}

const EN_MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export function formatExamDate(iso: string, isDe: boolean): string {
  const [y, m, d] = iso.split('-');
  return isDe ? `${d}.${m}.${y}` : `${Number(d)} ${EN_MONTHS[Number(m) - 1] ?? m} ${y}`;
}

function layout(heading: string, paragraphs: string[], ctaLabel: string, utmCampaign: string, extra = ''): string {
  const href = `${APP_URL}/?utm_source=email&utm_medium=email&utm_campaign=${utmCampaign}`;
  return `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1e293b;">
      <h1 style="color: #3b82f6; font-size: 26px; font-weight: 900;">${heading}</h1>
      ${paragraphs.map((p) => `<p style="font-size: 16px; line-height: 1.6;">${p}</p>`).join('\n      ')}
      ${extra}
      <a href="${href}" style="display: inline-block; background-color: #3b82f6; color: #ffffff; font-weight: 800; padding: 14px 28px; border-radius: 12px; text-decoration: none;">${ctaLabel}</a>
    </div>`;
}

export function examMail(input: ExamMailInput): { subject: string; html: string } {
  const { kind, isDe, examDate, completed } = input;
  const name = escapeHtml(input.name);
  const now = input.now ?? new Date();
  const plan = buildExamPlan(examDate, completed, now);
  const dateText = examDate ? formatExamDate(examDate, isDe) : '';
  const openApp = isDe ? 'Zur App' : 'Open the app';

  if (kind === 'd1') {
    return {
      subject: isDe ? 'Morgen ist deine Prüfung' : 'Your exam is tomorrow',
      html: layout(
        isDe ? `${name}, morgen ist es soweit` : `${name}, tomorrow is the day`,
        isDe
          ? ['Morgen ist deine Prüfung. Schlaf gut, iss vorher etwas und plane genug Zeit für den Weg ein.', 'Eine kurze Wiederholung heute reicht. Du hast dich vorbereitet.']
          : ['Your exam is tomorrow. Sleep well, eat something beforehand and leave plenty of time to get there.', 'A short review today is enough. You have prepared.'],
        openApp, 'exam_reminder',
      ),
    };
  }

  if (kind === 'd7') {
    return {
      subject: isDe ? 'Noch 7 Tage bis zur Prüfung' : '7 days until your exam',
      html: layout(
        isDe ? `${name}, noch 7 Tage` : `${name}, 7 days to go`,
        isDe
          ? [`Deine Prüfung ist am ${dateText}. Noch ${plan.remaining} von ${TOTAL_TRAINERS} Trainern sind offen.`, 'Nutze die letzte Woche für die Themen, bei denen du dir noch unsicher bist.']
          : [`Your exam is on ${dateText}. ${plan.remaining} of ${TOTAL_TRAINERS} trainers are still open.`, 'Use the last week for the topics you are still unsure about.'],
        openApp, 'exam_reminder',
      ),
    };
  }

  // start + weekly: the plan
  const hasCountdown = plan.daysLeft !== null && plan.pace !== 'past' && plan.pace !== 'none';
  const subject = kind === 'start'
    ? (hasCountdown
        ? (isDe ? `Dein Plan bis zur Prüfung am ${dateText}` : `Your plan until your exam on ${dateText}`)
        : (isDe ? 'Dein Plan für diese Woche' : 'Your plan for this week'))
    : (hasCountdown
        ? (isDe ? `Noch ${plan.daysLeft} Tage: dein Plan für diese Woche` : `${plan.daysLeft} days to go: your plan for this week`)
        : (isDe ? 'Dein Plan für diese Woche' : 'Your plan for this week'));

  const paragraphs: string[] = [];
  if (hasCountdown) {
    paragraphs.push(isDe
      ? `Deine Prüfung ist am ${dateText}, in ${plan.daysLeft} Tagen.`
      : `Your exam is on ${dateText}, in ${plan.daysLeft} days.`);
  }
  paragraphs.push(isDe
    ? `Geschafft: ${Math.min(completed, TOTAL_TRAINERS)} von ${TOTAL_TRAINERS} Trainern. Offen: ${plan.remaining}.`
    : `Done: ${Math.min(completed, TOTAL_TRAINERS)} of ${TOTAL_TRAINERS} trainers. Open: ${plan.remaining}.`);
  if (plan.perWeek !== null && plan.remaining > 0) {
    paragraphs.push(isDe
      ? `Dein Ziel für diese Woche: ${plan.perWeek} Trainer, damit du rechtzeitig fertig wirst.`
      : `Your goal this week: ${plan.perWeek} ${plan.perWeek === 1 ? 'trainer' : 'trainers'}, so you finish in time.`);
  } else if (plan.remaining > 0) {
    paragraphs.push(isDe
      ? 'Such dir diese Woche zwei oder drei Trainer aus und mach sie in Ruhe.'
      : 'Pick two or three trainers this week and work through them at your own pace.');
  } else {
    paragraphs.push(isDe
      ? 'Alle Trainer sind durch. Wiederhole diese Woche die Themen, die dir am schwersten fielen.'
      : 'All trainers are done. This week, repeat the topics that were hardest for you.');
  }
  const heading = kind === 'start'
    ? (isDe ? `${name}, dein Plan steht` : `${name}, your plan is ready`)
    : (isDe ? `${name}, dein Plan für diese Woche` : `${name}, your plan for this week`);
  return { subject, html: layout(heading, paragraphs, openApp, 'exam_plan') };
}

// ---- trial ending (service mail) ----

/** Service mail: trial end date, progress is kept. No price, no upsell CTA (founder decision), so no marketing consent is needed. */
export function trialEndingEmail(rawName: string, isDe: boolean, endsAt: Date | null): { subject: string; html: string } {
  const name = escapeHtml(rawName);
  const endText = endsAt
    ? endsAt.toLocaleDateString(isDe ? 'de-DE' : 'en-GB', { timeZone: 'Europe/Berlin', dateStyle: 'long' })
    : null;
  const subject = isDe ? 'Deine Testphase endet bald' : 'Your trial ends soon';
  const html = `
    <div style="font-family: sans-serif; max-width: 600px; margin: 0 auto; padding: 20px; color: #1e293b;">
      <h1 style="color: #3b82f6; font-size: 26px; font-weight: 900;">${isDe ? `${name}, deine Testphase endet bald` : `${name}, your trial ends soon`}</h1>
      <p style="font-size: 16px; line-height: 1.6;">
        ${isDe
          ? `Deine kostenlose Testphase endet${endText ? ` am ${endText}` : ' in den nächsten zwei Tagen'}.`
          : `Your free trial ends${endText ? ` on ${endText}` : ' within the next two days'}.`}
      </p>
      <p style="font-size: 16px; line-height: 1.6;">
        ${isDe
          ? 'Dein Fortschritt bleibt in deinem Konto gespeichert. Auch danach kannst du dich anmelden und die kostenlosen Inhalte von DriveDE weiter nutzen.'
          : 'Your progress stays saved in your account. After that you can still sign in and keep using the free content in DriveDE.'}
      </p>
      <a href="${APP_URL}" style="display: inline-block; background-color: #3b82f6; color: #ffffff; font-weight: 800; padding: 14px 28px; border-radius: 12px; text-decoration: none;">${isDe ? 'Zur App' : 'Open the app'}</a>
    </div>`;
  return { subject, html };
}
