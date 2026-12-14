import React from "react";
import { AbsoluteFill, Audio, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, spring, staticFile, useCurrentFrame, Easing } from "remotion";
import { Droplets, Soup, Sun, UtensilsCrossed } from "lucide-react";
import "@fontsource/noto-sans-sc/500.css";
import "@fontsource/noto-sans-sc/700.css";
import "@fontsource/noto-sans-sc/900.css";
import "@fontsource/noto-serif-sc/700.css";
import "@fontsource/noto-serif-sc/900.css";
import planJson from "../cook_plan.json";

export const FPS = 30;
type Block = { id: string; type: "card" | "clip" | "step" | "final"; start: number; dur: number; in?: number; out?: number; hold?: number; label?: string | null; n?: number; title?: string; sub?: string };
type Line = { block: string; t: number; d: number; text: string; pinyin: string; malay: string };
const PLAN = planJson as unknown as { total: number; blocks: Block[]; lines: Line[] };
export const COOK_TOTAL = PLAN.total;

const K = { cream: "#FFF6E6", cream2: "#FBE9C9", turmeric: "#F2A900", tdeep: "#D98E04", chili: "#C9302C", leaf: "#2F6B47", ink: "#2A1C0E", muted: "#7A6247", white: "#FFFFFF" };
const SANS = "'Noto Sans SC', 'Inter Display', sans-serif";
const SERIF = "'Noto Serif SC', serif";
const LATIN = "'Inter Display', sans-serif";

const INGREDIENTS = [
  ["辣椒", "là jiāo", "Chili"], ["黄姜", "huáng jiāng", "Turmeric"], ["红葱头", "hóng cōng tóu", "Shallot"], ["马铃薯", "mǎ líng shǔ", "Potato"], ["亚参片", "yà shēn piàn", "Dried garcinia slices"],
  ["香茅", "xiāng máo", "Lemongrass"], ["黄姜叶", "huáng jiāng yè", "Turmeric leaf"], ["鸡精块", "jī jīng kuài", "Chicken stock cube"], ["椰浆", "yē jiāng", "Coconut milk"], ["鸡肉", "jī ròu", "Chicken"],
];
const SHOW_AT = [0.3, 4.1, 6.1, 8.4, 10.2, 12.1, 13.9, 16.2, 18.2, 20.0];
const STATIC_TEXT = "黄姜椰浆鸡马来西亚美食华语讲师学生关于这道菜材料第一二三四步准备香料打酱煮鸡肉加入椰浆完成谢谢观看再见参考资料名字香浓黄色配白饭又辣非常好吃步骤用心煮出家的味道" + INGREDIENTS.map((x) => x[0]).join("");

/* ---------- font loading (CJK subsets are lazy, so request every glyph we use) ---------- */
let fontsRequested = false;
const loadCjk = () => {
  if (fontsRequested || typeof document === "undefined") return;
  fontsRequested = true;
  const h = delayRender("cjk fonts");
  const all = STATIC_TEXT + PLAN.lines.map((l) => l.text).join("") + PLAN.blocks.map((b) => (b.label ?? "") + (b.title ?? "")).join("");
  const reqs = ["500", "700", "900"].map((w) => document.fonts.load(`${w} 40px "Noto Sans SC"`, all)).concat(["700", "900"].map((w) => document.fonts.load(`${w} 40px "Noto Serif SC"`, all)));
  Promise.all(reqs).then(() => document.fonts.ready).then(() => continueRender(h)).catch(() => continueRender(h));
};

const sp = (f: number, at: number, damping = 200, dur?: number) => spring({ frame: f - at * FPS, fps: FPS, config: { damping, mass: 0.9 }, durationInFrames: dur });
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

/* ---------- decorative background for cards ---------- */
const Paper: React.FC<{ tint?: string }> = ({ tint = K.cream }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill style={{ background: tint, overflow: "hidden" }}>
      <div style={{ position: "absolute", width: 900, height: 900, borderRadius: "50%", right: -380 + Math.sin(t * 0.3) * 30, top: -300 + Math.cos(t * 0.25) * 30, background: "radial-gradient(circle, rgba(242,169,0,0.35), rgba(242,169,0,0) 65%)" }} />
      <div style={{ position: "absolute", width: 800, height: 800, borderRadius: "50%", left: -360 + Math.cos(t * 0.2) * 30, bottom: -280, background: "radial-gradient(circle, rgba(201,48,44,0.16), rgba(201,48,44,0) 65%)" }} />
      <AbsoluteFill style={{ backgroundImage: "radial-gradient(rgba(42,28,14,0.07) 1.4px, transparent 1.5px)", backgroundSize: "30px 30px" }} />
    </AbsoluteFill>
  );
};
const Chars: React.FC<{ text: string; at: number; size: number; color?: string; font?: string; weight?: number; stagger?: number }> = ({ text, at, size, color = K.ink, font = SERIF, weight = 900, stagger = 0.08 }) => {
  const f = useCurrentFrame();
  return (
    <div style={{ display: "flex", justifyContent: "center", fontFamily: font, fontWeight: weight, fontSize: size, color, lineHeight: 1.1 }}>
      {[...text].map((c, i) => {
        const q = sp(f, at + i * stagger, 12, 24);
        return <span key={i} style={{ display: "inline-block", opacity: Math.min(1, q * 1.3), transform: `translateY(${(1 - q) * 60}px) scale(${0.6 + 0.4 * q})` }}>{c}</span>;
      })}
    </div>
  );
};
const Rise: React.FC<{ at: number; children: React.ReactNode; style?: React.CSSProperties; y?: number }> = ({ at, children, style, y = 40 }) => {
  const f = useCurrentFrame();
  const q = sp(f, at, 200, 22);
  return <div style={{ opacity: q, transform: `translateY(${(1 - q) * y}px)`, ...style }}>{children}</div>;
};
const Pill: React.FC<{ bg: string; color?: string; children: React.ReactNode; size?: number }> = ({ bg, color = K.white, children, size = 32 }) => (
  <span style={{ display: "inline-block", background: bg, color, fontFamily: SANS, fontWeight: 700, fontSize: size, padding: `${size * 0.35}px ${size * 0.8}px`, borderRadius: 999 }}>{children}</span>
);

/* ---------- cards ---------- */
const lineAt = (block: string, i: number) => {
  const b = PLAN.blocks.find((x) => x.id === block)!;
  const ls = PLAN.lines.filter((l) => l.block === block);
  return ls[i] ? ls[i].t - b.start : 0;
};

const Intro: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const disc = sp(f, 0.2, 18);
  return (
    <AbsoluteFill>
      <Paper />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 150, display: "flex", justifyContent: "center" }}>
        <Rise at={0.1}><Pill bg={K.ink} size={28}>WMD10101 · 华语 Mandarin</Pill></Rise>
      </div>
      <div style={{ position: "absolute", left: 210, top: 250, width: 660, height: 660, borderRadius: "50%", overflow: "hidden", border: `14px solid ${K.white}`, boxShadow: "0 40px 90px rgba(120,70,0,0.35)",
        transform: `scale(${disc}) rotate(${(1 - disc) * -40 + t * 2}deg)` }}>
        <Img src={staticFile("cook/dish.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover", transform: `scale(${1.0 + t * 0.006})` }} />
      </div>
      <div style={{ position: "absolute", left: 760, top: 270, transform: `rotate(12deg) scale(${sp(f, 1.2, 10)})` }}>
        <div style={{ width: 210, height: 210, borderRadius: "50%", background: K.chili, color: K.white, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", fontFamily: SANS, fontWeight: 900, fontSize: 40, lineHeight: 1.15, boxShadow: "0 20px 40px rgba(201,48,44,0.4)" }}>
          <span>马来西亚</span><span>美食</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 950 }}>
        <Chars text="黄姜椰浆鸡" at={0.7} size={168} />
        <Rise at={1.6} style={{ textAlign: "center", marginTop: 14 }}>
          <span style={{ fontFamily: LATIN, fontWeight: 700, fontStyle: "italic", fontSize: 54, color: K.tdeep, letterSpacing: "-0.01em" }}>Ayam Masak Lemak</span>
        </Rise>
      </div>
      <div style={{ position: "absolute", left: 100, width: 880, top: 1300, height: 3, background: K.ink, opacity: 0.15, transformOrigin: "50% 50%", transform: `scaleX(${sp(f, 2.2)})` }} />
      <Rise at={2.4} style={{ position: "absolute", left: 0, width: 1080, top: 1330, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 28, color: K.muted, letterSpacing: "0.12em" }}>学生 · STUDENT</div>
        <div style={{ fontFamily: LATIN, fontWeight: 800, fontSize: 44, color: K.ink, marginTop: 6, letterSpacing: "0.02em" }}>HARITH IRFAN BIN RIDZUAN</div>
        <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 28, color: K.muted, letterSpacing: "0.12em", marginTop: 24 }}>讲师 · LECTURER</div>
        <div style={{ fontFamily: LATIN, fontWeight: 700, fontSize: 40, color: K.ink, marginTop: 6 }}>Madam Chong Choy Lin</div>
      </Rise>
    </AbsoluteFill>
  );
};

const About: React.FC = () => {
  const items = [
    { I: UtensilsCrossed, c: K.ink, h: "马来语名字", b: "Ayam Masak Lemak" },
    { I: Droplets, c: K.leaf, h: "椰浆 · 香浓", b: "“Lemak” = 用椰浆煮" },
    { I: Sun, c: K.tdeep, h: "黄姜 · 黄色", b: "让汤变成漂亮的黄色" },
    { I: Soup, c: K.chili, h: "配白饭吃", b: "马来西亚人的家常菜" },
  ];
  return (
    <AbsoluteFill>
      <Paper tint={K.cream} />
      <div style={{ position: "absolute", left: 80, top: 170 }}>
        <Rise at={0.1}><Pill bg={K.turmeric} color={K.ink} size={30}>认识这道菜</Pill></Rise>
        <Rise at={0.3}><div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 104, color: K.ink, marginTop: 20 }}>关于这道菜</div></Rise>
      </div>
      {items.map(({ I, c, h, b }, i) => (
        <Rise key={i} at={lineAt("about", i) + 0.1} style={{ position: "absolute", left: 80, top: 470 + i * 270, width: 920 }} y={60}>
          <div style={{ display: "flex", alignItems: "center", gap: 34, background: K.white, borderRadius: 36, padding: "34px 40px", boxShadow: "0 20px 50px rgba(120,70,0,0.12)", borderLeft: `12px solid ${c}` }}>
            <div style={{ width: 120, height: 120, borderRadius: 30, background: `${c}18`, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><I size={64} color={c} strokeWidth={1.8} /></div>
            <div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 54, color: K.ink }}>{h}</div>
              <div style={{ fontFamily: SANS, fontWeight: 500, fontSize: 36, color: K.muted, marginTop: 8 }}>{b}</div>
            </div>
          </div>
        </Rise>
      ))}
    </AbsoluteFill>
  );
};

const Ingredients: React.FC = () => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill>
      <Paper tint={K.cream2} />
      <div style={{ position: "absolute", left: 80, top: 150 }}>
        <Rise at={0.05}><Pill bg={K.leaf} size={30}>材料 · Ingredients</Pill></Rise>
        <Rise at={0.2}><div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: K.ink, marginTop: 16 }}>我们需要…</div></Rise>
      </div>
      {INGREDIENTS.map(([zh, py, ms], i) => {
        const q = sp(f, 0.8 + i * 0.22, 14, 20);
        const col = i % 2, row = Math.floor(i / 2);
        return (
          <div key={i} style={{ position: "absolute", left: 80 + col * 470, top: 420 + row * 238, width: 450, height: 214, opacity: Math.min(1, q * 1.3), transform: `scale(${0.7 + 0.3 * q})`,
            display: "flex", alignItems: "center", gap: 20, background: K.white, borderRadius: 30, padding: 16, boxShadow: "0 14px 34px rgba(120,70,0,0.12)" }}>
            <Img src={staticFile(`cook/ing/${i}.jpg`)} style={{ width: 182, height: 182, borderRadius: 22, objectFit: "cover" }} />
            <div>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 48, color: K.ink }}>{zh}</div>
              <div style={{ fontFamily: LATIN, fontWeight: 600, fontSize: 26, color: K.tdeep, marginTop: 2 }}>{py}</div>
              <div style={{ fontFamily: LATIN, fontWeight: 500, fontSize: 24, color: K.muted, marginTop: 2 }}>{ms}</div>
            </div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};

const StepCard: React.FC<{ b: Block }> = ({ b }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const wipe = ease(t, 0, 0.45);
  const colors = [K.turmeric, K.chili, K.leaf, K.tdeep];
  const c = colors[((b.n ?? 1) - 1) % 4];
  const num = ["一", "二", "三", "四"][(b.n ?? 1) - 1];
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      <AbsoluteFill style={{ background: c, clipPath: `circle(${wipe * 120}% at 50% 50%)` }} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 560, textAlign: "center" }}>
        <Rise at={0.25}><div style={{ fontFamily: LATIN, fontWeight: 900, fontSize: 300, lineHeight: 1, color: "rgba(255,255,255,0.28)" }}>0{b.n}</div></Rise>
        <div style={{ marginTop: -120 }}><Chars text={`第${num}步`} at={0.35} size={120} color={K.white} font={SANS} stagger={0.06} /></div>
        <Rise at={0.7}><div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 110, color: K.ink, marginTop: 30 }}>{b.title}</div></Rise>
        <Rise at={0.9}><div style={{ fontFamily: LATIN, fontWeight: 600, fontStyle: "italic", fontSize: 40, color: "rgba(42,28,14,0.7)", marginTop: 14 }}>{b.sub}</div></Rise>
      </div>
    </AbsoluteFill>
  );
};

/* ---------- footage ---------- */
const Clip: React.FC<{ b: Block; idx: number }> = ({ b, idx }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const isShow = b.id === "show";
  // gentle Ken Burns; ingredient showcase gets a soft punch-in on every item
  let scale = 1.02 + 0.06 * (t / b.dur);
  if (isShow) {
    const k = SHOW_AT.filter((x) => t >= x).length - 1;
    const local = k >= 0 ? t - SHOW_AT[k] : t;
    scale = 1.0 + 0.1 * sp(f, Math.max(0, SHOW_AT[Math.max(0, k)]), 200, 20) * (1 - Math.min(1, local / 3) * 0.4);
  }
  const ox = idx % 2 ? "40%" : "60%";
  const fadeIn = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000", opacity: fadeIn }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${ox} 45%` }}>
        <OffthreadVideo src={staticFile("cook/footage.mp4")} startFrom={Math.round((b.in ?? 0) * FPS)} endAt={Math.round((b.out ?? 0) * FPS)} volume={(fr) => 0.35 * Math.min(1, fr / 10)} style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.35) 0%, rgba(0,0,0,0) 18%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.45) 100%)" }} />
      {b.label && <StepBadge text={b.label} />}
      {isShow && <ShowChips />}
    </AbsoluteFill>
  );
};
const StepBadge: React.FC<{ text: string }> = ({ text }) => {
  const f = useCurrentFrame();
  const q = sp(f, 0.2, 200, 18);
  return (
    <div style={{ position: "absolute", left: 60, top: 90, opacity: q, transform: `translateX(${(1 - q) * -40}px)`, display: "flex", alignItems: "center", gap: 14, background: "rgba(255,246,230,0.94)", borderRadius: 999, padding: "14px 30px 14px 18px", boxShadow: "0 10px 30px rgba(0,0,0,0.25)" }}>
      <span style={{ width: 18, height: 18, borderRadius: "50%", background: K.turmeric }} />
      <span style={{ fontFamily: SANS, fontWeight: 700, fontSize: 34, color: K.ink }}>{text}</span>
    </div>
  );
};
const ShowChips: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const k = SHOW_AT.filter((x) => t >= x - 0.05).length - 1;
  if (k < 0) return null;
  const [zh, py] = INGREDIENTS[k];
  const q = sp(f, SHOW_AT[k], 12, 16);
  return (
    <div style={{ position: "absolute", left: 0, width: 1080, top: 230, display: "flex", justifyContent: "center" }}>
      <div style={{ transform: `scale(${0.6 + 0.4 * q}) rotate(${(1 - q) * -6}deg)`, opacity: Math.min(1, q * 1.4), background: K.turmeric, borderRadius: 34, padding: "18px 44px", textAlign: "center", boxShadow: "0 20px 40px rgba(0,0,0,0.3)" }}>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 84, color: K.ink, lineHeight: 1.1 }}>{zh}</div>
        <div style={{ fontFamily: LATIN, fontWeight: 600, fontSize: 32, color: "rgba(42,28,14,0.75)" }}>{py}</div>
      </div>
    </div>
  );
};

const Final: React.FC<{ b: Block }> = ({ b }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const clipLen = (b.out ?? 0) - (b.in ?? 0);
  const stamp = sp(f, clipLen - 0.4, 10, 20);
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ transform: `scale(${1.0 + 0.12 * ease(t, 0, b.dur)})`, transformOrigin: "50% 45%" }}>
        <Sequence durationInFrames={Math.round(clipLen * FPS)}>
          <OffthreadVideo src={staticFile("cook/footage.mp4")} startFrom={Math.round((b.in ?? 0) * FPS)} endAt={Math.round((b.out ?? 0) * FPS)} volume={0.3} style={{ width: 1080, height: 1920 }} />
        </Sequence>
        <Sequence from={Math.round(clipLen * FPS) - 1}>
          <Img src={staticFile("cook/final_frame.jpg")} style={{ width: 1080, height: 1920 }} />
        </Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.5) 100%)" }} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 210, display: "flex", justifyContent: "center", opacity: Math.min(1, stamp * 1.4) }}>
        <div style={{ transform: `scale(${0.5 + 0.5 * stamp}) rotate(${-6 + (1 - stamp) * -20}deg)`, background: K.chili, color: K.white, borderRadius: 40, padding: "22px 56px", textAlign: "center", border: `6px solid ${K.white}`, boxShadow: "0 30px 60px rgba(0,0,0,0.4)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, lineHeight: 1.05 }}>完成！</div>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 52 }}>黄姜椰浆鸡</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Thanks: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill>
      <Paper tint={K.turmeric} />
      <div style={{ position: "absolute", left: 270, top: 250, width: 540, height: 540, borderRadius: "50%", overflow: "hidden", border: `12px solid ${K.white}`, boxShadow: "0 40px 80px rgba(120,60,0,0.35)", transform: `scale(${sp(f, 0.1, 16)}) rotate(${t * 3}deg)` }}>
        <Img src={staticFile("cook/dish.jpg")} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
      </div>
      <div style={{ position: "absolute", left: 0, width: 1080, top: 900 }}>
        <Chars text="谢谢观看！" at={0.6} size={150} color={K.ink} />
        <Rise at={lineAt("thanks", 1)} style={{ textAlign: "center", marginTop: 10 }}><span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: K.white, textShadow: "0 6px 0 rgba(42,28,14,0.25)" }}>再见！</span></Rise>
      </div>
      <Rise at={1.4} style={{ position: "absolute", left: 0, width: 1080, top: 1330, textAlign: "center" }}>
        <div style={{ fontFamily: SANS, fontWeight: 700, fontSize: 38, color: K.ink }}>用心煮出家的味道</div>
        <div style={{ fontFamily: LATIN, fontWeight: 700, fontSize: 32, color: "rgba(42,28,14,0.75)", marginTop: 20 }}>HARITH IRFAN BIN RIDZUAN · WMD10101</div>
      </Rise>
    </AbsoluteFill>
  );
};

const Cited: React.FC = () => {
  const refs: React.ReactNode[] = [
    <>Ridzuan, Harith Irfan bin. <i>Ayam Masak Lemak Cooking Footage</i>. 2026. Original video recording.</>,
    <>“Background Music and Sound Effects.” Original composition created for this project, 2026.</>,
    <>Google. “Noto Sans SC” and “Noto Serif SC.” <i>Google Fonts</i>, SIL Open Font License, fonts.google.com.</>,
    <>Lucide Contributors. <i>Lucide Icons</i>. ISC License, lucide.dev.</>,
    <>Product packaging shown (Knorr, Kara) is the trademark of its respective owners, used for identification only.</>,
  ];
  return (
    <AbsoluteFill>
      <Paper tint={K.cream} />
      <div style={{ position: "absolute", left: 80, top: 190, width: 920 }}>
        <Rise at={0.1}><Pill bg={K.ink} size={28}>Works Cited · MLA</Pill></Rise>
        <Rise at={0.25}><div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: K.ink, marginTop: 18 }}>参考资料</div></Rise>
        {refs.map((r, i) => (
          <Rise key={i} at={0.6 + i * 0.25} style={{ marginTop: i ? 34 : 50 }}>
            <div style={{ fontFamily: "'Liberation Serif', 'Noto Serif SC', serif", fontSize: 36, lineHeight: 1.45, color: K.ink, paddingLeft: 48, textIndent: -48 }}>{r}</div>
          </Rise>
        ))}
      </div>
    </AbsoluteFill>
  );
};

/* ---------- subtitles ---------- */
const Subtitles: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const i = PLAN.lines.findIndex((l, k) => t >= l.t - 0.05 && t < Math.min(l.t + l.d + 0.6, PLAN.lines[k + 1]?.t ?? 1e9));
  if (i < 0) return null;
  const l = PLAN.lines[i];
  const blk = PLAN.blocks.find((b) => b.id === l.block)!;
  const onCard = blk.type === "card" || blk.type === "step";
  if (blk.id === "show" || blk.id === "thanks") return null; // ingredient chips already show the words
  const q = sp(f, l.t - 0.05, 200, 8);
  return (
    <div style={{ position: "absolute", left: 60, width: 960, top: 1640, display: "flex", justifyContent: "center", opacity: q, transform: `translateY(${(1 - q) * 12}px)` }}>
      <div style={{ maxWidth: 960, textAlign: "center", fontFamily: SANS, fontWeight: 700, fontSize: 52, lineHeight: 1.35, letterSpacing: "0.02em", padding: "14px 30px", borderRadius: 20,
        color: onCard ? K.ink : K.white, background: onCard ? "rgba(255,255,255,0.82)" : "rgba(20,12,4,0.62)", boxShadow: onCard ? "0 10px 30px rgba(120,70,0,0.12)" : "none" }}>
        {l.text}
      </div>
    </div>
  );
};

/* ---------- main ---------- */
export const Cooking: React.FC = () => {
  loadCjk();
  let clipIdx = 0;
  return (
    <AbsoluteFill style={{ background: K.cream }}>
      {PLAN.blocks.map((b) => {
        const from = Math.round(b.start * FPS), dur = Math.round(b.dur * FPS);
        let el: React.ReactNode = null;
        if (b.type === "clip") el = <Clip b={b} idx={clipIdx++} />;
        else if (b.type === "step") el = <StepCard b={b} />;
        else if (b.type === "final") el = <Final b={b} />;
        else el = { intro: <Intro />, about: <About />, ingredients: <Ingredients />, thanks: <Thanks />, cited: <Cited /> }[b.id] ?? null;
        return <Sequence key={b.id} from={from} durationInFrames={dur} name={b.id}>{el}</Sequence>;
      })}
      <Subtitles />
      <Audio src={staticFile("cook/music.wav")} volume={0.22} />
      {PLAN.blocks.filter((b) => b.type === "step" || ["about", "ingredients", "thanks", "cited"].includes(b.id)).map((b) => (
        <Sequence key={`w${b.id}`} from={Math.max(0, Math.round((b.start - 0.15) * FPS))} durationInFrames={40}><Audio src={staticFile("whoosh.wav")} volume={0.14} /></Sequence>
      ))}
      {SHOW_AT.map((s, i) => (
        <Sequence key={`p${i}`} from={Math.round((PLAN.blocks.find((b) => b.id === "show")!.start + s) * FPS)} durationInFrames={20}><Audio src={staticFile("pop.wav")} volume={0.12} /></Sequence>
      ))}
      <Sequence from={Math.round((PLAN.blocks.find((b) => b.id === "final")!.start + 6.5) * FPS)} durationInFrames={45}><Audio src={staticFile("ding.wav")} volume={0.16} /></Sequence>
    </AbsoluteFill>
  );
};
