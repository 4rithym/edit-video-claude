import React from "react";
import jerseyCues from "../../public/tiktok/review/cues.json";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from "remotion";

/** UGC "review / detail check" style TikTok video built from a product photo + voice-over with word timings. */
type Word = { w: string; s: number; e: number };
type Line = { text: string; shot: string; t: number; d: number; words: Word[] };
export type Shot = { x: number; y: number; zoom: number; ring?: { x: number; y: number; r: number }; tag?: string };
export type ReviewProps = {
  cues: { total: number; lines: Line[] }; image: string; imgW: number; imgH: number; vo: string; music: string;
  shots: Record<string, Shot>; title: string; keywords: string[];
};
export const FPS = 30;
const SANS = "'Inter Display', 'Noto Color Emoji', sans-serif";
const sp = (f: number, at: number, damping = 200, dur?: number) => spring({ frame: f - at * FPS, fps: FPS, config: { damping, mass: 0.8 }, durationInFrames: dur });

export const Review: React.FC<ReviewProps> = (p) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const L = p.cues.lines;
  const li = Math.max(0, L.findIndex((l, i) => t < (L[i + 1]?.t ?? 1e9)));
  const line = L[li];
  const shot = p.shots[line.shot];
  const prev = li > 0 ? p.shots[L[li - 1].shot] : { x: p.imgW / 2, y: p.imgH / 2, zoom: 0.8 };

  // camera: punch-in at each new line (fast ease), then slow push; handheld micro-shake
  const k = interpolate(t - line.t + 0.15, [0, 0.35], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const push = (t - line.t) * 0.025;
  const cam = { s: prev.zoom + (shot.zoom - prev.zoom) * k + push, x: prev.x + (shot.x - prev.x) * k, y: prev.y + (shot.y - prev.y) * k };
  const shakeX = Math.sin(t * 2.1) * 6 + Math.sin(t * 5.3) * 2.5, shakeY = Math.cos(t * 1.7) * 7 + Math.sin(t * 4.1) * 2, rot = Math.sin(t * 1.3) * 0.6;
  const w = 1080, h = (p.imgH / p.imgW) * 1080, top = (1920 - h) / 2;
  const X = cam.x * (w / p.imgW), Y = top + cam.y * (h / p.imgH);
  const blurMotion = (1 - k) * 6;

  // ring highlight around the detail being talked about
  const ringQ = shot.ring ? sp(f, line.t + 0.35, 14, 16) : 0;
  const ringPos = shot.ring ? { x: 540 + (shot.ring.x - cam.x) * (w / p.imgW) * cam.s, y: 960 + (shot.ring.y - cam.y) * (h / p.imgH) * cam.s, r: shot.ring.r * (w / p.imgW) * cam.s } : null;

  // captions: chunks of <=3 words inside the current line
  const words = line.words;
  const chunks: Word[][] = [];
  words.forEach((wd, i) => { if (i % 3 === 0) chunks.push([]); chunks[chunks.length - 1].push(wd); });
  const chunk = chunks.find((c, i) => t < (chunks[i + 1]?.[0].s ?? 1e9) - 0.02) ?? chunks[chunks.length - 1];
  const isCta = line.shot === "cta";

  return (
    <AbsoluteFill style={{ background: "#EDEDED", overflow: "hidden" }}>
      {/* blurred backdrop so the 3:4 photo fills a 9:16 frame */}
      <AbsoluteFill style={{ transform: "scale(1.5)", filter: "blur(40px) brightness(0.95)" }}>
        <Img src={staticFile(p.image)} style={{ width: 1080, height: 1920, objectFit: "cover" }} />
      </AbsoluteFill>
      {/* the "phone camera" */}
      <AbsoluteFill style={{ transform: `translate(${shakeX}px, ${shakeY}px) rotate(${rot}deg)`, filter: `blur(${blurMotion}px)` }}>
        <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${540 - cam.s * X}px, ${960 - cam.s * Y}px) scale(${cam.s})` }}>
          <Img src={staticFile(p.image)} style={{ position: "absolute", left: 0, top, width: w, height: h }} />
        </div>
        {ringPos && (
          <div style={{ position: "absolute", left: ringPos.x - ringPos.r, top: ringPos.y - ringPos.r, width: ringPos.r * 2, height: ringPos.r * 2, borderRadius: "50%",
            border: "8px solid #FF2D55", opacity: ringQ, transform: `scale(${1.4 - 0.4 * ringQ})`, boxShadow: "0 0 0 4px rgba(255,255,255,0.8)" }} />
        )}
      </AbsoluteFill>
      {/* flash on cut */}
      <AbsoluteFill style={{ background: "#fff", opacity: Math.max(0, 0.5 - (t - line.t + 0.15) * 2.5) * (li > 0 ? 1 : 0) }} />

      {/* top: reviewer header */}
      <div style={{ position: "absolute", left: 50, top: 120, display: "flex", alignItems: "center", gap: 14, opacity: sp(f, 0.1) }}>
        <div style={{ background: "#FF2D55", color: "#fff", fontFamily: SANS, fontWeight: 900, fontSize: 34, padding: "8px 20px", borderRadius: 12, letterSpacing: "0.02em" }}>🔍 DETAIL CHECK</div>
        <div style={{ background: "rgba(0,0,0,0.65)", color: "#fff", fontFamily: SANS, fontWeight: 700, fontSize: 32, padding: "8px 20px", borderRadius: 12 }}>{p.title}</div>
      </div>
      {shot.tag && (
        <div key={li} style={{ position: "absolute", left: 50, top: 210, opacity: sp(f, line.t + 0.3), transform: `scale(${0.7 + 0.3 * sp(f, line.t + 0.3, 12)}) rotate(-3deg)`, transformOrigin: "0 50%",
          background: "#FFE14D", color: "#111", fontFamily: SANS, fontWeight: 900, fontSize: 44, padding: "10px 24px", borderRadius: 14, boxShadow: "0 10px 24px rgba(0,0,0,0.25)" }}>{shot.tag}</div>
      )}

      {/* captions */}
      <div style={{ position: "absolute", left: 60, width: 840, top: isCta ? 430 : 1230, display: "flex", flexWrap: "wrap", justifyContent: "center", gap: "0 18px" }}>
        {chunk.map((wd, i) => {
          const active = t >= wd.s - 0.03;
          const key = p.keywords.includes(wd.w.toLowerCase().replace(/[^a-z0-9]/g, ""));
          const q = sp(f, wd.s - 0.03, 12, 8);
          return (
            <span key={`${li}-${wd.s}`} style={{ fontFamily: SANS, fontWeight: 900, fontSize: 86, lineHeight: 1.12, letterSpacing: "-0.02em", textTransform: "uppercase",
              color: key ? "#FFE14D" : "#fff", WebkitTextStroke: "14px #000", paintOrder: "stroke fill", opacity: active ? 1 : 0, transform: `scale(${active ? 0.7 + 0.3 * q : 0.7})`, display: "inline-block" }}>
              {wd.w}
            </span>
          );
        })}
      </div>

      {/* CTA arrow */}
      {isCta && (
        <div style={{ position: "absolute", left: 70, top: 1560 + Math.abs(Math.sin((t - line.t) * 5)) * 30, fontSize: 160, opacity: sp(f, line.t + 0.8), transform: "rotate(20deg)" }}>👇</div>
      )}

      <Audio src={staticFile(p.vo)} />
      <Audio src={staticFile(p.music)} volume={0.12} />
      {L.slice(1).map((l, i) => (
        <Sequence key={i} from={Math.max(0, Math.round((l.t - 0.18) * FPS))} durationInFrames={20}><Audio src={staticFile("whoosh.wav")} volume={0.14} /></Sequence>
      ))}
    </AbsoluteFill>
  );
};

/* -------- jersey 09 review -------- */
export const JERSEY_REVIEW: ReviewProps = {
  cues: jerseyCues as ReviewProps["cues"], image: "tiktok/product.jpg", imgW: 1728, imgH: 2304, vo: "tiktok/review/vo.wav", music: "tiktok/review/music.wav",
  title: "Jersi Mesh 09",
  keywords: ["jersi", "jaring", "09", "ringan", "panas", "patch", "mt99", "street", "kuning", "harga", "saiz", "cargo", "jeans"],
  shots: {
    hook: { x: 864, y: 1150, zoom: 0.95 },
    mesh: { x: 470, y: 1250, zoom: 4.5, ring: { x: 470, y: 1250, r: 120 }, tag: "Kain jaring 👀" },
    mesh2: { x: 520, y: 1300, zoom: 3.0 },
    num: { x: 864, y: 1190, zoom: 1.8, ring: { x: 864, y: 1190, r: 330 }, tag: "Nombor 09" },
    collar: { x: 850, y: 790, zoom: 3.0, ring: { x: 847, y: 772, r: 80 }, tag: "Leher V + patch" },
    sleeve: { x: 320, y: 880, zoom: 3.0, ring: { x: 253, y: 875, r: 130 }, tag: "Patch lengan" },
    full: { x: 864, y: 1150, zoom: 0.9, tag: "Gaya street ✔" },
    cta: { x: 864, y: 600, zoom: 0.65 },
  },
};
