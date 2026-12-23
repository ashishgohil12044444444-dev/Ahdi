"""Synthesise every line with local Piper TTS, then give each speaker its own colour with ffmpeg.
VO = rohan (clean, small room) · RUDRA = pratham pitched down (deep, close) · SHUNYA = rohan, slow, pitched up, eerie echo.
Writes audio/lines/NN.wav (48 kHz mono) + audio/lines.json (durations + loudness envelope for lip-sync)."""
import os, sys, json, wave, subprocess, numpy as np
from piper import PiperVoice, SynthesisConfig
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
from lines import SCENES
TTS = sys.argv[1]                     # folder with the .onnx voices
OUT = os.path.join(HERE, 'audio', 'lines'); os.makedirs(OUT, exist_ok=True)
V = {'pratham': PiperVoice.load(os.path.join(TTS, 'hi_IN-pratham-medium.onnx')),
     'rohan': PiperVoice.load(os.path.join(TTS, 'hi_IN-rohan-medium.onnx'))}
CFG = {  # voice, length_scale, ffmpeg filter
    'VO': ('rohan', 1.12, 'asetrate=22050*0.94,aresample=48000,atempo=1.0638,equalizer=f=180:t=q:w=1:g=3,aecho=0.8:0.5:40:0.18,loudnorm=I=-18:TP=-2'),
    'RUDRA': ('pratham', 1.05, 'asetrate=22050*0.84,aresample=48000,atempo=1.19,equalizer=f=140:t=q:w=1:g=5,acompressor=threshold=0.1:ratio=3,loudnorm=I=-17:TP=-2'),
    'SHUNYA': ('rohan', 1.25, 'asetrate=22050*1.06,aresample=48000,atempo=0.9434,aecho=0.8:0.7:70|140:0.35|0.2,highpass=f=160,loudnorm=I=-19:TP=-2'),
}
meta, n = [], 0
for scene, lines in SCENES:
    for spk, text in lines:
        n += 1
        voice, ls, filt = CFG[spk]
        raw = os.path.join(OUT, f'{n:02d}_raw.wav')
        with wave.open(raw, 'wb') as w:
            V[voice].synthesize_wav(text, w, syn_config=SynthesisConfig(length_scale=ls, noise_scale=0.6, noise_w_scale=0.7))
        dst = os.path.join(OUT, f'{n:02d}.wav')
        subprocess.run(['ffmpeg', '-v', 'error', '-y', '-i', raw, '-af', filt + ',silenceremove=start_periods=1:start_threshold=-45dB',
                        '-ar', '48000', '-ac', '1', dst], check=True)
        os.remove(raw)
        with wave.open(dst) as w:
            a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float32) / 32768
        # trim trailing silence
        nz = np.where(np.abs(a) > 0.01)[0]
        dur = (nz[-1] + 4800) / 48000 if len(nz) else len(a) / 48000
        hop = 48000 // 24
        env = [float(np.sqrt(np.mean(a[i:i + hop] ** 2))) for i in range(0, len(a), hop)]
        mx = max(env) or 1
        meta.append(dict(n=n, scene=scene, speaker=spk, text=text, file=f'lines/{n:02d}.wav', dur=round(dur, 3),
                         env=[round(e / mx, 3) for e in env]))
        print(n, spk, round(dur, 2))
json.dump(meta, open(os.path.join(HERE, 'audio', 'lines.json'), 'w'), ensure_ascii=False)
print('total speech', round(sum(m['dur'] for m in meta), 1), 's')
