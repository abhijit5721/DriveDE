# Voice-over + word timestamps for a data-driven reel (src/reel/Reel.tsx).
# Reads content/reels/<slug>.json (narration = scenes[].text per language) and writes
#   public/vo-reel/<slug>/<lang>/<scene>.mp3   (public/vo-*/ is gitignored)
#   src/reels/<slug>.json  {lang: {scenes: [{id, text, audio, durationSec, words: [{w, start, end}]}]}}
# Narration spells the URL phonetically ("drivede dot app" / "drivede punkt app").
# Usage: python record/make-vo-reel.py <slug> [--lang en|de] [--realign]
#   Rate: episode file "rate": {"de": "+8%"} per language (default +3%); env TTS_RATE_EN / TTS_RATE_DE wins.
#   Warns when the whole video would be > 58 s (shorts must stay under 60 s): raise the rate for that episode only.
import asyncio, json, math, os, subprocess, sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
VOICES = {"en": "en-US-AndrewNeural", "de": "de-DE-FlorianMultilingualNeural"}
FPS, LEAD, TAIL = 30, 0.2, 0.5  # keep in sync with src/reel/theme.ts
LIMIT_WARN = 58.0

def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())

async def synth(text, lang, rate, path):
    kw = {"rate": rate}
    try:
        comm = edge_tts.Communicate(text, VOICES[lang], boundary="WordBoundary", **kw)
    except TypeError:
        comm = edge_tts.Communicate(text, VOICES[lang], **kw)
    words, audio = [], bytearray()
    async for ch in comm.stream():
        if ch["type"] == "audio":
            audio += ch["data"]
        elif ch["type"] == "WordBoundary":
            s = ch["offset"] / 1e7
            words.append({"w": ch["text"], "start": s, "end": s + ch["duration"] / 1e7})
    path.write_bytes(bytes(audio))
    return words

def _norm(x):
    return "".join(ch for ch in x.lower() if ch.isalnum())

def restore_punct(words, text):
    # WordBoundary tokens carry no punctuation; map them back onto the script tokens so captions can break at , . :
    out, i = [], 0
    for tok in text.split():
        n, acc, start, end = _norm(tok), "", None, None
        while i < len(words) and len(acc) < len(n):
            acc += _norm(words[i]["w"])
            start = words[i]["start"] if start is None else start
            end = words[i]["end"]
            i += 1
        if start is None or acc != n:
            return words  # no clean alignment: keep the raw tokens
        out.append({"w": tok, "start": start, "end": end})
    return out if i == len(words) else words

def fallback_words(text, dur):
    toks = text.split()
    total = sum(len(t) for t in toks) or 1
    t, out = 0.0, []
    for tok in toks:
        d = dur * len(tok) / total
        out.append({"w": tok, "start": t, "end": t + d})
        t += d
    return out

def video_seconds(scenes):
    return sum(math.ceil((LEAD + s["durationSec"] + TAIL) * FPS) for s in scenes) / FPS

async def main(slug, langs, realign):
    ep_path = ROOT / "content" / "reels" / f"{slug}.json"
    json_path = ROOT / "src" / "reels" / f"{slug}.json"
    ep = json.loads(ep_path.read_text("utf-8"))
    data = json.loads(json_path.read_text("utf-8")) if json_path.exists() else {}
    json_path.parent.mkdir(parents=True, exist_ok=True)
    for lang in langs:
        if lang not in ep:
            print(f"{slug}: no '{lang}' in {ep_path.name}, skipped")
            continue
        rate = os.environ.get(f"TTS_RATE_{lang.upper()}") or ep.get("rate", {}).get(lang, "+3%")
        out_dir = ROOT / "public" / "vo-reel" / slug / lang
        out_dir.mkdir(parents=True, exist_ok=True)
        scenes = []
        for sc in ep[lang]["scenes"]:
            sid, text = sc["id"], sc["text"]
            path = out_dir / f"{sid}.mp3"
            if realign:  # patch punctuation into the existing timings without re-synthesising
                old = next(s for s in data[lang]["scenes"] if s["id"] == sid)
                words, dur = old["words"], old["durationSec"]
            else:
                for attempt in range(4):
                    try:
                        words = await synth(text, lang, rate, path)
                        break
                    except Exception:
                        if attempt == 3:
                            raise
                        await asyncio.sleep(3)
                dur = probe(path)
                if not words:
                    words = fallback_words(text, dur)
            words = restore_punct(words, text)
            words = [{"w": w["w"], "start": round(w["start"], 3), "end": round(min(w["end"], dur), 3)} for w in words]
            scenes.append({"id": sid, "text": text, "audio": f"vo-reel/{slug}/{lang}/{sid}.mp3",
                           "durationSec": round(dur, 3), "words": words})
            print(lang, sid, round(dur, 2), "s", len(words), "words")
        data[lang] = {"scenes": scenes}
        total = video_seconds(scenes)
        flag = "  WARNING: over 58 s, raise the rate for this language in the episode file" if total > LIMIT_WARN else ""
        print(f"{slug} {lang} rate {rate}: speech {sum(s['durationSec'] for s in scenes):.2f} s, VIDEO {total:.2f} s{flag}")
    json_path.write_text(json.dumps(data, ensure_ascii=False, indent=1), "utf-8")

args = sys.argv[1:]
if not args or args[0].startswith("--"):
    sys.exit("usage: python record/make-vo-reel.py <slug> [--lang en|de] [--realign]")
slug = args[0]
langs = ["en", "de"]
if "--lang" in args:
    langs = [args[args.index("--lang") + 1]]
asyncio.run(main(slug, langs, "--realign" in args))
