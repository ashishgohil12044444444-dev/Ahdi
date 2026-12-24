"""Builds the narration of "The Star" from the picked Chatterbox takes (picks.json from pick_takes.py): trims each take, levels
the narrator's lines, turns the SERVER line into the red Star's voice (lower, slower, doubled an octave down, a little
grit, a long dark reverb), and lays the lines on a timeline with the pauses below. Writes audio/narration.wav (24 kHz mono),
audio/lines.json and script.txt (for scripts/align.py). usage: .venv/bin/python projects/star/make_voice.py <takes dir>"""
import json, os, re, sys, wave
import numpy as np

here = os.path.dirname(os.path.abspath(__file__))
tdir = sys.argv[1]
picks = json.load(open(os.path.join(tdir, "picks.json")))
SR = 24000
LEAD = 5.0                       # the cold open plays before the first word
# the pauses are the picture's beats: the Star appearing, the dodge, the win, a week of wins and night falling, the screen
# turning, the boy standing up, the dark, the chair turning
PAUSE = {"L01": 0.9, "L02": 1.6, "L03": 1.2, "L04": 1.3, "L05": 4.6, "L06": 1.2, "L07": 1.6, "L08": 1.0, "L09": 2.4, "L10": 1.4, "L11": 2.4, "L12": 0.0}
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

def server(x):
    """the red Star speaking: pitched and slowed down, an octave-down shadow, grit, a dark room"""
    k = 0.84; y = np.interp(np.arange(0, len(x) - 1, k), np.arange(len(x)), x)
    low = np.interp(np.arange(0, len(x) - 1, k * 0.5), np.arange(len(x)), x)[: len(y)]; low = np.pad(low, (0, len(y) - len(low)))
    low = np.convolve(low, np.ones(10) / 10, mode="same")
    y = y + 0.32 * low
    y = np.tanh(y * 2.2) / 2.2 * 1.6
    t = np.arange(len(y)) / SR; y = y * (0.88 + 0.12 * np.sin(2 * np.pi * 31 * t))
    d = int(0.023 * SR); y = y + 0.3 * np.pad(y, (d, 0))[: len(y)]
    y = reverb(y, 1.1, 0.4)
    # keep about half a second of the reverb's tail, not all three seconds of it, so the next line is timed from what is heard
    fr = int(0.01 * SR); e = np.array([np.sqrt((y[i:i + fr] ** 2).mean()) for i in range(0, len(y) - fr, fr)])
    end = min(len(y), (np.where(e > e.max() * 0.1)[0][-1] + 1) * fr + int(0.6 * SR)); y = y[:end].copy()
    n = int(0.4 * SR); y[-n:] *= np.linspace(1, 0, n) ** 2; return y

rms = lambda x: float(np.sqrt((x[np.abs(x) > 1e-3] ** 2).mean()))
LINES = []
for raw in open(os.path.join(here, "voice_lines.txt"), encoding="utf-8"):
    raw = raw.strip()
    if raw and not raw.startswith("#"): lid, sp, _, _, text = raw.split("|", 4); LINES.append((lid, sp, text))
out, meta, t = [np.zeros(int(LEAD * SR), np.float32)], [], LEAD
for lid, sp, text in LINES:
    x = trim(read(picks[lid]))
    x = x * (0.12 / rms(x))
    if sp == "SERVER": x = server(x); x = x * (0.12 / rms(x))
    meta.append({"id": lid, "speaker": sp, "t0": round(t, 3), "t1": round(t + len(x) / SR, 3), "text": text})
    out.append(x.astype(np.float32)); t += len(x) / SR
    gap = PAUSE[lid]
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
