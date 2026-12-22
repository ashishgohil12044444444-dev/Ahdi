"""Music bed for "Everybody Falls in This World!" (mono, 48 kHz): a light, bouncy comedy groove that stops dead for every fall,
goes soft and slow for the realization, and comes back bright for the ending.
usage: .venv/bin/python projects/falls/music.py projects/falls/audio/music.wav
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
SR, out, mf, add = M["SR"], M["out"], M["mf"], M["add"]
pad, pluck, bass, kick, snare, hat, swell, riser = (M[k] for k in ("pad", "pluck", "bass", "kick", "snare", "hat", "swell", "riser"))
w = lambda i: W[i]["t"]

BEAT = 0.5                                                   # 120 bpm, a bar is 2 s
CH = {"C": [60, 64, 67], "Am": [57, 60, 64], "F": [57, 60, 65], "G": [55, 59, 62], "Dm": [57, 62, 65], "E": [56, 59, 64]}
ROOT = {"C": 36, "Am": 33, "F": 29, "G": 31, "Dm": 38, "E": 28}
BREAKS = []                                                  # (t0, t1): the band stops dead (a fall)

def tone(t0, dur, f0, f1, amp, harm=((1, 1.0), (2, 0.3))):
    """a gliding whistle: f0 -> f1 (Hz) over dur, soft ends"""
    n = int(dur * SR); t = np.arange(n) / SR; f = f0 * (f1 / f0) ** (t / dur); ph = 2 * np.pi * np.cumsum(f) / SR
    env = np.clip(t / 0.02, 0, 1) * np.clip((dur - t) / 0.06, 0, 1)
    add(t0 * SR, (sum(a * np.sin(r * ph) for r, a in harm) * env * amp).astype(np.float32))
def slide_down(t0, dur=0.55, amp=0.05): tone(t0, dur, 1500, 260, amp)
def slide_up(t0, dur=0.35, amp=0.045): tone(t0, dur, 380, 1400, amp)
def blip(t0, m, amp=0.03, dur=0.16):                          # a short, round marimba-ish note
    n = int(dur * SR); t = np.arange(n) / SR; f = mf(m)
    add(t0 * SR, ((np.sin(2 * np.pi * f * t) + 0.25 * np.sin(2 * np.pi * 4 * f * t) * np.exp(-t / 0.02)) * np.exp(-t / 0.07) * amp).astype(np.float32))
def snap(t0, amp=0.05):                                       # a finger snap
    n = int(0.06 * SR); t = np.arange(n) / SR; x = np.random.default_rng(int(t0 * 100)).standard_normal(n)
    x = np.diff(np.concatenate([[0], x])) * np.exp(-t / 0.012); add(t0 * SR, (x * amp).astype(np.float32))

def groove(t0, t1, prog, drums=True, lead=None, amp=1.0, snaps=False):
    """oom-pah bass on the beats, a plucked chord on the off-beats, hats in eighths, kick on 1 and 3, a soft snare on 2 and 4"""
    t, b = t0, 0
    while t < t1 - 0.01:
        if not any(a <= t < z for a, z in BREAKS):
            c = prog[int((t - t0) // (4 * BEAT)) % len(prog)]
            if b % 2 == 0: bass(t, BEAT * 0.8, ROOT[c] + (12 if b % 4 == 0 else 19), 0.06 * amp, rel=0.08)
            for m in CH[c]: pluck(t + BEAT / 2, m, 0.014 * amp, 0.35)
            if drums:
                if b % 4 in (0, 2): kick(t, 0.16 * amp)
                if b % 4 in (1, 3): snare(t, 0.05 * amp, 0.08)
                hat(t, 0.018 * amp); hat(t + BEAT / 2, 0.012 * amp)
            if snaps and b % 4 in (1, 3): snap(t, 0.04 * amp)
        t += BEAT; b += 1
    if lead:                                                   # a little tune on the blips: [(beat, midi), ...] repeated
        t, k = t0, 0
        while t < t1:
            for bb, m in lead:
                tt = t + bb * BEAT
                if tt < t1 and not any(a <= tt < z for a, z in BREAKS) and m: blip(tt, m + 12, 0.024 * amp)
            t += 8 * BEAT

TUNE = [(0, 72), (0.5, 74), (1, 76), (2, 79), (3, 76), (4, 77), (4.5, 76), (5, 74), (6, 72), (7, 67)]
TUNE2 = [(0, 76), (1, 74), (1.5, 72), (2, 74), (3, 79), (4, 81), (5, 79), (6, 76), (7, None)]

# the falls: each one stops the band for a moment, with a cartoon slide
pit, bonk, tip, slip, crash = 5.62, 9.15, 13.5 + 41 / 30, 18.9 + 10 / 30, 27.05
BREAKS += [(pit - 0.05, pit + 0.55), (bonk - 0.02, bonk + 0.6), (tip, tip + 0.5), (slip, slip + 0.55), (crash - 0.02, crash + 0.8)]
slide_down(pit - 0.32, 0.5); slide_up(slip - 0.05, 0.3); slide_down(slip + 0.22, 0.35, 0.03); slide_down(tip + 0.02, 0.45, 0.035)
riser(crash - 1.1, 1.1, 0.04)

# ---------- 1. the street, 0 - 12.25 ----------
swell(0.0, 1.0, 0.03)
groove(1.0, 12.25, ["C", "Am", "F", "G"], lead=TUNE)
# ---------- 2. at home: lighter, no kick, 12.25 - 21.3 ----------
groove(12.25, 21.3, ["F", "G", "C", "Am"], drums=False, lead=TUNE2, amp=0.85)
# ---------- 3. nobody gets a break / the obby, 21.3 - 30.9 ----------
groove(21.3, 30.9, ["C", "Am", "F", "G"], lead=TUNE)
# ---------- 4. "Me?": a swagger, bass and snaps, 30.9 - 36.1 ----------
groove(w(36) - 0.1, w(43) - 0.3, ["F", "G", "Am", "G"], drums=False, snaps=True, amp=0.9)
# ---------- 5. the realization: drums out, slow pads, 36.1 - 43 ----------
for k, c in enumerate(["Am", "F", "C", "G"]):
    t0 = w(43) - 0.2 + k * 1.75
    for m in CH[c]: pad(t0, 1.9, m, 0.016, att=0.5, rel=1.2, bright=0.4)
    bass(t0, 1.7, ROOT[c] + 12, 0.035, rel=0.8)
for k, m in enumerate([72, 71, 69, 67, 69, 72, 74]): blip(w(43) + 0.2 + k * 0.95, m + 12, 0.016)
swell(w(56) - 1.0, 1.0, 0.03)
# ---------- 6. the ending, bright, 43 - end ----------
groove(w(56) - 0.05, w(70) + 1.4, ["C", "G", "Am", "F"], lead=TUNE2)
fin = w(70) + 1.45
for m in CH["C"] + [72, 76]: pad(fin, 3.0, m, 0.02, att=0.02, rel=2.2, bright=0.6)
bass(fin, 2.5, 36, 0.06, rel=1.5); kick(fin, 0.18); blip(fin, 84, 0.03)

o = sys.argv[1] if len(sys.argv) > 1 else os.path.join(HERE, "audio", "music.wav")
stop = int((END - 0.4) * SR); fade0 = int((END - 2.4) * SR)
out[fade0:stop] *= np.linspace(1, 0, stop - fade0) ** 2; out[stop:] = 0
peak = np.abs(out).max(); y = out / peak * 0.8
with wave.open(o, "wb") as f:
    f.setnchannels(1); f.setsampwidth(2); f.setframerate(SR); f.writeframes((y * 32767).astype(np.int16).tobytes())
print(f"wrote {o}: {len(y) / SR:.1f} s, peak was {peak:.2f}")
