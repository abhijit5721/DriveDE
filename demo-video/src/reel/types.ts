/**
 * Data format of a reel episode (content/reels/<slug>.json) and of its generated timings (src/reels/<slug>.json).
 * See content/reels/README.md.
 */
export type Lang = 'en' | 'de';
export type Word = { w: string; start: number; end: number };
export type VoScene = { id: string; text: string; audio: string; durationSec: number; words: Word[] };

/** scene colour family: blue = default cyan accent, red = problem/mistake (also reddens the backdrop), green = success */
export type Palette = 'blue' | 'red' | 'green';
export type Tone = 'blue' | 'red' | 'green';

/** `mark`: 'tick' | 'cross' draw an animated symbol, any other string (e.g. "?") is shown as big text */
export type VersusCard = { label: string; title: string; sub?: string; tone?: Tone; bar?: boolean; mark?: string };
export type StatItem = { big: string; label: string; src?: string };
export type CheckItem = { t: string; s?: string; word?: string };
export type StepItem = string | { t: string; word?: string };
export type TimelineStep = { t: string; d?: string; word?: string };

export type Block =
  | { type: 'versus'; a: VersusCard; b: VersusCard; sep?: string; src?: string }
  | { type: 'stats'; items: StatItem[] }
  | { type: 'checklist'; variant?: 'check' | 'cross'; head?: [string, string]; items: CheckItem[] }
  | { type: 'numbered'; tag?: string; icon?: string; title?: string; steps: StepItem[]; warning?: string }
  | {
      type: 'beforeAfter';
      a: { label: string; title: string; sub?: string };
      b: { label: string; title: string };
      note: string;
      noteIcon?: string;
      noteTone?: Tone;
    }
  | { type: 'timeline'; title?: string; steps: TimelineStep[] }
  | { type: 'cta'; pill: string; url?: string };

export type SceneDef = {
  id: string;
  /** narration, spoken by the TTS (URL spelled phonetically: "drivede dot app") */
  text: string;
  headline: string;
  /** word or phrase of the narration that gets the highlight in the captions */
  keyword: string;
  palette: Palette;
  /** show the "STEP 01 / 05" pill in the top bar */
  stepLabel?: boolean;
  block: Block;
};

export type Episode = {
  title?: string;
  /** also register compositions as `<legacyId>-<lang>` (old ids keep working) */
  legacyId?: string;
  /** TTS rate per language, e.g. {"de": "+8%"}; default +3%; env TTS_RATE_EN / TTS_RATE_DE wins */
  rate?: Partial<Record<Lang, string>>;
  en?: { scenes: SceneDef[] };
  de?: { scenes: SceneDef[] };
};

export type Timings = Partial<Record<Lang, { scenes: VoScene[] }>>;
