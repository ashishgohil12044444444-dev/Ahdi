"""Procedural score + sound effects (numpy, 48 kHz) and the final mix with the voice lines.
Everything is synthesised here, so there is nothing licensed in the soundtrack."""
import os, wave, numpy as np
from timeline import SHOT_LIST, LINES, TOTAL
HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
rng = np.random.default_rng(3)
T = lambda d: np.arange(int(d * SR)) / SR


def env(n, a=0.005, r=0.2):
    e = np.ones(n)
    na, nr = max(1, int(a * SR)), max(1, int(r * SR))
    e[:na] = np.linspace(0, 1, na)
    e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def lp_fast(x, cutoff):   # FFT brick-ish low-pass (fast for long buffers)
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def hp_fast(x, cutoff):
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (cutoff / np.maximum(f, 1)) ** 4)
    return np.fft.irfft(X, len(x))


def noise(d):
    return rng.standard_normal(int(d * SR))


# ---------------------------------------------------------------- one-shot sounds
def boom(d=2.5, f0=48):
    t = T(d); f = f0 * (1 + 1.5 * np.exp(-t * 6))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.2)
    s += lp_fast(noise(d), 300) * np.exp(-t * 5) * 0.6
    return s * env(len(t), 0.002, 0.6)


def whoosh(d=1.2, up=True):
    t = T(d); n = noise(d)
    sh = np.sin(np.pi * t / d) ** 2
    return lp_fast(n, 1800) * sh * 0.5 + hp_fast(n, 3000) * sh ** 3 * 0.15


def hiss(d=2.0):
    t = T(d); return hp_fast(noise(d), 2500) * np.exp(-t * 1.2) * 0.35 * env(len(t), 0.01, 0.5)


def clank(f=180, d=1.2):
    t = T(d)
    s = sum(np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (3 + k)) / k for k in (1, 2.76, 5.4, 8.9))
    return (s + lp_fast(noise(d), 2000) * np.exp(-t * 30)) * 0.6


def step(d=0.35):
    t = T(d)
    s = np.sin(2 * np.pi * 70 * t) * np.exp(-t * 28) + lp_fast(noise(d), 900) * np.exp(-t * 40) * 0.6
    s += hp_fast(noise(d), 4000) * np.exp(-t * 60) * 0.15      # little metal tick (boots on grating)
    return s * 0.8


def beep(f=1800, d=0.12, n=1, gap=0.08):
    out = np.zeros(int((d + gap) * n * SR))
    for i in range(n):
        t = T(d); b = np.sign(np.sin(2 * np.pi * f * t)) * 0.15 + np.sin(2 * np.pi * f * t) * 0.3
        o = int(i * (d + gap) * SR); out[o:o + len(t)] += b * env(len(t), 0.003, 0.02)
    return out


def alarm(d=2.0):
    t = T(d); f = 640 + 260 * (np.sin(2 * np.pi * 2.2 * t) > 0)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.25 * env(len(t), 0.02, 0.2)


def gunshot():
    d = 1.6; t = T(d)
    s = noise(d) * np.exp(-t * 35) + np.sin(2 * np.pi * 90 * t) * np.exp(-t * 14) * 1.2
    return lp_fast(s, 5000) * 0.9 + lp_fast(noise(d), 600) * np.exp(-t * 3) * 0.2


def ricochet(d=0.9):
    t = T(d); f = 3200 * np.exp(-t * 1.5) + 900
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 4) * 0.3


def punch():
    d = 0.7; t = T(d)
    s = np.sin(2 * np.pi * 85 * t * (1 + np.exp(-t * 30))) * np.exp(-t * 12) + noise(d) * np.exp(-t * 50) * 0.8
    return s * 0.9


def glass_shatter(d=2.4):
    t = T(d); out = hp_fast(noise(d), 3500) * np.exp(-t * 3) * 0.3
    for _ in range(40):
        o = int(rng.uniform(0, d * 0.7) * SR); f = rng.uniform(2500, 7000); n = int(0.25 * SR)
        tt = np.arange(n) / SR
        seg = np.sin(2 * np.pi * f * tt) * np.exp(-tt * rng.uniform(15, 40)) * rng.uniform(0.05, 0.2)
        out[o:o + n] += seg[:len(out) - o]
    return out


def thunder(d=4.0):
    t = T(d); n = lp_fast(noise(d), 260)
    crack = hp_fast(noise(d), 1500) * np.exp(-t * 18) * 0.6
    rumble = n * (np.exp(-t * 0.9) * (1 + 0.6 * np.sin(2 * np.pi * 3.1 * t))) * 1.6
    return (crack + rumble) * env(len(t), 0.002, 1.0)


def static(d=1.5):
    t = T(d); n = hp_fast(noise(d), 1200) * 0.18
    gate = (np.sin(2 * np.pi * 13 * t + np.sin(2 * np.pi * 3 * t) * 4) > -0.3)
    return n * gate * env(len(t), 0.02, 0.2)


def glitch(d=1.2):
    t = T(d); out = np.zeros(len(t))
    for i in range(int(d * 18)):
        o = int(rng.uniform(0, d - 0.06) * SR); n = int(rng.uniform(0.02, 0.06) * SR)
        f = rng.choice([110, 220, 880, 1760, 3520])
        out[o:o + n] += np.sign(np.sin(2 * np.pi * f * np.arange(n) / SR)) * 0.18
    return out + hp_fast(noise(d), 2000) * 0.08 * (np.sin(2 * np.pi * 9 * t) > 0)


def rewind(d=1.4):
    t = T(d); f = 900 * np.exp(-t * 2.2) + 120
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.2 + hp_fast(noise(d), 3000) * 0.1) * env(len(t), 0.05, 0.3)


def heartbeat(n=3, bpm=70):
    per = 60 / bpm; out = np.zeros(int((per * n + 0.6) * SR))
    for i in range(n):
        for k, a in ((0, 1.0), (0.22, 0.7)):
            d = 0.3; t = T(d); b = np.sin(2 * np.pi * 52 * t) * np.exp(-t * 18) * a
            o = int((i * per + k) * SR); out[o:o + len(t)] += b
    return out * 0.9


def steam(d=3.0):
    t = T(d); return hp_fast(noise(d), 1800) * 0.3 * env(len(t), 0.4, 1.0)


def riser(d=3.0):
    t = T(d); f = 200 * (1 + 4 * (t / d) ** 2)
    return (np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.12 + hp_fast(noise(d), 2500) * 0.12 * (t / d) ** 2) * env(len(t), 0.1, 0.05)


# ---------------------------------------------------------------- score
def score(total):
    """Dark drone: detuned low saws through a moving low-pass, a sub pulse that follows the tension,
    and a sparse two-note motif. Different keys for the four scenes."""
    t = T(total); n = len(t); out = np.zeros(n)
    shots = {s['name']: s for s in SHOT_LIST}
    sec = [(0, shots['panels']['t0'], 41.2), (shots['panels']['t0'], shots['signal']['t0'], 43.65),
           (shots['signal']['t0'], shots['rudra_glass']['t0'], 46.25), (shots['rudra_glass']['t0'], total, 38.9)]
    for a, b, f in sec:
        i0, i1 = int(a * SR), min(n, int(b * SR) + SR)
        tt = t[i0:i1]
        pad = np.zeros(len(tt))
        for det, amp in ((1, 0.5), (1.004, 0.4), (1.5, 0.22), (2.003, 0.18), (0.5, 0.35)):
            ph = 2 * np.pi * f * det * tt
            pad += amp * (2 * ((ph / (2 * np.pi)) % 1) - 1)   # saw
        cutoff = 380 + 260 * np.sin(2 * np.pi * tt / 13.0)
        pad = lp_fast(pad * (0.75 + 0.25 * np.sin(2 * np.pi * tt / 7)), 520)
        fade = np.ones(len(tt)); k = min(len(tt), SR)
        fade[:k] = np.linspace(0, 1, k); fade[-k:] *= np.linspace(1, 0, k)
        out[i0:i1] += pad * fade * 0.16
    # motif: a cold bell every ~6 s (minor second, unsettling)
    bell_t = np.arange(4.0, total - 8, 6.4)
    for i, bt in enumerate(bell_t):
        f = (392, 415.3)[i % 2] * (0.5 if i % 4 == 3 else 1)
        d = 3.5; tt = T(d)
        s = sum(np.sin(2 * np.pi * f * k * tt) * np.exp(-tt * (1.2 + k)) / k ** 1.4 for k in (1, 2.0, 3.01, 4.2))
        o = int(bt * SR); out[o:o + len(tt)] += s[:n - o] * 0.05
    # sub pulse under scenes 2-4 (tension)
    pulse_from = shots['panels']['t0']
    for pt in np.arange(pulse_from, total - 6, 1.0):
        d = 0.5; tt = T(d); s = np.sin(2 * np.pi * 45 * tt) * np.exp(-tt * 9)
        o = int(pt * SR); out[o:o + len(tt)] += s[:n - o] * 0.18
    # silence the score at the very end except the stamp
    st = shots['stamp']['t0']; i = int((st - 0.2) * SR)
    out[i:] *= np.linspace(1, 0.25, n - i)
    return out


# ---------------------------------------------------------------- events
def sfx_events():
    S = {s['name']: s for s in SHOT_LIST}
    t0 = lambda name: S[name]['t0']
    L = lambda n: LINES[n]['t0']
    ev = []
    add = lambda t, snd, g=1.0: ev.append((t, snd, g))
    # scene 1
    add(0.0, riser(4.0), 0.6)
    add(0.2, whoosh(3.5), 0.8)                         # sinking
    for k in range(5):
        add(2.5 + k * 3.1, lp_fast(noise(1.0), 300) * env(SR, 0.3, 0.6) * 0.6, 0.6)   # underwater pressure
    g = t0('gate'); add(g + 0.2, clank(140), 0.8); add(g + 0.5, hiss(2.6), 1.0); add(g + 0.6, boom(2.5, 40), 0.7)
    add(t0('title') + 0.1, boom(3.0, 36), 1.0)
    c = t0('corridor')
    for k in range(int(S['corridor']['dur'] / 0.62)):
        add(c + 0.25 + k * 0.62, step(), 0.55 if k % 2 else 0.45)
    add(c + 1.6, beep(2200, 0.06, 2, 0.05), 0.4); add(c + 7.0, beep(2200, 0.06, 2, 0.05), 0.4)
    ce = t0('cell'); add(ce + 0.1, beep(1600, 0.1, 1), 0.6); add(L(5) + 1.4, beep(2400, 0.08, 2), 0.7)   # scan ok
    add(L(5) + 0.6, lp_fast(noise(2.0), 180) * env(2 * SR, 0.5, 1.0) * 1.2, 0.8)                         # glass hum
    add(L(6) - 0.15, whoosh(0.6), 0.5)
    # scene 2
    p = t0('panels')
    for k in range(3):
        add(p + 0.9 + k * 2.1, whoosh(0.45), 0.7); add(p + 1.2 + k * 2.1, punch(), 0.35)
    add(t0('rudra_zurich') + 0.05, whoosh(0.5), 0.4)
    add(t0('alley') + 0.1, lp_fast(noise(S['alley']['dur'] + 4), 1500) * 0.08, 1.0)   # city rain bed
    gu = t0('gun'); add(gu + 0.75, gunshot(), 1.0); add(gu + 0.85, ricochet(), 0.9); add(gu + 0.8, glass_shatter(1.2), 0.25)
    af = t0('alley_fight'); dd = LINES[13]['dur']
    add(L(13) + dd * 0.42, clank(90, 0.8), 0.6); add(L(13) + dd * 0.44, lp_fast(noise(0.4), 400), 0.4)  # lights out
    add(L(13) + dd * 0.86, punch(), 1.0); add(L(13) + dd * 0.88, boom(1.2, 60), 0.5)
    m = t0('mask'); add(m + 0.2, glass_shatter(2.8), 0.9); add(m + 0.1, boom(2.0, 55), 0.5)
    # scene 3
    sg = t0('signal'); add(sg + 0.2, static(2.0), 0.9); add(L(15) + 4.0, static(1.0), 0.5)
    for k in range(5):
        add(t0('map') + 0.3 + k * 0.55, beep(980, 0.09, 1), 0.5)
    po = t0('port'); add(po + 0.5, thunder(4.5), 1.0); add(po + 2.6, thunder(3.5), 0.7)
    add(po, hp_fast(noise(S['port']['dur'] + 1), 1200) * 0.12, 1.0)         # rain
    sp = t0('split'); add(sp + 0.2, alarm(S['split']['dur'] - 0.4), 0.45); add(L(19) + 3.0, steam(3.0), 0.9)
    add(L(19) + 3.6, static(1.2), 0.6)
    sk = t0('sky'); add(sk + 0.2, whoosh(2.5), 0.5)
    for k in range(4):
        add(sk + 1.0 + k * 1.6, beep(660, 0.25, 1), 0.18)
    # scene 4
    rg = t0('rudra_glass'); add(rg + 0.1, lp_fast(noise(S['rudra_glass']['dur'] + S['shunya_glass']['dur'] + 3), 150) * 0.6, 0.6)
    d23 = LINES[23]['dur']
    add(L(23) + d23 * 0.42, glitch(1.0), 0.9); add(L(23) + d23 * 0.45, rewind(1.4), 0.8)
    rw = t0('rudra_wide'); add(rw, heartbeat(3, 76), 1.0); add(rw, boom(2.0, 38), 0.6)
    dr = t0('doors'); add(dr + 0.2, hiss(2.0), 0.8); add(dr + 1.75, clank(120), 1.0); add(dr + 1.8, boom(3.0, 34), 1.0)
    st = t0('stamp'); add(st + 0.55, punch(), 1.0); add(st + 0.6, boom(3.5, 42), 1.1)
    return ev


def read_wav(p):
    with wave.open(p) as w:
        return np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768


def mix(out_path):
    n = int((TOTAL + 0.5) * SR)
    voice = np.zeros(n); fx = np.zeros(n)
    for ln in LINES.values():
        a = read_wav(os.path.join(HERE, 'audio', ln['file']))
        o = int(ln['t0'] * SR); voice[o:o + len(a)] += a[:n - o]
    for t, snd, g in sfx_events():
        o = int(t * SR); snd = np.asarray(snd, dtype=np.float64)
        fx[o:o + len(snd)] += snd[:n - o] * g
    music = score(TOTAL + 0.5)[:n]
    # duck music + fx under speech
    e = np.abs(voice); k = int(0.25 * SR)
    sm = np.convolve(e, np.ones(k) / k, 'same')
    duck = 1 - 0.55 * np.clip(sm / 0.05, 0, 1)
    master = voice * 1.0 + music * duck * 0.9 + fx * (0.55 + 0.45 * duck) * 0.6
    master = np.tanh(master * 1.1) / np.tanh(1.1)
    master /= max(1e-6, np.max(np.abs(master))) / 0.95
    pcm = (master * 32767).astype(np.int16)
    with wave.open(out_path, 'wb') as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


if __name__ == '__main__':
    mix(os.path.join(HERE, 'audio', 'mix.wav'))
    print('mix ok', round(TOTAL, 1), 's')
