import React from "react";
import { AbsoluteFill, Audio, Img, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from "remotion";

/**
 * Reusable TikTok affiliate promo for a clothing product shot on a white background.
 * Timing is locked to a 125 BPM music bed (1 beat = 0.48 s).
 */
export type Detail = { x: number; y: number; zoom: number; title: string; sub: string };
export type PromoProps = {
  image: string; imgW: number; imgH: number; music: string;
  hookTop: string; hookMain: string; name: string;
  details: Detail[]; features: string[]; styles: { label: string; bg: string }[];
  ctaTop: string; ctaMain: string; ctaSub: string; accent: string; ink: string;
};

export const FPS = 30;
const B = 60 / 125;
export const PROMO_BEATS = 38;
const SANS = "'Inter Display', 'Noto Color Emoji', sans-serif";
const sp = (f: number, at: number, damping = 200, dur?: number) => spring({ frame: f - at * FPS, fps: FPS, config: { damping, mass: 0.8 }, durationInFrames: dur });
const T = { hook: 0, detail: 5 * B, feat: 17 * B, style: 25 * B, cta: 31 * B, end: 38 * B };

/* product layer: full product or zoomed into a detail, with smooth camera between them */
const Product: React.FC<{ p: PromoProps; scale: number; cx: number; cy: number; style?: React.CSSProperties; card?: boolean }> = ({ p, scale, cx, cy, style, card }) => {
  const w = 1080, h = (p.imgH / p.imgW) * 1080, top = (1920 - h) / 2;
  const X = cx * (w / p.imgW), Y = top + cy * (h / p.imgH);
  return (
    <div style={{ position: "absolute", left: 0, top: 0, width: 1080, height: 1920, transformOrigin: "0 0", transform: `translate(${540 - scale * X}px, ${960 - scale * Y}px) scale(${scale})`, ...style }}>
      <Img src={staticFile(p.image)} style={{ position: "absolute", left: 0, top, width: w, height: h, borderRadius: card ? 48 : 0, boxShadow: card ? "0 40px 90px rgba(0,0,0,0.28)" : undefined }} />
    </div>
  );
};

const Big: React.FC<{ at: number; children: React.ReactNode; size?: number; color?: string; bg?: string; rot?: number; style?: React.CSSProperties }> = ({ at, children, size = 92, color = "#111", bg, rot = 0, style }) => {
  const f = useCurrentFrame();
  const q = sp(f, at, 11, 14);
  return (
    <div style={{ display: "inline-block", fontFamily: SANS, fontWeight: 900, fontSize: size, lineHeight: 1.02, letterSpacing: "-0.035em", color, background: bg, padding: bg ? "10px 26px 14px" : 0, borderRadius: 18,
      transform: `scale(${0.4 + 0.6 * q}) rotate(${rot + (1 - q) * -8}deg)`, opacity: Math.min(1, q * 1.5), transformOrigin: "0% 50%", boxShadow: bg ? "0 14px 34px rgba(0,0,0,0.18)" : undefined, ...style }}>
      {children}
    </div>
  );
};

export const ProductPromo: React.FC<PromoProps> = (p) => {
  const f = useCurrentFrame();
  const t = f / FPS;
  const beat = Math.floor(t / B);
  const onBeat = (t % B) / B; // 0..1 inside the beat
  const pulse = t >= T.detail ? 1 + 0.018 * Math.exp(-onBeat * 6) : 1;

  // ---- camera path for the product ----
  const full = { s: 1, x: p.imgW / 2, y: p.imgH / 2 };
  let cam = { ...full };
  if (t < T.detail) {
    const q = sp(f, 0, 14, 18);
    cam = { s: 0.55 + 0.45 * q + t * 0.02, x: full.x, y: full.y };
  } else if (t < T.feat) {
    const seg = (T.feat - T.detail) / p.details.length;
    const i = Math.min(p.details.length - 1, Math.floor((t - T.detail) / seg));
    const d = p.details[i];
    const prev = i === 0 ? { s: 1.05, x: full.x, y: full.y } : { s: p.details[i - 1].zoom, x: p.details[i - 1].x, y: p.details[i - 1].y };
    const k = interpolate(t - T.detail - i * seg, [0, 0.45], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    const drift = (t - T.detail - i * seg) * 0.03;
    cam = { s: prev.s + (d.zoom - prev.s) * k + drift, x: prev.x + (d.x - prev.x) * k, y: prev.y + (d.y - prev.y) * k };
  } else if (t < T.style) {
    const k = interpolate(t, [T.feat, T.feat + 0.5], [0, 1], { extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });
    const last = p.details[p.details.length - 1];
    cam = { s: last.zoom + (0.86 - last.zoom) * k, x: last.x + (full.x - last.x) * k, y: last.y + (full.y - p.imgH * 0.12 - last.y) * k };
  } else {
    cam = t < T.cta ? { s: 0.78 + (t - T.style) * 0.01, x: full.x, y: full.y - p.imgH * 0.06 }
      : { s: 0.6 + (t - T.cta) * 0.01, x: full.x - p.imgW * 0.12, y: full.y - p.imgH * 0.22 };
  }

  // ---- background ----
  let bg = "#FFFFFF";
  let styleIdx = -1;
  if (t >= T.style && t < T.cta) { styleIdx = Math.min(p.styles.length - 1, Math.floor((t - T.style) / (2 * B))); bg = p.styles[styleIdx].bg; }
  if (t >= T.cta) bg = p.accent;
  const flash = Math.max(0, 1 - ((t - T.detail) % ((T.feat - T.detail) / p.details.length)) / 0.18) * (t >= T.detail && t < T.feat ? 1 : 0);

  return (
    <AbsoluteFill style={{ background: bg, overflow: "hidden" }}>
      {/* subtle grid on white sections */}
      {(t < T.style) && <AbsoluteFill style={{ backgroundImage: "linear-gradient(rgba(0,0,0,0.045) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.045) 1px, transparent 1px)", backgroundSize: "60px 60px" }} />}
      {/* product */}
      <div style={{ position: "absolute", inset: 0, transform: `scale(${pulse}) rotate(${styleIdx >= 0 ? [-3, 2.5, -2][styleIdx % 3] : 0}deg)` }}>
        <Product p={p} scale={cam.s} cx={cam.x} cy={cam.y} card={t >= T.style} />
      </div>
      <AbsoluteFill style={{ background: "#fff", opacity: flash * 0.7 }} />

      {/* HOOK */}
      {t < T.detail && (
        <div style={{ position: "absolute", left: 60, top: 230, width: 820 }}>
          <Big at={0.05} size={64} color="#fff" bg={p.ink} rot={-3}>{p.hookTop}</Big>
          <div style={{ height: 18 }} />
          <Big at={0.35} size={104} color={p.ink}>{p.hookMain}</Big>
        </div>
      )}
      {t < T.detail && (
        <div style={{ position: "absolute", left: 60, top: 1420, opacity: sp(f, 1.2) }}>
          <Big at={1.2} size={46} color={p.ink} bg={p.accent}>{p.name}</Big>
        </div>
      )}

      {/* DETAILS */}
      {t >= T.detail && t < T.feat && (() => {
        const seg = (T.feat - T.detail) / p.details.length;
        const i = Math.min(p.details.length - 1, Math.floor((t - T.detail) / seg));
        const d = p.details[i]; const at = T.detail + i * seg + 0.2;
        return (
          <div key={i} style={{ position: "absolute", left: 60, top: 1240, width: 820 }}>
            <Big at={at} size={34} color="#fff" bg={p.ink}>{`DETAIL ${i + 1}/${p.details.length}`}</Big>
            <div style={{ height: 14 }} />
            <Big at={at + 0.12} size={80} color={p.ink} bg="rgba(255,255,255,0.92)">{d.title}</Big>
            <div style={{ height: 12 }} />
            <Big at={at + 0.26} size={42} color="#333" bg="rgba(255,255,255,0.92)">{d.sub}</Big>
          </div>
        );
      })()}

      {/* FEATURES */}
      {t >= T.feat && t < T.style && (
        <div style={{ position: "absolute", left: 60, top: 220, width: 840 }}>
          <Big at={T.feat + 0.1} size={70} color={p.ink}>Kenapa wajib ada?</Big>
          {p.features.map((x, i) => (
            <div key={i} style={{ marginTop: 18 }}>
              <Big at={T.feat + 0.5 + i * 2 * B} size={44} color="#fff" bg={p.ink}>{`✅ ${x}`}</Big>
            </div>
          ))}
        </div>
      )}

      {/* STYLES */}
      {styleIdx >= 0 && (
        <div style={{ position: "absolute", left: 60, top: 250 }}>
          <Big key={styleIdx} at={T.style + styleIdx * 2 * B} size={96} color={p.ink} rot={-2}>{p.styles[styleIdx].label}</Big>
        </div>
      )}

      {/* CTA */}
      {t >= T.cta && (() => {
        const bounce = Math.abs(Math.sin((t - T.cta) * Math.PI * 2 / (2 * B))) * 30;
        return (
          <>
            <div style={{ position: "absolute", left: 60, top: 230, width: 840 }}>
              <Big at={T.cta + 0.05} size={60} color="#fff" bg={p.ink} rot={-2}>{p.ctaTop}</Big>
              <div style={{ height: 16 }} />
              <Big at={T.cta + 0.3} size={112} color={p.ink}>{p.ctaMain}</Big>
              <div style={{ height: 12 }} />
              <Big at={T.cta + 0.6} size={44} color={p.ink} bg="rgba(255,255,255,0.85)">{p.ctaSub}</Big>
            </div>
            <div style={{ position: "absolute", left: 70, top: 1560 + bounce, opacity: sp(f, T.cta + 0.8), fontSize: 150, transform: "rotate(20deg)" }}>👇</div>
          </>
        );
      })()}

      {/* beat progress dots */}
      <div style={{ position: "absolute", left: 60, top: 140, display: "flex", gap: 8, opacity: 0.55 }}>
        {[0, 1, 2, 3].map((i) => <div key={i} style={{ width: 22, height: 6, borderRadius: 3, background: beat % 4 === i ? p.ink : "rgba(0,0,0,0.2)" }} />)}
      </div>

      {/* sound */}
      <Audio src={staticFile(p.music)} volume={0.9} />
      {[T.detail, ...p.details.map((_, i) => T.detail + (i * (T.feat - T.detail)) / p.details.length).slice(1), T.feat, T.style, T.cta].map((s, i) => (
        <Sequence key={`w${i}`} from={Math.max(0, Math.round((s - 0.12) * FPS))} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.22} /></Sequence>
      ))}
      {p.features.map((_, i) => (
        <Sequence key={`c${i}`} from={Math.round((T.feat + 0.5 + i * 2 * B) * FPS)} durationInFrames={15}><Audio src={staticFile("pop.wav")} volume={0.25} /></Sequence>
      ))}
      <Sequence from={Math.round((T.cta + 0.3) * FPS)} durationInFrames={40}><Audio src={staticFile("ding.wav")} volume={0.25} /></Sequence>
    </AbsoluteFill>
  );
};

/* -------- product #1: white mesh football jersey "09" -------- */
export const JERSEY_09: PromoProps = {
  image: "tiktok/product.jpg", imgW: 1728, imgH: 2304, music: "tiktok/music.wav",
  hookTop: "STOP SCROLL ✋", hookMain: "Jersi street ni cantik gila 🔥", name: "Jersi Mesh “09” · Putih",
  details: [
    { x: 470, y: 1250, zoom: 5.0, title: "Kain jaring (mesh)", sub: "Ringan & berangin 🌬️" },
    { x: 864, y: 1190, zoom: 1.9, title: "Print nombor 09", sub: "Bold, nampak dari jauh 👀" },
    { x: 850, y: 800, zoom: 3.4, title: "Leher V + patch", sub: "Detail jersi sebenar ✨" },
  ],
  features: ["Kain mesh tak panas", "Gaya jersi sukan retro", "Lengan pendek, potongan santai", "Senang padan dengan apa saja"],
  styles: [{ label: "Gaya street ✔", bg: "#FFD84D" }, { label: "Gaya sukan ✔", bg: "#7CC6FF" }, { label: "Gaya kasual ✔", bg: "#FF9A8B" }],
  ctaTop: "NAK? 😍", ctaMain: "Tekan beg kuning 🛒", ctaSub: "Cek harga & warna terkini kat bawah",
  accent: "#FFD84D", ink: "#0F1B3D",
};
