from score import *
_dr, _te = drive, tense
def bed(*a, **k): pass                            # the owner's song (F sharp minor) carries the film; the fights add drums in the same key
epic = emo = beat = bed
def drive(a, b, g=1.0, bpm=142, mood='fight'): _dr(a, b, g, bpm, 'fight', -3)
def tense(a, b, g=1.0): _te(a, b, g, 1, 30)
def S(n, t, g=.4, s=0, d=None, rate=1.0, p=0): F(snd(n, s, d, rate), t, g, p)
def boom_(t, g=.5): S('explosion', t, g); hit(t, g)
def roar_(t, g=.6, d=2.2):                       # the beast: several growls on top of each other
    x = growl(d) if growl.__code__.co_argcount else growl(); F(x, t, g); F(x[::1] * .8, t + .06, g * .7, .3); n = int(len(x) * 1.35); lo_ = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x); F(lo_, t, g * .9, -.3); F(lp(noise(d), 420) * ends(T(d), .1, .9) * (.6 + .4 * np.sin(2 * np.pi * 23 * T(d))), t, g * .8)
def crickets(a, b, g=.02): n = b - a; t = T(n); m.air(np.sin(2 * np.pi * 4200 * t) * (np.sin(2 * np.pi * 17 * t) > .2) * (np.sin(2 * np.pi * .8 * t) > -.2) * ends(t, .4, .4), a, g)
def shimmer(t, g=.12, d=1.2): x = T(d); F(sum(np.sin(2 * np.pi * f * x + i) * np.exp(-x * (2 + i * .4)) for i, f in enumerate((880, 1320, 1760, 2640, 3520))) * .25, t, g)
def hum(a, b, g=.1, f=70): t = T(b - a); m.air((np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t + 2 * np.sin(2 * np.pi * 5 * t)) + .3 * bp(noise(b - a), 300, 1800)) * ends(t, .2, .3), a, g)
B1, C1, D1, E1, F1, G1, H1, I1, J1 = (A(k, -.35) for k in ('b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1', 'i1', 'j1'))
# 1 powers
bed('grand', 0, W('a3', 0, -.2), 1.0, 2.3); city(0, B1, .05); hit(.05, .5); [swish(t, .3) for t in (.5, 1.4, 2.3)]; S('teleport', W('a1', 6, -.2), .28); S('spell', W('a2', 0, -.1), .45); flames(W('a2', 0), W('a2', 4), .14); S('teleport', W('a2', 4, -.15), .35); swish(W('a2', 4), .35, .7); hit(W('a2', 7), .6); swish(W('a3', 0, -.1), .3, .6)
hit(W('a3', 5, -.1), .4); bed('sad', W('a3', 5), B1, .9)
# 2 battle
epic(B1, A('b3', -.3), .9, 2.0); swish(A('b1', -.3), .35, .5); boom_(A('b1', .18), .35); shimmer(A('b2'), .16, 2); drive(A('b3', -.3), W('b4', 6, -.2), .85, 128, 'fight'); steps(A('b3'), W('b3', 7), .3, .3); flames(A('b3'), C1, .08); hit(W('b3', 7, -.1), .8); roar_(W('b3', 7, .1), .25, 2.4)
K1 = E('b3', -.05); S('spell', K1, .5); hum(K1, W('b4', 6, -.2), .14, 62); hum(K1, W('b4', 6, -.2), .08, 180); boom_(W('b4', 6, -.25), .6); S('teleport', W('b4', 6, .1), .35, rate=.7); m.air(wind(C1 - W('b4', 6)), W('b4', 6), .12)
# 3 sister, 4 school
bed('warm', C1, W('c3', 6, -.1), 1.0); shimmer(A('c1', .1), .14, 2.2); clapping(A('c1', .2), E('c2'), .09); clapping(A('c3'), W('c3', 6), .06); roomt(C1, D1); bed('sad', W('c3', 6), D1, .8)
school(D1, E1, .10); steps(D1, A('d2'), .5, .22); laugh(A('d1', .5), .28); laugh(E('d2', -.1), .42); hit(A('d2', .4), .3); bed('cool', D1, A('d3', -.2), .7); bed('hope', A('d3', -.2), E1, .95); steps(A('d3'), A('d3', 2.6), .45, .2)
# 5 birthday
bed('warm', E1, W('e1', 5, -.1), .9); clapping(E1 + .2, W('e1', 5, -.2), .08); party(A('e1', .15), .30); roomt(E1, A('e2')); hit(W('e1', 5, -.1), .25); emo(6, W('e1', 5), A('e5', -.3), .32, .8, 1.2); city(A('e2', -.2), A('e5'), .035); flames(A('e2', -.2), W('e2', 5), .07); laugh(A('e2', .2), .22); steps(A('e4', -.2), E('e4', .5), .62, .2)
heartS(A('e5', -.4), F1 - .05, .42); hum(A('e5'), F1, .10, 48); riser(A('e5', .3), F1 - .1, .20); hit(W('e5', 4), .5)
# 6 monster
crickets(F1, A('f2', .2)); crickets(A('g2', -.3), A('g3'), .012); m.air(wind(H1 - F1), F1, .07); steps(F1, A('f2', -.3), .5, .26); tense(A('f1', .6), A('f3', -.2), .9); [F(thud(), A('f2', .5 + i * .42), .3 + .1 * i) for i in range(4)]; roar_(E('f2', -.1), .75, 1.6); hit(E('f2', -.05), .6)
drive(A('f3', -.15), A('f5', -.15), .8, 150, 'fight'); steps(A('f3', -.1), W('f3', 2, -.1), .19, .42); [F(thud(), t, .5) for t in np.arange(A('f3', 0), W('f3', 2, -.2), .39)]; swish(W('f3', 2, -.1), .3, .5); boom_(W('f3', 2, .34), .45); roar_(W('f3', 5), .4, 1.4)
S('teleport', A('f4', -.05), .36); swish(A('f4', .2), .4, .7); boom_(A('f4', .87), .6); shimmer(A('f4', 1.0), .2, 2)
epic(A('f5', -.15), W('f5', 7, -.1), .9, 2.0); drive(W('f5', 7, -.1), A('g1', .5), .85, 142, 'fight'); S('spell', W('f5', 7, .15), .55); hum(W('f5', 7, .25), G1, .14, 84); roar_(W('f5', 7, .7), .5, 2.0)
swish(G1, .5, .7); S('teleport', G1, .35); boom_(A('g1', .45), .85); crash(A('g1', .45), .3)
# 7 the claw
swish(W('g1', 4, -.1), .2, .8); F(knock(), W('g1', 4, .75), .5); hum(W('g1', 4), E('g4'), .06, 55); shimmer(W('g1', 4, .8), .10, 1.8); bed('sad', A('g2', -.2), A('g3', -.2), .6); tense(A('g3', -.2), E('g4', .15), 1.0); steps(A('g3'), A('g3', 2.4), .6, .2); hum(W('g3', 5), E('g4', .1), .12, 92); heartS(W('g3', 5), E('g4', .2), .5, 1.1); riser(A('g4'), E('g4', .2), .3)
S('claw', E('g4', .12), .8); hit(E('g4', .3), .8); S('spell', E('g4', .4), .4, rate=.7); hum(E('g4', .3), E('g4', 2.65), .22, 130)
# 8 morning
roomt(H1, I1); hum(H1, A('h2', -.4), .05, 50); bed('cool', H1, A('h2', -.4), .5, 3.2)
S('news', A('h2', -.45), .34, d=4.2); S('news', A('h2', 3.6), .09, 4.0, 7.5); hit(W('h2', 12, -.1), .3); tense(W('h2', 12), A('h4', -.2), .7); hit(E('h3', -.05), .5); hum(A('h4'), I1, .08, 58); hit(E('h4', .35), .5)
ward(I1, J1 - .2, .11); bed('sad', I1, J1 - .2, .8, 3.0); [F(tick, t, .10) for tick in [knock()] for t in np.arange(A('i2', -.3), J1 - .3, .5)]
# 9 villain
m.air(wind(D - J1), J1, .10); hum(J1, D - .8, .07, 46); epic(J1, A('j3', -.2), .55, 3.0, 'sad'); heartS(W('j2', 5), A('j3'), .4); shimmer(W('j2', 5), .1, 2); epic(A('j3', -.2), E('j4', .9), 1.0, 2.4); riser(A('j4', -.2), W('j4', 4), .4); boom_(W('j4', 5, -.05), .65); [S('spell', t, .22, rate=.8) for t in (A('j4', .6), A('j4', 1.5))]; hit(E('j4', 2.3), .7); hit(E('j4', 2.8), .85); bed('sad', E('j4', 1.2), D, .7, 3.0)
x = snd('song', 1.5, D + .5, ch=2, fi=.4, fo=.1)[:, :m.M.shape[1]]; t = np.arange(x.shape[1]) / R; P = [(0, .80), (B1, .80), (A('b3', -.4), .42), (C1, .42), (C1 + .8, .85), (A('f2', -.2), .75), (A('f2', .6), .38), (A('g2', -.4), .38), (A('g2', .4), .62), (E('g4', 0), .55), (E('g4', .3), .15), (H1, .15), (H1 + 1, .75), (A('h2', -.5), .6), (A('h2', -.2), .28), (E('h2', 0), .30), (A('h3'), .6), (I1, .85), (D - 3.5, .95), (D - .1, 0)]
m.M[:, :x.shape[1]] += x * np.interp(t, [p for p, _ in P], [g for _, g in P])
m.done()
