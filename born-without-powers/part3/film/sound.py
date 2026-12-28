from score import *
def S(n, t, g=.4, s=0, d=None, rate=1.0, p=0): F(snd(n, s, d, rate), t, g, p)
def boom_(t, g=.5): S('explosion', t, g); hit(t, g)
def shimmer(t, g=.12, d=1.2): x = T(d); F(sum(np.sin(2 * np.pi * f * x + i) * np.exp(-x * (2 + i * .4)) for i, f in enumerate((880, 1320, 1760, 2640, 3520))) * .25, t, g)
def hum(a, b, g=.1, f=70): t = T(b - a); m.air((np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t + 2 * np.sin(2 * np.pi * 5 * t)) + .3 * bp(noise(b - a), 300, 1800)) * ends(t, .2, .3), a, g)
def swell(a, b, g=.12, f=110): t = T(b - a); q = (t / (b - a)) ** 2; m.air(sum(np.sin(2 * np.pi * f * k * t) / k for k in (1, 1.5, 2, 3)) * q * .4 + bp(noise(b - a), 800, 5000) * q * .25, a, g)
def wood(t, g=.4, n=9): [F(knock() if i % 2 else thud(), t + .045 * i * rg.uniform(.6, 1.6), g * rg.uniform(.35, 1), rg.uniform(-.5, .5)) for i in range(n)]; F(bp(noise(.5), 300, 3400) * np.exp(-T(.5) * 9), t, g * .7)
def rubble(a, b, g=.06): [F(thud() if rg.random() < .4 else knock(), t, g * rg.uniform(.3, 1), rg.uniform(-.7, .7)) for t in np.sort(rg.uniform(a, b, int((b - a) * 7)))]
def night_(a, b, g=.012): n = b - a; t = T(n); m.air(np.sin(2 * np.pi * 4200 * t) * (np.sin(2 * np.pi * 17 * t) > .2) * (np.sin(2 * np.pi * .8 * t) > -.2) * ends(t, .4, .4), a, g)
def giant(ts, g=.5): [(F(thud(), t, g), F(boom(.7), t, g * .35)) for t in ts]
def hall(a, b, g=.05): roomt(a, b, .024); m.air(wind(b - a), a, g)
B1, C1, D1, E1, F1, G1, H1, H2, H5, I1 = (A(k, -.4) for k in ('b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1', 'h2', 'h5', 'i1'))
BR, PUNCH, STEAL, D4, POP = W('b2', 6, .05), E('c1', .12), W('d1', 11, -.05), E('d4', .10), E('f5', .35); HOME = POP + 1.05; LITE = E('g2', .30)
# 1 the wrong hand
m.air(wind(B1), 0, .10); hum(0, B1, .07, 41); bed('sad', 0, B1, .8, 3.2); giant(np.arange(.35, B1, 1.16), .40); steps(.3, B1, .58, .20); heartS(A('a2', -.2), B1, .40); shimmer(A('a2', .3), .10, 1.6); [F(knock(), t, .16, .4 * (-1) ** i) for i, t in enumerate(np.arange(.8, B1 - .5, .62))]
# 2 the old school
hall(B1, C1, .05); bed('cool', B1, BR - .3, .55); giant((B1 + .5, B1 + 1.6, B1 + 2.7), .35); F(bp(noise(.6), 200, 900) * np.sin(np.pi * T(.6) / .6), BR - .75, .12); [F(knock(), BR - .42 + .13 * i, .16) for i in range(3)]
wood(BR, .75, 14); hit(BR + .1, .65); F(thud(), BR + .16, .8); wood(BR + .45, .25, 7); F(knock(), BR + 1.05, .3); F(knock(), BR + 1.22, .16)
tense(A('b4', -.2), A('b5', -.3), .55); hum(A('b4'), A('b5', -.3), .06, 48); shimmer(W('b4', 5), .10, 1.8)
bed('sad', A('b5', -.3), E('b5', .1), .95, 3.0); shimmer(A('b5', .2), .08, 2.2); heartS(E('b5', .12), E('b5', 1.28), .4); F(knock(), E('b5', .75), .35); F(metal(.8, 900), E('b5', .75), .05); S('claw', E('b5', .4), .16); F(bp(noise(.7), 250, 900) * np.sin(np.pi * T(.7) / .7) * (.5 + .5 * np.sin(2 * np.pi * 23 * T(.7))), E('b5', 1.25), .22, .4); shimmer(E('b5', 1.5), .07, 1.0)
# 3 dad comes
riser(C1 - .5, C1 + .1, .3); wood(A('c1', -.26), .7, 10); boom_(A('c1', -.25), .40); m.air(wind(1.6), A('c1', -.2), .12); epic(C1, PUNCH, .8, 1.2)
swish(PUNCH, .5, .32); boom_(PUNCH + .30, .62); F(metal(1.0, 130), PUNCH + .30, .22); F(bp(noise(.4), 300, 5200) * np.exp(-T(.4) * 9), PUNCH + .30, .35); rubble(PUNCH + .5, A('c2', .6), .10)
tense(A('c2', -.2), W('c3', 9, -.1), .8); hum(A('c2'), A('c3'), .05, 44); heartS(A('c3', -.2), E('c3'), .5); shimmer(A('c3', .8), .14, 2.0); hit(W('c3', 9, -.1), .5)
S('spell', E('c3', .2), .5); hum(E('c3', .1), A('c4', -.2), .12, 82); S('teleport', E('c3', .35), .30, rate=.8); F(lp(noise(1.2), 900) * np.exp(-T(1.2) * 3), E('c3', .7), .22); [F(thud(), E('c3', x), .45) for x in (.85, 1.05)]
tense(A('c4', -.2), A('c5', -.2), .9); F(cloth(.35), E('c4', .10), .3); F(cloth(.35), E('c4', .5), .3); bed('sad', A('c5', -.2), A('d1', -.3), 1.0); heartS(A('c5'), A('d1', -.3), .4, .92); hall(C1, E1, .05)
# 4 the same mistake
tense(A('d1', -.3), STEAL, .9); riser(W('d1', 5), STEAL, .35); hit(STEAL, .8); S('claw', STEAL, .5); S('spell', STEAL + .1, .55); [swish(STEAL + .3 + .14 * i, .3, .5) for i in range(4)]; hum(STEAL, A('d4', -.3), .10, 62)
epic(A('d2', -.25), A('d4', -.35), 1.05, 2.0); [(hit(W('d2', n), .42), shimmer(W('d2', n), .14, 1.0)) for n in (0, 2, 4)]; S('teleport', W('d2', 6), .3); rubble(A('d2'), A('d3'), .035)
[F(thud(), A('d4', -.35), .5)]; bed('sad', A('d4', -.3), D4, 1.0, 3.0); hit(D4 + .28, .6); F(growl(1.2), D4 + .3, .22); hum(D4, E('d4', 1.45), .08, 41); heartS(D4, E('d4', 1.45), .55, 1.1)
swish(E('d4', 1.50), .25, .3); S('claw', E('d4', 1.75), .5); hit(E('d4', 1.75), .7); F(growl(2.4), E('d4', 2.2), .5); epic(E('d4', 2.0), E('e1', .3), 1.0, 1.8); rubble(E('d4', 2.1), E('e1', .3), .14); giant((E('d4', 2.6), E('d4', 3.0)), .5); wood(E('d4', 2.75), .35, 9)
# 5 one question: almost nothing
roomt(E('e1', .3), F1, .02); m.air(wind(F1 - E('e1', .3)), E('e1', .3), .035); hit(E('e1', .32), .3); [F(knock(), t, .10) for t in np.arange(E('e1', .6), A('e2', -.4), .9)]; heartS(E('e2', .1), A('e3', -.1), .35, .85); F(lp(noise(1.4), 500) * np.sin(np.pi * T(1.4) / 1.4) ** 2, E('e2', .3), .16)
F(lp(noise(1.8), 420) * np.sin(np.pi * T(1.8) / 1.8) ** 2, E('e3', .05), .20); bed('sad', E('e3', .25), F1, .75, 3.4); F(thud(), E('e3', .35), .3)
# 6 he gives
steps(A('f1', -.2), A('f2', -.35), .42, .30); bed('hope', F1, A('f2', .8), .8, 3.0); hall(F1, POP, .035)
emo(5, W('f2', 6, -.2), POP - .05, 1.0, .6, .25); shimmer(W('f2', 6), .20, 2.6); shimmer(W('f3', 4), .14, 2.2); [F(thud(), W('f3', 6), .35)]
hum(A('f4', -.3), A('f5', -.3), .05, 58); rubble(A('f4', -.2), A('f5', -.2), .045); F(growl(1.2), E('f4', -.1), .14); swell(A('f5', -.3), POP, .16, 110); [(F(knock(), t, .42), F(metal(.5, 1200), t, .05)) for t in (W('f5', 4, .2), W('f5', 5, .1), W('f5', 6, .1), POP - .28, POP - .14)]
boom_(POP, .95); F(metal(2.0, 420), POP, .30); F(hp(noise(1.2), 2500) * np.exp(-T(1.2) * 4), POP, .30); F(boom(2.6), POP + .05, .8); shimmer(POP + .1, .30, 3.0); rubble(POP + .4, POP + 1.0, .16); m.air(wind(1.2), POP, .2)
epic(HOME - .1, G1 + .2, 1.0, 2.0, 'grand'); [swish(HOME + .1 + .13 * i, .38, 1.1) for i in range(5)]; [shimmer(HOME + 1.25 + .12 * i, .15, 1.4) for i in range(5)]; [F(knock(), HOME + 2.0 + .10 * i, .24, .5 * (-1) ** i) for i in range(11)]; hum(HOME + 1.95, G1, .04, 100)
# 7 behind the smoke
hall(G1, H1, .025); bed('hope', G1 + .2, LITE, .7, 3.4);
[(F(bp(noise(.22), 900, 6000) * np.exp(-T(.22) * 18), LITE + .40 + i / 7.5, .13, .02 * i), shimmer(LITE + .42 + i / 7.5, .035, .5)) for i in range(12)]; flames(LITE, LITE + 2.2, .05); bed('warm', LITE, A('g4', -.3), .95, 2.8); F(thud(), A('g4', -.3), .35)
emo(7, A('g4', -.3), H1 + .2, .95, .6, 1.2); F(cloth(.5), E('g4', .15), .30)
# 8 what it cost
rainS(H1, H2, .16); ward(H1, H2, .07); bed('sad', H1 + .1, H2, .85, 3.2)
city(H2, H5, .05); bed('cool', H2, A('h3', -.3), .6); bed('hope', A('h3', -.3), E('h3', .1), .7, 2.8); steps(A('h3', .9), W('h3', 6, -.2), .5, .16); F(thud(), W('h3', 6, .35), .30); steps(W('h3', 8), W('h3', 10, -.1), .40, .28); steps(W('h3', 10), E('h3', .1), .40, .28)
hit(E('h3', .5), .22); shimmer(E('h3', .5), .22, 2.6); swish(E('h3', .5), .3, 1.0); swish(E('h3', 1.1), .22, .9); bed('warm', E('h3', .3), H5, 1.05, 2.4); swish(A('h4', -.3), .35, .8); F(paper(.4), A('h4', .4), .25); shimmer(E('h4', .5), .20, 2.6); shimmer(E('h4', 1.3), .16, 2.4)
school(H5, I1, .10); bed('hope', H5, I1, .75, 2.8); steps(A('h5', .4), A('h6', -.3), .40, .22); F(cloth(.35), E('h6', .15), .3); shimmer(E('h6', .3), .10, 1.4)
# 9 the last picture
city(I1, D, .05); steps(I1, E('i2', 1.6), .30, .14); emo(5, I1, D - .3, 1.0, .6, 2.6); shimmer(A('i2', .4), .16, 3.0); hit(E('i2', 1.35), .22); shimmer(E('i2', 1.8), .18, 2.5)
m.done()
