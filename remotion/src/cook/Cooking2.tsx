import React from "react";
import { AbsoluteFill, Img, OffthreadVideo, Sequence, continueRender, delayRender, interpolate, random, spring, staticFile, useCurrentFrame, Easing } from "remotion";
import { Droplets, Lightbulb, Soup, Sun, Timer, UtensilsCrossed } from "lucide-react";
import "@fontsource/noto-sans-sc/500.css";
import "@fontsource/noto-sans-sc/700.css";
import "@fontsource/noto-sans-sc/900.css";
import "@fontsource/noto-serif-sc/700.css";
import "@fontsource/noto-serif-sc/900.css";
import planJson from "../cook_plan_v2.json";

export const FPS = 30;
type Block = { id: string; type: "card" | "clip" | "step" | "final"; start: number; dur: number; in?: number; out?: number; hold?: number; label?: string | null; n?: number; title?: string; sub?: string; timer?: boolean };
type Line = { block: string; t: number; d: number; text: string; pinyin: string; english: string; tip: string | null };
const PLAN = planJson as unknown as { total: number; blocks: Block[]; lines: Line[] };
export const COOK2_TOTAL = PLAN.total;

const K = { cream: "#FFF6E6", cream2: "#FBE9C9", turmeric: "#F2A900", tdeep: "#D98E04", chili: "#C9302C", leaf: "#2F6B47", ink: "#2A1C0E", muted: "#7A6247", white: "#FFFFFF" };
const SANS = "'Noto Sans SC', 'Inter Display', sans-serif";
const SERIF = "'Noto Serif SC', serif";
const LATIN = "'Inter Display', sans-serif";

const INGREDIENTS = [
  ["辣椒", "là jiāo", "Chili"], ["黄姜", "huáng jiāng", "Turmeric"], ["红葱头", "hóng cōng tóu", "Shallot"], ["马铃薯", "mǎ líng shǔ", "Potato"], ["亚参片", "yà shēn piàn", "Dried garcinia slices"],
  ["香茅", "xiāng máo", "Lemongrass"], ["黄姜叶", "huáng jiāng yè", "Turmeric leaf"], ["鸡精块", "jī jīng kuài", "Chicken stock cube"], ["椰浆", "yē jiāng", "Coconut milk"], ["鸡肉", "jī ròu", "Chicken"],
];
const SHOW_AT = [0.3, 4.1, 6.1, 8.4, 10.2, 12.1, 13.9, 16.2, 18.2, 20.0];
const STATIC_TEXT = "复习一下今天的生词学一学小贴士分钟一共有十种希望你们喜欢黄姜椰浆鸡马来西亚美食华语讲师学生关于这道菜材料第一二三四步准备香料打酱煮鸡肉加入椰浆完成谢谢观看再见参考资料名字香浓黄色配白饭又辣非常好吃步骤用心煮出家的味道" + INGREDIENTS.map((x) => x[0]).join("");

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
const FRAMINGS = [{ s: 1.0, ox: 50, oy: 50 }, { s: 1.32, ox: 50, oy: 60 }, { s: 1.18, ox: 44, oy: 44 }, { s: 1.42, ox: 54, oy: 62 }];
const SEG = 5.5;
const Clip: React.FC<{ b: Block; idx: number }> = ({ b, idx }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const isShow = b.id === "show";
  let scale = 1.02, ox = 50, oy = 50, cutFlash = 0;
  if (isShow) {
    const k = SHOW_AT.filter((x) => t >= x).length - 1;
    const local = k >= 0 ? t - SHOW_AT[k] : t;
    scale = 1.0 + 0.1 * sp(f, Math.max(0, SHOW_AT[Math.max(0, k)]), 200, 20) * (1 - Math.min(1, local / 3) * 0.4);
  } else {
    // "virtual multi-cam": snap between wide and close framings every SEG seconds, with a slow drift inside each
    const k = Math.floor(t / SEG);
    const cur = FRAMINGS[(k + idx) % FRAMINGS.length], prev = FRAMINGS[(k - 1 + idx + FRAMINGS.length) % FRAMINGS.length];
    const local = t - k * SEG;
    const q = k === 0 ? 1 : interpolate(local, [0, 0.28], [0, 1], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
    scale = prev.s + (cur.s - prev.s) * q + local * 0.006;
    ox = prev.ox + (cur.ox - prev.ox) * q; oy = prev.oy + (cur.oy - prev.oy) * q;
    cutFlash = k > 0 ? Math.max(0, 0.35 - local * 2.2) : 0;
  }
  const fadeIn = interpolate(f, [0, 8], [0, 1], { extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ background: "#000", opacity: fadeIn }}>
      <AbsoluteFill style={{ transform: `scale(${scale})`, transformOrigin: `${ox}% ${oy}%` }}>
        <OffthreadVideo src={staticFile("cook/footage.mp4")} startFrom={Math.round((b.in ?? 0) * FPS)} endAt={Math.round((b.out ?? 0) * FPS)} muted style={{ width: 1080, height: 1920 }} />
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "#fff", opacity: cutFlash }} />
      <AbsoluteFill style={{ background: "linear-gradient(180deg, rgba(0,0,0,0.38) 0%, rgba(0,0,0,0) 20%, rgba(0,0,0,0) 70%, rgba(0,0,0,0.45) 100%)" }} />
      {b.label && <StepBadge text={b.label} />}
      {b.label && <StepTracker current={stepOf(b)} />}
      {isShow && <ShowChips />}
      <Tips b={b} />
      {b.timer && <TimerBadge dur={b.dur} />}
    </AbsoluteFill>
  );
};
const stepOf = (b: Block) => { const m = /第(.)步/.exec(b.label ?? ""); return m ? "一二三四".indexOf(m[1]) + 1 : 0; };
const StepTracker: React.FC<{ current: number }> = ({ current }) => {
  const f = useCurrentFrame();
  const q = sp(f, 0.3, 200, 18);
  const colors = [K.turmeric, K.chili, K.leaf, K.tdeep];
  return (
    <div style={{ position: "absolute", right: 60, top: 96, display: "flex", alignItems: "center", gap: 10, opacity: q }}>
      {[1, 2, 3, 4].map((n) => (
        <React.Fragment key={n}>
          {n > 1 && <div style={{ width: 22, height: 4, borderRadius: 2, background: n <= current ? K.white : "rgba(255,255,255,0.35)" }} />}
          <div style={{ width: n === current ? 62 : 46, height: n === current ? 62 : 46, borderRadius: "50%", background: n <= current ? colors[n - 1] : "rgba(255,255,255,0.3)",
            border: `3px solid ${K.white}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LATIN, fontWeight: 900, fontSize: n === current ? 30 : 22, color: n <= current ? K.ink : K.white,
            boxShadow: n === current ? "0 8px 20px rgba(0,0,0,0.35)" : "none" }}>{n}</div>
        </React.Fragment>
      ))}
    </div>
  );
};
const Tips: React.FC<{ b: Block }> = ({ b }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const tip = PLAN.lines.filter((l) => l.block === b.id && l.tip).find((l) => t >= l.t - b.start - 0.1 && t < l.t - b.start + l.d + 1.6);
  if (!tip) return null;
  const at = tip.t - b.start;
  const q = sp(f, at, 13, 16);
  const out = interpolate(t, [at + tip.d + 1.2, at + tip.d + 1.6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <div style={{ position: "absolute", left: 60, top: 200, maxWidth: 820, opacity: Math.min(1, q * 1.4) * (1 - out), transform: `scale(${0.7 + 0.3 * q}) rotate(${(1 - q) * -4}deg)`, transformOrigin: "0 0",
      display: "flex", alignItems: "center", gap: 18, background: K.turmeric, borderRadius: 26, padding: "18px 28px 18px 20px", boxShadow: "0 18px 40px rgba(0,0,0,0.35)", border: `4px solid ${K.white}` }}>
      <div style={{ width: 70, height: 70, borderRadius: "50%", background: K.white, display: "flex", alignItems: "center", justifyContent: "center", flex: "none" }}><Lightbulb size={42} color={K.tdeep} strokeWidth={2.2} /></div>
      <div>
        <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 34, color: K.ink }}>小贴士 · TIP</div>
        <div style={{ fontFamily: LATIN, fontWeight: 700, fontSize: 32, color: K.ink, marginTop: 2 }}>{tip.tip}</div>
      </div>
    </div>
  );
};
const TimerBadge: React.FC<{ dur: number }> = ({ dur }) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const p = Math.min(1, t / (dur - 1));
  const left = Math.max(0, Math.round(600 * (1 - p)));
  const q = sp(f, 0.6, 14, 16);
  const R = 70, C = 2 * Math.PI * R;
  return (
    <div style={{ position: "absolute", right: 60, top: 200, opacity: q, transform: `scale(${0.7 + 0.3 * q})`, display: "flex", alignItems: "center", gap: 18, background: "rgba(255,246,230,0.95)", borderRadius: 30, padding: "16px 26px 16px 16px", boxShadow: "0 14px 34px rgba(0,0,0,0.3)" }}>
      <svg width={160} height={160} viewBox="0 0 160 160">
        <circle cx={80} cy={80} r={R} fill="none" stroke="rgba(42,28,14,0.12)" strokeWidth={12} />
        <circle cx={80} cy={80} r={R} fill="none" stroke={K.chili} strokeWidth={12} strokeLinecap="round" strokeDasharray={C} strokeDashoffset={C * p} transform="rotate(-90 80 80)" />
        <text x={80} y={92} textAnchor="middle" fontFamily="Inter Display, sans-serif" fontWeight={900} fontSize={34} fill={K.ink}>{`${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}`}</text>
      </svg>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 8, fontFamily: SANS, fontWeight: 900, fontSize: 40, color: K.ink }}><Timer size={36} color={K.chili} />10 分钟</div>
        <div style={{ fontFamily: LATIN, fontWeight: 600, fontSize: 28, color: K.muted }}>Simmer, lid on</div>
      </div>
    </div>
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
          <OffthreadVideo src={staticFile("cook/footage.mp4")} startFrom={Math.round((b.in ?? 0) * FPS)} endAt={Math.round((b.out ?? 0) * FPS)} muted style={{ width: 1080, height: 1920 }} />
        </Sequence>
        <Sequence from={Math.round(clipLen * FPS) - 1}>
          <Img src={staticFile("cook/final_frame.jpg")} style={{ width: 1080, height: 1920 }} />
        </Sequence>
      </AbsoluteFill>
      <AbsoluteFill style={{ background: "radial-gradient(ellipse at 50% 45%, transparent 45%, rgba(0,0,0,0.5) 100%)" }} />
      <Confetti at={clipLen - 0.4} />
      <div style={{ position: "absolute", left: 0, width: 1080, top: 210, display: "flex", justifyContent: "center", opacity: Math.min(1, stamp * 1.4) }}>
        <div style={{ transform: `scale(${0.5 + 0.5 * stamp}) rotate(${-6 + (1 - stamp) * -20}deg)`, background: K.chili, color: K.white, borderRadius: 40, padding: "22px 56px", textAlign: "center", border: `6px solid ${K.white}`, boxShadow: "0 30px 60px rgba(0,0,0,0.4)" }}>
          <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 110, lineHeight: 1.05 }}>完成！</div>
          <div style={{ fontFamily: SERIF, fontWeight: 700, fontSize: 52 }}>黄姜椰浆鸡</div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const Confetti: React.FC<{ at: number }> = ({ at }) => {
  const f = useCurrentFrame();
  const t = f / FPS - at;
  if (t < 0) return null;
  const cols = [K.turmeric, K.chili, K.leaf, K.white, "#FF8FA3"];
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: 90 }).map((_, i) => {
        const a = random(`a${i}`) * Math.PI * 2, v = 600 + random(`v${i}`) * 900;
        const x = 540 + Math.cos(a) * v * t * 0.6, y = 520 + Math.sin(a) * v * t * 0.6 - 500 * t + 900 * t * t;
        const rot = random(`r${i}`) * 720 * t;
        const op = Math.max(0, 1 - t / 3.2);
        return <div key={i} style={{ position: "absolute", left: x, top: y, width: 16 + random(`w${i}`) * 14, height: 9 + random(`h${i}`) * 8, background: cols[i % cols.length], borderRadius: 3, opacity: op, transform: `rotate(${rot}deg)` }} />;
      })}
    </AbsoluteFill>
  );
};

/* ---------- recap + vocabulary ---------- */
const RECAP = [
  { n: 1, zh: "准备香料", en: "Prepare the spices", img: "cook/recap/1.jpg", c: K.turmeric },
  { n: 2, zh: "打香料酱", en: "Blend the spice paste", img: "cook/recap/2.jpg", c: K.chili },
  { n: 3, zh: "煮鸡肉", en: "Cook the chicken", img: "cook/recap/3.jpg", c: K.leaf },
  { n: 4, zh: "加入椰浆", en: "Add the coconut milk", img: "cook/recap/4.jpg", c: K.tdeep },
];
const Recap: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill>
      <Paper tint={K.cream} />
      <div style={{ position: "absolute", left: 80, top: 150 }}>
        <Rise at={0.05}><Pill bg={K.chili} size={30}>复习 · Recap</Pill></Rise>
        <Rise at={0.2}><div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: K.ink, marginTop: 16 }}>四个步骤</div></Rise>
      </div>
      {RECAP.map((r, i) => {
        const at = lineAt("recap", i + 1);
        const q = sp(f, at, 14, 18);
        const on = t >= at && t < (lineAt("recap", i + 2) || 99);
        const col = i % 2, row = Math.floor(i / 2);
        return (
          <div key={i} style={{ position: "absolute", left: 80 + col * 470, top: 430 + row * 560, width: 450, opacity: Math.max(0.25, Math.min(1, q * 1.3)), transform: `scale(${(0.85 + 0.15 * q) * (on ? 1.04 : 1)})`,
            background: K.white, borderRadius: 34, padding: 16, boxShadow: on ? `0 24px 50px rgba(120,70,0,0.25), 0 0 0 6px ${r.c}` : "0 14px 34px rgba(120,70,0,0.12)" }}>
            <div style={{ position: "relative", width: 418, height: 380, borderRadius: 24, overflow: "hidden" }}>
              <Img src={staticFile(r.img)} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              <div style={{ position: "absolute", left: 14, top: 14, width: 74, height: 74, borderRadius: "50%", background: r.c, border: `4px solid ${K.white}`, display: "flex", alignItems: "center", justifyContent: "center", fontFamily: LATIN, fontWeight: 900, fontSize: 38, color: K.ink }}>{r.n}</div>
            </div>
            <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 50, color: K.ink, marginTop: 14, textAlign: "center" }}>{r.zh}</div>
            <div style={{ fontFamily: LATIN, fontWeight: 600, fontSize: 26, color: K.muted, textAlign: "center", marginTop: 2 }}>{r.en}</div>
          </div>
        );
      })}
    </AbsoluteFill>
  );
};
const VOCAB = [["黄姜", "huáng jiāng", "turmeric"], ["椰浆", "yē jiāng", "coconut milk"], ["辣椒", "là jiāo", "chili"], ["鸡肉", "jī ròu", "chicken"],
  ["香茅", "xiāng máo", "lemongrass"], ["搅拌", "jiǎo bàn", "to stir"], ["煮", "zhǔ", "to cook / boil"], ["好吃", "hǎo chī", "delicious"]];
const Vocab: React.FC = () => {
  const f = useCurrentFrame();
  const t = f / FPS;
  return (
    <AbsoluteFill>
      <Paper tint={K.cream2} />
      <div style={{ position: "absolute", left: 80, top: 150 }}>
        <Rise at={0.05}><Pill bg={K.leaf} size={30}>生词 · New words</Pill></Rise>
        <Rise at={0.2}><div style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: K.ink, marginTop: 16 }}>学一学</div></Rise>
      </div>
      {VOCAB.map(([zh, py, en], i) => {
        const at = lineAt("vocab", i + 1);
        const nxt = lineAt("vocab", i + 2) || 99;
        const flip = sp(f, at - 0.15, 14, 16);
        const on = t >= at && t < nxt;
        const col = i % 2, row = Math.floor(i / 2);
        return (
          <div key={i} style={{ position: "absolute", left: 80 + col * 470, top: 420 + row * 285, width: 450, height: 258, perspective: 1200 }}>
            <div style={{ width: "100%", height: "100%", transform: `rotateY(${(1 - flip) * 90}deg) scale(${on ? 1.05 : 1})`, opacity: flip < 0.02 ? 0 : 1, borderRadius: 32,
              background: on ? K.turmeric : K.white, boxShadow: on ? "0 26px 50px rgba(120,70,0,0.3)" : "0 14px 34px rgba(120,70,0,0.12)", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center" }}>
              <div style={{ fontFamily: SANS, fontWeight: 900, fontSize: 96, color: K.ink, lineHeight: 1.05 }}>{zh}</div>
              <div style={{ fontFamily: LATIN, fontWeight: 700, fontSize: 34, color: on ? K.ink : K.tdeep, marginTop: 6 }}>{py}</div>
              <div style={{ fontFamily: LATIN, fontWeight: 500, fontSize: 28, color: on ? "rgba(42,28,14,0.8)" : K.muted, marginTop: 2 }}>{en}</div>
            </div>
          </div>
        );
      })}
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
        <Rise at={lineAt("thanks", 2)} style={{ textAlign: "center", marginTop: 10 }}><span style={{ fontFamily: SERIF, fontWeight: 900, fontSize: 96, color: K.white, textShadow: "0 6px 0 rgba(42,28,14,0.25)" }}>再见！</span></Rise>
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
  if (blk.id === "show" || blk.id === "thanks" || blk.id === "vocab") return null; // ingredient chips already show the words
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
export const Cooking2: React.FC = () => {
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
        else el = { intro: <Intro />, about: <About />, ingredients: <Ingredients />, recap: <Recap />, vocab: <Vocab />, thanks: <Thanks />, cited: <Cited /> }[b.id] ?? null;
        return <Sequence key={b.id} from={from} durationInFrames={dur} name={b.id}>{el}</Sequence>;
      })}
      <Subtitles />
    </AbsoluteFill>
  );
};
