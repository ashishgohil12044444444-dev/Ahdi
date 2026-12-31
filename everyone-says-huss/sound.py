# Sound of "Huss". Every huss is the owner's recording, cut into six and played higher or lower for each person. W counts words from 0
import json, wave
from score import *
EV = json.load(open('huss.json')); w_ = wave.open('../a.wav'); r0 = w_.getframerate(); src = np.frombuffer(w_.readframes(w_.getnframes()), '<i2').astype(float) / 32768
CUT = [(.135, .365), (.365, .555), (.555, .775), (1.105, 1.335), (1.340, 1.530), (1.530, 1.750)]
def huss(i, rate=1.0): a, b = CUT[i % 6]; x = src[int(a * r0):int(b * r0)]; n = int(len(x) / r0 * R / rate); y = np.interp(np.linspace(0, len(x) - 1, n), np.arange(len(x)), x); t = np.arange(n) / R; return y / abs(y).max() * np.clip(np.minimum(t / .006, (n / R - t) / .025), 0, 1)
def say(k, rate=1.0, g=.75, p=0, d=0, off=0): e = EV[k]; [F(huss(i + off, rate * (1 + .03 * np.sin(i * 2.1))), e['t'] + d + i * e['gap'], g * (1.0 if i else 1.1), p) for i in range(e['n'])]
def crowdsay(k, g=.36, S_=((.70, -.5), (.78, .5), (.88, -.25), (1.0, .3), (1.12, -.7), (1.22, .7), (.94, 0), (1.34, .1))): [say(k, r, g, p, .012 * (j % 4), j) for j, (r, p) in enumerate(S_)]
V_ = dict(cop=.70, gran=1.10, mom=1.02, doc=.74, leo=1.16, dog=.60, girl=1.25)
def bells(t, L=(76, 81, 84, 88), g=.12, st=.08): [F(bell(q, 1.8), t + st * i, g, .4 * (-1) ** i) for i, q in enumerate(L)]
def market(a, b, g=1.0): town(a, b, 1.3 * g); [F(huss(int(rg.integers(6)), rg.uniform(.68, 1.3)), t, .055 * g * rg.uniform(.5, 1), rg.uniform(-.9, .9)) for t in np.arange(a, b - .3, .16)]
def dun(t, g=.6): hit(t, g); m.music(strings((45, 51), 1.4, 900, .02, .6), t, .5 * g)
D0 = D
# A
B0 = A('b1', -.25); market(0, E('a1', .05), 1.4); town(0, B0, 1.2); beat('hope', 0, B0, .85, 104); steps(0, W('a1', 4), .5, .16); say('m1', V_['cop']); say('m2', V_['gran']); crowdsay('m3'); F(boing(.5), W('a2', 7), .12)
# B
C0 = A('c1', -.2); roomt(B0, A('d1', -.25), .02); m.air(birds(A('d1') - B0), B0, .05); bed('warm', B0, E('b2', .1), .9, 2.4); bells(W('b2', 0), g=.10); laugh(E('b2', .02), .12); CL_ = E('b2', .12) + .92; [F(metal(.7, f), CL_ + d, g) for f, d, g in ((900, 0, .30), (1250, .13, .20), (1100, .22, .12), (1300, .29, .07))]; F(whoosh(.4, 300, 2000), CL_ - .4, .10)
beat('cool', A('b3', .2), EV['b']['t'] - .6, .75, 112); ring(W('b3', 4), .10); F(cloth(.4), W('b3', 8), .12); say('b', V_['doc'], .9); dun(EV['b']['t'] + .35, .35); F(boing(.6), EV['b']['t'] + .55, .12)
# C
beat('hope', C0, A('d1', -.25), .7, 104); say('c', V_['mom'], .8); F(thud(), A('c2', .12), .4); F(leaves(.5), A('c2', .08), .22); F(boing(.6), E('c2', .1), .16)
# D
D1 = A('d1', -.25); school(D1, A('d2', -.1), .10); roomt(D1, A('e1', -.2), .02); beat('warm', D1, A('d2', -.1), .7, 100); [F(click(), W('d1', 6) + .16 * i, .12) for i in range(5)]; crowdsay('d', .40); dun(EV['d']['t'] + .30, .30); say('dog', V_['dog'], .95); F(boing(.6), EV['dog']['t'] + .40, .16)
# E
E0 = A('e1', -.2); town(E0, W('e1', 6), 1.2); cafe(W('e1', 6), EV['e']['t'] + .4, .14); beat('hope', E0, EV['e']['t'] - .35, .95, 108); steps(E0, W('e1', 6), .42, .2); bells(W('e1', 8), (84, 88), .08, .12); say('e', V_['leo'], .9); X0 = EV['e']['t'] + .62; F(bp(noise(.35), 500, 4000) * np.sin(np.linspace(0, 40, int(.35 * R))) * np.linspace(1, 0, int(.35 * R)), X0 - .1, .35); S('shocked', X0 + .1, .32, 0, 1.2); dread(X0 + .1, E('e1', 2.35), .35); F(growl(.9), X0 + .7, .30); riser(X0 + .5, E('e1', 2.35), .22)
FL = E('e1', 2.35); slam_hit(FL, .6); F(whoosh(.8, 200, 4200), FL, .55); GR = A('e2', -.28); town(GR, A('f1', -.25), 1.0); F(thud(), GR, .9); F(boom(1.0), GR, .4); [F(bell(q, .6), GR + .2 + i * .13, .06, .5 * (-1) ** i) for i, q in enumerate((90, 93, 90, 95, 93, 90, 95, 93))]; bed('warm', GR + .3, A('f1', -.2), .5)
# F
F0 = A('f1', -.25); G0 = A('g1', -.25); crickets(F0, G0, .9); bed('sad', F0, W('f2', 6), .9, 2.8, 1.3); steps(F0, F0 + 1.3, .45, .12); say('f', .96, .62); bells(EV['f']['t'] + 2.0, (76, 79), .06, .2); dread(W('f2', 6), G0, .22); notes(W('f2', 6), G0, SAD, 2.4, .16)
try:
    v = np.asarray(m.v if m.v.ndim == 1 else m.v[0]); a, b = int(A('h3') * R), int(E('h3') * R); mum = lp(v[a:b][::-1], 520) * 1.5; [F(mum, W('f2', 7) + d, .42, p) for d, p in ((.1, -.4), (1.35, .3))]
except Exception as e: print('murmur', e)
# G
H0 = A('h1', -.2); town(G0, H0, 1.2); engine(G0, G0 + 1.6, .16); F(bp(noise(.7), 1200, 6000) * np.exp(-T(.7) * 5), G0 + 1.05, .30); F(creak(.4, 200), G0 + 1.2, .14); bed('hope', G0 + 1.2, A('g2', -.1), .7); notes(A('g2', -.1), E('g2', .1), HOPE, 2.0, .2); bells(E('g2', .12), (72, 76, 79, 84, 88, 91), .13, .09); swell(E('g2', .1), W('g3', 8), .22); beat('hope', W('g3', 8), H0, 1.0, 112); bells(A('g4'), g=.08)
# H
I0 = A('i1', -.25); town(H0, I0, .7); bed('sad', H0, A('h2', -.2), .9, 2.4); engine(H0, A('h2'), .07); steps(H0, A('h2', -.2), .62, .16); feet(E('h2', .1), E('h2', .7), .15, .3); notes(A('h2', -.1), A('h4', -.2), SAD, 2.6, .34); paperS(A('h4', -.1), .35); emo(0, A('h4', -.2), EV['i']['t'] - 1.9, .40); say('h1', .98, .72); say('h2', V_['leo'], .72); bells(EV['h1']['t'] + .1, (81, 84, 88), .06, .4)
# I
T1 = EV['i']['t']; clapping(EV['h2']['t'] + 1.9, T1, .14); amb('joy', EV['h2']['t'] + 1.9, T1 + .05, .16, 11, 1.5); beat('hope', I0, T1, 1.1, 118); say('i', V_['leo'], .95); F(bp(noise(.4), 500, 4000) * np.sin(np.linspace(0, 50, int(.4 * R))) * np.linspace(1, 0, int(.4 * R)), T1 + .22, .32); m.air(wind(A('i2') - T1 - .3), T1 + .3, .10); F(boing(.4), T1 + .9, .06); LG = E('i2', .10); laugh(LG, .5); laugh(LG + .7, .35); S('laughc', LG + .1, .35, 0, 1.6); F(thud(), LG + .60, .4); F(boing(.5), LG + .55, .14)
# J
J0 = A('j1', -.2); cafe(J0, A('j2', -.25), .12); beat('hope', J0, EV['j1']['t'] - .1, 1.0, 116); say('j1', V_['leo'], .95); bells(EV['j1']['t'] + .9, (76, 81, 84, 88, 93), .16, .06); F(ding(), EV['j1']['t'] + .95, .3); crowdsay('j2', .46); shakeT = EV['j2']['t']; hit(shakeT, .5); S('shocked', shakeT + 1.2, .30, 0, .9); F(boing(.6), shakeT + 1.25, .18); F(thud(), shakeT + 1.95, .6)
K0 = A('j2', -.25); market(K0, D0, 1.0); beat('hope', K0, D0 - .3, 1.15, 112); say('z1', V_['leo'], .85); crowdsay('z2', .46); hit(EV['z2']['t'], .4); clapping(EV['z2']['t'] + .5, D0 - .1, .12)
m.done()
