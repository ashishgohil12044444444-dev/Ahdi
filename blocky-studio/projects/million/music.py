"""Music bed for the one-million game short (mono, 48 kHz): a tense game-show pulse in D minor that thins to a ticking clock
for the quiet seconds, drops to a drone under the host's line, warms for the handshake, drives through the betrayal, holds its
breath for the last five seconds, hits on the host's name and ends on slow, lonely chords.
usage: .venv/bin/python projects/million/music.py projects/million/audio/music.wav
The synths are those of projects/aetheris/p2/music.py (imported from there)."""
import importlib.util, json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("aem", os.path.join(HERE, "..", "aetheris", "p2", "music.py"))
src = open(spec.origin, encoding="utf-8").read()
src = src[: src.index("import json, os")]                    # the instruments only, not Aetheris' own score
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
END = WJ["speech_end"] + 66 / 30
DUR = END + 0.3
M = {}
exec(compile(src.replace("DUR = 224.0", f"DUR = {DUR}"), spec.origin, "exec"), M)
SR, out, mf, add = M["SR"], M["out"], M["mf"], M["add"]
pad, pluck, bass, kick, snare, hat, swell, riser, taiko = (M[k] for k in ("pad", "pluck", "bass", "kick", "snare", "hat", "swell", "riser", "taiko"))
w = lambda i: W[i]["t"]

CH = {"Dm": [50, 57, 62, 65], "Bb": [46, 53, 58, 62], "F": [53, 57, 60, 65], "C": [48, 55, 60, 64], "Gm": [55, 58, 62, 67], "A": [57, 61, 64, 69],
      "Am": [57, 60, 64, 69], "Eb": [51, 55, 58, 63]}
ROOT = {"Dm": 38, "Bb": 34, "F": 41, "C": 36, "Gm": 43, "A": 45, "Am": 45, "Eb": 39}
def chord_pad(t0, dur, name, amp=0.05, **kw):
    for m in CH[name]: pad(t0, dur, m, amp, **kw)
def choir(t0, dur, name, amp=0.035):
    for m in CH[name]: pad(t0, dur, m + 12, amp, att=0.9, rel=2.0, bright=0.35)
def tick(t0, amp=0.03, hi=True):                              # a clock: a short wooden click
    n = int(0.03 * SR); t = np.arange(n) / SR; f = 2400 if hi else 1800
    add(t0 * SR, (np.sin(2 * np.pi * f * t) * np.exp(-t / 0.005) * amp).astype(np.float32))
def bell(t0, m, amp=0.03, dur=1.6):                           # a soft piano-ish bell for the ending
    n = int(dur * SR); t = np.arange(n) / SR; f = mf(m)
    add(t0 * SR, ((np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.3) + 0.1 * np.sin(2 * np.pi * 3 * f * t) * np.exp(-t / 0.15)) * np.exp(-t / 0.7) * amp).astype(np.float32))

BEAT = 0.6                                                   # 100 bpm
def pulse(t0, t1, prog, amp=1.0, drums=False, arp=True, L=4):
    """eighth-note bass on the root, a plucked arpeggio, a held pad; kick and snare when drums"""
    t, b = t0, 0
    while t < t1 - 0.01:
        c = prog[int((t - t0) // (L * BEAT)) % len(prog)]
        bass(t, BEAT * 0.42, ROOT[c], 0.05 * amp, rel=0.05); bass(t + BEAT / 2, BEAT * 0.42, ROOT[c] + (12 if b % 2 else 0), 0.04 * amp, rel=0.05)
        if arp: pluck(t + BEAT / 4, CH[c][(b % 3) + 1] + 12, 0.012 * amp, 0.5)
        if b % L == 0: chord_pad(t, L * BEAT + 0.3, c, 0.010 * amp, att=0.3, rel=0.6, bright=0.5)
        if drums:
            kick(t, 0.14 * amp)
            if b % 2 == 1: snare(t, 0.045 * amp, 0.09)
            hat(t + BEAT / 2, 0.014 * amp)
        t += BEAT; b += 1

# ---------- 1. the rules, 0 - 9.4: a soft pulse, a hit on "catch" ----------
swell(0.0, 1.2, 0.03)
pulse(0.9, w(28) - 0.1, ["Dm", "Bb", "Gm", "A"], amp=0.8)
taiko(w(14) - 0.02, 0.22, 52); M["drone"](w(14), 3.0, [38, 45], 0.02, att=0.05, rel=2.0)
# ---------- 2. ten quiet seconds, 9.4 - 14.5: a clock and a low drone ----------
M["drone"](w(28) - 0.1, w(39) - w(28) + 1.0, [38, 45], 0.024, att=0.6, rel=1.0)
# (the clock ticks themselves are sound effects in the story)
# ---------- 3. the mic and the rule, 14.5 - 20.2: drone only under the host; a hit on "eliminated" ----------
M["drone"](w(39) - 0.2, w(51) - w(39) + 0.4, [38, 44, 50], 0.022, att=0.8, rel=1.2)
taiko(w(50) + 0.05, 0.24, 48); taiko(w(50) + 0.35, 0.14, 48)
# ---------- 4. the handshake, 20.2 - 22.8: a short warm turn ----------
for k, c in enumerate(["F", "C"]):
    chord_pad(w(51) + k * 1.25, 1.5, c, 0.016, att=0.15, rel=0.8, bright=0.7)
    for j, m in enumerate(CH[c][1:]): pluck(w(51) + k * 1.25 + j * 0.2, m + 12, 0.016, 0.8)
# ---------- 5. the flip and the betrayal, 22.8 - 31.6: drums, rising ----------
riser(w(56) - 0.9, 0.9, 0.03)
pulse(w(56) - 0.02, w(64) - 0.05, ["Dm", "Eb", "Dm", "A"], amp=0.95, drums=True, L=2)
pulse(w(64) - 0.05, w(82) - 0.1, ["Dm", "Bb", "Gm", "A"], amp=1.1, drums=True, L=2)
riser(w(82) - 1.2, 1.2, 0.04)
# ---------- 6. five seconds: a tight, dissonant hum under the heartbeat ----------
M["drone"](w(82) - 0.1, w(85) - w(82), [38, 39], 0.02, att=0.2, rel=0.3)   # (the heartbeat is a sound effect)
# ---------- 7. one name: a hit and a dark choir, 33.5 - 38.4 ----------
taiko(w(85) - 0.02, 0.3, 44); kick(w(85) - 0.02, 0.2)
choir(w(85), 3.6, "Dm", 0.03); M["drone"](w(85), 5.0, [26, 38], 0.03, att=0.1, rel=2.0)
taiko(w(100) - 0.02, 0.26, 46); choir(w(100), 2.0, "Bb", 0.03)
# ---------- 8. alone, 38.4 - end: slow chords and a few bell notes ----------
for k, c in enumerate(["Dm", "Bb", "Gm", "A", "Dm"]):
    t0 = w(101) - 0.1 + k * 2.2
    if t0 > END - 1: break
    chord_pad(t0, 2.6, c, 0.014, att=0.6, rel=1.4, bright=0.35); bass(t0, 2.2, ROOT[c] + 12, 0.03, rel=0.9)
for k, m in enumerate([74, 72, 69, 67, 65, 64, 62]): bell(w(101) + 0.4 + k * 1.15, m + 12, 0.02)
fin = w(127) + 0.2
chord_pad(fin, 2.6, "Dm", 0.016, att=0.05, rel=2.0, bright=0.3); bass(fin, 2.4, 26, 0.05, rel=1.5); taiko(fin, 0.16, 40)

o = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "audio", "music.wav")
stop = int((END - 0.1) * SR); fade0 = int((END - 1.8) * SR)
out[fade0:stop] *= np.linspace(1, 0, stop - fade0) ** 2; out[stop:] = 0
peak = np.abs(out).max(); y = out / peak * 0.8
with wave.open(o, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
print(f"wrote {o}: {len(y) / SR:.1f} s, peak was {peak:.2f}")
