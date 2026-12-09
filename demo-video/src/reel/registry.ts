/**
 * Finds every episode (content/reels/<slug>.json) and its generated timings (src/reels/<slug>.json) at bundle time.
 * Adding an episode file + running record/make-vo-reel.py <slug> is all it takes to get `reel-<slug>-<lang>`.
 */
import { FPS, LEAD, TAIL } from './theme.ts';
import type { Episode, Lang, SceneDef, Timings, VoScene } from './types.ts';

const epCtx = require.context('../../content/reels', false, /\.json$/);
const tmCtx = require.context('../reels', false, /\.json$/);

const slugOf = (key: string) => key.replace(/^\.\//, '').replace(/\.json$/, '');
const load = <T,>(ctx: { (id: string): unknown }, key: string): T => {
  const m = ctx(key) as { default?: T };
  return (m.default ?? m) as T;
};

const episodes: Record<string, Episode> = {};
epCtx.keys().forEach((k) => { episodes[slugOf(k)] = load<Episode>(epCtx, k); });
const timings: Record<string, Timings> = {};
tmCtx.keys().forEach((k) => { timings[slugOf(k)] = load<Timings>(tmCtx, k); });

export type LaidScene = SceneDef & VoScene & { from: number; frames: number };

/** scenes of an episode in one language, merged with the generated voice timings and laid out on the timeline */
export function layoutReel(slug: string, lang: Lang): LaidScene[] {
  const defs = episodes[slug]?.[lang]?.scenes;
  const vo = timings[slug]?.[lang]?.scenes;
  if (!defs) throw new Error(`reel "${slug}" has no ${lang} scenes (content/reels/${slug}.json)`);
  if (!vo) throw new Error(`reel "${slug}" ${lang} has no timings: run python record/make-vo-reel.py ${slug} --lang ${lang}`);
  let from = 0;
  return defs.map((d, i) => {
    const v = vo[i];
    if (!v || v.id !== d.id || v.text !== d.text) throw new Error(`reel "${slug}" ${lang} scene "${d.id}": timings are stale, rerun python record/make-vo-reel.py ${slug} --lang ${lang}`);
    const frames = Math.ceil((LEAD + v.durationSec + TAIL) * FPS);
    const o = { ...d, ...v, from, frames };
    from += frames;
    return o;
  });
}

export const reelFrames = (slug: string, lang: Lang) => layoutReel(slug, lang).reduce((a, s) => a + s.frames, 0);

export type ReelEntry = { slug: string; lang: Lang; frames: number; ids: string[] };

/** one entry per episode per language that has both scenes and timings; ids = composition ids to register */
export function listReels(): ReelEntry[] {
  const out: ReelEntry[] = [];
  Object.keys(episodes).sort().forEach((slug) => {
    (['en', 'de'] as const).forEach((lang) => {
      if (!episodes[slug][lang]) return;
      if (!timings[slug]?.[lang]) {
        console.warn(`reel "${slug}" ${lang}: no timings yet (run python record/make-vo-reel.py ${slug}), composition skipped`);
        return;
      }
      const legacy = episodes[slug].legacyId;
      out.push({ slug, lang, frames: reelFrames(slug, lang), ids: [`reel-${slug}-${lang}`, ...(legacy ? [`${legacy}-${lang}`] : [])] });
    });
  });
  return out;
}
