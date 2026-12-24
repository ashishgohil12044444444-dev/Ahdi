"""Music bed for "Unseen" (mono, 48 kHz): a slow, melancholic piano-and-drone score that thins out as he fades.
usage: .venv/bin/python projects/unseen/music.py projects/unseen/audio/music.wav
The synths are those of projects/aetheris/p2/music.py (imported from there)."""
import importlib.util, json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("aem", os.path.join(HERE, "..", "aetheris", "p2", "music.py"))
src = open(spec.origin, encoding="utf-8").read()
src = src[: src.index("import json, os")]                    # the instruments only, not Aetheris' own score
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
END = WJ["speech_end"] + 150 / 30
DUR = END + 0.2
M = {}
exec(compile(src.replace("DUR = 224.0", f"DUR = {DUR}"), spec.origin, "exec"), M)
SR, N, out, rng, mf = M["SR"], M["N"], M["out"], M["rng"], M["mf"]
pad, pluck, bass, swell, drone = (M[k] for k in ("pad", "pluck", "bass", "swell", "drone"))
w = lambda i: W[i]["t"]

# A minor, slow: Am - F - C - G, and the darker Dm - E in the middle
CH = {"Am": [57, 60, 64], "F": [53, 57, 60], "C": [52, 55, 60], "G": [50, 55, 59], "Dm": [50, 53, 57], "E": [52, 56, 59], "Em": [52, 55, 59]}
ROOT = {"Am": 33, "F": 29, "C": 36, "G": 31, "Dm": 38, "E": 28, "Em": 28}

def piano(t0, m, amp=0.03, dec=2.2):
    """a soft felt piano note: a few harmonics, a quick attack, a long decay"""
    d = int((dec * 2.2) * SR); t = np.arange(d) / SR; f = mf(m)
    wv = sum(a * np.sin(2 * np.pi * f * r * t * (1 + 0.0004 * r)) * np.exp(-t / (dec / r ** 0.6)) for r, a in ((1, 1.0), (2, 0.42), (3, 0.16), (4, 0.08), (5, 0.04)))
    env = np.clip(t / 0.006, 0, 1)
    M["add"](t0 * SR, (wv * env * amp).astype(np.float32))
def chord(t0, dur, name, amp=0.03, bright=0.35):
    for m in CH[name]: pad(t0, dur, m, amp, att=1.2, rel=1.8, bright=bright)
    bass(t0, dur, ROOT[name] + 12, amp * 0.9, rel=1.2)
def figure(t0, t1, names, step=0.62, amp=0.022, L=4.96, up=12):
    """a slow broken-chord piano figure"""
    t, k = t0, 0
    while t < t1:
        c = names[int((t - t0) // L) % len(names)]; ns = CH[c] + [CH[c][1] + 12]
        piano(t, ns[[0, 2, 1, 3, 2, 1][k % 6]] + up, amp); t += step; k += 1

# ---------- 1. the cold open, 0 - 5.6: a held breath, one low note ----------
drone(0.0, 6.0, [33, 40], 0.05, att=1.6, rel=0.4, beat=0.25)
piano(1.85, 69, 0.03, 3.0); piano(3.62, 64, 0.025, 3.0)
swell(3.6, 1.9, 0.05)
# the door slams at 5.5: everything stops; the title over black: one far chord
cut = 5.55
piano(6.0, 57, 0.03, 3.4); piano(6.0, 64, 0.02, 3.4); pad(6.0, 2.4, 76, 0.008, att=0.8, rel=1.5, bright=0.2)

# ---------- 2. the concourse, 8.4 - 21: the slow figure begins ----------
names = ["Am", "F", "C", "G"]
for k, c in enumerate(names * 2):
    t0 = 8.4 + k * 3.1
    if t0 > 20.4: break
    chord(t0, 3.1, c, 0.018)
figure(8.4, 20.6, names, 0.62, 0.02, 3.1)

# ---------- 3. the platform at night: the bench, her fear, his memory, 21 - 38.6 ----------
for k, c in enumerate(["Am", "F", "Dm", "E", "Am", "F", "C", "E"]):
    chord(21.0 + k * 2.2, 2.3, c, 0.02)
figure(21.0, 31.4, ["Am", "F", "Dm", "E"], 0.55, 0.02, 2.2)
for k, m in enumerate([76, 74, 72, 71]): piano(w(69) + k * 0.7, m, 0.016, 2.4)         # "in her fear": the line falls
drone(w(69), 3.4, [40, 47], 0.03, att=0.5, rel=1.2, beat=0.6)
# "in his memories": warmer, a major chord
chord(w(78), 3.8, "C", 0.022, 0.5); figure(w(78), w(78) + 3.6, ["C", "G"], 0.45, 0.018, 1.8, 24)

# ---------- 4. the footbridge, 38.6 - 54.4: three people, the question ----------
for k, c in enumerate(["F", "C", "G", "Am", "F", "E"]):
    chord(38.6 + k * 2.6, 2.7, c, 0.02)
figure(38.6, 49.0, ["F", "C", "G", "Am"], 0.65, 0.018, 2.6)
drone(49.2, 5.4, [33, 45], 0.045, att=1.2, rel=1.0, beat=0.3)
for k, m in enumerate([69, 72, 76, 74]): piano(49.5 + k * 1.15, m, 0.018, 3.0)

# ---------- 5. the glass, 54.4 - 65.7: almost nothing, a high thin tone ----------
pad(54.4, 11.0, 88, 0.004, att=2.0, rel=1.5, bright=0.1)
drone(54.4, 11.3, [33], 0.04, att=1.0, rel=1.0, beat=0.2)
for k, m in enumerate([64, None, 60, 59, None, 57]):
    if m is not None: piano(55.0 + k * 1.6, m + 12, 0.014, 3.2)

# ---------- 6. the platform edge, 65.7 - 71.4: wind only (no music) ----------

# ---------- 7. the crowd thins, 71.4 - 82.3: the figure comes back, sparser and sparser ----------
for k, c in enumerate(["Am", "F", "C", "G"]):
    chord(71.4 + k * 2.4, 2.5, c, 0.016 - k * 0.003)
t, k, gap = 71.5, 0, 0.6
while t < 81.6:
    c = ["Am", "F", "C", "G"][min(3, int((t - 71.4) // 2.4))]; ns = CH[c] + [CH[c][1] + 12]
    piano(t, ns[[0, 2, 1, 3][k % 4]] + 12, 0.018 * max(0.3, 1 - (t - 71.5) / 12)); t += gap; gap *= 1.09; k += 1

# ---------- 8. the edges go, 82.3 - end: one drone, a last broken figure ----------
drone(82.3, 15.5, [33, 40, 45], 0.05, att=2.5, rel=2.0, beat=0.35)
for k, m in enumerate([69, 72, 71, 67, None, 69, 64]):
    if m is not None: piano(86.9 + k * 0.95, m, 0.016, 3.0)
piano(w(209), 57, 0.022, 3.4); piano(w(209), 64, 0.016, 3.4)                         # "you are their thought"
for k, m in enumerate([69, 64, 60]): piano(w(213) + k * 1.3, m, 0.016 - k * 0.003, 3.6)
swell(w(219), 1.6, 0.03)

# the slam at the cut: a short gap of silence
c0 = int(cut * SR); c1 = int(5.95 * SR)
out[c0 - int(0.01 * SR):c0] *= np.linspace(1, 0, int(0.01 * SR)); out[c0:c1] = 0
# the final fade: silence under the black and the lock click
end = int((WJ["speech_end"] + 1.4) * SR); stop = int((WJ["speech_end"] + 3.0) * SR)
out[end:stop] *= np.linspace(1, 0, stop - end) ** 2; out[stop:] = 0

o = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "audio", "music.wav")
peak = np.abs(out).max(); y = out / peak * 0.8
with wave.open(o, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
print(f"wrote {o}: {len(y) / SR:.1f} s, peak was {peak:.2f}")
