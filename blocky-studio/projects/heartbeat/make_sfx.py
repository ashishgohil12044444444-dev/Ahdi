"""Synthesises the "Triple Zero" sound effects into sfx/<name>.wav (48 kHz mono, 16-bit), on the Aetheris helpers.
usage: .venv/bin/python projects/heartbeat/make_sfx.py [names...]   (run from the studio folder)
The laughs (evil_laugh, baby_giggle, family_laugh) are spoken by Kokoro in make_laughs.py, not here."""
import importlib.util, json, os, sys
import numpy as np

spec = importlib.util.spec_from_file_location("ae", os.path.join(os.path.dirname(__file__), "..", "aetheris", "make_sfx.py"))
ae = importlib.util.module_from_spec(spec); spec.loader.exec_module(ae)
SR, T, band, noise, env_ad, reverb, fade, loopable, save, tone, voice = ae.SR, ae.T, ae.band, ae.noise, ae.env_ad, ae.reverb, ae.fade, ae.loopable, ae.save, ae.tone, ae.voice
rng = np.random.default_rng(23)

def place(x, y, at):
    i = int(at * SR); n = min(len(y), len(x) - i)
    if n > 0: x[i:i + n] += y[:n]
    return x

# ---------- ambience (loops)
def city_amb():
    d = 10.0; t = T(d); x = band(noise(d), 60, 900) * 0.5                     # the low roar of traffic
    for k in range(7):                                                         # cars passing: a swelling band of noise
        c = rng.uniform(0, d); w = rng.uniform(0.8, 1.8)
        x += band(noise(d), 120, 1800) * np.exp(-((t - c) / w) ** 2) * rng.uniform(0.6, 1.3)
    for k in range(5):                                                         # birds: short chirps
        c = rng.uniform(0, d - 0.4); f = rng.uniform(2800, 4200)
        for j in range(rng.integers(2, 5)):
            tt = T(0.08); ch = tone(tt, f + 900 * np.sin(np.pi * tt / 0.08)) * np.sin(np.pi * tt / 0.08) * 0.25
            x = place(x, ch, c + j * 0.11)
    x += voice(d, 150, [(700, 1200), (500, 1700)], 4.0) * 0.05                # far-off voices
    return loopable(reverb(x, 1.0, 0.25))
def kitchen_amb():
    d = 8.0; t = T(d); x = band(noise(d), 1500, 7000) * 0.12                 # the sizzle of a hot pan
    x += band(noise(d), 60, 200) * 0.3                                         # the fridge's hum
    for k in range(40):                                                        # soft bubbles
        tt = T(0.05); b = tone(tt, rng.uniform(300, 700) * (1 + 3 * tt)) * np.exp(-tt / 0.015) * 0.3
        x = place(x, b, rng.uniform(0, d - 0.1))
    for k in range(6):                                                         # a spoon on a plate now and then
        tt = T(0.4); c = sum(tone(tt, f) * np.exp(-tt / 0.08) for f in (2300, 3700, 5100)) * 0.12
        x = place(x, c, rng.uniform(0, d - 0.5))
    return loopable(reverb(x, 0.9, 0.3))
def soup_bubble():
    d = 6.0; x = np.zeros(int(d * SR))
    for k in range(70):
        tt = T(0.09); f = rng.uniform(180, 420); b = tone(tt, f * (1 + 4 * tt)) * np.exp(-tt / 0.03)
        x = place(x, b * rng.uniform(0.3, 1), rng.uniform(0, d - 0.1))
    return loopable(reverb(band(x, 100, 2500), 0.6, 0.2))
def cosmic_hum():
    d = 8.0; t = T(d)
    x = sum(a * tone(t, f * (1 + 0.003 * np.sin(2 * np.pi * 0.2 * t + f))) for f, a in ((110, 0.6), (165, 0.4), (220, 0.35), (330, 0.2), (440, 0.15)))
    x *= 0.7 + 0.3 * np.sin(2 * np.pi * 0.25 * t)
    for k in range(30):                                                        # twinkles
        tt = T(0.5); f = rng.choice([1760, 2093, 2637, 3136]); s = tone(tt, f) * np.exp(-tt / 0.12) * 0.12
        x = place(x, s, rng.uniform(0, d - 0.6))
    return loopable(reverb(x, 3.0, 0.5))
def ice_crackle():
    d = 6.0; x = band(noise(d), 3000, 9000) * 0.03
    for k in range(60):
        tt = T(0.02); c = band(noise(0.02), 2000, 9000) * np.exp(-tt / 0.004)
        x = place(x, c * rng.uniform(0.2, 1), rng.uniform(0, d - 0.05))
    return loopable(reverb(x, 1.2, 0.3))
def cricket():
    d = 2.4; x = np.zeros(int(d * SR))
    for k in range(4):
        tt = T(0.16); ch = tone(tt, 4400) * (np.sin(2 * np.pi * 30 * tt) > 0) * np.sin(np.pi * tt / 0.16) * 0.5
        x = place(x, ch, 0.15 + k * 0.55)
    return reverb(x, 1.5, 0.35)

# ---------- one-shots
def heartbeat():
    d = 1.6; x = np.zeros(int(d * SR))
    for at, a in ((0.05, 1.0), (0.33, 0.7)):
        tt = T(0.25); b = tone(tt, 48 + 30 * np.exp(-tt / 0.03)) * np.exp(-tt / 0.08) * a
        x = place(x, b + band(noise(0.25), 40, 300) * np.exp(-tt / 0.02) * 0.4 * a, at)
    return reverb(x, 0.8, 0.15, 1200)
def wood_snap():
    d = 1.2; t = T(d)
    crack = band(noise(d), 800, 7000) * np.exp(-t / 0.012)
    split = band(noise(d), 300, 3000) * np.exp(-np.maximum(0, t - 0.01) / 0.05) * (t > 0.01) * 0.6
    knock = tone(t, 420) * np.exp(-t / 0.03) * 0.5
    return reverb(crack + split + knock, 0.6, 0.2)
def glint_ting():
    d = 1.6; t = T(d); x = sum(a * tone(t, f) * np.exp(-t / dec) for f, a, dec in ((3520, 0.6, 0.5), (5274, 0.4, 0.35), (7040, 0.25, 0.2)))
    x += band(noise(d), 6000, 12000) * np.exp(-t / 0.02) * 0.3
    return reverb(x * env_ad(t, 0.003, 1), 1.6, 0.4)
def rank_rip():
    d = 1.4; t = T(d)
    tear = band(noise(d), 600, 6000) * np.exp(-t / 0.18) * (1 + 0.6 * np.sin(2 * np.pi * 40 * t))
    zap = tone(t, 900 + 1800 * t) * np.exp(-t / 0.25) * 0.4
    return reverb(tear + zap, 1.2, 0.35)
def rank_return():
    d = 2.4; t = T(d); x = np.zeros_like(t)
    for k, f in enumerate((1046, 1318, 1568, 2093, 2637)):
        tt = T(0.9); x = place(x, tone(tt, f) * np.exp(-tt / 0.35) * 0.4, k * 0.09)
    x += band(noise(d), 2000, 9000) * np.exp(-t / 0.6) * 0.12
    return reverb(x, 2.0, 0.45)
def cage_slam():
    d = 2.4; t = T(d)
    slam = ae.gate_slam()[: len(t)]
    hum = sum(tone(t, f) for f in (220, 330, 445)) * env_ad(t, 0.05, 0.8) * 0.25
    return slam + hum
def dirt_thud():
    d = 1.4; t = T(d)
    thud = tone(t, 60 + 60 * np.exp(-t / 0.03)) * np.exp(-t / 0.12)
    dirt = band(noise(d), 200, 3000) * np.exp(-t / 0.18) * 0.5
    return reverb(thud + dirt, 0.8, 0.2)
def string_zip():
    d = 1.4; t = T(d)
    zip_ = band(noise(d), 1500, 8000) * env_ad(t, 0.01, 0.4) * (1 + 0.8 * np.sin(2 * np.pi * 70 * t))
    tw = sum(tone(t, f * (1 + 0.5 * np.exp(-t / 0.1))) * np.exp(-t / 0.5) for f in (660, 990)) * 0.25
    return reverb(zip_ * 0.6 + tw, 1.4, 0.4)
def string_snap():
    d = 1.2; t = T(d)
    tw = sum(tone(t, f * (1 - 0.3 * t)) * np.exp(-t / 0.2) for f in (880, 1320, 1760)) * 0.3
    pop = band(noise(d), 1000, 8000) * np.exp(-t / 0.01)
    return reverb(tw + pop, 1.0, 0.3)
def collar_rip():
    d = 1.8; t = T(d)
    screech = band(noise(d), 1200, 5000) * np.exp(-t / 0.15) * (1 + np.sin(2 * np.pi * 55 * t))
    clang = sum(a * tone(t, f) * np.exp(-t / dec) for f, a, dec in ((310, 1, 0.5), (720, 0.6, 0.35), (1290, 0.35, 0.25)))
    return reverb(screech * 0.6 + clang * 0.5, 1.4, 0.35)
def gold_burst():
    d = 3.5; t = T(d)
    boom = tone(t, 36 + 70 * np.exp(-t / 0.08)) * np.exp(-t / 0.9)
    shimmer = sum(tone(t, f) * np.exp(-t / 1.2) for f in (523, 659, 784, 1046, 1318)) * 0.18
    whoosh = band(noise(d), 300, 6000) * np.exp(-t / 0.4) * 0.6
    return reverb(boom + shimmer + whoosh, 2.6, 0.45)
def mask_rip():
    d = 1.0; t = T(d)
    rip = band(noise(d), 500, 6000) * np.clip(t / 0.02, 0, 1) * np.exp(-t / 0.12) * (1 + 0.7 * np.sign(np.sin(2 * np.pi * 90 * t)))
    crack = band(noise(d), 1500, 9000) * np.exp(-t / 0.01) * 0.6
    return reverb(rip + crack, 0.8, 0.25)
def wall_crash():
    d = 2.4; t = T(d)
    thump = tone(t, 45 + 60 * np.exp(-t / 0.05)) * np.exp(-t / 0.3)
    crumble = band(noise(d), 300, 5000) * np.exp(-t / 0.5) * 0.7
    x = thump * 1.2 + crumble
    for k in range(20):                                                       # bits of plaster pattering down
        tt = T(0.03); x = place(x, band(noise(0.03), 1500, 7000) * np.exp(-tt / 0.006) * 0.3, rng.uniform(0.2, 1.6))
    return reverb(x, 1.2, 0.3)
def chain_rattle():
    d = 2.2; t = T(d); x = np.zeros_like(t)
    for k in range(46):
        at = (k / 46) ** 0.8 * 1.6 + rng.uniform(0, 0.03); tt = T(0.15)
        c = sum(tone(tt, f * rng.uniform(0.95, 1.05)) * np.exp(-tt / 0.04) for f in (2400, 3800, 5600)) * 0.25
        x = place(x, c + band(noise(0.15), 3000, 9000) * np.exp(-tt / 0.01) * 0.2, at)
    x += sum(tone(t, f) for f in (220, 277)) * env_ad(t, 0.3, 1.0) * 0.12
    return reverb(x, 1.0, 0.3)
def card_flip():
    d = 1.0; t = T(d)
    flick = band(noise(d), 1500, 7000) * np.exp(-t / 0.02)
    whoosh = band(noise(d), 500, 4000) * np.sin(np.pi * np.clip(t / 0.18, 0, 1)) * 0.3
    chime = sum(tone(t, f) * np.exp(-np.maximum(0, t - 0.12) / 0.4) * (t > 0.12) for f in (1568, 2349)) * 0.3
    return reverb(flick + whoosh + chime, 1.2, 0.35)
def ice_freeze():
    d = 2.4; t = T(d)
    crack = np.zeros_like(t)
    for k in range(30):
        tt = T(0.03); crack = place(crack, band(noise(0.03), 2000, 10000) * np.exp(-tt / 0.006) * rng.uniform(0.3, 1), (k / 30) ** 1.5 * 0.6)
    shimmer = sum(tone(t, f) * np.exp(-t / 1.0) for f in (1760, 2637, 3520)) * 0.15
    sweep = band(noise(d), 3000, 9000) * np.exp(-t / 0.3) * 0.3
    return reverb(crack + shimmer + sweep, 2.2, 0.4)
def gravity_flip():
    d = 2.2; t = T(d)
    f = 160 * (1 + 0.6 * np.sin(2 * np.pi * 1.5 * t))
    wob = tone(t, f) * env_ad(t, 0.1, 0.8) * 0.5
    whoosh = band(noise(d), 200, 3000) * np.sin(np.pi * np.clip(t / 1.2, 0, 1)) * 0.6
    up = tone(t, 200 + 900 * t) * env_ad(t, 0.05, 0.5) * 0.2
    return reverb(wob + whoosh + up, 1.8, 0.4)
def catch_slap():
    d = 0.8; t = T(d)
    slap = band(noise(d), 400, 5000) * np.exp(-t / 0.015)
    ting = sum(tone(t, f) * np.exp(-t / 0.3) for f in (2093, 3136)) * 0.3
    return reverb(slap + ting, 1.0, 0.3)
def rod_smash():
    d = 3.0; t = T(d)
    boom = tone(t, 40 + 90 * np.exp(-t / 0.05)) * np.exp(-t / 0.7)
    snap = band(noise(d), 1000, 9000) * np.exp(-t / 0.03)
    shards = band(noise(d), 3000, 10000) * np.exp(-t / 0.4) * 0.4
    glass = sum(tone(t, f) * np.exp(-t / 0.5) for f in (2793, 3951, 5274)) * 0.15
    return reverb(boom * 1.1 + snap + shards + glass, 2.4, 0.4)
def power_down():
    d = 1.6; t = T(d)
    f = 600 * np.exp(-t / 0.5) + 60
    return reverb(tone(t, f) * np.exp(-t / 0.6) * 0.6 + band(noise(d), 1000, 5000) * np.exp(-t / 0.1) * 0.2, 1.0, 0.3)
def phone_buzz():
    d = 2.6; t = T(d); x = np.zeros_like(t)
    for at in (0.0, 0.9):
        tt = T(0.6); b = (tone(tt, 150) + 0.5 * tone(tt, 300)) * np.sign(np.sin(2 * np.pi * 150 * tt)) * 0.3 * np.sin(np.pi * tt / 0.6) ** 0.3
        x = place(x, b + band(noise(0.6), 2000, 6000) * 0.05, at)
    beep = sum(tone(T(0.5), f) * np.exp(-T(0.5) / 0.15) for f in (1760, 2217)) * 0.3
    x = place(x, beep, 1.7)
    return reverb(x, 0.6, 0.2)

LAYERS = {"city_amb", "kitchen_amb", "soup_bubble", "cosmic_hum", "ice_crackle"}
MADE = {n: f for n, f in globals().items() if callable(f) and n in (
    "city_amb kitchen_amb soup_bubble cosmic_hum ice_crackle cricket heartbeat wood_snap glint_ting rank_rip rank_return cage_slam dirt_thud string_zip "
    "string_snap collar_rip gold_burst mask_rip wall_crash chain_rattle card_flip ice_freeze gravity_flip catch_slap rod_smash power_down phone_buzz").split()}
if __name__ == "__main__":
    pick = sys.argv[1:] or list(MADE)
    for name in pick: save(name, fade(MADE[name]()))
    cred = json.load(open(os.path.join("sfx", "credits.json"), encoding="utf-8"))
    for name in pick: cred[name] = {"title": name, "creator": "synthesised (projects/heartbeat/make_sfx.py)", "licence": "original", "source": "synth", "kind": "layer" if name in LAYERS else "oneshot"}
    json.dump(cred, open(os.path.join("sfx", "credits.json"), "w", encoding="utf-8"), indent=1)
