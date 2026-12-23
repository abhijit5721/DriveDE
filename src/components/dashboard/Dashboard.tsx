/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { useEffect, useState } from 'react';
import { Car, BookOpen, Clock, ChevronRight, Target, Cog, Zap, Crown, RefreshCcw, BadgeCheck, ClipboardCheck, ClipboardList, LogIn, Flame, Eye, TrafficCone, Cloud, Globe, MapPin } from 'lucide-react';
import { UmschreibungCountryGuide } from '../curriculum/UmschreibungCountryGuide';
import { useAppStore } from '../../store/useAppStore';
import { chapters, getAllLessons } from '../../data/curriculum';
import { cn } from '../../utils/cn';
import { getLearningPathFromLicenseType, getTransmissionFromLicenseType } from '../../utils/license';
import { filterChaptersForSelection, filterLessonsForSelection } from '../../utils/contentFilter';
import type { TabType } from '../../types';
import { ExamReadinessGauge } from './ExamReadinessGauge';
import { ExamCountdown } from './ExamCountdown';
import { ExamPlanCard } from './ExamPlanCard';
import { TRANSLATIONS } from '../../data/translations';
import { DrivingInsights } from './DrivingInsights';
import { calculateTotalReadiness } from '../../utils/readiness';
import packageJson from '../../../package.json';
import { trackFunnel } from '../../services/AnalyticsService';
import { examSpotsVisible } from '../../utils/examSpotsFlag';
import { getCity, visibleSpotsForCity } from '../../data/examSpots';

interface DashboardProps {
  onNavigate: (tab: TabType) => void;
  onChangePath: () => void;
  onOpenPaywall: () => void;
  onStartSimulation: () => void;
  onDirectLessonSelect: (lessonId: string) => void;
  onOpenAuth?: () => void;
  onOpenReadiness: () => void;
  /** Opens the tricky exam spots view (the card only renders while the feature is visible). */
  onOpenExamSpots?: () => void;
}

// Entrance animation plays once per session; repeat tab visits render statically.
let dashboardIntroPlayed = false;

export function Dashboard({ onNavigate, onChangePath, onOpenPaywall, onStartSimulation, onDirectLessonSelect, onOpenAuth, onOpenReadiness, onOpenExamSpots }: DashboardProps) {
  const { language, examCity, userProgress, licenseType, isProActive, isOnTrial, getRemainingTrialDays, authStatus } = useAppStore();
  const proActive = isProActive();
  const onTrial = isOnTrial();
  const trialDaysLeft = getRemainingTrialDays();
  const [showCountryGuide, setShowCountryGuide] = useState(false);
  const [playIntro] = useState(() => !dashboardIntroPlayed);
  useEffect(() => {
    dashboardIntroPlayed = true;
  }, []);
  const introClass = playIntro ? 'animate-fade-in-up' : '';
  const introDelay = (ms: number) => (playIntro ? { animationDelay: `${ms}ms` } : undefined);
  const t = TRANSLATIONS[language];
  const learningPath = getLearningPathFromLicenseType(licenseType);
  const transmissionType = getTransmissionFromLicenseType(licenseType);

  const visibleLessons = filterLessonsForSelection(getAllLessons(), transmissionType, learningPath);
  const visibleChapters = filterChaptersForSelection(chapters, transmissionType, learningPath).filter(
    (chapter) => chapter.lessons.length > 0
  );
  const totalLessons = visibleLessons.length;
  const completedLessons = userProgress.completedLessons.length;

  const readinessData = calculateTotalReadiness(
    userProgress.drivingSessions,
    completedLessons,
    totalLessons
  );
  const progressPercent = readinessData.score;

  const totalHours = Math.floor((Number(userProgress.totalDrivingMinutes) || 0) / 60);
  const totalMinutes = (Number(userProgress.totalDrivingMinutes) || 0) % 60;

  const isDe = language === 'de';
  const spotsCity = getCity(examCity);
  const spotsCityName = spotsCity?.name[language] ?? '';
  const spotsCount = spotsCity ? visibleSpotsForCity(spotsCity.id).length : 0;
  const spotsCardTitle = isDe ? 'Schwierige Prüfungsstellen' : 'Tricky exam spots';
  const spotsCardText = !spotsCity
    ? (isDe ? 'Wähle deine Prüfungsstadt. Wir zeigen dir, wo es oft schiefgeht.' : 'Pick your exam city. We show you where things often go wrong.')
    : spotsCount > 0
      ? (isDe
        ? `${spotsCount} ${spotsCount === 1 ? 'schwierige Stelle' : 'schwierige Stellen'} in ${spotsCityName}`
        : `${spotsCount} tricky ${spotsCount === 1 ? 'spot' : 'spots'} in ${spotsCityName}`)
      : (isDe
        ? `Für ${spotsCityName} noch keine Stellen. Diese Fallen gibt es überall`
        : `No spots for ${spotsCityName} yet. These traps exist everywhere`);

  const isUmschreibung = learningPath === 'umschreibung';

  const requiredSpecial = {
    ueberland: 225,
    autobahn: 180,
    nacht: 135,
  };

  const specialProgress = {
    ueberland: Math.min(100, Math.round((userProgress.specialDrivingMinutes.ueberland / requiredSpecial.ueberland) * 100)),
    autobahn: Math.min(100, Math.round((userProgress.specialDrivingMinutes.autobahn / requiredSpecial.autobahn) * 100)),
    nacht: Math.min(100, Math.round((userProgress.specialDrivingMinutes.nacht / requiredSpecial.nacht) * 100)),
  };

  const pathConfig = isUmschreibung
    ? {
        title: t.dashboard.conversionPath.title,
        subtitle: transmissionType === 'manual' 
          ? t.dashboard.conversionPath.subtitleManual 
          : t.dashboard.conversionPath.subtitleAuto,
        badgeClass: 'bg-emerald-100 dark:bg-emerald-900/30',
        iconClass: 'bg-emerald-200 dark:bg-emerald-800',
        textClass: 'text-emerald-800 dark:text-emerald-200',
        subtextClass: 'text-emerald-600 dark:text-emerald-400',
        icon: <BadgeCheck className="h-5 w-5 text-emerald-700 dark:text-emerald-300" />,
      }
    : transmissionType === 'manual'
      ? {
          title: t.dashboard.manualPath.title,
          subtitle: t.dashboard.manualPath.subtitle,
          badgeClass: 'bg-blue-100 dark:bg-blue-900/30',
          iconClass: 'bg-blue-200 dark:bg-blue-800',
          textClass: 'text-blue-800 dark:text-blue-200',
          subtextClass: 'text-blue-600 dark:text-blue-400',
          icon: <Cog className="h-5 w-5 text-blue-700 dark:text-blue-300" />,
        }
      : {
          title: t.dashboard.automaticPath.title,
          subtitle: t.dashboard.automaticPath.subtitle,
          badgeClass: 'bg-blue-100 dark:bg-blue-900/30',
          iconClass: 'bg-blue-200 dark:bg-blue-800',
          textClass: 'text-blue-800 dark:text-blue-200',
          subtextClass: 'text-blue-600 dark:text-blue-400',
          icon: <Zap className="h-5 w-5 text-blue-700 dark:text-blue-300" />,
        };

  const mistakesCount = (userProgress.incorrectQuestions || []).length;

  // First-step card (26 Sep): PostHog showed new users landing on a 0% dashboard,
  // tapping Home and the logo, and leaving. Until the first lesson or drive, the top
  // of the dashboard is one obvious next action instead of an empty overview.
  const isFirstVisit = completedLessons === 0 && userProgress.drivingSessions.length === 0;
  const firstLessonId = visibleLessons.some((l) => l.id === 'city-1')
    ? 'city-1'
    : (visibleLessons.find((l) => !l.isPremium)?.id ?? null);
  const fs = language === 'de'
    ? { eyebrow: 'Dein erster Schritt', title: 'Starte mit Rechts vor links', text: 'Der häufigste Fehler in der praktischen Prüfung. Zwei Minuten, dann weißt du, wo du stehst.', primary: 'Übung starten', drive: 'Erste Fahrstunde eintragen', lessons: 'Alle Lektionen' }
    : { eyebrow: 'Your first step', title: 'Start with right of way', text: 'The most common mistake in the practical exam. Two minutes, then you know where you stand.', primary: 'Start the exercise', drive: 'Log your first lesson', lessons: 'All lessons' };

  return (
    <div className={cn('space-y-8 pb-10', playIntro && 'animate-scale-in')}>
      {isFirstVisit && firstLessonId && (
        <div data-testid="first-step-card" className={cn('rounded-3xl border border-blue-200 bg-white p-6 shadow-xl shadow-blue-500/10 dark:border-blue-900 dark:bg-slate-900', introClass)}>
          <p className="text-xs font-bold uppercase tracking-[0.15em] text-blue-600 dark:text-blue-400">{fs.eyebrow}</p>
          <h2 className="mt-2 text-2xl font-bold tracking-tight text-slate-900 dark:text-white">{fs.title}</h2>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">{fs.text}</p>
          <button
            onClick={() => { trackFunnel('first_step_click', { action: 'lesson', lesson: firstLessonId }); onDirectLessonSelect(firstLessonId); }}
            data-testid="first-step-start"
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-2xl bg-blue-600 px-6 py-4 text-base font-bold text-white shadow-lg shadow-blue-500/25 transition hover:bg-blue-500 active:scale-[0.98]"
          >
            <TrafficCone className="h-5 w-5" />
            {fs.primary}
          </button>
          <div className="mt-3 grid grid-cols-2 gap-2">
            <button
              onClick={() => { trackFunnel('first_step_click', { action: 'tracker' }); onNavigate('tracker'); }}
              className="rounded-2xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {fs.drive}
            </button>
            <button
              onClick={() => { trackFunnel('first_step_click', { action: 'curriculum' }); onNavigate('curriculum'); }}
              className="rounded-2xl border border-slate-200 px-3 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {fs.lessons}
            </button>
          </div>
        </div>
      )}
      {/* Premium Hero Section: Exam Readiness & Path */}
      <div data-tour="readiness" className={cn('overflow-hidden rounded-3xl bg-brand-surface shadow-2xl shadow-blue-900/20', introClass)}>
        {/* One navy card: the trial/Pro rows below sit inside it, not in a white strip (26 Sep) */}
        <div className="p-8 text-white relative overflow-hidden">
          
          
          <div className="relative z-10">
            <div className="flex items-center justify-between mb-6">
              <div className="flex flex-col gap-1.5">
                <span className="inline-flex items-center rounded-lg bg-white/20 backdrop-blur-md px-3 py-1 text-xs font-bold uppercase tracking-[0.15em] border border-white/10">
                  {pathConfig.title}
                </span>
                <p className="text-sm font-medium text-blue-100/90">
                  {t.dashboard.learningProgress}
                </p>
              </div>
              <button
                onClick={onChangePath}
                aria-label={t.dashboard.changePath}
                className="rounded-xl bg-white/10 p-2.5 backdrop-blur-md transition-all hover:bg-white/20 hover:scale-110 active:scale-95 border border-white/10"
              >
                <RefreshCcw className="h-5 w-5" />
              </button>
            </div>

            <button
                onClick={onOpenReadiness}
                className="w-full cursor-pointer"
                aria-label={t.dashboard.examReadiness}
              >
                <ExamReadinessGauge
                  progress={progressPercent}
                  label={t.dashboard.examChance}
                  subLabel={t.dashboard.combinedScore}
                  className="w-full"
                />
              </button>
            {/* DRI-50: the exam date entered on the landing page (or here) becomes a daily countdown */}
            <ExamCountdown />
            <ExamPlanCard />
          </div>
        </div>
        
        {/* Trial users: show what's left and how to keep it, rather than nothing */}
        {onTrial && (
          <div className="border-t border-white/10 p-5">
            <button
              onClick={onOpenPaywall}
              data-testid="trial-banner"
              className={cn(
                'flex w-full items-center justify-between rounded-2xl p-5 text-white shadow-lg transition-all hover:scale-[1.02] active:scale-[0.98]',
                trialDaysLeft <= 2
                  ? 'bg-red-600 shadow-red-500/20'
                  : 'border border-white/10 bg-white/10 hover:bg-white/15'
              )}
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md border border-white/20">
                  <Clock className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="text-base font-bold tracking-tight">
                    {language === 'de'
                      ? (trialDaysLeft === 1 ? 'Letzter Tag deiner Pro-Testphase' : `Noch ${trialDaysLeft} Tage Pro-Testphase`)
                      : (trialDaysLeft === 1 ? 'Last day of your Pro trial' : `${trialDaysLeft} days left in your Pro trial`)}
                  </p>
                  <p className="text-xs font-medium text-white/80">
                    {language === 'de'
                      ? 'GPS-Tracking & KI-Coaching dauerhaft behalten'
                      : 'Keep GPS tracking & AI coaching for good'}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-6 w-6 text-white/70" />
            </button>
          </div>
        )}

        {!proActive && (
          <div className="border-t border-white/10 p-5">
            <button
              onClick={onOpenPaywall}
              aria-label={t.dashboard.unlockPro}
              className="flex w-full items-center justify-between rounded-2xl bg-blue-600 p-5 text-white shadow-lg shadow-blue-500/20 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <div className="flex items-center gap-4">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/20 backdrop-blur-md border border-white/20">
                  <Crown className="h-6 w-6" />
                </div>
                <div className="text-left">
                  <p className="text-base font-bold tracking-tight"><span className="notranslate" translate="no">DriveDE Pro</span></p>
                  <p className="text-xs font-medium text-blue-100">
                    {t.dashboard.unlockPro}
                  </p>
                </div>
              </div>
              <ChevronRight className="h-6 w-6 text-white/70" />
            </button>
          </div>
        )}
      </div>

      <div data-tour="exam-sim" className={cn('grid grid-cols-1 gap-4', introClass)} style={introDelay(100)}>
        <button
          onClick={onStartSimulation}
          aria-label={t.dashboard.examSimulation}
          className="group flex w-full items-center justify-between rounded-2xl bg-slate-900 p-6 text-white shadow-2xl transition-all hover:translate-y-[-2px] hover:shadow-slate-900/30 active:scale-[0.99]"
        >
          <div className="flex items-center gap-5 text-left">
            <div className="relative flex h-14 w-14 items-center justify-center rounded-2xl bg-white/5 border border-white/10 group-hover:bg-blue-500/20 group-hover:border-blue-500/30 transition-all duration-300">
              <ClipboardCheck className="h-7 w-7 text-blue-400" />
              {!proActive && (
                <div className="absolute -right-1.5 -top-1.5 flex h-6 w-6 items-center justify-center rounded-full bg-blue-600 shadow-lg border-2 border-slate-900">
                  <Crown className="h-3.5 w-3.5 text-white" />
                </div>
              )}
            </div>
            <div>
              <p className="text-lg font-bold tracking-tight">{t.dashboard.examSimulation}</p>
              <p className="text-sm text-slate-400 font-medium">
                {t.dashboard.simulationDesc}
              </p>
            </div>
          </div>
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-white/5 group-hover:bg-white/10 transition-colors">
            <ChevronRight className="h-6 w-6 text-slate-500 group-hover:text-white group-hover:translate-x-1 transition-all" />
          </div>
        </button>
      </div>

      {/* Tricky exam spots: public, switched by EXAM_SPOTS_PUBLIC (see utils/examSpotsFlag) */}
      {examSpotsVisible() && (
        <div className={introClass} style={introDelay(150)}>
          <button
            type="button"
            data-testid="exam-spots-home-card"
            onClick={() => onOpenExamSpots?.()}
            className="flex min-h-[44px] w-full items-center gap-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 text-left outline-none transition-all focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 active:scale-[0.99] dark:border-blue-500/30 dark:bg-blue-500/10 dark:focus-visible:ring-offset-slate-900"
          >
            <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-blue-600">
              <MapPin className="h-6 w-6 text-white" aria-hidden="true" />
            </span>
            <span className="min-w-0 flex-1">
              <span className="block font-semibold text-slate-900 dark:text-white">{spotsCardTitle}</span>
              <span className="mt-0.5 block text-sm text-slate-700 dark:text-slate-300">{spotsCardText}</span>
            </span>
            <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
          </button>
        </div>
      )}

      {/* Core Stats Grid */}
      <div data-tour="stats" className={cn('grid grid-cols-2 gap-4 sm:grid-cols-3', introClass)} style={introDelay(200)}>
        {[
          { 
            icon: Clock, 
            label: t.dashboard.drivingHours, 
            value: `${totalHours}h ${totalMinutes}m`,
            color: 'emerald',
            bg: 'bg-emerald-50 dark:bg-emerald-950/40',
            text: 'text-emerald-600 dark:text-emerald-400'
          },
          { 
            icon: BookOpen, 
            label: t.dashboard.chapters, 
            value: `${visibleChapters.filter((ch) => ch.lessons.some((l) => userProgress.completedLessons.includes(l.id))).length}/${visibleChapters.length}`,
            color: 'blue',
            bg: 'bg-blue-50 dark:bg-blue-950/40',
            text: 'text-blue-600 dark:text-blue-400'
          },
          { 
            icon: Flame, 
            label: t.dashboard.streak, 
            value: userProgress.currentStreak,
            color: 'emerald',
            bg: 'bg-emerald-50 dark:bg-emerald-950/40',
            text: 'text-emerald-600 dark:text-emerald-400',
            disabled: userProgress.currentStreak === 0
          }
        ].map((stat, i) => (
          <div key={i} className={cn(
            'glass-card rounded-3xl p-5 shadow-sm transition-all hover:scale-[1.03]',
            stat.disabled ? 'opacity-50 grayscale' : ''
          )}>
            <div className="flex flex-col items-center gap-3 text-center">
              <div className={cn('flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm border border-black/5 dark:border-white/5', stat.bg, stat.text)}>
                <stat.icon className="h-6 w-6" />
              </div>
              <div>
                <p className="text-xs font-semibold text-muted mb-1">
                  {stat.label}
                </p>
                <p className="text-xl font-bold text-slate-900 dark:text-white tabular-nums">
                  {stat.value}
                </p>
              </div>
            </div>
          </div>
        ))}
      </div>
      
      {/* Driving Insights & Weekly Stats */}
      <div className={introClass} style={introDelay(300)}>
        <DrivingInsights onDirectLessonSelect={onDirectLessonSelect} />
      </div>

      {isUmschreibung && (
        <button
          onClick={() => onDirectLessonSelect('basics-0')}
          aria-label={t.dashboard.conversionQuickstart}
          className={cn('w-full rounded-3xl glass p-6 text-left shadow-sm transition-all hover:translate-y-[-2px] hover:shadow-md group', introClass)}
          style={introDelay(400)}
        >
          <div className="flex items-start gap-4">
            <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-emerald-100 dark:bg-emerald-900/40 group-hover:scale-110 transition-transform">
              <BadgeCheck className="h-8 w-8 text-emerald-700 dark:text-emerald-300" />
            </div>
            <div className="flex-1">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  {t.dashboard.conversionQuickstart}
                </h3>
                <div className="flex items-center gap-2">
                  {!proActive && (
                    <span className="inline-flex rounded-lg bg-blue-600 px-2.5 py-1 text-xs font-semibold text-white">
                      <span className="notranslate" translate="no">Pro</span>
                    </span>
                  )}
                  <span className="inline-flex rounded-lg bg-emerald-100 dark:bg-emerald-900/50 px-2.5 py-1 text-xs font-semibold text-emerald-700 dark:text-emerald-300 border border-emerald-500/20">
                    {t.dashboard.germanyFocus}
                  </span>
                </div>
              </div>
              <p className="mt-3 text-sm font-medium leading-relaxed text-slate-600 dark:text-slate-400">
                {t.dashboard.jumpToTraps}
              </p>
              <div className="mt-4 flex flex-wrap gap-2">
                {[
                  t.dashboard.pills.greenArrow,
                  t.dashboard.pills.shoulderCheck,
                  t.dashboard.pills.priority,
                  t.dashboard.pills.instantFail,
                ].map((pill) => (
                  <span
                    key={pill}
                    className="rounded-lg bg-surface-raised px-3 py-1.5 text-xs font-bold text-emerald-700 dark:text-emerald-300 border border-line shadow-sm"
                  >
                    {pill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </button>
      )}

      {/* Country Guide — shown only for Umschreibung users */}
      {isUmschreibung && (
        <button
          onClick={() => setShowCountryGuide(true)}
          className={cn('w-full rounded-3xl border border-blue-500/20 bg-blue-500/5 p-5 text-left transition-all hover:border-blue-500/40 hover:bg-blue-500/10 hover:translate-y-[-2px] group', introClass)}
          style={introDelay(450)}
        >
          <div className="flex items-center gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-blue-500/15 group-hover:scale-110 transition-transform">
              <Globe className="h-6 w-6 text-blue-500 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <h3 className="text-base font-bold text-slate-900 dark:text-white">
                {language === 'de' ? 'Umschreibungs-Guide nach Land' : 'Conversion Guide by Country'}
              </h3>
              <p className="text-xs text-slate-600 dark:text-slate-400 mt-0.5">
                {language === 'de'
                  ? 'Welche Tests brauchst du? Wähle dein Heimatland.'
                  : 'Which tests do you need? Select your home country.'}
              </p>
            </div>
            <ChevronRight className="h-5 w-5 text-blue-500 dark:text-blue-400 group-hover:translate-x-1 transition-transform shrink-0" />
          </div>
        </button>
      )}

      {/* Country Guide Modal */}
      {showCountryGuide && (
        <UmschreibungCountryGuide onClose={() => setShowCountryGuide(false)} />
      )}

      <div className={cn('grid grid-cols-1 gap-4 lg:grid-cols-2', introClass)} style={introDelay(500)}>
        {[
          {
            id: 'maneuvers',
            title: t.dashboard.maneuvers,
            desc: t.dashboard.maneuversDesc,
            icon: Zap,
            badge: t.dashboard.animations,
            color: 'blue',
            onClick: () => onNavigate('maneuvers')
          },
          {
            id: 'tech',
            title: t.dashboard.tech,
            desc: t.dashboard.techDesc,
            icon: Target,
            badge: t.dashboard.exam,
            color: 'amber',
            onClick: () => onDirectLessonSelect('basics-1a')
          },
          {
            id: 'review',
            title: t.dashboard.reviewPack,
            desc: t.dashboard.reviewDesc,
            icon: ClipboardCheck,
            badge: t.dashboard.pdfExport,
            color: 'blue',
            fullWidth: true,
            onClick: () => onNavigate('review')
          }
        ].map((card) => (
          <button
            key={card.id}
            onClick={card.onClick}
            className={cn(
              'group relative overflow-hidden rounded-3xl glass p-6 text-left transition-all hover:translate-y-[-2px] hover:shadow-xl active:scale-[0.99]',
              card.fullWidth && 'lg:col-span-2'
            )}
          >
            <div className="flex items-start gap-5">
              <div className={cn(
                'relative flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl transition-all duration-300 group-hover:scale-110',
                card.color === 'amber' ? 'bg-amber-50 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400' :
                'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400'
              )}>
                <card.icon className="h-7 w-7" />
                {card.id === 'review' && mistakesCount > 0 && (
                  <span className="absolute -right-1 -top-1 flex h-6 w-6 items-center justify-center rounded-full bg-red-500 text-xs font-bold text-white ring-2 ring-white dark:ring-slate-900">
                    {mistakesCount}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-1.5">
                  <p className="text-base sm:text-lg font-bold tracking-tight text-slate-900 dark:text-white leading-tight">
                    {card.title}
                  </p>
                  <span className={cn(
                    'rounded-lg px-2.5 py-1 text-xs font-semibold border',
                    card.color === 'amber' ? 'bg-amber-50/50 text-amber-600 border-amber-500/20' :
                    'bg-blue-50/50 text-blue-600 border-blue-500/20'
                  )}>
                    {card.badge}
                  </span>
                </div>
                <p className="text-sm font-medium leading-relaxed text-slate-500 dark:text-slate-400 line-clamp-2">
                  {card.desc}
                </p>
              </div>
              <div className="mt-1 h-8 w-8 flex items-center justify-center rounded-full bg-slate-100 dark:bg-slate-800 group-hover:bg-blue-500 group-hover:text-white transition-all">
                <ChevronRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </div>
            </div>
          </button>
        ))}
      </div>

      <div data-tour="special-drives" className={cn('rounded-3xl glass p-8', introClass)} style={introDelay(600)}>
        <div className="mb-6">
          <h3 className="text-xl font-bold tracking-tight text-slate-900 dark:text-white">
            {isUmschreibung ? t.dashboard.practiceCheck : t.dashboard.specialDrives}
          </h3>
          <p className="text-xs font-semibold text-muted mt-1">
            {isUmschreibung ? t.dashboard.focusThemes : t.dashboard.mandatoryHours}
          </p>
        </div>

        {isUmschreibung ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            {[
              { icon: Eye, ...t.dashboard.conversionChecks[0] },
              { icon: TrafficCone, ...t.dashboard.conversionChecks[1] },
              { icon: ClipboardList, ...t.dashboard.conversionChecks[2] },
            ].map((item) => (
              <div key={item.title} className="rounded-2xl glass-card p-5 transition-all hover:scale-[1.02]">
                <div className="flex items-center gap-3 mb-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/50 dark:bg-slate-800/50 shadow-sm">
                    <item.icon className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                  </div>
                  <p className="text-sm font-bold text-slate-800 dark:text-slate-200 leading-tight">{item.title}</p>
                </div>
                <p className="text-xs font-medium text-slate-500 dark:text-slate-400 leading-relaxed">{item.text}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="space-y-6">
            {[
              { key: 'ueberland', label: t.dashboard.specialDriveTypes.ueberland, required: '5×45', icon: Target },
              { key: 'autobahn', label: t.dashboard.specialDriveTypes.autobahn, required: '4×45', icon: Zap },
              { key: 'nacht', label: t.dashboard.specialDriveTypes.nacht, required: '3×45', icon: Clock },
            ].map((item) => (
              <div key={item.key}>
                <div className="flex items-center justify-between text-xs mb-2.5">
                  <div className="flex items-center gap-2.5">
                    <div className="h-7 w-7 flex items-center justify-center rounded-lg bg-slate-100 dark:bg-slate-800 text-slate-500">
                      <item.icon className="h-4 w-4" />
                    </div>
                    <span className="font-semibold text-slate-600 dark:text-slate-300">{item.label}</span>
                  </div>
                  <span className="font-mono font-bold text-blue-600 dark:text-blue-400 bg-blue-50 dark:bg-blue-900/30 px-2 py-1 rounded-lg">
                    {Math.floor(userProgress.specialDrivingMinutes[item.key as keyof typeof userProgress.specialDrivingMinutes] / 45)}/{item.required.split('×')[0]} {t.dashboard.hoursSuffix}
                  </span>
                </div>
                <div className="h-2.5 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900/50 p-0.5 border border-black/5 dark:border-white/5">
                  <div
                    className={cn(
                      'h-full rounded-full transition-all duration-500',
                      specialProgress[item.key as keyof typeof specialProgress] >= 100 
                        ? 'bg-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.4)]' 
                        : 'bg-blue-600'
                    )}
                    style={{ width: `${specialProgress[item.key as keyof typeof specialProgress]}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className={cn('space-y-6', introClass)} style={introDelay(700)}>
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-semibold text-muted">
            {t.dashboard.continueLearning}
          </h3>
          <button
            onClick={() => onNavigate('curriculum')}
            className="group flex items-center gap-1.5 text-xs font-bold text-blue-600 hover:text-blue-700 dark:text-blue-400 transition-colors"
          >
            {t.dashboard.viewAll}
            <ChevronRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
          </button>
        </div>

        <div className="grid grid-cols-1 gap-4">
          {visibleChapters.slice(0, 3).map((chapter) => {
            const chapterCompleted = chapter.lessons.filter((l) => userProgress.completedLessons.includes(l.id)).length;
            const chapterProgress = chapter.lessons.length > 0
              ? Math.round((chapterCompleted / chapter.lessons.length) * 100)
              : 0;

            const Icon = chapter.id === 'chapter-1' ? Car :
                         chapter.id === 'chapter-2' ? Target :
                         chapter.id === 'chapter-3' ? Zap :
                         chapter.id === 'chapter-4' ? BookOpen : Flame;

            const chapterTitle = language === 'de' ? chapter.titleDe : chapter.titleEn;

            return (
              <button
                key={chapter.id}
                onClick={() => onNavigate('curriculum')}
                aria-label={`${chapterTitle}: Fortschritt ${chapterProgress}%`}
                className="group flex w-full items-center gap-5 rounded-3xl glass p-5 text-left transition-all hover:scale-[1.02] active:scale-[0.99] hover:shadow-xl"
              >
                <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-slate-50 dark:bg-slate-900 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300 shadow-inner">
                  <Icon className="h-7 w-7" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="text-sm sm:text-base font-bold tracking-tight text-slate-900 dark:text-white mb-1.5 leading-tight">
                    {chapterTitle}
                  </h4>
                  <div className="flex items-center gap-4">
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-slate-100 dark:bg-slate-900 shadow-inner">
                      <div className="h-full rounded-full bg-blue-600 transition-all duration-500" style={{ width: `${chapterProgress}%` }} />
                    </div>
                    <span className="text-xs font-bold font-mono text-blue-600 dark:text-blue-400 min-w-[3ch]">{chapterProgress}%</span>
                  </div>
                </div>
                <div className="h-10 w-10 flex items-center justify-center rounded-full bg-slate-50 dark:bg-slate-900 group-hover:bg-blue-500/10 transition-colors">
                  <ChevronRight className="h-5 w-5 text-slate-300 group-hover:text-blue-500 transition-transform group-hover:translate-x-1" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      <div className={cn('rounded-3xl bg-brand-surface p-8 text-white shadow-lg shadow-blue-900/20 relative overflow-hidden', introClass)} style={introDelay(800)}>
        <div className="relative z-10 flex items-start gap-6">
          <div className="flex h-14 w-14 shrink-0 items-center justify-center rounded-2xl bg-white/15 backdrop-blur-md border border-white/20 shadow-lg">
            <Target className="h-8 w-8 text-white" />
          </div>
          <div>
            <h4 className="text-xl font-bold tracking-tight mb-2">
              {t.dashboard.proTip}
            </h4>
            <p className="text-sm font-medium leading-relaxed text-blue-100/90">
              {isUmschreibung ? t.dashboard.tips.conversion : t.dashboard.tips.regular}
            </p>
          </div>
        </div>
      </div>

      {/* Footer Status: Cloud Sync */}
      <div className={cn('mt-16 flex flex-col items-center gap-6', introClass)} style={introDelay(900)}>
        <button
          onClick={() => {
            if (authStatus !== 'signed_in') {
              onOpenAuth?.();
            }
          }}
          aria-label={t.dashboard.accountSettings}
          className={cn(
            'flex items-center gap-3 rounded-full px-6 py-3 text-xs font-semibold transition-all border shadow-sm hover:scale-105 active:scale-95',
            authStatus === 'signed_in' 
              ? 'bg-emerald-50/50 text-emerald-700 border-emerald-500/20 dark:bg-emerald-900/10 dark:text-emerald-400' 
              : 'bg-white/50 text-slate-500 border-slate-200 dark:bg-slate-900/50 dark:border-slate-800'
          )}
        >
          {authStatus === 'signed_in' ? (
            <>
              <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <Cloud className="h-4 w-4" />
              {t.dashboard.cloudSyncActive}
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4" />
              {t.dashboard.signInForSync}
            </>
          )}
        </button>
        <div className="text-center">
          <p className="text-xs font-semibold text-slate-300 dark:text-slate-600">
            DriveDE v{packageJson.version} • OTA Verified
          </p>
        </div>
      </div>

    </div>
  );
}
