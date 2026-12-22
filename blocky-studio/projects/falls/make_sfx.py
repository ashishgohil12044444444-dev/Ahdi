"""Synthesises the "Everybody Falls" cartoon sounds into sfx/<name>.wav (48 kHz mono, 16-bit), on the Aetheris helpers.
usage: .venv/bin/python projects/falls/make_sfx.py [names...]   (run from the studio folder)"""
import importlib.util, json, os, sys
import numpy as np

spec = importlib.util.spec_from_file_location("ae", os.path.join(os.path.dirname(__file__), "..", "aetheris", "make_sfx.py"))
ae = importlib.util.module_from_spec(spec); spec.loader.exec_module(ae)
SR, T, band, noise, env_ad, reverb, fade, save, tone = ae.SR, ae.T, ae.band, ae.noise, ae.env_ad, ae.reverb, ae.fade, ae.save, ae.tone

def place(x, y, at):
    i = int(at * SR); n = min(len(y), len(x) - i)
    if n > 0: x[i:i + n] += y[:n]
    return x
def notif_ding():
    """a phone notification: two bright bell notes, up a fifth"""
    d = 0.7; x = np.zeros(int(d * SR))
    for at, f in ((0.0, 1318.5), (0.11, 1975.5)):
        t = T(0.55); b = (tone(t, f) + 0.35 * tone(t, f * 2.01) + 0.12 * tone(t, f * 3.0)) * env_ad(t, 0.003, 0.16)
        x = place(x, b * (0.8 if at else 0.6), at)
    return reverb(x, 0.5, 0.15)
def boing():
    """a cartoon spring: a wobbling low note that falls and dies away"""
    d = 0.8; t = T(d); f = 150 * (1 + 0.35 * np.sin(2 * np.pi * 18 * t) * np.exp(-t / 0.3)) * (1 - 0.25 * t)
    x = (tone(t, f) + 0.4 * tone(t, f * 2) + 0.15 * tone(t, f * 3)) * env_ad(t, 0.004, 0.25)
    return x
def squeak():
    """a wet foot skidding on soap: a quick rubbery squeal sliding up"""
    d = 0.32; t = T(d); f = 700 + 1100 * (t / d) ** 0.7
    x = np.sign(tone(t, f)) * 0.3 + tone(t, f) * 0.7
    x = band(x, 600, 5000) * np.sin(np.pi * np.clip(t / d, 0, 1)) ** 0.6
    return x * 0.8
def chair_clatter():
    """a wooden chair going over: a creak, then two knocks on the floor"""
    d = 1.0; x = np.zeros(int(d * SR))
    t = T(0.22); creak = band(np.sign(tone(t, 90 + 40 * t)) * (0.6 + 0.4 * np.random.default_rng(3).random(len(t))), 300, 2500) * np.sin(np.pi * t / 0.22) * 0.35
    x = place(x, creak, 0.0)
    for at, k in ((0.34, 1.0), (0.46, 0.6)):
        tt = T(0.18); knock = (band(noise(0.18), 150, 1800) * 0.7 + tone(tt, 180) * 0.6) * env_ad(tt, 0.002, 0.04) * k
        x = place(x, knock, at)
    return reverb(x, 0.6, 0.2)
def foam_flop():
    """landing in a pit of soft foam cubes: a muffled whump and a rustle"""
    d = 0.7; t = T(d)
    x = band(noise(d), 60, 400) * env_ad(t, 0.006, 0.09) * 1.2 + band(noise(d), 800, 4000) * env_ad(t, 0.02, 0.2) * 0.25
    return x
LAYERS = set()
MADE = {n: globals()[n] for n in "notif_ding boing squeak chair_clatter foam_flop".split()}
if __name__ == "__main__":
    pick = sys.argv[1:] or list(MADE)
    for name in pick: save(name, fade(MADE[name]()))
    cred = json.load(open(os.path.join("sfx", "credits.json"), encoding="utf-8"))
    for name in pick: cred[name] = {"title": name, "creator": "synthesised (projects/falls/make_sfx.py)", "licence": "original", "source": "synth", "kind": "layer" if name in LAYERS else "oneshot"}
    json.dump(cred, open(os.path.join("sfx", "credits.json"), "w", encoding="utf-8"), indent=1)
