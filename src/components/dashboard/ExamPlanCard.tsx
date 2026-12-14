/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 *
 * ExamPlanCard: inline dashboard card that turns an anonymous account into one with an
 * email by offering something concrete: a weekly plan until the exam plus reminders 7 days
 * and 1 day before it. Only anonymous users see it. The answers (date, marketing tick) are
 * stashed in the secure-prompt state before the email or Google step, and App.tsx writes the
 * opt-in to the account once the email is confirmed.
 */
import { useEffect, useMemo, useRef, useState } from 'react';
import { X } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { TRANSLATIONS } from '../../data/translations';
import { SecureAccountForm } from '../auth/SecureAccountForm';
import { trackFunnel } from '../../services/AnalyticsService';
import { isValidExamDate, maxExamDateISO, tomorrowISO } from '../../utils/examPlan';
import { markExamPlanCardDismissed, readExamPlanCardState, shouldShowExamPlanCard } from '../../utils/examPlanCard';
import { setPendingExamPlan } from '../../utils/securePrompt';

/** One "shown" event per page session, however often the dashboard remounts. */
let shownThisSession = false;

function formatDate(iso: string, isDe: boolean): string {
  const [y, m, d] = iso.split('-');
  return isDe ? `${d}.${m}.${y}` : `${y}-${m}-${d}`;
}

export function ExamPlanCard() {
  const language = useAppStore((s) => s.language);
  const authStatus = useAppStore((s) => s.authStatus);
  const isAnonymous = useAppStore((s) => s.authIsAnonymous);
  const examMailOptIn = useAppStore((s) => s.examMailOptIn);
  const activeSession = useAppStore((s) => s.activeSession);
  const examDate = useAppStore((s) => s.examDate);
  const setExamDate = useAppStore((s) => s.setExamDate);
  const t = TRANSLATIONS[language].account.examPlanCard;
  const isDe = language === 'de';

  const [dismissed, setDismissed] = useState(false);
  const [done, setDone] = useState(false);
  const [noDate, setNoDate] = useState(false);
  const [marketing, setMarketing] = useState(false);
  const [dateError, setDateError] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const shownAt = useRef<number | null>(null);

  const visible = useMemo(
    () => !dismissed && shouldShowExamPlanCard({ authStatus, isAnonymous, optedInServer: examMailOptIn, activeSession }, readExamPlanCardState()),
    [dismissed, authStatus, isAnonymous, examMailOptIn, activeSession],
  );
  const hasDate = isValidExamDate(examDate);
  const render = visible || done;

  useEffect(() => {
    const el = rootRef.current;
    if (!render || done || shownThisSession || !el || typeof IntersectionObserver === 'undefined') return;
    const observer = new IntersectionObserver((entries) => {
      if (shownThisSession || !entries.some((e) => e.isIntersecting && e.intersectionRatio >= 0.5)) return;
      shownThisSession = true;
      shownAt.current = Date.now();
      const state = useAppStore.getState();
      const trialDay = state.trialStartedAt ? Math.max(1, Math.floor((Date.now() - new Date(state.trialStartedAt).getTime()) / 86_400_000) + 1) : 0;
      trackFunnel('exam_plan_card_shown', {
        placement: 'dashboard',
        has_exam_date: isValidExamDate(state.examDate),
        lessons_done: state.userProgress.completedLessons.length,
        trial_day: trialDay,
      });
      observer.disconnect();
    }, { threshold: [0.5] });
    observer.observe(el);
    return () => observer.disconnect();
  }, [render, done]);

  if (!render) return null;

  if (done) {
    return (
      <div className="mt-4 rounded-2xl border border-line bg-surface-raised p-4 text-sm font-medium text-emerald-700 dark:text-emerald-300" data-testid="exam-plan-card" role="status">
        {t.done}
      </div>
    );
  }

  const dismiss = () => {
    const count = markExamPlanCardDismissed();
    trackFunnel('exam_plan_card_dismissed', {
      seconds_visible: shownAt.current ? Math.round((Date.now() - shownAt.current) / 1000) : 0,
      dismiss_count: count,
    });
    setDismissed(true);
  };

  const onDate = (value: string) => {
    setExamDate(value || null);
    setDateError(false);
    if (value) {
      setNoDate(false);
      if (isValidExamDate(value)) trackFunnel('exam_plan_date_set', { source: 'card' });
    }
  };

  const validateAndStash = (via: 'email' | 'google'): boolean => {
    const dateOk = hasDate || isValidExamDate(examDate);
    if (!dateOk && !noDate) {
      setDateError(true);
      return false;
    }
    setDateError(false);
    const date = dateOk ? examDate : null;
    setPendingExamPlan({ examDate: date, marketing });
    trackFunnel('exam_plan_submitted', { via, has_exam_date: !!date, marketing });
    return true;
  };

  return (
    <div ref={rootRef} className="relative mt-4 rounded-2xl border border-line bg-surface-raised p-4 text-slate-900 dark:text-white" data-testid="exam-plan-card">
      <button
        type="button"
        onClick={dismiss}
        aria-label={t.close}
        data-testid="exam-plan-card-close"
        className="absolute right-3 top-3 rounded-full p-1 text-muted hover:text-slate-900 dark:hover:text-white"
      >
        <X className="h-4 w-4" />
      </button>
      <h3 className="pr-8 text-base font-black leading-tight">{t.title}</h3>
      <p className="mt-1 text-sm text-muted">{t.body}</p>

      <div className="mt-3 space-y-2">
        {hasDate && examDate ? (
          <p className="text-sm font-semibold" data-testid="exam-plan-card-date-text">{t.examOn.replace('{date}', formatDate(examDate, isDe))}</p>
        ) : (
          <>
            <label className="block text-xs font-semibold text-muted">
              {t.dateLabel}
              <input
                type="date"
                min={tomorrowISO()}
                max={maxExamDateISO()}
                value={examDate ?? ''}
                disabled={noDate}
                onChange={(e) => onDate(e.target.value)}
                data-testid="exam-plan-card-date"
                aria-invalid={dateError}
                className="mt-1 block w-full rounded-xl border border-line bg-surface-raised px-3 py-2.5 text-sm text-slate-900 outline-none focus:border-blue-500 disabled:opacity-50 dark:text-white"
              />
            </label>
            <label className="flex items-center gap-2 text-sm">
              <input
                type="checkbox"
                checked={noDate}
                onChange={(e) => { setNoDate(e.target.checked); setDateError(false); }}
                data-testid="exam-plan-card-no-date"
              />
              {t.noDate}
            </label>
            {dateError && <p className="text-xs text-red-600 dark:text-red-400" data-testid="exam-plan-card-date-error">{t.dateError}</p>}
          </>
        )}
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            checked={marketing}
            onChange={(e) => setMarketing(e.target.checked)}
            data-testid="exam-plan-card-marketing"
          />
          {t.marketing}
        </label>
      </div>

      <div className="mt-3">
        <SecureAccountForm
          trigger="exam_plan"
          testPrefix="exam-plan"
          ctaLabel={t.cta}
          footerText={t.footer}
          beforeSubmit={validateAndStash}
          onSecured={() => setDone(true)}
        />
      </div>
      <button
        type="button"
        onClick={dismiss}
        data-testid="exam-plan-card-later"
        className="mt-2 w-full text-center text-xs font-semibold text-muted hover:text-slate-900 dark:hover:text-white"
      >
        {t.later}
      </button>
    </div>
  );
}
