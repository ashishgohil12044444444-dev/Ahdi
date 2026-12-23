"""The host's one line over the hall's speakers, with the free Kokoro voice model (kokoro-onnx): a deep, slow voice, then a
public-address colour (band-limited, a little grit) and the hall's long tail.
usage: python make_host.py <kokoro-v1.0.onnx> <voices-v1.0.bin> <out.wav>"""
import sys, wave
import numpy as np
from kokoro_onnx import Kokoro

k = Kokoro(sys.argv[1], sys.argv[2]); out = sys.argv[3]
SR = 24000
TEXT = "Whoever has the lowest balance... gets eliminated."
s, sr = k.create(TEXT, voice="am_onyx", speed=0.86, lang="en-us"); assert sr == SR
x = s.astype(np.float32)
# pitch and pace down a touch (a bigger man), keep it intelligible
f = 0.93; x = np.interp(np.arange(0, len(x) - 1, f), np.arange(len(x)), x).astype(np.float32)
rng = np.random.default_rng(9)
def bandpass(x, lo, hi):
    F = np.fft.rfft(x); fr = np.fft.rfftfreq(len(x), 1 / SR)
    g = 1 / np.sqrt(1 + (lo / np.maximum(fr, 1)) ** 4) / np.sqrt(1 + (fr / hi) ** 4); return np.fft.irfft(F * g, len(x))
def reverb(x, decay, wet, pre=0.02):
    n = int(decay * 3 * SR); t = np.arange(n) / SR
    ir = rng.standard_normal(n) * np.exp(-t / decay); ir[: int(pre * SR)] = 0; ir /= np.sqrt((ir ** 2).sum())
    L = len(x) + n; F = 1 << (L - 1).bit_length()
    w = np.fft.irfft(np.fft.rfft(x, F) * np.fft.rfft(ir, F), F)[:L]
    return np.pad(x, (0, n)) * (1 - wet) + w * wet * 0.6
y = bandpass(x, 220, 4200)
y = np.tanh(y / np.abs(y).max() * 1.6) * 0.8                      # speaker grit
y = y + 0.18 * np.pad(y, (int(0.045 * SR), 0))[: len(y)]          # a slap from the far wall
y = reverb(y, 1.1, 0.28)
# the mic clicking on: a short thump and a tick, 0.25 s ahead of the voice
click = np.zeros(int(0.32 * SR)); t = np.arange(int(0.05 * SR)) / SR
click[: len(t)] = np.sin(2 * np.pi * 70 * t) * np.exp(-t / 0.012) * 0.7
click[int(0.004 * SR): int(0.004 * SR) + 40] += rng.standard_normal(40) * 0.4
click = bandpass(click, 60, 5000)
y = np.concatenate([click, y]); y = y / np.abs(y).max() * 0.89
with wave.open(out, "wb") as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y * 32767).astype(np.int16).tobytes())
print(f"host line {len(y) / SR:.2f} s -> {out}")
