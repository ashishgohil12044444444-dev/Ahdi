"""Music bed for Aetheris, Part 2 (mono, 48 kHz), section by section to the voice (word times from words.json).
usage: .venv/bin/python projects/aetheris/p2/music.py projects/aetheris/p2/music.wav
Instruments are the same synths as projects/rocky/music.py."""
import sys, wave
import numpy as np

SR = 48000
DUR = 224.0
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
E = lambda n: w(n - 635)                                   # episode word number -> time in this part

# ---------- 1. a thousand small doors, 0 - 22.3 (sad, sparse) ----------
drone(0.0, 22.0, [26, 38], 0.045, att=2.0, rel=1.5)
for k, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "Gm", "A"]):
    s = 0.2 + k * 2.75; pad(s, 3.0, CH[c][1] + 12, 0.024, att=0.9, rel=1.4, bright=0.45); pad(s, 3.0, CH[c][3], 0.02, att=0.9, rel=1.4, bright=0.45)
    for b, m in enumerate((CH[c][0] + 24, CH[c][2] + 12, CH[c][3] + 12)): pluck(s + b * 0.7, m, 0.026, dur=2.2)
taiko(0.2, 0.3, 50); swell(0.2, 2.5, 0.05, up=False)
for word in (659, 671, 674): pluck(E(word), 75, 0.022, dur=1.6); pluck(E(word) + 0.15, 74, 0.02, dur=1.6)   # each "access denied"

# ---------- 2. Darius, 22.3 - 38.96 (tension) ----------
drone(22.2, 16.8, [26, 27], 0.06, att=1.2, rel=0.6, beat=0.5)
B = 60 / 84
for k in range(int((38.9 - 22.3) / (B / 2))):
    s = 22.3 + k * B / 2; bass(s, B / 2 - 0.05, [26, 26, 27, 26][k % 4], 0.045)
    if k % 8 == 0: taiko(s, 0.2, 54)
    if k % 8 == 4 and s > 30: taiko(s, 0.12, 66)
hit = E(734) + 42 / 30                                                  # the blow lands (12_strike, k + 2)
riser(E(731) - 1.0, hit - E(731) + 1.0, 0.07); swell(hit - 1.2, 1.2, 0.07)

# ---------- 3. the beating, 38.96 - 54.6 (drums) ----------
taiko(hit, 0.7, 44); swell(hit, 2.4, 0.11, up=False); brass(hit, 2.0, "Dm", 0.05); bass(hit, 2.4, 26, 0.09, rel=0.8)
taiko(E(746), 0.5, 48)                                                  # he hits the water
drone(hit + 1.0, 13.5, [26, 33], 0.06, att=1.5, rel=1.0, beat=0.3)
B = 60 / 96
for k in range(int((54.5 - 46.0) / B)):
    s = 46.0 + k * B; kick(s, 0.12 + 0.006 * k)
    if k % 2 == 1: taiko(s, 0.1 + 0.008 * k, 70)
for k, c in enumerate(["Dm", "Bb", "Gm", "A"]):                          # "seventeen years of refusing to stay down"
    s = E(760) + k * 1.1; chord_pad(s, 1.4, c, 0.03, att=0.4, rel=0.8, bright=0.8)

# ---------- 3b. the blade comes up, 54.6 - 65.8 ----------
drone(54.5, 11.5, [26, 27, 38], 0.07, att=1.0, rel=0.8, beat=0.6)
for k in range(int((62.0 - 54.6) / 1.2)): taiko(54.6 + k * 1.2, 0.14 + 0.012 * k, 52)
riser(E(783), E(789) - E(783), 0.07); swell(E(789) - 2.0, 2.0, 0.08)
choir(E(789), 4.0, "D", 0.05); brass(E(789), 3.6, "D", 0.045); taiko(E(789), 0.45, 50)     # gold light
swell(E(791), 2.4, 0.12, up=False); taiko(E(791), 0.6, 46); choir(E(791), 2.6, "A", 0.05)

# ---------- 4. the frozen second, 65.8 - 78.2 ----------
drone(65.7, 12.4, [26, 38], 0.07, att=0.2, rel=0.8)
for k in range(int((78.0 - 66.4) / 1.05)): heart(66.4 + k * 1.05, 0.13)
drone(E(810), 5.4, [25, 26, 32], 0.07, att=0.1, rel=0.6, beat=1.3)             # WARNING
for k in range(8): pluck(E(810) + 0.2 + k * 0.62, [74, 75, 80, 74][k % 4], 0.018, dur=0.6)

# ---------- 5. something broke, 78.2 - 84.7 ----------
taiko(E(821), 0.75, 38); swell(E(821), 3.0, 0.1, up=False); drone(E(821), 4.0, [21, 26], 0.09, att=0.05, rel=1.0, beat=0.9)
riser(E(822), E(832) + 0.4 - E(822), 0.08); swell(E(832) - 1.4, 1.6, 0.1)
taiko(E(832) + 0.35, 0.7, 40); choir(E(832) + 0.35, 3.0, "Dm", 0.03)

# ---------- 6. the void, 84.7 - 118.1 (low drone, low choir) ----------
drone(84.4, 33.8, [26, 27, 14], 0.08, att=2.0, rel=1.5, beat=0.4)
for k, c in enumerate(["Dm", "Bb", "Gm", "Eb", "Dm", "Bb", "Gm", "A"]):
    s = 85.0 + k * 4.0
    for m in CH[c][:3]: pad(s, 4.3, m - 12, 0.03, att=1.4, rel=1.8, bright=0.3)
for k in range(int((104.0 - 86.0) / 2.4)): taiko(86.0 + k * 2.4, 0.12, 44)
for k in range(int((108.4 - 104.0) / 0.6)): taiko(104.0 + k * 0.6, 0.1 + 0.02 * k, 46)     # the trembling hand
riser(E(881), E(891) - E(881), 0.07)
taiko(E(891), 0.7, 38); swell(E(891), 3.0, 0.12, up=False); brass(E(891), 3.0, "Dm", 0.04)   # something rose
drone(E(893), 6.6, [25, 26, 32], 0.08, att=0.1, rel=0.8, beat=1.4)                          # WARNING x2
for k in range(int((E(905) - E(893)) / 0.31)): pluck(E(893) + k * 0.31, [74, 75, 80, 81, 74][k % 5] + int(rng.integers(0, 2)), 0.016, dur=0.4)

# ---------- 7. Erebus speaks, 118.1 - 137.2 ----------
drone(117.9, 19.4, [14, 26, 33], 0.09, att=1.5, rel=1.0, beat=0.25)
for k, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "Eb"]):
    s = 118.1 + k * 2.2; choir(s, 2.6, c, 0.022)
    for m in CH[c][:2]: pad(s, 2.6, m - 12, 0.026, att=1.0, rel=1.2, bright=0.3)
for k in range(int((133.4 - 118.1) / 1.6)): taiko(118.1 + k * 1.6, 0.14, 42)
riser(130.8, E(944) - 130.8, 0.08); swell(E(944) - 1.5, 1.5, 0.1)
hit = E(944)                                                                    # "I am Erebus"
taiko(hit, 0.85, 36); taiko(hit + 0.02, 0.4, 60); swell(hit, 3.6, 0.14, up=False)
brass(hit, 3.4, "Dm", 0.06); choir(hit, 3.6, "Dm", 0.05); bass(hit, 3.4, 26, 0.1, rel=1.0)

# ---------- 8. the vortex, 137.2 - 151.3 ----------
drone(137.0, 14.4, [26, 38], 0.07, att=1.0, rel=0.6)
arp(E(945), E(979), ["Dm", "Bb", "Gm", "A"], step=0.25, amp=0.022, L=2.0)
for k, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "A"]):
    s = E(945) + k * 2.0; choir(s, 2.3, c, 0.03 + 0.003 * k)
B = 60 / 100
for k in range(int((151.2 - 139.4) / B)):
    s = 139.4 + k * B; taiko(s, 0.12 + 0.01 * k, 56 if k % 2 == 0 else 70)
    if k % 2 == 1: hat(s + B / 2, 0.02)
swell(E(948), 3.0, 0.06)

# ---------- 9. devoured, 151.3 - 156.8 ----------
taiko(E(979), 0.6, 40); drone(E(979), 3.0, [14, 26, 27], 0.1, att=0.4, rel=0.4, beat=1.1)
riser(E(979), E(986) - E(979), 0.06)
taiko(E(986), 0.75, 38); swell(E(986), 3.0, 0.12, up=False); brass(E(986), 2.4, "Bb", 0.045)

# ---------- 10. re-evaluation, 156.8 - 170.9 (bright, strange) ----------
arp(E(991), E(1005) + 0.6, ["Dm", "Gm"], step=0.125, amp=0.013, oct=24, L=1.0)                # the System's glitter
for k, c in enumerate(["Dm", "Bb", "F", "A", "Dm", "Bb", "F"]):
    s = E(991) + k * 1.45; chord_pad(s, 1.7, c, 0.03, att=0.4, rel=0.8, bright=0.9)
for k in range(int((E(1005) - E(991)) / 1.45)): kick(E(991) + k * 1.45, 0.12)
drone(E(1006), 3.6, [26, 38, 45], 0.07, att=0.4, rel=0.8)
riser(E(1015) - 1.0, E(1018) - E(1015) + 1.0, 0.07)
hit = E(1018) + 0.2; taiko(hit, 0.7, 40); brass(hit, 1.8, "Dm", 0.05); swell(hit, 2.0, 0.1, up=False)

# ---------- 11. fled, 170.9 - 174.7 ----------
B = 60 / 132
for k in range(int((174.5 - 170.94) / (B / 2))):
    s = 170.94 + k * B / 2; bass(s, B / 2 - 0.03, [26, 26, 27, 26, 29, 26, 27, 25][k % 8], 0.06)
    if k % 4 == 0: kick(s, 0.16)

# ---------- 12. midnight, the alarm, 174.7 - 181.0 ----------
taiko(E(1028), 0.55, 44); swell(E(1028), 2.0, 0.08, up=False)
drone(174.6, 6.6, [25, 26, 38], 0.07, att=0.4, rel=0.6, beat=0.9)
for k in range(int((181.0 - 175.0) / 1.0)): pluck(175.0 + k, 86, 0.02, dur=0.7); pluck(175.5 + k, 85, 0.016, dur=0.7)

# ---------- 13. the Arbiter, 181.0 - 195.2 ----------
drone(180.9, 10.9, [26, 33, 38], 0.08, att=1.0, rel=1.0, beat=0.2)
for k, c in enumerate(["Dm", "Bb", "Gm", "A"]): brass(181.04 + k * 1.6, 1.8, c, 0.028); taiko(181.04 + k * 1.6, 0.18, 56)
shat = E(1050) + (round((E(1060) - E(1050)) * 30) - 22) / 30
riser(shat - 2.0, 2.0, 0.07); taiko(shat, 0.8, 40); swell(shat, 3.0, 0.12, up=False); brass(shat, 2.6, "Eb", 0.045)
drone(E(1060), 7.0, [26, 27], 0.07, att=0.3, rel=1.5, beat=0.7)
for s in (E(1069) + 0.6, E(1069) + 1.9): pluck(s, 74, 0.02, dur=2.0); pluck(s + 0.3, 75, 0.018, dur=2.0)

# ---------- 14. the edge, 195.2 - 216.8 (sad, then hope) ----------
drone(195.0, 21.8, [26, 38], 0.05, att=2.0, rel=1.0)
for k, c in enumerate(["Dm", "Bb", "F", "C", "Dm", "Bb", "F", "A", "Dm", "Bb", "Gm", "A"]):
    s = 195.2 + k * 1.8
    pad(s, 2.1, CH[c][1] + 12, 0.024 + 0.0015 * k, att=0.7, rel=1.2, bright=0.5); pad(s, 2.1, CH[c][3], 0.02 + 0.0012 * k, att=0.7, rel=1.2, bright=0.5)
    for b, m in enumerate((CH[c][0] + 24, CH[c][2] + 12, CH[c][3] + 12, CH[c][2] + 12)): pluck(s + b * 0.45, m, 0.022, dur=1.8)
choir(E(1082), 4.0, "F", 0.03)                                       # the rings
drone(E(1105), 3.0, [14, 26], 0.06, att=0.4, rel=1.0)                 # a black sword humming
riser(E(1114), E(1125) - E(1114), 0.07); swell(E(1125) - 1.6, 1.6, 0.09)

# ---------- 15. NEW QUEST, 216.8 - end ----------
hit = E(1125); taiko(hit, 0.7, 44); swell(hit, 2.0, 0.1, up=False)
hit2 = E(1128); taiko(hit2, 0.85, 40); brass(hit2, 3.0, "D", 0.06); choir(hit2, 5.0, "D", 0.05); bass(hit2, 3.0, 26, 0.1, rel=1.0)
arp(hit2, E(1131) + 1.0, ["D"], step=0.14, amp=0.024, oct=24, L=4.0)
chord_pad(E(1131), 4.0, "Dm", 0.04, att=0.4, rel=2.0, bright=0.6); bass(E(1131), 3.6, 26, 0.07, rel=1.5); taiko(E(1131), 0.45, 48)

# ---------- section levels ----------
keys = [(0, 1.35), (22.0, 1.3), (22.4, 0.95), (38.9, 1.0), (40.3, 1.25), (54.4, 1.2), (54.8, 0.95), (62.0, 1.1), (65.6, 1.2), (66.0, 0.95), (80.0, 1.0), (80.2, 1.2),
        (84.6, 1.15), (93.6, 1.0), (118.0, 0.95), (133.6, 1.0), (133.8, 1.3), (137.0, 1.1), (151.2, 1.2), (156.6, 1.15), (167.0, 1.0), (170.2, 1.25), (174.6, 1.1),
        (181.0, 1.0), (195.0, 1.3), (216.6, 1.3), (216.8, 1.3), (DUR - 1.2, 1.0), (DUR, 0.0)]
tt = np.arange(N) / SR
out *= np.interp(tt, [k for k, _ in keys], [v for _, v in keys]).astype(np.float32)
pk = np.abs(out).max(); out = np.tanh(out / pk * 1.2) / np.tanh(1.2) * 0.8
for a, b, name in [(0, 22.3, "doors"), (22.3, 39, "darius"), (39, 65.8, "beating"), (65.8, 78.2, "frozen"), (78.2, 84.7, "broke"), (84.7, 118.1, "void"),
                   (118.1, 137.2, "erebus"), (137.2, 151.3, "vortex"), (151.3, 156.8, "devour"), (156.8, 170.9, "reeval"), (170.9, 181, "fled"),
                   (181, 195.2, "arbiter"), (195.2, 216.8, "edge"), (216.8, DUR, "quest")]:
    seg = out[int(a * SR):int(b * SR)]; print(f"{name:8s} rms {20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f} dB")
with wave.open(sys.argv[1], "wb") as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote", sys.argv[1])
