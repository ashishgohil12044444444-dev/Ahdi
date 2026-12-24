"""Picks the best Chatterbox take of every line: transcribes each take (faster-whisper), scores it by how well the words match
the script, how long any silence inside it lasts (a stumble or a glitch) and how far its pace is from the other takes, then
writes picks.json {line id: take path, ...} next to the takes. usage: .venv/bin/python projects/star/pick_takes.py <takes dir>"""
import glob, json, os, re, sys
import wave
import numpy as np
from faster_whisper import WhisperModel

here = os.path.dirname(os.path.abspath(__file__))
tdir = sys.argv[1]
LINES = {}
for raw in open(os.path.join(here, "voice_lines.txt"), encoding="utf-8"):
    raw = raw.strip()
    if raw and not raw.startswith("#"):
        lid, sp, ex, cfg, text = raw.split("|", 4)
        if sp == "NARR": LINES[lid] = text
norm = lambda s: re.sub(r"[^a-z0-9 ]", "", s.lower().replace("-", " ")).split()

def wer(ref, hyp):
    d = np.zeros((len(ref) + 1, len(hyp) + 1), int); d[:, 0] = range(len(ref) + 1); d[0, :] = range(len(hyp) + 1)
    for i in range(1, len(ref) + 1):
        for j in range(1, len(hyp) + 1):
            d[i, j] = min(d[i - 1, j] + 1, d[i, j - 1] + 1, d[i - 1, j - 1] + (ref[i - 1] != hyp[j - 1]))
    return d[-1, -1] / max(1, len(ref))

def gaps(x, sr):
    """longest silence inside the speech (s), and speech start/end"""
    fr = int(0.02 * sr); e = np.array([np.sqrt((x[i:i + fr] ** 2).mean()) for i in range(0, len(x) - fr, fr)])
    on = np.where(e > max(e.max() * 0.06, 1e-3))[0]
    if len(on) == 0: return 9, 0, 0
    best = cur = 0
    for k in range(on[0], on[-1]):
        cur = cur + 1 if e[k] <= max(e.max() * 0.06, 1e-3) else 0; best = max(best, cur)
    return best * 0.02, on[0] * 0.02, (on[-1] + 1) * 0.02

m = WhisperModel("small", device="cpu", compute_type="int8")
picks, report = {}, []
for lid, text in LINES.items():
    takes = sorted(glob.glob(os.path.join(tdir, f"{lid}_*.wav")))
    rows = []
    for p in takes:
        with wave.open(p) as wv:
            sr, ch, sw = wv.getframerate(), wv.getnchannels(), wv.getsampwidth(); raw = wv.readframes(wv.getnframes())
        x = np.frombuffer(raw, np.int16 if sw == 2 else np.float32).astype(np.float32)
        if sw == 2: x /= 32768
        x = x.reshape(-1, ch).mean(1)
        x16 = np.interp(np.arange(0, len(x) - 1, sr / 16000), np.arange(len(x)), x).astype(np.float32)
        segs, _ = m.transcribe(x16, language="en", beam_size=5)
        hyp = " ".join(s.text for s in segs)
        g, a, b = gaps(x, sr)
        rows.append(dict(p=p, hyp=hyp.strip(), wer=wer(norm(text), norm(hyp)), gap=g, dur=b - a))
    med = np.median([r["dur"] for r in rows])
    for r in rows: r["score"] = r["wer"] * 4 + max(0, r["gap"] - 0.45) * 2 + abs(r["dur"] - med) / med * 0.5
    best = min(rows, key=lambda r: r["score"]); picks[lid] = best["p"]
    for r in rows: report.append(f"{'*' if r is best else ' '} {os.path.basename(r['p'])}: wer {r['wer']:.2f} gap {r['gap']:.2f} dur {r['dur']:.2f} | {r['hyp']}")
json.dump(picks, open(os.path.join(tdir, "picks.json"), "w"), indent=1)
print("\n".join(report))
