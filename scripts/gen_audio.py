# Generate one Japanese mp3 per word with edge-tts (ja-JP-NanamiNeural).
# Usage: E:\tools\pyenv\Scripts\python.exe scripts\gen_audio.py [--force]
# Reads src/data/decks.ts, exam.json and grammar.json, writes public/audio/<id>.mp3, skips files that exist unless --force.
import asyncio, pathlib, re, sys
import edge_tts

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "public" / "audio"
VOICE = "ja-JP-NanamiNeural"
RATE = "-10%"
# Kanji words with more than one common reading (明日 = ashita / asu): speak the kana so TTS says the taught one.
SPEAK_KANA = {"time-kyou", "time-kinou", "time-ashita", "emotions-ikari"}
ROW = re.compile(r"w\('([^']+)',\s*'[^']*',\s*'([^']+)',\s*'([^']+)'")

def words():
    src = (ROOT / "src" / "data" / "decks.ts").read_text(encoding="utf-8")
    for wid, jp, kana in ROW.findall(src):
        # A lone kanji is often read with its on-yomi by TTS (目 -> moku), so speak the kana instead.
        text = kana if len(jp) == 1 or wid in SPEAK_KANA else jp
        yield wid, text
    # JLPT lesson words: always speak the kana reading (many are verbs/phrases whose kanji TTS could misread)
    import json
    for lesson in json.loads((ROOT / "src" / "data" / "exam.json").read_text(encoding="utf-8")):
        for w in lesson["words"]:
            yield w["id"], w["kana"]
    # grammar example sentences: g-<point id>-<n>.mp3, n from 1
    for g in json.loads((ROOT / "src" / "data" / "grammar.json").read_text(encoding="utf-8")):
        for n, ex in enumerate(g["examples"], 1):
            yield f"g-{g['id']}-{n}", ex["jp"].replace("…", "、")
        # grammar practice answers: g-<point id>-p<n>.mp3, n from 1 (the full correct sentence of each question)
        for n, q in enumerate(g["practice"], 1):
            jp = q["jp"] if q["type"] == "choice" else q["options"][q["answer"]] if q["type"] == "translate" else "".join(q["pieces"])
            yield f"g-{g['id']}-p{n}", jp.split("≈")[0].strip().replace("…", "、")

async def one(wid, text, sem):
    out = OUT / f"{wid}.mp3"
    if out.exists() and "--force" not in sys.argv:
        return
    async with sem:
        await edge_tts.Communicate(text, VOICE, rate=RATE).save(str(out))
        print("ok", wid, text)

async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(8)
    items = list(words())
    await asyncio.gather(*(one(w, t, sem) for w, t in items))
    print(len(items), "words")

asyncio.run(main())
