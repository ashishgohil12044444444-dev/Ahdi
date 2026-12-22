"""Builds the narration of the grandma story from the picked Chatterbox takes (picks.json from pick_takes.py): trims each
take, levels it, adds a touch of a small bright room, and lays the lines on a timeline: a short breath between lines, a longer
one at the end of a paragraph, and extra room where a gag plays out (GAG below).
Writes audio/narration.wav (24 kHz mono), audio/lines.json and script.txt (for scripts/align.py).
usage: .venv/bin/python projects/grandma/make_voice.py <takes dir>"""
import json, os, re, sys, wave
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
tdir = sys.argv[1]
picks = json.load(open(os.path.join(tdir, "picks.json")))
SR = 24000
LEAD = 0.8
GAP, PARA = 0.32, 0.95          # between lines, and after the last line of a paragraph
GAG = {}                        # line id -> extra seconds after it, where the picture needs room (filled in while storyboarding)
if os.path.exists(os.path.join(here, "gags.json")): GAG.update(json.load(open(os.path.join(here, "gags.json"))))
rng = np.random.default_rng(5)

def read(p):
    with wave.open(p) as w:
        sr, ch, sw = w.getframerate(), w.getnchannels(), w.getsampwidth(); raw = w.readframes(w.getnframes())
    x = np.frombuffer(raw, np.int16 if sw == 2 else np.float32).astype(np.float32)
    if sw == 2: x /= 32768
    x = x.reshape(-1, ch).mean(1)
    if sr != SR: x = np.interp(np.arange(0, len(x) - 1, sr / SR), np.arange(len(x)), x).astype(np.float32)
    return x

def trim(x, margin=0.06):
    fr = int(0.01 * SR); e = np.array([np.sqrt((x[i:i + fr] ** 2).mean()) for i in range(0, len(x) - fr, fr)])
    on = np.where(e > e.max() * 0.04)[0]
    a, b = max(0, on[0] * fr - int(margin * SR)), min(len(x), (on[-1] + 1) * fr + int(margin * 1.5 * SR))
    y = x[a:b].copy(); n = int(0.01 * SR); y[:n] *= np.linspace(0, 1, n); y[-n:] *= np.linspace(1, 0, n); return y

def reverb(x, decay, wet):
    n = int(decay * 3 * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / decay); ir[: int(0.015 * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n; f = 1 << (L - 1).bit_length()
    w = np.fft.irfft(np.fft.rfft(x, f) * np.fft.rfft(ir, f), f)[:L]
    return np.pad(x, (0, n)) * (1 - wet) + w * wet * 0.7

def room(x):
    """a small bright room, barely there"""
    y = reverb(x, 0.22, 0.06)[: len(x) + int(0.25 * SR)]
    n = int(0.2 * SR); y[-n:] *= np.linspace(1, 0, n) ** 2; return y

rms = lambda x: float(np.sqrt((x[np.abs(x) > 1e-3] ** 2).mean()))
LINES = []
for raw in open(os.path.join(here, "voice_lines.txt"), encoding="utf-8"):
    raw = raw.strip()
    if raw and not raw.startswith("#"): lid, sp, _, _, text = raw.split("|", 4); LINES.append((lid, sp, text))
out, meta, t = [np.zeros(int(LEAD * SR), np.float32)], [], LEAD
for lid, sp, text in LINES:
    x = trim(read(picks[lid]))
    x = x * (0.12 / rms(x))
    x = room(x); x = x * (0.12 / rms(x))
    meta.append({"id": lid, "speaker": sp, "t0": round(t, 3), "t1": round(t + len(x) / SR, 3), "text": text})
    out.append(x.astype(np.float32)); t += len(x) / SR
    gap = (PARA if sp == "NARR_P" else GAP) + GAG.get(lid, 0.0)
    if gap: out.append(np.zeros(int(gap * SR), np.float32)); t += gap
y = np.concatenate(out)
# a soft peak limiter: plosives and the odd loud syllable are held to 2.8x the speaking level, so the mix (which raises the
# voice to -12 dB) never has to squash them
thr = 2.8 * rms(y); fr_ = int(0.004 * SR)
env = np.array([np.abs(y[max(0, i - fr_):i + fr_]).max() for i in range(0, len(y), fr_)])
g = np.minimum(1.0, thr / np.maximum(env, 1e-9)); g = np.minimum(g, np.minimum(np.r_[g[1:], 1.0], np.r_[1.0, g[:-1]]))
g = np.convolve(g, np.ones(3) / 3, mode="same"); y = y * np.interp(np.arange(len(y)), np.arange(len(g)) * fr_, g)
y = y / max(1e-6, np.abs(y).max()) * 0.89
os.makedirs(os.path.join(here, "audio"), exist_ok=True)
with wave.open(os.path.join(here, "audio", "narration.wav"), "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
json.dump(meta, open(os.path.join(here, "audio", "lines.json"), "w"), indent=1)
open(os.path.join(here, "script.txt"), "w").write(" ".join(re.sub(r"\.\.\.", " ", m["text"]) for m in meta) + "\n")
for m in meta: print(f'{m["id"]} {m["speaker"]:6s} {m["t0"]:6.2f}-{m["t1"]:6.2f}  {m["text"]}')
print(f"narration {len(y) / SR:.2f} s")
