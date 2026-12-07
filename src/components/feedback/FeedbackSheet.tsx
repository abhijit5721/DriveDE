/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

/**
 * FeedbackSheet.tsx
 *
 * A small sheet at the bottom of the screen with one question (see utils/feedbackPrompt
 * for which one and when). Same placement as the secure-account sheet: the app stays
 * usable behind it. Tapping a reason chip selects it and an optional text box
 * completes it. A failed send keeps the typed text and shows an inline error; the
 * answers are stored by services/feedback, not in analytics.
 */

import { useEffect, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { MessageCircle, X } from 'lucide-react';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { TRANSLATIONS } from '../../data/translations';
import { trackFunnel } from '../../services/AnalyticsService';
import { submitFeedback } from '../../services/feedback';
import {
  BUY_REASONS,
  FEEDBACK_STATE_EVENT,
  MESSAGE_MAX,
  WHY_NOT_REASONS,
  buildFeedbackContext,
  daysUntil,
  isOwnFeedbackTraffic,
  markFeedbackShown,
  pickFeedback,
  readFeedbackState,
  type FeedbackKind,
  type FeedbackPick,
  type FeedbackReason,
  type FeedbackTrigger,
} from '../../utils/feedbackPrompt';
import { cn } from '../../utils/cn';

interface FeedbackSheetProps {
  kind: FeedbackKind;
  trigger: FeedbackTrigger;
  context: Record<string, string | number | boolean>;
  onClose: () => void;
}

export function FeedbackSheet({ kind, trigger, context, onClose }: FeedbackSheetProps) {
  const language = useAppStore((s) => s.language);
  const t = TRANSLATIONS[language].feedback;
  const [reason, setReason] = useState<FeedbackReason | null>(null);
  const [rating, setRating] = useState<number | null>(null);
  const [message, setMessage] = useState('');
  const [sending, setSending] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    trackFunnel('feedback_shown', { kind, trigger });
  }, [kind, trigger]);

  const title = kind === 'why_not' ? t.whyNot.title
    : kind === 'in_use' ? t.inUse.title
    : kind === 'pre_expiry' ? t.preExpiry.title
    : t.paidCheckin.title;
  const body = kind === 'pre_expiry' ? t.preExpiry.body : kind === 'paid_checkin' ? t.paidCheckin.body : null;
  const chips = kind === 'why_not' ? WHY_NOT_REASONS : kind === 'paid_checkin' ? BUY_REASONS : [];
  const chipLabel = (r: FeedbackReason) => ((kind === 'paid_checkin' ? t.buyReasons : t.reasons) as Record<string, string>)[r];
  const hasContent = !!reason || rating !== null || message.trim().length > 0;
  // after a failed send, closing only settles the prompt on this device
  const dismiss = () => {
    if (!failed) void submitFeedback({ kind, dismissed: true, context });
    trackFunnel('feedback_dismissed', { kind, trigger });
    onClose();
  };

  const send = async () => {
    if (!hasContent || sending) return;
    setSending(true);
    setFailed(false);
    const result = await submitFeedback({ kind, dismissed: false, reason, rating, message, context });
    if (result === 'ok') {
      trackFunnel('feedback_submitted', {
        kind,
        trigger,
        ...(reason ? { reason } : {}),
        ...(rating !== null ? { rating } : {}),
        has_message: message.trim().length > 0,
      });
      toast.success(t.thanks);
      onClose();
      return;
    }
    setSending(false);
    setFailed(true);
  };

  return (
    <motion.div
      role="dialog"
      aria-modal="false"
      aria-labelledby="feedback-sheet-title"
      data-testid="feedback-sheet"
      data-kind={kind}
      data-trigger={trigger}
      initial={{ y: 40, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      exit={{ y: 40, opacity: 0 }}
      className="fixed inset-x-3 bottom-24 z-[90] mx-auto max-h-[80vh] max-w-md overflow-y-auto rounded-3xl border border-line bg-surface p-5 shadow-2xl lg:bottom-6"
    >
      <button
        type="button"
        onClick={dismiss}
        aria-label={t.close}
        className="absolute right-3 top-3 rounded-full p-2 text-muted hover:bg-surface-raised"
      >
        <X className="h-4 w-4" />
      </button>

      <div className="flex items-start gap-3 pr-8">
        <div className="rounded-2xl bg-blue-100 p-2.5 dark:bg-blue-900/40">
          <MessageCircle className="h-5 w-5 text-blue-600 dark:text-blue-400" />
        </div>
        <div>
          <h3 id="feedback-sheet-title" className="text-base font-bold text-slate-900 dark:text-white">{title}</h3>
          {body && <p className="mt-1 text-sm text-muted">{body}</p>}
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {kind === 'paid_checkin' && <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.paidCheckin.q1}</p>}
        {chips.length > 0 && (
          <div className="flex flex-wrap gap-2" role="group" aria-label={title}>
            {chips.map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setReason(reason === r ? null : r)}
                aria-pressed={reason === r}
                data-testid={`feedback-reason-${r}`}
                className={cn(
                  'rounded-full border px-3 py-1.5 text-sm font-semibold transition',
                  reason === r
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-line bg-surface text-slate-900 hover:bg-surface-raised dark:text-white'
                )}
              >
                {chipLabel(r)}
              </button>
            ))}
          </div>
        )}
        {kind === 'in_use' && (
          <div>
            <p className="text-sm text-muted">{t.inUse.ratingLabel}</p>
            <div className="mt-2 flex gap-2" role="group" aria-label={t.inUse.ratingLabel}>
              {[1, 2, 3, 4, 5].map((n) => (
                <button
                  key={n}
                  type="button"
                  onClick={() => setRating(rating === n ? null : n)}
                  aria-pressed={rating === n}
                  data-testid={`feedback-rating-${n}`}
                  className={cn(
                    'h-10 w-10 rounded-full border text-sm font-bold transition',
                    rating === n
                      ? 'border-blue-600 bg-blue-600 text-white'
                      : 'border-line bg-surface text-slate-900 hover:bg-surface-raised dark:text-white'
                  )}
                >
                  {n}
                </button>
              ))}
            </div>
          </div>
        )}
        {kind === 'paid_checkin' && <p className="text-sm font-semibold text-slate-900 dark:text-white">{t.paidCheckin.q2}</p>}
        <div>
          <textarea
            value={message}
            onChange={(e) => setMessage(e.target.value.slice(0, MESSAGE_MAX))}
            maxLength={MESSAGE_MAX}
            rows={3}
            placeholder={t.placeholder}
            aria-label={t.placeholder}
            data-testid="feedback-message"
            className="w-full resize-none rounded-2xl border border-line bg-surface px-3 py-2 text-sm text-slate-900 placeholder:text-muted dark:text-white"
          />
          <p className="mt-1 text-right text-xs text-muted">{message.length}/{MESSAGE_MAX}</p>
        </div>
        {failed && <p className="text-xs text-red-600 dark:text-red-400" role="alert" data-testid="feedback-error">{t.error}</p>}
        <button
          type="button"
          onClick={send}
          disabled={!hasContent || sending}
          data-testid="feedback-send"
          className="w-full rounded-2xl bg-blue-600 px-4 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:opacity-50"
        >
          {t.send}
        </button>
      </div>
      <button
        type="button"
        onClick={dismiss}
        data-testid="feedback-no-thanks"
        className="mt-2 w-full rounded-2xl px-3 py-2.5 text-sm font-semibold text-muted hover:bg-surface-raised"
      >
        {t.noThanks}
      </button>
    </motion.div>
  );
}

// One feedback sheet per app session, kept in memory on purpose: a reload is a new session.
let shownThisSession = false;

/**
 * Decides whether a feedback question is due. Mounted once in App next to the
 * secure-account prompt; it waits for a quiet moment, never stacks on another sheet
 * (promptSlot) and shows at most one question per session.
 */
export function FeedbackPrompt({ blocked }: { blocked: boolean }) {
  const authStatus = useAppStore((s) => s.authStatus);
  const authUserId = useAppStore((s) => s.authUserId);
  const acceptedPrivacy = useAppStore((s) => s.userProgress.hasAcceptedPrivacy);
  const onboarded = useAppStore((s) => s.hasCompletedOnboarding);
  const activeSession = useAppStore((s) => s.activeSession);
  const achievementPending = useAppStore((s) => s.recentAchievements.length > 0);
  const promptSlot = useAppStore((s) => s.promptSlot);
  const setPromptSlot = useAppStore((s) => s.setPromptSlot);
  const isPremium = useAppStore((s) => s.isPremium);
  const trialEndsAt = useAppStore((s) => s.trialEndsAt);
  const trialEndedAcknowledged = useAppStore((s) => s.trialEndedAcknowledged);
  const lessonsCompleted = useAppStore((s) => s.userProgress.completedLessons.length);
  const premiumExpiresAt = useAppStore((s) => s.premiumExpiresAt);
  const paidSince = useAppStore((s) => s.paidSince);
  const [open, setOpen] = useState<(FeedbackPick & { context: Record<string, string | number | boolean> }) | null>(null);
  // bumped when the stored state changes (another sheet answered, the paywall closed, a situation was graded)
  const [stateVersion, setStateVersion] = useState(0);

  useEffect(() => {
    const bump = () => setStateVersion((v) => v + 1);
    window.addEventListener(FEEDBACK_STATE_EVENT, bump);
    return () => window.removeEventListener(FEEDBACK_STATE_EVENT, bump);
  }, []);

  const quiet = authStatus === 'signed_in' && !!authUserId && acceptedPrivacy && onboarded && !activeSession
    && !achievementPending && !blocked && promptSlot === null;
  const trialExpired = !!trialEndsAt && new Date(trialEndsAt) <= new Date() && !isPremium;
  const pick = useMemo(() => {
    if (!quiet || open) return null;
    // stateVersion is read so a change in the stored state re-evaluates
    void stateVersion;
    return pickFeedback(
      { isPremium, trialExpired, trialEndedAcknowledged, lessonsCompleted, premiumExpiresAt, paidSince, shownThisSession },
      readFeedbackState(authUserId),
    );
  }, [quiet, open, stateVersion, authUserId, isPremium, trialExpired, trialEndedAcknowledged, lessonsCompleted, premiumExpiresAt, paidSince]);

  useEffect(() => {
    if (!pick || !authUserId) return;
    const timer = window.setTimeout(() => {
      if (shownThisSession) return;
      const s = useAppStore.getState();
      const now = new Date();
      const trialState = !s.isPremium && s.trialEndsAt ? (new Date(s.trialEndsAt) > now ? 'running' : 'expired') : 'none';
      const context = buildFeedbackContext({
        trigger: pick.trigger,
        trialState,
        plan: s.intendedPlan,
        isPremium: s.isPremium,
        lessonsCompleted: s.userProgress.completedLessons.length,
        daysToExpiry: daysUntil(s.premiumExpiresAt, now),
        daysSincePurchase: s.paidSince ? Math.max(0, Math.floor((now.getTime() - new Date(s.paidSince).getTime()) / 86_400_000)) : null,
        examDate: s.examDate,
        language: s.language,
        ownTraffic: isOwnFeedbackTraffic(),
      });
      shownThisSession = true;
      markFeedbackShown(authUserId, pick.kind);
      s.setPromptSlot('feedback');
      setOpen({ ...pick, context });
    }, 2500);
    return () => window.clearTimeout(timer);
  }, [pick, authUserId]);

  const close = () => {
    setOpen(null);
    if (useAppStore.getState().promptSlot === 'feedback') setPromptSlot(null);
  };

  // A drive starting closes the sheet.
  useEffect(() => {
    if (open && activeSession) {
      setOpen(null);
      if (useAppStore.getState().promptSlot === 'feedback') useAppStore.getState().setPromptSlot(null);
    }
  }, [open, activeSession]);

  return open ? <FeedbackSheet kind={open.kind} trigger={open.trigger} context={open.context} onClose={close} /> : null;
}
