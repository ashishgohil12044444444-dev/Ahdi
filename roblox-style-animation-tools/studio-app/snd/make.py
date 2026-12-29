import sys, os, subprocess, json, base64
import numpy as np
sys.path.insert(0, '/tmp/claude-0/s/918851586084/scratchpad/sk/roblox-style-animation/engine')
from score import *
import score as SC
def cap(f, d, stereo=False):
    for b in ('X', 'A', 'M'): setattr(m, b, np.zeros_like(getattr(m, b)))
    f(); x = m.X + m.A + m.M; x = x[:, :int(d * R)] if x.ndim > 1 else np.stack([x[:int(d * R)]] * 2); return x if stereo else x.mean(0, keepdims=True)
def save(name, x, lvl=.9, br='56k', fade=.03):
    n = x.shape[1]; e = np.abs(x).max(0); w = np.where(e > .004 * e.max())[0]; x = x[:, max(0, w[0] - 200):min(n, w[-1] + 800)] if len(w) else x; k = int(fade * R); x[:, -k:] *= np.linspace(1, 0, k); x = x / max(1e-9, np.abs(x).max()) * lvl
    p = subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(R), '-ac', str(x.shape[0]), '-i', '-', '-b:a', br, '-ar', '44100', f'out/{name}.mp3'], input=x.T.astype(np.float32).tobytes()); print(name, round(x.shape[1] / R, 2), end='  ')
os.makedirs('out', exist_ok=True); t0 = .05
Y = dict(
 step=(lambda: feet(.02, .1, .3), .3), jump=(lambda: (swish(.02, .5, .4), F(thud(), .42, .5)), .8), land=(lambda: F(thud(), .02, .8), .4), punch=(lambda: S('punch', .02, .8, 0, 1.0), .9), slap=(lambda: F(clap(.16), .02, 1), .3), kick=(lambda: kick_ball(.3, .8, 0), 1.1), sword=(lambda: (swish(.02, .4, .28), F(metal(.7, 880), .16, .5)), .9), block=(lambda: F(metal(.4, 300), .02, .8), .5), whoosh=(lambda: swish(.02, .8, .55), .7),
 boom=(lambda: (sub(.05, .9), F(boom(2.0), .05, .7), F(lp(noise(1.6), 900) * np.exp(-T(1.6) * 3), .05, .8)), 2.4), thunder=(lambda: F(thunder(3), .02, .9), 3.2), zap=(lambda: (spark(.02, .8, .5), spark(.25, .5, .4)), .9), fire=(lambda: F(fire(4), .0, .8), 4), rain=(lambda: F(rain(7), 0, .7), 7), wind=(lambda: F(wind(6), 0, .8), 6), splash=(lambda: F(bp(noise(.9), 500, 6000) * np.exp(-T(.9) * 5), .02, .8), 1.0),
 door=(lambda: door(.05), 1.4), creak=(lambda: F(creak(1.1), .02, .8), 1.2), knock=(lambda: knock_door(.05), 1.1), glass=(lambda: F(sum(metal(.8, f) for f in (1900, 2700, 3600)) * .4 + hp(noise(.8), 4000) * np.exp(-T(.8) * 8), .02, .7), .9), car=(lambda: engine(0, 4), 4), brake=(lambda: screech(.05), 1.6), crash=(lambda: crash(.05), 2.2), horn=(lambda: S('horn', .02, .7, 0, 1.2), 1.4),
 bell=(lambda: S('schoolbell', .02, .7, 0, 2.2), 2.4), phone=(lambda: (ring(.05, .5), ring(.9, .5)), 1.5), alarm=(lambda: F(alarm(1.6), .02, .7), 1.7), claps=(lambda: S('claps', .02, .7, 1.0, 3.2) if os.path.exists('/tmp/claude-0/s/918851586084/scratchpad/sk/roblox-style-animation/kit/snd/claps.mp3') else clapping(0, 3, .5), 3.3), cheer=(lambda: S('cheer', .02, .8, 0, 4.0), 4.2), laugh=(lambda: S('laughc', .02, .7, 0, 2.6), 2.8), kids=(lambda: S('kidslaugh', .02, .7, 0, 2.4), 2.6), heart=(lambda: heartS(0, 3.2), 3.2),
 pop=(lambda: F(pop(), .02, .9), .3), boing=(lambda: F(boing(), .02, .8), .7), ding=(lambda: F(ding(), .02, .8), 1.2), coin=(lambda: F(coin(), .02, .8), .8), magic=(lambda: [F(bell(q, 1.2), .02 + i * .07, .4, .3 * (-1) ** i) for i, q in enumerate((76, 79, 83, 86, 88, 91, 95))], 1.9), power=(lambda: (F(rise(1.3, 110, 700), .02, .6), F(boom(1.4), 1.25, .8), spark(1.25, .5, .7)), 2.8), success=(lambda: [F(piano(q, 1.8), .02 + i * .11, .5) for i, q in enumerate((60, 64, 67, 72, 76))], 2.4), fail=(lambda: [F(soft(piano(q, 1.8), 1600), .02 + i * .28, .6) for i, q in enumerate((60, 57, 53, 48))], 2.6),
 roar=(lambda: F(growl(1.6), .02, .9), 1.7), ghost=(lambda: F(drone((57, 58, 63), 3.2, 900, .8) * (.6 + .4 * np.sin(2 * np.pi * 5 * T(3.2))), .02, .7), 3.3), sting=(lambda: F(sting(), .02, .7), 2.3), whistle=(lambda: whistle(.05), .9), party=(lambda: S('joy', .02, .6, 2, 4.5), 4.6), crickets=(lambda: crickets(0, 7, 1.6), 7), city=(lambda: city(0, 8, .3), 8), school=(lambda: school(0, 7, .5), 7), stadium=(lambda: stadium(0, 8), 8), paper=(lambda: paperS(.02), .5), type=(lambda: [F(click(), .02 + i * .11 + .03 * (i % 3), .7) for i in range(9)], 1.2), siren=(lambda: F(lp(np.sign(np.sin(2 * np.pi * np.cumsum(700 + 260 * np.sin(2 * np.pi * .55 * T(3.6))) / R)), 2200) * .3 * ends(T(3.6), .1, .3), .02, .8), 3.7), gallop=(lambda: [F(thud(), .02 + i * .42 + j * .1, .7) for i in range(4) for j in range(3)], 1.9), bark=(lambda: [F(bp(saw(1, np.cumsum(260 - 420 * T(.16)) / R) if False else np.sign(np.sin(2 * np.pi * np.cumsum(330 - 700 * T(.16)) / R)) * noise(.16) * .5 + np.sign(np.sin(2 * np.pi * np.cumsum(330 - 700 * T(.16)) / R)) * .5, 250, 1800) * np.sin(np.pi * T(.16) / .16), .02 + i * .34, .9) for i in range(2)], .7))
for n, (f, d) in Y.items():
    try: save(n, cap(f, d))
    except (Exception, SystemExit) as e: print('\nFAIL', n, repr(e)[:160])
L = 26.0
def loop(x): k = int(1.2 * R); a = x[:, :int(L * R)].copy(); b = x[:, int(L * R):int(L * R) + k]; q = np.linspace(0, 1, b.shape[1]); a[:, :b.shape[1]] = a[:, :b.shape[1]] * q + b * (1 - q); return a
M_ = dict(warm=lambda: bed('warm', 0, 29), happy=lambda: beat('hope', 0, 29, 1, 104), sad=lambda: (bed('sad', 0, 29, .8, 3.25), notes(0, 29, SAD, 3.25)), dread=lambda: (dread(0, 29, .5), notes(1.6, 29, [(45, 52, 57, 58), (44, 51, 56, 57)], 6.5, .22)), action=lambda: drive(0, 29, 1, 138, 'fight'))
for n, f in M_.items():
    try: save('mus_' + n, loop(cap(f, 28, True)), .8, '72k', .001)
    except (Exception, SystemExit) as e: print('\nFAIL', n, repr(e)[:200])
print('\n', sum(os.path.getsize('out/' + f) for f in os.listdir('out')) // 1000, 'KB')
