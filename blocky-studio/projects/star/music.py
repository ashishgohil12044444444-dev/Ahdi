"""Music bed for "The Star" (mono, 48 kHz), section by section to the voice (word times from words.json).
usage: .venv/bin/python projects/star/music.py projects/star/audio/music.wav
The synths are those of projects/aetheris/p2/music.py (imported from there)."""
import importlib.util, json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("aem", os.path.join(HERE, "..", "aetheris", "p2", "music.py"))
src = open(spec.origin, encoding="utf-8").read()
src = src[: src.index("import json, os")]                    # the instruments only, not Aetheris' own score
DUR = 60.4
M = {}
exec(compile(src.replace("DUR = 224.0", f"DUR = {DUR}"), spec.origin, "exec"), M)
SR, N, out, rng, mf = M["SR"], M["N"], M["out"], M["rng"], M["mf"]
pad, pluck, bass, kick, snare, hat, taiko, swell, riser, drone = (M[k] for k in ("pad", "pluck", "bass", "kick", "snare", "hat", "taiko", "swell", "riser", "drone"))

WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))["words"]
w = lambda i: WJ[i]["t"]

CH = {"D": [50, 54, 57, 62], "A": [45, 52, 57, 61], "Bm": [47, 54, 59, 62], "G": [43, 50, 55, 59], "Em": [52, 55, 59, 64],
      "F#m": [54, 57, 61, 66], "Bdim": [47, 50, 53, 59], "Cm": [48, 51, 55, 60]}
ROOT = {"D": 38, "A": 33, "Bm": 35, "G": 31, "Em": 40, "F#m": 42, "Bdim": 35, "Cm": 36}
def chord_pad(t0, dur, name, amp=0.05, **kw):
    for m in CH[name]: pad(t0, dur, m, amp, **kw)
def brass(t0, dur, name, amp=0.045):
    for m in CH[name][:3]: pad(t0, dur, m + 12, amp, att=0.1, rel=0.7, bright=1.8)
def arp(t0, t1, names, step=0.25, amp=0.03, oct=12, L=2.0):
    t, k = t0, 0
    while t < t1:
        c = names[int((t - t0) // L) % len(names)]; ns = CH[c] + [m + 12 for m in CH[c][1:3]]
        pluck(t, ns[k % len(ns)] + oct, amp, dur=1.0); t += step; k += 1
def bell(t0, m, amp=0.03, detune=0.0):                       # a glassy music-box chime
    d = int(2.4 * SR); t = np.arange(d) / SR; f = mf(m) * (1 + detune)
    wv = sum(a * np.sin(2 * np.pi * f * r * t) * np.exp(-t / dec) for r, a, dec in ((1, 1, 1.2), (2.76, 0.45, 0.5), (5.4, 0.25, 0.25), (8.93, 0.12, 0.12)))
    M["add"](t0 * SR, (wv * amp).astype(np.float32))
def beat(t0, t1, bpm=124, amp=1.0, names=("D", "A", "Bm", "G")):
    """the game's lobby beat: four on the floor, off-beat hats, a clap on 2 and 4, an octave bass"""
    B = 60 / bpm; k = 0
    while t0 + k * B < t1 - 0.05:
        s = t0 + k * B; c = names[(k // 4) % len(names)]
        kick(s, 0.16 * amp); hat(s + B / 2, 0.02 * amp)
        if k % 2: snare(s, 0.05 * amp, 0.07)
        bass(s, B * 0.45, ROOT[c] + 12, 0.05 * amp); bass(s + B / 2, B * 0.4, ROOT[c] + 24, 0.03 * amp)
        k += 1
def tick(t0, amp=0.05, f=2600):                                # a clock tick, as music
    d = int(0.05 * SR); t = np.arange(d) / SR
    M["add"](t0 * SR, (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.006) * amp).astype(np.float32))

# ---------- 1. the giant Star, 0 - 5.0 (wonder) ----------
chord_pad(0.1, 4.8, "D", 0.07, att=0.6, rel=1.0, bright=0.8)
arp(0.3, 4.9, ["D", "A"], 0.1875, 0.05, 24, 2.4)
for k, m in enumerate([74, 78, 81, 86]): bell(0.15 + k * 0.32, m, 0.05)
for k in range(4): kick(2.5 + k * 0.484, 0.1 + k * 0.02)          # the beat knocking to get in
swell(3.3, 1.7, 0.1); riser(3.2, 1.8, 0.05)

# ---------- 2. the game, 5.0 - 19.9 (bright, bouncy) ----------
beat(5.0, 13.5, 124, 0.9)
arp(5.0, 13.4, ["D", "A", "Bm", "G"], 0.2419, 0.018, 12, 1.9355)
tune = [74, None, 76, 78, None, 81, 78, None, 76, None, 74, 73, 74, None, None, None]
for k, m in enumerate(tune * 2):
    if m is not None: pluck(5.0 + k * 0.2419, m + 12, 0.02, dur=0.6)
# the tilt: the beat stops, a held breath, then the dodge
riser(13.0, 1.6, 0.05)
taiko(15.0, 0.2, 70)
beat(15.4, 17.0, 124, 0.7, ("Bm", "G"))
# the win: a fanfare on the hit
taiko(18.33, 0.28, 66); brass(18.33, 1.6, "D", 0.04); swell(18.33, 1.5, 0.08, up=False)
beat(18.4, 19.9, 124, 0.9, ("D", "A"))

# ---------- 3. for a week, untouchable, 19.9 - 23.6 (triumph) ----------
for k, c in enumerate(["G", "A", "D"]):
    brass(19.94 + k * 1.2, 1.3, c, 0.035); chord_pad(19.94 + k * 1.2, 1.4, c, 0.022, att=0.2, rel=0.6)
beat(19.94, 23.3, 124, 0.8, ("G", "A", "D", "D"))
arp(19.94, 23.3, ["G", "A", "D"], 0.1209, 0.016, 24, 1.2)
swell(22.6, 1.0, 0.05)

# ---------- 4. night: his room, 23.6 - 29.8 (lo-fi, then wrong) ----------
for k, c in enumerate(["Bm", "G", "Em", "F#m"]):
    chord_pad(23.6 + k * 1.6, 1.7, c, 0.022, att=0.4, rel=0.9, bright=0.4)
for k in range(int((28.0 - 23.6) / 0.97)):
    kick(23.6 + k * 0.97, 0.06); hat(23.6 + k * 0.97 + 0.485, 0.01)
for k, m in enumerate([71, 74, 78, 76, 74, 71, None, 69]):
    if m is not None: bell(24.0 + k * 0.48, m, 0.013)
# "the signal changed": the tune bends down and breaks
for k, m in enumerate([78, 77, 75, 72]): bell(w(45) + k * 0.16, m, 0.016, detune=-0.01 * k)
drone(27.9, 10.6, [35, 42], 0.05, att=1.5, rel=1.5, beat=0.7)

# ---------- 5. the room on the screen, the Star turns red, 29.8 - 38.6 (dread) ----------
for k in range(int((34.9 - 29.8) / 0.8)): kick(29.8 + k * 0.8, 0.07); kick(29.8 + k * 0.8 + 0.25, 0.045)   # a heartbeat
riser(32.8, 2.2, 0.035)
taiko(w(60) + 0.05, 0.4, 52); swell(w(60), 2.2, 0.08, up=False)
drone(w(60), 8.0, [36, 43, 48], 0.07, att=0.2, rel=2.0, beat=1.6)
for k in range(5): pad(w(64) + k * 0.4, 0.6, 83 + (k % 2), 0.006, att=0.05, rel=0.3, bright=0.2)   # the letters burning in

# ---------- 6. the Star's line, 38.6 - 45.7 (a low hold under its voice) ----------
drone(38.4, 7.0, [24, 31], 0.06, att=1.0, rel=1.5, beat=0.5)
taiko(w(76) + 0.5, 0.3, 48)

# ---------- 7. the lamp, the chair, 45.7 - 52.7 (almost nothing) ----------
pad(45.5, 7.0, 95, 0.004, att=2.0, rel=1.0, bright=0.1)                        # a thin high whine
drone(45.7, 6.8, [23], 0.05, att=0.5, rel=1.0, beat=0.25)
taiko(w(81) + 0.4, 0.18, 44)
for k in range(4): kick(48.6 + k * 1.1, 0.06); kick(48.6 + k * 1.1 + 0.27, 0.04)

# ---------- 8. the timer, 52.7 - 55.1 (ticking, faster, louder, then dead) ----------
t, gap = 52.7, 0.36
while t < 55.0:
    tick(t, 0.06 + (t - 52.7) * 0.03, 2400 + (t - 52.7) * 500); t += gap; gap = max(0.09, gap * 0.86)
riser(52.9, 2.15, 0.06)

# ---------- 9. logged out, 56.6 - end (a music box, out of tune) ----------
for k, m in enumerate([74, None, 78, 81, 78, None, 74, 73]):
    if m is not None: bell(56.7 + k * 0.38, m - 12, 0.02, detune=-0.008 * (k % 3))
drone(56.6, 2.6, [26], 0.04, att=0.4, rel=0.6, beat=0.3)

# the hard cut to black at 55.1: everything stops; then the last image fades in from silence
cut0, cut1 = int(55.1 * SR), int(56.55 * SR)
out[cut0:cut1] = 0
out[cut0 - int(0.01 * SR):cut0] *= np.linspace(1, 0, int(0.01 * SR))
end = int((1790 / 30 - 0.4) * SR); out[end:] *= np.linspace(1, 0, N - end) ** 2

o = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "audio", "music.wav")
peak = np.abs(out).max(); y = out / peak * 0.8
with wave.open(o, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
print(f"wrote {o}: {len(y) / SR:.1f} s, peak was {peak:.2f}")
