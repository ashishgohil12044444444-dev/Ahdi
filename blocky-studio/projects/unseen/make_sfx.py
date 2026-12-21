"""Synthesises the "Unseen" station sounds into sfx/<name>.wav (48 kHz mono, 16-bit), on the Aetheris helpers.
usage: .venv/bin/python projects/unseen/make_sfx.py [names...]   (run from the studio folder)"""
import importlib.util, json, os, sys
import numpy as np

spec = importlib.util.spec_from_file_location("ae", os.path.join(os.path.dirname(__file__), "..", "aetheris", "make_sfx.py"))
ae = importlib.util.module_from_spec(spec); spec.loader.exec_module(ae)
SR, T, band, noise, env_ad, reverb, fade, loopable, save, tone, voice = ae.SR, ae.T, ae.band, ae.noise, ae.env_ad, ae.reverb, ae.fade, ae.loopable, ae.save, ae.tone, ae.voice
rng = np.random.default_rng(41)

def place(x, y, at):
    i = int(at * SR); n = min(len(y), len(x) - i)
    if n > 0: x[i:i + n] += y[:n]
    return x

# ---------- ambience (loops)
def station_amb():
    """a big covered platform at night: the hum of the tubes, a far rumble, air moving, a far voice or two"""
    d = 12.0; t = T(d)
    x = sum(tone(t, f) * a for f, a in ((100, 0.05), (200, 0.025), (300, 0.012)))          # mains hum of the tube lights
    x += band(noise(d), 30, 140) * 0.6 * (0.7 + 0.3 * np.sin(2 * np.pi * t / 9))            # a deep far rumble (the city)
    x += band(noise(d), 300, 2500) * 0.08                                                  # air in the roof
    x += voice(d, 140, [(600, 1100), (450, 1600)], 2.5) * 0.025                             # far-off talk
    return loopable(reverb(x, 2.4, 0.45))
def wind_low():
    """cold wind along an empty platform, rising and falling"""
    d = 10.0; t = T(d); g = 0.55 + 0.45 * np.sin(2 * np.pi * t / 6.5) * np.sin(2 * np.pi * t / 2.3 + 1)
    x = band(noise(d), 150, 900) * g + band(noise(d), 900, 3000) * 0.25 * g ** 2
    return loopable(reverb(x, 1.6, 0.3))
def footsteps_wet():
    """eight slow steps on wet tile: a soft heel, a slap, a little splash"""
    d = 4.4; x = np.zeros(int(d * SR))
    for k in range(8):
        tt = T(0.16); heel = band(noise(0.16), 120, 900) * env_ad(tt, 0.004, 0.03) * 0.8
        slap = band(noise(0.16), 900, 5000) * env_ad(tt, 0.002, 0.02) * 0.35
        x = place(x, heel + slap, 0.1 + k * 0.53 + rng.uniform(-0.02, 0.02))
    return reverb(x, 1.4, 0.35)
def door_slam():
    """train doors: a pneumatic hiss, then two rubber edges meeting with a heavy thunk and a rattle"""
    d = 2.2; t = T(d); x = np.zeros_like(t)
    hiss = band(noise(0.6), 2000, 8000) * env_ad(T(0.6), 0.02, 0.18) * 0.5
    x = place(x, hiss, 0.0)
    tt = T(0.8); thunk = (tone(tt, 70) + 0.6 * tone(tt, 110)) * env_ad(tt, 0.002, 0.09) + band(noise(0.8), 80, 1200) * env_ad(tt, 0.001, 0.05) * 1.2
    x = place(x, thunk, 0.42)
    x = place(x, band(noise(0.5), 1500, 5000) * env_ad(T(0.5), 0.001, 0.06) * 0.3, 0.45)
    return reverb(x, 2.0, 0.4)
def lock_click():
    """the train door lock: a small metal click, then a deeper latch"""
    d = 1.6; x = np.zeros(int(d * SR))
    tt = T(0.2); c = sum(tone(tt, f) * env_ad(tt, 0.0005, 0.012) for f in (3200, 5100, 7300)) * 0.5 + band(noise(0.2), 3000, 9000) * env_ad(tt, 0.0003, 0.006)
    x = place(x, c, 0.05)
    tt = T(0.4); l = (tone(tt, 180) + 0.5 * tone(tt, 410)) * env_ad(tt, 0.001, 0.04) + band(noise(0.4), 200, 2000) * env_ad(tt, 0.001, 0.02)
    x = place(x, l * 0.9, 0.17)
    return reverb(x, 1.8, 0.35)
def train_depart():
    """a local train pulling out: motors whining up, wheels over joints speeding up, fading away"""
    d = 9.0; t = T(d); sp = np.clip(t / 7, 0, 1) ** 1.3
    whine = tone(t, 180 + 520 * sp) * 0.18 + tone(t, 2 * (180 + 520 * sp)) * 0.06
    x = whine * (0.4 + 0.6 * sp) + band(noise(d), 60, 600) * (0.5 + 0.6 * sp)
    tj = 0.0; k = 0
    while tj < d - 0.3:                                                                   # wheel joints: clack-clack
        tt = T(0.12); cl = band(noise(0.12), 300, 3000) * env_ad(tt, 0.001, 0.025)
        x = place(x, cl * 0.9, tj); x = place(x, cl * 0.7, tj + 0.11)
        k += 1; tj += max(0.28, 1.4 - 0.16 * k)
    x *= np.clip((d - t) / 3.5, 0, 1) ** 1.2 * np.clip(t / 0.4, 0, 1)
    return reverb(x, 2.0, 0.35)
def chime_station():
    """the station announcement chime: three soft notes"""
    d = 2.6; x = np.zeros(int(d * SR))
    for k, f in enumerate((659, 523, 392)):
        tt = T(1.4); n = (tone(tt, f) + 0.3 * tone(tt, 2 * f) + 0.1 * tone(tt, 3 * f)) * env_ad(tt, 0.01, 0.5) * 0.4
        x = place(x, n, k * 0.42)
    return reverb(x, 2.2, 0.5)
def tube_buzz():
    """a fluorescent tube stuttering: buzz bursts and ticks"""
    d = 3.0; t = T(d); x = np.zeros_like(t)
    for k in range(9):
        at = rng.uniform(0, d - 0.3); ln = rng.uniform(0.05, 0.25); tt = T(ln)
        b = (tone(tt, 100) + 0.6 * tone(tt, 200) + 0.4 * tone(tt, 300)) * np.sign(np.sin(2 * np.pi * 100 * tt)) * 0.15
        x = place(x, b * np.sin(np.pi * tt / ln), at)
        x = place(x, band(noise(0.02), 2000, 8000) * 0.3, at)
    return reverb(x, 1.2, 0.3)
def heartbeat_slow():
    """a slow, quiet heartbeat"""
    d = 3.0; x = np.zeros(int(d * SR))
    for at in (0.1, 0.42, 1.6, 1.92):
        tt = T(0.25); b = tone(tt, 55) * env_ad(tt, 0.005, 0.07) + tone(tt, 90) * env_ad(tt, 0.003, 0.04) * 0.5
        x = place(x, b * (1 if at in (0.1, 1.6) else 0.7), at)
    return x
def dissolve():
    """a person coming apart into fog: a long airy breath of noise with a falling hiss"""
    d = 3.5; t = T(d); g = np.sin(np.pi * np.clip(t / d, 0, 1)) ** 1.5
    x = band(noise(d), 400, 4000) * g * 0.5 + band(noise(d), 4000, 11000) * g * np.exp(-t / 1.4) * 0.3
    x += tone(t, 220 * np.exp(-t / 2.5)) * g * 0.05
    return reverb(x, 2.6, 0.55)

LAYERS = {"station_amb", "wind_low"}
MADE = {n: globals()[n] for n in "station_amb wind_low footsteps_wet door_slam lock_click train_depart chime_station tube_buzz heartbeat_slow dissolve".split()}
if __name__ == "__main__":
    pick = sys.argv[1:] or list(MADE)
    for name in pick: save(name, fade(MADE[name]()))
    cred = json.load(open(os.path.join("sfx", "credits.json"), encoding="utf-8"))
    for name in pick: cred[name] = {"title": name, "creator": "synthesised (projects/unseen/make_sfx.py)", "licence": "original", "source": "synth", "kind": "layer" if name in LAYERS else "oneshot"}
    json.dump(cred, open(os.path.join("sfx", "credits.json"), "w", encoding="utf-8"), indent=1)
