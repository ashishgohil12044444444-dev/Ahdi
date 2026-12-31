# film score: piano, strings, low drums, engines, crashes, real recordings. No toy sounds. Use in sound.py:  from score import *
from rbsound import *
import rbsound as rb
m = Mix(); D = m.D; WD = json.load(open('data/words.json')); IDS = [l['id'] for l in m.J['lines']]
A = m.at; E = m.end
def W(i, n, d=0): return [x for x in WD if x['line'] == IDS.index(i)][n]['s'] + d
F = lambda x, t, g=.4, p=0: m.fx(x, t, g, p)
from pathlib import Path as _P
def _snd(n):                      # a recording: from the project's snd/ or from the kit
    for f in (_P('snd') / f'{n}.mp3', _P(__file__).resolve().parent.parent / 'kit/snd' / f'{n}.mp3'):
        if f.exists(): return str(f)
    raise SystemExit(f'no recording "{n}"; there are: ' + ' '.join(sorted(q.stem for q in (_P(__file__).resolve().parent.parent / 'kit/snd').glob('*.mp3'))))
def snd(n, s=0, d=None, rate=1.0, ch=1, fi=.02, fo=.12):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(s)] + (['-t', str(d)] if d else []) + ['-i', _snd(n), '-af', f'asetrate={int(48000 * rate)},aresample={R}' if rate != 1 else 'anull', '-ar', str(R), '-ac', str(ch), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
    if ch == 2: x = x.reshape(-1, 2).T
    x = x / np.abs(x).max(); n1 = x.shape[-1]; q = np.ones(n1); k = min(n1 // 2, int(fi * R)); q[:k] = np.linspace(0, 1, k); k = min(n1 // 2, int(fo * R)); q[-k:] = np.linspace(1, 0, k); return x * q
def track(n, s, t0, t1, g, fi=.05, fo=.4):
    x = snd(n, s, t1 - t0, ch=2, fi=fi, fo=fo); k = int(t0 * R); l = min(x.shape[1], m.M.shape[1] - k); m.M[:, k:k + l] += x[:, :l] * g
PR = dict(warm=[(60, 64, 67, 71), (57, 60, 64, 67), (53, 57, 60, 64), (55, 59, 62, 67)], hope=[(53, 57, 60, 64), (55, 59, 62, 67), (57, 60, 64, 67), (55, 59, 62, 64)], sad=[(57, 60, 64, 71), (53, 57, 60, 64), (50, 53, 57, 60), (52, 56, 59, 64)], cool=[(57, 60, 64, 67), (57, 60, 64, 67), (53, 57, 60, 64), (55, 59, 62, 65)], grand=[(50, 57, 62, 65), (46, 53, 58, 62), (53, 60, 65, 69), (48, 55, 60, 64)])
def soft(x, c=3200): return lp(x, c)
# slow bed: strings and single piano notes. bar = seconds per chord
def bed(mood, a, b, g=1.0, bar=2.6, pno=1.0, st=1.0):
    C = PR[mood]
    for i, t in enumerate(np.arange(a, b - .5, bar)):
        c = C[i % 4]; q = min(bar + .5, b - t); m.music(strings(c[:3], q, 1150, min(.8, q / 3), min(.8, q / 3)), t, .42 * g * st); m.music(bass(c[0] - 12, q), t, .26 * g)
        for k, o in enumerate((0, 2, 1, 3)):
            u = t + k * bar / 4
            if u < b - .5: m.music(soft(piano(c[o] + 12, 2.4)), u, .19 * g * pno, .3 * (-1) ** k)
# modern story beat: round kick, soft snare, hats, bass, piano chords
def beat(mood, a, b, g=1.0, bpm=92, drums=1.0, pno=1.0):
    C = PR[mood]; q = 60 / bpm; n = 0
    for t in np.arange(a, b - .15, q / 2):
        bt = n % 8; c = C[(n // 8) % 4]
        if bt in (0, 5): m.music(rb.kick(), t, .75 * g * drums)
        if bt in (2, 6): m.music(soft(clap(), 2600), t, .22 * g * drums)
        if drums and n % 1 == 0: m.music(hat(), t, .10 * g * drums, .25)
        if bt in (0, 3, 6): m.music(bass(c[0] - 12, q * .9), t, .42 * g)
        if bt == 0: m.music(strings(c[:3], min(q * 4 + .3, b - t), 1000, .3, .4), t, .28 * g); [m.music(soft(piano(x + 12, 2.0)), t + .01 * i, .15 * g * pno, .15 * (i - 1)) for i, x in enumerate(c)]
        if bt in (3, 6): m.music(soft(piano(c[1 + (n // 8) % 3] + 12, 1.4)), t, .17 * g * pno, -.2)
        n += 1
# tension: low drone and a slow pulse
def tense(a, b, g=1.0, pulse=1, root=33):
    m.music(drone((root, root + 7), b - a, 300, min(1.0, (b - a) / 3)), a, .42 * g)
    if pulse:
        for i, t in enumerate(np.arange(a + .2, b - .2, .75)): m.music(rb.kick(.35), t, .5 * g); i % 2 == 0 and m.music(soft(piano(root + 24 + (0, 1, 0, -2)[i // 2 % 4], 2.0), 1500), t, .28 * g)
# big orchestra: rising strings, drums, low brass-like saws
def epic(a, b, g=1.0, bar=2.2, mood='grand'):
    C = PR[mood]
    for i, t in enumerate(np.arange(a, b - .4, bar)):
        c = C[i % 4]; q = min(bar + .3, b - t); m.music(strings([x for x in c] + [c[0] + 12], q, 2300, .25, .4), t, .55 * g); m.music(drone((c[0] - 12, c[0]), q, 500, .15), t, .35 * g); m.music(boom(1.4), t, .5 * g)
        for k in range(8):
            u = t + k * bar / 8
            if u < b - .3: m.music(soft(piano(c[k % 4] + 12, .9)), u, .16 * g, .3 * (-1) ** k); k % 2 == 0 and m.music(rb.kick(), u, .32 * g)
def steps(a, b, every=.36, g=.3): m.steps(a, b, every, g)
def swish(t, g=.2, d=.35): F(whoosh(d, 200, 1800), t, g)
def hit(t, g=.6): F(boom(1.6), t, g)
def paper(d=.28): t = T(d); return hp(noise(d), 1500) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 9 * t))) * np.sin(np.pi * t / d) * .4
def cloth(d=.3): return bp(noise(d), 400, 2200) * np.sin(np.pi * T(d) / d) * .4
def chalkS(a, b, g=.10): [F(bp(noise(.07), 1800, 6500) * np.exp(-T(.07) * 40), t + rg.uniform(0, .05), g) for t in np.arange(a, b, .17)]
def ring(t, g=.14, n=2): [F(sum(np.sin(2 * np.pi * f * T(.09)) for f in (1050, 1320)) * ends(T(.09), .005, .02) * .3, t + i * .13, g) for i in range(n)]      # quiet phone tone
def laugh(t, g=.45): F(snd('kidslaugh'), t, g, -.3); F(snd('kidslaugh', rate=.86), t + .22, g * .8, .35); F(snd('kidslaugh', rate=1.08), t + .5, g * .55, .1)
def clapping(a, b, g=.10): [F(bp(noise(.05), 900, 3800) * np.exp(-T(.05) * 60), t, g * rg.uniform(.5, 1), rg.uniform(-.8, .8)) for t in np.sort(rg.uniform(a, b, int((b - a) * 34)))]
def city(a, b, g=.05): m.air(lp(noise(b - a), 260) * ends(T(b - a), .4, .4), a, g * 2.2); m.air(birds(b - a), a, g * .7)
def school(a, b, g=.13, s=3): m.air(snd('chatter', s, min(55, b - a), fi=.4, fo=.4), a, g)
def cafe(a, b, g=.2): m.air(snd('cafeteria', 5, min(70, b - a), fi=.5, fo=.6), a, g)
def roomt(a, b, g=.02): m.air(lp(noise(b - a), 400) * ends(T(b - a), .3, .3), a, g)
def car(t, d=2.2, g=.25, p=0): F(snd('cararrive', .8, d, fi=.3, fo=.4), t, g, p)
def door(t, g=.5, p=0): F(snd('cardoor', 2.3), t, g, p)
def fountain(a, b, g=.05): m.air(bp(noise(b - a), 700, 5000) * ends(T(b - a), .4, .4), a, g)
# ================= additions of The Masked Cat: engines, crashes, stadium, race music
def loopS(n, d, s=0, L=None, rate=1.0, fade=.5):
    x = snd(n, s, L, rate, fi=.005, fo=.005); f = int(fade * R); need = int(d * R) + f; o = np.zeros(need + len(x)); p = 0; w = np.linspace(0, 1, f)
    y = x.copy(); y[:f] *= w; y[-f:] *= w[::-1]
    while p < need: o[p:p + len(y)] += y; p += len(y) - f
    return o[:int(d * R)]
def stadium(a, b, g=.12, up=None): m.air(loopS('stadium', b - a, 3.5, 13) * ends(T(b - a), .4, .5), a, g); up and F(snd('stadium', 11.5, 5.5, fi=.3, fo=1.2), up, g * 2.6)
def roar(t, g=.4, d=4.5): F(snd('stadium', 5.0, d, fi=.15, fo=1.4), t, g, -.2); F(snd('stadium', 11.8, min(5.5, d), rate=.94, fi=.15, fo=1.4), t + .1, g * .8, .25)
def chant(a, b, g=.2): m.air(snd('chant', 12, min(19, b - a), fi=.5, fo=.8), a, g)
# a sustained racing engine: revs climb, gear changes. lo..hi in Hz
def engine(a, b, g=.13, lo=95, hi=190, gear=1.7, sd=0, p=0):
    d = b - a; t = T(d); k = (t / gear + sd * .37) % 1; f = lo + (hi - lo) * (1 - (1 - k) ** 1.6); f = f * (1 + .012 * np.sin(2 * np.pi * 7 * t + sd) + .006 * np.sin(2 * np.pi * 23 * t)); ph = np.cumsum(f) / R; x = sum((((ph * n + .13 * n) % 1) * 2 - 1) * w for n, w in ((1, .8), (2, .55), (1.5, .4), (3, .22))); x = lp(np.tanh(x * 1.3), 1500) + .35 * bp(noise(d), 700, 3200) * (.6 + .4 * k); x *= .8 + .2 * np.minimum(1, k * 9); F(x * ends(t, min(.25, d / 3), min(.3, d / 3)) * .5, a, g, p)
def race(a, b, g=.11): m.air(loopS('f1', b - a, 2, 20) * ends(T(b - a), .3, .3), a, g * .8); engine(a, b, g)
def passby(t, g=.34, k=0): F(snd('pass', (1.6, 9.5, 19.0, 25.6)[k % 4], 3.4, fi=.3, fo=.7), t - 1.6, g, (-.4, .4)[k % 2])
def screech(t, g=.3, d=1.0, rate=.95): x = snd('screech', 0, None, rate); n = int(np.ceil(d / (len(x) / R * .7))); [F(x * (1 if i == 0 else .8), t + i * len(x) / R * .7, g, .2 * (-1) ** i) for i in range(n)]
def metal(d=1.4, f0=210): t = T(d); return sum(np.sin(2 * np.pi * f0 * q * t + i) * np.exp(-t * (3 + i * 1.6)) / (1 + i * .35) for i, q in enumerate((1, 2.32, 3.87, 5.11, 7.43, 9.2))) * .3 + hp(noise(d), 1800) * np.exp(-t * 9) * .8
def crash(t, g=.6): F(boom(1.8), t, g); F(metal(1.6, 180), t, g * .55, -.2); F(metal(1.1, 330), t + .06, g * .35, .3); F(bp(noise(.7), 300, 5200) * np.exp(-T(.7) * 6), t, g * .8); [F(metal(.5, rg.uniform(400, 900)), t + rg.uniform(.15, .9), g * .14, rg.uniform(-.7, .7)) for _ in range(6)]
def bump(t, g=.5): F(thud(), t, g); F(metal(.7, 240), t, g * .45); F(bp(noise(.25), 400, 5000) * np.exp(-T(.25) * 14), t, g * .6)
def grind(a, b, g=.14): d = b - a; t = T(d); F((hp(noise(d), 2600) * (.55 + .45 * np.abs(np.sin(2 * np.pi * 13 * t + 2 * np.sin(5 * t)))) + .4 * bp(noise(d), 900, 2400) + .12 * np.sin(2 * np.pi * (1900 + 160 * np.sin(2 * np.pi * 5 * t)) * t / 1)) * ends(t, .04, .12) * .7, a, g)
def nitro(t, d=3.0, g=.5): F(boom(2.0), t, g); tt = T(d); F((bp(noise(d), 160, 1500) + .5 * hp(noise(d), 3000)) * ends(tt, .05, d * .5), t, g * .55); F(whoosh(1.4, 300, 5200), t, g * .7)
def flames(a, b, g=.12): m.air(rb.fire(b - a) * ends(T(b - a), .2, .3), a, g)
def heartS(a, b, g=.3, rate=1.0): F(snd('heart', .4, b - a, rate, fi=.1, fo=.4), a, g)
def ward(a, b, g=.10): roomt(a, b, .02); m.air(loopS('monitor', b - a, 0, 7.0, fade=.05) * ends(T(b - a), .3, .3), a, g)
def rainS(a, b, g=.2): m.air(snd('rain', 6, b - a, fi=.5, fo=.8), a, g)
def paperS(t, g=.4, k=0): F(snd('paper', (.0, 2.9, 5.6)[k % 3], (1.0, .9, 1.0)[k % 3]), t, g)
def mopS(a, b, g=.14, every=1.05): [F(snd('mop', .1 if i % 2 else 1.2, .8, .82, fi=.1, fo=.25), t, g, .2 * (-1) ** i) for i, t in enumerate(np.arange(a, b, every))]
def party(t, g=.4): F(snd('confetti', 0, None), t, g)
# race music: fast, dark, orchestra and drums
def drive(a, b, g=1.0, bpm=142, mood='race', lift=0):
    C = dict(race=[(50, 53, 57), (50, 53, 57), (46, 50, 53), (48, 52, 55)], fight=[(45, 48, 52), (41, 45, 48), (43, 47, 50), (40, 44, 47)], win=[(50, 54, 57), (45, 49, 52), (47, 50, 54), (43, 47, 50)])[mood]; q = 60 / bpm; n = 0
    for t in np.arange(a, b - .1, q / 2):
        bt = n % 16; c = [x + lift for x in C[(n // 16) % 4]]
        if bt % 4 == 0 or bt == 10: m.music(rb.kick(), t, .85 * g)
        if bt in (4, 12): m.music(soft(clap(.25), 3000), t, .34 * g); m.music(boom(.5), t, .16 * g)
        if bt in (14, 15) and (n // 16) % 2: m.music(boom(.6), t, .34 * g)
        m.music(hat(), t, (.13 if n % 2 else .07) * g, .3)
        m.music(lp(np.tanh(1.8 * saw(hz(c[0] - 12), T(q * .46))) * ends(T(q * .46), .004, .05), 620), t, .34 * g)
        if bt in (0, 3, 6, 10): m.music(strings([x + 12 for x in c], q * 1.1, 2600, .02, .12), t, .34 * g)
        if bt == 0: m.music(strings(c + [c[0] + 24], q * 8.2, 1500, .25, .5), t, .30 * g)
        if n % 2 == 0: m.music(soft(piano(c[(n // 2) % 3] + 24, .5), 2600), t, .09 * g, .35 * (-1) ** (n // 2))
        n += 1
def riser(a, b, g=.3): m.music(rise(b - a, 110, 700), a, g); m.music(whoosh((b - a) * 1.0, 200, 5000) * np.linspace(0, 1, len(whoosh(b - a, 200, 5000))), a, g)
def emo(s, a, b, g=.42, fi=.6, fo=1.0): track('emotional', s, a, b, g, fi, fo)
# effects, air and music step back while somebody speaks
def _boxf(x, w): c = np.cumsum(np.concatenate([[0.0], x])); i = np.arange(len(x)); return (c[np.minimum(len(x), i + w // 2 + 1)] - c[np.maximum(0, i - w // 2)]) / w
_dn = m.done
def _done(*a, **k):
    e = np.abs(m.v[0] if m.v.ndim > 1 else m.v); w = int(.05 * R); g = (_boxf(e, w) > .012).astype(float); L = m.X.shape[-1]; g = np.concatenate([g, np.zeros(max(0, L - len(g)))])[:L]; h = int(.22 * R); g = np.minimum(1, _boxf(g, h) * 1.6)
    m.X *= 1 - .74 * g; m.A *= 1 - .66 * g; m.M *= 1 - .44 * g; return _dn(*a, **k)
m.done = _done

# ---- from "One Too Many" and "In This Town": match, dread, places. All times in seconds of the film
from scipy.signal import fftconvolve
def S(n, t, g=.4, s=0, d=None, rate=1.0, p=0, fi=.01, fo=.12): F(snd(n, s, d, rate, fi=fi, fo=fo), t, g, p)
def wide(n, t, g=.3, s=0, d=None, fi=.05, fo=.5, rate=1.0): x = snd(n, s, d, rate, ch=2, fi=fi, fo=fo); k = max(0, int(t * R)); l = min(x.shape[1], m.X.shape[1] - k); l > 0 and m.X.__setitem__((slice(None), slice(k, k + l)), m.X[:, k:k + l] + x[:, :l] * g)
def amb(n, a, b, g, L=11, s=1.5):                                                                      # a recording as a bed, looped with soft joints
    if b - a < .4: return
    x = snd(n, s, L, ch=2, fi=1.2, fo=1.2); n1 = x.shape[1]; hop = n1 - int(1.2 * R); N = int((b - a) * R); y = np.zeros((2, N + n1)); [y.__setitem__((slice(None), slice(i, i + n1)), y[:, i:i + n1] + x) for i in range(0, N, hop)]; y = y[:, :N] * ends(T(N / R + .001)[:N], min(.5, (b - a) / 4), min(.6, (b - a) / 4)); k = int(a * R); l = min(N, m.A.shape[1] - k); m.A[:, k:k + l] += y[:, :l] * g
def reson(x, L): return sum(g * fftconvolve(x, np.sin(2 * np.pi * f * T(.5)) * np.exp(-T(.5) * k))[:len(x)] for f, k, g in L)
def whistle(t, d=.6, g=.16): x = T(d); f = 3750 + 190 * np.sin(2 * np.pi * 31 * x); F((np.sin(2 * np.pi * np.cumsum(f) / R) + .35 * np.sin(2 * np.pi * np.cumsum(f * 1.32) / R) + .25 * bp(noise(d), 3000, 5200)) * (.72 + .28 * np.sin(2 * np.pi * 31 * x)) * ends(x, .012, .05), t, g)
def sub(t, g=.6, d=1.8): x = T(d); F(np.sin(2 * np.pi * np.cumsum(58 * np.exp(-x * 1.6) + 27) / R) * np.exp(-x * 2.0) * ends(x, .004, .3), t, g)
def knock_door(t, g=.5): x = np.r_[noise(.008), np.zeros(int(.3 * R))]; y = reson(x, [(210, 36, 1), (460, 60, .7), (900, 90, .4)]); F(y / abs(y).max(), t, g)
def ball_wall(t, g=.34): x = np.r_[noise(.010), np.zeros(int(.3 * R))]; y = reson(x, [(92, 26, 1.6), (190, 34, 1), (520, 80, .35)]); F(y / abs(y).max(), t, g, .3); F(bp(noise(.05), 700, 3200) * np.exp(-T(.05) * 90), t, g * .3, .3)
def kick_ball(t, g=.62, big=0): S('kickh', t - .235, g, 0, 1.0); S('kickq', t - .150, g * .8, 0, .8); big and (sub(t, .30 + .30 * big), F(whoosh(.7, 180, 5200), t + .02, .30 * big))
def spark(t, g=.16, d=.42, p=0): x = T(d); y = noise(d) * (np.repeat(rg.uniform(0, 1, int(d * 60) + 2), int(R / 60) + 1)[:len(x)] ** 3); F(hp(y, 1800) * np.exp(-x * 5) + .5 * np.sin(2 * np.pi * 110 * x + 5 * y) * np.exp(-x * 9), t, g, p)
def net(t, g=.34): F(bp(noise(.7), 1200, 7000) * np.exp(-T(.7) * 7) * (.6 + .4 * np.sin(2 * np.pi * 19 * T(.7))), t, g); F(thud(), t, g * 1.1)
def slam_hit(t, g=.6): S('punch', t - .10, g * .75, 0, 1.2); sub(t, g * .8); F(metal(1.1, 120), t, g * .16)
def boxbell(t, g=.20): [F(metal(1.5, 620), t + .32 * i, g) for i in range(2)]
def goal_home(t, g=.55): wide('cheer', t - .30, g, 0, 6.5, .12, 2.2); wide('joy', t + .4, g * .7, 2.2, 8.5, .8, 2.5); roar(t, g * .5, 4.0)          # their own goal: the house shakes
def goal_away(t, g=.34): wide('joy', t, g, 3.2, 5.0, .15, 2.0, 1.06); F(lp(noise(2.2), 480) * np.sin(np.pi * T(2.2) / 2.2) ** .5, t, g * .5)                      # a goal of the guests: one corner sings, the rest sighs
def feet(a, b, every=.30, g=.26): [(F(step(True), t, g * rg.uniform(.7, 1), .16 * (-1) ** i), F(lp(noise(.1), 150) * np.exp(-T(.1) * 40) * 2, t, g * .8)) for i, t in enumerate(np.arange(a, b, every))]
def town(a, b, g=1.0): m.air(birds(b - a) * .7, a, .04 * g); t = T(b - a); m.air(bp(noise(b - a), 180, 900) * (.45 + .55 * np.sin(2 * np.pi * .10 * t + a) ** 2) * ends(t, .5, .5), a, .045 * g)
def crickets(a, b, g=1.0): t = T(b - a); m.air(np.sin(2 * np.pi * 4100 * t) * (np.sin(2 * np.pi * 17 * t) > .2) * (np.sin(2 * np.pi * .8 * t) > -.2) * ends(t, .4, .4), a, .010 * g); m.air(bp(noise(b - a), 160, 700) * (.4 + .6 * np.sin(2 * np.pi * .09 * t + a) ** 2) * ends(t, .5, .5), a, .05 * g)
def crowd_bed(a, b, g=.10): amb('joy', a, b, g * .55, 11, 1.5); stadium(a, b, g * .8)
def dread(a, b, g=.3): m.music(drone((33, 40), b - a, 320, .6), a, g)
def swell(a, b, g=.3): n = b - a; u = T(n) / n; m.music((lp(noise(n), 900) * 1.2 + strings((57, 60, 64), n, 1500, n * .8, .05)) * u ** 2.4, a, g)
def notes(a, b, C, bar=2.4, g=.32, oct_=12): [(m.music(soft(piano(C[i % len(C)][0] - 12, 3.0), 1800), t, g * .9), [m.music(soft(piano(q + oct_, 2.6), 2600), t + bar * (.25 * (j + 1)), g * .75, .25 * (-1) ** j) for j, q in enumerate(C[i % len(C)][1:]) if t + bar * .25 * (j + 1) < b - .3]) for i, t in enumerate(np.arange(a, b - .8, bar))]
SAD = [(57, 64, 60, 69), (53, 60, 57, 65), (48, 55, 64, 60), (55, 62, 59, 67)]; HOPE = [(53, 60, 65, 69), (55, 62, 67, 71), (57, 64, 69, 72), (52, 59, 64, 67)]
