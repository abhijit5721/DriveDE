/**
 * Data-driven motion-graphics reel, 1080x1920 @ 30fps, no screen recordings.
 * Episode copy: content/reels/<slug>.json. Voice + word timestamps: src/reels/<slug>.json + public/vo-reel/<slug>/<lang>/<scene>.mp3
 * (record/make-vo-reel.py). Scene length follows the audio. Registered as `reel-<slug>-<lang>` in Root.tsx.
 */
import React from 'react';
import { AbsoluteFill, Audio, Sequence, interpolate, staticFile, useCurrentFrame } from 'remotion';
import { FPS, LEAD, PALETTE, STEP_WORD, fontFamily } from './theme.ts';
import { Backdrop, Chrome, Headline } from './ReelFrame.tsx';
import { Captions } from './captions.tsx';
import { BlockView } from './blocks.tsx';
import { layoutReel } from './registry.ts';
import type { Lang } from './types.ts';

export const Reel: React.FC<{ slug: string; lang: Lang }> = ({ slug, lang }) => {
  const frame = useCurrentFrame();
  const scenes = layoutReel(slug, lang);
  const total = scenes.reduce((a, s) => a + s.frames, 0);
  const stepTotal = scenes.filter((s) => s.stepLabel).length;
  let n = 0;
  const chromeScenes = scenes.map((s) => ({ from: s.from, frames: s.frames, accent: PALETTE[s.palette].accent, stepLabel: !!s.stepLabel, stepNo: s.stepLabel ? ++n : n }));
  // backdrop fades to red around every red-palette scene
  const red = scenes
    .filter((s) => s.palette === 'red')
    .reduce((m, s) => Math.max(m, interpolate(frame, [s.from - 8, s.from + 8, s.from + s.frames - 8, s.from + s.frames + 8], [0, 1, 1, 0], { extrapolateLeft: 'clamp', extrapolateRight: 'clamp' })), 0);
  return (
    <AbsoluteFill style={{ fontFamily }}>
      <Backdrop red={red} />
      {scenes.map((s) => {
        const pal = PALETTE[s.palette];
        return (
          <Sequence key={s.id} from={s.from} durationInFrames={s.frames}>
            <Headline text={s.headline} accent={pal.accent} />
            <BlockView block={s.block} words={s.words} accent={pal.accent} light={pal.light} />
            <Captions words={s.words} keyword={s.keyword} accent={pal.accent} />
            <Sequence from={Math.round(LEAD * FPS)}><Audio src={staticFile(s.audio)} /></Sequence>
          </Sequence>
        );
      })}
      <Chrome stepWord={STEP_WORD[lang]} scenes={chromeScenes} stepTotal={stepTotal} total={total} />
    </AbsoluteFill>
  );
};
