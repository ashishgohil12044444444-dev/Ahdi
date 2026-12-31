from score import *
def S(n, t, g=.4, s=0, d=None, rate=1.0, p=0): F(snd(n, s, d, rate), t, g, p)
def boom_(t, g=.5): S('explosion', t, g); hit(t, g)
def shimmer(t, g=.12, d=1.2): x = T(d); F(sum(np.sin(2 * np.pi * f * x + i) * np.exp(-x * (2 + i * .4)) for i, f in enumerate((880, 1320, 1760, 2640, 3520))) * .25, t, g)
def hum(a, b, g=.1, f=70): t = T(b - a); m.air((np.sin(2 * np.pi * f * t) + .5 * np.sin(2 * np.pi * f * 1.5 * t + 2 * np.sin(2 * np.pi * 5 * t)) + .3 * bp(noise(b - a), 300, 1800)) * ends(t, .2, .3), a, g)
def crickets(a, b, g=.012): n = b - a; t = T(n); m.air(np.sin(2 * np.pi * 4200 * t) * (np.sin(2 * np.pi * 17 * t) > .2) * (np.sin(2 * np.pi * .8 * t) > -.2) * ends(t, .4, .4), a, g)
tick = knock()
def tock(t, g=.5): F(thud(), t, g)
B1, C1, D1, E1, F1, G1, H1 = (A(k, -.35) for k in ('b1', 'c1', 'd1', 'e1', 'f1', 'g1', 'h1'))
S0, S1, W0 = E('f4', .55), E('f4', 1.75), E('h6', .75)
# the fall
m.air(wind(B1 - 0), 0, .16); bed('sad', 0, B1, .9); swish(.1, .3, 1.2); steps(A('a2', -.25), B1, .22, .35); heartS(A('a2', -.2), B1, .35)
# first night
swish(A('b1', -.6), .35, .5); hum(B1, A('b2', -.2), .12, 62); S('spell', A('b1', .1), .35); crickets(B1, A('b2', -.2)); tense(B1, A('b2', -.3), .8)
hit(A('b2', .3), .5); epic(A('b2', -.2), A('b3', -.3), 1.0, 2.0); city(A('b2', -.2), W('b2', 6), .04); swish(W('b2', 6), .4, .7); m.air(wind(A('b3', -.3) - W('b2', 6)), W('b2', 6), .12); shimmer(W('b2', 6), .14, 1.5)
roomt(A('b3', -.3), D1); shimmer(A('b3', .1), .10, .8); F(tick, A('b3', .9), .3); bed('sad', A('b3', .9), C1, .7); tock(W('b3', 7), .5); hum(W('b3', 7), C1, .07, 48)
# the drawing
bed('warm', C1, W('c3', 5, -.1), .9, 2.6); shimmer(C1 + .1, .10, 1.4); shimmer(W('c2', 9), .09, 2.0); [F(noise(.10) * np.exp(-T(.10) * 30), t, .10) for t in (A('c2', -.1), W('c3', 5), W('c3', 5, .3))]; bed('sad', W('c3', 5), D1, .8)
# max
S('news', D1, .30, d=3.6); beat('cool', A('d2', -.25), A('d4', -.2), .55); city(A('d2', -.25), A('d4', -.2), .06); clapping(A('d2', -.2), A('d3', 1.4), .07); laugh(A('d2', .4), .2); flames(A('d2', -.25), A('d3', -.2), .09); steps(A('d2'), A('d2', 2.0), .45, .2)
tense(A('d4', -.2), W('d4', 5, -.15), .8); hum(A('d4', .1), D1 if False else A('d5', -.4), .10, 55); hit(W('d4', 5, -.1), .7); S('spell', W('d4', 5), .5); flames(W('d4', 5), W('d4', 5, 1.5), .12); S('claw', W('d4', 5, .1), .35); F(lp(noise(1.2), 900) * np.exp(-T(1.2) * 3), W('d4', 5, 1.6), .22)
roomt(A('d5', -.4), F1); bed('cool', A('d5', -.4), E1, .6); tock(A('d5', .1), .5); hum(A('d5'), E1, .08, 44); F(knock(), W('d5', 8, 1.5), .35)
# dad
bed('sad', E1, F1, 1.0, 3.2); [F(tick, t, .06) for t in np.arange(E1, F1, 1.0)]; heartS(W('e3', 9, -.1), F1, .5, .92); hum(W('e3', 9, -.1), F1, .06, 55)
# he leaves
crickets(F1, S0); m.air(wind(S0 - F1), F1, .07); steps(F1 + .2, A('f2', -.2), .5, .25); F(knock(), F1 + .25, .3); tense(A('f1', .4), A('f3', -.2), .7); swish(A('f2', -.1), .3, .6)
drive(A('f3', -.2), A('f4', -.1), .75, 140, 'fight'); steps(A('f3', -.2), A('f4', -.25), .21, .38); m.air(wind(S0 - A('f3')), A('f3'), .14); riser(A('f4', -.2), S0, .35)
heartS(S0, A('f5', -.15), .85, 1.15)                          # everything else is silent
crash(A('f5', .22), .15); S('claw', A('f5', .24), .35); hit(A('f5', .22), .45); epic(W('f5', 4, -.1), W('f5', 7, .2), .6, 1.0); steps(W('f5', 4, -.1), W('f5', 7, -.2), .18, .28); m.air(wind(1.6), W('f5', 4, -.1), .10); swish(W('f5', 7, -.25), .4, .4); tock(W('f5', 7, .05), .9); hit(W('f5', 7, .05), .5)
bed('hope', A('f6', -.3), G1, 1.0, 3.0); shimmer(W('f6', 4), .20, 2.4); shimmer(W('f6', 8), .16, 2.4)
# the truth
bed('hope', G1, A('g4', -.35), .8, 3.2); shimmer(W('g1', 5), .16, 2); swish(A('g2', -.3), .25, .8); shimmer(A('g2', .7), .15, 2); clapping(A('g2'), A('g3', -.3), .04); swish(A('g3', -.3), .25, .8); shimmer(A('g3', .4), .15, 2); hit(W('g3', 7, -.1), .35)
emo(7, A('g4', -.35), H1, 1.0, .5, 1.4); shimmer(A('g4', 1.2), .18, 2.5); shimmer(A('g4', 2.4), .16, 2.5); m.air(wind(H1 - A('g4')), A('g4'), .06)
# the owner of the claw
m.air(wind(W0 + 3 - H1), H1, .10); hum(H1, W0 + 3, .06, 41); hit(W('h1', 4, -.1), .35); riser(E('h1'), A('h2', -.45), .35); [tock(t, .8) for t in (W('h1', 4, 1.4), W('h1', 4, 2.2))]; x = growl(2.2); F(x, W('h1', 4, 1.7), .35)
tense(W('h1', 4), A('h2', -.4), .7); swish(A('h2', -.3), .4, 1.0); boom_(A('h2', .5), .35); S('spell', A('h2', .5), .28, rate=.7); epic(A('h2', .5), A('h4', -.35), .5, 2.4); flames(A('h3'), A('h4', -.35), .16); S('spell', A('h3', .2), .4)
steps(A('h4', -.35), A('h4', .35), .2, .4); hit(A('h4', .3), .5); bed('sad', A('h4', -.2), A('h5', -.35), .9); heartS(A('h4', .3), A('h5', -.3), .4)
epic(A('h5', -.35), A('h6', -.5), .9, 2.4); S('teleport', A('h5', .1), .35, rate=.7); hum(A('h5'), A('h6', -.5), .10, 82)
emo(5, A('h6', -.55), W0 + 3.6, 1.0, .5, 1.3); hit(E('h6'), .7); S('spell', E('h6'), .35, rate=.6)
[F(thud(), W0 + .2 + i * .62, .45) for i in range(5)]; [F(tick, W0 + .35 + i * .42, .35) for i in range(7)]; hit(W0 + 3.7, .8); hit(W0 + 4.2, .9); bed('sad', W0 + 3.6, D, .8, 3.0)
m.done()
