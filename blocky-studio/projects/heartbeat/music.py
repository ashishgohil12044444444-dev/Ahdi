"""Music bed for "Triple Zero" (mono, 48 kHz), section by section to the voice (word times from words.json).
usage: .venv/bin/python projects/heartbeat/music.py projects/heartbeat/music.wav
The synths are those of projects/aetheris/p2/music.py (imported from there)."""
import importlib.util, json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("aem", os.path.join(HERE, "..", "aetheris", "p2", "music.py"))
src = open(spec.origin, encoding="utf-8").read()
src = src[: src.index("import json, os")]                    # the instruments only, not Aetheris' own score
M = {}
exec(compile(src.replace("DUR = 224.0", "DUR = 189.2"), spec.origin, "exec"), M)
SR, N, out, rng, mf = M["SR"], M["N"], M["out"], M["rng"], M["mf"]
pad, pluck, bass, kick, snare, hat, taiko, swell, riser, drone = (M[k] for k in ("pad", "pluck", "bass", "kick", "snare", "hat", "taiko", "swell", "riser", "drone"))
DUR = 189.2

WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))["words"]
w = lambda i: WJ[i]["t"]
F = lambda i, k=0: round(w(i) * 30) / 30 + k / 30           # a shot that starts on word i, frame k of it

CH = {"Dm": [50, 57, 62, 65], "Bb": [46, 53, 58, 62], "F": [53, 57, 60, 65], "C": [48, 55, 60, 64], "Gm": [55, 58, 62, 67], "A": [57, 61, 64, 69],
      "D": [50, 54, 57, 62, 66], "G": [55, 59, 62, 67], "Eb": [51, 55, 58, 63], "Am": [57, 60, 64, 69], "E": [52, 56, 59, 64], "Bm": [47, 54, 59, 62]}
ROOT = {"Dm": 38, "Bb": 34, "F": 41, "C": 36, "Gm": 43, "A": 45, "D": 38, "G": 43, "Eb": 39, "Am": 45, "E": 40, "Bm": 35}
def chord_pad(t0, dur, name, amp=0.05, **kw):
    for m in CH[name]: pad(t0, dur, m, amp, **kw)
def choir(t0, dur, name, amp=0.035):
    for m in CH[name]: pad(t0, dur, m + 12, amp, att=1.6, rel=2.0, bright=0.35)
def brass(t0, dur, name, amp=0.045):
    for m in CH[name][:3]: pad(t0, dur, m, amp, att=0.12, rel=0.6, bright=1.7)
def stab(t0, name, amp=0.022, oct=12):                       # a short plucked chord: the off-beat of the oom-pah
    for m in CH[name][1:4]: pluck(t0, m + oct, amp, dur=0.35)
def arp(t0, t1, names, step=0.25, amp=0.03, oct=12, L=2.0):
    t, k = t0, 0
    while t < t1:
        c = names[int((t - t0) // L) % len(names)]; ns = CH[c] + [m + 12 for m in CH[c][1:3]]
        pluck(t, ns[k % len(ns)] + oct, amp, dur=1.4); t += step; k += 1
def heart(t0, amp=0.16): kick(t0, amp); kick(t0 + 0.27, amp * 0.65)
def oompah(t0, t1, names, bpm=104, amp=1.0, swing=0.0, hats=True):
    """the family's tune: bass on 1 and 3, a plucked chord on 2 and 4, a hat on every off-beat"""
    B = 60 / bpm; k = 0
    while t0 + k * B < t1 - 0.05:
        s = t0 + k * B; c = names[(k // 4) % len(names)]
        if k % 2 == 0: bass(s, B * 0.8, ROOT[c] + (7 if k % 4 == 2 else 0), 0.06 * amp)
        else: stab(s, c, 0.02 * amp)
        if hats: hat(s + B / 2 + swing * B / 2, 0.018 * amp)
        k += 1
def tune(t0, notes, step, amp=0.03, dur=1.2):                # a melody: notes as MIDI numbers, None = rest
    for k, m in enumerate(notes):
        if m is not None: pluck(t0 + k * step, m, amp, dur=dur)
def bell(t0, m, amp=0.03):                                   # a glassy chime for the baby's magic
    d = int(2.4 * SR); t = np.arange(d) / SR; f = mf(m)
    wv = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / dec) for r, a, dec in ((1, 1, 1.2), (2.76, 0.45, 0.5), (5.4, 0.25, 0.25), (8.93, 0.12, 0.12)))
    M["add"](t0 * SR, (wv * amp).astype(np.float32))

# ---------- 1. the city of ranks, 0 - 14.6 (curious, light) ----------
pad(0.0, 14.4, 38, 0.03, att=2.0, rel=1.0, bright=0.4)
for k, c in enumerate(["Dm", "Bb", "F", "C", "Dm", "Bb", "Gm", "A"]):
    s = 0.6 + k * 1.75; chord_pad(s, 1.9, c, 0.018, att=0.5, rel=0.8, bright=0.6)
tune(0.6, [74, None, 77, 76, 74, None, 72, 74, 69, None, 72, None, 74, 77, 76, None], 0.4375, 0.026)
tune(7.6, [74, None, 77, 81, 79, None, 77, 76, 74, None, 73, None, 74, None, None, None], 0.4375, 0.026)
for k in range(int((14.4 - 3.5) / 0.875)): kick(3.5 + k * 0.875, 0.07); hat(3.5 + k * 0.875 + 0.4375, 0.015)
for k in range(3): pluck(w(22) + k * 0.25, [86, 85, 86][k], 0.014, dur=0.5)        # the flickering 000

# ---------- 2. the bullies, 14.6 - 24.7 (mocking, bouncy) ----------
B = 60 / 120
for k in range(int((24.6 - 14.6) / (B / 2))):
    s = 14.6 + k * B / 2
    if k % 2 == 0: bass(s, B / 2 - 0.06, [38, 38, 41, 38, 43, 41, 40, 37][(k // 2) % 8], 0.055)
    if k % 4 == 2: snare(s, 0.06, 0.06)
    hat(s, 0.012)
for i in (42, 43, 44): stab(w(i), "Dm", 0.03, 24); snare(w(i), 0.08, 0.08)          # "Zero, zero, zero!"
tune(w(53), [69, 68, 67, 66, 65], 0.32, 0.03, 0.6)                                 # the sad trombone-ish fall

# ---------- 3. home: the diner, 24.7 - 40.3 (warm, goofy) ----------
oompah(24.7, 40.2, ["F", "C", "Dm", "Bb", "F", "C", "Bb", "C"], bpm=108, amp=0.9, swing=0.3)
tune(26.0, [72, 74, 76, 77, None, 76, 74, 72, 74, None, 69, None], 0.555, 0.024)
taiko(F(72, 0) + 0.25, 0.25, 70)                                                    # snap
tune(w(79), [79, None, 76, 72], 0.18, 0.022, 0.4)                                   # Oops
tune(32.0, [77, 76, 74, 72, 74, None, 77, None, 76, 74, 72, None, 69, None, 72, None], 0.555, 0.022)

# ---------- 4. the sky turns dark, 40.3 - 62.1 ----------
drone(40.2, 22.0, [26, 27], 0.06, att=1.5, rel=0.8, beat=0.45)
swell(40.3, 3.0, 0.05); riser(w(101) - 0.5, F(106) - w(101) + 0.5 + 1.6, 0.05)
land = w(109); taiko(land, 0.75, 40); swell(land, 2.6, 0.11, up=False); bass(land, 2.0, 26, 0.09, rel=0.8)
for k, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm", "Bb", "Eb", "A"]):
    s = land + 0.6 + k * 1.7
    for m in CH[c][:2]: pad(s, 1.9, m - 12, 0.03, att=0.6, rel=0.9, bright=0.3)
for k in range(int((w(123) - land - 0.8) / 0.85)): taiko(land + 0.85 * (k + 1), 0.12, 52 if k % 2 == 0 else 66)
cage = F(118) + (round((w(123) - F(118)) * 30)) / 30
taiko(cage, 0.6, 44); swell(cage, 1.8, 0.08, up=False); brass(cage, 1.6, "Eb", 0.035)
B = 60 / 132                                                                         # Jax's run
for k in range(int((F(136, 6) - w(126)) / (B / 2))):
    s = w(126) + k * B / 2; bass(s, B / 2 - 0.03, [26, 26, 27, 26][k % 4], 0.05)
    if k % 4 == 0: kick(s, 0.12)
hit = F(136, 6); taiko(hit, 0.7, 42); swell(hit, 1.4, 0.07, up=False)
taiko(w(143), 0.5, 36)                                                              # into the dirt

# ---------- 5. the Puppeteer speaks, 62.1 - 70.2 ----------
drone(62.0, 8.4, [14, 26, 33], 0.08, att=0.6, rel=0.8, beat=0.25)
for k, c in enumerate(["Dm", "Bb", "Gm", "A"]): choir(62.2 + k * 2.0, 2.4, c, 0.022)
for k in range(4): taiko(62.2 + k * 2.0, 0.16, 44)

# ---------- 6. the father, 70.2 - 93.9 ----------
riser(w(160), 2.4, 0.06); swell(w(160) + 0.4, 1.6, 0.06)
B = 60 / 140
for k in range(int((w(171) - w(166)) / (B / 2))):                                   # "in a single second"
    s = w(166) + k * B / 2; bass(s, B / 2 - 0.03, [26, 29, 27, 26][k % 4], 0.05); hat(s, 0.02)
    if k % 2 == 0: kick(s, 0.14)
pad(w(171), w(175) - w(171) + 0.4, 86, 0.012, att=0.4, rel=0.6, bright=0.2)         # the smile goes: almost nothing
drone(w(171) + 0.3, w(175) - w(171), [26], 0.05, att=0.8, rel=0.3)
drone(w(175), w(188) - w(175) + 0.3, [26, 33, 38], 0.07, att=0.3, rel=0.4, beat=0.35)
for k in range(int((w(188) - w(175)) / 0.9)): heart(w(175) + k * 0.9, 0.11 + 0.006 * k)
riser(w(180), w(189) - w(180), 0.08); swell(w(189) - 1.6, 1.6, 0.09)
rip = w(189); taiko(rip, 0.75, 40); swell(rip, 1.2, 0.08, up=False)
riser(w(192) - 0.2, w(195) - w(192) + 0.2, 0.06)
ex = w(195); taiko(ex, 0.85, 36); taiko(ex + 0.02, 0.4, 60); swell(ex, 3.0, 0.14, up=False)
brass(ex, 2.0, "D", 0.05); choir(ex, 3.0, "D", 0.04); bass(ex, 2.0, 26, 0.1, rel=0.8)
sov = w(202); taiko(sov, 0.7, 40)                                                    # SOVEREIGN ZERO: the fanfare
for k, c in enumerate(["D", "G", "A", "D"]):
    s = sov + k * 1.25; brass(s, 1.5 if k < 3 else 3.0, c, 0.05); bass(s, 1.2, ROOT[c], 0.08); taiko(s, 0.3, 50)
choir(sov, 5.0, "D", 0.045); arp(sov, w(209) - 0.2, ["D", "G", "A", "D"], step=0.15, amp=0.018, oct=24, L=1.25)

# ---------- 7. the founder who vanished, 93.9 - 100.8 (soft memory) ----------
for k, c in enumerate(["Bb", "F", "Gm", "A"]):
    s = w(209) + k * 1.7; chord_pad(s, 2.0, c, 0.022, att=0.6, rel=1.0, bright=0.4)
    tune(s, [CH[c][2] + 12, CH[c][3] + 12, CH[c][1] + 24], 0.55, 0.018, 1.6)

# ---------- 8. the rival, 100.8 - 113.2 ----------
mask = F(229) + (round((w(231) - F(229)) * 30)) / 30
taiko(mask, 0.7, 40); swell(mask, 1.8, 0.1, up=False); brass(mask, 1.4, "Eb", 0.04)
drone(mask, 12.0, [14, 26, 27], 0.08, att=0.5, rel=0.8, beat=0.6)
for k, c in enumerate(["Dm", "Eb", "Dm", "Bb", "Gm", "A"]):
    s = mask + 0.6 + k * 1.6; choir(s, 1.9, c, 0.02)
    for m in CH[c][:2]: pad(s, 1.9, m - 12, 0.026, att=0.5, rel=0.8, bright=0.3)
you = w(251); taiko(you, 0.6, 42); brass(you, 1.4, "Dm", 0.04); swell(you, 1.6, 0.07, up=False)

# ---------- 9. the diner fight, 113.2 - 127.3 ----------
punch = F(256, 12); riser(w(256), punch - w(256), 0.05)
taiko(punch, 0.8, 38); swell(punch, 1.4, 0.1, up=False)
crash = F(262, 7); taiko(crash, 0.8, 36); swell(crash, 2.0, 0.12, up=False)
B = 60 / 132
for k in range(int((w(283) - crash) / (B / 2))):
    s = crash + 0.3 + k * B / 2; bass(s, B / 2 - 0.03, [26, 26, 27, 26, 29, 26, 27, 25][k % 8], 0.05)
    if k % 4 == 0: kick(s, 0.14)
    if k % 4 == 2: snare(s, 0.05, 0.07)
taiko(F(268, 6), 0.5, 44)                                                           # the chains
drone(w(274), w(286) - w(274), [26, 27, 38], 0.07, att=0.4, rel=0.4, beat=0.8)
for k, c in enumerate(["Dm", "Eb", "Dm", "Eb"]): brass(w(283) + k * 0.45, 0.4, c, 0.03)  # victory looks certain

# ---------- 10. the baby, 127.3 - 150.3 ----------
glow = w(292); bell(glow, 86, 0.04); bell(glow + 0.12, 93, 0.03); swell(glow - 1.0, 1.0, 0.04)
pad(w(286), 22.0, 62, 0.015, att=2.0, rel=1.5, bright=0.2); pad(w(286), 22.0, 69, 0.012, att=2.0, rel=1.5, bright=0.2)
bell(w(297), 81, 0.03)                                                              # the pacifier drops
arp(w(300), w(306), ["D", "Bm"], step=0.18, amp=0.015, oct=24, L=1.4)                # she floats
flip = F(305) + (round((w(306) - F(305)) * 30) + 3) / 30
bell(flip, 86, 0.04); choir(flip, 3.4, "D", 0.04); taiko(flip, 0.4, 50)
adm = w(313); brass(adm, 2.2, "D", 0.04); choir(adm, 2.8, "G", 0.035); bell(adm, 90, 0.03); bell(adm + 0.2, 93, 0.025)
frz = w(316) + 4 / 30; bell(frz, 98, 0.03); pad(frz, 2.3, 86, 0.012, att=0.05, rel=0.4, bright=0.1)   # the fog freezes: a held glass note
grav = w(324); swell(grav - 0.8, 0.8, 0.06); bass(grav, 1.3, 26, 0.09, rel=0.4); taiko(grav, 0.45, 60); arp(grav, w(327) - 0.1, ["D"], step=0.1, amp=0.015, oct=24, L=2)
# the deadpan pause, 145.9 - 148.1: nothing at all
pluck(w(331), 57, 0.04, dur=0.8)                                                    # "What."

# ---------- 11. toss, catch, smash, 150.3 - 158.4 ----------
B = 60 / 120
for k in range(int((F(343) + 0.2 - w(332)) / (B / 2))):
    s = w(332) + k * B / 2; hat(s, 0.02)
    if k % 2 == 0: kick(s, 0.1 + 0.01 * k)
bell(w(334), 86, 0.03); bell(w(340), 93, 0.035)                                     # toss, catch
smash = F(343) + (round((w(344) - F(343)) * 30) + 6) / 30
riser(smash - 2.0, 2.0, 0.07); taiko(smash, 0.9, 36); taiko(smash + 0.02, 0.4, 62); swell(smash, 2.0, 0.14, up=False)

# ---------- 12. the light comes back, 158.4 - 166.5 ----------
lt = w(348)
for k, c in enumerate(["D", "Bm", "G", "A", "D", "G"]):
    s = lt + k * 1.35; chord_pad(s, 1.6, c, 0.03, att=0.3, rel=0.8, bright=0.9); bass(s, 1.3, ROOT[c], 0.07); taiko(s, 0.25, 54)
choir(lt, 4.0, "D", 0.04); choir(lt + 4.0, 4.4, "G", 0.04); brass(lt, 1.8, "D", 0.045)
arp(lt, w(368) - 0.2, ["D", "Bm", "G", "A"], step=0.17, amp=0.017, oct=24, L=1.35)
bell(F(354) + 4 / 30, 90, 0.03); brass(F(360) + 30 / 30, 1.6, "D", 0.04)             # the ranks come home, Grandpa's 980

# ---------- 13. dinner, 166.5 - 179.9 ----------
click = F(368) + (round((w(370) - F(368)) * 30) + 6) / 30
pad(w(368), click - w(368), 74, 0.014, att=0.3, rel=0.1, bright=0.3)
oompah(click + 0.3, w(386) - 0.1, ["F", "C", "Bb", "C"], bpm=108, amp=0.8, swing=0.3)
pluck(w(386), 72, 0.03, dur=0.5); pluck(w(386) + 0.2, 71, 0.03, dur=0.6)             # "Again?"
oompah(w(388), w(400) - 0.2, ["F", "C", "Dm", "Bb", "F", "C", "F", "F"], bpm=108, amp=1.0, swing=0.3)
tune(w(388) + 0.1, [72, 74, 76, 77, None, 76, 74, 72, 77, None, 81, None], 0.555, 0.026)

# ---------- 14. the warning, 179.9 - end ----------
drone(w(400) - 0.1, DUR - w(400), [25, 26, 38], 0.08, att=0.2, rel=0.3, beat=1.0)
for k in range(int((w(408) - w(402)) / 0.5)): pluck(w(402) + k * 0.5, [86, 85][k % 2], 0.018, dur=0.4)
taiko(w(408), 0.7, 38); swell(w(408), 2.4, 0.1, up=False)
for k in range(4): heart(w(408) + 0.8 + k * 1.0, 0.13)
taiko(w(415), 0.8, 36); brass(w(415), 2.0, "Dm", 0.04); swell(w(415), 2.8, 0.12, up=False)

# ---------- section levels ----------
SEC = [(0, 2.6), (14.6, 2.3), (24.7, 2.3), (40.3, 1.1), (45.0, 1.2), (62.1, 1.1), (70.2, 1.15), (75.6, 1.2), (85.0, 1.3), (93.9, 2.1), (100.8, 1.1),
       (113.2, 1.2), (127.3, 1.6), (150.3, 1.2), (158.4, 1.3), (166.5, 2.4), (179.9, 1.2)]
keys = []
for i, (t0, v) in enumerate(SEC):                      # steps between sections, a quick 0.15 s slide
    keys.append((t0 + (0.15 if i else 0), v))
    if i + 1 < len(SEC): keys.append((SEC[i + 1][0] - 0.0, v))
keys += [(DUR - 0.6, 1.2), (DUR, 0.0)]
tt = np.arange(N) / SR
out *= np.interp(tt, [k for k, _ in keys], [v for _, v in keys]).astype(np.float32)
pk = np.abs(out).max(); out[:] = np.tanh(out / pk * 1.2) / np.tanh(1.2) * 0.8
for a, b, name in [(0, 14.6, "city"), (14.6, 24.7, "bullies"), (24.7, 40.3, "home"), (40.3, 62.1, "dark"), (62.1, 70.2, "speech"), (70.2, 93.9, "father"),
                   (93.9, 100.8, "memory"), (100.8, 113.2, "rival"), (113.2, 127.3, "fight"), (127.3, 150.3, "baby"), (150.3, 158.4, "smash"),
                   (158.4, 166.5, "light"), (166.5, 179.9, "dinner"), (179.9, DUR, "warning")]:
    seg = out[int(a * SR):int(b * SR)]; print(f"{name:8s} rms {20 * np.log10(np.sqrt((seg ** 2).mean()) + 1e-9):6.1f} dB")
with wave.open(sys.argv[1], "wb") as wf:
    wf.setnchannels(1); wf.setsampwidth(2); wf.setframerate(SR); wf.writeframes((out * 32767).astype(np.int16).tobytes())
print("wrote", sys.argv[1])
