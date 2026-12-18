"""Original upbeat TikTok bed (125 BPM). usage: tiktok_music.py out.wav beats"""
import numpy as np, wave, sys
from scipy.signal import butter, sosfilt
OUT = sys.argv[1]; BEATS = int(sys.argv[2]); BPM = 125; B = 60 / BPM
SR = 44100; DUR = BEATS * B + 1.0; N = int(SR * DUR); rng = np.random.default_rng(9)
L = np.zeros(N); R = np.zeros(N)
def at(t): return int(round(t * SR))
def add(x, t, g=1.0, pan=0.0):
    i = at(t)
    if i >= N: return
    x = x[:N - i]; L[i:i + len(x)] += x * g * (1 - max(0, pan)); R[i:i + len(x)] += x * g * (1 + min(0, pan))
def tt(d): return np.arange(int(SR * d)) / SR
def lp(x, f): return sosfilt(butter(2, f, "low", fs=SR, output="sos"), x)
def hp(x, f): return sosfilt(butter(2, f, "high", fs=SR, output="sos"), x)
def bp(x, a, b): return sosfilt(butter(2, [a, b], "band", fs=SR, output="sos"), x)
def mid(n): return 440 * 2 ** ((n - 69) / 12)
def saw(f, t): return 2 * ((f * t) % 1) - 1
def kick(): t = tt(0.35); f = 48 + 110 * np.exp(-t * 32); return np.tanh(1.8 * np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 9))
def clap():
    t = tt(0.22); env = sum((t >= o) * np.exp(-np.maximum(t - o, 0) * 55) for o in (0, 0.012, 0.024)) + 0.5 * np.exp(-t * 18)
    return bp(rng.standard_normal(len(t)), 900, 6000) * env
def hat(o=False): t = tt(0.18 if o else 0.05); return hp(rng.standard_normal(len(t)), 8000) * np.exp(-t * (18 if o else 90))
def bass(n, d): t = tt(d); f = mid(n); return np.tanh(1.6 * (np.sin(2 * np.pi * f * t) + 0.4 * lp(saw(f, t), 700))) * np.minimum(1, (d - t) / 0.02) * np.exp(-t * 2)
def stab(notes, d):
    t = tt(d); x = sum(saw(mid(n + dt), t + rng.random()) for n in notes for dt in (-0.1, 0.1)) / (2 * len(notes))
    return lp(x, 2600) * np.exp(-t * 6) * np.minimum(1, t / 0.004)
def pluck(n): t = tt(0.25); f = mid(n); return lp(np.sign(np.sin(2 * np.pi * f * t)) * 0.5 + np.sin(2 * np.pi * f * t), 4000) * np.exp(-t * 14)
def riser(d): t = tt(d); f = 300 + 2000 * (t / d) ** 2; return (hp(rng.standard_normal(len(t)), 2000) * 0.5 + 0.2 * np.sin(2 * np.pi * np.cumsum(f) / SR)) * (t / d) ** 2
def impact(): t = tt(1.2); f = 40 + 90 * np.exp(-t * 9); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3) + 0.4 * lp(rng.standard_normal(len(t)), 2500) * np.exp(-t * 6)
prog = [(45, [69, 72, 76]), (41, [69, 72, 77]), (48, [67, 72, 76]), (43, [67, 71, 74])]  # Am F C G
mel = [76, 79, 81, 79, 76, 74, 72, 74]
add(impact(), 0, 0.9)
for beat in range(BEATS):
    tb = beat * B; bar = beat // 4; root, ch = prog[bar % 4]
    drop = beat >= 5
    add(kick(), tb, 0.9 if drop or beat % 2 == 0 else 0.5)
    if drop and beat % 2 == 1: add(clap(), tb, 0.5)
    for s in range(2): add(hat(s == 1), tb + s * B / 2, 0.14 if s == 0 else 0.1, 0.3)
    add(bass(root - 12, B * 0.45), tb, 0.55); add(bass(root, B * 0.4), tb + B / 2, 0.35)
    if drop: add(stab(ch, B * 0.4), tb + B / 2, 0.22, -0.2 if beat % 2 else 0.2)
    if drop: add(pluck(mel[beat % 8] + (12 if bar % 2 else 0)), tb + B / 4, 0.1, 0.35)
add(riser(B * 4), (BEATS - 8) * B, 0.4)
add(impact(), (BEATS - 7) * B, 0.6)
fade = np.ones(N); fs = at(DUR - 1.2); fade[fs:] = np.linspace(1, 0, N - fs); L *= fade; R *= fade
m = max(abs(L).max(), abs(R).max()); L = np.tanh(L / m * 1.2) * 0.85; R = np.tanh(R / m * 1.2) * 0.85
w = wave.open(OUT, "wb"); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
w.writeframes((np.stack([L, R], 1) * 32767).astype(np.int16).tobytes()); w.close(); print("ok", round(DUR, 2))
