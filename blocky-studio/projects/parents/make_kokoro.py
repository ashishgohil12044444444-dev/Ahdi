"""The two spoken lines that are not the narrator, with the free Kokoro voice model (kokoro-onnx), and the kids' laughter:
F01 a ten-year-old friend, mocking (a young voice: said slowly, then sped up and pitched up together by resampling);
M01 the old toymaker, soft and slow; LAUGH three kids laughing, staggered. Writes F01.wav, M01.wav, LAUGH.wav into <out dir>.
usage: python make_kokoro.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <out dir>"""
import os, sys, wave
import numpy as np
from kokoro_onnx import Kokoro

k = Kokoro(sys.argv[1], sys.argv[2]); out = sys.argv[3]
SR = 24000
def say(text, voice, speed, lang="en-us"):
    s, sr = k.create(text, voice=voice, speed=speed, lang=lang); assert sr == SR; return s.astype(np.float32)
def pitch(x, f):                                        # resample: f > 1 is higher and faster
    return np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x).astype(np.float32)
def save(name, y):
    y = y / max(1e-6, np.abs(y).max()) * 0.89
    with wave.open(os.path.join(out, name), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
    print(f"{name} {len(y) / SR:.2f} s")
save("F01.wav", pitch(say("Him?  He can't even buy you shoes!", "am_puck", 0.8), 1.24))
save("M01.wav", pitch(say("Just in case...  someone ever chose me.", "bm_george", 0.78, "en-gb"), 0.96))
parts = [(pitch(say("Ha ha ha ha!", "af_sky", 1.05), 1.34), 0.0, 1.0), (pitch(say("Hee hee hee!", "af_nicole", 1.1), 1.3), 0.25, 0.75),
         (pitch(say("Ha ha ha!", "am_puck", 1.0), 1.3), 0.45, 0.8)]
L = int((max(t + len(x) / SR for x, t, _ in parts) + 0.1) * SR); y = np.zeros(L, np.float32)
for x, t, g in parts: a = int(t * SR); y[a:a + len(x)] += x / np.abs(x).max() * g
save("LAUGH.wav", y)
