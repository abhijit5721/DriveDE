/** Word-synced kinetic captions with keyword highlight. */
import React from 'react';
import { useCurrentFrame } from 'remotion';
import { FPS, LEAD, fontFamily } from './theme.ts';
import { norm } from './parts.tsx';
import type { Word } from './types.ts';

function keywordIdx(words: Word[], keyword: string): Set<number> {
  const k = keyword.split(' ').map(norm);
  for (let i = 0; i + k.length <= words.length; i++) {
    if (k.every((t, j) => norm(words[i + j].w) === t)) return new Set(k.map((_, j) => i + j));
  }
  return new Set();
}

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

export const Captions: React.FC<{ words: Word[]; keyword: string; accent: string }> = ({ words: rawWords, keyword, accent }) => {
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
          const k = Math.max(0, Math.min(1, (t - w.start) / 0.12));
          const isKw = kw.has(i);
          return (
            <span key={i} style={{ fontSize: 76, fontWeight: 900, lineHeight: 1.1, color: isKw ? '#04111f' : '#fff', background: isKw ? accent : 'transparent', padding: isKw ? '2px 14px' : '2px 0', borderRadius: 18, opacity: 1, transform: `scale(${0.8 + 0.2 * k}) translateY(${(1 - k) * 14}px)`, textShadow: isKw ? 'none' : '0 4px 24px rgba(0,0,0,0.9)', boxShadow: isKw ? `0 0 40px ${accent}aa` : 'none' }}>
              {w.w}
            </span>
          );
        })}
      </div>
    </div>
  );
};
