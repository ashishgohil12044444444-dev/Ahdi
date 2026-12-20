"""Music bed for Aetheris, Part 1 (mono, 48 kHz), section by section to the voice (word times from words.json).
usage: .venv/bin/python projects/aetheris/p1/music.py projects/aetheris/p1/music.wav
Instruments are the same synths as projects/rocky/music.py."""
import sys, wave
import numpy as np

SR = 48000
DUR = 263.3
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


import json, os
WJ = json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)), "words.json"), encoding="utf-8"))["words"]
w = lambda i: WJ[i]["t"]

CH = {"Dm": [50, 57, 62, 65], "Bb": [46, 53, 58, 62], "F": [53, 57, 60, 65], "C": [48, 55, 60, 64], "Gm": [55, 58, 62, 67], "A": [57, 61, 64, 69],
      "D": [50, 54, 57, 62, 66], "G": [55, 59, 62, 67], "Em": [52, 55, 59, 64], "Bm": [47, 54, 59, 62], "Eb": [51, 55, 58, 63], "Cm": [48, 55, 60, 63],
      "Dsus": [50, 55, 57, 62], "Ab": [44, 51, 56, 60]}
ROOT = {"Dm": 38, "Bb": 34, "F": 41, "C": 36, "Gm": 43, "A": 45, "D": 38, "G": 43, "Em": 40, "Bm": 35, "Eb": 39, "Cm": 36, "Dsus": 38, "Ab": 32}
def chord_pad(t0, dur, name, amp=0.05, **kw):
    for m in CH[name]: pad(t0, dur, m, amp, **kw)
def choir(t0, dur, name, amp=0.035):                      # an airy "aah": soft attack, little brightness, a fifth above
    for m in CH[name]: pad(t0, dur, m + 12, amp, att=1.6, rel=2.0, bright=0.35)
def brass(t0, dur, name, amp=0.045):                       # a bright, quick swell: the fanfare
    for m in CH[name][:3]: pad(t0, dur, m, amp, att=0.12, rel=0.6, bright=1.7)
def arp(t0, t1, names, step=0.25, amp=0.03, oct=12, L=2.0):
    t, k = t0, 0
    while t < t1:
        c = names[int((t - t0) // L) % len(names)]; ns = CH[c] + [m + 12 for m in CH[c][1:3]]
        pluck(t, ns[k % len(ns)] + oct, amp, dur=1.4); t += step; k += 1
def anvil(t0, amp=0.06):                                   # a struck metal plate (the Under-Silt's rhythm)
    d = int(0.7 * SR); t = np.arange(d) / SR
    wv = sum(a * np.sin(2 * np.pi * f * t) * np.exp(-t / dec) for f, a, dec in ((523, 1, 0.22), (1310, 0.6, 0.12), (2240, 0.35, 0.07), (3410, 0.2, 0.05)))
    add(t0 * SR, (wv * amp).astype(np.float32))
def heart(t0, amp=0.16): kick(t0, amp); kick(t0 + 0.27, amp * 0.65)

# ---------- 1. the world, 0 - 31.9 (D minor, wide and high) ----------
drone(0.0, 16.0, [26, 38], 0.05, att=3.0, rel=2.0)
for k, c in enumerate(["Dm", "Bb", "F", "C"]):
    choir(k * 4.0, 4.2, c, 0.03)
arp(0.6, 16.0, ["Dm", "Bb", "F", "C"], step=0.25, amp=0.022, L=4.0)
swell(w(26) - 2.0, 2.0, 0.05)
for k, c in enumerate(["Dm", "Bb", "Gm", "A"]):                    # the Spire: the same, a little brighter
    chord_pad(8.7 + k * 1.9, 2.2, c, 0.032, att=0.6, rel=1.2, bright=0.9)
riser(w(40) - 1.6, 1.6, 0.05); taiko(w(40), 0.32, 58)               # "the sky claims its own"
for word, c, f0 in ((45, "Dm", 55), (56, "Bb", 58), (65, "Gm", 52)):  # gold, silver, iron: a drum on each
    t0 = w(word); taiko(t0, 0.42, f0); brass(t0, 3.4, c, 0.05); bass(t0, 3.4, ROOT[c], 0.07, rel=0.8)
    arp(t0 + 0.2, t0 + 3.6, [c], step=0.18, amp=0.024, L=4.0)
for k in range(4): taiko(w(65) + 1.2 + k * 0.6, 0.18 + 0.05 * k, 70)       # the storm march
brass(w(74), 4.4, "A", 0.04); arp(w(74), w(84) - 0.2, ["A", "Dm"], step=0.3, amp=0.02, L=2.0)

# ---------- 2. the error, 31.9 - 50.7 ----------
drone(31.9, 9.0, [26, 27], 0.07, att=1.5, rel=1.0, beat=0.7)                 # D against E-flat: wrong
for s in np.arange(32.4, 40.0, 2.5): pluck(s, 74, 0.02, dur=2.2); pluck(s + 1.25, 75, 0.016, dur=2.0)
taiko(w(108), 0.5, 46); swell(w(108), 1.5, 0.08, up=False)
for k, c in enumerate(["Dm", "Bb", "F", "A"]):                                 # "the story of the boy who fell..."
    s = 41.0 + k * 2.25; chord_pad(s, 2.5, c, 0.04, att=0.4, rel=1.2, bright=0.8); bass(s, 2.4, ROOT[c], 0.06, rel=0.6)
    for b in range(4): pluck(s + b * 0.56, CH[c][(b + 1) % 4] + 12, 0.028, dur=1.6)
drone(w(127) - 0.3, 3.6, [26, 38, 45], 0.08, att=0.6, rel=1.0)
for k in range(6): heart(w(127) + k * 0.75, 0.12 + 0.02 * k)
riser(w(131), 50.4 - w(131), 0.08); swell(50.4 - 2.0, 2.0, 0.08)
taiko(50.55, 0.5, 50); swell(50.55, 2.5, 0.08, up=False)

# ---------- 3. the Under-Silt, 50.7 - 124.7 (slow, iron, 70 bpm) ----------
B = 60 / 70
drone(50.6, 74.4, [26, 33], 0.06, att=3.0, rel=2.5, beat=0.25)
s, k = 50.7, 0
while s < 124.2:
    talk = 71.6 < s < 124.0
    if k % 4 == 0: kick(s, 0.14 if talk else 0.2)
    if k % 8 == 6: anvil(s, 0.035 if talk else 0.06)
    if k % 2 == 1 and not talk: hat(s, 0.018)
    if k % 16 == 0: pad(s, 8 * B, 50, 0.025, att=2.0, rel=2.0, bright=0.5); pad(s, 8 * B, 53, 0.02, att=2.0, rel=2.0, bright=0.5)
    s += B; k += 1
arp(w(200), w(224) + 0.6, ["Dm", "Gm"], step=0.125, amp=0.012, oct=24, L=1.0)  # the System's own glitter
for k in range(int((124.4 - 93.3) / (B / 2))):                                 # Vance: a low ostinato under him
    s = 93.3 + k * B / 2; bass(s, B / 2 - 0.05, [26, 26, 27, 26][k % 4], 0.05)

# ---------- 4. looking up, 124.7 - 140.0 ----------
for k, c in enumerate(["F", "C", "Dm", "Bb", "F", "C"]):
    s = 124.7 + k * 1.6; chord_pad(s, 1.9, c, 0.035 + 0.004 * k, att=0.5, rel=1.0, bright=0.8 + 0.1 * k)
    pluck(s, CH[c][3] + 12, 0.03, dur=1.8)
swell(w(342) - 1.5, 1.6, 0.06)
choir(w(342), 4.0, "D", 0.045); arp(w(342), w(349), ["D"], step=0.14, amp=0.025, oct=24, L=4.0)
drone(w(349), 6.2, [26, 38], 0.06, att=0.4, rel=1.5)
for s in (w(352), w(352) + 2.0): pluck(s, 62, 0.03, dur=2.5); pluck(s + 0.5, 69, 0.025, dur=2.5)

# ---------- 5. the Trial, 140.0 - 196.3 (D major, 92 bpm) ----------
B = 60 / 92; t0 = 140.0; bar = 0
prog = ["D", "G", "Bm", "A"]
while t0 + bar * 4 * B < 196.0:
    s = t0 + bar * 4 * B; c = prog[bar % 4]; talk = 154.9 < s < 162.0
    loud = 0.7 if talk else 1.0
    brass(s, 4 * B - 0.1, c, 0.04 * loud) if bar % 2 == 0 else chord_pad(s, 4 * B, c, 0.035 * loud, att=0.4, rel=0.8, bright=1.1)
    for q in range(4):
        bass(s + q * B, B * 0.8, ROOT[c], 0.06 * loud)
        if q in (0, 2): taiko(s + q * B, 0.24 * loud, 60)
        if s > 146 and q == 3: taiko(s + q * B + B / 2, 0.14 * loud, 76)
    for q in range(8):
        if rng.random() < 0.75: pluck(s + q * B / 2, CH[c][q % 4] + 12, 0.024 * loud, dur=1.2)
    bar += 1
swell(w(418) - 2.0, 2.2, 0.08); taiko(w(418) + 0.25, 0.5, 52); choir(w(418) + 0.25, 6.0, "D", 0.05)    # Lyra's wings
for word, f0 in ((433, 50), (446, 55), (456, 60), (472, 65)): taiko(w(word), 0.5, f0)                  # each rank lands

# ---------- 6. the red letter, 196.5 - 212.3 ----------
drone(196.3, 16.0, [26, 27, 38], 0.09, att=0.6, rel=1.5, beat=0.5)
taiko(w(496), 0.6, 42); swell(w(496), 2.0, 0.1, up=False)
for k in range(int((212.0 - 202.0) / 1.1)): heart(202.0 + k * 1.1, 0.14)
for s in (206.4, 209.4): pluck(s, 75, 0.02, dur=2.0); pluck(s + 0.3, 74, 0.02, dur=2.0)

# ---------- 7. the prayer, 212.3 - 228.2 ----------
for k, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "Gm", "A"]):
    s = 212.3 + k * 2.0; pad(s, 2.4, CH[c][2] + 12, 0.03, att=0.8, rel=1.2, bright=0.4); pad(s, 2.4, CH[c][3] + 12, 0.025, att=0.8, rel=1.2, bright=0.4)
    pluck(s + 0.1, CH[c][0] + 24, 0.022, dur=2.0)
drone(212.3, 16.0, [26], 0.05, att=2.0, rel=0.5)
for k in range(int((228.0 - 218.0) / 0.9)): heart(218.0 + k * 0.9, 0.08 + 0.006 * k)
riser(224.4, 228.2 - 224.4, 0.06)

# ---------- 8. ERROR, 228.2 - 238.7 ----------
taiko(w(563) - 0.02, 0.7, 40); swell(w(563), 3.0, 0.12, up=False)
drone(228.2, 10.6, [25, 26, 32], 0.11, att=0.1, rel=1.0, beat=1.3)           # a cluster: C#, D, G#
for k in range(14): s = 229.0 + k * 0.62; pluck(s, [74, 75, 80, 74][k % 4] + rng.integers(0, 2), 0.02, dur=0.6)
for word in (570, 576): taiko(w(word), 0.42, 46)
riser(236.0, 2.6, 0.05)

# ---------- 9. thrown out, 238.7 - 245.6 (fast and low) ----------
B = 60 / 132
for k in range(int((245.4 - 238.7) / (B / 2))):
    s = 238.7 + k * B / 2; bass(s, B / 2 - 0.03, [26, 26, 27, 26, 29, 26, 27, 25][k % 8], 0.07)
    if k % 4 == 0: kick(s, 0.2)
    if k % 2 == 1: hat(s, 0.02)
taiko(w(585), 0.4, 58)

# ---------- 10. the Arbiter, 245.6 - end ----------
drone(245.5, 18.0, [26, 33, 38], 0.08, att=1.0, rel=0.5, beat=0.2)
for k, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "Eb", "A"]):
    s = 245.6 + k * 1.75; brass(s, 1.9, c, 0.03)
for k in range(8): taiko(245.6 + k * 1.75, 0.22, 56)
taiko(w(634) - 0.05, 0.75, 40); swell(w(634), 3.2, 0.12, up=False); brass(w(634), 3.4, "Dm", 0.05); bass(w(634), 3.4, 26, 0.09, rel=0.8)

# ---------- section levels (the bed sits under the voice; the mixer sets the overall level) ----------
keys = [(0, 1.2), (31.6, 1.2), (32.0, 1.0), (50.5, 1.1), (51.0, 0.95), (71.5, 0.95), (71.8, 0.8), (124.4, 0.8), (124.8, 1.0), (139.8, 1.0), (140.2, 1.15),
        (154.8, 1.15), (155.1, 0.9), (162.1, 0.95), (164.8, 1.2), (196.0, 1.2), (196.4, 1.0), (212.0, 1.0), (212.4, 0.9), (228.0, 1.0), (228.3, 1.25), (238.6, 1.1),
        (245.4, 1.0), (259.5, 1.0), (259.7, 1.3), (DUR - 0.8, 1.0), (DUR, 0.0)]
tt = np.arange(N) / SR
out *= np.interp(tt, [k for k, _ in keys], [v for _, v in keys]).astype(np.float32)
pk = np.abs(out).max(); out = np.tanh(out / pk * 1.2) / np.tanh(1.2) * 0.8
for a, b, name in [(0, 31.9, "world"), (31.9, 50.7, "error"), (50.7, 124.7, "silt"), (124.7, 140, "up"), (140, 196.3, "trial"), (196.3, 212.3, "F"),
                   (212.3, 228.2, "prayer"), (228.2, 238.7, "ERROR"), (238.7, 245.6, "out"), (245.6, DUR, "arbiter")]:
    seg = out[int(a * SR):int(b * SR)]; print(f"{name:8s} rms {20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f} dB")
with wave.open(sys.argv[1], "wb") as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote", sys.argv[1])
