"""Speaks the laughs of "Triple Zero" with Kokoro and writes them into sfx/ as 48 kHz mono wavs.
usage: <kokoro python> projects/heartbeat/make_laughs.py <kokoro-v1.0.onnx> <voices-v1.0.bin>   (from the studio folder)"""
import sys, os, json, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro
k = Kokoro(sys.argv[1], sys.argv[2]); SR = 24000; rng = np.random.default_rng(5)
def say(text, voice, speed=1.0, lang="en-us"):
    a, sr = k.create(text, voice=voice, speed=speed, lang=lang); return np.asarray(a, np.float64)
def pitch(x, f):                                    # resample: higher and faster (f > 1)
    idx = np.arange(0, len(x) - 1, f); return np.interp(idx, np.arange(len(x)), x)
def reverb(x, decay, wet):
    n = int(decay * 3 * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / decay); ir[: int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n; f = 1 << (L - 1).bit_length(); w = np.fft.irfft(np.fft.rfft(x, f) * np.fft.rfft(ir, f), f)[:L]
    return np.pad(x, (0, n)) * (1 - wet) + w * wet * 0.6
def mix(parts):
    L = max(len(p) + int(o * SR) for p, o, g in parts); y = np.zeros(L)
    for p, o, g in parts: i = int(o * SR); y[i:i + len(p)] += p * 10 ** (g / 20)
    return y
def out(name, x):
    x = x / (np.abs(x).max() + 1e-9) * 0.9
    x48 = np.interp(np.arange(0, len(x) - 1, 0.5), np.arange(len(x)), x)
    sf.write(os.path.join("sfx", name + ".wav"), (np.clip(x48, -1, 1) * 32767).astype(np.int16), 48000, subtype="PCM_16")
    print(name, round(len(x48) / 48000, 2), "s")
evil = say("Ha ha ha ha ha!", "bm_lewis", 0.85, "en-gb")
evil = np.convolve(evil, np.ones(3) / 3, mode="same"); d = int(0.09 * SR); evil = evil + 0.22 * np.pad(evil, (d, 0))[: len(evil)]
out("evil_laugh", reverb(evil, 0.7, 0.3))
g1 = pitch(say("Hee hee hee hee!", "af_sky", 1.1), 1.35); g2 = pitch(say("Ha ha!", "af_nicole", 1.1), 1.3)
out("baby_giggle", reverb(mix([(g1, 0, 0), (g2, 0.9, -3)]), 0.3, 0.15))
fam = mix([(say("Ha ha ha ha!", "am_onyx", 0.95), 0.0, 0), (say("Ha ha ha!", "af_bella", 1.05), 0.15, -2), (say("Ha ha ha ha!", "am_puck", 1.05), 0.3, -3),
           (say("Heh heh heh!", "bm_daniel", 0.9, "en-gb"), 0.2, -4), (pitch(say("Hee hee hee!", "af_sky", 1.1), 1.35), 0.5, -4)])
out("family_laugh", reverb(fam, 0.35, 0.18))
cred = json.load(open("sfx/credits.json", encoding="utf-8"))
for n in ("evil_laugh", "baby_giggle", "family_laugh"): cred[n] = {"title": n, "creator": "spoken by Kokoro (projects/heartbeat/make_laughs.py)", "licence": "original", "source": "synth", "kind": "oneshot"}
json.dump(cred, open("sfx/credits.json", "w", encoding="utf-8"), indent=1)
