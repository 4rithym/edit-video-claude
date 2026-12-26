"""Edit plan v2 for the Mandarin cooking video (Ayam Masak Lemak), 6-7 minutes.
Blocks (cards + footage clips) + Chinese narration lines with English translation.
A reference zh-CN neural voice is generated per line only to time the subtitles and to give a
pronunciation guide; the rendered video itself is silent (user adds own voice + music).
usage: cook_plan_v2.py OUTDIR"""
import asyncio, json, os, subprocess, sys
import edge_tts
from pypinyin import pinyin, Style

OUT = sys.argv[1]
VOICE, RATE = "zh-CN-YunxiNeural", "-12%"

# (id, type, payload, lines)  line = (anchor_or_None, chinese, english, tip_english_or_None)
BLOCKS = [
 ("intro", "card", {"min": 15}, [
   (1.6, "大家好！我叫哈里斯。", "Hello everyone! My name is Harith.", None),
   (None, "今天我要教大家做一道马来西亚菜：黄姜椰浆鸡。", "Today I will teach you a Malaysian dish: Ayam Masak Lemak.", None),
   (None, "我们一起来做吧！", "Let's cook together!", None),
 ]),
 ("about", "card", {"min": 26}, [
   (0.6, "黄姜椰浆鸡，马来语叫 Ayam Masak Lemak。", "In Malay this dish is called Ayam Masak Lemak.", None),
   (None, "“Lemak”的意思是用椰浆煮，所以味道很香浓。", "“Lemak” means cooked with coconut milk, so it is rich and creamy.", None),
   (None, "黄姜让这道菜变成漂亮的黄色。", "Turmeric gives the dish its beautiful yellow colour.", None),
   (None, "马来西亚人常常和白饭一起吃。", "Malaysians usually eat it with white rice.", None),
   (None, "它的味道又香又辣，非常下饭。", "It is fragrant and spicy, perfect with rice.", None),
 ]),
 ("ingredients", "card", {"min": 12}, [
   (0.5, "我们需要这些材料。", "We need these ingredients.", None),
   (None, "一共有十种材料。", "There are ten ingredients in total.", None),
 ]),
 ("show", "clip", {"in": 0.0, "out": 21.6, "label": None}, [
   (0.3, "辣椒，", "Chili,", None), (4.1, "黄姜，", "turmeric,", None), (6.1, "红葱头，", "shallot,", None), (8.4, "马铃薯，", "potato,", None),
   (10.2, "亚参片，", "dried garcinia slices,", None), (12.1, "香茅，", "lemongrass,", None), (13.9, "黄姜叶，", "turmeric leaf,", None),
   (16.2, "鸡精块，", "chicken stock cube,", None), (18.2, "椰浆，", "coconut milk,", None), (20.0, "还有鸡肉。", "and chicken.", None),
 ]),
 ("step1", "step", {"n": 1, "title": "准备香料", "sub": "Prepare the spices", "min": 3.6}, [(0.3, "第一步：准备香料。", "Step one: prepare the spices.", None)]),
 ("prep", "clip", {"in": 21.6, "out": 97.5, "label": "第一步 · 准备香料"}, [
   (4.0, "先把辣椒切成小段。", "First, cut the chilies into small pieces.", None),
   (17.0, "然后把黄姜去皮。", "Then peel the turmeric.", None),
   (27.0, "黄姜的颜色很黄，会让菜变成漂亮的黄色。", "Turmeric is very yellow; it makes the dish a beautiful yellow.", None),
   (37.0, "小贴士：黄姜会染色，切的时候可以戴手套。", "Tip: turmeric stains, so you can wear gloves when cutting it.", "Tip: turmeric stains — wear gloves!"),
   (47.0, "把黄姜切成薄片。", "Slice the turmeric thinly.", None),
   (58.0, "切菜的时候要小心哦。", "Be careful when cutting.", "Safety first: keep your fingers curled"),
   (68.0, "切好的材料都放进碗里。", "Put all the cut ingredients into the bowl.", None),
 ]),
 ("onion", "clip", {"in": 211.9, "out": 233.8, "label": "第一步 · 准备香料"}, [
   (1.0, "接下来，把红葱头去皮，切成小块。", "Next, peel the shallot and cut it into small pieces.", None),
   (11.0, "红葱头会让香料酱更香。", "Shallot makes the spice paste more fragrant.", None),
 ]),
 ("step2", "step", {"n": 2, "title": "打香料酱", "sub": "Blend the spice paste", "min": 3.6}, [(0.3, "第二步：打香料酱。", "Step two: blend the spice paste.", None)]),
 ("blend", "clip", {"in": 233.8, "out": 249.1, "label": "第二步 · 打香料酱"}, [
   (0.5, "把辣椒、黄姜和红葱头放进搅拌机。", "Put the chili, turmeric and shallot into the blender.", None),
   (8.0, "打成细细的香料酱。", "Blend into a fine spice paste.", None),
 ]),
 ("step3", "step", {"n": 3, "title": "煮鸡肉", "sub": "Cook the chicken", "min": 3.6}, [(0.3, "第三步：煮鸡肉。", "Step three: cook the chicken.", None)]),
 ("pot", "clip", {"in": 249.1, "out": 270.5, "label": "第三步 · 煮鸡肉"}, [
   (1.0, "先把鸡肉放进锅里。", "First, put the chicken into the pot.", None),
   (7.5, "再倒入香料酱。", "Then pour in the spice paste.", None),
   (13.0, "搅拌均匀，让鸡肉都沾上香料。", "Stir well so the chicken is coated with the spices.", None),
 ]),
 ("cube", "clip", {"in": 270.5, "out": 279.8, "label": "第三步 · 煮鸡肉"}, [
   (0.5, "加一块鸡精块，味道会更好。", "Add a chicken stock cube for more flavour.", None),
 ]),
 ("water", "clip", {"in": 279.8, "out": 300.0, "label": "第三步 · 煮鸡肉"}, [
   (1.0, "然后加一点水，", "Then add a little water,", None),
   (5.0, "放入马铃薯。", "and put in the potatoes.", None),
   (11.0, "用中火煮一煮。", "Cook over medium heat.", "Medium heat 🔥"),
 ]),
 ("leaf", "clip", {"in": 300.0, "out": 320.0, "label": "第三步 · 煮鸡肉"}, [
   (3.0, "现在放入黄姜叶和亚参片。", "Now add the turmeric leaf and dried garcinia slices.", None),
   (11.0, "亚参片有一点酸，汤会更开胃。", "Garcinia is a little sour, it makes the gravy more appetising.", "Garcinia adds a gentle sourness"),
 ]),
 ("step4", "step", {"n": 4, "title": "加入椰浆", "sub": "Add the coconut milk", "min": 3.6}, [(0.3, "第四步：加入椰浆。", "Step four: add the coconut milk.", None)]),
 ("coconut", "clip", {"in": 320.0, "out": 340.0, "label": "第四步 · 加入椰浆"}, [
   (1.0, "倒入椰浆，慢慢搅拌。", "Pour in the coconut milk and stir slowly.", None),
   (7.5, "汤变成了漂亮的黄色，好香啊！", "The gravy turns a beautiful yellow, it smells great!", None),
   (14.0, "小贴士：椰浆要用小火煮。", "Tip: cook coconut milk on low heat.", "Tip: low heat, so the coconut milk won't split"),
 ]),
 ("simmer", "clip", {"in": 340.0, "out": 356.1, "label": "第四步 · 加入椰浆", "timer": True}, [
   (1.0, "盖上锅盖，再煮十分钟。", "Cover the pot and cook for ten more minutes.", None),
   (9.0, "鸡肉熟了，就可以盛出来了。", "When the chicken is cooked, it is ready to serve.", None),
 ]),
 ("final", "final", {"in": 356.1, "out": 363.0, "hold": 5.0}, [
   (0.6, "黄姜椰浆鸡做好了！", "Ayam Masak Lemak is ready!", None),
   (None, "又香又辣，非常好吃！", "Fragrant, spicy and very delicious!", None),
 ]),
 ("recap", "card", {"min": 20}, [
   (0.6, "我们来复习一下。", "Let's do a quick recap.", None),
   (3.4, "第一步，准备香料。", "Step one, prepare the spices.", None),
   (7.4, "第二步，打香料酱。", "Step two, blend the spice paste.", None),
   (11.4, "第三步，煮鸡肉。", "Step three, cook the chicken.", None),
   (15.4, "第四步，加入椰浆。", "Step four, add the coconut milk.", None),
 ]),
 ("vocab", "card", {"min": 30}, [
   (0.6, "今天的生词，我们一起学一学。", "Let's learn today's new words together.", None),
   (4.0, "黄姜。", "Turmeric.", None), (7.2, "椰浆。", "Coconut milk.", None), (10.4, "辣椒。", "Chili.", None),
   (13.6, "鸡肉。", "Chicken.", None), (16.8, "香茅。", "Lemongrass.", None), (20.0, "搅拌。", "To stir.", None),
   (23.2, "煮。", "To cook / boil.", None), (26.4, "好吃。", "Delicious.", None),
 ]),
 ("thanks", "card", {"min": 9}, [
   (0.8, "谢谢大家观看！", "Thank you for watching!", None),
   (None, "希望你们喜欢这道菜。", "I hope you like this dish.", None),
   (None, "再见！", "Goodbye!", None),
 ]),
 ("cited", "card", {"min": 10}, []),
]

async def tts(text, path):
    await edge_tts.Communicate(text, VOICE, rate=RATE, proxy=os.environ.get("HTTPS_PROXY")).save(path)

def dur(p):
    return float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", p], capture_output=True, text=True).stdout)

def trim(src, dst):
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-af",
                    "silenceremove=start_periods=1:start_threshold=-45dB,areverse,silenceremove=start_periods=1:start_threshold=-45dB,areverse",
                    "-ar", "44100", "-ac", "1", dst], check=True)

def py(text):
    s = " ".join(x[0] for x in pinyin(text, style=Style.TONE, errors=lambda c: [c]))
    for p in "，。！：、？": s = s.replace(" " + p, p)
    return s

async def main():
    os.makedirs(f"{OUT}/lines", exist_ok=True)
    t = 0.0; blocks = []; lines = []; n = 0; warn = 0
    for bid, typ, pay, ls in BLOCKS:
        start = t; syn = []
        for anchor, zh, en, tip in ls:
            n += 1
            raw, wav = f"{OUT}/lines/{n:02d}_raw.mp3", f"{OUT}/lines/{n:02d}.wav"
            await tts(zh, raw); trim(raw, wav)
            syn.append((anchor, zh, en, tip, wav, dur(wav)))
        cur = 0.0; placed = []
        for anchor, zh, en, tip, wav, d in syn:
            at = anchor if anchor is not None else cur + 0.4
            at = max(at, cur + (0.3 if placed else 0))
            placed.append((at, zh, en, tip, wav, d)); cur = at + d
        if typ == "clip":
            bdur = pay["out"] - pay["in"]
            if cur > bdur - 0.2: warn += 1; print(f"WARN {bid}: narration {cur:.1f}s > clip {bdur:.1f}s", file=sys.stderr)
        elif typ == "final":
            bdur = max(pay["out"] - pay["in"] + pay["hold"], cur + 1.2)
        else:
            bdur = max(pay.get("min", 3), cur + (1.0 if typ == "step" else 1.8))
        blocks.append({"id": bid, "type": typ, "start": round(start, 3), "dur": round(bdur, 3), **pay})
        for at, zh, en, tip, wav, d in placed:
            lines.append({"block": bid, "t": round(start + at, 3), "d": round(d, 3), "text": zh, "pinyin": py(zh), "english": en, "tip": tip, "wav": os.path.basename(wav)})
        t = start + bdur
    total = round(t, 3)
    json.dump({"total": total, "blocks": blocks, "lines": lines}, open(f"{OUT}/plan.json", "w"), ensure_ascii=False, indent=1)
    ins, flt = [], []
    for i, l in enumerate(lines):
        ins += ["-i", f"{OUT}/lines/{l['wav']}"]; ms = int(l["t"] * 1000); flt.append(f"[{i}:a]adelay={ms}|{ms}[a{i}]")
    flt.append("".join(f"[a{i}]" for i in range(len(lines))) + f"amix=inputs={len(lines)}:normalize=0,apad=whole_dur={total},loudnorm=I=-16:TP=-1.5[o]")
    subprocess.run(["ffmpeg", "-v", "error", "-y", *ins, "-filter_complex", ";".join(flt), "-map", "[o]", "-ac", "2", "-ar", "44100", "-t", str(total), f"{OUT}/vo_guide.wav"], check=True)
    print("total", total, "lines", len(lines), "warnings", warn)
    for b in blocks: print(f"{b['id']:12} {b['type']:6} {b['start']:7.2f} +{b['dur']:6.2f}")

asyncio.run(main())
