"""Section-by-section music bed for Rocky (mono, 48 kHz), timed to the shots in final.json.
usage: .venv/bin/python projects/rocky/music.py projects/rocky/audio/music.wav
then: scripts/mix_audio.py ... --music projects/rocky/audio/music.wav --bed-db 8"""
import sys, wave
import numpy as np

SR = 48000
DUR = 329.5
N = int(DUR * SR)
out = np.zeros(N, np.float32)
rng = np.random.default_rng(7)
mf = lambda m: 440.0 * 2 ** ((m - 69) / 12)

def add(i0, w):
    i0 = int(i0)
    if i0 >= N: return
    if i0 < 0: w = w[-i0:]; i0 = 0
    w = w[: N - i0]; out[i0:i0 + len(w)] += w

def smooth(x, k):
    k = max(1, int(k)); return np.convolve(x, np.ones(k) / k, mode="same")

# ---------- instruments ----------
def pad(t0, dur, m, amp=0.05, att=1.2, rel=1.6, bright=1.0):
    d = int((dur + rel) * SR); t = np.arange(d) / SR; f = mf(m); w = np.zeros(d)
    for det in (-0.0018, 0.0, 0.0021):
        ph = rng.uniform(0, 6.28)
        for k, a in ((1, 1.0), (2, 0.38 * bright), (3, 0.16 * bright), (4, 0.07 * bright), (5, 0.03 * bright)):
            if f * k > 6000: continue
            w += a * np.sin(2 * np.pi * f * k * (1 + det) * t + ph * k)
    env = np.clip(t / att, 0, 1) ** 1.6 * np.clip((dur + rel - t) / rel, 0, 1) ** 1.3
    add(t0 * SR, (w * env * amp / 3).astype(np.float32))

def pluck(t0, m, amp=0.05, dur=2.4):
    d = int(dur * SR); t = np.arange(d) / SR; f = mf(m); w = np.zeros(d)
    for k in range(1, 7):
        if f * k > 7000: break
        w += (1 / k ** 1.6) * np.sin(2 * np.pi * f * k * t) * np.exp(-t * (1.4 + 0.9 * k))
    env = np.clip(t / 0.006, 0, 1) * np.clip((dur - t) / 0.3, 0, 1)
    add(t0 * SR, (w * env * amp).astype(np.float32))

def bass(t0, dur, m, amp=0.09, rel=0.12):
    d = int((dur + rel) * SR); t = np.arange(d) / SR; f = mf(m)
    w = np.sin(2 * np.pi * f * t) + 0.35 * np.sin(4 * np.pi * f * t) + 0.12 * np.sin(6 * np.pi * f * t)
    env = np.clip(t / 0.015, 0, 1) * np.clip((dur + rel - t) / rel, 0, 1) * (0.75 + 0.25 * np.exp(-t * 6))
    add(t0 * SR, (w * env * amp).astype(np.float32))

def kick(t0, amp=0.32):
    d = int(0.42 * SR); t = np.arange(d) / SR
    f = 48 + 75 * np.exp(-t / 0.04)
    w = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.12)
    c = smooth(rng.standard_normal(d) * np.exp(-t / 0.004), 12) * 0.5
    add(t0 * SR, ((w + c) * amp).astype(np.float32))

def snare(t0, amp=0.16, dec=0.11):
    d = int(0.3 * SR); t = np.arange(d) / SR; n = rng.standard_normal(d)
    n = n - smooth(n, 30)                                   # crude high-pass
    w = n * np.exp(-t / dec) * 0.8 + np.sin(2 * np.pi * 185 * t) * np.exp(-t / 0.05) * 0.7
    add(t0 * SR, (w * amp).astype(np.float32))

def hat(t0, amp=0.05, dec=0.035):
    d = int(0.12 * SR); t = np.arange(d) / SR; n = rng.standard_normal(d)
    n = n - smooth(n, 6)
    add(t0 * SR, (n * np.exp(-t / dec) * amp).astype(np.float32))

def taiko(t0, amp=0.42, f0=62):
    d = int(0.9 * SR); t = np.arange(d) / SR
    f = f0 + 30 * np.exp(-t / 0.05)
    w = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t / 0.32)
    w += 0.4 * np.sin(2 * np.pi * np.cumsum(f * 1.6) / SR) * np.exp(-t / 0.14)
    w += smooth(rng.standard_normal(d), 40) * np.exp(-t / 0.03) * 3
    add(t0 * SR, (w * amp).astype(np.float32))

def swell(t0, dur, amp=0.12, up=True):
    """noise swell (cymbal-ish) rising to t0+dur (up) or decaying from t0 (down)"""
    d = int(dur * SR); t = np.arange(d) / SR; n = rng.standard_normal(d); n = n - smooth(n, 8)
    env = (t / dur) ** 2.5 if up else np.exp(-t / (dur / 4)) * np.clip(t / 0.01, 0, 1)
    add(t0 * SR, (n * env * amp).astype(np.float32))

def riser(t0, dur, amp=0.10):
    d = int(dur * SR); t = np.arange(d) / SR; x = t / dur
    f = 110 * 2 ** (x * 3.2)                               # three-plus octaves up
    ph = 2 * np.pi * np.cumsum(f) / SR
    w = np.sin(ph) + 0.5 * np.sin(2 * ph) + 0.3 * np.sin(1.5 * ph)
    n = rng.standard_normal(d); n = n - smooth(n, 14)
    add(t0 * SR, ((w * 0.6 + n * 0.8) * x ** 2.2 * amp).astype(np.float32))

def drone(t0, dur, ms, amp=0.06, att=3.0, rel=3.0, beat=0.35):
    d = int((dur + rel) * SR); t = np.arange(d) / SR; w = np.zeros(d)
    for m in ms:
        f = mf(m)
        for k, a in ((1, 1), (2, 0.5), (3, 0.3), (4, 0.15), (6, 0.06)):
            w += a * (np.sin(2 * np.pi * f * k * t) + np.sin(2 * np.pi * (f * k + beat) * t))
    w *= 0.8 + 0.2 * np.sin(2 * np.pi * 0.11 * t)
    env = np.clip(t / att, 0, 1) * np.clip((dur + rel - t) / rel, 0, 1)
    add(t0 * SR, (w * env * amp / len(ms)).astype(np.float32))

# chords (MIDI voicings), roots for bass
CH = {"Dm": [50, 57, 62, 65], "Bb": [46, 53, 58, 62], "F": [53, 57, 60, 65], "C": [48, 55, 60, 64],
      "Gm": [55, 58, 62, 67], "A": [57, 61, 64, 69], "D": [50, 54, 57, 62, 66]}
ROOT = {"Dm": 38, "Bb": 34, "F": 41, "C": 36, "Gm": 43, "A": 45, "D": 38}

def chord_pad(t0, dur, name, amp=0.05, **kw):
    for m in CH[name]: pad(t0, dur, m, amp, **kw)

# ---------- 1. sad, 0 - 146.4 ----------
prog = ["Dm", "Bb", "F", "C", "Dm", "Bb", "Gm", "A"]
t, i = 0.0, 0
while t < 146.4:
    c = prog[i % len(prog)]; L = 4.0
    chord_pad(t, L, c, 0.045, att=1.4, rel=2.2, bright=0.7)
    bass(t, L - 0.2, ROOT[c], 0.05, rel=1.0)
    sparse = 83 <= t < 116                                  # the night: fewer notes
    notes = [m + 12 for m in CH[c]]
    for b in range(4):
        if sparse and b % 2: continue
        if rng.random() < 0.85:
            pluck(t + b + rng.uniform(-0.02, 0.02), notes[rng.integers(len(notes))], 0.035 if not sparse else 0.03)
    t += L; i += 1

# ---------- 2. dark (washroom), 146.4 - 176.6 ----------
drone(146.0, 30.0, [26, 38, 45], 0.11, att=2.0, rel=2.5)
for s in np.arange(148.0, 174.0, 8.0):
    pad(s, 4.5, 51, 0.04, att=2.0, rel=2.5, bright=0.5)      # Eb rubbing against D
    pad(s, 4.5, 63, 0.022, att=2.5, rel=2.5, bright=0.4)
for s in np.arange(158.3, 175.0, 1.35):                      # heartbeat from the threat on
    kick(s, 0.16); kick(s + 0.26, 0.10)

# ---------- 3. dawn, 176.6 - 184.4 ----------
for k, c in enumerate(["F", "C", "Dm", "Bb"]):
    s = 176.6 + k * 1.95
    chord_pad(s, 2.2, c, 0.05, att=0.8, rel=1.4, bright=0.9)
    for b in range(4): pluck(s + b * 0.49, CH[c][b % 4] + 12, 0.035)
swell(181.6, 2.8, 0.08)

# ---------- 4. training, 184.4 - 214.9 (100 bpm) ----------
B = 0.6; t0 = 184.4; bar = 0
prog = ["Dm", "Bb", "F", "C"]
while t0 + bar * 4 * B < 214.6:
    s = t0 + bar * 4 * B; c = prog[bar % 4]; e = (s - 184.4) / 30.5    # 0 -> 1 over the montage
    chord_pad(s, 4 * B, c, 0.034 + 0.02 * e, att=0.3, rel=0.6, bright=0.8 + 0.6 * e)
    for q in range(8): bass(s + q * B / 2, B / 2 - 0.04, ROOT[c], 0.075)
    for q in range(4):
        bt = s + q * B
        if q in (0, 2) or s >= 205: kick(bt, 0.26 + 0.06 * e)
        if s >= 196 and q in (1, 3): snare(bt, 0.13)
        if s >= 190: hat(bt + B / 2, 0.04)
    for q in range(8):
        if rng.random() < 0.7: pluck(s + q * B / 2, CH[c][q % 4] + 12, 0.03 + 0.012 * e, dur=0.9)
    bar += 1
for k in range(8): snare(212.5 + k * 0.15 + 0.6 * (k / 8), 0.06 + 0.012 * k)    # fill into college
swell(212.6, 2.3, 0.09)

# ---------- 5. confident, 214.9 - 263.0 (92 bpm) ----------
B = 60 / 92; t0 = 214.9; bar = 0
prog = ["F", "C", "Dm", "Bb"]
while t0 + bar * 4 * B < 262.8:
    s = t0 + bar * 4 * B; c = prog[bar % 4]
    chord_pad(s, 4 * B, c, 0.04, att=0.5, rel=0.9, bright=1.1)
    for q in range(4):
        bass(s + q * B, B * 0.8, ROOT[c], 0.07)
        if q in (0, 2): kick(s + q * B, 0.22)
        if q in (1, 3): snare(s + q * B, 0.07, dec=0.08)
        hat(s + q * B + B / 2, 0.03)
    mel = [CH[c][j] + 12 for j in (0, 1, 2, 3, 2, 1)]
    for q, m in enumerate(mel):
        if rng.random() < 0.8: pluck(s + q * (4 * B / 6), m, 0.032, dur=1.4)
    bar += 1
taiko(255.6, 0.3)                                            # "I am Rocky"
swell(253.0, 2.6, 0.07)

# ---------- 6. tension (Yo Yo), 263.0 - 274.2 ----------
drone(262.6, 11.6, [26, 38], 0.07, att=1.0, rel=1.0, beat=0.6)
B = 60 / 92 / 2
for q in range(int((274.2 - 263.0) / B)):
    s = 263.0 + q * B
    bass(s, B * 0.7, 38 if q % 8 != 7 else 39, 0.06)
    if q % 2 == 1: hat(s, 0.025)
    if q % 8 == 0: kick(s, 0.16)

# ---------- 7. riser, 274.2 - 280.5 ----------
riser(274.2, 6.25, 0.11)
swell(276.5, 3.95, 0.10)
k = 0; s = 277.4
while s < 280.4:                                             # snare roll that speeds up
    snare(s, 0.05 + 0.03 * (s - 277.4)); s += max(0.05, 0.22 - 0.06 * (s - 277.4)); k += 1

# ---------- 8. fight, 280.5 - 322.3 (128 bpm) ----------
B = 60 / 128; t0 = 280.5; bar = 0
prog = ["Dm", "Dm", "Bb", "C"]
taiko(280.5, 0.5, 55); swell(280.5, 2.5, 0.10, up=False)
while t0 + bar * 4 * B < 322.0:
    s = t0 + bar * 4 * B; c = prog[bar % 4]
    pad(s, 4 * B - 0.1, ROOT[c] + 12, 0.05, att=0.02, rel=0.2, bright=1.6)       # power stab: root + fifth
    pad(s, 4 * B - 0.1, ROOT[c] + 19, 0.035, att=0.02, rel=0.2, bright=1.6)
    for q in range(8): bass(s + q * B / 2, B / 2 - 0.03, ROOT[c] + (12 if q % 4 == 3 else 0), 0.08)
    for q in range(4):
        kick(s + q * B, 0.24)
        if q in (1, 3): snare(s + q * B, 0.14)
    for q in range(8): hat(s + q * B / 2, 0.03 if q % 2 else 0.045)
    for off, a in ((0, 0.42), (1.5, 0.22), (2, 0.36), (3, 0.22), (3.5, 0.26)):
        taiko(s + off * B, a, 62 if a > 0.3 else 78)
    bar += 1

# ---------- 9. hero, 322.3 - end ----------
taiko(322.3, 0.55, 52); swell(322.3, 4.0, 0.09, up=False)
chord_pad(322.3, 6.0, "D", 0.055, att=0.4, rel=1.0, bright=1.3)
bass(322.3, 6.0, 26, 0.08, rel=0.5)
for k, m in enumerate([62, 66, 69, 74]): pluck(322.6 + k * 0.32, m, 0.04, dur=2.4)

# ---------- section levels ----------
keys = [(0, 1.3), (146.0, 1.3), (146.8, 0.9), (176.4, 0.9), (176.8, 1.15), (184.2, 1.15), (184.6, 0.9), (214.6, 0.9), (215.0, 1.05),
        (262.8, 1.05), (263.2, 1.0), (280.3, 1.0), (280.5, 0.5), (322.1, 0.5), (322.3, 0.55), (DUR, 0.55)]
tt = np.arange(N) / SR
out *= np.interp(tt, [k for k, _ in keys], [v for _, v in keys]).astype(np.float32)

pk = np.abs(out).max(); out = np.tanh(out / pk * 1.2) / np.tanh(1.2) * 0.8
for a, b, name in [(0, 146.4, "sad"), (146.4, 176.6, "dark"), (176.6, 184.4, "dawn"), (184.4, 214.9, "train"),
                   (214.9, 263, "conf"), (263, 274.2, "tens"), (274.2, 280.5, "riser"), (280.5, 322.3, "fight"), (322.3, 327.3, "hero")]:
    seg = out[int(a * SR):int(b * SR)]; print(f"{name:6s} rms {20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f} dB")
with wave.open(sys.argv[1], "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote", sys.argv[1])
