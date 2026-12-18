"""Malay review-style voice-over with word timings. usage: review_vo.py script.json outdir [voice] [rate]"""
import asyncio, json, os, subprocess, sys
import edge_tts
SCRIPT, OUT = sys.argv[1], sys.argv[2]
VOICE = sys.argv[3] if len(sys.argv) > 3 else "ms-MY-OsmanNeural"
RATE = sys.argv[4] if len(sys.argv) > 4 else "+8%"
lines = json.load(open(SCRIPT))["lines"]
os.makedirs(OUT, exist_ok=True)
async def synth(i, text):
    c = edge_tts.Communicate(text, VOICE, rate=RATE, boundary="WordBoundary", proxy=os.environ.get("HTTPS_PROXY"))
    audio = bytearray(); words = []
    async for ch in c.stream():
        if ch["type"] == "audio": audio += ch["data"]
        elif ch["type"] == "WordBoundary": words.append({"w": ch["text"], "s": ch["offset"] / 1e7, "e": (ch["offset"] + ch["duration"]) / 1e7})
    open(f"{OUT}/l{i}.mp3", "wb").write(audio)
    return words
async def main():
    t = 0.35; res = []
    for i, l in enumerate(lines):
        ws = await synth(i, l["text"])
        lead = ws[0]["s"]
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-ss", f"{max(0, lead - 0.03):.3f}", "-i", f"{OUT}/l{i}.mp3", "-ar", "44100", "-ac", "1", f"{OUT}/l{i}.wav"], check=True)
        off = t - max(0, lead - 0.03); d = ws[-1]["e"] - lead + 0.1
        res.append({**l, "t": round(t, 3), "d": round(d, 3), "words": [{"w": w["w"], "s": round(w["s"] + off, 3), "e": round(w["e"] + off, 3)} for w in ws]})
        t += d + l.get("gap", 0.25)
    total = round(t + 1.6, 3)
    json.dump({"total": total, "lines": res}, open(f"{OUT}/cues.json", "w"), ensure_ascii=False, indent=1)
    ins, flt = [], []
    for i, l in enumerate(res):
        ins += ["-i", f"{OUT}/l{i}.wav"]; ms = int(l["t"] * 1000); flt.append(f"[{i}:a]adelay={ms}|{ms}[a{i}]")
    flt.append("".join(f"[a{i}]" for i in range(len(res))) + f"amix=inputs={len(res)}:normalize=0,apad=whole_dur={total},acompressor=threshold=-20dB:ratio=3,loudnorm=I=-15:TP=-1.5[o]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(flt), "-map", "[o]", "-ac", "2", "-ar", "44100", "-t", str(total), f"{OUT}/vo.wav"], check=True)
    print("total", total)
asyncio.run(main())
