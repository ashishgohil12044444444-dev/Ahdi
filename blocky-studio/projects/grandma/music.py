"""Music bed for "Grandma" (mono, 48 kHz): a warm, bouncy village groove under the training years, soft pads for the cellar and
the old photo, a driving build for the race and the rescue, and a bright ending.
usage: .venv/bin/python projects/grandma/music.py projects/grandma/audio/music.wav
The synths are those of projects/aetheris/p2/music.py (imported from there); sections follow the narration's lines."""
import importlib.util, json, os, sys, wave
import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
spec = importlib.util.spec_from_file_location("aem", os.path.join(HERE, "..", "aetheris", "p2", "music.py"))
src = open(spec.origin, encoding="utf-8").read()
src = src[: src.index("import json, os")]                    # the instruments only, not Aetheris' own score
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
LN = {l["id"]: l for l in json.load(open(os.path.join(HERE, "audio", "lines.json"), encoding="utf-8"))}
END = WJ["speech_end"] + 150 / 30
DUR = END + 0.2
M = {}
exec(compile(src.replace("DUR = 224.0", f"DUR = {DUR}"), spec.origin, "exec"), M)
SR, out, mf, add = M["SR"], M["out"], M["mf"], M["add"]
pad, pluck, bass, kick, snare, hat, swell, riser = (M[k] for k in ("pad", "pluck", "bass", "kick", "snare", "hat", "swell", "riser"))
L0 = lambda lid: LN[lid]["t0"]
L1 = lambda lid: LN[lid]["t1"]

BEAT = 0.5                                                   # 120 bpm, a bar is 2 s
CH = {"C": [60, 64, 67], "Am": [57, 60, 64], "F": [57, 60, 65], "G": [55, 59, 62], "Dm": [57, 62, 65], "E": [56, 59, 64], "Em": [55, 59, 64]}
ROOT = {"C": 36, "Am": 33, "F": 29, "G": 31, "Dm": 38, "E": 28, "Em": 28}

def blip(t0, m, amp=0.03, dur=0.16):                          # a short, round marimba-ish note
    n = int(dur * SR); t = np.arange(n) / SR; f = mf(m)
    add(t0 * SR, ((np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.02)) * np.exp(-t / 0.07) * amp).astype(np.float32))

def groove(t0, t1, prog, drums=True, lead=None, amp=1.0, half=False):
    """oom-pah bass on the beats, a plucked chord on the off-beats, hats in eighths, kick on 1 and 3, a soft snare on 2 and 4"""
    t, b = t0, 0
    while t < t1 - 0.01:
        c = prog[int((t - t0) // (4 * BEAT)) % len(prog)]
        if b % 2 == 0: bass(t, BEAT * 0.8, ROOT[c] + (12 if b % 4 == 0 else 19), 0.055 * amp, rel=0.08)
        if not half or b % 2 == 1:
            for m in CH[c]: pluck(t + BEAT / 2, m, 0.013 * amp, 0.35)
        if drums:
            if b % 4 in (0, 2): kick(t, 0.15 * amp)
            if b % 4 in (1, 3): snare(t, 0.045 * amp, 0.08)
            hat(t, 0.016 * amp); hat(t + BEAT / 2, 0.011 * amp)
        t += BEAT; b += 1
    if lead:                                                   # a little tune on the blips: [(beat, midi), ...] repeated every 2 bars
        t = t0
        while t < t1:
            for bb, m in lead:
                tt = t + bb * BEAT
                if tt < t1 and m: blip(tt, m + 12, 0.022 * amp)
            t += 8 * BEAT

def pads(t0, t1, prog, amp=0.015, bar=2.0, bright=0.4, low=True):
    k, t = 0, t0
    while t < t1 - 0.2:
        c = prog[k % len(prog)]; d = min(bar + 0.3, t1 - t + 0.6)
        for m in CH[c]: pad(t, d, m, amp, att=0.5, rel=1.2, bright=bright)
        if low: bass(t, bar * 0.9, ROOT[c] + 12, 0.03, rel=0.8)
        t += bar; k += 1

def drive(t0, t1, prog, amp=1.0):
    """the race and the rescue: eighth-note bass, kick on every beat, a snare on 2 and 4, no tune"""
    t, b = t0, 0
    while t < t1 - 0.01:
        c = prog[int((t - t0) // (4 * BEAT)) % len(prog)]
        for h in (0, 0.5): bass(t + h * BEAT, BEAT * 0.4, ROOT[c] + 12, 0.05 * amp, rel=0.05)
        kick(t, 0.15 * amp)
        if b % 2 == 1: snare(t, 0.05 * amp, 0.09)
        hat(t + BEAT / 2, 0.014 * amp)
        if b % 4 == 0:
            for m in CH[c]: pad(t, 4 * BEAT + 0.2, m, 0.009 * amp, att=0.1, rel=0.4, bright=0.6)
        t += BEAT; b += 1

TUNE = [(0, 72), (0.5, 74), (1, 76), (2, 79), (3, 76), (4, 77), (4.5, 76), (5, 74), (6, 72), (7, 67)]
TUNE2 = [(0, 76), (1, 74), (1.5, 72), (2, 74), (3, 79), (4, 81), (5, 79), (6, 76), (7, None)]
LULL = [(0, 72), (2, 76), (4, 74), (6, 67)]

# ---------- 1. the birth and the bunnies: a soft lullaby groove, no drums ----------
swell(0.0, 1.0, 0.025)
groove(0.6, L0("G014") - 0.2, ["F", "C", "Dm", "G"], drums=False, lead=LULL, amp=0.7, half=True)
# ---------- 2. the village, the well and the carp ----------
groove(L0("G014") - 0.2, L0("G027") - 0.2, ["C", "Am", "F", "G"], lead=TUNE, amp=0.9)
# ---------- 3. breakfast, the courtyard, the gas cylinder, the bread ----------
groove(L0("G027") - 0.2, L0("G045") - 0.2, ["F", "G", "C", "Am"], lead=TUNE2, amp=0.95)
# ---------- 4. the feast, the storm, the carts ----------
groove(L0("G045") - 0.2, L0("G058") - 0.2, ["C", "Am", "F", "G"], lead=TUNE, amp=0.95)
# ---------- 5. the well giant, school, the bus, the pros and the scale ----------
groove(L0("G058") - 0.2, L1("G077") + 0.6, ["Am", "F", "C", "G"], lead=TUNE2, amp=1.0)
# ---------- 6. the cellar: drums out, warm pads ----------
pads(L0("G078") - 0.3, L0("G085") - 0.3, ["F", "C", "Am", "G"], amp=0.015)
for k, m in enumerate([72, 76, 79, 77, 76, 74, 72, 67]): blip(L0("G078") + 0.4 + k * 1.6, m + 12, 0.012)
# ---------- 7. the contest: sporty ----------
swell(L0("G085") - 1.2, 1.0, 0.025)
groove(L0("G085") - 0.2, L0("G091") - 0.2, ["C", "G", "Am", "F"], lead=TUNE, amp=1.0)
# ---------- 8. the race, the rockslide, the rescue ----------
drive(L0("G091") - 0.1, L0("G093") + 0.6, ["Am", "F", "C", "G"], amp=0.9)
riser(L0("G093") + 0.4, 1.6, 0.04)
drive(L0("G094") - 0.1, L0("G098") - 0.1, ["Am", "Am", "F", "E"], amp=1.0)
riser(L0("G098") - 1.6, 1.5, 0.035)
for m in CH["C"] + [72, 76]: pad(L0("G098"), 4.0, m, 0.018, att=0.05, rel=2.4, bright=0.6)
bass(L0("G098"), 3.0, 36, 0.05, rel=1.5); kick(L0("G098"), 0.17)
# ---------- 9. how she breathed, the photo, the woods, the pinky: soft ----------
pads(L0("G099") - 0.2, L0("G106") - 0.3, ["Am", "F", "C", "G", "F", "C", "Dm", "G"], amp=0.014, bright=0.35)
for k, m in enumerate([72, 71, 69, 67, 69, 72, 74, 76]): blip(L0("G103") + k * 1.2, m + 12, 0.012)
# ---------- 10. the car, the well, grandpa: bright ending ----------
groove(L0("G106") - 0.2, END - 2.6, ["C", "G", "Am", "F"], lead=TUNE2, amp=1.0)
fin = END - 2.6
for m in CH["C"] + [72, 76]: pad(fin, 3.0, m, 0.02, att=0.02, rel=2.0, bright=0.6)
bass(fin, 2.4, 36, 0.06, rel=1.4); kick(fin, 0.18); blip(fin, 84, 0.03)

o = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "audio", "music.wav")
stop = int((END - 0.2) * SR); fade0 = int((END - 1.2) * SR)
out[fade0:stop] *= np.linspace(1, 0, stop - fade0) ** 2; out[stop:] = 0
peak = np.abs(out).max(); y = out / peak * 0.8
with wave.open(o, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
print(f"wrote {o}: {len(y) / SR:.1f} s, peak was {peak:.2f}")
