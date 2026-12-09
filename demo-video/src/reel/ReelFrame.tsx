/** Reel chrome: animated backdrop (glow + particles), top bar (STEP pill, progress, timer), @drivedeapp badge, headline. */
import React from 'react';
import { AbsoluteFill, random, useCurrentFrame } from 'remotion';
import { BG, BLUE, FPS, RED, TEAL, fontFamily } from './theme.ts';
import { useIn } from './parts.tsx';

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

/** `red` 0..1 cross-fades the blue glow to red */
export const Backdrop: React.FC<{ red: number }> = ({ red }) => {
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

export type ChromeScene = { from: number; frames: number; accent: string; stepLabel: boolean; stepNo: number };

export const Chrome: React.FC<{ stepWord: string; scenes: ChromeScene[]; stepTotal: number; total: number }> = ({ stepWord, scenes, stepTotal, total }) => {
  const frame = useCurrentFrame();
  const cur = scenes.find((s) => frame >= s.from && frame < s.from + s.frames) ?? scenes[0];
  const sec = Math.floor(frame / FPS);
  const ts = `${String(Math.floor(sec / 60)).padStart(2, '0')}:${String(sec % 60).padStart(2, '0')}`;
  const accent = cur.accent;
  const showStep = cur.stepLabel;
  return (
    <>
      <div style={{ position: 'absolute', top: 70, left: 60, right: 60, display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontFamily }}>
        <div style={{ height: 58, minWidth: 250, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 28px', borderRadius: 40, background: showStep ? `${accent}22` : 'transparent', border: showStep ? `2px solid ${accent}` : '2px solid transparent', color: accent, fontWeight: 800, fontSize: 28, letterSpacing: 3, opacity: showStep ? 1 : 0 }}>
          {stepWord} {String(cur.stepNo).padStart(2, '0')} / {String(stepTotal).padStart(2, '0')}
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

export const Headline: React.FC<{ text: string; accent: string }> = ({ text, accent }) => {
  const p = useIn(2, 12, 110);
  return (
    <div style={{ position: 'absolute', top: 230, left: 70, right: 70, textAlign: 'center', fontFamily, transform: `translateY(${(1 - p) * 70}px) scale(${0.9 + 0.1 * p})`, opacity: Math.min(1, p * 1.5) }}>
      <div style={{ fontSize: 96, fontWeight: 900, lineHeight: 1.05, color: '#fff', letterSpacing: -2, textShadow: `0 0 50px ${accent}66` }}>{text}</div>
      <div style={{ margin: '26px auto 0', width: 180 * p, height: 8, borderRadius: 8, background: accent, boxShadow: `0 0 20px ${accent}` }} />
    </div>
  );
};
