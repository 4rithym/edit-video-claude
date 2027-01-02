import React from "react";
import { AbsoluteFill, Audio, Sequence, interpolate, spring, staticFile, useCurrentFrame, Easing } from "remotion";
import cuesJson from "../../public/pe/cues.json";
import { loadFonts } from "../theme";

/* Zero-knowledge explainer: power electronics in railway electrification (1.5 kV buck DC chopper). Malay narration. */
loadFonts();
export const FPS = 30;
type Word = { w: string; s: number; e: number };
type Line = { scene: string; id: string; text: string; t: number; d: number; words: Word[] };
const CUES = cuesJson as unknown as { total: number; lines: Line[] };
export const PE_TOTAL = CUES.total;
const ORDER = ["hook", "source", "basics", "problem", "chain", "idea", "parts", "circuit", "results", "regen", "future", "sdg"];
const SCN = ORDER.map((id, i) => {
  const ls = CUES.lines.filter((l) => l.scene === id);
  return { id, start: i === 0 ? 0 : ls[0].t - 0.45, lines: ls };
}).map((s, i, a) => ({ ...s, end: i + 1 < a.length ? a[i + 1].start : CUES.total }));
const CHAPTERS: Record<string, string> = {
  hook: "", source: "Dari mana tenaga?", basics: "Voltan & arus", problem: "Kenapa perlu kawal voltan?", chain: "Perjalanan tenaga", idea: "Idea utama: hidup-mati",
  parts: "Lima komponen", circuit: "Litar berfungsi", results: "Keputusan simulasi", regen: "Brek regeneratif", future: "Cabaran & masa depan", sdg: "Kelestarian",
};

const C = { bg: "#071426", panel: "#0e2340", line: "#1f3d63", ink: "#eaf3fc", mute: "#8fa6c2", cyan: "#22e3ff", amber: "#ffb020", red: "#ff4d5e", green: "#3ee08f" };
const SANS = "'Inter Display', sans-serif";
const MONO = "'JetBrains Mono', monospace";
const sp = (f: number, at: number, damping = 200, dur?: number) => spring({ frame: f - at * FPS, fps: FPS, config: { damping, mass: 0.9 }, durationInFrames: dur });
const ramp = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp", easing: Easing.inOut(Easing.cubic) });

type Ctx = { f: number; t: number; cue: (id: string) => number; dur: number };
const useCtx = (sc: (typeof SCN)[number]): Ctx => {
  const f = useCurrentFrame();
  return { f, t: f / FPS, cue: (id) => (CUES.lines.find((l) => l.id === id)?.t ?? 0) - sc.start, dur: sc.end - sc.start };
};

/* ---------- small building blocks ---------- */
const Pop: React.FC<{ at: number; children: React.ReactNode; y?: number }> = ({ at, children, y = 30 }) => {
  const f = useCurrentFrame(); const q = sp(f, at, 14, 18);
  return <g opacity={Math.min(1, q * 1.4)} transform={`translate(0 ${(1 - q) * y})`}>{children}</g>;
};
const T: React.FC<{ x: number; y: number; s?: number; w?: number; c?: string; a?: "start" | "middle" | "end"; mono?: boolean; i?: boolean; children: React.ReactNode }> = ({ x, y, s = 36, w = 600, c = C.ink, a = "start", mono, i, children }) => (
  <text x={x} y={y} fontSize={s} fontWeight={w} fill={c} textAnchor={a} fontFamily={mono ? MONO : SANS} fontStyle={i ? "italic" : undefined}>{children}</text>
);
const Card: React.FC<{ x: number; y: number; w: number; h: number; on?: boolean; color?: string; children?: React.ReactNode }> = ({ x, y, w, h, on, color = C.cyan, children }) => (
  <g><rect x={x} y={y} width={w} height={h} rx={22} fill={C.panel} stroke={on ? color : C.line} strokeWidth={on ? 5 : 3} />{on && <rect x={x - 8} y={y - 8} width={w + 16} height={h + 16} rx={28} fill="none" stroke={color} strokeOpacity={0.25} strokeWidth={10} />}{children}</g>
);
const pt = (pts: number[][], u: number) => {
  const seg = pts.slice(1).map((p, i) => Math.hypot(p[0] - pts[i][0], p[1] - pts[i][1]));
  let d = u * seg.reduce((a, b) => a + b, 0);
  for (let i = 0; i < seg.length; i++) { if (d <= seg[i]) { const k = d / seg[i]; return [pts[i][0] + (pts[i + 1][0] - pts[i][0]) * k, pts[i][1] + (pts[i + 1][1] - pts[i][1]) * k]; } d -= seg[i]; }
  return pts[pts.length - 1];
};
const Flow: React.FC<{ pts: number[][]; n: number; t: number; speed: number; color: string; show?: boolean; r?: number }> = ({ pts, n, t, speed, color, show = true, r = 9 }) =>
  !show ? null : <g>{Array.from({ length: n }).map((_, i) => { const [x, y] = pt(pts, (t * speed + i / n) % 1); return <g key={i}><circle cx={x} cy={y} r={r * 2.2} fill={color} opacity={0.22} /><circle cx={x} cy={y} r={r} fill="#f4feff" /></g>; })}</g>;
const Train: React.FC<{ x: number; y: number; s?: number; stripe?: string }> = ({ x, y, s = 1, stripe = C.cyan }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}>
    <path d="M0 0 V-70 L40 -96 H520 Q620 -96 660 -10 L666 0z" fill="#d7e3f1" />
    <path d="M0 -30 H662" stroke={stripe} strokeWidth={12} />
    <path d="M520 -84 Q600 -82 636 -34 L560 -34z" fill="#13304f" />
    {[50, 150, 250, 350].map((wx) => <rect key={wx} x={wx} y={-78} width={80} height={36} rx={6} fill="#13304f" />)}
    {[90, 200, 460, 570].map((wx) => <circle key={wx} cx={wx} cy={10} r={24} fill="#1b2b40" />)}
    <path d="M260 -96 L300 -170 L340 -96 M300 -170 L262 -240 H338" stroke="#c9d6e6" strokeWidth={6} fill="none" />
  </g>
);
const Catenary: React.FC<{ y?: number; w?: number }> = ({ y = 360, w = 1920 }) => (
  <g>{Array.from({ length: 8 }).map((_, i) => <path key={i} d={`M${80 + i * 280} 800 V${y - 60} h50`} stroke="#34507a" strokeWidth={10} />)}
    <path d={`M0 ${y - 50} H${w}`} stroke="#5f7fa6" strokeWidth={4} /><path d={`M0 ${y} H${w}`} stroke="#a9c2df" strokeWidth={4} /></g>
);
const Chapter: React.FC<{ id: string }> = ({ id }) => {
  const f = useCurrentFrame(); const q = sp(f, 0.1, 200, 20);
  const n = ORDER.indexOf(id);
  if (!CHAPTERS[id]) return null;
  return (
    <g opacity={q} transform={`translate(${(1 - q) * -40} 0)`}>
      <rect x={80} y={70} width={74} height={74} rx={37} fill={C.cyan} />
      <T x={117} y={120} s={38} w={800} c={C.bg} a="middle">{n}</T>
      <T x={180} y={122} s={48} w={800}>{CHAPTERS[id]}</T>
    </g>
  );
};

/* ---------- scenes ---------- */
const Hook: React.FC<{ c: Ctx }> = ({ c }) => {
  const x = ((c.t * 210) % 2700) - 760;
  return (<g>
    <rect width={1920} height={1080} fill="url(#night)" />
    <path d="M0 640 Q300 560 640 610 T1300 590 T1920 600 V1080 H0z" fill="#0a1d36" />
    <Catenary y={330} />
    <rect x={0} y={800} width={1920} height={16} fill="#2a3e58" />
    <Train x={x} y={790} stripe={C.cyan} />
    <circle cx={x + 300} cy={552} r={10 + 6 * Math.abs(Math.sin(c.t * 30))} fill={C.cyan} opacity={0.6} />
    <Pop at={c.cue("h1")}><T x={960} y={170} s={70} w={800} a="middle">Macam mana kereta api elektrik bergerak?</T>
      <T x={960} y={230} s={36} c={C.mute} a="middle" i>How does an electric train move — without fuel or smoke?</T></Pop>
    <Pop at={c.cue("h2")}><rect x={610} y={880} width={700} height={0} /><g transform="translate(960 520)">
      <rect x={-330} y={-70} width={660} height={120} rx={60} fill={C.panel} stroke={C.amber} strokeWidth={4} />
      <path d="M-270 -40 L-300 10 H-278 L-292 44 L-248 -8 H-270 L-254 -40z" fill={C.amber} />
      <T x={20} y={6} s={50} w={800} a="middle" c={C.amber}>Elektronik kuasa</T><T x={20} y={40} s={28} a="middle" c={C.mute} i>Power electronics</T></g></Pop>
  </g>);
};

const Source: React.FC<{ c: Ctx }> = ({ c }) => {
  const x = interpolate(c.t, [0, c.cue("p4")], [-700, 520], { extrapolateRight: "clamp", easing: Easing.out(Easing.cubic) });
  const bar = ramp(c.t, c.cue("p3") + 0.6, c.cue("p3") + 2.6);
  const wire = sp(c.f, c.cue("p2"));
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} />
    <Catenary y={360} />
    <g opacity={wire}><path d="M0 360 H1920" stroke={C.cyan} strokeWidth={8} opacity={0.5 + 0.3 * Math.sin(c.t * 6)} />
      <T x={1840} y={410} s={36} w={800} c={C.cyan} a="end">Talian atas · catenary</T><T x={1840} y={450} s={28} c={C.mute} a="end" i>overhead wire above the track</T></g>
    <rect x={0} y={860} width={1920} height={16} fill="#2a3e58" />
    <Train x={x} y={850} />
    {c.t > c.cue("p4") && <g><circle cx={x + 300} cy={610} r={70 + 8 * Math.sin(c.t * 5)} fill="none" stroke={C.amber} strokeWidth={6} />
      <T x={x + 400} y={560} s={34} w={800} c={C.amber}>Pantograf</T><T x={x + 400} y={598} s={26} c={C.mute} i>pantograph (roof arm)</T></g>}
    <Pop at={c.cue("p3")}><g transform="translate(980 110)">
      <rect x={0} y={-20} width={860} height={230} rx={22} fill={C.panel} stroke={C.line} strokeWidth={3} />
      <T x={30} y={30} s={30} c={C.mute}>Soket rumah · home socket</T>
      <rect x={30} y={48} width={Math.max(10, 800 * 0.0096 * bar + 4)} height={30} rx={6} fill={C.green} /><T x={60 + 12} y={74} s={30} w={800} mono c={C.green}>240 V</T>
      <T x={30} y={130} s={30} c={C.mute}>Talian atas · catenary</T>
      <rect x={30} y={148} width={800 * bar} height={40} rx={8} fill={C.cyan} /><T x={800} y={180} s={34} w={800} mono c={C.bg} a="end">25,000 V</T>
    </g>
      <T x={1810} y={200} s={34} w={800} c={C.amber} a="end">lebih 100 × ganda</T></Pop>
  </g>);
};

const Basics: React.FC<{ c: Ctx }> = ({ c }) => {
  const p = ramp(c.t, c.cue("b3"), c.cue("b3") + 2.5), q = ramp(c.t, c.cue("b4"), c.cue("b4") + 2.5);
  const pipe = [[120, 640], [1800, 640]];
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} /><Chapter id="basics" />
    <Pop at={c.cue("b2")}>
      <T x={960} y={280} s={44} w={800} a="middle">Elektrik ≈ air dalam paip</T><T x={960} y={324} s={30} a="middle" c={C.mute} i>Electricity is like water in a pipe</T>
      <rect x={120} y={560} width={1680} height={160} rx={80} fill="#0b2f4a" stroke="#2b5b85" strokeWidth={6} />
      <Flow pts={pipe} n={Math.round(8 + 22 * q)} t={c.t} speed={0.08 + 0.25 * p} color={C.cyan} r={10 + 6 * q} />
      <g transform="translate(300 500)"><circle r={80} fill={C.panel} stroke={C.amber} strokeWidth={6} />
        <path d={`M0 0 L${Math.cos(Math.PI * (1.15 - 0.8 * (0.2 + 0.8 * p))) * 60} ${-Math.sin(Math.PI * (1.15 - 0.8 * (0.2 + 0.8 * p))) * 60}`} stroke={C.amber} strokeWidth={8} strokeLinecap="round" /></g>
    </Pop>
    <Pop at={c.cue("b3")}><Card x={120} y={780} w={800} h={150} on={c.t >= c.cue("b3") && c.t < c.cue("b4")} color={C.amber}>
      <T x={150} y={840} s={44} w={800} c={C.amber}>Voltan = tekanan</T><T x={150} y={890} s={30} c={C.mute} i>Voltage (volt, V) = how hard it pushes</T></Card></Pop>
    <Pop at={c.cue("b4")}><Card x={1000} y={780} w={800} h={150} on={c.t >= c.cue("b4")}>
      <T x={1030} y={840} s={44} w={800} c={C.cyan}>Arus = aliran</T><T x={1030} y={890} s={30} c={C.mute} i>Current (ampere, A) = how much flows</T></Card></Pop>
  </g>);
};

const Problem: React.FC<{ c: Ctx }> = ({ c }) => {
  const fast = c.t >= c.cue("q3");
  const spd = fast ? 1 : 0.15;
  const trainX = fast ? 700 + Math.sin(c.t * 10) * 3 : interpolate(c.t, [c.cue("q2"), c.cue("q3")], [260, 520], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const v = c.t < c.cue("q2") ? 0 : fast ? 0.85 : 0.25;
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} /><Chapter id="problem" />
    {Array.from({ length: 9 }).map((_, i) => <rect key={i} x={1920 - ((c.t * 900 * spd + i * 240) % 2160)} y={420} width={12} height={300} fill="#34507a" />)}
    <rect x={0} y={740} width={1920} height={16} fill="#2a3e58" />
    <g opacity={fast ? 0.3 : 1}><rect x={60} y={560} width={260} height={180} fill="#102a4a" stroke={C.line} strokeWidth={3} /><T x={190} y={620} s={32} w={800} a="middle">Stesen</T><T x={190} y={656} s={24} a="middle" c={C.mute} i>station</T></g>
    <Train x={trainX} y={730} s={0.9} stripe={fast ? C.amber : C.cyan} />
    <g transform="translate(1400 300)"><rect x={0} y={0} width={420} height={300} rx={22} fill={C.panel} stroke={C.line} strokeWidth={3} />
      <T x={30} y={55} s={30} c={C.mute}>Voltan motor</T>
      <rect x={30} y={90} width={360} height={46} rx={10} fill="#0a1a30" /><rect x={30} y={90} width={360 * v} height={46} rx={10} fill={fast ? C.amber : C.cyan} />
      <T x={30} y={200} s={46} w={800} c={fast ? C.amber : C.cyan}>{c.t < c.cue("q2") ? "?" : fast ? "Tinggi · laju" : "Rendah · perlahan"}</T>
      <T x={30} y={250} s={26} c={C.mute} i>{c.t < c.cue("q2") ? "" : fast ? "high voltage → high speed" : "low voltage → gentle start"}</T></g>
    <Pop at={c.cue("q4")}><rect x={360} y={860} width={1200} height={120} rx={60} fill={C.panel} stroke={C.cyan} strokeWidth={4} />
      <T x={960} y={916} s={44} w={800} a="middle" c={C.cyan}>Elektronik kuasa = pengawal voltan</T><T x={960} y={956} s={28} a="middle" c={C.mute} i>power electronics converts and controls voltage</T></Pop>
  </g>);
};

const Chain: React.FC<{ c: Ctx }> = ({ c }) => {
  const B = [["Talian atas", "25 kV AC", "catenary"], ["Transformer", "turun voltan", "step-down"], ["Penerus", "AU → AT", "rectifier AC→DC"], ["Pencincang AT", "kawal voltan", "DC chopper"], ["Penyongsang", "AT → AU 3 fasa", "inverter"], ["Motor", "roda berpusing", "traction motor"]];
  const on = ["c1", "c2", "c3", "c4", "c5"].map((id) => c.cue(id));
  const act = (i: number) => (i === 0 && c.t >= on[0] && c.t < on[1]) || (i === 1 && c.t >= on[1] && c.t < on[2]) || (i === 2 && c.t >= on[2] && c.t < on[3]) || (i === 3 && c.t >= on[3] && c.t < on[4]) || ((i === 4 || i === 5) && c.t >= on[4] && c.t < c.cue("c6"));
  const ours = c.t >= c.cue("c6");
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} /><Chapter id="chain" />
    <Flow pts={[[180, 640], [1740, 640]]} n={14} t={c.t} speed={0.1} color={C.cyan} show={c.t >= on[0]} />
    {B.map(([zh, sub, en], i) => {
      const x = 60 + i * 305, a = act(i), me = ours && i === 3;
      return <Pop key={i} at={0.4 + i * 0.25}><g opacity={ours && !me ? 0.35 : 1} transform={me ? `translate(${x + 135} 470) scale(${1 + 0.08 * sp(c.f, c.cue("c6"), 12)}) translate(${-(x + 135)} -470)` : undefined}>
        <Card x={x} y={340} w={270} h={250} on={a || me} color={me ? C.amber : C.cyan}>
          <T x={x + 135} y={420} s={36} w={800} a="middle">{zh}</T><T x={x + 135} y={470} s={28} a="middle" c={C.amber} mono>{sub}</T><T x={x + 135} y={530} s={24} a="middle" c={C.mute} i>{en}</T>
        </Card>{i < 5 && <path d={`M${x + 276} 465 h22`} stroke={C.cyan} strokeWidth={6} />}</g></Pop>;
    })}
    <Pop at={c.cue("c6")}><rect x={560} y={760} width={800} height={130} rx={24} fill="#2a1f08" stroke={C.amber} strokeWidth={4} />
      <T x={960} y={820} s={46} w={800} a="middle" c={C.amber}>Projek kami · 1.5 kV</T><T x={960} y={862} s={28} a="middle" c={C.mute} i>our project: step-down (buck) DC chopper</T></Pop>
  </g>);
};

const Idea: React.FC<{ c: Ctx }> = ({ c }) => {
  const d = c.t >= c.cue("i5") ? 0.3 : 0.5;
  const period = 260, x0 = 160, y0 = 470, h = 200;
  const drawn = ramp(c.t, c.cue("i2"), c.cue("i2") + 3);
  let path = "";
  for (let x = 0; x <= 1600 * drawn; x += 4) { const ph = (x / period) % 1; path += `${x ? "L" : "M"}${x0 + x} ${ph < d ? y0 : y0 + h}`; }
  const on = ((c.t * 1.4) % 1) < d;
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} /><Chapter id="idea" />
    <Pop at={c.cue("i1")}><T x={960} y={250} s={48} w={800} a="middle">Hidup · mati · hidup · mati …</T><T x={960} y={296} s={30} a="middle" c={C.mute} i>switch ON and OFF, very fast</T></Pop>
    <g transform="translate(1700 180)"><rect x={-90} y={-60} width={180} height={120} rx={20} fill={on ? "#0f3b55" : C.panel} stroke={on ? C.cyan : C.line} strokeWidth={4} />
      <T x={0} y={14} s={40} w={800} a="middle" c={on ? C.cyan : C.mute}>{on ? "ON" : "OFF"}</T></g>
    <path d={`M${x0} ${y0 + h} H1760`} stroke={C.line} strokeWidth={3} />
    <path d={path} fill="none" stroke={C.red} strokeWidth={7} />
    <T x={x0 - 20} y={y0 + 10} s={28} c={C.mute} a="end">ON</T><T x={x0 - 20} y={y0 + h + 10} s={28} c={C.mute} a="end">OFF</T>
    <Pop at={c.cue("i3")}><path d={`M${x0} ${y0 + h + 60} h${period} M${x0} ${y0 + h + 45} v30 M${x0 + period} ${y0 + h + 45} v30`} stroke={C.amber} strokeWidth={4} />
      <T x={x0 + period / 2} y={y0 + h + 110} s={34} w={800} a="middle" c={C.amber} mono>1 ms</T>
      <T x={1760} y={y0 + h + 110} s={40} w={800} a="end" c={C.amber}>1,000 kali sesaat = PWM 1 kHz</T></Pop>
    <Pop at={c.cue("i4")}><path d={`M${x0} ${y0 + h * (1 - d)} H1760`} stroke={C.cyan} strokeWidth={6} strokeDasharray="18 12" />
      <T x={1760} y={y0 + h * (1 - d) - 16} s={32} w={800} a="end" c={C.cyan}>{d === 0.5 ? "purata = separuh voltan" : "purata = 30% voltan"}</T></Pop>
    <Pop at={c.cue("i5")}><rect x={360} y={830} width={1200} height={120} rx={24} fill={C.panel} stroke={C.cyan} strokeWidth={4} />
      <T x={960} y={888} s={42} w={800} a="middle">Kitar tugas d = masa ON ÷ tempoh</T><T x={960} y={930} s={28} a="middle" c={C.mute} i>duty cycle = % of time the switch is ON</T></Pop>
  </g>);
};

const Parts: React.FC<{ c: Ctx }> = ({ c }) => {
  const P = [
    { id: "k2", zh: "IGBT", en: "electronic switch", ana: "suis elektronik kuat", spec: "3.3 kV · 1,500 A", col: C.cyan, sym: "M-40 0 h25 M15 0 h25 M-15 0 L12 -22" },
    { id: "k3", zh: "Induktor", en: "inductor · 2.5 mH", ana: "≈ roda berat (flywheel)", spec: "arus tak berhenti", col: C.amber, sym: "M-50 0 q12 -30 25 0 q12 -30 25 0 q12 -30 25 0 q12 -30 25 0" },
    { id: "k4", zh: "Diod", en: "diode", ana: "≈ injap sehala", spec: "satu arah sahaja", col: C.green, sym: "M-20 -22 L-20 22 L18 0z M22 -22 V22 M-50 0 H-20 M22 0 H50" },
    { id: "k5", zh: "Kapasitor", en: "capacitor · 2,000 µF", ana: "≈ tangki kecil", spec: "licinkan voltan", col: "#9ad0ff", sym: "M-8 -26 V26 M8 -26 V26 M-50 0 H-8 M8 0 H50" },
    { id: "k6", zh: "Beban", en: "load · 3 Ω = motor", ana: "≈ motor kereta api", spec: "guna tenaga", col: C.red, sym: "M-50 0 h12 l8 -16 l12 32 l12 -32 l12 32 l12 -32 l8 16 h12" },
  ];
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} /><Chapter id="parts" />
    {P.map((p, i) => {
      const at = c.cue(p.id), nxt = i + 1 < P.length ? c.cue(P[i + 1].id) : 999;
      const x = 60 + i * 366, on = c.t >= at && c.t < nxt;
      return <Pop key={p.id} at={at} y={60}><Card x={x} y={260} w={340} h={560} on={on} color={p.col}>
        <g transform={`translate(${x + 170} 380)`}><circle r={86} fill="#0a1a30" stroke={p.col} strokeWidth={4} /><path d={p.sym} stroke={p.col} strokeWidth={7} fill={p.id === "k4" ? p.col : "none"} strokeLinejoin="round" /></g>
        <T x={x + 170} y={530} s={46} w={800} a="middle" c={p.col}>{p.zh}</T>
        <T x={x + 170} y={572} s={26} a="middle" c={C.mute} i>{p.en}</T>
        <rect x={x + 24} y={610} width={292} height={76} rx={14} fill="#0a1a30" />
        <T x={x + 170} y={658} s={28} w={700} a="middle">{p.ana}</T>
        <T x={x + 170} y={760} s={28} a="middle" c={C.amber} mono>{p.spec}</T>
      </Card></Pop>;
    })}
  </g>);
};

const Circuit: React.FC<{ c: Ctx }> = ({ c }) => {
  const o2 = c.cue("o2"), o3 = c.cue("o3"), o4 = c.cue("o4");
  const on = c.t >= o2 && c.t < o3 ? true : c.t >= o3 && c.t < o4 ? false : (c.t % 2.4) < 1.2;
  const S = 1.2, ox = 40, oy = 0;
  const P = (pts: number[][]) => pts.map(([x, y]) => [x * S + ox, y * S + oy]);
  const onPath = P([[180, 480], [180, 300], [1240, 300], [1240, 740], [180, 740], [180, 560]]);
  const offPath = P([[640, 740], [640, 300], [1240, 300], [1240, 740], [640, 740]]);
  const g = (x: number, y: number) => `${x * S + ox} ${y * S + oy}`;
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} /><Chapter id="circuit" />
    <g fill="none" stroke="#5f7fa6" strokeWidth={6} strokeLinecap="round">
      <path d={`M${g(180, 300)} L${g(440, 300)} M${g(540, 300)} L${g(700, 300)} M${g(940, 300)} L${g(1240, 300)} L${g(1240, 470)} M${g(1240, 590)} L${g(1240, 740)} L${g(180, 740)} L${g(180, 560)} M${g(180, 480)} L${g(180, 300)}`} />
      <path d={`M${g(640, 300)} L${g(640, 480)} M${g(640, 560)} L${g(640, 740)} M${g(1040, 300)} L${g(1040, 500)} M${g(1040, 540)} L${g(1040, 740)}`} />
    </g>
    <g stroke={C.ink} strokeWidth={7}><path d={`M${g(140, 480)} L${g(220, 480)}`} /><path d={`M${g(160, 510)} L${g(200, 510)}`} strokeWidth={12} /><path d={`M${g(140, 540)} L${g(220, 540)}`} /><path d={`M${g(160, 560)} L${g(200, 560)}`} strokeWidth={12} /></g>
    <T x={70} y={560} s={34} w={800}>1,500 V</T><T x={70} y={600} s={26} c={C.mute} i>sumber</T>
    <path d={on ? `M${g(440, 300)} L${g(540, 300)}` : `M${g(440, 300)} L${g(525, 240)}`} stroke={on ? C.cyan : C.ink} strokeWidth={9} strokeLinecap="round" />
    <T x={440 * S + ox} y={250 * S} s={34} w={800}>IGBT</T>
    <path d={`M${g(600, 560)} L${g(680, 560)} L${g(640, 490)}z`} fill={!on ? C.green : C.ink} /><path d={`M${g(600, 488)} L${g(680, 488)}`} stroke={!on ? C.green : C.ink} strokeWidth={8} />
    <T x={700 * S + ox} y={530 * S} s={34} w={800} c={!on ? C.green : C.ink}>Diod</T>
    <path d={`M${g(700, 300)} q24 -60 48 0 q24 -60 48 0 q24 -60 48 0 q24 -60 48 0 q24 -60 48 0`} fill="none" stroke={C.amber} strokeWidth={7} />
    <T x={760 * S + ox} y={220 * S} s={34} w={800} c={C.amber}>Induktor</T>
    <path d={`M${g(990, 500)} L${g(1090, 500)} M${g(990, 540)} L${g(1090, 540)}`} stroke="#9ad0ff" strokeWidth={9} />
    <T x={870 * S + ox} y={525 * S} s={30} w={800} c="#9ad0ff">Kapasitor</T>
    <path d={`M${g(1240, 470)} l-36 12 l72 24 l-72 24 l72 24 l-72 24 l36 12`} fill="none" stroke={C.red} strokeWidth={7} />
    <T x={1290 * S + ox} y={540 * S} s={34} w={800} c={C.red}>Beban · 3 Ω</T>
    <Flow pts={onPath} n={18} t={c.t} speed={0.14} color={C.cyan} show={on && c.t >= c.cue("o1")} />
    <Flow pts={offPath} n={14} t={c.t} speed={0.18} color={C.amber} show={!on && c.t >= c.cue("o1")} />
    <g transform="translate(1440 200)"><rect width={420} height={150} rx={22} fill={C.panel} stroke={on ? C.cyan : C.amber} strokeWidth={5} />
      <T x={30} y={70} s={48} w={800} c={on ? C.cyan : C.amber}>{on ? "Suis HIDUP" : "Suis MATI"}</T>
      <T x={30} y={118} s={26} c={C.mute} i>{on ? "switch ON: source → load" : "switch OFF: diode loop"}</T></g>
    <Pop at={o4}><rect x={1440} y={380} width={420} height={110} rx={22} fill="#0d3326" stroke={C.green} strokeWidth={4} /><T x={1470} y={434} s={38} w={800} c={C.green}>Arus tak terputus</T><T x={1470} y={470} s={24} c={C.mute} i>continuous conduction (CCM)</T></Pop>
    <Pop at={c.cue("o5")}><rect x={1440} y={520} width={420} height={110} rx={22} fill={C.panel} stroke={C.cyan} strokeWidth={4} /><T x={1470} y={574} s={38} w={800} c={C.cyan}>Haba sangat sedikit</T><T x={1470} y={610} s={24} c={C.mute} i>fully ON / fully OFF → low loss</T></Pop>
  </g>);
};

const Results: React.FC<{ c: Ctx }> = ({ c }) => {
  const R = [{ id: "r2", d: 30, th: 450, sim: 453.35, err: "+0.74%", lbl: "bertolak perlahan" }, { id: "r3", d: 50, th: 750, sim: 748.4, err: "−0.21%", lbl: "jelajah stabil" }, { id: "r4", d: 80, th: 1200, sim: 1195, err: "−0.42%", lbl: "laju / mendaki cerun" }];
  const cur = c.t >= c.cue("r4") ? 2 : c.t >= c.cue("r3") ? 1 : c.t >= c.cue("r2") ? 0 : -1;
  const spd = cur < 0 ? 0.1 : [0.25, 0.55, 1][cur];
  const fmt = (v: number) => v.toLocaleString("en-US", { maximumFractionDigits: 2, minimumFractionDigits: v % 1 ? 2 : 0 });
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} /><Chapter id="results" />
    <Pop at={c.cue("r1")}><T x={80} y={280} s={90} w={800}>V<tspan fontSize={54} dy={14}>out</tspan><tspan dy={-14}> = d × V</tspan><tspan fontSize={54} dy={14}>in</tspan></T>
      <T x={80} y={340} s={30} c={C.mute} i>output voltage = duty cycle × input voltage (1,500 V)</T></Pop>
    <g transform="translate(80 380)">
      <path d="M0 400 H900" stroke={C.line} strokeWidth={3} />
      {R.map((r, i) => { const x = 60 + i * 290, vis = c.t >= c.cue(r.id), hTh = (r.th / 1500) * 330 * ramp(c.t, c.cue(r.id), c.cue(r.id) + 1.2), hSim = (r.sim / 1500) * 330 * ramp(c.t, c.cue(r.id) + 0.8, c.cue(r.id) + 2);
        return <g key={r.id} opacity={vis ? (cur === i ? 1 : 0.55) : 0.15}>
          <rect x={x} y={400 - hTh} width={90} height={hTh} rx={8} fill="#2d5b88" /><rect x={x + 100} y={400 - hSim} width={90} height={hSim} rx={8} fill={C.cyan} />
          <T x={x + 95} y={448} s={40} w={800} a="middle">{r.d}%</T>
          {vis && <><T x={x + 45} y={390 - hTh} s={24} a="middle" c={C.mute} mono>{fmt(r.th)}</T><T x={x + 145} y={360 - hSim} s={24} a="middle" c={C.cyan} mono>{fmt(r.sim)}</T>
            <T x={x + 95} y={490} s={28} a="middle" c={C.amber} mono>{r.err}</T></>}
        </g>; })}
      <rect x={0} y={-10} width={24} height={24} fill="#2d5b88" /><T x={34} y={10} s={26} c={C.mute}>Teori</T><rect x={150} y={-10} width={24} height={24} fill={C.cyan} /><T x={184} y={10} s={26} c={C.mute}>Simulasi NI Multisim</T>
    </g>
    <g transform="translate(1080 420)"><rect width={780} height={360} rx={24} fill="#081b30" stroke={C.line} strokeWidth={3} />
      {Array.from({ length: 7 }).map((_, i) => <rect key={i} x={780 - ((c.t * 700 * spd + i * 130) % 780)} y={60} width={10} height={220} fill="#34507a" />)}
      <rect x={0} y={280} width={780} height={12} fill="#2a3e58" />
      <Train x={180} y={272} s={0.6} stripe={cur === 2 ? C.amber : C.cyan} />
      <T x={30} y={340} s={32} w={800} c={C.amber}>{cur < 0 ? "" : R[cur].lbl}</T></g>
    <Pop at={c.cue("r5")}><rect x={1080} y={810} width={780} height={110} rx={55} fill="#0d3326" stroke={C.green} strokeWidth={4} />
      <T x={1470} y={880} s={44} w={800} a="middle" c={C.green}>Ralat &lt; 1% · pedal minyak elektronik</T></Pop>
  </g>);
};

const Regen: React.FC<{ c: Ctx }> = ({ c }) => {
  const res = c.t >= c.cue("g4");
  const B = ["Talian atas", "Transformer", "Penerus", "Pencincang", "Penyongsang", "Motor"];
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} /><Chapter id="regen" />
    <path d="M80 300 L1100 520" stroke="#2a3e58" strokeWidth={14} /><path d="M80 310 L1100 530 V560 H80z" fill="#0c2240" />
    <g transform={`translate(${interpolate(c.t, [0, c.dur], [160, 560])} ${300 + (interpolate(c.t, [0, c.dur], [160, 560]) - 80) * 0.2157 - 4}) rotate(12.2)`}><Train x={0} y={0} s={0.55} stripe={C.green} /></g>
    <Pop at={c.cue("g2")}><g transform="translate(1450 330)"><circle r={90} fill="none" stroke={C.ink} strokeWidth={8} />{[0, 1, 2, 3].map((k) => <path key={k} d={`M0 0 L${Math.cos(c.t * 3 + k * 1.57) * 86} ${Math.sin(c.t * 3 + k * 1.57) * 86}`} stroke={C.mute} strokeWidth={4} />)}
      <circle cx={170} cy={-80} r={34} fill={C.amber} opacity={0.6 + 0.4 * Math.sin(c.t * 8)} /><path d="M80 -20 L150 -60" stroke={C.mute} strokeWidth={4} /></g>
      <T x={1450} y={480} s={34} w={800} a="middle" c={C.amber}>Motor = penjana (dinamo)</T><T x={1450} y={516} s={26} a="middle" c={C.mute} i>motor works as a generator</T></Pop>
    {B.map((b, i) => <g key={b}><Card x={60 + i * 305} y={620} w={270} h={110} on={res ? i === 3 : c.t >= c.cue("g3")} color={C.green}><T x={195 + i * 305} y={688} s={32} w={800} a="middle">{b}</T></Card>
      {i < 5 && <path d={`M${60 + i * 305 + 300} 675 h-24`} stroke={C.green} strokeWidth={6} />}</g>)}
    <Flow pts={[[1660, 600], [200, 600]]} n={14} t={c.t} speed={0.14} color={C.green} show={c.t >= c.cue("g3") && !res} />
    <Flow pts={[[1660, 600], [1060, 600], [1060, 800]]} n={12} t={c.t} speed={0.2} color={C.red} show={res} />
    <g opacity={res ? 1 : 0.25}><rect x={960} y={790} width={200} height={80} rx={12} fill={res ? `rgba(255,77,94,${0.35 + 0.25 * Math.sin(c.t * 7)})` : "#2a1418"} stroke={C.red} strokeWidth={4} />
      <T x={1180} y={830} s={32} w={800} c={C.red}>Perintang brek → haba</T><T x={1180} y={866} s={24} c={C.mute} i>braking resistor</T></g>
    <Pop at={c.cue("g3")}><T x={80} y={830} s={38} w={800} c={C.green}>{res ? "" : "Tenaga balik ke talian ↩"}</T><T x={80} y={870} s={26} c={C.mute} i>{res ? "" : "regenerative braking: energy back to the wire"}</T></Pop>
  </g>);
};

const Future: React.FC<{ c: Ctx }> = ({ c }) => {
  const A = [["Harmonik", "harmonics", "M0 40 q15 -40 30 0 q8 30 16 0 q15 -40 30 0 q8 30 16 0 q15 -40 30 0", C.amber], ["Grid tak seimbang", "grid unbalance", "M0 60 h40 v-40 h40 v60 h40", C.amber], ["Ayunan frekuensi rendah", "low-frequency oscillation (LFO)", "M0 40 q40 -60 80 0 q40 60 80 0", C.amber]];
  const F = [["PETT", "power electronic traction transformer", "M10 10 h120 v60 h-120z M40 10 v60 M100 10 v60"], ["SiC MOSFET", "silicon carbide chip", "M30 10 h80 v60 h-80z M45 0 v10 M70 0 v10 M95 0 v10 M45 70 v10 M70 70 v10 M95 70 v10"]];
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} /><Chapter id="future" />
    <T x={80} y={250} s={36} w={800} c={C.amber}>Cabaran · challenges</T>
    {A.map(([zh, en, d, col], i) => <Pop key={i} at={c.cue("f1") + i * 0.6}><Card x={80 + i * 600} y={280} w={560} h={220}><path d={d as string} transform={`translate(${120 + i * 600} 330)`} fill="none" stroke={col as string} strokeWidth={6} />
      <T x={120 + i * 600} y={450} s={38} w={800}>{zh}</T><T x={120 + i * 600} y={486} s={24} c={C.mute} i>{en}</T></Card></Pop>)}
    <T x={80} y={600} s={36} w={800} c={C.cyan}>Masa depan · future</T>
    {F.map(([zh, en, d], i) => <Pop key={i} at={c.cue("f2") + i * 0.8}><Card x={80 + i * 900} y={630} w={860} h={200} on color={C.cyan}><path d={d} transform={`translate(${120 + i * 900} 680)`} fill="none" stroke={C.cyan} strokeWidth={6} />
      <T x={320 + i * 900} y={720} s={44} w={800} c={C.cyan}>{zh}</T><T x={320 + i * 900} y={762} s={26} c={C.mute} i>{en}</T><T x={320 + i * 900} y={800} s={26} c={C.ink}>lebih ringan · lebih cekap</T></Card></Pop>)}
  </g>);
};

const Sdg: React.FC<{ c: Ctx }> = ({ c }) => {
  const G = [["7", "#fcc30b", "Tenaga bersih", "clean energy"], ["9", "#fd6925", "Inovasi & infrastruktur", "innovation & infrastructure"], ["11", "#fd9d24", "Bandar mampan", "sustainable cities"], ["13", "#3f7e44", "Tindakan iklim", "climate action"]];
  const d2 = c.cue("d2");
  return (<g>
    <rect width={1920} height={1080} fill={C.bg} /><Chapter id="sdg" />
    {G.map(([n, col, zh, en], i) => <Pop key={n} at={d2 + i * 1.9} y={60}><rect x={80 + i * 445} y={230} width={415} height={440} rx={24} fill={col} />
      <T x={110 + i * 445} y={340} s={110} w={800} c="#fff">{n}</T><T x={110 + i * 445} y={380} s={30} w={800} c="#fff">SDG</T>
      <T x={110 + i * 445} y={560} s={33} w={800} c="#fff">{zh}</T><T x={110 + i * 445} y={600} s={26} c="#fff" i>{en}</T></Pop>)}
    <Pop at={c.cue("d3")}><rect x={80} y={720} width={1760} height={160} rx={26} fill={C.panel} stroke={C.cyan} strokeWidth={4} />
      <T x={960} y={790} s={48} w={800} a="middle">BPB23203 Power Electronics — Railway Electrification System</T>
      <T x={960} y={842} s={30} a="middle" c={C.mute} i>Elektronik kuasa: otak yang mengawal tenaga kereta api elektrik</T></Pop>
  </g>);
};

const MAP: Record<string, React.FC<{ c: Ctx }>> = { hook: Hook, source: Source, basics: Basics, problem: Problem, chain: Chain, idea: Idea, parts: Parts, circuit: Circuit, results: Results, regen: Regen, future: Future, sdg: Sdg };
const SceneWrap: React.FC<{ s: (typeof SCN)[number] }> = ({ s }) => {
  const c = useCtx(s);
  const Comp = MAP[s.id];
  const fin = interpolate(c.f, [0, 14], [0, 1], { extrapolateRight: "clamp" });
  const fout = interpolate(c.t, [c.dur - 0.4, c.dur], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  return (
    <AbsoluteFill style={{ opacity: fin * fout }}>
      <svg viewBox="0 0 1920 1080" width={1920} height={1080}>
        <defs><linearGradient id="night" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#050f20" /><stop offset="1" stopColor="#0c2443" /></linearGradient></defs>
        <Comp c={c} />
      </svg>
    </AbsoluteFill>
  );
};

/* ---------- subtitles (word highlight) ---------- */
const Subs: React.FC = () => {
  const f = useCurrentFrame(); const t = f / FPS;
  const l = CUES.lines.find((x, i) => t >= x.t - 0.1 && t < Math.min(x.t + x.d + 0.5, CUES.lines[i + 1]?.t ?? 1e9));
  if (!l) return null;
  // show the words of the current line in chunks of <= 9
  const chunks: Word[][] = []; l.words.forEach((w, i) => { if (i % 9 === 0) chunks.push([]); chunks[chunks.length - 1].push(w); });
  const ch = chunks.find((cw, i) => t < (chunks[i + 1]?.[0].s ?? 1e9) - 0.05) ?? chunks[chunks.length - 1];
  return (
    <div style={{ position: "absolute", left: 160, right: 160, bottom: 44, display: "flex", justifyContent: "center" }}>
      <div style={{ background: "rgba(3,9,20,0.86)", border: "1px solid rgba(34,227,255,0.25)", borderRadius: 18, padding: "14px 30px", fontFamily: SANS, fontSize: 40, fontWeight: 600, lineHeight: 1.3, textAlign: "center" }}>
        {ch.map((w, i) => <span key={i} style={{ color: t >= w.s ? (t < w.e + 0.05 ? C.cyan : C.ink) : "rgba(234,243,252,0.38)" }}>{w.w} </span>)}
      </div>
    </div>
  );
};

export const PowerVideo: React.FC = () => (
  <AbsoluteFill style={{ background: C.bg }}>
    {SCN.map((s) => (
      <Sequence key={s.id} from={Math.round(s.start * FPS)} durationInFrames={Math.max(1, Math.round((s.end - s.start) * FPS))} name={s.id}>
        <SceneWrap s={s} />
      </Sequence>
    ))}
    <Subs />
    <Audio src={staticFile("pe/vo.wav")} />
    {SCN.slice(1).map((s) => <Sequence key={`w${s.id}`} from={Math.max(0, Math.round((s.start - 0.15) * FPS))} durationInFrames={30}><Audio src={staticFile("whoosh.wav")} volume={0.12} /></Sequence>)}
  </AbsoluteFill>
);
