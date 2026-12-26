"""Voice-over script (HTML -> PDF via Playwright) + SRT from plan v2. usage: cook_script_v2.py plan.json outdir"""
import json, sys, html
plan = json.load(open(sys.argv[1])); out = sys.argv[2]
L = plan["lines"]; B = {b["id"]: b for b in plan["blocks"]}
NAMES = {"intro": "开场 Intro", "about": "关于这道菜 About the dish", "ingredients": "材料 Ingredients", "show": "材料展示 Showing the ingredients",
         "step1": "第一步 Step 1", "prep": "准备香料 Preparing the spices", "onion": "红葱头 Shallot", "step2": "第二步 Step 2", "blend": "打香料酱 Blending",
         "step3": "第三步 Step 3", "pot": "煮鸡肉 Cooking the chicken", "cube": "鸡精块 Stock cube", "water": "水和马铃薯 Water & potato",
         "leaf": "黄姜叶和亚参片 Turmeric leaf & garcinia", "step4": "第四步 Step 4", "coconut": "椰浆 Coconut milk", "simmer": "煮至入味 Simmering",
         "final": "完成 Done", "recap": "复习 Recap", "vocab": "生词 New words", "thanks": "结尾 Closing", "cited": "参考资料 Works Cited"}
def ts(t): return f"{int(t // 60)}:{t % 60:04.1f}"
def srt(t):
    ms = int(round(t * 1000)); return f"{ms // 3600000:02}:{ms // 60000 % 60:02}:{ms // 1000 % 60:02},{ms % 1000:03}"
with open(f"{out}/AyamMasakLemak_v2_subtitle_zh.srt", "w") as f:
    for i, l in enumerate(L, 1):
        en = min(l["t"] + l["d"] + 0.6, L[i]["t"] if i < len(L) else 1e9)
        f.write(f"{i}\n{srt(l['t'])} --> {srt(en)}\n{l['text']}\n\n")
rows, cur = [], None
for l in L:
    if l["block"] != cur:
        cur = l["block"]; b = B[cur]
        rows.append(f'<tr class="sec"><td colspan="3">{html.escape(NAMES.get(cur, cur))} <span>· {ts(b["start"])} – {ts(b["start"] + b["dur"])}</span></td></tr>')
    rows.append(f'<tr><td class="t">{ts(l["t"])}</td><td><div class="zh">{html.escape(l["text"])}</div><div class="py">{html.escape(l["pinyin"])}</div></td><td class="en">{html.escape(l["english"])}</td></tr>')
doc = f"""<!doctype html><html lang="zh"><head><meta charset="utf-8"><title>Voice-over Script · 黄姜椰浆鸡</title>
<style>
@page {{ size: A4; margin: 16mm 14mm; }}
body {{ font-family: 'WenQuanYi Zen Hei', 'Noto Sans SC', sans-serif; color: #2A1C0E; font-size: 11pt; }}
h1 {{ font-size: 22pt; margin: 0; }} .meta {{ color: #7A6247; margin: 4px 0 14px; }}
.tips {{ background: #FFF6E6; border-left: 5px solid #F2A900; padding: 8px 12px; margin-bottom: 14px; font-size: 10pt; line-height: 1.5; }}
table {{ width: 100%; border-collapse: collapse; }} td {{ padding: 6px; vertical-align: top; border-bottom: 1px solid #EEE2CC; }}
tr.sec td {{ background: #2A1C0E; color: #fff; font-weight: bold; padding: 5px 8px; }} tr.sec span {{ font-weight: normal; opacity: .75; }}
.t {{ width: 46px; color: #C9302C; font-family: 'DejaVu Sans Mono', monospace; font-size: 9.5pt; }}
.zh {{ font-size: 15pt; font-weight: bold; }} .py {{ color: #D98E04; font-size: 9.5pt; margin-top: 2px; }} .en {{ width: 34%; color: #555; font-size: 9.5pt; }}
</style></head><body>
<h1>黄姜椰浆鸡 · Ayam Masak Lemak</h1>
<div class="meta">Voice-over script · WMD10101 · HARITH IRFAN BIN RIDZUAN · Lecturer: Madam Chong Choy Lin · Length {ts(plan['total'])}</div>
<div class="tips"><b>How to record:</b> Play the video and read each line at the <b>time</b> on the left — the same line appears as a subtitle on screen.
Speak slowly and clearly. <b>AyamMasakLemak_v2_pronunciation_guide.mp3</b> is a reference (AI voice) with the same timing — listen first to practise pronunciation and tones.
In the <i>New words</i> section, say each word when its card lights up.</div>
<table>{''.join(rows)}</table></body></html>"""
open(f"{out}/script_v2.html", "w").write(doc)
print("ok", len(L))
