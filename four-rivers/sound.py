# Sound of "The Four Rivers". W counts words from 0 here.
from score import *
def bells(t, L=(76, 81, 84, 88, 93), g=.12, st=.09): [F(bell(q, 2.0), t + st * i, g * (1 - .08 * i), .4 * (-1) ** i) for i, q in enumerate(L)]
def rumble(a, b, g=.4): d = b - a; F(lp(noise(d), 90) * 5 * (.7 + .3 * np.sin(2 * np.pi * 5.5 * T(d))) * ends(T(d), .25, .35), a, g)
def grit(a, b, g=.14): d = b - a; F(bp(noise(d), 300, 2600) * (rg.random(int(d * 30) + 2).repeat(int(R / 30) + 1)[:len(T(d))] ** 2) * ends(T(d), .1, .2), a, g)          # stone on stone, falling pebbles
def water(a, b, g=.2, up=.4, dn=.4): d = b - a; t = T(d); m.air((lp(noise(d), 700) * 1.6 + bp(noise(d), 700, 5200) * .8) * (.8 + .2 * np.sin(2 * np.pi * .7 * t)) * ends(t, up, dn), a, g)
def gust(a, b, g=.10): m.air(wind(b - a) * ends(T(b - a), .4, .5), a, g)
def glow(a, b, g=.12): d = b - a; t = T(d); m.air(sum(np.sin(2 * np.pi * f * t + 2 * np.sin(2 * np.pi * r * t)) for f, r in ((523, .31), (784, .23), (1046, .41), (1568, .37))) * .12 * ends(t, .3, .5) + hp(noise(d), 5000) * .10 * ends(t, .3, .5), a, g)
def rushl(t, d=1.0, g=.4): F(whoosh(d, 150, 3800), t, g); F(whoosh(d * 1.2, 90, 700), t, g * .8)
def pings(a, b, n=30, g=.10): [F(metal(.35, f) * np.exp(-T(.35) * 9), t, g * rg.uniform(.4, 1), rg.uniform(-.7, .7)) for t, f in zip(np.sort(rg.uniform(a, b, n)), rg.uniform(1500, 3200, n))]
def stoneS(t, g=.5): F(thud(), t, g); F(bp(noise(.25), 200, 1800) * np.exp(-T(.25) * 16), t, g * .5)
def wake(t, g=.6): sub(t, g * .8); F(boom(1.6), t, g * .6); bells(t + .02, g=g * .20); rushl(t + .05, 1.0, g * .5)
def cheers(a, b, g=.14): amb('joy', a, b, g, 11, 1.5); clapping(a, b, g * .5)

# A  the hook
B0 = A('a3', -.14); glow(0, B0, .30); water(0, A('a2', -.3), .12, .1); rushl(0, 1.6, .45); sub(.03, .6); epic(0, A('a2', -.1), .75, 1.6); wake(W('a1', 4) - .1, .4); wake(W('a1', 5) + .1, .4); rumble(0, B0, .16); tense(A('a2', -.1), B0, .7); swell(W('a2', 3), B0, .30); gust(A('a2', -.3), B0, .07); grind(E('a2', .05), B0, .05)
# three days before: nothing but wind
gust(B0, A('b5', -.3), .15); F(creak(.6, 150), W('a3', 1), .10); F(cloth(.4), W('a3', 4), .16); [F(knock() * .5, W('a3', 5) + .22 * i, .16) for i in range(3)]; bed('sad', A('b1', -.2), A('b3', -.2), .75, 3.0); bed('sad', A('b3', -.2), A('b5', -.3), .55, 3.2, 1.2)
feet(W('b2', 5), A('b3', -.2), .52, .16); [F(creak(.5, 95 + 12 * (i % 3)), t, .07) for i, t in enumerate(np.arange(W('b2', 5), A('b3', -.4), .75))]; F(cloth(.4), A('b4', .1), .10); crickets(0, .5, 0)
# B  the map in the night
N0, N1 = A('b5', -.25), A('c1', -.35); crickets(N0, N1, 1.0); bed('cool', N0, A('b8', -.1), .75, 2.6); F(drag(.9), W('b5', 1), .20); F(drag(.7), W('b5', 5) - .05, .30); stoneS(W('b5', 6) + .15, .40); bells(W('b5', 7), (69, 72, 76, 81), .09); paperS(A('b6', -.15), .34); paperS(W('b6', 4), .22, 1); bells(W('b6', 7), g=.09); F(cloth(.3), W('b7', 1), .12)
hit(W('b7', 7), .30); dread(W('b7', 3), A('b8', -.1), .22); paperS(A('b8', .1), .26, 2); beat('hope', A('b8', -.1), A('c1', -.3), .7, 112); feet(A('b8', .72), N1, .21, .30)
# C  the stones
C2 = [W('c2', 4) - .05, W('c2', 10) + .02, W('c2', 15) + .0]; beat('hope', A('c1', -.3), A('c3', -.25), .95, 108); gust(A('c1', -.3), W('c2', 5) - .1, .10); feet(A('c1', -.3), A('c2', -.15), .42, .22); m.air(birds(C2[2] - C2[1] + .6), W('c2', 5) - .1, .10); gust(W('c2', 11) - .1, A('c3', -.25), .16)
[wake(t, .62) for t in C2]; grit(W('c2', 12), C2[2], .10); [F(metal(.6, 900 + 300 * i), W('c2', 13) + .16 * i, .05) for i in range(4)]
gust(A('c3', -.25), A('d1', -.25), .20); dread(A('c3', -.25), E('c3', .3), .36); feet(A('c3', -.1), E('c3', .2), .62, .16)
SL = E('c3', .75); F(bp(noise(.5), 200, 3000) * np.exp(-T(.5) * 7), SL, .55); stoneS(SL, .6); grit(SL, SL + 1.0, .34); swish(SL + .1, .34, .7); S('shocked', SL + .02, .30, 0, .9); drive(SL + .25, E('c5', .02), .72, 148, 'fight'); heartS(A('c4', -.1), E('c5'), .24, 1.1); grit(A('c4', .8), A('c4', 1.7), .20); F(cloth(.4), A('c5', -.1), .18)
PH = E('c5', .64); rushl(PH - .6, .6, .36); F(cloth(.4), PH - .5, .22); wake(PH, .95); stoneS(PH, .6)
# D  the door
DB = A('d8'); epic(A('d1', -.25), A('d3', -.2), 1.0, 1.9); rushl(A('d1', -.25), 1.8, .5); glow(PH, E('d2'), .26); water(A('d1', -.25), W('d1', 6), .12); S0 = W('d1', 6) + .10; [(sub(S0 + .30 + .40 * i, .30), bells(S0 + .30 + .40 * i, (72 + 4 * i, 79 + 4 * i), .14, .03)) for i in range(4)]
O0 = A('d2', -.15); rumble(O0, O0 + 2.0, .55); grind(O0, O0 + 1.9, .15); F(metal(1.6, 90), O0, .22); sub(O0 + 1.85, .5); bells(W('d2', 4), (72, 76, 79, 84, 88, 91), .13, .07); flames(O0, A('d3', -.2), .05)
CV0, CV1 = W('d2', 4) - .15, E('d8', .4); roomt(CV0, CV1, .03); flames(CV0, A('d6', -.2), .05); beat('hope', A('d3', -.2), A('d4', -.3), 1.0, 116); pings(W('d3', 4) - .1, A('d4', -.3), 60, .12); laugh(W('d3', 5), .20); feet(A('d3', -.3), W('d3', 3), .3, .14)
glow(A('d4', -.3), W('d5', 6), .22); notes(A('d4', -.3), W('d5', 6) - .1, HOPE, 2.8, .32); dread(A('d4', -.3), W('d5', 6), .14); feet(A('d4', 0), A('d4', 1.6), .55, .12); swell(W('d5', 4), W('d5', 6) - .1, .22)
K0 = W('d5', 6) - .1; F(creak(.7, 170), K0, .20); bells(K0 + .35, (69, 76, 81, 85, 88, 93, 97), .15, .10); glow(K0, A('d6', -.2), .42); bed('grand', K0, A('d6', -.2), 1.05, 2.3); DP = W('d5', 13) - .1 + .36; F(pop(), DP, .30); F(bell(88, 1.6), DP + .02, .16); bells(DP + .15, (81, 84, 88, 91), .10, .16)
Q0 = A('d6', -.2); sub(Q0, .8); rumble(Q0, A('d7', -.2), .50); grind(Q0, A('d7', -.2), .10); grit(Q0, W('d7', 5), .16); drive(Q0 + .1, A('d7', -.25), .85, 146, 'race'); rumble(A('d7', -.2), W('d7', 5) - .05, .28); heartS(A('d7', -.1), W('d7', 5), .30)
bed('sad', W('d7', 5) - .05, W('d7', 12) + .1, 1.0, 2.4, 1.4); bells(W('d7', 5), (81, 88), .08, .2); rumble(W('d7', 12) + .1, E('d8', .4), .5); grind(W('d7', 12) + .1, E('d8', .4), .10)
stoneS(DB + .45, .75); pings(DB + .45, DB + 1.4, 50, .13); drive(W('d8', 3) - .1, E('d8', .42) + 1.15, 1.0, 156, 'race', 2); feet(W('d8', 3) - .1, E('d8', .4), .17, .34); grit(W('d8', 3), E('d8', .4), .24)
T8 = E('d8') + .42; TS = T8 + 1.15; rushl(T8, .7, .40); grind(T8, TS, .22); F(cloth(.5), T8 + .55, .24); F(drag(.6), T8 + .6, .26); slam_hit(TS, 1.0); F(boom(2.4), TS, .9); F(metal(1.8, 70), TS, .4); grit(TS, TS + 1.0, .20); gust(T8, A('e1', -.3), .12)
# E  the water
bed('hope', A('e1', -.3), A('e2', -.2), .9, 2.4); feet(A('e1', -.3), W('e1', 6) - .1, .46, .18); gust(A('e1', -.3), W('e4', 2), .09); amb('chatter', A('e1', -.3), W('e1', 6), .06, 10, 3); F(creak(.5, 180), W('e1', 6) - .1, .16); glow(W('e1', 6) - .1, A('e2', .6), .34); bells(W('e1', 6) + .3, (69, 73, 76, 81, 85), .10, .22); F(bell(93, 2.4), A('e2', -.45), .16)
F(np.sin(2 * np.pi * np.cumsum(np.linspace(700, 90, int(1.1 * R))) / R) * ends(T(1.1), .05, .5) * .5, A('e2', .45), .14); notes(E('e3', .2), A('e4', -.7), SAD, 2.4, .30)
Y0 = A('e4', -.75); rumble(Y0, W('e4', 5), .5); grit(Y0, W('e4', 2), .20); swell(Y0 + .2, W('e4', 2) - .1, .40); L0 = W('e4', 2) - .1; sub(L0, .8); epic(L0, A('e5', -.2), .85, 1.7); water(L0, A('e5', 0), .34, .2, .8); rushl(L0, 1.0, .5); rushl(W('e4', 5) - .05, 1.0, .7)
FB = W('e4', 7) + .0; sub(FB, 1.0); rushl(FB, 1.4, .7); bells(FB + .1, (72, 76, 79, 84, 88, 91, 96), .16, .08); goal_home(FB + .75, .42); water(FB, A('f1', -.75), .15)
PA = A('e5', -.2); beat('hope', PA, A('e6', -.2), 1.15, 118); cheers(PA, A('e6', -.2), .17); party(PA + .1, .40); party(W('e5', 4), .3); laugh(PA + .6, .28); bells(W('e5', 5) + .45, (76, 81, 84, 88, 93), .15, .10)
G0 = A('e6', -.25); epic(G0, E('e6', 1.0), 1.0, 2.1); m.air(birds(W('e6', 4) - G0), G0, .12); feet(G0, W('e6', 4), .5, .10); cheers(W('e6', 4), E('e6', 1.0), .20); roar(W('e6', 10), .26, 3.0); party(W('e6', 8), .34)
# F  but wait
F0 = A('f1', -.75); crickets(F0, D - 1.3, 1.0); water(F0, D - 3.0, .05); heartS(F0 + .1, A('f2', -.3), .26, .85); dread(F0, A('f3', -.2), .34); F(knock() * .6, A('f1', -.55), .22); F(creak(.4, 120), E('f1', .35), .16); notes(A('f2', -.2), A('f3', -.3), SAD, 2.8, .22); hit(W('f2', 3), .42)
F(creak(.8, 140), A('f3', -.1), .24); flames(A('f3', .2), A('f4', -.2), .16); tense(A('f3', -.2), A('f4', -.2), .9); swell(W('f3', 3), A('f4', -.2), .40); paperS(W('f3', 4), .30); QF = W('f4', 4) + .15; tense(A('f4', -.2), A('f5', -.2), .7); slam_hit(QF, .65); flames(QF, QF + 1.4, .30); riser(QF, A('f5', -.25), .18); dread(A('f5', -.2), A('f6', -.45), .40); heartS(A('f5', -.2), E('f6'), .34, .95)
F6 = E('f6') + .12; rumble(W('f6', 1), F6, .30); sub(F6 + .1, 1.0); rumble(F6, F6 + 2.9, .85); grit(F6, F6 + 1.7, .34); flames(F6 + .1, F6 + 2.9, .34); drive(F6 + .1, F6 + 2.85, .8, 150, 'fight'); slam_hit(F6 + 1.75, .6); rushl(F6 + 1.7, .8, .4)
Z0 = F6 + 2.85; heartS(Z0 - .1, Z0 + 1.4, .5, .8); F(growl(1.1), Z0 + .30, .55); sub(Z0 + .44, .7); sub(Z0 + 1.50, .9, 1.4)
# the voice stays on top of the water
def duck(X, a, b, k): n = X.shape[-1]; t = np.arange(n) / R; X *= 1 - (1 - k) * np.clip(np.minimum((t - a) / .15, (b - t) / .25), 0, 1)
for X_, k_ in ((m.X, .55), (m.A, .55), (m.M, .75)): duck(X_, A('e4', -.05), E('e4', .1), k_)
m.done()
