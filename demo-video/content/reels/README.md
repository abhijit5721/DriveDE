# Reels (data-driven shorts)

One JSON file per episode here, one composition per language: `reel-<slug>-<en|de>` (1080x1920, 30 fps, under 60 s).
Template code: `src/reel/` (`Reel.tsx`, `ReelFrame.tsx`, `captions.tsx`, `blocks.tsx`, `parts.tsx`). Nothing to register by hand.

## Make a new reel

1. Write `content/reels/<slug>.json` (schema below). Copy `why-drivede.json` or `stop-sign.json` as a start.
   On-screen text: no em or en dashes (ranges with hyphens, asides with commas or parentheses).
2. Generate voice + word timings (needs `edge-tts`, `ffprobe`; run from `demo-video/`):
   `python record/make-vo-reel.py <slug> [--lang en|de]`
   Writes `src/reels/<slug>.json` (commit) and `public/vo-reel/<slug>/<lang>/<scene>.mp3` (gitignored).
   Prints the total video length and warns above 58 s. Fix by shortening text, or raise the rate for that language only:
   `"rate": {"de": "+8%"}` in the episode file (default +3%; env `TTS_RATE_EN` / `TTS_RATE_DE` overrides).
   `--realign` re-patches punctuation into existing timings without calling the TTS.
3. Preview: `npx remotion studio` and pick `reel-<slug>-en`. Still: `npx remotion still reel-<slug>-en out/x.png --frame=300`.
4. Render: `npx remotion render reel-<slug>-en out/reel-<slug>-en.mp4 --codec=h264 --crf=22 --color-space=bt709`

Editing a scene's `text` makes the timings stale: the composition throws "timings are stale", rerun step 2.
Edits to headline, keyword or block data need no rerun.

## Episode schema

```jsonc
{
  "title": "free text",
  "legacyId": "why-drivede",          // optional: also register <legacyId>-<lang>
  "rate": { "de": "+8%" },            // optional TTS rate per language
  "en": { "scenes": [ /* Scene */ ] },
  "de": { "scenes": [ /* Scene */ ] } // each language optional; same scene order recommended
}
```

Scene: `{ id, text, headline, keyword, palette, stepLabel?, block }`

- `text`: narration. Spell the URL phonetically: "drivede dot app" / "drivede punkt app" (captions show `drivede.app`).
- `keyword`: word or phrase in `text` highlighted in the captions (match ignores case and punctuation).
- `palette`: `blue` (cyan accent) | `red` (red accent, backdrop turns red) | `green`.
- `stepLabel`: show the "STEP 01 / 05" pill (numbered over the scenes that have it). Usually false for hook and CTA.

Blocks (`block.type`); any `word` field is a spoken word of `text`, the tick/row fires when it is said:

| type | fields |
|---|---|
| `versus` | `a`, `b` = `{label, title, sub?, tone?: blue/red/green, bar?: true, mark?: "tick" / "cross" / any text}`, `sep?` (default "vs."), `src?` |
| `stats` | `items`: up to 3 `{big, label, src?}`. A `big` with one plain number ("37%", "€10", "6 months") counts up; the first card is largest |
| `checklist` | `variant?: "cross"` (red X for mistakes), `head?: [struck, highlighted]`, `items: [{t, s?, word?}]` |
| `numbered` | `tag?`, `icon?` (emoji), `title?`, `steps: [string or {t, word?}]`, `warning?` (shakes in) |
| `beforeAfter` | `a: {label, title, sub?}`, `b: {label, title}`, `note` (typed), `noteIcon?`, `noteTone?: red/green/blue` |
| `timeline` | `title?`, `steps: [{t, d?, word?}]`, `d` = duration or qualifier pill ("5 min", "if possible") |
| `cta` | `pill`, `url?` (logo + wordmark are always shown) |

Fit: cards are 920 px wide; keep titles under about 25 characters, 3 to 4 rows per block. Always check a still per scene in both languages (German is longer).
