from rbsound import *
import json, subprocess
m = Mix(); a, e = m.at, m.end; WD = json.load(open('data/words.json')); ids = [l['id'] for l in m.J['lines']]
def w(i, n, d=0): return [x for x in WD if x['line'] == ids.index(i)][n]['s'] + d
F, P = m.fx, m.music
def snd(n, s=0, d=None, rate=1.0, ch=1, fi=.01, fo=.08):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(s)] + (['-t', str(d)] if d else []) + ['-i', f'snd/{n}.mp3', '-af', f'asetrate={int(48000 * rate)},aresample={R}' if rate != 1 else 'anull', '-ar', str(R), '-ac', str(ch), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
    if ch == 2: x = x.reshape(-1, 2).T
    x = x / np.abs(x).max(); n1 = x.shape[-1]; q = np.ones(n1); k = min(n1 // 2, int(fi * R)); q[:k] = np.linspace(0, 1, k); k = min(n1 // 2, int(fo * R)); q[-k:] = np.linspace(1, 0, k); return x * q
def music(n, s, t0, t1, g, fi=.05, fo=.25): x = snd(n, s, t1 - t0, ch=2, fi=fi, fo=fo); k = int(t0 * R); q = x.shape[1]; l = min(q, m.M.shape[1] - k); m.M[:, k:k + l] += x[:, :l] * g
def slide(d, f0, f1): t = T(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / R) * ends(t, .02, .08) * .3
def squeak(d=.16, f=1500): t = T(d); return np.sin(2 * np.pi * np.cumsum(f + 500 * np.sin(np.pi * t / d)) / R) * ends(t, .02, .06) * .3
CR = e('h3', .46); stop = a('c3', 1.15)
# music from the user: the elegant logo for the rich part, the quirky tune for the school
music('luxury', 0, .02, e('h2c', .22), .95); music('music', 0, e('h2c', .20), CR, 1.15, .01, .02); music('music', 8.0, a('c2', -.15), a('c3', .25), .8, .02, .1); music('music', 28.0, a('c5', -.2), a('c6', -.2), .8); music('music', 40.0, a('c6', -.2), m.D - .1, 1.1, .05, .9)
# 1 rich
F(whoosh(1.6, 120, 900), .0, .5, -.4); m.air(birds(2.0), .1, .06); F(whoosh(.25), w('h1', 5, -.2), .25); m.steps(w('h1', 5), w('h1', 5) + 2.1, .36, .28); F(bell(86, 1.6), w('h1', 10, -.02), .22)
for i in ('h2', 'h2b', 'h2c'): F(whoosh(.3), a(i, -.22), .35)
F(whoosh(1.5, 90, 1300), a('h2b', -.15), .45, .3); F(snd('cararrive', 1.0, 1.5), a('h2c', -.1), .14); [F(coin(), a('h2c', .15 + i * .16), .10, (-1) ** i * .4) for i in range(4)]
# 2 the bicycle
F(snd('bikebell'), e('h2c', .32), .85); F(snd('bikebell'), e('h2c', .62), .7); [F(squeak(.15, 1300 + 250 * (i % 2)), e('h2c', .5) + i * .42, .17) for i in range(int((CR - e('h2c', .6)) / .42))]; m.air(snd('chatter', 3, min(20, CR - e('h2c')), fi=.4), e('h2c', .2), .30)
F(snd('horn', 0, 1.3), CR - .62, .55, .3)
F(thud(), CR, 1.4); F(boom(.6), CR, .6); F(hp(noise(.4), 2200) * np.exp(-T(.4) * 9), CR + .02, .35); F(slide(.35, 500, 1200), CR + .02, .3); F(thud(), CR + .55, .9); [F(squeak(.1, 2100), CR + .6 + i * .13, .15) for i in range(4)]; F(bp(noise(.35), 900, 5000) * np.exp(-T(.35) * 8), CR + .24, .4); F(snd('shocked'), CR + .08, .55)
F(click(), CR + .8, .5); m.air(snd('chatter', 24, a('c3') - CR, fi=.6), CR + .3, .16); F(boing(.35), a('c2', -.2), .16); F(snd('kidslaugh'), e('c2', -.05), .42, .3)
# 3 three black cars
P(drone((33, 40), a('c5', -.3) - a('c3', .1), 260), a('c3', .1), .42); F(snd('cararrive', .8, stop - a('c3', -.15) + .4, fi=.3, fo=.3), a('c3', -.15), .32); F(bp(np.sin(2 * np.pi * np.cumsum(1500 - 500 * T(.55) / .55) / R) + .8 * noise(.55), 900, 2600) * ends(T(.55), .03, .3), stop - .3, .32); F(thud(), stop + .1, .6)
for i in range(3): F(snd('cardoor', 2.3), e('c3', .1 + i * .13), .75, (i - 1) * .6)
F(zap(.12), a('c4', -.12), .25); F(zap(.1), e('c4', .05), .22)
# 4 no!
F(slide(.25, 420, 330), a('c5', -.22), .3); F(whoosh(.2), w('c5', 2, -.15), .25); F(bell(79, .5), w('c5', 1, .25), .0)
F(snd('schoolbell', .15, 2.2, fo=.7), a('c6', -.45), .20); m.steps(a('c6', -.1), a('c6', 2.2), .3, .35); m.air(snd('chatter', 40, m.D - a('c6'), fi=.4, fo=.9), a('c6', -.2), .26); F(whoosh(.2), a('c6', 2.25), .2); [F(bell(k, 1.5), a('c6', 2.95 + i * .08), .20) for i, k in enumerate((79, 84, 88, 91))]
m.done()
