"""Suspense score + sound design (stereo, 48 kHz), mixed with the voice lines.
Everything is synthesised here (numpy + pedalboard effects), so the soundtrack has no licensed material.

Score per scene:
  1 descent / corridor / cell : deep underwater drone, slow whale-like glides, cold bell motif, metal resonance
  2 Mirror-Man heist        : ticking clock + low 8th-note pulse, plucked minor motif, braam hits on reveals
  3 Signal-Girl             : radio-noise texture, pulsing synth arpeggio, storm rumble
  4 Shunya reveal           : dissonant string cluster swelling, heartbeat, a drop to silence, final braam
"""
import os, wave, numpy as np
from pedalboard import Pedalboard, Reverb, LowpassFilter, HighpassFilter, Compressor, Limiter, Delay, Chorus, Gain, Distortion
from timeline import SHOT_LIST, LINES, TOTAL
HERE = os.path.dirname(os.path.abspath(__file__))
SR = 48000
rng = np.random.default_rng(3)
S = {s['name']: s for s in SHOT_LIST}
t0 = lambda name: S[name]['t0']
L0 = lambda n: LINES[n]['t0']


def T(d): return np.arange(int(d * SR)) / SR
def noise(d): return rng.standard_normal(int(d * SR))


def env(n, a=0.005, r=0.2, hold_curve=1.0):
    e = np.ones(n); na, nr = max(1, min(n, int(a * SR))), max(1, min(n, int(r * SR)))
    e[:na] = np.linspace(0, 1, na) ** 2
    e[-nr:] *= np.linspace(1, 0, nr) ** 2
    return e


def fx(x, *plugins):
    """run a mono or stereo signal through pedalboard plugins; returns stereo (2, n)"""
    x = np.atleast_2d(np.asarray(x, dtype=np.float32))
    if x.shape[0] == 1: x = np.vstack([x, x])
    return Pedalboard(list(plugins))(x, SR)


def pan(x, p=0.0):
    """mono -> stereo, p in -1..1 (constant power)"""
    a = (p + 1) * np.pi / 4
    return np.vstack([x * np.cos(a), x * np.sin(a)])


def saw(f, t, phase=0): return 2 * ((f * t + phase) % 1) - 1


def lp(x, hz): return fx(x, LowpassFilter(hz))[0]
def hp(x, hz): return fx(x, HighpassFilter(hz))[0]


ROOM = lambda: Reverb(room_size=0.55, damping=0.5, wet_level=0.25, dry_level=0.85, width=1.0)
HALL = lambda: Reverb(room_size=0.92, damping=0.35, wet_level=0.45, dry_level=0.7, width=1.0)
METAL = lambda: Reverb(room_size=0.8, damping=0.15, wet_level=0.35, dry_level=0.8, width=1.0)


# =============================================================== instruments
def braam(d=4.0, f=36.7, bright=1.0):
    """cinematic brass 'BRAAM': stacked detuned saws, filter opens then closes, big hall"""
    t = T(d); x = np.zeros(len(t))
    for mult, amp in ((1, 1), (2, 0.7), (3, 0.35), (1.5, 0.3), (4, 0.2)):
        for det in (-0.012, 0, 0.011):
            x += saw(f * mult * (1 + det), t, rng.random()) * amp
    e = env(len(t), 0.05, d * 0.7)
    # crude moving filter: blend dark and bright versions by envelope
    dark, brt = lp(x, 300), lp(x, 1400 * bright)
    k = np.exp(-t * 1.6)
    y = (dark * (1 - k) + brt * k) * e
    y = np.tanh(y * 0.6)
    return fx(y * 0.5, Distortion(drive_db=6), LowpassFilter(3000), HALL())


def hit(d=3.0):
    """low impact: sub drop + noise burst + hall"""
    t = T(d); f = 55 * (1 + 2 * np.exp(-t * 18))
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 2.5)
    s += lp(noise(d), 1500) * np.exp(-t * 14) * 0.7
    return fx(s * 0.9, Compressor(threshold_db=-12, ratio=4), HALL())


def riser(d=3.0, up=True):
    """reverse-cymbal / tension riser"""
    t = T(d); k = (t / d) ** 2.2
    n = lp(hp(noise(d), 2000), 8000) * k * 0.16
    f = 180 * (1 + 5 * k)
    tone = np.sin(2 * np.pi * np.cumsum(f) / SR) * k * 0.12 + np.sin(2 * np.pi * np.cumsum(f * 1.5) / SR) * k * 0.06
    y = (n + tone) * env(len(t), 0.05, 0.02)
    return fx(y, Chorus(rate_hz=0.6, depth=0.4), HALL())


def whoosh(d=0.9, p=0.0):
    t = T(d); n = noise(d); sh = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 3
    y = lp(n, 1200) * sh * 0.6 + hp(n, 3500) * sh ** 4 * 0.07
    st = pan(y, p) * 1.0
    # sweep across the stereo field
    sweep = np.linspace(-0.8, 0.8, len(t))
    st = np.vstack([y * np.cos((sweep + 1) * np.pi / 4), y * np.sin((sweep + 1) * np.pi / 4)])
    return fx(st, ROOM())


def bell(f=392, d=5.0):
    t = T(d)
    s = sum(np.sin(2 * np.pi * f * k * t) * np.exp(-t * (0.8 + k * 0.9)) / k ** 1.3 for k in (1, 2.0, 2.76, 4.07, 5.4))
    return fx(s * 0.25 * env(len(t), 0.002, 1.5), HALL())


def pluck_fast(f, d=2.5):
    # vectorised approximation of a damped string: sum of decaying harmonics
    t = T(d)
    s = sum(np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (1.5 + 1.2 * k)) / k for k in range(1, 9))
    return s * env(len(t), 0.002, 0.6) * 0.5


def tick(d=0.12, f=2600):
    t = T(d); return (np.sin(2 * np.pi * f * t) * np.exp(-t * 120) + hp(noise(d), 4000) * np.exp(-t * 200) * 0.6) * 0.5


def heartbeat(n=3, bpm=72):
    per = 60 / bpm; out = np.zeros(int((per * n + 0.8) * SR))
    for i in range(n):
        for k, a in ((0, 1.0), (0.24, 0.65)):
            d = 0.35; t = T(d); b = np.sin(2 * np.pi * 48 * t * (1 + 0.4 * np.exp(-t * 30))) * np.exp(-t * 14) * a
            o = int((i * per + k) * SR); out[o:o + len(t)] += b
    return fx(out * 1.1, LowpassFilter(250), Compressor(threshold_db=-10, ratio=3), ROOM())


def strings(chord, d, swell=1.0, bright=900):
    """dissonant string-like pad: many detuned saws per note, slow vibrato, swell"""
    t = T(d); x = np.zeros(len(t))
    for f in chord:
        for det in (-0.006, -0.002, 0.003, 0.007):
            vib = 1 + 0.0035 * np.sin(2 * np.pi * (5.2 + det * 100) * t + rng.random() * 6)
            x += saw(f * (1 + det), t * vib, rng.random()) * 0.25
    sw = np.clip(t / (d * 0.55), 0, 1) ** (1.5 * swell)
    y = lp(x, bright) * (0.25 + 0.75 * sw) * env(len(t), 0.6, 1.2)
    return fx(y * 0.18, Chorus(rate_hz=0.3, depth=0.35, mix=0.5), HALL())


def drone(d, f=36.7, cutoff=260):
    t = T(d); x = np.zeros(len(t))
    for mult, amp in ((1, 1), (0.5, 0.6), (1.5, 0.35), (2, 0.25)):
        for det in (-0.004, 0.004):
            x += saw(f * mult * (1 + det), t, rng.random()) * amp
    lfo = 0.65 + 0.35 * np.sin(2 * np.pi * t / 9.0)
    y = lp(x, cutoff) * lfo + lp(noise(d), 120) * 0.25
    return fx(y * 0.22 * env(len(t), 2.0, 2.0), Chorus(rate_hz=0.15, depth=0.5, mix=0.6), HALL())


def glide(d=4.0, f0=180, f1=120):
    """distant whale-like call (underwater)"""
    t = T(d); f = f0 + (f1 - f0) * (t / d) ** 0.7 + 6 * np.sin(2 * np.pi * 0.8 * t)
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * t / d) ** 2
    return fx(s * 0.12, LowpassFilter(900), Reverb(room_size=0.98, wet_level=0.7, dry_level=0.2, width=1.0))


def arp(d, notes, rate=8, bright=2200):
    """pulsing synth arpeggio (scene 3)"""
    t = T(d); out = np.zeros(len(t)); step = 1 / rate
    for i in range(int(d * rate)):
        f = notes[i % len(notes)]; nd = step * 0.9; tt = T(nd)
        s = (saw(f, tt) * 0.5 + np.sign(np.sin(2 * np.pi * f * 0.5 * tt)) * 0.25) * np.exp(-tt * 14)
        o = int(i * step * SR); out[o:o + len(tt)] += s[:len(out) - o]
    y = lp(out, bright) * env(len(t), 1.0, 1.5)
    return fx(y * 0.12, Delay(delay_seconds=0.375, feedback=0.35, mix=0.3), ROOM())


# =============================================================== sound effects
def sub_boom(d=3.0, f0=40): return hit(d)


def clank(f=150, d=1.6):
    t = T(d)
    s = sum(np.sin(2 * np.pi * f * k * t + k) * np.exp(-t * (2.5 + k)) / k for k in (1, 2.76, 5.4, 8.9, 13.3))
    s += lp(noise(d), 3000) * np.exp(-t * 40)
    return fx(s * 0.5, METAL())


def creak(d=2.2):
    """heavy metal door groan: resonant noise with a slowly bending pitch"""
    t = T(d); f = 70 + 25 * np.sin(2 * np.pi * 0.7 * t) + 10 * t
    s = saw(1, np.cumsum(f) / SR) * (0.6 + 0.4 * np.sin(2 * np.pi * 11 * t)) * env(len(t), 0.2, 0.5)
    return fx(lp(s, 700) * 0.35, METAL())


def hiss(d=2.4):
    t = T(d); return fx(lp(hp(noise(d), 1200), 6000) * np.exp(-t * 0.9) * 0.12 * env(len(t), 0.01, 0.6), ROOM())


def bubbles(d=3.0, n=26):
    out = np.zeros(int(d * SR))
    for _ in range(n):
        o = int(rng.uniform(0, d - 0.2) * SR); bd = rng.uniform(0.04, 0.12); tt = T(bd)
        f = rng.uniform(300, 900) * (1 + 3 * tt / bd)
        s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-tt * 30) * rng.uniform(0.05, 0.2)
        out[o:o + len(tt)] += s
    return fx(out, LowpassFilter(2500), Reverb(room_size=0.9, wet_level=0.5, dry_level=0.6))


def step(heavy=1.0):
    d = 0.5; t = T(d)
    s = np.sin(2 * np.pi * 62 * t) * np.exp(-t * 26) * heavy + lp(noise(d), 900) * np.exp(-t * 40) * 0.6
    s += hp(noise(d), 3500) * np.exp(-t * 70) * 0.25      # boot buckle / grating tick
    return s * 0.8


def beep(f=1800, d=0.1, n=1, gap=0.07):
    out = np.zeros(int((d + gap) * n * SR) + 10)
    for i in range(n):
        t = T(d); b = np.sin(2 * np.pi * f * t) * 0.3 + np.sin(2 * np.pi * f * 2 * t) * 0.08
        o = int(i * (d + gap) * SR); out[o:o + len(t)] += b * env(len(t), 0.003, 0.02)
    return fx(out, ROOM())


def alarm(d=2.0):
    t = T(d); f = 600 + 300 * (np.sin(2 * np.pi * 1.6 * t) > 0)
    s = saw(1, np.cumsum(f) / SR) * 0.15
    return fx(lp(s, 2500) * env(len(t), 0.05, 0.4), METAL())


def gunshot():
    d = 2.5; t = T(d)
    s = noise(d) * np.exp(-t * 40) * 1.2 + np.sin(2 * np.pi * 85 * t) * np.exp(-t * 12) * 1.5
    s = np.tanh(s * 1.5)
    tail = lp(noise(d), 500) * np.exp(-t * 2.0) * 0.25
    return fx(s * 0.7 + tail, Compressor(threshold_db=-8, ratio=6), Reverb(room_size=0.85, wet_level=0.4, dry_level=0.8, width=1.0))


def ricochet(d=1.0):
    t = T(d); f = 3500 * np.exp(-t * 1.6) + 800
    s = np.sin(2 * np.pi * np.cumsum(f) / SR) * np.exp(-t * 3.5) * 0.3
    return fx(s, Delay(delay_seconds=0.09, feedback=0.3, mix=0.25), ROOM())


def punch():
    d = 0.8; t = T(d)
    s = np.sin(2 * np.pi * 80 * t * (1 + np.exp(-t * 30))) * np.exp(-t * 11) + noise(d) * np.exp(-t * 45) * 0.9
    s += hp(noise(d), 2000) * np.exp(-t * 80) * 0.5    # slap
    return fx(np.tanh(s * 1.3) * 0.8, ROOM())


def glass(d=3.0):
    t = T(d); out = lp(hp(noise(d), 4000), 9000) * np.exp(-t * 2.5) * 0.08
    for _ in range(55):
        o = int(rng.uniform(0, d * 0.75) * SR); f = rng.uniform(2500, 9000); n = int(0.3 * SR); tt = np.arange(n) / SR
        seg = np.sin(2 * np.pi * f * tt) * np.exp(-tt * rng.uniform(12, 40)) * rng.uniform(0.04, 0.16)
        out[o:o + n] += seg[:len(out) - o]
    return fx(out, HALL())


def thunder(d=5.0):
    t = T(d); crack = hp(noise(d), 1200) * np.exp(-t * 14) * 0.8
    rumble = lp(noise(d), 180) * (np.exp(-t * 0.7) * (1 + 0.7 * np.sin(2 * np.pi * 2.3 * t) * np.sin(2 * np.pi * 0.9 * t))) * 2.5
    return fx((crack + rumble) * env(len(t), 0.003, 1.5), Compressor(threshold_db=-10, ratio=3), HALL())


def rain_bed(d):
    t = T(d); n = lp(hp(noise(d), 1500), 7000) * 0.03 + lp(noise(d), 700) * 0.05
    drops = np.zeros(len(t)); idx = rng.integers(0, len(t), int(d * 90)); drops[idx] = rng.uniform(0.05, 0.25, len(idx))
    drops = hp(drops, 3000)
    st = np.vstack([n + drops, np.roll(n, 4801) + np.roll(drops, 2400)])
    return st * env(len(t), 0.8, 0.8)


def static(d=1.5):
    t = T(d); n = lp(hp(noise(d), 1200), 5500) * 0.1
    gate = (np.sin(2 * np.pi * 11 * t + np.sin(2 * np.pi * 2.7 * t) * 5) > -0.2)
    tone = np.sin(2 * np.pi * 1200 * t) * 0.04 * (np.sin(2 * np.pi * 3 * t) > 0.6)
    return fx((n * gate + tone) * env(len(t), 0.02, 0.3), Distortion(drive_db=8), LowpassFilter(6000))


def glitch(d=1.3):
    t = T(d); out = np.zeros(len(t))
    for _ in range(int(d * 22)):
        o = int(rng.uniform(0, d - 0.06) * SR); n = int(rng.uniform(0.015, 0.06) * SR)
        f = rng.choice([110, 220, 440, 1760, 3520])
        out[o:o + n] += np.sign(np.sin(2 * np.pi * f * np.arange(n) / SR)) * 0.16
    out += hp(noise(d), 2500) * 0.07 * (np.sin(2 * np.pi * 13 * t) > 0)
    return fx(out * 0.6, Distortion(drive_db=10), LowpassFilter(6500), ROOM())


def rewind(d=1.6):
    t = T(d); f = 1100 * np.exp(-t * 2.4) + 90
    s = saw(1, np.cumsum(f) / SR) * 0.15 + hp(noise(d), 3000) * 0.1 * (np.sin(2 * np.pi * 18 * t) > 0)
    return fx(lp(s, 5000) * env(len(t), 0.05, 0.3), Chorus(rate_hz=4, depth=0.8), ROOM())


def steam(d=3.0):
    t = T(d); return fx(lp(hp(noise(d), 800), 5000) * 0.12 * env(len(t), 0.25, 1.2), ROOM())


def hum(d, f=60):
    t = T(d); s = np.sin(2 * np.pi * f * t) * 0.5 + np.sin(2 * np.pi * f * 3 * t) * 0.15 + saw(f * 2, t) * 0.05
    s *= 0.75 + 0.25 * np.sin(2 * np.pi * 0.3 * t)
    return fx(lp(s, 600) * 0.12 * env(len(t), 0.5, 0.5), ROOM())


def sonar(d=4.0):
    t = T(d); s = np.sin(2 * np.pi * 1180 * t) * np.exp(-t * 3)
    return fx(s * 0.18, Delay(delay_seconds=0.9, feedback=0.45, mix=0.5), Reverb(room_size=0.95, wet_level=0.6, dry_level=0.6))


# =============================================================== mixing helpers
class Bus:
    def __init__(self, n): self.x = np.zeros((2, n))

    def add(self, t, snd, g=1.0, p=0.0):
        snd = np.asarray(snd, dtype=np.float64)
        if snd.ndim == 1: snd = pan(snd, p)
        o = int(max(0, t) * SR); n = min(snd.shape[1], self.x.shape[1] - o)
        if n > 0: self.x[:, o:o + n] += snd[:, :n] * g


def score(bus, total):
    sh = lambda n: (t0(n), t0(n) + S[n]['dur'])
    # ---------- scene 1: underwater dread (D minor-ish, root 36.7 Hz)
    s1a, s1b = 0.0, t0('panels')
    bus.add(s1a, drone(s1b - s1a + 2, 36.7, 240), 1.0)
    bus.add(1.0, glide(5.0, 200, 130), 0.9, -0.5); bus.add(7.5, glide(4.5, 160, 110), 0.8, 0.6)
    bus.add(3.0, sonar(5.0), 0.6, 0.3)
    for i, bt in enumerate(np.arange(4.0, s1b - 3, 7.0)):
        bus.add(bt, bell((293.7, 311.1)[i % 2]), 0.32, (-0.4, 0.4)[i % 2])
    bus.add(t0('title') - 2.6, riser(2.6), 0.8)
    bus.add(t0('title'), braam(5.0, 36.7), 1.0)
    bus.add(t0('cell'), strings([146.8, 155.6, 220.0], S['cell']['dur'] + S['rudra_cell']['dur'], 1.0, 700), 0.9)
    bus.add(L0(6) - 0.1, bell(587.3, 4), 0.25, 0.5)
    # ---------- scene 2: heist tension: ticking + pulse + pluck motif (E minor, root 41.2)
    s2a, s2b = t0('panels'), t0('signal')
    bus.add(s2a, drone(s2b - s2a + 2, 41.2, 300), 0.8)
    for k, tt in enumerate(np.arange(s2a, s2b - 1, 0.5)):
        bus.add(tt, tick(f=2800 if k % 2 else 2300), 0.35, 0.3 if k % 2 else -0.3)
    pulse = np.arange(s2a + 0.0, s2b - 1, 0.25)
    for k, tt in enumerate(pulse):
        d = 0.22; x = T(d); f = 82.4 if (k // 8) % 4 != 3 else 77.8
        b = lp(saw(f, x) * np.exp(-x * 12), 400) * 0.35
        bus.add(tt, b, 0.5 if k % 4 == 0 else 0.3)
    motif = [329.6, 392.0, 370.0, 311.1]
    for k, tt in enumerate(np.arange(s2a + 1.0, s2b - 2, 2.0)):
        bus.add(tt, fx(pluck_fast(motif[k % 4]), HALL())[0], 0.5, (-0.3, 0.3)[k % 2])
    bus.add(t0('panels') + 0.1, braam(4.0, 41.2, 0.8), 0.7)
    bus.add(t0('gun') + 0.65, hit(3.0), 0.9)
    bus.add(t0('alley_fight') - 0.1, strings([164.8, 174.6, 246.9], S['alley_fight']['dur'] + 1, 0.6, 1100), 0.8)
    bus.add(t0('mask') - 1.8, riser(1.8), 0.7)
    bus.add(t0('mask'), braam(5.5, 41.2, 1.2), 1.0)
    # ---------- scene 3: electronic, storm (F# minor, root 46.25)
    s3a, s3b = t0('signal'), t0('rudra_glass')
    bus.add(s3a, drone(s3b - s3a + 2, 46.25, 320), 0.8)
    bus.add(s3a + 0.5, arp(s3b - s3a - 6, [185.0, 220.0, 277.2, 220.0, 185.0, 246.9, 277.2, 329.6], 8), 0.9)
    bus.add(t0('port') - 0.2, strings([92.5, 98.0, 138.6], S['port']['dur'] + S['split']['dur'], 0.8, 900), 0.7)
    bus.add(t0('split'), braam(3.5, 46.25, 0.7), 0.7)
    bus.add(t0('sky'), strings([185.0, 277.2, 370.0, 415.3], S['sky']['dur'] + 1, 1.0, 1600), 0.7)   # brief "beauty" before dread
    # ---------- scene 4: dread (C# cluster, root 34.65)
    s4a = t0('rudra_glass')
    bus.add(s4a, drone(total - s4a, 34.65, 200), 1.0)
    cl = S['rudra_glass']['dur'] + S['shunya_glass']['dur']
    bus.add(s4a, strings([138.6, 146.8, 155.6, 207.7, 220.0], cl + 0.6, 2.0, 1300), 1.2)
    bus.add(L0(23) - 2.2, riser(2.2), 0.9)
    bus.add(t0('rudra_wide'), braam(4.5, 34.65, 1.4), 1.2)
    bus.add(t0('rudra_wide'), heartbeat(3, 78), 1.1)
    bus.add(t0('rudra_end'), heartbeat(4, 70), 0.8)
    bus.add(t0('doors') + 1.8, braam(5.0, 34.65, 0.9), 1.0)
    for i, bt in enumerate(np.arange(t0('black_vo') + 0.5, t0('stamp') - 1, 2.6)):
        bus.add(bt, bell((277.2, 293.7)[i % 2], 5.0), 0.3, (-0.5, 0.5)[i % 2])
    bus.add(t0('stamp') - 0.6, riser(1.1), 0.9)
    bus.add(t0('stamp') + 0.55, braam(6.0, 34.65, 1.6), 1.3)


def design(bus):
    # scene 1
    bus.add(0.0, bubbles(6.0), 0.8); bus.add(6.5, bubbles(5.0, 18), 0.6)
    bus.add(0.3, whoosh(3.0), 0.6)
    g = t0('gate'); bus.add(g + 0.15, clank(110), 0.9); bus.add(g + 0.3, creak(2.4), 1.0); bus.add(g + 0.5, hiss(2.6), 0.8)
    bus.add(g + 2.4, hit(2.5), 0.6)
    c = t0('corridor')
    for k in range(int(S['corridor']['dur'] / 0.62)):
        st = fx(step(1.0), METAL())
        bus.add(c + 0.25 + k * 0.62, st, 0.55 if k % 2 else 0.45)
    bus.add(c, hum(S['corridor']['dur'] + 0.5, 50), 0.8)
    bus.add(c + 1.6, beep(2200, 0.06, 2, 0.05), 0.35, 0.3); bus.add(c + 7.0, beep(2200, 0.06, 2, 0.05), 0.35, 0.3)
    ce = t0('cell'); bus.add(ce - 0.2, whoosh(0.7), 0.5)
    bus.add(ce, hum(S['cell']['dur'] + S['rudra_cell']['dur'], 60), 1.0)
    bus.add(ce + 0.2, beep(1500, 0.12, 1), 0.5, -0.4); bus.add(L0(5) + 1.4, beep(2400, 0.08, 2), 0.6, -0.4)
    bus.add(t0('rudra_cell') - 0.1, whoosh(0.5), 0.4)
    # scene 2
    p = t0('panels')
    for k in range(3):
        bus.add(p + 0.75 + k * 2.1, whoosh(0.5), 0.6); bus.add(p + 1.1 + k * 2.1, punch(), 0.4, (-0.4, 0, 0.4)[k])
    bus.add(t0('rudra_zurich') - 0.1, whoosh(0.5), 0.45)
    bus.add(t0('shunya_cu') - 0.1, whoosh(0.5), 0.4)
    al = t0('alley'); bus.add(al, rain_bed(S['alley']['dur'] + S['gun']['dur'] + S['alley_fight']['dur'] + 0.5), 1.0)
    gu = t0('gun'); bus.add(gu + 0.75, gunshot(), 1.0); bus.add(gu + 0.85, ricochet(), 0.9, 0.6); bus.add(gu + 0.85, glass(1.4), 0.25, 0.5)
    dd = LINES[13]['dur']
    bus.add(L0(13) + dd * 0.42, clank(80, 1.0), 0.7); bus.add(L0(13) + dd * 0.43, hit(1.5), 0.4)
    bus.add(L0(13) + dd * 0.84, whoosh(0.3), 0.6)
    bus.add(L0(13) + dd * 0.86, punch(), 1.0); bus.add(L0(13) + dd * 0.87, hit(2.0), 0.7)
    m = t0('mask'); bus.add(m + 0.15, glass(3.5), 1.0)
    # scene 3
    sg = t0('signal'); bus.add(sg + 0.1, static(2.2), 0.8, -0.3); bus.add(L0(15) + 4.0, static(1.0), 0.5, 0.4)
    for k in range(5):
        bus.add(t0('map') + 0.3 + k * 0.55, beep(980, 0.09, 1), 0.45, -0.6 + k * 0.3)
    po = t0('port'); bus.add(po + 0.45, thunder(5.0), 1.0); bus.add(po + 2.55, thunder(4.0), 0.8)
    bus.add(po, rain_bed(S['port']['dur'] + 1.2), 1.6)
    sp = t0('split'); bus.add(sp + 0.2, alarm(S['split']['dur'] - 0.4), 0.5, -0.6)
    bus.add(L0(19) + 3.0, steam(3.0), 0.9, 0.6); bus.add(L0(19) + 3.5, static(1.3), 0.6, 0.6)
    sk = t0('sky'); bus.add(sk - 0.3, whoosh(2.0), 0.5)
    for k in range(4):
        bus.add(sk + 1.0 + k * 1.6, fx(np.sin(2 * np.pi * 660 * T(0.3)) * env(int(0.3 * SR), 0.01, 0.2) * 0.2, HALL())[0], 0.4, (-0.5, 0.0, 0.5, 0.0)[k])
    # scene 4
    rg = t0('rudra_glass'); bus.add(rg, hum(S['rudra_glass']['dur'] + S['shunya_glass']['dur'] + 3, 55), 1.0)
    d23 = LINES[23]['dur']
    bus.add(L0(23) + d23 * 0.40, glitch(1.2), 0.9); bus.add(L0(23) + d23 * 0.42, rewind(1.6), 0.8)
    dr = t0('doors'); bus.add(dr + 0.2, hiss(2.0), 0.7); bus.add(dr + 0.3, creak(1.6), 0.8)
    bus.add(dr + 1.75, clank(95, 2.0), 1.0); bus.add(dr + 1.8, hit(3.0), 1.0)
    st = t0('stamp'); bus.add(st + 0.55, punch(), 1.0); bus.add(st + 0.6, hit(3.5), 1.0)


def read_wav(p):
    with wave.open(p) as w:
        a = np.frombuffer(w.readframes(w.getnframes()), np.int16).astype(np.float64) / 32768
        if w.getnchannels() == 2: a = a.reshape(-1, 2).mean(1)
        return a


def mix(out_path):
    n = int((TOTAL + 0.5) * SR)
    voice, music, sfx = Bus(n), Bus(n), Bus(n)
    for ln in LINES.values():
        voice.add(ln['t0'], read_wav(os.path.join(HERE, 'audio', ln['file'])), 1.0, 0.0)
    score(music, TOTAL + 0.5)
    design(sfx)
    # side-chain duck: music and effects dip while somebody speaks
    e = np.abs(voice.x[0]); k = int(0.3 * SR)
    sm = np.convolve(e, np.ones(k) / k, 'same')
    duck = 1 - 0.6 * np.clip(sm / 0.04, 0, 1)
    mus = fx(music.x, HighpassFilter(28), Compressor(threshold_db=-18, ratio=2.5)) * duck
    eff = fx(sfx.x, HighpassFilter(30)) * (0.6 + 0.4 * duck)
    master = voice.x * 1.0 + mus * 0.75 + eff * 0.7
    master = fx(master, Compressor(threshold_db=-14, ratio=2.0, attack_ms=15, release_ms=200), Limiter(threshold_db=-1.0))
    master /= max(1e-6, np.max(np.abs(master))) / 0.95
    pcm = (master.T * 32767).astype(np.int16)
    with wave.open(out_path, 'wb') as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())
    # stems too, for re-mixing in an editor
    for name, b in (('music', mus), ('sfx', eff)):
        x = b / max(1e-6, np.max(np.abs(b))) * 0.9
        with wave.open(os.path.join(HERE, 'audio', f'stem_{name}.wav'), 'wb') as w:
            w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T * 32767).astype(np.int16).tobytes())


if __name__ == '__main__':
    mix(os.path.join(HERE, 'audio', 'mix.wav'))
    print('mix ok', round(TOTAL, 1), 's')
