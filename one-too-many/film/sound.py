from score import *
from scipy.signal import fftconvolve, resample_poly
import tempfile
from scipy.io import wavfile as _w
# ---------- the instruments of a quiet house
def reson(x, L): return sum(g * fftconvolve(x, np.sin(2 * np.pi * f * T(.5)) * np.exp(-T(.5) * k))[:len(x)] for f, k, g in L)
def tone(a, b, g=.10, f=38): n = b - a; t = T(n); f *= 1.35; g *= .62; m.air((np.sin(2 * np.pi * f * t) + .7 * np.sin(2 * np.pi * f * 1.017 * t + 1) + .35 * np.sin(2 * np.pi * f * 1.5 * t + .5 * np.sin(2 * np.pi * .11 * t)) + 1.1 * lp(noise(n), 130)) * (.75 + .25 * np.sin(2 * np.pi * .07 * t + a)) * ends(t, min(1.2, n / 3), min(1.2, n / 3)), a, g)
def creakw(t, d=1.1, g=.20, p=0, r0=26, r1=70):
    k = T(d); u = k / d; rate = (r0 + (r1 - r0) * np.sin(np.pi * u) ** 1.5) * (1 + .12 * np.sin(2 * np.pi * 3.1 * k) + .10 * np.interp(k, np.linspace(0, d, 24), rg.uniform(-1, 1, 24))); ph = np.cumsum(rate) / R; e = np.diff(np.floor(ph), prepend=0) > .5; x = np.where(e, rg.uniform(.5, 1, len(k)), 0) * (np.sin(np.pi * u) ** .7)
    y = reson(x, [(310 * (1 + .1 * p), 60, 1), (640, 75, .8), (1130, 110, .55), (1870, 150, .35), (2900, 220, .16)]); F(y / (abs(y).max() + 1e-9), t, g, p)
def stepw(t, g=.30, p=0, cr=.0): F(lp(noise(.22), 150) * np.exp(-T(.22) * 22) * 4 + np.sin(2 * np.pi * 82 * T(.22)) * np.exp(-T(.22) * 24) * .8 + bp(noise(.22), 300, 1400) * np.exp(-T(.22) * 60) * .5, t, g, p); cr and creakw(t + .04, .5, cr, p)
def walk(a, b, every=.62, g=.24, cr=.03): [stepw(t, g * rg.uniform(.8, 1.1), .14 * (-1) ** i, cr * (rg.random() < .5)) for i, t in enumerate(np.arange(a, b, every))]
def rap(t, g=.55, p=-.15): x = noise(.012); x = np.concatenate([x * np.linspace(1, 0, len(x)), np.zeros(int(.35 * R))]); y = reson(x, [(168, 34, 1.2), (330, 48, .9), (560, 70, .5), (1250, 160, .25)]); F(y / abs(y).max(), t, g, p)
def raps(t, g=.55, p=-.15): rap(t + .15, g, p); rap(t + .57, g * .9, p)                          # his two knocks, at the hand of the picture
def breathe(t, d=2.0, g=.10, p=0, low=1.0): n1 = d * .42; n2 = d * .52; i = np.sin(np.pi * T(n1) / n1) ** 1.4; o = np.sin(np.pi * (T(n2) / n2) ** .6) ** 1.2; F(bp(noise(n1), 700 * low, 3200 * low) * i * .8, t, g, p); F((bp(noise(n2), 280 * low, 1500 * low) + .4 * bp(noise(n2), 1500 * low, 2600 * low)) * o, t + n1 + .06, g * 1.15, p)
def under(a, b, g=.10, every=3.9): [breathe(t, 3.2, g, 0, .62) for t in np.arange(a, b - 2.4, every)]                              # something breathing in the wood
def tick(a, b, g=.05): [(F(reson(np.r_[noise(.004), np.zeros(int(.12 * R))], [(1350 if i % 2 else 1100, 90, 1), (2600, 160, .5), (420, 70, .5)]) / 14, t, g * 6, .35)) for i, t in enumerate(np.arange(np.ceil(a), b, 1.0))]
def fridge(a, b, g=.05): n = b - a; t = T(n); m.air((sum(np.sin(2 * np.pi * 50 * k * t + k) / k ** 1.3 for k in (1, 2, 3, 4, 6)) * .5 + .35 * bp(noise(n), 120, 600)) * ends(t, .5, .5), a, g)
def crick(a, b, g=.012): n = b - a; t = T(n); m.air(np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 19 * t) > .1) * (np.sin(2 * np.pi * .7 * t) > -.1) * ends(t, .5, .5), a, g)
def gust(a, b, g=.10): m.air(wind(b - a), a, g)
def thin(a, b, g=.05, f=1660): n = b - a; t = T(n); u = t / n; m.music(sum(np.sin(2 * np.pi * f * k * t * (1 + .0008 * np.sin(2 * np.pi * 5.3 * t + i)) + i) for i, k in enumerate((1, 1.0595, 1.4983, 2.006))) * (.6 + .4 * np.sin(2 * np.pi * 7.1 * t)) * np.sin(np.pi * u) ** .8 * .25 + bp(noise(n), f * .97, f * 1.04) * .9 * u, a, g)       # bows on the edge of nothing
def low(ms, a, b, g=.30, c=420): m.music(strings(ms, b - a, c, min(2.0, (b - a) / 3), min(2.0, (b - a) / 3)), a, g); m.music(drone((ms[0] - 12,), b - a, 260, 1.4), a, g * .8)
def swellr(a, b, g=.25): n = b - a; u = T(n) / n; m.music((lp(noise(n), 700) * 1.4 + drone((28, 34, 35), n, 700, .1)) * u ** 3, a, g)       # backwards swell into a cut
def sub(t, g=.6, d=2.6): x = T(d); F(np.sin(2 * np.pi * np.cumsum(52 * np.exp(-x * .9) + 24) / R) * np.exp(-x * 1.3) * ends(x, .008, .4), t, g)
def clink(t, g=.12, p=0): F(sum(np.sin(2 * np.pi * f * T(.7)) * np.exp(-T(.7) * k) for f, k in ((2350, 9), (3890, 13), (5720, 19), (8100, 30))) * .3, t, g, p)
def pourw(t, d=2.0, g=.12): x = T(d); u = x / d; F((bp(noise(d), 900, 4200) * .5 + sum(np.sin(2 * np.pi * np.cumsum((480 + 520 * u) * (1 + .3 * np.interp(x, np.linspace(0, d, int(d * 34)), rg.uniform(-1, 1, int(d * 34))))) / R + i) for i in range(2)) * .3 * (rg.random(len(x)) > .2)) * ends(x, .15, .25), t, g)
def shatter(t, g=.55): F(hp(noise(.5), 2600) * np.exp(-T(.5) * 16) + thud()[:int(.3 * R)].sum() * 0, t, g * .8); [clink(t + rg.uniform(0, .5) ** 1.6, g * rg.uniform(.15, .55), rg.uniform(-.6, .6)) for _ in range(22)]; F(thud(), t, g * .5)
def blow_(t, g=.95): x = np.r_[noise(.006), np.zeros(int(.6 * R))]; y = reson(x, [(96, 14, 2.4), (182, 20, 1.6), (410, 46, 1.0), (1240, 90, .5)]); F(y / abs(y).max(), t, g); F(sum(np.sin(2 * np.pi * f * T(.8)) * np.exp(-T(.8) * k) for f, k in ((2480, 16), (3720, 22), (5210, 30))) * .3, t, g * .28); F(bp(noise(.05), 1800, 7000) * np.exp(-T(.05) * 120), t, g * .5); F(boom(1.1), t, g * .38)
def slide(t, d=1.2, g=.25): F(bp(noise(d), 500, 5200) * np.sin(np.pi * (T(d) / d) ** .7) * (.7 + .3 * np.sin(2 * np.pi * 9 * T(d))), t, g, .35)
def switch(t, g=.35): F(reson(np.r_[noise(.003), np.zeros(int(.1 * R))], [(1900, 120, 1), (3300, 160, .7), (700, 90, .8)]) / 6, t, g * 2)
def snarl(t, d=2.4, g=.3, p=0): x = T(d); f = 74 + 16 * np.sin(np.pi * x / d) + 5 * np.sin(2 * np.pi * 5 * x); y = reson(np.diff(np.floor(np.cumsum(f) / R), prepend=0) * rg.uniform(.4, 1, len(x)), [(190, 70, 1), (430, 90, .8), (900, 130, .4), (2100, 220, .12)]); F(y / abs(y).max() * ends(x, .4, .5) * (.7 + .3 * np.sin(2 * np.pi * 1.3 * x)), t, g, p)
def away(t, d=7.0, g=.35): x = T(d); f = 34 + 26 * (1 - np.exp(-x * .9)) + 6 * np.sin(x * .9); y = lp(saw(1, np.cumsum(f) / R) + .6 * saw(1, np.cumsum(f * 2.01) / R), 420) + .5 * lp(noise(d), 500); F(y * ends(x, .25, .5) * np.exp(-x * .42), t, g, -.1)
def rattle(a, b, g=.30):                                                                                                          # fists on wood from below
    for t in np.arange(a, b, .17): F(lp(noise(.18), 260) * np.exp(-T(.18) * 26) * 3 + bp(noise(.18), 500, 1600) * np.exp(-T(.18) * 60) * .5, t + rg.uniform(-.04, .04), g * rg.uniform(.5, 1.1), rg.uniform(-.2, .2))
def key(ms, t, g=.10, d=3.4): [m.music(soft(piano(q, d), 1500), t, g) for q in ms]
# ---------- voices: behind a wall, under the wood
def wallv(*ids, c=1500): [m._seg(i, lambda x: 1.5 * lp(lp(x, c), c * 1.6)) for i in ids]
def wood_(*ids, c=950): 
    for i in ids: m._seg(i, lambda x: 1.7 * lp(lp(x, c), c * 1.4) + .5 * bp(x, 170, 420)); a, b = int((m.L[i]['start'] - .06) * R), int((m.L[i]['end'] + .12) * R); m.wet[a:b] = .55 * m.v[a:b]
def deeper(i, k=.86):
    a, b = int((m.L[i]['start'] - .06) * R), int((m.L[i]['end'] + .12) * R); x = m.v[a:b]; _w.write('data/_t.wav', R, (x * 32000).astype(np.int16)); y = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-i', 'data/_t.wav', '-af', f'asetrate={int(R * k)},aresample={R},atempo={1 / k:.5f}', '-ar', str(R), '-ac', '1', '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float); y = np.r_[y, np.zeros(max(0, b - a - len(y)))][:b - a]; m.v[a:b] = y
deeper('j2'); wood_('d5'); wood_('j2', c=1250); wallv('b3', c=2300); m.echo('a5', 'b9', 'c5', 'd2', 'k8', 'm8', 'n1')
def hallT(a, b, g=.07, t=.05): tone(a, b, g); tick(a, b, t); m.air(lp(noise(b - a), 400) * ends(T(b - a), .3, .3), a, .016); [creakw(c, rg.uniform(.6, 1.4), rg.uniform(.02, .05), rg.uniform(-.8, .8)) for c in np.arange(a + 3, b - 1, 6.3)]
B1, C1, C4, D1, D2, E1, F1, F2, F4, F6, G1, G3, I1, I4, J1, J6, K1, M1, O1, Q1 = (A(k, -.4) for k in ('b1', 'c1', 'c4', 'd1', 'd2', 'e1', 'f1', 'f2', 'f4', 'f6', 'g1', 'g3', 'i1', 'i4', 'j1', 'j6', 'k1', 'm1', 'o1', 'q1')); HIT = [E('j3', .55 + i * .80) for i in range(7)]; FALL = W('m5', 14, .25); OUT = E('n1', .15)
# 1 no music at all: the clock, the open door, somebody breathing
hallT(0, A('a5', .0), .09, .06); gust(0, A('a5', -.2), .16); [breathe(t, 2.6, .055) for t in np.arange(.8, A('a4'), 4.4)]; creakw(W('a1', 14), 1.0, .05); creakw(A('a3', .6), 1.3, .06, .4); sub(E('a5', .15), .55, 3.0)
# 2 one year earlier: a warm house. Only the clock and the lamp
hallT(B1, A('b9', -.2), .03, .05); fridge(W('b5', 9, -.1), W('b5', 13, -.1), .05); raps(E('b1', .10), .50); walk(A('b5', -.2), W('b5', 9, -.2), .47, .20); switch(W('b5', 9, .0), .14); pourw(W('b5', 9, .15), 1.5, .13); walk(W('b5', 13), A('b6', -.5), .85, .20, .05); [stepw(W('b6', i, .02), .34, 0, .07) for i in range(3)]; clink(W('b5', 12, .1), .08)
stepw(A('b8', -.35), .30, 0, .10); creakw(E('b8', .15), 1.8, .16, 0, 14, 34); tone(A('b8', .2), E('b9', .6), .16, 33); swellr(A('b9', -.6), E('b9', .32), .5); breathe(E('b9', -1.2), 1.4, .16, 0, .7); sub(E('b9', .34), .7, 3.2)
# 3 morning, and a night without an answer
m.air(birds(C4 - C1) * .5, C1 + 1.0, .05); tone(C1, C4, .06, 41); tick(C1 + 1, C4, .035); thin(A('c3', -.3), C4 + .2, .05); creakw(A('c3', .5), .8, .05)
hallT(C4, D1, .08, .05); raps(E('c4', .10), .50); low((33, 40, 41), A('c5', -.4), D1 + 1.4, .28); [breathe(t, 2.8, .05) for t in (E('c4', 1.3),)]
# 4 thirteen
hallT(D1, E1, .09, .06); walk(A('d1'), W('d1', 16), 1.05, .20, .06); low((33, 39, 40), W('d1', 18), A('d3', 1), .26); sub(A('d2', -.05), .45, 2.4); under(A('d3', -.2), A('d5', -.4), .07); creakw(W('d3', 5), 1.2, .07); thin(A('d4', -.3), A('d5', -.2), .04, 1480); tone(A('d4'), E('d5', 1.2), .10, 33); creakw(A('d4', .4), 1.0, .05); heartS(A('d4', .3), A('d5', -.4), .10, .8); sub(E('d5', .25), .5, 2.6)
# 5 rules, mirrors
fridge(E1, A('e6', -.4), .08); tone(E1, F1, .06, 41); m.air(birds(F1 - E1) * .4, E1, .03); paperS(A('e2', -.2), .16); low((36, 43, 44), A('e3', -.3), A('e6', -.3), .20); clink(W('e4', 5), .05); tick(A('e6', -.4), F2, .045); slide(A('e6', .15), 1.8, .14); slide(A('e6', 1.6), .9, .08)
# 6 numbers, a light, flour
[paperS(A('f1', .1 + .9 * i), .10, i) for i in range(2)]; hallT(W('f1', 7, -.2), F4, .09, .05); switch(W('f1', 9, -.1), .30); [F(thud(), W('f2', i), .22) for i in (0, 1)]; sub(W('f2', 2, .02), .5, 2.0); under(W('f2', 2, .1), F4, .13, 3.6); thin(W('f2', 2), F4, .055, 1560); swellr(E('f3', -.4), F4 + .02, .22)
tone(F4, F6, .08, 41); low((33, 40, 41), F4 + .4, F6 + .5, .24); creakw(W('f5', 12, .1), 1.6, .09, .3); hallT(F6, G1, .10, .05); breathe(A('f6', .8), 3.0, .10, .7, .75); breathe(E('f6', .1), 2.4, .12, -.7, .75); heartS(F6, G1, .14, .85)
# 7 the dog, the plates, the drawing
hallT(G1, G3, .09, .055); snarl(A('g1', 1.6), 2.6, .16); snarl(W('g1', 12), 2.4, .24); snarl(W('g1', 17, .2), 3.0, .32); stepw(A('g2', -.1), .22, 0, .05); stepw(A('g2', .5), .22, 0, .05); snarl(E('g2', .1), 1.6, .10); breathe(E('g2', .25), 1.8, .08, .0, .7)
fridge(G3, I1, .06); tone(G3, I1, .06, 41); [clink(W('g3', i, .1), .06) for i in (6, 7, 8)]; low((34, 41, 42), W('g3', 8), E('g5', .1), .18); shatter(E('g5', .12), .75); [paperS(A('g7', .1), .14)]; thin(A('g8', -.2), A('g9', -.2), .05, 1480); tone(A('g8', -.2), E('h2', 2.4), .12, 34); low((33, 39, 40), A('h1', -.2), A('h2', -.2), .22); sub(E('h2', .2), .6, 3.2)
# 8 soon
hallT(I1, I4, .09, .05); walk(A('i1', .1), A('i1', 2.4), .85, .20, .07); [creakw(W('i1', 8, 1.2 * i), 1.0, .06, 0, 20, 46) for i in range(3)]; [F(cloth(.7), t, .10) for t in (W('i1', 23), W('i1', 23, 1.4), A('i2', .5))]; under(W('i1', 23), A('i3', -.2), .07); low((33, 40, 41, 45), W('i1', 8), I4, .20); low((33, 39), A('i3', -.2), J1, .30, 600); fridge(I4, J1, .06); F(metal(.9, 340), A('i4', .75), .12); switch(A('i4', .7), .2); swellr(A('i4', .6), J1 + .02, .28)
# 9 the hammer. No music. The only loud thing in the film
hallT(J1, A('j4'), .07, .05); creakw(A('j1', .3), 1.4, .10, 0, 24, 60); rattle(A('j2', -.05), E('j2', .35), .55); rattle(E('j2', .35), HIT[4], .20); [breathe(t, .9, .10, 0, .9) for t in np.arange(E('j2', .4), HIT[5], 1.6)]; [blow_(t, .95 - .03 * i) for i, t in enumerate(HIT)]; [F(whoosh(.22, 200, 1400), t - .16, .16) for t in HIT]; [creakw(t + .22, .4, .05) for t in HIT[:5]]
tick(A('j4'), J6, .07); [breathe(t, 2.0, .05) for t in (A('j4', .2),)]; m.air(birds(K1 - A('j5', -.4)) * .6, A('j5', -.4), .06); bed('warm', J6 + .1, K1 - .1, .55, 3.2, 1.0, .7)
# 10 the porch: crickets, wind, her breath
crick(K1 + .3, M1 - .5, .016); gust(K1, M1 - .4, .07); [F(step(), t, .26, .2 * (-1) ** i) for i, t in enumerate(np.arange(A('k1', -.1), A('k1', 3.2), .74))]; [rap(W('k1', 11, .0 + .3 * i), .22, 0) for i in range(3)]; creakw(W('k1', 20, -.1), 1.6, .12, 0, 18, 44); low((33, 40, 45), A('k2', -.3), E('k3'), .16); [breathe(t, 2.8, .035, -.2, 1.1) for t in (E('k2', .0), E('k4', .1), E('k6', .1))]
tone(W('k5', 3), A('k6'), .12, 34); under(W('k5', 3), W('k5', 19), .07); [F(thud(), W('k5', n), .26) for n in (19, 21, 23)]; low((33, 39, 40), W('k5', 19), A('k7', -.3), .20); thin(A('k7'), A('k8', -.7), .05, 1480)
clink(A('k9', 1.3), .07); clink(A('l2', .1), .05); heartS(A('l2', .6), E('l2', 1.6), .15, .75); low((33, 40, 41), A('l2', -.2), M1 + .1, .26); swellr(E('l2', .9), M1 + .02, .22)
# 11 thirteen minutes past three
hallT(M1, FALL, .10, .07); gust(M1, A('m7'), .20); creakw(A('m2', .2), 1.2, .08); tone(A('m3', -.3), FALL + 1, .10, 34); stepw(A('m5', .55), .34, 0, .12); gust(W('m5', 6, -.3), FALL + 1.2, .34); slide(FALL - .1, 1.5, .34); F(thud(), FALL + 1.05, .20)
tone(FALL + 1.2, A('m8'), .16, 32); thin(FALL + 1.0, A('m7'), .06, 1660); low((28, 34, 35), A('m7', -.3), A('m8', .2), .34, 500); swellr(A('m7', 1.6), A('m8', -.33), .30)
tone(A('m8', -.35), OUT, .15, 36); m.air(lp(noise(OUT - A('m8', -.35)), 220) * ends(T(OUT - A('m8', -.35)), .5, .05), A('m8', -.35), .10); [breathe(t, 3.0, .11, 0, .62) for t in np.arange(A('m8', .2), A('n1', -.8), 3.6)]; [stepw(t, .30, 0, .10) for t in (A('m8', .1), A('m8', .9), A('m8', 1.7))]; [stepw(t, .22 + .07 * i, 0, .06) for i, t in enumerate((A('m9', 3.0), A('m9', 4.2), A('n1', -.5), A('n1', .5)))]; F(lp(thud(), 180), E('n1', .06), .9)
# 12 after them
hallT(O1 + .2, Q1 - .6, .06, .07); gust(O1, A('o3'), .12); away(A('o1', -.4), 6.5, .34); creakw(A('o2', .4), 1.0, .07); bed('sad', A('o2', -.2), E('o4', .9), .42, 3.6, 1.0, .8); m.air(birds(3.0) * .5, W('o3', 8, -.1), .04)
# 13 nineteen days later: nothing but a cheap lamp and the fridge
fridge(Q1 + .4, E('q5', .35), .05); tone(Q1, E('q8', .28), .05, 41); m.air(lp(noise(E('q8', .28) - Q1), 240) * ends(T(E('q8', .28) - Q1), .6, .02), Q1, .05); [F(cloth(.4), t, .06) for t in (A('q2', .3),)]; [F(reson(np.r_[noise(.003), np.zeros(int(.1 * R))], [(1500, 100, 1), (2700, 150, .6)]) / 8, W('q2', n), .35) for n in (5, 7, 9, 11)]
tone(A('q3'), E('q4', 1.2), .13, 33); thin(A('q4', -.4), A('q5', -.3), .045, 1480); switch(E('q5', .35), .45); sub(E('q5', .38), .28, 2.0); F(cloth(.8), E('q5', 1.6), .10, .5); stepw(E('q5', 2.05), .10, .5, .03)
raps(E('q6', .55), .62, -.05); breathe(E('q6', 1.5), 1.6, .04)
# the voice is in the room now, not behind the wall. Silence. Then the card, and two knocks on your own wall
C = E('r1', 1.4); sub(C + 2.05, .34, 2.4); raps(C + 3.7, .60, 0)
m.done(music=.50, fx=.60)
# horror needs its quiet: one fixed gain and a limiter, no levelling that would lift the silences
r = subprocess.run('ffmpeg -hide_banner -i data/mix0.wav -af ebur128 -f null -', shell=True, capture_output=True, text=True).stderr; I = float(r[r.rindex('I:'):].split()[1]); g = -14.6 - I; print(f'loudness of the raw mix {I} LUFS, gain {g:.1f} dB')
subprocess.run(f'ffmpeg -v error -y -i data/mix0.wav -af volume={g:.2f}dB,aresample=192000,alimiter=limit=0.80:attack=3:release=120:level=false,aresample=48000 mix.wav', shell=True, check=True)
