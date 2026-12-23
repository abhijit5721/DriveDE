/**
 * (c) 2026 DriveDE. All rights reserved.
 * This source code is proprietary and protected under international copyright law.
 */

import { Component, lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, MapPin, Pause, Play, RotateCcw, SkipBack, SkipForward, Volume2, VolumeX } from 'lucide-react';
import type { SpotScene } from '../../data/spotScenes/types';
import { stateAt, stepTime } from '../../utils/spotTimeline';
import { createSpotSound, spotSoundSupported, type SpotSound } from '../../utils/spotSound';
import { cn } from '../../utils/cn';
import SpotTopView from './SpotTopView';

// three.js lives in this lazy chunk and is fetched only when the driver's view is shown.
const SpotDriverView = lazy(() => import('./SpotDriverView'));

const COPY = {
  de: {
    title: 'So läuft es ab',
    start: 'Animation starten',
    startHint: 'Start im Cockpit',
    clips: 'Situation',
    views: 'Ansicht',
    cockpit: 'Cockpit',
    driver: 'Fahrersicht',
    top: 'Von oben',
    play: 'Abspielen',
    pause: 'Pausieren',
    replay: 'Noch einmal von vorn',
    prev: 'Voriger Schritt',
    next: 'Nächster Schritt',
    soundOn: 'Ton einschalten',
    soundOff: 'Ton ausschalten',
    progress: 'Fortschritt der Animation',
    step: (i: number, n: number) => `Schritt ${i} von ${n}`,
    still: 'Dein Gerät ist auf weniger Bewegung eingestellt. Mit den Pfeilen springst du von Schritt zu Schritt.',
    footnote: 'Vereinfachte Zeichnung. Vor Ort gelten die echten Schilder und Markierungen.',
    fallback: 'Die Fahrersicht geht auf diesem Gerät nicht. Du siehst die Ansicht von oben.',
    loading: 'Fahrersicht wird geladen',
    you: 'Du',
    skipped: (m: number) => `Etwa ${m} m übersprungen`,
    kmh: 'km/h',
    lookLeft: 'Blick nach links',
    shoulder: 'Schulterblick',
    lookRight: 'Blick nach rechts',
    streetView: 'Echte Kreuzung in Street View ansehen',
    streetViewNote: 'Öffnet in einem neuen Tab. Erst beim Tippen wird etwas von Google geladen. Die Bilder können älter sein. Neue Schilder fehlen dort manchmal.',
    topAria: 'Die Kreuzung von oben. Dein Auto ist rot und orange markiert.',
  },
  en: {
    title: 'How it plays out',
    start: 'Start animation',
    startHint: 'Starts in the cockpit',
    clips: 'Situation',
    views: 'View',
    cockpit: 'Cockpit',
    driver: 'Driver\'s view',
    top: 'From above',
    play: 'Play',
    pause: 'Pause',
    replay: 'Replay from the start',
    prev: 'Previous step',
    next: 'Next step',
    soundOn: 'Turn sound on',
    soundOff: 'Turn sound off',
    progress: 'Animation progress',
    step: (i: number, n: number) => `Step ${i} of ${n}`,
    still: 'Your device is set to reduce motion. Use the arrows to jump from step to step.',
    footnote: 'Simplified drawing. The real signs and markings on site apply.',
    fallback: 'The driver\'s view does not work on this device. You are seeing the view from above.',
    loading: 'Loading the driver\'s view',
    you: 'You',
    skipped: (m: number) => `About ${m} m skipped`,
    kmh: 'km/h',
    lookLeft: 'Looking left',
    shoulder: 'Shoulder check',
    lookRight: 'Looking right',
    streetView: 'See the real junction in Street View',
    streetViewNote: 'Opens in a new tab. Nothing is loaded from Google until you tap. The pictures can be older. New signs are sometimes missing there.',
    topAria: 'The junction from above. Your car is red and marked orange.',
  },
} as const;

const focusRing = 'outline-none focus-visible:ring-2 focus-visible:ring-blue-500 focus-visible:ring-offset-2 dark:focus-visible:ring-offset-slate-900';
const iconBtn = cn('flex min-h-[44px] min-w-[44px] items-center justify-center rounded-xl border border-line bg-surface-raised text-slate-800 transition-colors hover:bg-slate-100 disabled:opacity-40 dark:text-slate-200 dark:hover:bg-slate-700', focusRing);

/** Catches a failed chunk load (offline, blocked) of the driver's view and hands over to the view from above. */
class LoadBoundary extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { this.props.onFail(); }
  render() { return this.state.failed ? null : this.props.children; }
}

function useReducedMotion(): boolean {
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && typeof window.matchMedia === 'function' && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  useEffect(() => {
    if (typeof window.matchMedia !== 'function') return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const on = () => setReduced(mq.matches);
    mq.addEventListener?.('change', on);
    return () => mq.removeEventListener?.('change', on);
  }, []);
  return reduced;
}

interface Props {
  scene: SpotScene;
  language: 'de' | 'en';
  /** Street View of the real junction; the button sits directly under the animation. */
  streetViewHref?: string;
}

export default function SpotAnimation({ scene, language, streetViewHref }: Props) {
  const c = COPY[language];
  const reduced = useReducedMotion();
  const [clipId, setClipId] = useState(scene.clips[0].id);
  const [view, setView] = useState<'cockpit' | 'driver' | 'top'>('cockpit');
  const [started, setStarted] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [time, setTime] = useState(0);
  const [driverFailed, setDriverFailed] = useState(false);
  const rootRef = useRef<HTMLElement>(null);
  // off on every visit; the audio context exists only while the sound is on
  const [soundOn, setSoundOn] = useState(false);
  const [canSound, setCanSound] = useState(spotSoundSupported);
  const soundRef = useRef<SpotSound | null>(null);

  const clip = scene.clips.find((q) => q.id === clipId) ?? scene.clips[0];
  const state = useMemo(() => stateAt(clip, time), [clip, time]);
  const caption = clip.captions[state.captionIndex];
  const effectiveView = driverFailed ? 'top' : view;
  const activeGlance = clip.glances?.find((g) => time >= g.from && time <= g.to);
  const atEnd = time >= clip.duration - 1e-6;
  // the marking the scene points at (short white line, cross on the ground, the road's own 30 sign with its plate, the 30 panel, the closed road sign, the light in the turn) is ringed while the caption talks about it
  const markInCaption = /kurze[nr]? wei(ß|ss)e[nr]? Strich|short white line|Kreuz auf dem Boden|cross on the ground|eigene[ns]? 30-Schild|own 30 sign|werktags 6 bis 22|drei Zusätze|three plates|Verbotsschild und der Zusatz|prohibition sign and the plate|Ampel kommt erst|light only comes/i.test(`${caption.text.de} ${caption.text.en}`);

  const me = state.cars.find((q) => q.role === 'learner');
  // a part of the road that is left out: a short veil over the cut and a note for three seconds
  const skip = clip.cars.find((q) => q.role === 'learner')?.skips?.find((q) => time >= q.t - 0.25 && time < q.t + 3);
  const blinkOn = Math.floor(state.t * 2.5) % 2 === 0;
  const showHud = started && effectiveView !== 'top' && !!me;

  // play loop
  useEffect(() => {
    if (!playing) return undefined;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - last) / 1000, 0.1);
      last = now;
      let ended = false;
      setTime((t) => {
        const next = t + dt;
        if (next >= clip.duration) { ended = true; return clip.duration; }
        return next;
      });
      if (ended) setPlaying(false);
      else raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [playing, clip.duration]);

  // stop when the tab is hidden or the player scrolls out of view
  useEffect(() => {
    const onHide = () => { if (document.hidden) setPlaying(false); };
    document.addEventListener('visibilitychange', onHide);
    let io: IntersectionObserver | undefined;
    if (typeof IntersectionObserver !== 'undefined' && rootRef.current) {
      io = new IntersectionObserver((entries) => { if (entries.some((e) => !e.isIntersecting)) setPlaying(false); });
      io.observe(rootRef.current);
    }
    return () => { document.removeEventListener('visibilitychange', onHide); io?.disconnect(); };
  }, []);

  // the sound follows the playback: silent when paused, at the end, while dragging and in a hidden tab (all stop playing)
  useEffect(() => {
    if (playing) soundRef.current?.play(time, me?.speed ?? 0, clip.cars.find((q) => q.role === 'learner')?.indicators);
    else soundRef.current?.silence();
  }, [soundOn, playing, time, me?.speed, clip]);

  useEffect(() => () => { soundRef.current?.close(); soundRef.current = null; }, []);

  const toggleSound = () => {
    if (soundRef.current) {
      soundRef.current.close();
      soundRef.current = null;
      setSoundOn(false);
      return;
    }
    soundRef.current = createSpotSound(); // must happen inside the tap
    if (soundRef.current) setSoundOn(true);
    else setCanSound(false);
  };

  const begin = () => {
    soundRef.current?.resume();
    setStarted(true);
    if (!reduced) setPlaying(true);
  };
  const togglePlay = () => {
    if (reduced) return;
    if (playing) { setPlaying(false); return; }
    soundRef.current?.resume();
    if (atEnd) setTime(0);
    setStarted(true);
    setPlaying(true);
  };
  const replay = () => {
    soundRef.current?.resume();
    setStarted(true);
    setTime(0);
    setPlaying(!reduced);
  };
  const step = (dir: 1 | -1) => {
    setStarted(true);
    setPlaying(false);
    setTime(stepTime(clip, time, dir));
  };
  const pickClip = (id: string) => {
    if (id === clipId) return;
    setClipId(id);
    setTime(0);
    setPlaying(false);
  };

  const failDriver = useCallback(() => setDriverFailed(true), []);

  const seg = (active: boolean) => cn(
    'min-h-[44px] flex-1 rounded-lg px-2 text-sm font-semibold transition-colors',
    active ? 'bg-brand-surface text-white' : 'text-slate-800 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-700',
    focusRing,
  );

  return (
    <section ref={rootRef} aria-labelledby="spot-anim-title" className="space-y-3" data-testid="spot-animation">
      <h3 id="spot-anim-title" className="text-base font-bold text-slate-900 dark:text-white">{c.title}</h3>

      <div role="group" aria-label={c.clips} className="flex gap-1 rounded-xl border border-line bg-surface-raised p-1">
        {scene.clips.map((q) => (
          <button key={q.id} type="button" aria-pressed={q.id === clip.id} onClick={() => pickClip(q.id)} className={seg(q.id === clip.id)} data-testid={`spot-clip-${q.id}`}>
            {q.label[language]}
          </button>
        ))}
      </div>

      <div className={cn('relative w-full overflow-hidden rounded-xl border border-line bg-slate-200 dark:bg-slate-800', effectiveView === 'cockpit' ? 'aspect-[4/5] sm:aspect-[4/3]' : 'aspect-[4/3]')} data-testid="spot-stage">
        {started && effectiveView !== 'top' ? (
          <LoadBoundary onFail={failDriver}>
            <Suspense fallback={<div role="status" className="flex h-full items-center justify-center text-sm text-muted">{c.loading}</div>}>
              <SpotDriverView key={clip.id} scene={scene} clip={clip} time={time} cockpit={effectiveView === 'cockpit'} onFail={failDriver} />
            </Suspense>
          </LoadBoundary>
        ) : (
          <SpotTopView scene={scene} state={state} youLabel={c.you} ariaLabel={c.topAria} highlight={markInCaption} />
        )}
        {showHud && effectiveView === 'driver' && me && (
          <div className="pointer-events-none absolute bottom-2 left-2 flex items-center gap-1.5 rounded-full bg-slate-900/70 py-1 pl-2 pr-3 text-white backdrop-blur-sm" data-testid="spot-hud" aria-hidden="true">
            <ArrowLeft className={cn('h-4 w-4', me.indicator === 'left' && blinkOn ? 'text-amber-400' : 'text-white/25')} strokeWidth={3} />
            <ArrowRight className={cn('h-4 w-4', me.indicator === 'right' && blinkOn ? 'text-amber-400' : 'text-white/25')} strokeWidth={3} />
            <span className="ml-1 text-sm font-bold tabular-nums leading-none">{Math.round(me.speed * 3.6)}</span>
            <span className="text-[10px] font-semibold leading-none text-white/80">{c.kmh}</span>
          </div>
        )}
        {showHud && Math.abs(state.glance) > 0.35 && (
          <div className="pointer-events-none absolute left-2 top-2 rounded-full bg-slate-900/70 px-2.5 py-1 text-xs font-semibold text-white backdrop-blur-sm" data-testid="spot-glance-chip" aria-hidden="true">
            {activeGlance?.kind === 'shoulder' ? c.shoulder : state.glance > 0 ? c.lookLeft : c.lookRight}
          </div>
        )}
        {started && skip && (
          <>
            <div className="pointer-events-none absolute inset-0 bg-slate-900" style={{ opacity: Math.max(0, 1 - Math.abs(time - skip.t) / 0.25) }} aria-hidden="true" />
            {time >= skip.t && <div className="pointer-events-none absolute inset-x-0 top-11 mx-auto w-fit rounded-full bg-slate-900/80 px-3 py-1 text-xs font-semibold text-white" data-testid="spot-skip">{c.skipped(Math.round(skip.metres / 10) * 10)}</div>}
          </>
        )}
        {!started && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-slate-900/55">
            <button
              type="button"
              onClick={begin}
              aria-label={c.start}
              data-testid="spot-start"
              className={cn('flex h-16 w-16 items-center justify-center rounded-full bg-white text-slate-900 shadow-lg', focusRing)}
            >
              <Play className="h-7 w-7 translate-x-0.5" aria-hidden="true" />
            </button>
            <span className="rounded-full bg-slate-900/70 px-3 py-1 text-xs font-semibold text-white">{c.startHint}</span>
          </div>
        )}
      </div>

      <div role="group" aria-label={c.views} className="flex gap-1 rounded-xl border border-line bg-surface-raised p-1">
        <button type="button" aria-pressed={effectiveView === 'cockpit'} aria-disabled={driverFailed} disabled={driverFailed} onClick={() => setView('cockpit')} className={cn(seg(effectiveView === 'cockpit'), 'disabled:opacity-40')} data-testid="spot-view-cockpit">{c.cockpit}</button>
        <button type="button" aria-pressed={effectiveView === 'driver'} aria-disabled={driverFailed} disabled={driverFailed} onClick={() => setView('driver')} className={cn(seg(effectiveView === 'driver'), 'disabled:opacity-40')} data-testid="spot-view-driver">{c.driver}</button>
        <button type="button" aria-pressed={effectiveView === 'top'} onClick={() => setView('top')} className={seg(effectiveView === 'top')} data-testid="spot-view-top">{c.top}</button>
      </div>

      {driverFailed && <p role="status" className="rounded-lg bg-amber-50 p-2 text-xs text-amber-900 dark:bg-amber-500/10 dark:text-amber-200" data-testid="spot-fallback">{c.fallback}</p>}

      {streetViewHref && (
        <div className="space-y-1">
          <a
            href={streetViewHref}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="spot-streetview"
            className={cn('flex min-h-[44px] w-full items-center justify-center gap-2 rounded-xl bg-brand-surface px-4 py-3 text-sm font-semibold text-white transition-colors hover:opacity-90', focusRing)}
          >
            <MapPin className="h-4 w-4" aria-hidden="true" />
            {c.streetView}
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
          <p className="text-center text-xs text-muted">{c.streetViewNote}</p>
        </div>
      )}
      {reduced && <p className="text-xs text-muted">{c.still}</p>}

      <div className="rounded-xl border border-line bg-surface-raised p-3">
        <p className="text-xs font-semibold text-muted">{c.step(state.captionIndex + 1, clip.captions.length)}</p>
        <p aria-live="polite" className="mt-1 min-h-[3.5rem] text-sm text-slate-800 dark:text-slate-200" data-testid="spot-caption">{caption.text[language]}</p>
      </div>

      <div className="flex items-center justify-between gap-2">
        {!reduced && <button type="button" onClick={replay} aria-label={c.replay} className={iconBtn} data-testid="spot-replay"><RotateCcw className="h-5 w-5" aria-hidden="true" /></button>}
        <button type="button" onClick={() => step(-1)} aria-label={c.prev} className={iconBtn} data-testid="spot-prev"><SkipBack className="h-5 w-5" aria-hidden="true" /></button>
        {!reduced && (
          <button type="button" onClick={togglePlay} aria-label={playing ? c.pause : c.play} className={cn(iconBtn, 'min-w-[64px] bg-brand-surface text-white hover:opacity-90 dark:text-white dark:hover:bg-brand-surface')} data-testid="spot-play">
            {playing ? <Pause className="h-5 w-5" aria-hidden="true" /> : <Play className="h-5 w-5" aria-hidden="true" />}
          </button>
        )}
        <button type="button" onClick={() => step(1)} aria-label={c.next} className={iconBtn} data-testid="spot-next"><SkipForward className="h-5 w-5" aria-hidden="true" /></button>
        {!reduced && canSound && (
          <button type="button" onClick={toggleSound} aria-label={soundOn ? c.soundOff : c.soundOn} aria-pressed={soundOn} className={iconBtn} data-testid="spot-sound">
            {soundOn ? <Volume2 className="h-5 w-5" aria-hidden="true" /> : <VolumeX className="h-5 w-5" aria-hidden="true" />}
          </button>
        )}
      </div>
      <input
        type="range"
        min={0}
        max={clip.duration}
        step={0.05}
        value={time}
        aria-label={c.progress}
        aria-valuetext={`${Math.round(time)} / ${clip.duration}`}
        onChange={(e) => { setStarted(true); setPlaying(false); setTime(Number(e.target.value)); }}
        className={cn('block h-11 w-full accent-blue-600', focusRing)}
        data-testid="spot-progress"
      />

      <p className="text-xs text-muted">{c.footnote}</p>
      {scene.credit && (
        <p className="text-xs text-muted" data-testid="spot-credit">
          {scene.credit.before?.[language]}
          <a href={scene.credit.href} target="_blank" rel="noopener noreferrer" className={cn('underline', focusRing)}>{scene.credit.link}</a>
          {scene.credit.after}
        </p>
      )}
    </section>
  );
}
