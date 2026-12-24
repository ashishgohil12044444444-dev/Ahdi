"""Voice takes for "I Chose the Poorest One" with Chatterbox (free, runs on this machine's CPU): every line of voice_lines.txt,
`n` takes each with different seeds, so the best one can be picked (pick_takes.py) by transcript and pacing.
usage: <chatterbox venv>/bin/python make_takes.py <out dir> [n takes] [line ids...]"""
import os, sys, time, torch, torchaudio
from chatterbox.tts import ChatterboxTTS

here = os.path.dirname(os.path.abspath(__file__))
out = sys.argv[1]; n = int(sys.argv[2]) if len(sys.argv) > 2 else 3; only = set(sys.argv[3:])
os.makedirs(out, exist_ok=True)
torch.set_num_threads(4)
m = ChatterboxTTS.from_pretrained(device="cpu")
for raw in open(os.path.join(here, "voice_lines.txt"), encoding="utf-8"):
    raw = raw.strip()
    if not raw or raw.startswith("#"): continue
    lid, sp, ex, cfg, text = raw.split("|", 4)
    if sp != "NARR" or (only and lid not in only): continue
    for k in range(n):
        p = os.path.join(out, f"{lid}_{k}.wav")
        if os.path.exists(p): continue
        torch.manual_seed(2000 + k * 17 + int(lid[1:]))
        t0 = time.time()
        wav = m.generate(text, exaggeration=float(ex), cfg_weight=float(cfg), temperature=0.8)
        torchaudio.save(p, wav, m.sr)
        print(f"{lid}_{k}: {wav.shape[-1] / m.sr:.2f} s audio in {time.time() - t0:.0f} s", flush=True)
