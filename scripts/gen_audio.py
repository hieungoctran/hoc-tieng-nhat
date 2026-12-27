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
# The same for the reflex drill's sentences: say the reading its romaji shows.
READINGS = {"明日": "あした", "昨日": "きのう", "今日": "きょう", "二十歳": "はたち", "何色": "なにいろ", "何で": "なんで", "家に": "いえに"}
def say(text):
    for k, v in READINGS.items():
        text = text.replace(k, v)
    return text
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
    # example words of each kanji: k-<unicode hex>-<n>.mp3, n from 1
    for lesson in json.loads((ROOT / "src" / "data" / "kanji.json").read_text(encoding="utf-8")):
        for k in lesson["chars"]:
            for n, w in enumerate(k["words"], 1):
                yield f"k-{ord(k['c']):x}-{n}", w["kana"]
    # names in the label-the-picture game: o-<picture>-<object>.mp3
    for p in json.loads((ROOT / "src" / "data" / "pictures.json").read_text(encoding="utf-8")):
        for o in p["objects"]:
            yield f"o-{p['id']}-{o['id']}", o["kana"]
    # collectible stickers: s-<id>.mp3
    for c in json.loads((ROOT / "src" / "data" / "stickers.json").read_text(encoding="utf-8")):
        for x in c["items"]:
            yield f"s-{x['id']}", x["kana"]
    # phrase of the day on the home screen: q-<n>.mp3
    for q in json.loads((ROOT / "src" / "data" / "daily.json").read_text(encoding="utf-8")):
        yield q["id"], q["jp"].replace("…", "")
    # reflex drill questions: rf-<id>.mp3 for the question, rf-<id>-a.mp3 for the model answer
    src = (ROOT / "src" / "data" / "reflex.ts").read_text(encoding="utf-8")
    for rid, jp, ans in re.findall(r"^  q\('([^']+)', '[^']*', '([^']+)', '[^']*', '[^']*', '[^']*', '([^']+)'", src, re.M):
        yield f"rf-{rid}", say(jp)
        yield f"rf-{rid}-a", say(ans), "ja-JP-KeitaNeural"
    # words in context: a-<word id>.mp3 for the question or the full sentence, a-<word id>-a.mp3 for the model answer
    # (written by scripts/build_advanced.mjs)
    for aid, text in json.loads((ROOT / "scripts" / "advanced-audio.json").read_text(encoding="utf-8")).items():
        yield (aid, text, "ja-JP-KeitaNeural") if aid.endswith("-a") else (aid, text)
    # dialogue scenes: d-<scene>-<turn>.mp3 for each character line and correct reply,
    # d-<scene>-<turn>r<option>.mp3 for the character's reaction to a wrong reply.
    # The character speaks with the scene's voice, the learner's reply with the other one.
    for d in json.loads((ROOT / "src" / "data" / "dialogues.json").read_text(encoding="utf-8")):
        npc = d["npc"]["voice"]
        me = "ja-JP-KeitaNeural" if npc == VOICE else VOICE
        for t, turn in enumerate(d["turns"]):
            if turn["who"] == "npc":
                yield f"d-{d['id']}-{t}", turn["jp"], npc
                continue
            for k, o in enumerate(turn["options"]):
                if o["ok"]:
                    yield f"d-{d['id']}-{t}", o["jp"], me
                else:
                    yield f"d-{d['id']}-{t}r{k}", o["react"]["jp"], npc

async def one(wid, text, sem, voice=VOICE):
    out = OUT / f"{wid}.mp3"
    if out.exists() and "--force" not in sys.argv:
        return
    async with sem:
        # the service drops a connection now and then: try again, and never leave half a file behind
        for left in (3, 2, 1, 0):
            try:
                await edge_tts.Communicate(text, voice, rate=RATE).save(str(out))
                print("ok", wid, text)
                return
            except Exception as e:
                out.unlink(missing_ok=True)
                if not left:
                    print("FAILED", wid, repr(e))
                    return
                await asyncio.sleep(5)

async def main():
    OUT.mkdir(parents=True, exist_ok=True)
    sem = asyncio.Semaphore(8)
    items = list(words())
    await asyncio.gather(*(one(*item[:2], sem, *item[2:]) for item in items))
    print(len(items), "words")

asyncio.run(main())
