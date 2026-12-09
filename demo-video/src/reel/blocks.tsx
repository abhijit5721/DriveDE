/** Scene body blocks. Each renders under the headline; all timings are local to the scene (frame 0 = scene start). */
import React from 'react';
import { Img, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { BLUE, RED, TEAL, TONE, fontFamily } from './theme.ts';
import { AnimTick, ArrowDraw, BigMark, Pop, ShakeOnce, StepDot, Typewriter, bodyStyle, card, clamp01, spokenFrame } from './parts.tsx';
import type { Block, StepItem, Tone, VersusCard, Word } from './types.ts';

type P<T extends Block['type']> = { block: Extract<Block, { type: T }>; words: Word[]; accent: string; light: string };
const body = bodyStyle(fontFamily);
const clampOpt = { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' } as const;

// ---- versus: two cards -----------------------------------------------------------------------
export const VersusBlock: React.FC<P<'versus'>> = ({ block }) => {
  const frame = useCurrentFrame();
  const bar = interpolate(frame, [14, 60], [0, 100], clampOpt);
  const q = 1 + 0.55 * Math.sin(Math.PI * clamp01((frame - 66) / 16)); // one pulse once the bar is full
  const one = (c: VersusCard, defTone: Tone, delay: number, markFire: number) => {
    const tone = TONE[c.tone ?? defTone];
    const drawn = c.mark === 'tick' || c.mark === 'cross';
    return (
      <Pop delay={delay} from="x">
        <div style={{ ...card(tone.accent), position: 'relative', ...(drawn ? { padding: '34px 160px 34px 42px' } : {}) }}>
          <div style={{ color: tone.label, fontWeight: 800, fontSize: 30, letterSpacing: 2 }}>{c.label.toUpperCase()}</div>
          <div style={{ color: '#fff', fontWeight: 800, fontSize: 48, margin: `12px 0 ${c.bar ? 22 : 0}px` }}>{c.title}</div>
          {c.sub ? <div style={{ color: '#94a3b8', fontWeight: 600, fontSize: 34, marginTop: 6 }}>{c.sub}</div> : null}
          {c.bar ? <div style={{ height: 22, borderRadius: 22, background: 'rgba(148,163,184,0.2)' }}><div style={{ width: `${bar}%`, height: '100%', borderRadius: 22, background: `linear-gradient(90deg, ${BLUE}, #34d399)` }} /></div> : null}
          {c.mark && drawn ? (
            <div style={{ position: 'absolute', right: 40, top: '50%', marginTop: -55, opacity: 0.95 }}>
              <BigMark kind={c.mark as 'tick' | 'cross'} color={tone.accent} fire={markFire} scale={q} />
            </div>
          ) : c.mark ? (
            <div style={{ position: 'absolute', right: 40, top: 20, fontSize: 120, fontWeight: 900, color: tone.accent, opacity: 0.85, transform: `scale(${q})`, textShadow: q > 1.05 ? `0 0 40px ${tone.accent}` : 'none' }}>{c.mark}</div>
          ) : null}
        </div>
      </Pop>
    );
  };
  return (
    <div style={body}>
      {one(block.a, 'blue', 8, 30)}
      <Pop delay={26} from="scale"><div style={{ color: '#64748b', fontWeight: 900, fontSize: 56 }}>{block.sep ?? 'vs.'}</div></Pop>
      {one(block.b, 'red', 34, 56)}
      {block.src ? <Pop delay={50}><div style={{ color: '#94a3b8', fontWeight: 700, fontSize: 30 }}>{block.src}</div></Pop> : null}
    </div>
  );
};

// ---- stats: up to 3 big-number cards, count-up for plain numbers ----------------------------
export const StatsBlock: React.FC<P<'stats'>> = ({ block, accent, light }) => {
  const frame = useCurrentFrame();
  return (
    <div style={body}>
      {block.items.slice(0, 3).map((s, i) => {
        const m = /^(\D*)(\d+)(\D*)$/.exec(s.big);
        const big = m ? `${m[1]}${Math.round(interpolate(frame, [12 + i * 12, 40 + i * 12], [0, Number(m[2])], clampOpt))}${m[3]}` : s.big;
        return (
          <Pop key={i} delay={10 + i * 12} from={i % 2 ? 'scale' : 'x'}>
            <div style={{ ...card(accent), position: 'relative' }}>
              <div style={{ color: light, fontWeight: 900, fontSize: i === 0 ? 120 : 84, lineHeight: 1.05, fontVariantNumeric: 'tabular-nums' }}>{big}</div>
              <div style={{ color: '#fff', fontWeight: 700, fontSize: 44, marginTop: 6 }}>{s.label}</div>
              {s.src ? <div style={{ position: 'absolute', right: 36, top: 30, color: '#94a3b8', fontWeight: 700, fontSize: 28 }}>{s.src}</div> : null}
            </div>
          </Pop>
        );
      })}
    </div>
  );
};

// ---- checklist: rows whose tick (or red X) fires when the narration says the row's word -------
export const ChecklistBlock: React.FC<P<'checklist'>> = ({ block, words }) => {
  const cross = block.variant === 'cross';
  const rowAccent = cross ? RED : TEAL;
  return (
    <div style={body}>
      {block.head ? (
        <Pop delay={6}><div style={{ display: 'flex', gap: 20, width: 920 }}>
          <div style={{ flex: 1, padding: '20px 24px', borderRadius: 24, background: 'rgba(100,116,139,0.18)', color: '#94a3b8', fontWeight: 800, fontSize: 34, textAlign: 'center', textDecoration: 'line-through' }}>{block.head[0]}</div>
          <div style={{ flex: 1, padding: '20px 24px', borderRadius: 24, background: `${TEAL}22`, border: `2px solid ${TEAL}`, color: TEAL, fontWeight: 800, fontSize: 34, textAlign: 'center' }}>{block.head[1]}</div>
        </div></Pop>
      ) : null}
      {block.items.map((it, i) => {
        const rowDelay = 18 + i * 14;
        const spoken = spokenFrame(words, it.word);
        const fire = Math.max(spoken ?? rowDelay + 10, rowDelay + 10);
        return (
          <Pop key={i} delay={rowDelay} from="x">
            <div style={{ ...card(rowAccent), display: 'flex', alignItems: 'center', gap: 30 }}>
              <AnimTick fire={fire} variant={cross ? 'cross' : 'check'} />
              <div>
                <div style={{ color: '#fff', fontWeight: 800, fontSize: it.t.length > 17 ? 50 : 60 }}>{it.t}</div>
                {it.s ? <div style={{ color: '#94a3b8', fontWeight: 600, fontSize: 32 }}>{it.s}</div> : null}
              </div>
            </div>
          </Pop>
        );
      })}
    </div>
  );
};

// ---- numbered: rows lighting up in turn, optional warning row that shakes --------------------
export const NumberedBlock: React.FC<P<'numbered'>> = ({ block, words }) => {
  const stepOf = (s: StepItem) => (typeof s === 'string' ? { t: s, word: undefined } : s);
  return (
    <div style={body}>
      <Pop delay={6} from="scale"><div style={{ ...card(BLUE), padding: '40px 44px' }}>
        {block.tag || block.icon ? (
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            {block.tag ? <div style={{ color: BLUE, background: `${BLUE}22`, borderRadius: 30, padding: '8px 22px', fontWeight: 800, fontSize: 26, letterSpacing: 2 }}>{block.tag}</div> : <div />}
            {block.icon ? <div style={{ fontSize: 56 }}>{block.icon}</div> : null}
          </div>
        ) : null}
        {block.title ? <div style={{ color: '#fff', fontWeight: 900, fontSize: block.title.length > 13 ? 60 : 78, margin: '16px 0 22px' }}>{block.title}</div> : null}
        {block.steps.map((raw, i) => {
          const s = stepOf(raw);
          const lit = Math.max(spokenFrame(words, s.word) ?? 0, 30 + i * 16);
          return (
            <Pop key={i} delay={24 + i * 16} from="x">
              <div style={{ display: 'flex', alignItems: 'center', gap: 24, padding: '16px 0', borderTop: '1px solid rgba(148,163,184,0.2)' }}>
                <StepDot n={i + 1} lit={lit} />
                <div style={{ color: '#e2e8f0', fontWeight: 700, fontSize: s.t.length > 26 ? 38 : 44 }}>{s.t}</div>
              </div>
            </Pop>
          );
        })}
      </div></Pop>
      {block.warning ? (
        <Pop delay={78}><ShakeOnce at={80}><div style={{ ...card(RED), padding: '24px 36px', color: '#fca5a5', fontWeight: 800, fontSize: 38 }}>{'⚠'} {block.warning}</div></ShakeOnce></Pop>
      ) : null}
    </div>
  );
};

// ---- beforeAfter: two cards, drawn arrow, typed note ------------------------------------------
const NOTE_TONE: Record<Tone, { bg: string; fg: string }> = {
  red: { bg: `${RED}1f`, fg: '#fca5a5' },
  green: { bg: '#34d3991f', fg: '#86efac' },
  blue: { bg: `${BLUE}1f`, fg: '#93c5fd' },
};
export const BeforeAfterBlock: React.FC<P<'beforeAfter'>> = ({ block }) => {
  const { a, b } = block;
  const nt = NOTE_TONE[block.noteTone ?? 'red'];
  return (
    <div style={body}>
      <Pop delay={8} from="x"><div style={card(BLUE)}>
        <div style={{ color: BLUE, fontWeight: 800, fontSize: 28, letterSpacing: 2 }}>{a.label}</div>
        <div style={{ color: '#fff', fontWeight: 800, fontSize: 56, margin: '10px 0 4px' }}>{a.title}</div>
        {a.sub ? <div style={{ color: '#94a3b8', fontWeight: 600, fontSize: 34 }}>{a.sub}</div> : null}
      </div></Pop>
      <ArrowDraw start={30} />
      <Pop delay={44} from="x"><div style={card(TEAL)}>
        <div style={{ color: TEAL, fontWeight: 800, fontSize: 28, letterSpacing: 2 }}>{b.label}</div>
        <div style={{ color: '#fff', fontWeight: 800, fontSize: 56, margin: '10px 0 14px' }}>{b.title}</div>
        <div style={{ background: nt.bg, borderRadius: 20, padding: '14px 22px', fontWeight: 700, fontSize: 34 }}>
          <Typewriter text={block.noteIcon ? `${block.noteIcon} ${block.note}` : block.note} start={62} color={nt.fg} />
        </div>
      </div></Pop>
    </div>
  );
};

// ---- timeline: vertical steps with optional duration/qualifier pill ----------------------------
export const TimelineBlock: React.FC<P<'timeline'>> = ({ block, words }) => {
  const frame = useCurrentFrame();
  const lits = block.steps.map((s, i) => Math.max(spokenFrame(words, s.word) ?? 0, 30 + i * 18));
  return (
    <div style={body}>
      <Pop delay={6} from="scale"><div style={{ ...card(TEAL), padding: '36px 44px' }}>
        {block.title ? <div style={{ color: '#fff', fontWeight: 900, fontSize: 56, marginBottom: 14 }}>{block.title}</div> : null}
        {block.steps.map((s, i) => {
          const last = i === block.steps.length - 1;
          const lineOn = !last && frame >= lits[i + 1];
          return (
            <Pop key={i} delay={20 + i * 18} from="x">
              <div style={{ display: 'flex', alignItems: 'stretch', gap: 28 }}>
                <div style={{ width: 60, display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
                  <StepDot n={i + 1} lit={lits[i]} />
                  {!last ? <div style={{ flex: 1, width: 6, minHeight: 50, margin: '6px 0', borderRadius: 6, background: lineOn ? TEAL : '#334155', boxShadow: lineOn ? `0 0 12px ${TEAL}` : 'none' }} /> : null}
                </div>
                <div style={{ flex: 1, display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 16, paddingTop: 4, paddingBottom: last ? 0 : 18 }}>
                  <div style={{ color: '#e2e8f0', fontWeight: 800, fontSize: s.t.length > 16 ? 46 : 52, lineHeight: 1.15 }}>{s.t}</div>
                  {s.d ? <div style={{ color: TEAL, background: `${TEAL}22`, border: `2px solid ${TEAL}66`, borderRadius: 30, padding: '6px 20px', fontWeight: 800, fontSize: 28, whiteSpace: 'nowrap', marginTop: 6 }}>{s.d}</div> : null}
                </div>
              </div>
            </Pop>
          );
        })}
      </div></Pop>
    </div>
  );
};

// ---- cta: logo + wordmark + optional url + pill ------------------------------------------------
export const CtaBlock: React.FC<P<'cta'>> = ({ block }) => {
  const pulse = 1 + Math.sin(useCurrentFrame() / 8) * 0.015;
  return (
    <div style={{ ...body, top: 520, gap: 40 }}>
      <Pop delay={4} from="scale"><Img src={staticFile('icon-512.png')} style={{ width: 300, height: 300, borderRadius: 70, boxShadow: `0 0 90px ${BLUE}99` }} /></Pop>
      <Pop delay={14}><div style={{ fontSize: 60, fontWeight: 900, letterSpacing: -1 }}><span style={{ color: '#f8fafc' }}>Drive</span><span style={{ color: BLUE }}>DE</span></div></Pop>
      {block.url ? <Pop delay={20}><div style={{ fontSize: 52, fontWeight: 800, color: TEAL, marginTop: -10 }}>{block.url}</div></Pop> : null}
      <Pop delay={26} from="scale"><div style={{ fontSize: 56, fontWeight: 800, color: '#fff', background: BLUE, borderRadius: 30, padding: '26px 64px', boxShadow: `0 24px 70px -10px ${BLUE}aa`, transform: `scale(${pulse})` }}>{block.pill}</div></Pop>
    </div>
  );
};

export type BlockProps = { block: Block; words: Word[]; accent: string; light: string };
export const BlockView: React.FC<BlockProps> = (p) => {
  const b = p.block;
  switch (b.type) {
    case 'versus': return <VersusBlock {...p} block={b} />;
    case 'stats': return <StatsBlock {...p} block={b} />;
    case 'checklist': return <ChecklistBlock {...p} block={b} />;
    case 'numbered': return <NumberedBlock {...p} block={b} />;
    case 'beforeAfter': return <BeforeAfterBlock {...p} block={b} />;
    case 'timeline': return <TimelineBlock {...p} block={b} />;
    case 'cta': return <CtaBlock {...p} block={b} />;
  }
};
