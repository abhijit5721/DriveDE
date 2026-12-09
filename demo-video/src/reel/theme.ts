import { loadFont } from '@remotion/google-fonts/Inter';
import type { Palette, Tone } from './types.ts';

export const { fontFamily } = loadFont();

export const FPS = 30;
export const LEAD = 0.2; // s of silence before the voice
export const TAIL = 0.5; // s of hold after the voice
export const BLUE = '#3b82f6';
export const TEAL = '#22d3ee';
export const RED = '#ef4444';
export const GREEN = '#34d399';
export const BG = '#05080f';

/** scene accent (headline, captions highlight, top bar) and its light variant (big numbers) */
export const PALETTE: Record<Palette, { accent: string; light: string }> = {
  blue: { accent: TEAL, light: '#7dd3fc' },
  red: { accent: RED, light: '#fca5a5' },
  green: { accent: GREEN, light: '#86efac' },
};

/** card tones: border/glow accent and label colour */
export const TONE: Record<Tone, { accent: string; label: string }> = {
  blue: { accent: BLUE, label: '#94a3b8' },
  red: { accent: RED, label: '#fca5a5' },
  green: { accent: GREEN, label: '#86efac' },
};

export const STEP_WORD = { en: 'STEP', de: 'SCHRITT' } as const;
