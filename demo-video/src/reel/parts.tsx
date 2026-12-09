/** Shared building blocks: spring helpers, card style, animated tick/cross, step dot, shake, typewriter, arrow. */
import React from 'react';
import { spring, useCurrentFrame, useVideoConfig } from 'remotion';
import { BLUE, FPS, GREEN, LEAD, RED, TEAL } from './theme.ts';
import type { Word } from './types.ts';

export const clamp01 = (x: number) => Math.max(0, Math.min(1, x));
export const norm = (s: string) => s.toLowerCase().replace(/[^\p{L}\p{N}]/gu, '');

/** local frame at which the narration speaks `target` (first match), or null */
export const spokenFrame = (words: Word[], target?: string): number | null => {
  if (!target) return null;
  const w = words.find((x) => norm(x.w) === norm(target));
  return w ? Math.round((w.start + LEAD) * FPS) : null;
};

export const useIn = (delay = 0, damping = 14, stiffness = 120) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  return spring({ frame: frame - delay, fps, config: { damping, stiffness } });
};

export const Pop: React.FC<{ delay?: number; from?: 'y' | 'x' | 'scale'; children: React.ReactNode; style?: React.CSSProperties }> = ({ delay = 0, from = 'y', children, style }) => {
  const p = useIn(delay);
  const tr = from === 'y' ? `translateY(${(1 - p) * 90}px)` : from === 'x' ? `translateX(${(1 - p) * -140}px)` : `scale(${0.7 + 0.3 * p})`;
  return <div style={{ opacity: Math.min(1, p * 1.6), transform: tr, ...style }}>{children}</div>;
};

export const card = (accent: string): React.CSSProperties => ({
  background: 'linear-gradient(160deg, rgba(20,30,52,0.92), rgba(10,16,30,0.92))',
  border: `2px solid ${accent}55`,
  borderRadius: 36,
  padding: '34px 42px',
  boxShadow: `0 30px 80px -30px ${accent}88, inset 0 1px 0 rgba(255,255,255,0.06)`,
  width: 920,
  boxSizing: 'border-box',
});

/** layout of the scene body under the headline */
export const bodyStyle = (fontFamily: string): React.CSSProperties => ({ position: 'absolute', top: 560, left: 0, right: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 34, fontFamily });

/** boxed symbol that draws itself at frame `fire` (green tick, or red cross) */
export const AnimTick: React.FC<{ fire: number; variant?: 'check' | 'cross' }> = ({ fire, variant = 'check' }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const color = variant === 'cross' ? RED : GREEN;
  const draw = clamp01((frame - fire) / 10);
  const pop = spring({ frame: frame - (fire + 10), fps, config: { damping: 8, stiffness: 200 } });
  const filled = frame >= fire + 10;
  const sc = filled ? 0.8 + 0.2 * pop + 0.12 * Math.sin(Math.PI * clamp01((frame - fire - 10) / 10)) : 1;
  const stroke = { stroke: color, strokeWidth: 10, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, strokeDasharray: 1 };
  return (
    <div style={{ width: 84, height: 84, borderRadius: 24, boxSizing: 'border-box', background: filled ? `${color}33` : 'rgba(100,116,139,0.12)', border: `3px solid ${filled ? color : '#64748b'}`, boxShadow: filled ? `0 0 30px ${color}88` : 'none', transform: `scale(${sc})`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
      <svg width="60" height="60" viewBox="0 0 84 84" fill="none">
        {variant === 'cross' ? (
          <>
            <path d="M 22 22 L 62 62" pathLength={1} {...stroke} strokeDashoffset={1 - clamp01(draw * 2)} />
            <path d="M 62 22 L 22 62" pathLength={1} {...stroke} strokeDashoffset={1 - clamp01(draw * 2 - 1)} />
          </>
        ) : (
          <path d="M 16 44 L 34 62 L 68 22" pathLength={1} {...stroke} strokeDashoffset={1 - draw} />
        )}
      </svg>
    </div>
  );
};

/** big drawn tick or cross used as a card mark */
export const BigMark: React.FC<{ kind: 'tick' | 'cross'; color: string; fire: number; scale?: number }> = ({ kind, color, fire, scale = 1 }) => {
  const frame = useCurrentFrame();
  const draw = clamp01((frame - fire) / 12);
  const stroke = { stroke: color, strokeWidth: 14, strokeLinecap: 'round' as const, strokeLinejoin: 'round' as const, strokeDasharray: 1 };
  return (
    <svg width="110" height="110" viewBox="0 0 110 110" fill="none" style={{ transform: `scale(${scale})`, filter: `drop-shadow(0 0 16px ${color})` }}>
      {kind === 'cross' ? (
        <>
          <path d="M 24 24 L 86 86" pathLength={1} {...stroke} strokeDashoffset={1 - clamp01(draw * 2)} />
          <path d="M 86 24 L 24 86" pathLength={1} {...stroke} strokeDashoffset={1 - clamp01(draw * 2 - 1)} />
        </>
      ) : (
        <path d="M 20 58 L 46 84 L 90 28" pathLength={1} {...stroke} strokeDashoffset={1 - draw} />
      )}
    </svg>
  );
};

export const StepDot: React.FC<{ n: number | string; lit: number; size?: number }> = ({ n, lit, size = 60 }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const on = frame >= lit;
  const p = spring({ frame: frame - lit, fps, config: { damping: 9, stiffness: 180 } });
  return (
    <div style={{ width: size, height: size, borderRadius: size, flexShrink: 0, background: on ? BLUE : '#334155', color: on ? '#fff' : '#94a3b8', boxShadow: on ? `0 0 26px ${BLUE}` : 'none', transform: `scale(${on ? 0.7 + 0.3 * p : 1})`, fontWeight: 900, fontSize: Math.round(size * 0.57), display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{n}</div>
  );
};

export const ShakeOnce: React.FC<{ at: number; children: React.ReactNode }> = ({ at, children }) => {
  const frame = useCurrentFrame();
  const k = clamp01((frame - at) / 8);
  const x = frame < at || k >= 1 ? 0 : Math.sin(k * Math.PI * 6) * 3 * (1 - k);
  return <div style={{ transform: `translateX(${x}px)` }}>{children}</div>;
};

/** text typed in from local frame `start`; the untyped rest stays invisible so the line does not reflow */
export const Typewriter: React.FC<{ text: string; start: number; color: string; perFrame?: number }> = ({ text, start, color, perFrame = 1.3 }) => {
  const frame = useCurrentFrame();
  const n = Math.floor(Math.max(0, frame - start) * perFrame);
  return (
    <>
      <span style={{ color }}>{text.slice(0, n)}</span>
      <span style={{ color: 'transparent' }}>{text.slice(n)}</span>
    </>
  );
};

/** downward arrow that draws itself from local frame `start` */
export const ArrowDraw: React.FC<{ start: number; color?: string }> = ({ start, color = TEAL }) => {
  const frame = useCurrentFrame();
  const draw = clamp01((frame - start) / 14);
  return (
    <svg width="80" height="90" viewBox="0 0 80 90" fill="none" style={{ margin: '-6px 0' }}>
      <path d="M 40 4 L 40 80" pathLength={1} stroke={color} strokeWidth={9} strokeLinecap="round" strokeDasharray={1} strokeDashoffset={1 - draw} />
      <path d="M 16 56 L 40 82 L 64 56" pathLength={1} stroke={color} strokeWidth={9} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={1} strokeDashoffset={1 - clamp01((draw - 0.8) / 0.2)} />
    </svg>
  );
};
