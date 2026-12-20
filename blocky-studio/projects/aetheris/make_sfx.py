"""Synthesises the Aetheris sound effects into sfx/<name>.wav (48 kHz mono, 16-bit). No recordings: every sound is built here.
usage: .venv/bin/python projects/aetheris/make_sfx.py   (run from the studio folder)"""
import os, json, wave
import numpy as np

SR = 48000
OUT = "sfx"
rng = np.random.default_rng(11)
T = lambda d: np.arange(int(d * SR)) / SR

def band(x, lo, hi, soft=0.15):
    """band-pass by spectrum mask with soft edges (lo/hi in Hz; None = open)"""
    X = np.fft.rfft(x); f = np.fft.rfftfreq(len(x), 1 / SR); m = np.ones_like(f)
    if lo: m *= 1 / (1 + (lo / np.maximum(f, 1)) ** (2 / soft * 0.1 + 2))
    if hi: m *= 1 / (1 + (f / hi) ** (2 / soft * 0.1 + 2))
    return np.fft.irfft(X * m, len(x))
def noise(d): return rng.standard_normal(int(d * SR))
def env_ad(t, a, d): return np.clip(t / max(a, 1e-4), 0, 1) * np.exp(-np.maximum(0, t - a) / d)
def reverb(x, rt=1.2, mix=0.3, bright=6000):
    n = int(rt * SR); t = np.arange(n) / SR
    ir = band(rng.standard_normal(n), 200, bright) * np.exp(-t / (rt / 6.9))
    ir[0] = 0; ir /= np.sqrt((ir ** 2).sum()) + 1e-9
    wet = np.fft.irfft(np.fft.rfft(x, len(x) + n) * np.fft.rfft(ir, len(x) + n), len(x) + n)
    y = np.pad(x, (0, n)) * (1 - mix) + wet * mix * 1.0
    return y
def norm(x, peak=0.9): return x / (np.abs(x).max() + 1e-9) * peak
def fade(x, a=0.005, r=0.05):
    x = x.copy(); na, nr = int(a * SR), int(r * SR)
    if na: x[:na] *= np.linspace(0, 1, na)
    if nr: x[-nr:] *= np.linspace(1, 0, nr)
    return x
def loopable(x, xf=0.6):
    """crossfade the tail into the head so the layer loops without a seam"""
    n = int(xf * SR); a, b = x[:n], x[-n:]; w = np.linspace(0, 1, n)
    y = x[:-n].copy(); y[:n] = a * w + b * (1 - w); return y
def save(name, x, peak=0.9):
    x = norm(np.asarray(x, np.float64), peak)
    with wave.open(os.path.join(OUT, name + ".wav"), "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(x, -1, 1) * 32767).astype(np.int16).tobytes())
    print(f"{name:14s} {len(x) / SR:5.2f} s")
def tone(t, f, ph=0.0): return np.sin(2 * np.pi * np.cumsum(np.broadcast_to(f, t.shape)) / SR + ph)

# ---------- air and wings
def wind_high():
    d = 8.0; t = T(d); x = np.zeros_like(t)
    for lo, hi, g, rate in ((300, 1400, 1.0, 0.11), (1400, 5200, 0.45, 0.17), (90, 400, 0.6, 0.07)):
        m = 0.55 + 0.45 * np.sin(2 * np.pi * rate * t + rng.uniform(0, 6)) * np.sin(2 * np.pi * rate * 0.37 * t + 1)
        x += band(noise(d), lo, hi) * m * g
    return loopable(x)
def wing_burst():
    d = 1.6; t = T(d)
    sweep = band(noise(d), 250, 3500) * env_ad(t, 0.18, 0.35)
    flutter = band(noise(d), 600, 6000) * (0.5 + 0.5 * np.sign(np.sin(2 * np.pi * 17 * t))) * env_ad(t, 0.05, 0.25) * 0.5
    thump = tone(t, 70 + 60 * np.exp(-t / 0.05)) * env_ad(t, 0.005, 0.12) * 0.8
    shimmer = sum(tone(t, f * (1 + 0.003 * np.sin(2 * np.pi * 5 * t))) / (k + 1) for k, f in enumerate((1568, 2093, 2637, 3136))) * env_ad(t, 0.12, 0.5) * 0.18
    return reverb(sweep + flutter + thump + shimmer, 1.4, 0.3)

# ---------- metal
def sword_shing():
    d = 1.8; t = T(d)
    scrape = band(noise(d), 2500, 9000) * env_ad(t, 0.12, 0.06) * 0.6
    ring = sum(a * tone(t, f * (1 + 0.002 * np.sin(2 * np.pi * 6 * t))) * env_ad(t - 0.1, 0.004, dec) * (t > 0.1)
               for f, a, dec in ((2210, 1.0, 0.7), (3530, 0.7, 0.5), (5180, 0.45, 0.35), (7940, 0.3, 0.2), (1320, 0.4, 0.9)))
    return reverb(scrape + ring * 0.5, 1.1, 0.25, 9000)
def metal_clank():
    d = 1.0; t = T(d)
    body = sum(a * tone(t, f) * np.exp(-t / dec) for f, a, dec in ((310, 1, 0.25), (870, 0.8, 0.16), (1410, 0.6, 0.1), (2290, 0.45, 0.07), (3650, 0.3, 0.05)))
    hit = band(noise(d), 400, 6000) * np.exp(-t / 0.012)
    return reverb(body * 0.5 + hit, 0.9, 0.35)
def gear_grind():
    d = 8.0; t = T(d)
    rumble = band(noise(d), 40, 220) * 1.2
    hum = (tone(t, 55) + 0.5 * tone(t, 110.4) + 0.3 * tone(t, 166)) * 0.25 * (0.8 + 0.2 * np.sin(2 * np.pi * 0.3 * t))
    ticks = np.zeros_like(t)
    for k in range(int(d * 2.5)):
        i = int((k / 2.5 + rng.uniform(-0.01, 0.01)) * SR); seg = T(0.12)
        c = band(noise(0.12), 800, 5000) * np.exp(-seg / 0.015) * 0.5 + sum(tone(seg, f) * np.exp(-seg / 0.04) for f in (620, 1480)) * 0.15
        ticks[i:i + len(c)] += c[: len(t) - i]
    squeal = band(noise(d), 1800, 2600) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.21 * t)) ** 4 * 0.25
    return loopable(rumble + hum + ticks + squeal)
def gate_creak():
    d = 3.2; t = T(d)
    f = 95 + 35 * np.sin(2 * np.pi * 0.7 * t) + 20 * np.sin(2 * np.pi * 2.3 * t)
    saw = sum(tone(t, f * k) / k for k in range(1, 18))
    stick = 0.6 + 0.4 * np.sign(np.sin(2 * np.pi * (f / 9) * t / 4))
    creak = band(saw * stick, 150, 2400) * np.clip(t / 0.2, 0, 1) * np.clip((d - t) / 0.6, 0, 1)
    groan = band(noise(d), 60, 300) * 0.8 * np.clip(t / 0.4, 0, 1) * np.clip((d - t) / 1, 0, 1)
    return reverb(creak * 0.5 + groan, 1.8, 0.35)
def gate_slam():
    d = 2.0; t = T(d)
    boom = tone(t, 38 + 50 * np.exp(-t / 0.06)) * np.exp(-t / 0.5)
    crack = band(noise(d), 200, 4000) * np.exp(-t / 0.03)
    clang = sum(a * tone(t, f) * np.exp(-t / dec) for f, a, dec in ((180, 1, 0.6), (452, 0.6, 0.4), (733, 0.4, 0.3), (1210, 0.25, 0.2)))
    return reverb(boom * 1.2 + crack * 0.7 + clang * 0.35, 2.4, 0.45)
def boom_low():
    d = 3.0; t = T(d)
    sub = tone(t, 30 + 40 * np.exp(-t / 0.12)) * np.exp(-t / 0.9)
    air = band(noise(d), 50, 500) * np.exp(-t / 0.35) * 0.6
    return reverb(sub + air, 2.0, 0.3, 2000)

# ---------- magic and bells
def chime_gold():
    d = 3.4; t = T(d); x = np.zeros_like(t)
    for k, m in enumerate((84, 88, 91, 96, 100)):                      # C6 E6 G6 C7 E7, rolled
        f = 440 * 2 ** ((m - 69) / 12); s = t - k * 0.07
        x += (tone(t, f) + 0.3 * tone(t, f * 2.76) + 0.15 * tone(t, f * 5.4)) * env_ad(s, 0.003, 0.9) * (s > 0) / (1 + 0.2 * k)
    sparkle = band(noise(d), 6000, 14000) * env_ad(t, 0.02, 0.4) * 0.15
    return reverb(x + sparkle, 2.4, 0.45, 12000)
def bell_toll():
    d = 6.0; t = T(d); f0 = 196
    parts = ((0.5, 1.0, 3.2), (1.0, 0.8, 2.6), (1.19, 0.5, 2.0), (1.5, 0.45, 1.8), (2.0, 0.4, 1.4), (2.51, 0.25, 1.0), (3.01, 0.2, 0.8), (4.07, 0.12, 0.5))
    x = sum(a * tone(t, f0 * r * (1 + 0.0015 * np.sin(2 * np.pi * 1.3 * t))) * env_ad(t, 0.004, dec) for r, a, dec in parts)
    x += band(noise(d), 800, 5000) * np.exp(-t / 0.02) * 0.3
    return reverb(x, 3.0, 0.45)
def rune_hum():
    d = 8.0; t = T(d)
    base = sum(a * (tone(t, f) + tone(t, f + beat)) for f, a, beat in ((55, 1, 0.3), (110, 0.6, 0.45), (165, 0.35, 0.6), (220, 0.2, 0.25)))
    air = band(noise(d), 2000, 7000) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.25 * t)) * 0.25
    glass = sum(tone(t, f) for f in (1318.5, 1975.5)) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.13 * t + 1)) * 0.05
    return loopable(base * 0.4 * (0.85 + 0.15 * np.sin(2 * np.pi * 0.5 * t)) + air + glass)

# ---------- the System
def sys_open():
    d = 0.7; t = T(d)
    up = tone(t, 520 + 1400 * np.clip(t / 0.12, 0, 1) ** 0.6) * env_ad(t, 0.004, 0.09) * 0.6
    ping = (tone(t, 1760) + 0.4 * tone(t, 2637)) * env_ad(t - 0.09, 0.002, 0.16) * (t > 0.09) * 0.5
    sweep = band(noise(d), 3000, 11000) * env_ad(t, 0.06, 0.08) * 0.25
    return reverb(up + ping + sweep, 0.6, 0.2, 12000)
def sys_blip():
    d = 0.3; t = T(d)
    return reverb((tone(t, 1320) + 0.3 * tone(t, 2640)) * env_ad(t, 0.002, 0.05) + (tone(t, 1760) * env_ad(t - 0.07, 0.002, 0.05) * (t > 0.07)), 0.4, 0.15)
def sys_error():
    d = 1.1; t = T(d)
    sq = np.sign(tone(t, 92)) * 0.5 + np.sign(tone(t, 138.5)) * 0.3
    gate = (np.floor(t * 22) % 3 != 1) * env_ad(t, 0.003, 0.35)
    crush = np.round(sq * 4) / 4
    beeps = tone(t, np.where(t < 0.16, 880, 440)) * ((t < 0.13) | ((t > 0.18) & (t < 0.42))) * 0.5
    hiss = band(noise(d), 2000, 9000) * (rng.random(len(t)) < 0.03) * 2 * env_ad(t, 0.01, 0.3)
    return reverb(band(crush * gate, 60, 5000) + beeps + hiss, 0.7, 0.2)
def sys_glitch():
    d = 0.5; t = T(d)
    hold = np.repeat(rng.standard_normal(int(d * SR) // 40 + 1), 40)[: len(t)]
    gate = (rng.random(int(d * 60) + 1)[(t * 60).astype(int)] < 0.55)
    tonal = np.sign(tone(t, 180 + 400 * rng.random())) * 0.3
    return band((hold + tonal) * gate * env_ad(t, 0.002, 0.18), 120, 8000)

# ---------- people
def voice(d, f0, vowels, rate, laugh=False):
    """one synthetic voice: a glottal pulse train through two formants, chopped into syllables"""
    t = T(d)
    f = f0 * (1 + 0.04 * np.sin(2 * np.pi * rng.uniform(3, 6) * t) + (0.25 * np.exp(-((t * rate) % 1) * 3) if laugh else 0))
    ph = np.cumsum(f) / SR; pulse = np.maximum(0, np.sin(2 * np.pi * ph)) ** 6 - 0.1
    syl = (t * rate + rng.uniform(0, 1)) % 1
    amp = np.clip(np.sin(np.pi * np.clip(syl / (0.55 if laugh else 0.8), 0, 1)), 0, 1) ** (1.2 if laugh else 0.7)
    breath = band(noise(d), 1200, 4000) * 0.15 * (amp if laugh else 0.3)
    out = np.zeros_like(t); seg = int(SR / rate)
    for i in range(0, len(t), seg):                                      # a new vowel each syllable
        F1, F2 = vowels[rng.integers(len(vowels))]; c = pulse[i:i + seg]
        out[i:i + len(c)] = band(c, F1 * 0.7, F1 * 1.3) + 0.5 * band(c, F2 * 0.8, F2 * 1.2)
    return (out + breath) * amp
def crowd_murmur():
    d = 8.0; x = np.zeros(int(d * SR)); V = [(700, 1200), (500, 1700), (400, 2100), (600, 1000), (350, 900)]
    for k in range(34):
        f0 = rng.choice([rng.uniform(95, 140), rng.uniform(170, 240)])
        v = voice(d, f0, V, rng.uniform(3.2, 5.0)) * rng.uniform(0.3, 1.0)
        on = np.clip(np.sin(2 * np.pi * rng.uniform(0.05, 0.12) * T(d) + rng.uniform(0, 6)) + 0.3, 0, 1)
        x += np.roll(v * on, rng.integers(len(x)))
    return loopable(reverb(band(x, 150, 4500), 1.6, 0.35)[: int(d * SR)])
def crowd_laugh():
    d = 3.4; x = np.zeros(int(d * SR)); V = [(750, 1250), (680, 1100), (800, 1350)]
    for k in range(30):
        f0 = rng.choice([rng.uniform(110, 170), rng.uniform(200, 300)])
        n = rng.uniform(1.4, 2.8); st = rng.uniform(0, 0.5)
        v = voice(n, f0, V, rng.uniform(4.5, 6.5), laugh=True) * np.clip(np.linspace(1.2, 0, int(n * SR)), 0, 1) * rng.uniform(0.4, 1.0)
        i = int(st * SR); x[i:i + len(v)] += v[: len(x) - i]
    return reverb(band(x, 150, 5000), 1.5, 0.35)

# ---------- the shadow (Part 2)
def void_drone():
    """a layer: a sub drone that beats slowly, dark air over it"""
    d = 8.0; t = T(d)
    x = sum(tone(t, f * (1 + 0.002 * np.sin(2 * np.pi * 0.13 * t + k))) * g for k, (f, g) in enumerate(((36.7, 1.0), (55.0, 0.6), (73.4, 0.35), (36.9, 0.8))))
    x *= 0.7 + 0.3 * np.sin(2 * np.pi * 0.21 * t)
    x += band(noise(d), 60, 500) * (0.5 + 0.5 * np.sin(2 * np.pi * 0.09 * t)) * 0.5
    return loopable(x)
def shadow_rise():
    """a swell that sucks in and lands: reversed hiss, a falling-then-rising sub, a low thump at the end"""
    d = 3.2; t = T(d); u = t / d
    hiss = band(noise(d), 300, 7000) * u ** 2.2
    sub = tone(t, 28 + 50 * u ** 2) * u ** 1.5 * 0.9
    choir = sum(tone(t, f * (1 + 0.004 * np.sin(2 * np.pi * 4.5 * t))) for f in (110, 130.8, 164.8)) * u ** 3 * 0.12
    x = hiss + sub + choir
    n = int(2.6 * SR); tt = t[n:] - t[n]
    x[n:] += tone(tt, 45 + 40 * np.exp(-tt / 0.06)) * env_ad(tt, 0.004, 0.25) * 1.4
    return reverb(x, 2.0, 0.35, 3000)
def mist_hiss():
    """a layer: cold breath, low and slow"""
    d = 6.0; t = T(d)
    x = band(noise(d), 200, 2200) * (0.55 + 0.45 * np.sin(2 * np.pi * 0.23 * t) * np.sin(2 * np.pi * 0.07 * t + 1))
    return loopable(x)
def glass_shatter():
    d = 2.4; t = T(d); x = band(noise(d), 1800, 14000) * env_ad(t, 0.002, 0.08) * 1.4
    x += band(noise(d), 400, 3000) * env_ad(t, 0.003, 0.05)
    for k in range(40):   # tinkling shards
        st = rng.uniform(0.02, 1.4); f = rng.uniform(2500, 7500); i = int(st * SR); tt = t[: len(t) - i]
        x[i:] += tone(tt, f) * env_ad(tt, 0.001, rng.uniform(0.02, 0.09)) * rng.uniform(0.1, 0.35)
    return reverb(x, 1.6, 0.3, 9000)
def lantern_out():
    d = 0.7; t = T(d)
    x = band(noise(d), 800, 6000) * env_ad(t, 0.004, 0.12) * 0.6 + tone(t, 90 * np.exp(-t / 0.2) + 40) * env_ad(t, 0.002, 0.08) * 0.5
    return reverb(x, 0.8, 0.25)
def alarm_pulse():
    """a layer: a muffled two-note alarm far away"""
    d = 4.0; t = T(d); x = np.zeros_like(t)
    for k in range(4):
        i = int(k * SR); tt = t[: int(0.8 * SR)]; f = 622 if k % 2 == 0 else 523
        x[i:i + len(tt)] += (tone(tt, f) + 0.4 * tone(tt, f * 2)) * env_ad(tt, 0.03, 0.4)
    return loopable(reverb(band(x, 200, 1800), 1.8, 0.45, 2500)[: int(4.6 * SR)], 0.6)
def blade_hum():
    """a layer: the shadow blade humming: a low tone with a slow shimmer of upper partials"""
    d = 6.0; t = T(d)
    x = tone(t, 98) * 0.7 + tone(t, 196 * (1 + 0.003 * np.sin(2 * np.pi * 0.7 * t))) * 0.35 + tone(t, 293.7) * 0.15 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.4 * t))
    x += band(noise(d), 2000, 6000) * 0.06 * (0.5 + 0.5 * np.sin(2 * np.pi * 1.3 * t))
    return loopable(x * (0.85 + 0.15 * np.sin(2 * np.pi * 0.5 * t)))
def devour():
    """metal being swallowed: a falling grind, a gulp, a dark tail"""
    d = 2.6; t = T(d)
    grind = band(noise(d), 300, 4000) * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * (40 - 30 * t / d) * t))) * env_ad(t, 0.3, 0.6)
    fall = tone(t, 400 * np.exp(-t / 0.5) + 40) * env_ad(t, 0.05, 0.7) * 0.6
    gulp = tone(t, 60 + 30 * np.exp(-np.maximum(0, t - 1.2) / 0.05)) * env_ad(np.maximum(0, t - 1.2), 0.01, 0.3) * (t > 1.2) * 1.2
    return reverb(grind + fall + gulp, 2.2, 0.4, 2500)
PART2 = {"void_drone": void_drone, "shadow_rise": shadow_rise, "mist_hiss": mist_hiss, "glass_shatter": glass_shatter, "lantern_out": lantern_out,
         "alarm_pulse": alarm_pulse, "blade_hum": blade_hum, "devour": devour}
LAYERS = ("wind_high", "gear_grind", "rune_hum", "crowd_murmur", "void_drone", "mist_hiss", "alarm_pulse", "blade_hum")

if __name__ == "__main__":
    import sys
    os.makedirs(OUT, exist_ok=True)
    made = {"wind_high": wind_high, "wing_burst": wing_burst, "sword_shing": sword_shing, "metal_clank": metal_clank, "gear_grind": gear_grind,
            "gate_creak": gate_creak, "gate_slam": gate_slam, "boom_low": boom_low, "chime_gold": chime_gold, "bell_toll": bell_toll, "rune_hum": rune_hum,
            "sys_open": sys_open, "sys_blip": sys_blip, "sys_error": sys_error, "sys_glitch": sys_glitch, "crowd_murmur": crowd_murmur, "crowd_laugh": crowd_laugh, **PART2}
    only = sys.argv[1:] or ["part1"]   # "part1" (the first set, as first made), "part2", or names
    pick = list(made)[:17] if only == ["part1"] else list(PART2) if only == ["part2"] else only
    for name in pick: save(name, fade(made[name]()))
    cred = json.load(open(os.path.join(OUT, "credits.json"), encoding="utf-8"))
    for name in pick: cred[name] = {"title": name, "creator": "synthesised (projects/aetheris/make_sfx.py)", "licence": "original", "source": "synth", "kind": "layer" if name in LAYERS else "oneshot"}
    json.dump(cred, open(os.path.join(OUT, "credits.json"), "w", encoding="utf-8"), indent=1)
