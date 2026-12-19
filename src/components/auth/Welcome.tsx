/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { useState, useEffect, useMemo, useRef, lazy, Suspense } from 'react';
import {
  Car, BadgeCheck, Zap, Shield,
  Menu, X, ArrowRight, Play, CheckCircle2, Cog,
  ChevronDown, Check, MapPin, Award,
  Globe, ShieldCheck, Coins, Clock, Lock } from 'lucide-react';
import { motion } from 'framer-motion';
import toast from 'react-hot-toast';
import { useAppStore } from '../../store/useAppStore';
import { cn } from '../../utils/cn';
import { TRANSLATIONS } from '../../data/translations';
import { ContactForm } from '../common/ContactForm';
import { Logo } from '../common/Logo';
import { PlanPickerScreen } from './PlanPickerScreen';
import { startCheckout, setPendingPurchase, clearPendingPurchase, consumePendingPurchase } from '../../services/checkout';
import { TestimonialsSection } from './TestimonialsSection';
import { LeadCaptureSection } from './LeadCaptureSection';
import { PwaInstallHint } from '../common/PwaInstallHint';
import { PhoneFrame, MonitorFrame } from '../common/DeviceFrames';
import { LegalPage } from '../legal/LegalPage';
import type { LegalPageType } from '../../types';
import { trackFunnel } from '../../services/AnalyticsService';
import { signInAnonymously } from '../../services/auth';
import { isSupabaseConfigured } from '../../lib/supabase';
import { readDeviceTrial, recordDeviceTrial, isDeviceTrialExpired } from '../../utils/deviceTrial';
import { TrainerTiles } from './TrainerTiles';
import type { Rung } from './TrainerLadder';

// Loaded on demand so the landing chunk does not carry the trainer until someone taps it.
const PublicTrainer = lazy(() => import('./PublicTrainer').then((m) => ({ default: m.PublicTrainer })));

export function Welcome() {
  const {
    language, setLanguage, setHasVisited, licenseType,
    authStatus, userProgress, setExamDate, setAuthState, startFreeTrial, adoptTrial
  } = useAppStore();
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [showDemo, setShowDemo] = useState(false);
  const [demoEnded, setDemoEnded] = useState(false);
  // DRI-44/45: the public trainer ladder, playable before any signup; the value is the rung to open on
  const [trainerRung, setTrainerRung] = useState<Rung | null>(null);
  const showTrainer = trainerRung !== null;
  const demoVideoRef = useRef<HTMLVideoElement>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(null);
  const [showPlanPicker, setShowPlanPicker] = useState(false);
  const [selectedPlanForPicker, setSelectedPlanForPicker] = useState<'30-days' | '90-days' | 'lifetime'>('90-days');
  const [pickerInitialStep, setPickerInitialStep] = useState<'plan' | 'signup'>('plan');
  const [pickerInitialIsExistingUser, setPickerInitialIsExistingUser] = useState(false);
  // Set when a free CTA opened the form because this device's trial is already used up
  const [pickerNotice, setPickerNotice] = useState<'deviceTrialUsed' | undefined>(undefined);
  const [legalPage, setLegalPage] = useState<LegalPageType | null>(null);
  // Set when the user arrived from a pricing CTA — they intend to buy that tier now
  const [purchaseIntent, setPurchaseIntent] = useState<'30-days' | '90-days' | 'lifetime' | null>(null);
  
  const t = TRANSLATIONS[language];
  const isDe = language === 'de';

  // A signed-in user always sees "Back to Dashboard" (they'll hit LicenseSelector if no path chosen).
  const isReturningUser = (authStatus === 'signed_in') ||
    (licenseType !== null && (userProgress.completedLessons.length > 0 || userProgress.drivingSessions.length > 0));

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Demo modal: Escape closes, body scroll locks while open
  useEffect(() => {
    if (!showDemo) {
      setDemoEnded(false);
      return;
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setShowDemo(false);
    };
    window.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [showDemo]);

  // The step defaults to 'signup', not 'plan'. Every caller that passes nothing is a
  // free CTA ("Jetzt kostenlos starten", the trainer's account door, the locked tile),
  // and opening those on the Pro price list is what the funnel died on: between 11 and
  // 22 Sep nine visitors reached this point and none created an account. Callers that
  // genuinely sell a tier pass 'plan' or 'signup' with intent 'buy' explicitly.
  const handleStart = (
    plan?: '30-days' | '90-days' | 'lifetime',
    step: 'plan' | 'signup' = 'signup',
    isExistingUser = false,
    intent: 'trial' | 'buy' = 'trial'
  ) => {
    if (isReturningUser) {
      setHasVisited(true);
      return;
    }
    if (plan) {
      setSelectedPlanForPicker(plan);
    }
    const buying = intent === 'buy' && plan ? plan : null;
    setPurchaseIntent(buying);
    // Also park it in sessionStorage: Google sign-in reloads the whole page,
    // which would otherwise wipe the intent before checkout can start.
    if (buying) setPendingPurchase(buying); else clearPendingPurchase();
    setPickerInitialStep(step);
    setPickerInitialIsExistingUser(isExistingUser);
    setPickerNotice(undefined);
    setShowPlanPicker(true);
    // Give the overlay a history entry so the browser Back button closes it
    // instead of leaving the site (DRI-14 review feedback).
    window.history.pushState({ planPicker: true }, '', '#plan');
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // DRI-60: a free CTA opens the app itself. The account is created silently with
  // Supabase anonymous sign-in, the seven-day trial starts on it, and the email is
  // asked for later in the Account page, once there is progress worth keeping.
  // Between 11 and 22 Sep, 9 of 98 visitors asked for an account and none finished
  // the form. If anonymous sign-in is unavailable, the form is the fallback.
  //
  // One trial per device: a marker outside the store remembers that the trial has
  // run here. Still running, a new anonymous account continues it; over, the free
  // CTA opens the account form with a note instead of another anonymous account.
  const startAnonymous = async (from: string) => {
    if (isReturningUser) { setHasVisited(true); return; }
    setMobileMenuOpen(false);
    const deviceTrial = readDeviceTrial();
    if (isDeviceTrialExpired(deviceTrial)) {
      trackFunnel('anonymous_blocked', { from });
      handleStart();
      setPickerNotice('deviceTrialUsed');
      return;
    }
    trackFunnel('anonymous_start', { from, resumed: !!deviceTrial });
    const beginTrial = () => {
      if (deviceTrial) adoptTrial({ trialStartedAt: deviceTrial.startedAt, trialEndsAt: deviceTrial.endsAt });
      else startFreeTrial('90-days');
      recordDeviceTrial(useAppStore.getState());
      setHasVisited(true);
    };
    if (!isSupabaseConfigured) {
      // Local or offline build: mirror the form's simulated confirmation.
      setAuthState(null, 'signed_in', null, `local-anon-${Date.now()}`, true);
      beginTrial();
      return;
    }
    const result = await signInAnonymously();
    if (result.error) {
      console.warn('[Welcome] Anonymous sign-in unavailable, opening the account form:', result.error.message);
      handleStart();
      return;
    }
    beginTrial();
  };

  useEffect(() => {
    const onPopState = () => setShowPlanPicker(false);
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, []);

  // DRI-57: videos, link in bio and the share card deep-link straight into the trainer.
  useEffect(() => {
    const which = new URLSearchParams(window.location.search).get('trainer');
    if (!which) return;
    const rung: Rung = which === 'roundabout' || which === 'kreisverkehr' || which === '2' ? 2 : 1;
    trackFunnel('try_click', { trainer: rung === 2 ? 'roundabout' : 'vorfahrt', from: 'deeplink', rung });
    setTrainerRung(rung);
  }, []);

  // Public addresses for the legal pages (?legal=privacy, ?legal=terms, ...). Google's
  // sign-in screen links to them from the OAuth branding, so they must open the page.
  useEffect(() => {
    const which = new URLSearchParams(window.location.search).get('legal');
    const pages: LegalPageType[] = ['privacy', 'terms', 'gdpr', 'impressum', 'disclaimer'];
    if (which && (pages as string[]).includes(which)) setLegalPage(which as LegalPageType);
  }, []);

  const closePlanPicker = () => {
    setShowPlanPicker(false);
    if (window.location.hash === '#plan') window.history.back();
  };

  const handleSignInClick = () => {
    handleStart('90-days', 'signup', true);
  };

  const handlePlanPickerComplete = async () => {
    // Someone who clicked a pricing CTA meant to buy, not to start a trial.
    // The trial is started regardless, so abandoning Stripe still leaves them
    // with the full 7 days rather than nothing.
    const tier = purchaseIntent ?? consumePendingPurchase();
    if (tier) {
      clearPendingPurchase();
      const result = await startCheckout(tier, language);
      if (result.ok) return; // browser is navigating to Stripe
      console.warn('[Welcome] Direct checkout unavailable, entering app on trial:', result.reason);
      toast.error(
        language === 'de'
          ? 'Die Zahlung konnte nicht gestartet werden. Du nutzt jetzt die kostenlose Testversion. Den Kauf kannst du jederzeit im Konto abschließen.'
          : 'Checkout could not start. You are on the free trial for now. You can complete the purchase anytime from your Account.',
        { duration: 10000, position: 'top-center' }
      );
    }
    setHasVisited(true);
  };

  // DRI-45: "Preise" next to a free trainer button read as a paywall; the nav now names what is free.
  const navLinks = useMemo(() => [
    { name: isDe ? 'Trainer' : 'Trainers', href: '#trainers' },
    { name: isDe ? 'So funktioniert\'s' : 'How It Works', href: '#how-it-works' },
    { name: isDe ? 'Preise' : 'Pricing', href: '#pricing' },
    { name: 'FAQ', href: '#faq' },
  ], [isDe]);

  const handleNavLinkClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    e.preventDefault();
    setMobileMenuOpen(false);
    
    if (href === '#') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } else {
      const element = document.querySelector(href);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
      }
    }
  };

  const faqs = [
    {
      q: isDe ? 'Wie hilft mir DriveDE, Geld zu sparen?' : 'How does DriveDE help me save money?',
      a: isDe
        ? 'Eine Fahrstunde kostet in Deutschland 70 bis 115 Euro. Wenn du Situationen wie Einparken oder Rechts vor links vorher übst und jede Fahrstunde danach kurz nachbereitest, verbringst du weniger bezahlte Zeit im Auto mit Dingen, die du auch zu Hause lernen kannst.'
        : 'A driving lesson in Germany costs 70 to 115 euros. If you rehearse situations like parking or right before left beforehand, and spend a few minutes reviewing each lesson afterwards, you spend less paid time in the car on things you could learn at home.'
    },
    {
      q: isDe ? 'Ersetzt DriveDE meine Fahrschule?' : 'Does DriveDE replace my driving school?',
      a: isDe 
        ? 'Nein. Fahren lernst du im Auto, bei deinem Fahrlehrer. DriveDE ist für die Zeit dazwischen: Situationen vorher üben, die Fahrstunde danach nachbereiten und sehen, woran du noch arbeiten musst.' 
        : 'No, DriveDE is the ideal companion app for your practical driving lessons. It tracks your drives via GPS, provides AI debriefings, and systematically prepares you to pass your exam.'
    },
    {
      q: isDe ? 'Funktioniert DriveDE auch für die Umschreibung?' : 'Does DriveDE work for foreign license conversion (Umschreibung)?',
      a: isDe 
        ? 'Ja. Für die Umschreibung gibt es einen eigenen Lernweg, zugeschnitten auf alle, die schon einen ausländischen Führerschein haben.' 
        : 'Yes! DriveDE features a dedicated Umschreibung mode tailored specifically for foreign license holders converting to a German driving license.'
    },
    {
      q: isDe ? 'Wie funktioniert das GPS-Fahrtenbuch?' : 'How does the GPS driving log work?',
      a: isDe 
        ? 'Du tippst vor der Fahrstunde auf "Start" und legst das Handy weg. DriveDE zeichnet Route und Fahrzeit im Hintergrund auf. Die Fehler trägst du nach der Fahrt ein, wenn der Motor aus ist, und wertest sie in der Analyse aus. Während der Fahrt wird das Handy nicht bedient, das verbietet § 23 StVO.'
        : 'You tap "Start" before the lesson and put the phone away. DriveDE records route and driving time in the background. You enter the mistakes after the drive with the engine off and review them in the analysis. The phone is never operated while driving, German law (§ 23 StVO) forbids it.'
    },
    {
      q: isDe ? 'Welche Situationen kommen in der praktischen Prüfung dran?' : 'Which situations come up in the practical test?',
      a: isDe
        ? 'Die praktische Prüfung besteht aus festen Fahraufgaben: Vorfahrt, Kreisverkehr, Abbiegen, Spurwechsel, Fußgängerüberwege, Bahnübergänge und die Grundfahraufgaben. Für jede Situation haben wir aufgeschrieben, worauf der Prüfer achtet, in welcher Reihenfolge du handelst und welche Fehler Kandidaten dabei machen. In der App übst du sie in der Prüfungssimulation.'
        : 'The practical test consists of fixed driving tasks: right of way, roundabouts, turning, lane changes, pedestrian crossings, railway crossings and the basic manoeuvres. For each situation we have written down what the examiner watches for, the order you act in and the mistakes candidates make. In the app you practise them in the exam simulation.',
      link: { href: isDe ? '/pruefung/' : '/exam/', label: isDe ? 'Alle Prüfungssituationen ansehen' : 'See all exam situations' },
    },
    {
      q: isDe ? 'Welche Führerscheinklassen werden unterstützt?' : 'Which license classes are supported?',
      a: isDe 
        ? 'Klasse B mit Schaltgetriebe und Automatik, B197 und die Umschreibung eines ausländischen Führerscheins.' 
        : 'We support Class B (Manual & Automatic), B197, and Foreign License Conversion (Umschreibung).'
    }
  ];

  // Every paid pass unlocks the identical feature set — the tiers differ only in
  // how long that access lasts. Keep this list single-sourced so the pricing
  // table can never drift from what the app actually gates.
  const proFeatures = [
    isDe ? 'GPS-Fahrtenbuch ohne Limit' : 'Unlimited GPS Live Driving Tracker',
    isDe ? 'Fehlerprotokoll nach jeder Fahrstunde' : 'One-tap mistake log after each lesson',
    isDe ? 'KI-Fahrlehrer Auswertungen' : 'AI Instructor Debriefings',
    isDe ? 'Animierte Manöver-Anleitungen (Einparken, Autobahn)' : 'Animated maneuver guides (Einparken, Autobahn)',
    isDe ? 'Prüfungsreife-Anzeige & Fehleranalyse' : 'Exam Readiness Score & Mistake Analysis',
    isDe ? 'Fahrlehrer PDF Berichtsexport' : 'Fahrlehrer PDF Report Exports',
    isDe ? 'Kostenrechner und Gefahrenstellen' : 'Budget Estimator & Mistake Hotspots',
    isDe ? 'Vollständiger Theorie-Lehrplan' : 'Full Theory Curriculum',
  ];

  return (
    <div className="relative min-h-screen w-full bg-white selection:bg-blue-500/30 text-slate-900">
      {/* Plan Picker Overlay — shown after "Get Started" click */}
      {showPlanPicker && (
        <div className="fixed inset-0 z-[100] animate-fade-in overflow-hidden">
          <PlanPickerScreen 
            initialPlan={selectedPlanForPicker} 
            initialStep={pickerInitialStep}
            initialIsExistingUser={pickerInitialIsExistingUser}
            intent={purchaseIntent ? 'buy' : 'trial'}
            notice={pickerNotice}
            onComplete={handlePlanPickerComplete}
            onCancel={closePlanPicker} 
          />
        </div>
      )}
      {/* Navigation */}
      <nav className={cn(
        'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
        scrolled ? 'bg-white/90 backdrop-blur-md py-3 shadow-sm border-b border-slate-200' : 'bg-transparent py-6'
      )}>
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6">
          <button 
            onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
            className="flex items-center gap-2 transition hover:opacity-80 active:scale-95"
          >
            <Logo className="h-10 w-10 select-none drop-shadow-[0_4px_8px_rgba(59,130,246,0.3)]" />
            <span className="text-xl font-bold tracking-tighter text-slate-900">
              Drive<span className="text-blue-500">DE</span>
            </span>
          </button>

          {/* Desktop Nav */}
          <div className="hidden items-center gap-8 md:flex">
            {navLinks.map((link) => (
              <a 
                key={link.name} 
                href={link.href}
                onClick={(e) => handleNavLinkClick(e, link.href)}
                className="text-sm font-semibold text-slate-600 transition hover:text-slate-900"
              >
                {link.name}
              </a>
            ))}
            {isReturningUser ? (
              <button 
                onClick={() => handleStart()}
                className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-500 active:scale-95 shadow-md"
              >
                {t.common.backToDashboard}
              </button>
            ) : (
              <div className="flex items-center gap-3">
                <button 
                  onClick={handleSignInClick}
                  className="px-3.5 py-2 text-xs sm:text-sm font-bold text-slate-600 hover:text-slate-900 transition"
                >
                  {isDe ? 'Anmelden' : 'Sign In'}
                </button>
                <button
                  onClick={() => void startAnonymous('header')}
                  data-testid="welcome-start-btn"
                  className="rounded-full bg-blue-600 px-6 py-2.5 text-sm font-bold text-white transition hover:bg-blue-700 active:scale-95 shadow-md"
                >
                  {t.common.startNow}
                </button>
              </div>
            )}

            {/* Language Switcher Desktop */}
            <div className="flex items-center gap-1 ml-2 border-l border-slate-200 pl-4">
              <button onClick={() => setLanguage('de')} className={cn('px-2.5 py-1 text-xs font-bold rounded-lg transition-all', language === 'de' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-900')}>DE</button>
              <button onClick={() => setLanguage('en')} className={cn('px-2.5 py-1 text-xs font-bold rounded-lg transition-all', language === 'en' ? 'bg-blue-600 text-white shadow-md' : 'text-slate-500 hover:text-slate-900')}>EN</button>
            </div>
          </div>

          <button
            className="text-slate-900 md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={isDe ? 'Menü' : 'Menu'}
            aria-expanded={mobileMenuOpen}
            data-testid="mobile-menu-toggle"
          >
            {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
          </button>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div className="absolute top-full left-0 right-0 bg-white p-6 shadow-2xl md:hidden border-b border-slate-200">
            <div className="flex flex-col gap-5">
              {navLinks.map((link) => (
                <a key={link.name} href={link.href} onClick={(e) => handleNavLinkClick(e, link.href)} className="text-lg font-bold text-slate-900">{link.name}</a>
              ))}
              <div className="flex items-center gap-2 border-t border-slate-200 pt-4">
                <span className="text-xs font-bold text-slate-500">Language:</span>
                <button onClick={() => setLanguage('de')} className={cn('px-3 py-1 text-xs font-bold rounded-lg', language === 'de' ? 'bg-blue-600 text-white' : 'text-slate-500')}>DE</button>
                <button onClick={() => setLanguage('en')} className={cn('px-3 py-1 text-xs font-bold rounded-lg', language === 'en' ? 'bg-blue-600 text-white' : 'text-slate-500')}>EN</button>
              </div>
              {isReturningUser ? (
                <button onClick={() => handleStart()} className="rounded-xl bg-blue-600 py-3.5 text-lg font-bold text-white">
                  {t.common.backToDashboard}
                </button>
              ) : (
                <div className="flex flex-col gap-3">
                  <button onClick={handleSignInClick} className="rounded-xl bg-slate-900 py-3 text-base font-bold text-white">
                    {isDe ? 'Anmelden' : 'Sign In'}
                  </button>
                  <button onClick={() => void startAnonymous('menu')} className="rounded-xl bg-blue-600 py-3.5 text-lg font-bold text-white">
                    {t.common.startNow}
                  </button>
                </div>
              )}
            </div>
          </div>
        )}
      </nav>

      {/* Hero Section */}
      <main className="relative z-10 mx-auto flex min-h-screen max-w-7xl flex-col items-center justify-center px-6 pt-28 text-center pb-16">
        <div className="animate-in fade-in slide-in-from-bottom-10 duration-1000 max-w-4xl">
          {/* The Pro-trial badge used to sit here; it put pricing into the first screen.
              It now lives with the pricing section further down. */}
          <h1 className="mt-6 text-[2.35rem] font-bold tracking-tight text-slate-900 sm:text-6xl md:text-7xl leading-[1.08]">
            {t.welcome.hero.titlePrefix}
            <span className="block mt-2 text-blue-600">
              {t.welcome.hero.titleHighlight}
            </span>
          </h1>

          <p className="mx-auto mt-6 max-w-2xl text-lg text-slate-600 sm:text-xl font-normal leading-relaxed">
            {t.welcome.hero.subtitle}
          </p>

          {isReturningUser ? (
            <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
              <button
                onClick={() => handleStart()}
                data-testid="welcome-start-btn"
                className="group flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-8 py-5 text-lg font-bold text-white shadow-lg shadow-slate-900/10 transition hover:bg-blue-500 hover:scale-105 active:scale-95"
              >
                {t.common.backToDashboard}
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
          ) : (
            <>
              {/* One primary action: try the trainer with no account (DRI-43/44). */}
              <div className="mt-10 flex flex-col gap-4 sm:flex-row sm:justify-center">
                <button
                  onClick={() => { trackFunnel('try_click', { trainer: 'vorfahrt', from: 'hero' }); setTrainerRung(1); }}
                  data-testid="welcome-try-btn"
                  className="group flex items-center justify-center gap-2 rounded-2xl bg-blue-600 px-8 py-5 text-lg font-bold text-white shadow-lg shadow-slate-900/10 transition hover:bg-blue-500 hover:scale-105 active:scale-95"
                >
                  {t.common.tryTrainer}
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </button>
                <button
                  onClick={() => setShowDemo(true)}
                  className="flex items-center justify-center gap-2 rounded-2xl bg-white px-8 py-5 text-lg font-bold text-slate-900 transition hover:bg-slate-50 border border-slate-200 shadow-sm"
                >
                  <Play className="h-5 w-5 text-blue-600" />
                  {t.common.watchDemo}
                </button>
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-500">{t.common.trainerTrust}</p>
              {/* Price stated up front (feedback 26 Sep), but as a line, not a gate: the
                  old price-first signup screen lost every signup (DRI-59). */}
              <p className="mt-1 text-sm text-slate-500" data-testid="hero-price-note">
                {t.welcome.hero.priceNote}{' '}
                <a href="#pricing" className="font-semibold text-blue-600 hover:underline">{t.welcome.hero.priceLink}</a>
              </p>
              {/* Account creation lives in the header ("Jetzt kostenlos starten" / "Anmelden");
                  the hero keeps a single action on purpose. */}
            </>
          )}

          {/* Trust strip — only claims that are verifiably true */}
          <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-slate-500 text-sm font-medium">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-slate-500" />
              {isDe ? '100% DSGVO-konform' : '100% GDPR compliant'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-slate-500" />
              {isDe ? 'Entwickelt in Hamburg' : 'Built in Hamburg'}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Globe className="h-4 w-4 text-slate-500" />
              {isDe ? 'Deutsch & Englisch' : 'German & English'}
            </span>
          </div>
        </div>

        {/* Real app screenshots — the actual product, not a mockup.
            Desktop gets the dashboard in a browser frame; phones get the
            mobile app view in a phone frame (a scaled desktop shot would be
            unreadable at 390px). */}
        <div className="relative mt-16 mb-10 hidden w-full max-w-5xl px-8 sm:block">
          {/* Desktop in a monitor */}
          <MonitorFrame>
            <img
              src={isDe ? '/screenshots/app-dashboard-de.webp' : '/screenshots/app-dashboard-en.webp'}
              alt={isDe ? 'DriveDE Dashboard mit Prüfungsreife-Anzeige und Wochen-Analyse' : 'DriveDE dashboard with exam readiness score and weekly analysis'}
              className="w-full"
              width="1600"
              height="1059"
              loading="eager"
              decoding="async"
            />
          </MonitorFrame>
          {/* Phone overlapping the corner — same app, same state, on mobile */}
          <PhoneFrame className="absolute -bottom-6 right-0 w-[170px] rotate-3 md:-right-4 md:w-[200px]">
            <img
              src={isDe ? '/screenshots/app-mobile-de.webp' : '/screenshots/app-mobile-en.webp'}
              alt={isDe ? 'DriveDE App auf dem Smartphone' : 'DriveDE app on a phone'}
              className="w-full"
              width="680"
              height="1472"
              loading="eager"
              decoding="async"
            />
          </PhoneFrame>
        </div>
        {/* DRI-45: on phones the trainer tiles are the product shot; the framed screenshot
            pushed them a full screen further down, so it is desktop-only now. */}
      </main>

      {/* DRI-45: show before explaining. The trainers sit right under the hero. */}
      <TrainerTiles
        language={language}
        onOpen={(rung, trainer) => { trackFunnel('try_click', { trainer, from: 'tiles', rung }); setTrainerRung(rung); }}
        onLockedAccount={() => void startAnonymous('tile_locked')}
      />

      {/* 💡 The problem in three bullets (DRI-45: the old two-column cost argument cut by more than half) */}
      <section id="problem-solution" className="relative z-10 bg-slate-50 px-6 py-20 border-t border-slate-100">
        <div className="mx-auto max-w-5xl">
          <div className="text-center mb-10">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-5xl leading-tight">
              {isDe ? 'Warum die praktische Prüfung so teuer wird' : 'Why the practical exam gets so expensive'}
            </h2>
          </div>
          <ul className="grid grid-cols-1 gap-4 md:grid-cols-3" data-testid="problem-bullets">
            <li className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <Coins className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
              <div>
                <p className="font-bold text-slate-900">{isDe ? 'Bis zu 95 Euro pro Fahrstunde' : 'Up to 95 euros per lesson'}</p>
                <p className="mt-1 text-sm text-slate-600">{isDe ? 'Die meisten brauchen 35 bis 45. Jede Stunde, in die du vorbereitet gehst, bringt mehr.' : 'Most people need 35 to 45. Every lesson you arrive prepared for counts double.'}</p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <Clock className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
              <div>
                <p className="font-bold text-slate-900">{isDe ? 'Etwa jeder Dritte fällt durch' : 'About one in three fails'}</p>
                <p className="mt-1 text-sm text-slate-600">{isDe ? 'Ein Fehlversuch kostet rund 600 Euro für Pflichtstunden und Gebühren.' : 'A failed attempt costs about 600 euros in mandatory lessons and fees.'}</p>
              </div>
            </li>
            <li className="flex items-start gap-3 rounded-2xl border border-slate-200 bg-white p-5">
              <Shield className="mt-0.5 h-5 w-5 shrink-0 text-blue-600" />
              <div>
                <p className="font-bold text-slate-900">{isDe ? 'Es ist fast nie das Fahren' : 'It is almost never the driving'}</p>
                <p className="mt-1 text-sm text-slate-600">{isDe ? 'Rechts vor links, Schulterblick, Tempo. Genau das üben die Trainer, bevor es Geld kostet.' : 'Right before left, shoulder check, speed. The trainers drill exactly that before it costs money.'}</p>
              </div>
            </li>
          </ul>
          <p className="mt-8 text-center text-sm text-slate-500">
            {isDe
              ? 'Theorie-Apps enden bei der Theorieprüfung. DriveDE übt den Teil danach.'
              : 'Theory apps stop at the theory exam. DriveDE trains the part after it.'}
          </p>
        </div>
      </section>

      {/* 🌍 Expat / Umschreibung Social Proof (DRI-5) */}
      <TestimonialsSection />

      {/* 🚀 How It Works Section */}
      <section id="how-it-works" className="relative z-10 bg-slate-50 px-6 py-24 border-t border-slate-100">
        <div className="mx-auto max-w-7xl">
          <div className="mb-16 text-center">
            <p className="text-sm font-semibold text-blue-600">
              {isDe ? 'Einfacher Ablauf in 3 Schritten' : 'A simple 3-step process'}
            </p>
            <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-5xl">{isDe ? 'So funktioniert DriveDE' : 'How DriveDE Works'}</h2>
            <p className="mt-4 text-slate-500 max-w-2xl mx-auto">
              {isDe 
                ? 'Von der ersten Fahrstunde bis zum Führerschein.'
                : 'From your very first Fahrstunde to receiving your official Führerschein.'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
            {[
              {
                title: isDe ? 'Fahrstunden aufzeichnen' : 'Track Driving Lessons',
                desc: isDe 
                  ? 'Vor der Fahrstunde auf Start tippen, Handy weglegen. GPS zeichnet die Route im Hintergrund auf, die Fehler trägst du nach der Fahrt ein.'
                  : 'Tap Start before the lesson, then put the phone away. GPS records the route in the background; you enter the mistakes after the drive.',
                icon: MapPin
              },
              {
                title: isDe ? 'KI-Fehleranalyse & Trainer' : 'AI Mistake Debriefings',
                desc: isDe 
                  ? 'Nach der Fahrstunde siehst du die Auswertung und übst die Situationen, die nicht saßen, im Trainer.'
                  : 'Review the post-drive briefing, then practise what went wrong (Einparken, right of way) in the trainers before your next lesson.',
                icon: Zap
              },
              {
                title: isDe ? 'Prüfung sicher bestehen' : 'Pass Your Fahrprüfung',
                desc: isDe 
                  ? 'Du siehst, wie deine Prüfungsreife steigt, und weißt vor dem Termin, wo du stehst.'
                  : 'Monitor your Exam Readiness Gauge until you hit 100% confidence and get your license.',
                icon: Award
              }
            ].map((s, i) => (
              <div key={i} className="relative rounded-3xl border border-slate-200 bg-white shadow-sm p-8 text-left transition hover:border-slate-300 hover:scale-[1.02]">
                <div className={'mb-6 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-blue-600 text-white shadow-md'}>
                  <s.icon className="h-7 w-7" />
                </div>
                <h3 className="mb-3 text-xl font-bold text-slate-900">{s.title}</h3>
                <p className="text-slate-500 leading-relaxed text-sm">{s.desc}</p>
              </div>
            ))}
          </div>

          {/* Mid-Page CTA (DRI-6) */}
          <div className="mt-14 text-center">
            <button
              onClick={() => void startAnonymous('cta')}
              data-testid="cta-how-it-works"
              className="group inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-slate-900/10 transition hover:bg-blue-500 hover:scale-105 active:scale-95"
            >
              {isReturningUser ? t.common.backToDashboard : (isDe ? 'Jetzt kostenlos starten' : 'Get Started Free')}
              <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
            </button>
            <p className="mt-3 text-xs text-slate-500">
              {isDe ? 'Sieben Tage alles kostenlos testen. Keine Kreditkarte.' : 'Seven days of everything, free. No credit card.'}
            </p>
          </div>
        </div>
      </section>

      {/* 📱 Inside the app — three real screens (DRI-14: show, don't tell) */}
      <section id="features" className="relative z-10 bg-slate-50 px-6 py-24 border-t border-slate-100">
        <div className="mx-auto max-w-6xl">
          <div className="mb-14 text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-5xl">
              {isDe ? 'Die App in Aktion' : 'See the app in action'}
            </h2>
            <p className="mt-4 text-slate-500 max-w-2xl mx-auto">
              {isDe ? 'Echte Screenshots: genau so sieht die App nach der Anmeldung aus.' : 'Actual screenshots: exactly what you\'ll see after signing up.'}
            </p>
          </div>
          <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-6">
            {[
              {
                shot: 'tracker',
                title: isDe ? 'GPS Live-Tracking' : 'Live GPS tracking',
                desc: isDe ? 'Route und Fehler-Protokoll für jede Fahrstunde.' : 'Route and one-tap mistake log for every lesson.',
              },
              {
                shot: 'dashboard',
                title: isDe ? 'Prüfungsreife auf einen Blick' : 'Exam readiness at a glance',
                desc: isDe ? 'Deine Prüfungsreife nach jeder Fahrt, mit PDF-Berichten für deinen Fahrlehrer.' : 'Your exam readiness after every drive, with PDF reports for your instructor.',
              },
              {
                shot: 'curriculum',
                title: isDe ? 'Interaktiver Lehrplan' : 'Interactive curriculum',
                desc: isDe ? 'Lektionen aus echten Fahrstunden, nicht nur Theoriefragen.' : 'Lessons built from real driving lessons, not just theory quizzes.',
              },
            ].map((item, i) => (
              <div key={i} className="flex flex-col items-center text-center">
                <PhoneFrame className="w-full max-w-[240px]">
                  <img
                    src={`/screenshots/shot-${item.shot}-${isDe ? 'de' : 'en'}.webp`}
                    alt={item.title}
                    className="w-full"
                    width="680"
                    height="1472"
                    loading="lazy"
                    decoding="async"
                  />
                </PhoneFrame>
                <h3 className="mt-5 text-base font-bold text-slate-900">{item.title}</h3>
                <p className="mt-1 max-w-[260px] text-sm text-slate-500">{item.desc}</p>
              </div>
            ))}
          </div>
          {/* second entry point to the demo video for readers below the fold */}
          <div className="mt-12 text-center">
            <button
              onClick={() => setShowDemo(true)}
              data-testid="watch-demo-inline"
              className="group inline-flex items-center gap-2 rounded-2xl border border-slate-200 bg-white px-6 py-3.5 text-sm font-bold text-slate-900 shadow-sm transition hover:border-slate-300 hover:text-blue-600"
            >
              <Play className="h-4 w-4 text-slate-500" />
              {isDe ? 'Demo ansehen (49 Sekunden)' : 'Watch the demo (49 seconds)'}
            </button>
          </div>
        </div>
      </section>

      {/* 🚗 CTA split banner — bright daylight driving photo, no scrim (light-theme treatment) */}
      <section className="relative z-10 bg-white px-6 py-24 border-t border-slate-100">
        <div className="mx-auto max-w-6xl">
          <div className="grid overflow-hidden rounded-[2.5rem] border border-slate-200 bg-white shadow-xl shadow-slate-900/10 md:grid-cols-2">
            <div className="flex flex-col items-start justify-center px-8 py-14 text-left sm:px-12 lg:px-16">
              <h2 className="text-3xl sm:text-4xl font-black text-slate-900 tracking-tight mb-4">
                {isDe ? 'Bereit für deine Fahrprüfung?' : 'Ready for your Fahrprüfung?'}
              </h2>
              <p className="max-w-md text-slate-500 text-sm sm:text-base mb-8">
                {isDe
                  ? 'Sieben Tage alle Trainer, GPS-Tracking und KI-Coaching kostenlos. Konto in einer Minute, keine Kreditkarte.'
                  : 'Seven days of every trainer, GPS tracking and AI coaching, free. Account in a minute, no credit card.'}
              </p>
              <button
                onClick={() => void startAnonymous('cta')}
                data-testid="cta-photo-banner"
                className="group inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-md transition hover:bg-blue-500 hover:scale-105 active:scale-95"
              >
                {isDe ? 'Jetzt kostenlos starten' : 'Get Started Free'}
                <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
              </button>
            </div>
            <div className="relative min-h-[280px] md:min-h-[380px]">
              <img
                src="/cta-driving.webp"
                alt={isDe ? 'Fahrstunde: Fahrschüler und Fahrlehrer im Auto bei Tageslicht' : 'Driving lesson: student and instructor in the car in daylight'}
                className="absolute inset-0 h-full w-full object-cover"
                loading="lazy"
              />
            </div>
          </div>
        </div>
      </section>

      {/* 💳 Transparent Pricing Comparison Section */}
      <section id="pricing" className="relative z-10 bg-white px-6 py-24 border-t border-slate-100">
        <div className="mx-auto max-w-6xl">
          <div className="mb-16 text-center">
            <span className="rounded-full bg-slate-100 border border-slate-200 px-4 py-1.5 text-xs font-semibold text-blue-600">
              {isDe ? 'Transparente Preise' : 'Simple Transparent Pricing'}
            </span>
            <h2 className="mt-4 text-3xl font-bold text-slate-900 sm:text-5xl" data-testid="pricing-heading">
              {isDe ? 'Fahrprüfung günstiger bestehen' : 'Pass Your Fahrprüfung For Less'}
            </h2>
            {/* DRI-45: say what is free before any price, so the pricing link does not read as a paywall */}
            <p className="mt-4 text-slate-500 max-w-xl mx-auto" data-testid="pricing-free-line">
              {isDe
                ? 'Rechts vor links und Kreisverkehr übst du oben kostenlos und ohne Konto. Die ganze App mit allen Trainern, GPS-Tracking und KI-Coaching testest du sieben Tage kostenlos, danach wählst du einen Pass.'
                : 'Right before left and the roundabout are free above, no account needed. The full app with every trainer, GPS tracking and AI coaching is free for seven days, then you pick a pass.'
              }
            </p>
            <p className="mt-3 text-sm font-semibold text-blue-600 max-w-xl mx-auto">
              {isDe
                ? 'Jeder Pass enthält alle Pro-Funktionen. Du wählst nur, wie lange du Zugang brauchst.'
                : 'Every pass includes all Pro features. You only choose how long you need access.'
              }
            </p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-3 items-stretch">
            {/* 30 Days Pass */}
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-8 text-left flex flex-col justify-between">
              <div>
                <span className="text-sm font-bold text-slate-500">{isDe ? '30-Tage Pass' : '30-Day Pass'}</span>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900">€9.99</span>
                  <span className="text-slate-500 text-sm">{isDe ? '/ 30 Tage' : '/ 30 days'}</span>
                </div>
                <p className="mt-3 text-sm text-slate-500">{isDe ? 'Ideal für die gezielte Prüfungsvorbereitung in den letzten Wochen.' : 'Great for quick exam prep in your final driving weeks.'}</p>
                <p className="mt-4 text-xs text-slate-500">{isDe ? 'Voller Pro-Zugang, 30 Tage lang' : 'Full Pro access, for 30 days'}</p>
                <div className="mt-4 flex items-center gap-3 text-xs text-slate-600">
                  <Check className="h-4 w-4 text-slate-500 shrink-0" />
                  {isDe ? 'Alle Pro-Funktionen, 30 Tage Zugriff' : 'All Pro features, 30 days of access'}
                </div>
              </div>
              <button 
                onClick={() => handleStart('30-days', 'signup', false, 'buy')} 
                className="mt-10 w-full rounded-2xl bg-slate-900 py-4 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                {isDe ? '30-Tage Pass wählen' : 'Get 30-Day Pass'}
              </button>
            </div>

            {/* 90 Days Pass (Most Popular) */}
            <div className="relative rounded-3xl border-2 border-blue-500 bg-white p-8 text-left shadow-sm flex flex-col justify-between">
              <span className="absolute -top-4 right-8 rounded-full bg-blue-600 px-4 py-1 text-xs font-bold text-white shadow-md">
                {isDe ? 'BELIEBTESTE WAHL' : 'MOST POPULAR'}
              </span>
              <div>
                <span className="text-sm font-bold text-blue-600">{isDe ? '90-Tage Pass' : '90-Day Pass'}</span>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900">€19.99</span>
                  <span className="text-slate-500 text-sm">{isDe ? '/ 90 Tage' : '/ 90 days'}</span>
                </div>
                <p className="mt-3 text-sm text-slate-600">{isDe ? 'Deckt deine gesamte Fahrschulausbildung von der 1. Stunde bis zur Prüfung ab.' : 'Covers your complete driving school journey from day 1 to exam.'}</p>
                <p className="mt-4 text-xs text-slate-500">{isDe ? 'Voller Pro-Zugang, 90 Tage lang' : 'Full Pro access, for 90 days'}</p>
                <div className="mt-4 space-y-4">
                  {proFeatures.map((feat, i) => (
                    <div key={i} className="flex items-center gap-3 text-xs text-slate-900">
                      <CheckCircle2 className="h-4 w-4 text-blue-600 shrink-0" />
                      {feat}
                    </div>
                  ))}
                </div>
              </div>
              <button 
                onClick={() => handleStart('90-days', 'signup', false, 'buy')} 
                className="mt-10 w-full rounded-2xl bg-blue-600 py-4 text-sm font-bold text-white shadow-md transition hover:bg-blue-500 hover:scale-[1.02]"
              >
                {isDe ? '90-Tage Pass wählen' : 'Get 90-Day Pass'}
              </button>
            </div>

            {/* Lifetime Access */}
            <div className="rounded-3xl border border-slate-200 bg-white shadow-sm p-8 text-left flex flex-col justify-between">
              <div>
                <span className="text-sm font-bold text-slate-500">{isDe ? 'Lebenslanger Zugang' : 'Lifetime Access'}</span>
                <div className="mt-4 flex items-baseline gap-1">
                  <span className="text-4xl font-black text-slate-900">€29.99</span>
                  <span className="text-slate-500 text-sm">{isDe ? '/ einmalig' : '/ one-time'}</span>
                </div>
                <p className="mt-3 text-sm text-slate-500">{isDe ? 'Dauerhafter Zugang zu allen aktuellen & zukünftigen DriveDE Updates.' : 'Lifetime access to all current & future DriveDE updates.'}</p>
                <p className="mt-4 text-xs text-slate-500">{isDe ? 'Voller Pro-Zugang, ohne Ablaufdatum' : 'Full Pro access, never expires'}</p>
                <div className="mt-4 space-y-4">
                  {[
                    isDe ? 'Alles aus dem 90-Tage Pass' : 'Everything in the 90-Day Pass',
                    isDe ? 'Kein Ablaufdatum, auch bei Nachprüfung' : 'No expiry, even if you need a re-test',
                    isDe ? 'Alle zukünftigen Funktionen inklusive' : 'All future features included',
                    isDe ? 'Priorisierter Support' : 'Priority support'
                  ].map((feat, i) => (
                    <div key={i} className="flex items-center gap-3 text-xs text-slate-600">
                      <Check className="h-4 w-4 text-slate-500 shrink-0" />
                      {feat}
                    </div>
                  ))}
                </div>
              </div>
              <button 
                onClick={() => handleStart('lifetime', 'signup', false, 'buy')} 
                className="mt-10 w-full rounded-2xl bg-slate-900 py-4 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                {isDe ? 'Lebenslangen Zugang wählen' : 'Get Lifetime Access'}
              </button>
            </div>
          </div>

          {/* Proof band: only claims we can honestly keep (impeccable critique P1) */}
          <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-700">
              <ShieldCheck className="h-5 w-5 shrink-0 text-emerald-600" />
              {isDe ? '14 Tage Geld-zurück, ohne Fragen' : '14-day money-back, no questions asked'}
            </div>
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-700">
              <Lock className="h-5 w-5 shrink-0 text-blue-600" />
              {isDe ? 'Sichere Zahlung über Stripe' : 'Secure payment via Stripe'}
            </div>
            <div className="flex items-center justify-center gap-3 rounded-2xl border border-slate-200 bg-slate-50 px-5 py-4 text-sm font-semibold text-slate-700">
              <BadgeCheck className="h-5 w-5 shrink-0 text-blue-600" />
              {isDe ? 'Einmalzahlung, kein Abo' : 'One-time payment, no subscription'}
            </div>
          </div>
        </div>
      </section>

      {/* ❓ Interactive FAQ Accordion Section */}
      <section id="faq" className="relative z-10 bg-slate-50 px-6 py-24 border-t border-slate-100">
        <div className="mx-auto max-w-4xl">
          <div className="mb-16 text-center">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-5xl">{isDe ? 'Häufig gestellte Fragen (FAQ)' : 'Frequently Asked Questions'}</h2>
            <p className="mt-4 text-slate-500">{isDe ? 'Alles was du über die Vorbereitung mit DriveDE wissen musst.' : 'Everything you need to know about preparing with DriveDE.'}</p>
          </div>

          <div className="space-y-4">
            {faqs.map((faq, i) => (
              <div 
                key={i} 
                className="rounded-2xl border border-slate-200 bg-white shadow-sm text-left overflow-hidden transition"
              >
                <button 
                  onClick={() => setOpenFaq(openFaq === i ? null : i)}
                  className="flex w-full items-center justify-between p-6 text-lg font-bold text-slate-900 hover:text-blue-600 transition"
                >
                  <span>{faq.q}</span>
                  <ChevronDown className={cn('h-5 w-5 text-slate-500 transition-transform duration-200', openFaq === i && 'rotate-180 text-slate-500')} />
                </button>
                {openFaq === i && (
                  <div className="px-6 pb-6 text-sm text-slate-500 leading-relaxed border-t border-slate-100/50 pt-4">
                    {faq.a}
                    {faq.link && (
                      <a href={faq.link.href} className="mt-3 inline-flex items-center gap-1 font-bold text-blue-600 hover:text-blue-700">{faq.link.label} →</a>
                    )}
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Path Info Area */}
      <section id="paths" className="relative z-10 bg-slate-50 px-6 py-24 border-t border-slate-100">
        <div className="mx-auto max-w-4xl">
          <div className="text-center mb-16">
            <h2 className="text-3xl font-bold text-slate-900 sm:text-4xl">{t.common.selectGoal}</h2>
            <p className="mt-4 text-slate-500">{t.common.startPersonalized}</p>
          </div>

          <div className="grid grid-cols-1 gap-8 md:grid-cols-2">
            {[
              { 
                id: 'standard', 
                title: t.licenseSelector.standard.title, 
                desc: t.licenseSelector.standard.description, 
                features: t.licenseSelector.standard.features, 
                icon: Car, 
                color: 'blue' 
              },
              { 
                id: 'conversion', 
                title: t.licenseSelector.conversion.title, 
                desc: t.licenseSelector.conversion.description, 
                features: t.licenseSelector.conversion.features, 
                icon: BadgeCheck, 
                color: 'blue' 
              },
            ].map((path, idx) => (
              <motion.div 
                key={path.id}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.1 }}
                className={cn(
                  'group relative flex flex-col items-start rounded-[2.5rem] border border-slate-200 bg-white p-10 text-left transition-all hover:border-slate-300 overflow-hidden',
                  'shadow-xl shadow-slate-900/5'
                )}
                data-testid={path.id === 'conversion' ? 'path-umschreibung' : 'path-standard'}
              >

                <div className={cn('flex h-16 w-16 items-center justify-center rounded-2xl mb-8 relative z-10', 
                  'bg-slate-100 text-blue-600 border border-slate-200'
                )}>
                  <path.icon className="h-9 w-9" />
                </div>

                <div className="flex-1 w-full relative z-10">
                  <h3 className="text-3xl font-bold text-slate-900 mb-4 tracking-tight">{path.title}</h3>
                  <p className="text-base text-slate-500 leading-relaxed mb-8">{path.desc}</p>
                  
                  <div className="space-y-4 mb-10">
                    {path.features.slice(0, 3).map((feature: string, fIdx: number) => (
                      <div key={fIdx} className="flex items-center gap-3 text-sm text-slate-600">
                        <CheckCircle2 className={cn('h-4 w-4', 'text-blue-600')} />
                        {feature}
                      </div>
                    ))}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <button
                      onClick={() => {
                        const learningPath = path.id === 'conversion' ? 'umschreibung' : 'standard';
                        const license = learningPath === 'umschreibung' ? 'umschreibung-manual' : 'manual';
                        useAppStore.setState({ 
                          learningPath, 
                          transmissionType: 'manual',
                          licenseType: license as any,
                          hasVisited: true
                        });
                      }}
                      data-testid="manual-btn"
                      className="group/btn relative flex flex-col items-center gap-3 rounded-3xl bg-slate-100 p-6 transition-all hover:bg-slate-200 active:scale-95 border border-slate-200 hover:border-slate-300"
                    >
                      <Cog className="h-6 w-6 text-slate-500 transition-transform group-hover/btn:rotate-12" />
                      <span className="text-xs font-semibold text-slate-600 group-hover/btn:text-slate-900">{t.common.transmissions.manual}</span>
                    </button>

                    <button
                      onClick={() => {
                        const learningPath = path.id === 'conversion' ? 'umschreibung' : 'standard';
                        const license = learningPath === 'umschreibung' ? 'umschreibung-automatic' : 'automatic';
                        useAppStore.setState({ 
                          learningPath, 
                          transmissionType: 'automatic',
                          licenseType: license as any,
                          hasVisited: true
                        });
                      }}
                      data-testid="automatic-btn"
                      className="group/btn relative flex flex-col items-center gap-3 rounded-3xl bg-slate-100 p-6 transition-all hover:bg-slate-200 active:scale-95 border border-slate-200 hover:border-slate-300"
                    >
                      <Zap className="h-6 w-6 text-blue-600 transition-transform group-hover/btn:rotate-12" />
                      <span className="text-xs font-semibold text-slate-600 group-hover/btn:text-slate-900">{t.common.transmissions.automatic}</span>
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>

        </div>
      </section>

      {/* Feedback & Support Section (compact: the path cards above are the
          conversion moment, this is just a support outlet) */}
      <section id="feedback" className="relative z-10 bg-white px-6 py-14 border-t border-slate-100">
        <div className="mx-auto max-w-7xl">
          <div className="text-center mb-10">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">{isDe ? 'Fragen oder Feedback?' : 'Questions or Feedback?'}</h2>
            <p className="mt-3 text-sm text-slate-500 max-w-2xl mx-auto">
              {isDe
                ? 'Wir freuen uns von dir zu hören und antworten in der Regel innerhalb weniger Tage.'
                : 'We read everything and usually reply within a few days.'
              }
            </p>
          </div>

          <ContactForm />
        </div>
      </section>

      {/* 📥 Lead Magnet — Free Exam Checklist (DRI-7) */}
      <LeadCaptureSection />

      {/* 🏢 Tech-Company 4-Column Footer */}
      <footer className="relative z-10 border-t border-slate-200 bg-slate-50 px-6 py-16 text-left">
        <div className="mx-auto max-w-7xl grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Col 1: Brand Info */}
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <Logo className="h-7 w-7" />
              <span className="text-xl font-bold tracking-tighter text-slate-900">DriveDE</span>
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              {isDe 
                ? 'DriveDE ist Deutschlands führende KI-gestützte Plattform zur Vorbereitung auf die Fahrprüfung. Fahrstunden per GPS aufzeichnen, Manöver meistern & im 1. Versuch bestehen.'
                : 'DriveDE is Germany\'s premier AI-powered driving preparation platform. Track driving lessons, master maneuvers, and ace your Fahrprüfung on the first try.'
              }
            </p>
            <p className="text-[11px] text-slate-500">Hamburg, Germany</p>
            <div className="flex items-center gap-3 pt-1">
              <a
                href="https://www.tiktok.com/@drivede20"
                target="_blank"
                rel="me noopener"
                aria-label="DriveDE on TikTok"
                className="text-slate-400 transition hover:text-slate-900"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                  <path d="M19.59 6.69a4.83 4.83 0 0 1-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 0 1-5.2 1.74 2.89 2.89 0 0 1 2.31-4.64c.298 0 .595.047.88.14V9.4a6.33 6.33 0 0 0-1-.08A6.34 6.34 0 0 0 5 20.1a6.34 6.34 0 0 0 10.86-4.43v-7a8.16 8.16 0 0 0 4.77 1.52v-3.4a4.85 4.85 0 0 1-1.04-.1z" />
                </svg>
              </a>
              <a
                href="https://www.instagram.com/drivedeapp/"
                target="_blank"
                rel="me noopener"
                aria-label="DriveDE on Instagram"
                className="text-slate-400 transition hover:text-slate-900"
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" className="h-5 w-5" aria-hidden="true">
                  <rect x="2.5" y="2.5" width="19" height="19" rx="5.5" />
                  <circle cx="12" cy="12" r="4.5" />
                  <circle cx="17.6" cy="6.4" r="1.3" fill="currentColor" stroke="none" />
                </svg>
              </a>
              <a
                href="https://www.youtube.com/@drivedeapp"
                target="_blank"
                rel="me noopener"
                aria-label="DriveDE on YouTube"
                className="text-slate-400 transition hover:text-slate-900"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                  <path d="M23.5 6.2a3 3 0 0 0-2.12-2.13C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.52A3 3 0 0 0 .5 6.2 31.3 31.3 0 0 0 0 12a31.3 31.3 0 0 0 .5 5.8 3 3 0 0 0 2.12 2.13c1.88.52 9.38.52 9.38.52s7.5 0 9.38-.52a3 3 0 0 0 2.12-2.13A31.3 31.3 0 0 0 24 12a31.3 31.3 0 0 0-.5-5.8zM9.6 15.6V8.4l6.27 3.6-6.27 3.6z" />
                </svg>
              </a>
              <a
                href="https://www.facebook.com/profile.php?id=1555054011015159"
                target="_blank"
                rel="me noopener"
                aria-label="DriveDE on Facebook"
                className="text-slate-400 transition hover:text-slate-900"
              >
                <svg viewBox="0 0 24 24" fill="currentColor" className="h-5 w-5" aria-hidden="true">
                  <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
                </svg>
              </a>
            </div>
          </div>

          {/* Col 2: Product */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-4">{isDe ? 'Produkt' : 'Product'}</h3>
            <ul className="space-y-2.5 text-xs text-slate-500">
              <li><a href="#how-it-works" className="hover:text-slate-900 transition">{isDe ? 'So funktioniert\'s' : 'How It Works'}</a></li>
              <li><a href="#features" className="hover:text-slate-900 transition">{isDe ? 'Funktionen & GPS-Tracker' : 'Features & GPS Tracker'}</a></li>
              <li><a href="#pricing" className="hover:text-slate-900 transition">{isDe ? 'DriveDE Pro Preise' : 'DriveDE Pro Pricing'}</a></li>
              <li><a href="#paths" className="hover:text-slate-900 transition">{isDe ? 'Umschreibungs-Modus' : 'Umschreibung Mode'}</a></li>
              <li><a href={isDe ? '/blog/' : '/blog/en/'} className="hover:text-slate-900 transition">Blog & Guides</a></li>
            </ul>
          </div>

          {/* Col 3: Company */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-4">{isDe ? 'Unternehmen' : 'Company'}</h3>
            <ul className="space-y-2.5 text-xs text-slate-500">
              <li><a href="#expat-stories" className="hover:text-slate-900 transition">{isDe ? 'Für Expats & Umschreibung' : 'For Expats & Umschreibung'}</a></li>
              <li><a href={isDe ? '/pruefung/' : '/exam/'} className="hover:text-slate-900 transition">{isDe ? 'Prüfungssituationen' : 'Exam situations'}</a></li>
              <li><a href={isDe ? '/blog/' : '/blog/en/'} className="hover:text-slate-900 transition">Blog</a></li>
              <li><a href="#feedback" className="hover:text-slate-900 transition">{isDe ? 'Kontakt & Support' : 'Contact & Support'}</a></li>
            </ul>
          </div>

          {/* Col 4: Legal & Compliance */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-widest text-slate-900 mb-4">{isDe ? 'Rechtliches' : 'Legal & Privacy'}</h3>
            <ul className="space-y-2.5 text-xs text-slate-500">
              <li><button onClick={() => setLegalPage('impressum')} className="hover:text-slate-900 transition">Impressum</button></li>
              <li><button onClick={() => setLegalPage('privacy')} className="hover:text-slate-900 transition">{isDe ? 'Datenschutz' : 'Privacy Policy'}</button></li>
              <li><button onClick={() => setLegalPage('terms')} className="hover:text-slate-900 transition">{isDe ? 'AGB' : 'Terms'}</button></li>
              <li><a href="#faq" className="hover:text-slate-900 transition">FAQ</a></li>
            </ul>
          </div>
        </div>

        <div className="mx-auto max-w-7xl mt-12 border-t border-slate-200 pt-8 flex flex-col md:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>© 2026 DriveDE. {t.common.allRightsReserved}</p>
          <div className="flex items-center gap-4">
            <span>Made with ❤️ in Hamburg, Germany</span>
            <span>•</span>
            <span>OpenStreetMap™ Powered</span>
          </div>
        </div>
      </footer>

      {legalPage && (
        <div className="fixed inset-0 z-[110] overflow-y-auto bg-slate-100">
          <div className="mx-auto max-w-3xl px-4 py-8">
            <LegalPage page={legalPage} onBack={() => setLegalPage(null)} />
          </div>
        </div>
      )}

      <PwaInstallHint />

      {/* Public trainer (DRI-44): playable without an account, signup prompt only after a round */}
      {showTrainer && (
        <Suspense fallback={<div className="fixed inset-0 z-[100] bg-slate-950/90" />}>
          <PublicTrainer
            language={language}
            initialRung={trainerRung ?? 1}
            onClose={() => setTrainerRung(null)}
            onSignup={(examDate) => {
              // The exam date is the one thing the visitor made "theirs"; carry it into the account.
              if (examDate) setExamDate(examDate);
              setTrainerRung(null);
              void startAnonymous('trainer');
            }}
          />
        </Suspense>
      )}

      {/* Demo Modal */}
      {showDemo && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <div className="absolute inset-0 bg-slate-950/90 backdrop-blur-xl" onClick={() => setShowDemo(false)} />
          <div className="relative w-full max-w-5xl aspect-video rounded-3xl overflow-hidden border border-slate-700 bg-slate-900 shadow-2xl">
            <button onClick={() => setShowDemo(false)} aria-label={isDe ? 'Schließen' : 'Close'} className="absolute top-4 right-4 z-[110] flex h-10 w-10 items-center justify-center rounded-full bg-slate-900/50 text-white"><X className="h-6 w-6" /></button>
            <video
              ref={demoVideoRef}
              key={isDe ? 'de' : 'en'}
              src={isDe ? '/demo-de.mp4' : '/demo-en.mp4'}
              poster={isDe ? '/demo-poster-de.webp' : '/demo-poster-en.webp'}
              controls
              autoPlay
              playsInline
              preload="none"
              className="h-full w-full object-contain"
              data-testid="demo-video"
              onEnded={() => setDemoEnded(true)}
              onPlay={() => setDemoEnded(false)}
            >
              {isDe ? 'Dein Browser kann dieses Video nicht abspielen.' : 'Your browser cannot play this video.'}
            </video>
            {/* end-of-video CTA — the moment of highest intent */}
            {demoEnded && (
              <div className="absolute inset-0 z-[106] flex flex-col items-center justify-center gap-5 bg-slate-950/85 backdrop-blur-sm">
                <p className="max-w-md px-6 text-center text-xl font-bold text-white sm:text-2xl">
                  {isDe ? 'Bereit, es selbst auszuprobieren?' : 'Ready to try it yourself?'}
                </p>
                <button
                  onClick={() => { setShowDemo(false); void startAnonymous('demo'); }}
                  data-testid="demo-cta"
                  className="group inline-flex items-center gap-2 rounded-2xl bg-blue-600 px-8 py-4 text-base font-bold text-white shadow-lg shadow-slate-900/10 transition hover:bg-blue-500 hover:scale-105 active:scale-95"
                >
                  {isDe ? 'Jetzt kostenlos starten' : 'Get started free'}
                  <ArrowRight className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </button>
                <button
                  onClick={() => { setDemoEnded(false); demoVideoRef.current?.play(); }}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-slate-300 transition hover:text-white"
                >
                  <Play className="h-4 w-4" />
                  {isDe ? 'Nochmal ansehen' : 'Watch again'}
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
