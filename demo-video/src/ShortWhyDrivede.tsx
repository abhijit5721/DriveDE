/**
 * Motion-graphics explainer short: "Why DriveDE, not just a theory app". 1080x1920 @ 30fps, no screen recordings.
 * Narration + word timestamps: src/whyDrivede.json + public/vo-why/<lang>/<scene>.mp3 (record/make-vo-why-drivede.py).
 * Narration text lives in that python script; on-screen copy lives in COPY below. Scene length follows the audio.
 */
import React from 'react';
import { AbsoluteFill, Audio, Img, Sequence, interpolate, random, spring, staticFile, useCurrentFrame, useVideoConfig } from 'remotion';
import { loadFont } from '@remotion/google-fonts/Inter';
import vo from './whyDrivede.json';

const { fontFamily } = loadFont();

type Lang = 'en' | 'de';
type Word = { w: string; start: number; end: number };
type VoScene = { id: string; text: string; audio: string; durationSec: number; words: Word[] };

const FPS = 30;
const LEAD = 0.2; // s of silence before the voice
const TAIL = 0.5; // s of hold after the voice
const BLUE = '#3b82f6';
const TEAL = '#22d3ee';
const RED = '#ef4444';
const GREEN = '#34d399';
const BG = '#05080f';
const IDS = ['hook', 'problem', 'gap', 'solution', 'lessons', 'cta'] as const;
type Id = (typeof IDS)[number];

const COPY = {
  en: {
    headline: { hook: 'Theory app? Not enough.', problem: 'The expensive part', gap: 'Answers vs. driving', solution: 'Real exam situations', lessons: 'Between your lessons', cta: 'drivede.app' },
    keyword: { hook: 'car', problem: 'fail', gap: 'do', solution: 'step by step', lessons: 'before', cta: 'free' },
    step: 'STEP',
    hookCards: { a: 'Theory app', aSub: '1,000+ questions answered', b: 'In the car', bSub: 'Shoulder check? Right of way?' },
    stats: [
      { big: '37%', label: 'fail the practical exam', src: 'TÜV 2025' },
      { big: '€55 to €80', label: 'per 45-min lesson' },
      { big: '€300 to €400', label: 'per retake' },
    ],
    gapHead: ['Theory apps: answers', 'Examiner: what you do'],
    checks: [{ t: 'Shoulder check', s: 'Schulterblick' }, { t: 'Right of way', s: 'Vorfahrt' }, { t: 'Your speed', s: 'Tempo' }],
    sit: { tag: 'EXAM SITUATION', title: 'Grünpfeil', steps: ['Stop at the line', 'Look both ways', 'Turn when clear'], mistake: 'Fails you: rolling through without a stop' },
    lessons: { before: 'BEFORE YOUR LESSON', beforeT: 'Practise the situation', beforeS: 'Grünpfeil, 3 steps', after: 'AFTER YOUR LESSON', afterT: 'Note what went wrong', afterS: 'Missed the shoulder check at the turn', foot: 'Don\'t pay to repeat it' },
    cta: { sub: '7 days free · no account', wordmark: 'Try it now' },
  },
  de: {
    headline: { hook: 'Theorie-App? Reicht nicht.', problem: 'Der teure Teil', gap: 'Antworten vs. Fahren', solution: 'Echte Prüfungssituationen', lessons: 'Zwischen den Fahrstunden', cta: 'drivede.app' },
    keyword: { hook: 'Auto', problem: 'Durchgefallen', gap: 'tust', solution: 'Schritt für Schritt', lessons: 'Vor', cta: 'kostenlos' },
    step: 'SCHRITT',
    hookCards: { a: 'Theorie-App', aSub: '1.000+ Fragen beantwortet', b: 'Im Auto', bSub: 'Schulterblick? Vorfahrt?' },
    stats: [
      { big: '37 %', label: 'fallen durch', src: 'Quelle: TÜV 2025' },
      { big: '55 bis 80 €', label: 'pro 45-Min-Stunde' },
      { big: '300 bis 400 €', label: 'pro Wiederholung' },
    ],
    gapHead: ['Theorie-Apps: Antworten', 'Prüfer: was du tust'],
    checks: [{ t: 'Schulterblick', s: '' }, { t: 'Vorfahrt', s: '' }, { t: 'Tempo', s: '' }],
    sit: { tag: 'PRÜFUNGSSITUATION', title: 'Grünpfeil', steps: ['Am Strich anhalten', 'In beide Richtungen schauen', 'Abbiegen, wenn frei'], mistake: 'Fehler: ohne Halt durchrollen' },
    lessons: { before: 'VOR DER FAHRSTUNDE', beforeT: 'Situation üben', beforeS: 'Grünpfeil, 3 Schritte', after: 'NACH DER FAHRSTUNDE', afterT: 'Notieren, was schiefging', afterS: 'Schulterblick beim Abbiegen vergessen', foot: 'Nicht fürs Wiederholen zahlen' },
    cta: { sub: '7 Tage gratis · ohne Konto', wordmark: 'Jetzt testen' },
  },
} as const;

// ---- timeline -------------------------------------------------------------------------------
const scenesOf = (lang: Lang) => (vo as unknown as Record<Lang, { scenes: VoScene[] }>)[lang].scenes;
const layout = (lang: Lang) => {
  let from = 0;
  return scenesOf(lang).map((s) => {
    const frames = Math.ceil((LEAD + s.durationSec + TAIL) * FPS);
    const o = { ...s, from, frames };
    from += frames;
    return o;
  });
};
export const whyFrames = (lang: Lang) => layout(lang).reduce((a, s) => a + s.frames, 0);

// ---- helpers --------------------------------------------------------------------------------
const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');
function keywordIdx(words: Word[], keyword: string): Set<number> {
  const k = keyword.split(' ').map(norm);
  for (let i = 0; i + k.length <= words.length; i++) {
    if (k.every((t, j) => norm(words[i + j].w) === t)) return new Set(k.map((_, j) => i + j));
  }
  return new Set();
}
const useIn = (delay = 0, damping = 14, stiffness = 120) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness } });
};
const Pop: React.FC<{ delay?: number; from?: 'y' | 'x' | 'scale'; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay = 0, from = 'y', children, style }) => {
  const p = useIn(delay);
  const tr = from === 'y' ? `translateY(${(1 - p) * 90}px)` : from === 'x' ? `translateX(${(1 - p) * -140}px)` : `scale(${0.7 + 0.3 * p})`;
  return <div style={{ opacity: Math.min(1, p * 1.6), transform: tr, ...style }}>{children}</div>;
};
const card = (accent: string): React.CSSProperties => ({
  background: 'linear-gradient(160deg, rgba(20,30,52,0.92), rgba(10,16,30,0.92))',
  border: `2px solid ${accent}55`,
  borderRadius: 36,
  padding: '34px 42px',
  boxShadow: `0 30px 80px -30px ${accent}88, inset 0 1px 0 rgba(255,255,255,0.06)`,
  width: 920,
  boxSizing: 'border-box',
});

// ---- background -----------------------------------------------------------------------------
const Particles: React.FC<{ red: number }> = ({ red }) => {
  const frame = useCurrentFrame();
  return (
    <>
      {Array.from({ length: 34 }, (_, i) => {
        const x = random(`x${i}`) * 1080;
        const y0 = random(`y${i}`) * 1920;
        const sp = 0.25 + random(`s${i}`) * 0.7;
        const y = (((y0 - frame * sp) % 1980) + 1980) % 1980 - 30;
        const size = 3 + random(`z${i}`) * 5;
        return <div key={i} style={{ position: 'absolute', left: x + Math.sin(frame / 50 + i) * 14, top: y, width: size, height: size, borderRadius: size, background: red > 0.5 ? '#fca5a5' : '#7dd3fc', opacity: 0.18 + random(`o${i}`) * 0.3 }} />;
      })}
      {[0, 1, 2, 3].map((i) => (
        <div key={`l${i}`} style={{ position: 'absolute', left: 0, right: 0, top: ((i * 520 + frame * 1.3) % 2080) - 80, height: 1, background: 'linear-gradient(90deg, transparent, rgba(125,211,252,0.12), transparent)' }} />
      ))}
    </>
  );
};
const Backdrop: React.FC<{ red: number }> = ({ red }) => {
  const frame = useCurrentFrame();
  const blob = (x: number, y: number, size: number, color: string, op: number, ph: number) => (
    <div style={{ position: 'absolute', left: x + Math.sin(frame / 90 + ph) * 60 - size / 2, top: y + Math.cos(frame / 110 + ph) * 70 - size / 2, width: size, height: size, borderRadius: size, background: `radial-gradient(circle, ${color} 0%, transparent 68%)`, opacity: op }} />
  );
  return (
    <AbsoluteFill style={{ background: BG, overflow: 'hidden' }}>
      {blob(200, 380, 900, BLUE, 0.4 * (1 - red), 0)}
      {blob(900, 1350, 1000, TEAL, 0.26 * (1 - red), 2)}
      {blob(250, 450, 900, RED, 0.38 * red, 1)}
      {blob(880, 1400, 1000, '#b91c1c', 0.26 * red, 3)}
      <Particles red={red} />
    </AbsoluteFill>
  );
};

// ---- chrome (pill, progress, timestamp, handle) ---------------------------------------------
const Chrome: React.FC<{ lang: Lang; scenes: ReturnType<typeof layout>; total: number }> = ({ lang, scenes, total }) => {
  const frame = useCurrentFrame();
  const idx = Math.max(0, scenes.findIndex((s) => frame >= s.from && frame < s.from + s.frames));
  const sec = Math.floor(frame / FPS);
  const ts = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const isProblem = idx === 1;
  const accent = isProblem ? RED : TEAL;
  return (
    <>
      <div style={{ position: 'absolute', top: 70, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily }}>
        <div style={{ height: 58, minWidth: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 28px', borderRadius: 40, background: idx >= 1 ? `${accent}22` : 'transparent', border: idx >= 1 ? `2px solid ${accent}` : '2px solid transparent', color: accent, fontWeight: 800, fontSize: 28, letterSpacing: 3, opacity: idx >= 1 ? 1 : 0 }}>
          {COPY[lang].step} {String(idx).padStart(2, '0')} / 05
        </div>
        <div style={{ color: '#cbd5e1', fontWeight: 700, fontSize: 32, letterSpacing: 2, fontVariantNumeric: 'tabular-nums' }}>{ts}</div>
      </div>
      <div style={{ position: 'absolute', top: 150, left: 60, right: 60, height: 6, borderRadius: 6, background: 'rgba(148,163,184,0.2)' }}>
        <div style={{ width: `${(frame / total) * 100}%`, height: '100%', borderRadius: 6, background: `linear-gradient(90deg, ${BLUE}, ${accent})`, boxShadow: `0 0 16px ${accent}` }} />
      </div>
      <div style={{ position: 'absolute', bottom: 120, left: 0, right: 0, display: 'flex', justifyContent: 'center', fontFamily }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '10px 26px', borderRadius: 40, background: 'rgba(15,23,42,0.8)', border: '1px solid rgba(148,163,184,0.3)', color: '#e2e8f0', fontWeight: 700, fontSize: 30 }}>
          <span style={{ width: 14, height: 14, borderRadius: 14, background: TEAL, boxShadow: `0 0 12px ${TEAL}` }} />
          @drivedeapp
        </div>
      </div>
    </>
  );
};

// ---- captions -------------------------------------------------------------------------------
// narration spells the URL phonetically ("drivede dot app"); captions show it normally
const fixUrl = (ws: Word[]): Word[] => {
  const out: Word[] = [];
  for (let i = 0; i < ws.length; i++) {
    if (norm(ws[i].w) === 'drivede' && ['dot', 'punkt'].includes(norm(ws[i + 1]?.w ?? '')) && norm(ws[i + 2]?.w ?? '') === 'app') {
      out.push({ w: 'drivede.app', start: ws[i].start, end: ws[i + 2].end });
      i += 2;
    } else out.push(ws[i]);
  }
  return out;
};

const Captions: React.FC<{ words: Word[]; keyword: string; accent: string }> = ({ words: rawWords, keyword, accent }) => {
  const words = fixUrl(rawWords);
  const frame = useCurrentFrame();
  const t = frame / FPS - LEAD;
  const kw = keywordIdx(words, keyword);
  // chunk into short phrases: max 4 words, break after punctuation, never split the keyword phrase,
  // never leave a single word alone (merge it into the neighbour chunk)
  const chunks: number[][] = [];
  let cur: number[] = [];
  words.forEach((w, i) => {
    cur.push(i);
    const splitsKw = kw.has(i) && kw.has(i + 1);
    if (!splitsKw && (cur.length >= 4 || /[.,:;?!]$/.test(w.w))) { chunks.push(cur); cur = []; }
  });
  if (cur.length) chunks.push(cur);
  for (let ci = 0; ci < chunks.length && chunks.length > 1; ) {
    if (chunks[ci].length === 1) {
      if (ci > 0) { chunks[ci - 1].push(...chunks[ci]); chunks.splice(ci, 1); }
      else { chunks[1].unshift(...chunks[0]); chunks.splice(0, 1); }
    } else ci++;
  }
  let active = chunks.findIndex((c, ci) => t >= words[c[0]].start && (ci === chunks.length - 1 || t < words[chunks[ci + 1][0]].start));
  if (active < 0) active = t < 0 ? -1 : 0;
  if (active < 0) return null;
  return (
    <div style={{ position: 'absolute', left: 60, right: 60, bottom: 300, height: 260, display: 'flex', justifyContent: 'center', alignItems: 'flex-end', fontFamily }}>
      <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'center', alignItems: 'center', width: '100%', fontSize: 76, columnGap: '0.25em', rowGap: 8 }}>
        {chunks[active].filter((i) => t >= words[i].start).map((i) => {
          const w = words[i];
          const shown = true;
          const k = Math.max(0, Math.min(1, (t - w.start) / 0.12));
          const isKw = kw.has(i);
          return (
            <span key={i} style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.1, color: isKw ? '#04111f' : '#fff', background: isKw && shown ? accent : 'transparent', padding: isKw ? '2px 14px' : '2px 0', borderRadius: 18, opacity: shown ? 1 : 0, transform: `scale(${0.8 + 0.2 * k}) translateY(${(1 - k) * 14}px)`, textShadow: isKw ? 'none' : '0 4px 24px rgba(0,0,0,0.9)', boxShadow: isKw && shown ? `0 0 40px ${accent}aa` : 'none' }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Headline: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const p = useIn(2, 12, 110);
  return (
    <div style={{ position: 'absolute', top: 230, left: 70, right: 70, textAlign: 'center', fontFamily, transform: `translateY(${(1 - p) * 70}px) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05, color: '#fff', letterSpacing: -2, textShadow: `0 0 50px ${accent}66` }}>{text}</div>
      <div style={{ margin: '26px auto 0', width: 180 * p, height: 8, borderRadius: 8, background: accent, boxShadow: `0 0 20px ${accent}` }} />
    </div>
  );
};

// ---- scene bodies ---------------------------------------------------------------------------
const body: React.CSSProperties = { position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, fontFamily };

type BodyProps = { lang: Lang; words: Word[] };
const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
/** local frame at which the narration speaks `target` (first match), or null */
const spokenFrame = (words: Word[], target: string): number | null => {
  const w = words.find((x) => norm(x.w) === norm(target));
  return w ? Math.round((w.start + LEAD) * FPS) : null;
};

const HookBody: React.FC<BodyProps> = ({ lang }) => {
  const c = COPY[lang].hookCards;
  const frame = useCurrentFrame();
  const bar = interpolate(frame, [14, 60], [0, 100], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const q = 1 + 0.55 * Math.sin(Math.PI * clamp01((frame - 66) / 16)); // one pulse once the bar is full
  return (
    <div style={body}>
      <Pop delay={8} from="x"><div style={card(BLUE)}>
        <div style={{ color: '#94a3b8', fontWeight: 800, fontSize: 30, letterSpacing: 2 }}>{c.a.toUpperCase()}</div>
        <div style={{ color: '#fff', fontWeight: 800, fontSize: 48, margin: '12px 0 22px' }}>{c.aSub}</div>
        <div style={{ height: 22, borderRadius: 22, background: 'rgba(148,163,184,0.2)' }}><div style={{ width: `${bar}%`, height: '100%', borderRadius: 22, background: `linear-gradient(90deg, ${BLUE}, ${GREEN})` }} /></div>
      </div></Pop>
      <Pop delay={26} from="scale"><div style={{ color: '#64748b', fontWeight: 900, fontSize: 56 }}>vs.</div></Pop>
      <Pop delay={34} from="x"><div style={{ ...card(RED), position: 'relative' }}>
        <div style={{ color: '#fca5a5', fontWeight: 800, fontSize: 30, letterSpacing: 2 }}>{c.b.toUpperCase()}</div>
        <div style={{ color: '#fff', fontWeight: 800, fontSize: 48, margin: '12px 0 0' }}>{c.bSub}</div>
        <div style={{ position: 'absolute', right: 40, top: 20, fontSize: 120, fontWeight: 900, color: RED, opacity: 0.85, transform: `scale(${q})`, textShadow: q > 1.05 ? `0 0 40px ${RED}` : 'none' }}>?</div>
      </div></Pop>
    </div>
  );
};

const ProblemBody: React.FC<BodyProps> = ({ lang }) => {
  const frame = useCurrentFrame();
  return (
    <div style={body}>
      {COPY[lang].stats.map((s, i) => {
        const src = 'src' in s ? s.src : undefined;
        return (
          <Pop key={i} delay={10 + i * 12} from={i % 2 ? 'scale' : 'x'}>
            <div style={{ ...card(RED), position: 'relative' }}>
              <div style={{ color: '#fca5a5', fontWeight: 900, fontSize: i === 0 ? 120 : 84, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums' }}>
                {i === 0 ? `${Math.round(interpolate(frame, [12, 40], [0, 37], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' }))}${lang === 'de' ? ' %' : '%'}` : s.big}
              </div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 44, marginTop: 6 }}>{s.label}</div>
              {src ? <div style={{ position: 'absolute', right: 36, top: 30, color: '#94a3b8', fontWeight: 700, fontSize: 28 }}>{src}</div> : null}
            </div>
          </Pop>
        );
      })}
    </div>
  );
};

const GapTick: React.FC<{ fire: number }> = ({ fire }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const draw = clamp01((frame - fire) / 10);
  const pop = spring({ frame: frame - (fire + 10), fps, config: { damping: 8, stiffness: 200 } });
  const filled = frame >= fire + 10;
  const sc = filled ? 0.8 + 0.2 * pop + 0.12 * Math.sin(Math.PI * clamp01((frame - fire - 10) / 10)) : 1;
  return (
    <div style={{ width: 84, height: 84, borderRadius: 24, boxSizing: 'border-box', background: filled ? `${GREEN}33` : 'rgba(100,116,139,0.12)', border: `3px solid ${filled ? GREEN : '#64748b'}`, boxShadow: filled ? `0 0 30px ${GREEN}88` : 'none', transform: `scale(${sc})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      <svg width="60" height="60" viewBox="0 0 84 84" fill="none">
        <path d="M 16 44 L 34 62 L 68 22" pathLength={1} stroke={GREEN} strokeWidth={10} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - draw} />
      </svg>
    </div>
  );
};

const GapBody: React.FC<BodyProps> = ({ lang, words }) => {
  const c = COPY[lang];
  const targets = lang === 'en' ? ['shoulder', 'right', 'speed'] : ['schulterblick', 'vorfahrt', 'tempo'];
  return (
    <div style={body}>
      <Pop delay={6}><div style={{ display: 'flex', gap: 20, width: 920 }}>
        <div style={{ flex: 1, padding: '20px 24px', borderRadius: 24, background: 'rgba(100,116,139,0.18)', color: '#94a3b8', fontWeight: 800, fontSize: 34, textAlign: 'center', textDecoration: 'line-through' }}>{c.gapHead[0]}</div>
        <div style={{ flex: 1, padding: '20px 24px', borderRadius: 24, background: `${TEAL}22`, border: `2px solid ${TEAL}`, color: TEAL, fontWeight: 800, fontSize: 34, textAlign: 'center' }}>{c.gapHead[1]}</div>
      </div></Pop>
      {c.checks.map((it, i) => {
        const rowDelay = 18 + i * 14;
        const spoken = spokenFrame(words, targets[i]);
        const fire = Math.max(spoken ?? rowDelay + 10, rowDelay + 10);
        return (
          <Pop key={i} delay={rowDelay} from="x">
            <div style={{ ...card(TEAL), display: 'flex', alignItems: 'center', gap: 30 }}>
              <GapTick fire={fire} />
              <div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: 60 }}>{it.t}</div>
                {it.s ? <div style={{ color: '#94a3b8', fontWeight: 600, fontSize: 32 }}>{it.s}</div> : null}
              </div>
            </div>
          </Pop>
        );
      })}
    </div>
  );
};

const StepDot: React.FC<{ n: number; lit: number }> = ({ n, lit }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const on = frame >= lit;
  const p = spring({ frame: frame - lit, fps, config: { damping: 9, stiffness: 180 } });
  return (
    <div style={{ width: 60, height: 60, borderRadius: 60, background: on ? BLUE : '#334155', color: on ? '#fff' : '#94a3b8', boxShadow: on ? `0 0 26px ${BLUE}` : 'none', transform: `scale(${on ? 0.7 + 0.3 * p : 1})`, fontWeight: 900, fontSize: 34, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
  );
};

const ShakeOnce: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const frame = useCurrentFrame();
  const k = clamp01((frame - at) / 8);
  const x = frame < at || k >= 1 ? 0 : Math.sin(k * Math.PI * 6) * 3 * (1 - k);
  return <div style={{ transform: `translateX(${x}px)` }}>{children}</div>;
};

const SolutionBody: React.FC<BodyProps> = ({ lang }) => {
  const s = COPY[lang].sit;
  return (
    <div style={body}>
      <Pop delay={6} from="scale"><div style={{ ...card(BLUE), padding: '40px 44px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div style={{ color: BLUE, background: `${BLUE}22`, borderRadius: 30, padding: '8px 22px', fontWeight: 800, fontSize: 26, letterSpacing: 2 }}>{s.tag}</div>
          <div style={{ fontSize: 56 }}>🚦</div>
        </div>
        <div style={{ color: '#fff', fontWeight: 900, fontSize: 78, margin: '16px 0 22px' }}>{s.title}</div>
        {s.steps.map((t, i) => (
          <Pop key={i} delay={24 + i * 16} from="x">
            <div style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '16px 0', borderTop: '1px solid rgba(148,163,184,0.2)' }}>
              <StepDot n={i + 1} lit={30 + i * 16} />
              <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: 44 }}>{t}</div>
            </div>
          </Pop>
        ))}
      </div></Pop>
      <Pop delay={78}><ShakeOnce at={80}><div style={{ ...card(RED), padding: '24px 36px', color: '#fca5a5', fontWeight: 800, fontSize: 38 }}>⚠ {s.mistake}</div></ShakeOnce></Pop>
    </div>
  );
};

const LessonsBody: React.FC<BodyProps> = ({ lang }) => {
  const l = COPY[lang].lessons;
  const frame = useCurrentFrame();
  const draw = clamp01((frame - 30) / 14);
  const text = `✎ ${l.afterS}`;
  const n = Math.floor(Math.max(0, frame - 62) * 1.3);
  return (
    <div style={body}>
      <Pop delay={8} from="x"><div style={card(BLUE)}>
        <div style={{ color: BLUE, fontWeight: 800, fontSize: 28, letterSpacing: 2 }}>{l.before}</div>
        <div style={{ color: '#fff', fontWeight: 800, fontSize: 56, margin: '10px 0 4px' }}>{l.beforeT}</div>
        <div style={{ color: '#94a3b8', fontWeight: 600, fontSize: 34 }}>{l.beforeS}</div>
      </div></Pop>
      <svg width="80" height="90" viewBox="0 0 80 90" fill="none" style={{ margin: '-6px 0' }}>
        <path d="M 40 4 L 40 80" pathLength={1} stroke={TEAL} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - draw} />
        <path d="M 16 56 L 40 82 L 64 56" pathLength={1} stroke={TEAL} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - clamp01((draw - 0.8) / 0.2)} />
      </svg>
      <Pop delay={44} from="x"><div style={card(TEAL)}>
        <div style={{ color: TEAL, fontWeight: 800, fontSize: 28, letterSpacing: 2 }}>{l.after}</div>
        <div style={{ color: '#fff', fontWeight: 800, fontSize: 56, margin: '10px 0 14px' }}>{l.afterT}</div>
        <div style={{ background: `${RED}1f`, borderRadius: 20, padding: '14px 22px', fontWeight: 700, fontSize: 34 }}>
          <span style={{ color: '#fca5a5' }}>{text.slice(0, n)}</span><span style={{ color: 'transparent' }}>{text.slice(n)}</span>
        </div>
      </div></Pop>
    </div>
  );
};

const CtaBody: React.FC<BodyProps> = ({ lang }) => {
  const c = COPY[lang].cta;
  const pulse = 1 + Math.sin(useCurrentFrame() / 8) * 0.015;
  return (
    <div style={{ ...body, top: 520, gap: 40 }}>
      <Pop delay={4} from="scale"><Img src={staticFile('icon-512.png')} style={{ width: 300, height: 300, borderRadius: 70, boxShadow: `0 0 90px ${BLUE}99` }} /></Pop>
      <Pop delay={14}><div style={{ fontSize: 60, fontWeight: 900, letterSpacing: -1 }}><span style={{ color: '#f8fafc' }}>Drive</span><span style={{ color: BLUE }}>DE</span></div></Pop>
      <Pop delay={26} from="scale"><div style={{ fontSize: 56, fontWeight: 800, color: '#fff', background: BLUE, borderRadius: 30, padding: '26px 64px', boxShadow: `0 24px 70px -10px ${BLUE}aa`, transform: `scale(${pulse})` }}>{c.sub}</div></Pop>
    </div>
  );
};

const BODIES: Record<Id, React.FC<BodyProps>> = { hook: HookBody, problem: ProblemBody, gap: GapBody, solution: SolutionBody, lessons: LessonsBody, cta: CtaBody };

// ---- composition ----------------------------------------------------------------------------
export const ShortWhyDrivede: React.FC<{ lang: Lang }> = ({ lang }) => {
  const frame = useCurrentFrame();
  const scenes = layout(lang);
  const total = whyFrames(lang);
  const pb = scenes[1];
  const red = interpolate(frame, [pb.from - 8, pb.from + 8, pb.from + pb.frames - 8, pb.from + pb.frames + 8], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' });
  const c = COPY[lang];
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Backdrop red={red} />
      {scenes.map((s) => {
        const id = s.id as Id;
        const Body = BODIES[id];
        const accent = id === 'problem' ? RED : TEAL;
        return (
          <Sequence key={id} from={s.from} durationInFrames={s.frames}>
            <Headline text={c.headline[id]} accent={accent} />
            <Body lang={lang} words={s.words} />
            <Captions words={s.words} keyword={c.keyword[id]} accent={accent} />
            <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile(s.audio)} /></Sequence>
          </Sequence>
        );
      })}
      <Chrome lang={lang} scenes={scenes} total={total} />
    </AbsoluteFill>
  );
};
