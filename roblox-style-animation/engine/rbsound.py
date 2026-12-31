"""Music, effects and the final mix, all synthesised: nothing to license.
   from rbsound import *;  m = Mix()                 reads data/lines.json and data/voice.wav of the project
   m.music(box(72), 1.2, .3)                         put a sound at 1.2 s, gain .3 (optional pan -1..1); m.fx(...) for effects
   m.at('b1'), m.end('b1'), m.D                      times of script lines, length of the video
   m.done()                                          ducks music under the voice, reverb, -14 LUFS, writes mix.wav"""
import json, subprocess
import numpy as np
from scipy.io import wavfile
from scipy.signal import butter, sosfilt, fftconvolve, resample_poly
R = 48000; rg = np.random.default_rng(4); T = lambda d: np.arange(int(R * d)) / R; hz = lambda m: 440 * 2 ** ((m - 69) / 12); noise = lambda d: rg.standard_normal(int(R * d))
_f = lambda x, a, k: sosfilt(butter(2, a, k, fs=R, output='sos'), x); bp = lambda x, a, b: _f(x, [a, b], 'band'); lp = lambda x, a: _f(x, a, 'low'); hp = lambda x, a: _f(x, a, 'high')
ends = lambda t, a=.01, r=.1: np.minimum(1, t / a) * np.clip((t[-1] - t) / r, 0, 1); saw = lambda f, t: (f * t) % 1 * 2 - 1
# ---- instruments: midi note numbers (60 = middle C)
def box(m, d=2.4): t = T(d); f = hz(m); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 1.9) + .28 * np.sin(2 * np.pi * f * 3.01 * t) * np.exp(-t * 6) + .1 * np.sin(2 * np.pi * f * 6.2 * t) * np.exp(-t * 14)) * ends(t, .002) * .6          # music box
def bell(m, d=2.2): t = T(d); f = hz(m); return sum(a * np.sin(2 * np.pi * f * k * t) * np.exp(-t * q) for k, a, q in ((1, .6, 2.2), (2, .3, 3.5), (2.99, .2, 5), (4.2, .1, 8))) * ends(t, .002)
def piano(m, d=2.6): t = T(d); f = hz(m); return sum(np.sin(2 * np.pi * f * k * (1 + .0004 * k * k) * t) * np.exp(-t * (1.1 + .7 * k)) / k ** 1.5 for k in range(1, 8)) * ends(t, .003) * .5
def pluck(m, d=.5): t = T(d); return lp(saw(hz(m), t), 2600) * np.exp(-t * 9) * ends(t, .002) * .6                                                       # pizzicato: funny, sneaky
def strings(ms, d, c=1500, a=.6, r=.6): t = T(d); v = 1 + .0025 * np.sin(2 * np.pi * 5.1 * t); x = sum((np.cumsum(hz(m) * (1 + e) * v) / R + e * 99) % 1 * 2 - 1 for m in ms for e in (-.004, 0, .0045)); return lp(lp(x, c), c * 1.6) / len(ms) * .33 * ends(t, a, r)
def bass(m, d): t = T(d); return (np.sin(2 * np.pi * hz(m) * t) + .25 * np.sin(4 * np.pi * hz(m) * t)) * ends(t, .05, min(.3, d / 3)) * .5
def drone(ms, d, c=420, r=1.0): t = T(d); return lp(lp(sum(saw(hz(m) * (1 + e), t + rg.random()) for m in ms for e in (-.006, .001, .007)), c), c) * ends(t, r, .5) * (.8 + .2 * np.sin(2 * np.pi * .23 * t)) / len(ms) * .5   # low, uneasy bed
def kick(d=.3): t = T(d); return np.sin(2 * np.pi * (48 * t + 18 * (1 - np.exp(-t * 30)) / 3)) * np.exp(-t * 12)
def hat(d=.06): return hp(noise(d), 7000) * np.exp(-T(d) * 70) * .5
def clap(d=.2): return bp(noise(d), 900, 3600) * np.exp(-T(d) * 24)
def heart(): x = np.zeros(int(R * .5)); k = kick(.25); x[:len(k)] += k; i = int(.2 * R); x[i:i + len(k)] += .65 * k; return x
# ---- tension
def rise(d, f0=220, f1=900): t = T(d); k = t / d; return (sum(np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** k * (1 + e)) / R) for e in (0, .013, -.017, .031)) * .12 + bp(noise(d), 600, 5000) * .25) * k ** 2.4 * ends(t, .01, .015)      # ends exactly on the hit
def sting(ms=(61, 62, 67, 68, 74), d=2.2): t = T(d); x = hp(lp(sum((hz(m) * (1 + .004 * np.sin(2 * np.pi * 6.5 * t)) * t) % 1 * 2 - 1 for m in ms) / len(ms), 4200), 200) * np.exp(-t * 1.9) * .8; return (x + (np.sin(2 * np.pi * (36 * t + 15 * (1 - np.exp(-t * 10)))) * 1.3 + lp(noise(d), 300) * np.exp(-t * 4) * 1.6) * np.exp(-t * 2.2)) * ends(t, .005)   # jump scare
def boom(d=1.8): t = T(d); return (np.sin(2 * np.pi * (36 * t + 15 * (1 - np.exp(-t * 10)))) * 1.3 + lp(noise(d), 300) * np.exp(-t * 4) * 1.6) * np.exp(-t * 2.2) * ends(t, .005)
# ---- effects
def step(snow=False): t = T(.2 if snow else .12); return (bp(noise(.2) * (rg.random(len(t)) > .45), 900, 5200) * np.exp(-t * 19) * .9 + lp(noise(.2), 170) * np.exp(-t * 26) * 1.5) if snow else lp(noise(.12), 420) * np.exp(-t * 34) * 2.2
def whoosh(d=.5, a=250, b=3500): return bp(noise(d), a, b) * np.sin(np.pi * T(d) / d) ** 2
def creak(d=.7, f0=110): t = T(d); f = f0 * (1 + .35 * np.sin(np.pi * t / d) + .05 * np.sin(2 * np.pi * 7 * t)); return bp((np.cumsum(f) / R % 1 * 2 - 1) * (.5 + .5 * rg.random(len(t))), 400, 2800) * np.sin(np.pi * t / d)
def drag(d=1.0): t = T(d); return (bp(noise(d), 250, 1900) * (.45 + .55 * np.abs(np.sin(2 * np.pi * 3.1 * t + np.sin(t * 5)))) + lp(noise(d), 140) * 2) * np.sin(np.pi * t / d) ** .6
def thud(): return lp(noise(.3), 220) * np.exp(-T(.3) * 15) * 3
def knock(): x = np.zeros(int(R * .8)); k = bp(thud(), 90, 900) * 1.6; [x.__setitem__(slice(i, i + len(k)), x[i:i + len(k)] + k) for i in (0, int(.22 * R), int(.44 * R))]; return x
def click(): return bp(noise(.05), 1800, 5200) * np.exp(-T(.05) * 160)
def zap(d=.4): t = T(d); return bp(np.sign(np.sin(2 * np.pi * 120 * t)) * (rg.random(len(t)) > .3), 200, 4000) * np.exp(-t * 6) * .4
def pop(): t = T(.12); return np.sin(2 * np.pi * (320 * t + 900 * t * t * 4)) * np.exp(-t * 26)
def boing(d=.6): t = T(d); return np.sin(2 * np.pi * np.cumsum(170 + 130 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 4) + 160 * t) / R) * np.exp(-t * 5) * .8
def ding(): return bell(88, 1.4) * .7
def coin(): x = np.zeros(int(R * .7)); a, b = box(83, .1), box(88, .6); x[:len(a)] += a; i = int(.08 * R); x[i:i + len(b)] += b; return x
def phone(d=.75): t = T(d); x = lp(np.sign(np.sin(2 * np.pi * 150 * t)), 500) * .2; [x.__setitem__(slice(int(k * .17 * R), None), x[int(k * .17 * R):] + np.pad(box(m, .5), (0, len(x)))[:len(x) - int(k * .17 * R)] * .5) for k, m in enumerate((88, 84, 88, 84)) if k * .17 < d]; return x * ends(t, .01, .05)
def alarm(d=1.5): t = T(d); return lp(np.sign(np.sin(2 * np.pi * np.cumsum(np.where(t % .5 < .25, 760, 570)) / R)), 2600) * .25 * ends(t)
def crowd(d=2): return sum(bp(noise(d), a, a * 1.5) * (.5 + .5 * np.sin(2 * np.pi * (1.1 + .4 * i) * T(d) + i * 2)) for i, a in enumerate((240, 420, 700, 1100))) * ends(T(d), .2, .5) * .5
def growl(d=.9): t = T(d); return bp(saw(1, np.cumsum(58 + 22 * np.sin(2 * np.pi * 3.3 * t) + 8 * np.sin(2 * np.pi * 11 * t)) / R), 70, 420) * np.sin(np.pi * t / d) ** .7 * 1.3        # hungry stomach
def fire(d): t = T(d); x = bp(noise(d), 120, 700) * (.6 + .4 * np.sin(2 * np.pi * 1.7 * t + 2 * np.sin(t))) * .5; k = (rg.random(len(t)) > .99985) * 9.0; return (x + fftconvolve(k, click())[:len(t)] * .5) * ends(t, .5, .5)
def leaves(d=.6): t = T(d); return hp(noise(d) * (.4 + .6 * np.abs(np.sin(2 * np.pi * 7 * t))), 1800) * np.sin(np.pi * t / d) * .5
def wind(d): t = T(d); return bp(noise(d), 260, 780) * (.5 + .35 * np.sin(2 * np.pi * .13 * t) + .15 * np.sin(2 * np.pi * .31 * t + 2)) * ends(t, .5, .5)
def rain(d): return (hp(noise(d), 2500) * .28 + bp(noise(d), 400, 1500) * .2) * ends(T(d), .4, .4)
def thunder(d=3): t = T(d); return (lp(noise(d), 130) * 5 * np.exp(-t * 1.1) + bp(noise(d), 200, 2500) * np.exp(-t * 7)) * ends(t, .02, .4)
def birds(d):
    x = np.zeros(int(R * d)); c = .2
    while c < d - .4:
        for j in range(rg.integers(2, 5)):
            t = T(.09); s = np.sin(2 * np.pi * (rg.uniform(2800, 4200) * t + 9000 * t * t)) * np.sin(np.pi * t / .09) * .16; i = int((c + j * .13) * R); x[i:i + len(s)] += s[:max(0, len(x) - i)]
        c += rg.uniform(.7, 1.8)
    return x
# ---- ready beds: m.bed('horror', start, end). Moods: horror, warm, sad, funny, hope, chase
CH = dict(warm=((60, 64, 67), (57, 60, 64), (53, 57, 60), (55, 59, 62)), sad=((57, 60, 64), (53, 57, 60), (48, 52, 55), (52, 55, 59)), hope=((53, 57, 60), (55, 59, 62), (57, 60, 64), (60, 64, 67)))
class Mix:
    def __init__(s, tail=0):
        s.J = json.load(open('data/lines.json', encoding='utf8')); s.L = {l['id']: l for l in s.J['lines']}; s.D = s.J['duration']; s.N = int(R * s.D); s.M, s.X, s.A = (np.zeros((2, s.N)) for _ in range(3)); sr, v = wavfile.read('data/voice.wav'); v = resample_poly(v.astype(float) / 32768, R // sr, 1)[:s.N]; v = np.pad(v, (0, s.N - len(v))); v = hp(v, 85); v += .18 * hp(v, 3500); s.v = np.tanh(v / np.abs(v).max() * 1.7) * .85; s.wet = np.zeros(s.N)
    def at(s, i, d=0): return s.L[i]['start'] + d
    def end(s, i, d=0): return s.L[i]['end'] + d
    def _p(s, B, x, t, g, p):
        i = int(t * R); x = np.asarray(x)
        if i < 0: x = x[-i:]; i = 0
        x = x[:max(0, s.N - i)]; B[0, i:i + len(x)] += x * g * np.cos((p + 1) * np.pi / 4) * 1.414; B[1, i:i + len(x)] += x * g * np.sin((p + 1) * np.pi / 4) * 1.414
    def music(s, x, t, g=.3, p=0): s._p(s.M, x, t, g, p)
    def fx(s, x, t, g=.5, p=0): s._p(s.X, x, t, g, p)
    def air(s, x, t, g=.12, p=0): s._p(s.A, x, t, g, p)                       # wind, rain, birds: under everything
    def steps(s, a, b, every=.3, g=.5, snow=False): [s.fx(step(snow), t, g, .15 * (-1) ** i) for i, t in enumerate(np.arange(a, b, every))]
    def bed(s, mood, a, b, g=1.0):
        d = b - a
        if mood == 'horror':
            s.music(drone((33, 40), d), a, .55 * g); d > 4 and s.music(drone((45, 46), d - 2, 900), a + 2, .13 * g); [s.music(box(m), t, .3 * g, .25 * (-1) ** i) for i, (t, m) in enumerate(zip(np.arange(a + .2, b - .8, .68), (76, 72, 69, 75, 76, 72, 68, 69, 64, 68, 72, 71) * 20))]
        elif mood == 'chase': [(s.music(kick(), t, .9 * g), s.music(hat(), t + .23, .5 * g)) for t in np.arange(a, b - .2, .46)]; [s.music(piano((33, 34, 33, 39)[i % 4] + 12 * (i % 2), .5), t, .6 * g) for i, t in enumerate(np.arange(a, b - .2, .115))]; s.music(drone((33, 39), d, 600, .3), a, .4 * g)
        elif mood == 'funny':
            for i, t in enumerate(np.arange(a, b - .2, .25)): c = ((60, 64, 67), (65, 69, 72), (67, 71, 74), (60, 64, 67))[i // 8 % 4]; (s.music(pluck(c[0] - 12), t, .7 * g) if i % 4 == 0 else s.music(pluck(c[(i * 2) % 3] + 12 * (i % 3 == 1)), t, .4 * g, .3 * (-1) ** i)); i % 4 == 2 and s.music(clap() * .5, t, .12 * g)
        else:
            C = CH[mood]
            for i, t in enumerate(np.arange(a, b - .4, 2.4)): c = C[i % 4]; q = min(2.8, b - t); s.music(strings(c, q, 1300, min(.7, q / 3), min(.7, q / 3)), t, .5 * g); s.music(bass(c[0] - 12, q), t, .3 * g); [s.music(piano(c[k % 3] + 12 * (1 + k // 3)), t + k * .4, .26 * g, .2 * (-1) ** k) for k in range(6) if t + k * .4 < b - .3]
    def _seg(s, i, f): a, b = int((s.L[i]['start'] - .06) * R), int((s.L[i]['end'] + .12) * R); s.v[max(0, a):b] = f(s.v[max(0, a):b])
    def telephone(s, *ids): [s._seg(i, lambda x: .72 * np.tanh(bp(x, 380, 3400) * 2.6) + .18 * x) for i in ids]          # voice through a phone or radio
    def eerie(s, *ids):                                                                                                    # doubled lower, with a long echo
        def f(x): y = resample_poly(x, 107, 100)[:len(x)]; d = int(.011 * R); return .75 * x + .42 * np.concatenate([np.zeros(d), lp(y, 2600)[:-d]])
        for i in ids: s._seg(i, f); a, b = int((s.L[i]['start'] - .06) * R), int((s.L[i]['end'] + .12) * R); s.wet[a:b] = s.v[a:b]
    def echo(s, *ids):                                                                                                     # hall, thought, memory
        for i in ids: a, b = int((s.L[i]['start'] - .06) * R), int((s.L[i]['end'] + .12) * R); s.wet[a:b] = s.v[a:b]
    def done(s, music=.44, fx=.62):
        def ir(d, k): r = np.stack([bp(noise(d) * np.exp(-T(d) * k), 180, 5000) for _ in (0, 1)]); return r / np.sqrt((r ** 2).sum(1))[:, None]
        cv = lambda x, r: np.stack([fftconvolve(x if x.ndim == 1 else x[i], r[i])[:s.N] for i in (0, 1)]); V = np.stack([s.v, s.v]) + .06 * cv(s.v, ir(1.4, 4)) + (.22 * cv(s.wet, ir(3, 1.7)) if s.wet.any() else 0); h = ir(2.6, 2.1); e = np.clip(lp(np.abs(s.v), 6) / .09, 0, 1)
        Y = (s.M + .3 * cv(s.M, h)) * music * (1 - .62 * e) + (s.X + .18 * cv(s.X, h)) * fx * (1 - .45 * e) + s.A * (1 - .4 * e) + V * .92; n = int(.5 * R); Y[:, -n:] *= np.linspace(1, 0, n); Y = np.tanh(Y); wavfile.write('data/mix0.wav', R, (Y.T / np.abs(Y).max() * .93 * 32767).astype(np.int16))
        subprocess.run('ffmpeg -v error -y -i data/mix0.wav -af loudnorm=I=-14:TP=-2.5:LRA=9,aresample=192000,alimiter=limit=0.72:level=false,aresample=48000 mix.wav', shell=True, check=True); db = lambda x: 20 * np.log10(np.sqrt((x ** 2).mean()) + 1e-9); bg = Y - V * .92
        for l in s.J['lines']:
            a, b = int(l['start'] * R), int(l['end'] * R); q = db(V[:, a:b] * .92) - db(bg[:, a:b]); q < 6 and print(f"line {l['id']}: music and effects only {q:.0f} dB under the voice: turn them down there")
        print(f'mix.wav {s.D:.2f} s')
