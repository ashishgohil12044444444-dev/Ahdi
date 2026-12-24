"""Music bed for "I Chose the Poorest One" (mono, 48 kHz): a music box in C over a soft pad. Bright and a little showy for
Choosing Day, thin and sad for the man in the corner, nearly silent under the laugh, a warm swell when I take his hand, a single
note for each "One" in his house, a shimmer when the toy room opens, almost nothing under his line, the music box again for the
shoes, and the whole theme, slow, for the ending.
usage: .venv/bin/python projects/parents/music.py projects/parents/audio/music.wav
The synths are those of projects/aetheris/p2/music.py (imported from there)."""
import importlib.util, json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("aem", os.path.join(HERE, "..", "aetheris", "p2", "music.py"))
src = open(spec.origin, encoding="utf-8").read()
src = src[: src.index("import json, os")]                    # the instruments only, not Aetheris' own score
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
END = WJ["speech_end"] + 70 / 30
DUR = END + 0.3
M = {}
exec(compile(src.replace("DUR = 224.0", f"DUR = {DUR}"), spec.origin, "exec"), M)
SR, out, mf, add = M["SR"], M["out"], M["mf"], M["add"]
pad, pluck, bass, kick, hat, swell, riser, drone = (M[k] for k in ("pad", "pluck", "bass", "kick", "hat", "swell", "riser", "drone"))
w = lambda i: W[i]["t"]

CH = {"C": [48, 55, 60, 64], "G": [43, 55, 59, 62], "Am": [45, 57, 60, 64], "F": [41, 57, 60, 65], "Em": [40, 55, 59, 64],
      "Dm": [50, 57, 62, 65], "Fmaj7": [41, 57, 64, 65], "G/B": [47, 55, 59, 62], "Csus": [48, 55, 60, 65]}
ROOT = {"C": 36, "G": 31, "Am": 33, "F": 29, "Em": 28, "Dm": 38, "Fmaj7": 29, "G/B": 35, "Csus": 36}
def chord_pad(t0, dur, name, amp=0.012, **kw):
    for m in CH[name]: pad(t0, dur, m, amp, **kw)
def box(t0, m, amp=0.02, dur=1.8):
    """a music-box tine: a bright sine with a quick metallic overtone"""
    n = int(dur * SR); t = np.arange(n) / SR; f = mf(m)
    y = np.sin(2 * np.pi * f * t) + 0.45 * np.sin(2 * np.pi * 4.07 * f * t) * np.exp(-t / 0.08) + 0.2 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.4)
    add(t0 * SR, (y * np.exp(-t / 0.65) * np.minimum(1, t / 0.002) * amp).astype(np.float32))
def bell(t0, m, amp=0.02, dur=2.4):
    n = int(dur * SR); t = np.arange(n) / SR; f = mf(m)
    y = np.sin(2 * np.pi * f * t) + 0.3 * np.sin(2 * np.pi * 2 * f * t) * np.exp(-t / 0.3) + 0.12 * np.sin(2 * np.pi * 3.01 * f * t) * np.exp(-t / 0.15)
    add(t0 * SR, (y * np.exp(-t / 1.0) * amp).astype(np.float32))

MEL = [76, 79, 77, 76, 74, 72, 74, 76, 72, 69, 71, 72, 67, 69, 71, 72]       # the theme, one note per beat
def music_box(t0, t1, prog, beat=0.55, amp=1.0, melody=True, L=4, drums=False):
    t, b = t0, 0
    while t < t1 - 0.01:
        c = prog[int((t - t0) // (L * beat)) % len(prog)]
        if b % L == 0:
            chord_pad(t, L * beat + 0.4, c, 0.011 * amp, att=0.25, rel=0.8, bright=0.55)
            bass(t, L * beat * 0.9, ROOT[c] + 12, 0.028 * amp, rel=0.4)
        box(t + beat / 2, CH[c][1 + (b % 3)] + 12, 0.008 * amp)
        if melody: box(t, MEL[b % len(MEL)], 0.017 * amp)
        if drums:
            if b % 2 == 0: kick(t, 0.07 * amp)
            hat(t + beat / 2, 0.008 * amp)
        t += beat; b += 1

# ---------- 1. the world and Choosing Day, 0 - 9.5: the music box, festive ----------
swell(0.0, 1.0, 0.02)
music_box(0.55, w(28) - 0.05, ["C", "G", "Am", "F"], amp=0.85)
# ---------- 2. the rich ones, 9.5 - 13.7: brighter, a light beat, a flourish on each prize ----------
music_box(w(28) - 0.05, w(40) - 0.2, ["F", "G", "C", "C"], amp=0.95, L=2, drums=True)
for k, m in enumerate([72, 76, 79, 84]): box(w(33) + k * 0.07, m, 0.014)
for k, m in enumerate([72, 76, 79, 84]): box(w(39) + k * 0.07, m, 0.014)
# ---------- 3. the man in the corner, 13.7 - 20.4: the beat stops; a sad pad, single notes ----------
for k, c in enumerate(["Am", "F", "C", "G"]):
    t0 = w(40) - 0.15 + k * 1.65
    chord_pad(t0, 2.1, c, 0.013, att=0.5, rel=1.0, bright=0.4); bass(t0, 1.8, ROOT[c] + 12, 0.022, rel=0.8)
for t0, m in [(w(46), 69), (w(51), 72), (w(55), 71), (w(57), 69), (w(59), 64)]: bell(t0, m + 12, 0.013)
# ---------- 4. the laugh and "He can't even buy you shoes!", 20.4 - 23.4: only a low drone ----------
drone(w(60) - 0.1, w(70) - w(60) + 0.3, [33, 40], 0.014, att=0.3, rel=0.8)
# ---------- 5. I walk past them and take his hand, 24.0 - 27.6: a slow rise to a warm chord ----------
for k, c in enumerate(["F", "G"]):
    chord_pad(w(70) - 0.05 + k * 1.0, 1.3, c, 0.011 + k * 0.003, att=0.35, rel=0.6, bright=0.5)
swell(w(76) - 0.8, 0.8, 0.012)
chord_pad(w(78), 2.4, "C", 0.02, att=0.12, rel=1.4, bright=0.6); bass(w(78), 2.2, 36, 0.04, rel=1.2)
for k, m in enumerate([72, 76, 79, 84]): box(w(78) + 0.12 + k * 0.16, m, 0.016)
# ---------- 6. his house, 27.6 - 31.5: quiet; one note on each "One" ----------
chord_pad(w(80) - 0.1, 3.0, "Am", 0.009, att=0.6, rel=1.0, bright=0.35)
for i, m in [(84, 76), (86, 74), (88, 72)]: box(w(i) - 0.02, m, 0.022)
chord_pad(w(88) + 0.2, 1.5, "F", 0.008, att=0.4, rel=0.8, bright=0.3)
# ---------- 7. the door, 31.5 - 34: held breath; the toy room, 34 - 39.8: a shimmer and the theme, soft ----------
drone(w(90) - 0.1, 2.2, [41, 48], 0.012, att=0.4, rel=0.6)
riser(w(95) - 1.2, 1.2, 0.012)
chord_pad(w(95) - 0.05, 2.2, "Fmaj7", 0.018, att=0.1, rel=1.2, bright=0.7); bass(w(95) - 0.05, 2.0, 41, 0.03, rel=1.0)
for k in range(14): box(w(95) + k * 0.085, [84, 88, 91, 93, 96][k % 5], 0.009 * (1 - k / 18))
music_box(w(96) - 0.02, w(108) - 0.2, ["C", "G/B", "Am", "F"], beat=0.6, amp=0.75)
# ---------- 8. "Just in case... someone ever chose me.", 40.4 - 44.2: a held pad, nothing else ----------
chord_pad(w(108) - 0.2, 2.2, "Am", 0.009, att=0.8, rel=1.0, bright=0.3)
chord_pad(w(111) - 0.2, 2.8, "F", 0.009, att=0.8, rel=1.2, bright=0.3)
bell(w(114) + 0.3, 76, 0.012)
# ---------- 9. the shoes, 45 - 52.6: the music box back, then a warm turn on "perfectly" ----------
music_box(w(115) - 0.05, w(129) - 0.05, ["F", "G", "Em", "Am"], beat=0.6, amp=0.8)
music_box(w(129) - 0.05, w(134) + 0.1, ["F", "G"], beat=0.6, amp=0.9, L=2)
chord_pad(w(134), 2.0, "C", 0.018, att=0.1, rel=1.2, bright=0.6); bass(w(134), 1.8, 36, 0.035, rel=1.0)
for k, m in enumerate([79, 84, 88]): box(w(134) + 0.1 + k * 0.15, m, 0.016)
# ---------- 10. the richest parent, 52.9 - end: the theme, slow, on bells; a last chord ----------
for k, c in enumerate(["F", "C", "G/B", "Am", "F", "G"]):
    t0 = w(135) - 0.4 + k * 1.2
    chord_pad(t0, 1.6, c, 0.014, att=0.3, rel=0.9, bright=0.5); bass(t0, 1.4, ROOT[c] + 12, 0.03, rel=0.7)
for k, m in enumerate([76, 79, 77, 76, 74, 72, 74, 76, 72]): bell(w(135) - 0.4 + k * 0.6, m, 0.014)
fin = w(152) - 0.05
chord_pad(fin, 4.0, "C", 0.018, att=0.4, rel=2.4, bright=0.45); bass(fin, 3.6, 36, 0.04, rel=2.0)
for k, m in enumerate([72, 76, 79, 84]): box(fin + 0.3 + k * 0.45, m, 0.015, dur=2.6)

o = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "audio", "music.wav")
stop = int((END - 0.1) * SR); fade0 = int((END - 2.0) * SR)
out[fade0:stop] *= np.linspace(1, 0, stop - fade0) ** 2; out[stop:] = 0
peak = np.abs(out).max(); y = out / peak * 0.8
with wave.open(o, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
print(f"wrote {o}: {len(y) / SR:.1f} s, peak was {peak:.2f}")
