"""The mix stops dead at the end of speech, but the video holds on the end card for endHoldFrames more: carry the music
(and the last heartbeat) on to the very end.
usage: .venv/bin/python projects/heartbeat/tail_audio.py [mix.wav] [music.wav]   (from the studio folder; defaults below)"""
import json, os, sys, wave
import numpy as np

SR = 48000
HERE = os.path.dirname(os.path.abspath(__file__))
def read(p):
    with wave.open(p) as w: return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
OUT = sys.argv[1] if len(sys.argv) > 1 else "public/audio/heartbeat.wav"
mix = read(OUT); music = read(sys.argv[2] if len(sys.argv) > 2 else os.path.join(HERE, "audio", "music.wav"))
n = len(mix)
F = json.load(open(os.path.join(HERE, "final.json")))
frames = sum(s["frames"] for s in F["shots"]["shots"]); total = int(frames / 30 * SR)
rms = lambda x: float(np.sqrt((x[np.abs(x) > 1e-4] ** 2).mean() + 1e-12))
scale = 0.25 / rms(music[:n]) * 10 ** (-8 / 20)                 # the bed level mix_audio.py used (--bed-db 8)
tail = music[n:total] * scale
tail = np.pad(tail, (0, max(0, total - n - len(tail))))
fade = int(0.5 * SR); tail[-fade:] *= np.linspace(1, 0, fade) ** 1.5
out = np.concatenate([mix, tail])
with wave.open(OUT, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(out, -1, 1) * 32767).astype(np.int16).tobytes())
print(f"{n / SR:.2f} s -> {len(out) / SR:.2f} s ({frames} frames)")
