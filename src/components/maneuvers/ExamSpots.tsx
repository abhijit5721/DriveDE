/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import SpotAnimation from './SpotAnimation';
import { getSpotScene } from '../../data/spotScenes';
import { ChevronRight, ExternalLink, Map as MapIcon, MapPin, Play, ShieldAlert, Lightbulb } from 'lucide-react';
import { useAppStore } from '../../store/useAppStore';
import { PageHeader } from '../layout/PageHeader';
import { trackFunnel } from '../../services/AnalyticsService';
import { EXAM_SPOTS_BACK_EVENT, isExamSpotsPreview } from '../../utils/examSpotsFlag';
import {
  EXAM_CITIES,
  addCityWish,
  appleMapsUrl,
  getCity,
  getSpot,
  mapsUrl,
  readCityWishes,
  streetViewUrl,
  visibleSpotsForCity,
  type ExamSpot,
} from '../../data/examSpots';
import { cn } from '../../utils/cn';

const COPY = {
  de: {
    title: 'Schwierige Prüfungsstellen',
    cityTitle: 'Wo ist deine Prüfung?',
    cityHint: 'Such dir deine Stadt aus. Wir zeigen dir die Stellen, an denen in der Prüfung oft etwas schiefgeht.',
    spot: (n: number) => (n === 1 ? '1 Stelle' : `${n} Stellen`),
    planned: 'In Planung',
    wish: 'Wünsche ich mir',
    wished: 'Danke, gemerkt',
    changeCity: 'Stadt ändern',
    draft: 'Entwurf',
    draftNote: 'Vorschau: Diese Stelle ist noch nicht freigegeben.',
    spotsIn: (city: string) => `Stellen in ${city}`,
    route: 'Deine Fahrt',
    mistakes: 'Typische Fehler',
    why: 'Warum?',
    fix: 'So machst du es besser',
    tip: 'Tipp für diese Stelle (keine Regel)',
    streetView: 'In Street View ansehen',
    streetViewNote: 'Karten öffnen sich in einem neuen Tab. Erst beim Tippen wird etwas von Google oder Apple geladen.',
    photoAgeNote: 'Die Bilder können älter sein. Neue Schilder fehlen dort manchmal.',
    googleMapsAria: 'In Google Maps öffnen',
    appleMapsAria: 'In Apple Maps öffnen',
    practise: 'Diese Situation üben',
    safety: 'Schau dir die Stelle nur vor der Fahrt oder als Beifahrer an, nie während du fährst.',
    streets: 'Straßen',
    back: 'Zurück',
    noSpotsHeading: (city: string) => `${city}: noch keine Stellen`,
    noSpotsNote: (city: string) => `Für ${city} gibt es noch keine Stellen. Diese Fallen gibt es überall, hier Beispiele aus Hamburg:`,
    exampleFrom: 'Beispiel aus Hamburg',
    pickCityAria: (city: string) => `${city} als Prüfungsstadt wählen`,
  },
  en: {
    title: 'Tricky exam spots',
    cityTitle: 'Where is your exam?',
    cityHint: 'Pick your city. We show you the places where things often go wrong in the exam.',
    spot: (n: number) => (n === 1 ? '1 spot' : `${n} spots`),
    planned: 'Coming later',
    wish: 'I want this city',
    wished: 'Thanks, noted',
    changeCity: 'Change city',
    draft: 'Draft',
    draftNote: 'Preview: this spot is not approved yet.',
    spotsIn: (city: string) => `Spots in ${city}`,
    route: 'Your route',
    mistakes: 'Typical mistakes',
    why: 'Why?',
    fix: 'How to do it better',
    tip: 'Tip for this spot (not a rule)',
    streetView: 'View in Street View',
    streetViewNote: 'Maps open in a new tab. Nothing is loaded from Google or Apple until you tap.',
    photoAgeNote: 'The pictures can be older. New signs are sometimes missing there.',
    googleMapsAria: 'Open in Google Maps',
    appleMapsAria: 'Open in Apple Maps',
    practise: 'Practise this situation',
    safety: 'Only look at this spot before the drive or as a passenger, never while you are driving.',
    streets: 'Streets',
    back: 'Back',
    noSpotsHeading: (city: string) => `${city}: no spots yet`,
    noSpotsNote: (city: string) => `There are no spots for ${city} yet. These traps exist everywhere, here are examples from Hamburg:`,
    exampleFrom: 'Example from Hamburg',
    pickCityAria: (city: string) => `Choose ${city} as your exam city`,
  },
} as const;

interface ExamSpotsProps {
  /** Open spot (detail view). Lives in the parent so it survives the practice round trip. */
  spotId: string | null;
  onSpotChange: (id: string | null) => void;
  onClose: () => void;
  onPractice: (scenarioId: string) => void;
}

const EXAMPLE_CITY_ID = 'hamburg';

const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900';
const linkBtn = cn('flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-semibold transition-colors', focusRing);

function DraftBadge({ label }: { label: string }) {
  return (
    <span className="rounded-full border border-amber-400 bg-amber-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-amber-800 dark:border-amber-500/60 dark:bg-amber-500/10 dark:text-amber-300">
      {label}
    </span>
  );
}

export default function ExamSpots({ spotId, onSpotChange, onClose, onPractice }: ExamSpotsProps) {
  const language = useAppStore((s) => s.language);
  const examCity = useAppStore((s) => s.examCity);
  const setExamCity = useAppStore((s) => s.setExamCity);
  const c = COPY[language];
  const [choosing, setChoosing] = useState(false);
  const [wishes, setWishes] = useState<string[]>(() => readCityWishes());
  const headingRef = useRef<HTMLHeadingElement>(null);

  const preview = isExamSpotsPreview();
  const spot = spotId ? getSpot(spotId) : undefined;
  const detailSpot = spot && visibleSpotsForCity(spot.cityId).some((s) => s.id === spot.id) ? spot : undefined;
  const city = getCity(examCity);
  const ownSpots = city ? visibleSpotsForCity(city.id) : [];
  // cities without spots show the approved Hamburg spots as examples instead of an empty list
  const isExamples = !!city && ownSpots.length === 0;
  const citySpots = isExamples ? visibleSpotsForCity(EXAMPLE_CITY_ID) : ownSpots;
  const view: 'detail' | 'list' | 'cities' = detailSpot ? 'detail' : city && !choosing ? 'list' : 'cities';

  const goBack = useCallback(() => {
    if (view === 'detail') onSpotChange(null);
    else if (view === 'cities' && choosing && city) setChoosing(false);
    else onClose();
  }, [view, choosing, city, onSpotChange, onClose]);

  // Android back button
  useEffect(() => {
    const handler = () => goBack();
    window.addEventListener(EXAM_SPOTS_BACK_EVENT, handler);
    return () => window.removeEventListener(EXAM_SPOTS_BACK_EVENT, handler);
  }, [goBack]);

  // move focus to the heading when the view changes (keyboard and screen readers)
  useEffect(() => {
    headingRef.current?.focus({ preventScroll: true });
  }, [view, detailSpot?.id]);

  const pickCity = (id: string) => {
    setExamCity(id);
    setChoosing(false);
  };

  const wishCity = (id: string) => {
    if (wishes.includes(id)) return;
    if (addCityWish(id)) trackFunnel('exam_city_wish', { city: id });
    setWishes((w) => [...w, id]);
  };

  const headingClass = cn('text-xl font-bold text-slate-900 dark:text-white', focusRing);

  if (view === 'detail' && detailSpot) {
    const s: ExamSpot = detailSpot;
    const spotScene = getSpotScene(s.sceneId);
    return (
      <div data-testid="exam-spot-detail">
        <PageHeader title={c.title} onBack={goBack} />
        <div className="space-y-5 pb-8 pt-4">
          <div>
            {!s.approved && <div className="mb-2"><DraftBadge label={c.draft} /></div>}
            <h2 ref={headingRef} tabIndex={-1} className={headingClass}>{s.name[language]}</h2>
            <p className="mt-1 text-sm text-muted"><span className="font-semibold">{c.streets}:</span> {s.streets}</p>
          </div>

          <section className="rounded-xl border border-line bg-surface-raised p-4">
            <h3 className="mb-1 text-sm font-semibold text-slate-900 dark:text-white">{c.route}</h3>
            <p className="text-sm text-slate-700 dark:text-slate-300">{s.route[language]}</p>
          </section>

          {spotScene && <SpotAnimation scene={spotScene} language={language} streetViewHref={streetViewUrl(s)} />}

          <section aria-labelledby="spot-mistakes" className="space-y-3">
            <h3 id="spot-mistakes" className="text-base font-bold text-slate-900 dark:text-white">{c.mistakes}</h3>
            {s.mistakes.map((m, i) => (
              <article key={i} className="rounded-xl border border-line bg-surface-raised p-4">
                <h4 className="font-semibold text-slate-900 dark:text-white">{m.title[language]}</h4>
                <p className="mt-2 text-sm text-slate-700 dark:text-slate-300"><span className="font-semibold">{c.why}</span> {m.why[language]}</p>
                <p className="mt-3 text-sm font-semibold text-slate-900 dark:text-white">{c.fix}</p>
                <ol className="mt-1 space-y-1.5">
                  {m.fix[language].map((step, j) => (
                    <li key={j} className="flex gap-2 text-sm text-slate-700 dark:text-slate-300">
                      <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-brand-surface text-xs font-bold text-white" aria-hidden="true">{j + 1}</span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </article>
            ))}
          </section>

          {s.localTip && (
            <aside className="flex gap-3 rounded-xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-500/30 dark:bg-blue-500/10">
              <Lightbulb className="mt-0.5 h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
              <div>
                <p className="text-sm font-semibold text-slate-900 dark:text-white">{c.tip}</p>
                <p className="mt-1 text-sm text-slate-700 dark:text-slate-300">{s.localTip[language]}</p>
              </div>
            </aside>
          )}

          <div className="space-y-2">
            {/* with an animation the Street View button sits directly under it, so only one is shown */}
            {!spotScene && (
              <a
                href={streetViewUrl(s)}
                target="_blank"
                rel="noopener noreferrer"
                className={cn(linkBtn, 'bg-brand-surface text-white hover:opacity-90')}
              >
                <MapPin className="h-4 w-4" aria-hidden="true" />
                {c.streetView}
                <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
              </a>
            )}
            {/* the animation's own note already mentions the photo age */}
            <p className="text-center text-xs text-muted">{spotScene ? c.streetViewNote : `${c.streetViewNote} ${c.photoAgeNote}`}</p>
            <div className="grid grid-cols-2 gap-2">
              <a
                href={mapsUrl(s)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={c.googleMapsAria}
                className={cn(linkBtn, 'gap-1.5 px-2 border border-line bg-surface-raised text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700')}
              >
                <MapIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Google Maps</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
              <a
                href={appleMapsUrl(s, language)}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={c.appleMapsAria}
                className={cn(linkBtn, 'gap-1.5 px-2 border border-line bg-surface-raised text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700')}
              >
                <MapIcon className="h-4 w-4 shrink-0" aria-hidden="true" />
                <span className="whitespace-nowrap">Apple Maps</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              </a>
            </div>
            <button
              type="button"
              onClick={() => onPractice(s.scenarioId)}
              className={cn(linkBtn, 'bg-blue-600 text-white hover:bg-blue-700')}
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              {c.practise}
            </button>
          </div>

          <p className="flex gap-2 rounded-lg bg-slate-100 p-3 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-300">
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
            <span>{c.safety}</span>
          </p>
          {preview && !s.approved && <p className="text-xs text-muted">{c.draftNote}</p>}
        </div>
      </div>
    );
  }

  if (view === 'list' && city) {
    return (
      <div data-testid="exam-spot-list">
        <PageHeader title={c.title} onBack={goBack} />
        <div className="space-y-4 pb-8 pt-4">
          <div className="flex items-center justify-between gap-3">
            <h2 ref={headingRef} tabIndex={-1} className={headingClass}>{isExamples ? c.noSpotsHeading(city.name[language]) : c.spotsIn(city.name[language])}</h2>
            <button
              type="button"
              onClick={() => setChoosing(true)}
              className={cn('min-h-[44px] shrink-0 rounded-xl border border-line bg-surface-raised px-3 text-sm font-semibold text-slate-800 dark:text-slate-200', focusRing)}
            >
              {c.changeCity}
            </button>
          </div>
          {isExamples && (
            <>
              <p data-testid="exam-examples-note" className="text-sm text-slate-700 dark:text-slate-300">{c.noSpotsNote(city.name[language])}</p>
              <button
                type="button"
                onClick={() => wishCity(city.id)}
                disabled={wishes.includes(city.id)}
                className={cn(
                  'min-h-[44px] rounded-xl border px-3 text-sm font-semibold',
                  wishes.includes(city.id)
                    ? 'border-transparent text-emerald-700 dark:text-emerald-400'
                    : 'border-line bg-surface-raised text-slate-800 dark:text-slate-200',
                  focusRing,
                )}
              >
                {wishes.includes(city.id) ? c.wished : c.wish}
              </button>
            </>
          )}
          <ul className="space-y-3">
            {citySpots.map((s) => (
              <li key={s.id}>
                <button
                  type="button"
                  onClick={() => onSpotChange(s.id)}
                  className={cn('flex min-h-[44px] w-full items-center gap-3 rounded-xl border border-line bg-surface-raised p-4 text-left', focusRing)}
                >
                  <MapPin className="h-5 w-5 shrink-0 text-blue-600 dark:text-blue-400" aria-hidden="true" />
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-center gap-2">
                      <span className="font-semibold text-slate-900 dark:text-white">{s.name[language]}</span>
                      {!s.approved && <DraftBadge label={c.draft} />}
                      {isExamples && (
                        <span className="rounded-full border border-blue-200 bg-blue-50 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-blue-800 dark:border-blue-500/30 dark:bg-blue-500/10 dark:text-blue-300">
                          {c.exampleFrom}
                        </span>
                      )}
                    </span>
                    <span className="mt-0.5 block text-xs text-muted">{s.streets}</span>
                  </span>
                  <ChevronRight className="h-5 w-5 shrink-0 text-muted" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    );
  }

  return (
    <div data-testid="exam-city-list">
      <PageHeader title={c.title} onBack={goBack} />
      <div className="space-y-4 pb-8 pt-4">
        <div>
          <h2 ref={headingRef} tabIndex={-1} className={headingClass}>{c.cityTitle}</h2>
          <p className="mt-1 text-sm text-muted">{c.cityHint}</p>
        </div>
        <ul className="space-y-2">
          {EXAM_CITIES.map((ct) => {
            const n = visibleSpotsForCity(ct.id).length;
            const wished = wishes.includes(ct.id);
            return (
              <li key={ct.id}>
                {n > 0 ? (
                  <button
                    type="button"
                    onClick={() => pickCity(ct.id)}
                    className={cn('flex min-h-[44px] w-full items-center justify-between gap-3 rounded-xl border border-line bg-surface-raised p-4 text-left', focusRing)}
                  >
                    <span className="font-semibold text-slate-900 dark:text-white">{ct.name[language]}</span>
                    <span className="flex items-center gap-1 text-sm text-muted">
                      {c.spot(n)}
                      <ChevronRight className="h-5 w-5" aria-hidden="true" />
                    </span>
                  </button>
                ) : (
                  <div className="flex min-h-[44px] items-center justify-between gap-3 rounded-xl border border-line bg-surface p-3">
                    <button
                      type="button"
                      onClick={() => pickCity(ct.id)}
                      aria-label={c.pickCityAria(ct.name[language])}
                      className={cn('min-h-[44px] min-w-0 flex-1 rounded-lg text-left', focusRing)}
                    >
                      <span className="block font-semibold text-slate-700 dark:text-slate-300">{ct.name[language]}</span>
                      <span className="block text-xs text-muted">{c.planned}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => wishCity(ct.id)}
                      disabled={wished}
                      className={cn(
                        'min-h-[44px] shrink-0 rounded-xl border px-3 text-sm font-semibold',
                        wished
                          ? 'border-transparent text-emerald-700 dark:text-emerald-400'
                          : 'border-line bg-surface-raised text-slate-800 dark:text-slate-200',
                        focusRing,
                      )}
                    >
                      {wished ? c.wished : c.wish}
                    </button>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </div>
    </div>
  );
}
