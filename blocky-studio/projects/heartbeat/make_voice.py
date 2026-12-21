"""Builds the Triple Zero narration from voice_lines.txt with the free Kokoro voice model (kokoro-onnx),
one voice per speaker, with effects for the System, Erebus and the big-hall speakers.
usage: python make_voice.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <out.wav>   (also writes lines.json next to out.wav)"""
import sys, json, os, numpy as np, soundfile as sf
from kokoro_onnx import Kokoro

here = os.path.dirname(os.path.abspath(__file__))
k = Kokoro(sys.argv[1], sys.argv[2]); out = sys.argv[3]
SR = 24000
VOICE = {  # speaker: (voice, speed, lang, effect, gain dB)
    "NARR": ("bm_george", 0.95, "en-gb", None, 0), "JAX": ("am_puck", 1.02, "en-us", None, 0),
    "BULLY1": ("af_sky", 1.1, "en-us", "street", -1), "BULLY2": ("am_echo", 1.12, "en-us", "street", -1),
    "DAD": ("am_onyx", 0.95, "en-us", None, 1), "GRANDPA": ("bm_daniel", 0.9, "en-gb", None, 0),
    "PUPPET": ("bm_lewis", 0.9, "en-gb", "mask", 0), "MOM": ("af_bella", 1.0, "en-us", None, 0),
    "SYSTEM": ("af_sarah", 1.02, "en-us", "robot", -1),
}
rng = np.random.default_rng(3)

def reverb(x, decay, wet):
    n = int(decay * 3 * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / decay); ir[: int(0.012 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n; f = 1 << (L - 1).bit_length()
    w = np.fft.irfft(np.fft.rfft(x, f) * np.fft.rfft(ir, f), f)[:L]
    y = np.pad(x, (0, n)); return y * (1 - wet) + w * wet * 0.6

def fx(x, kind):
    if kind == "robot":
        t = np.arange(len(x)) / SR
        y = 0.65 * x + 0.35 * x * np.sin(2 * np.pi * 95 * t)                   # metallic ring
        y = y - np.convolve(y, np.ones(24) / 24, mode="same")                    # thin it out (high-pass)
        d = int(0.011 * SR); y = y + 0.35 * np.pad(y, (d, 0))[: len(y)]         # short comb = robotic
        return reverb(y, 0.25, 0.15)
    if kind == "demon":
        f = 0.80; idx = np.arange(0, len(x) - 1, f)                              # pitch and pace down
        y = np.interp(idx, np.arange(len(x)), x)
        sub = np.interp(np.arange(0, len(y) - 1, 1.0), np.arange(len(y)), y)
        f2 = 0.5; i2 = np.arange(0, len(x) - 1, f2 * f); low = np.interp(i2, np.arange(len(x)), x)[: len(y)]
        low = np.pad(low, (0, len(y) - len(low)))
        y = y + 0.25 * np.convolve(low, np.ones(8) / 8, mode="same")            # a quiet octave-down shadow
        return reverb(y, 0.9, 0.35)
    if kind == "mask":
        y = np.convolve(x, np.ones(3) / 3, mode="same")                          # a little muffled behind the mask
        d = int(0.09 * SR); y = y + 0.22 * np.pad(y, (d, 0))[: len(y)]           # a faint slap-back echo
        return reverb(y, 0.6, 0.25)
    if kind == "street": return reverb(x, 0.3, 0.12)
    if kind == "hall": return reverb(x, 0.8, 0.3)
    if kind == "room": return reverb(x, 0.25, 0.2)
    return x

lines = []
for raw in open(os.path.join(here, "voice_lines.txt"), encoding="utf-8"):
    raw = raw.strip()
    if not raw or raw.startswith("#"): continue
    if raw == "---": lines.append(None); continue
    sp, text = raw.split("|", 1); lines.append((sp, text))

audio = [np.zeros(int(0.4 * SR))]; pos = len(audio[0]); meta = []; prev = None
for i, item in enumerate(lines):
    if item is None:
        audio.append(np.zeros(int(0.8 * SR))); pos += int(0.8 * SR); prev = None; continue
    sp, text = item; v, speed, lang, kind, gain = VOICE[sp]
    s, sr = k.create(text, voice=v, speed=speed, lang=lang); assert sr == SR
    s = np.asarray(s, np.float64)
    nz = np.where(np.abs(s) > 0.01)[0]; s = s[max(0, nz[0] - 240): nz[-1] + 1200] if len(nz) else s   # trim silence
    s = fx(s, kind)
    s *= (0.1 / np.sqrt((s[np.abs(s) > 0.005] ** 2).mean())) * 10 ** (gain / 20)                # level each line
    gap = 0.0 if prev is None else (0.28 if prev == sp else 0.42)
    audio.append(np.zeros(int(gap * SR))); pos += int(gap * SR)
    meta.append({"i": len(meta), "speaker": sp, "text": text, "t": round(pos / SR, 3), "end": round((pos + len(s)) / SR, 3)})
    audio.append(s); pos += len(s); prev = sp
    print(f"{meta[-1]['t']:7.2f} {sp:8s} {text[:60]}", flush=True)
audio.append(np.zeros(int(0.5 * SR)))
y = np.concatenate(audio); y *= 0.5 / np.abs(y).max()
sf.write(out, y.astype(np.float32), SR, subtype="PCM_16")
json.dump(meta, open(os.path.join(os.path.dirname(out), "lines.json"), "w"), indent=1)
print(f"wrote {out}: {len(y) / SR:.1f} s, {len(meta)} lines")
