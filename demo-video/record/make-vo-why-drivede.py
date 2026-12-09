# Voice-over + word timestamps for the "Why DriveDE" short (src/ShortWhyDrivede.tsx).
# One MP3 per scene per language -> public/vo-why/<lang>/<scene>.mp3, and src/whyDrivede.json
# {lang: {scenes: [{id, text, audio, durationSec, words: [{w, start, end}]}]}}.
# Narration text lives ONLY here (edit numbers here, then rerun). Spoken URL is phonetic.
# Usage: python record/make-vo-why-drivede.py [de|en]
#   TTS_RATE_EN / TTS_RATE_DE override the rate (default +3%); raise DE if total > 58 s.
import asyncio, json, os, subprocess, sys
from pathlib import Path
import edge_tts

ROOT = Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "vo-why"
JSON_PATH = ROOT / "src" / "whyDrivede.json"
VOICES = {"en": "en-US-AndrewNeural", "de": "de-DE-FlorianMultilingualNeural"}
RATES = {"en": os.environ.get("TTS_RATE_EN", "+3%"), "de": os.environ.get("TTS_RATE_DE", "+3%")}
SCRIPT = {
    "en": [
        ("hook", "Your theory app got you through over a thousand questions. It won't help you in the car."),
        ("problem", "The practical exam is where learners fail: about 37 percent. Each lesson costs 55 to 80 euros, and a retake easily costs 300 to 400 more."),
        ("gap", "Theory apps teach answers. Your examiner watches what you do: shoulder check, right of way, your speed."),
        ("solution", "DriveDE walks you through real exam situations, step by step: what to do, and the mistakes that fail you."),
        ("lessons", "Before your lesson, practise the situation. After it, note what went wrong, so you don't pay your instructor to repeat it."),
        ("cta", "Try it free for seven days, no account needed. drivede dot app"),
    ],
    "de": [
        ("hook", "Deine Theorie-App hat dich durch über tausend Fragen gebracht. Im Auto hilft sie dir nicht."),
        ("problem", "Durchgefallen wird in der praktischen Prüfung: rund 37 Prozent. Eine Fahrstunde kostet 55 bis 80 Euro, eine Wiederholung schnell 300 bis 400 Euro mehr."),
        ("gap", "Theorie-Apps trainieren Antworten. Der Prüfer schaut, was du tust: Schulterblick, Vorfahrt, dein Tempo."),
        ("solution", "DriveDE führt dich Schritt für Schritt durch echte Prüfungssituationen: was du tun musst und welche Fehler dich durchfallen lassen."),
        ("lessons", "Vor der Fahrstunde übst du die Situation. Danach notierst du, was schiefging. So zahlst du deinen Fahrlehrer nicht fürs Wiederholen."),
        ("cta", "Sieben Tage kostenlos testen, ohne Konto. drivede punkt app"),
    ],
}

def probe(path):
    r = subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", str(path)],
                       capture_output=True, text=True, check=True)
    return float(r.stdout.strip())

async def synth(text, lang, path):
    kw = {"rate": RATES[lang]}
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

async def main(langs):
    data = json.loads(JSON_PATH.read_text("utf-8")) if JSON_PATH.exists() else {}
    for lang in langs:
        (OUT / lang).mkdir(parents=True, exist_ok=True)
        scenes = []
        for sid, text in SCRIPT[lang]:
            path = OUT / lang / f"{sid}.mp3"
            for attempt in range(4):
                try:
                    words = await synth(text, lang, path)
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
            scenes.append({"id": sid, "text": text, "audio": f"vo-why/{lang}/{sid}.mp3",
                           "durationSec": round(dur, 3), "words": words})
            print(lang, sid, round(dur, 2), "s", len(words), "words")
        data[lang] = {"scenes": scenes}
        print(lang, "TOTAL speech", round(sum(s["durationSec"] for s in scenes), 2), "s")
    JSON_PATH.write_text(json.dumps(data, ensure_ascii=False, indent=1), "utf-8")

if "--realign" in sys.argv:  # patch punctuation into the existing json without re-synthesising
    d = json.loads(JSON_PATH.read_text("utf-8"))
    for lg in d:
        for sc in lg and d[lg]["scenes"]:
            sc["words"] = restore_punct(sc["words"], sc["text"])
            print(lg, sc["id"], len(sc["words"]), "words")
    JSON_PATH.write_text(json.dumps(d, ensure_ascii=False, indent=1), "utf-8")
    sys.exit(0)
langs = [a for a in sys.argv[1:] if a in ("de", "en")] or ["de", "en"]
asyncio.run(main(langs))
