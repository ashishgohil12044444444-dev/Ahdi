from score import *
from scipy.signal import fftconvolve
def S(n, t, g=.4, s=0, d=None, rate=1.0, p=0, fi=.01, fo=.12): F(snd(n, s, d, rate, fi=fi, fo=fo), t, g, p)
def wide(n, t, g=.3, s=0, d=None, fi=.05, fo=.5, rate=1.0): x = snd(n, s, d, rate, ch=2, fi=fi, fo=fo); k = max(0, int(t * R)); l = min(x.shape[1], m.X.shape[1] - k); l > 0 and m.X.__setitem__((slice(None), slice(k, k + l)), m.X[:, k:k + l] + x[:, :l] * g)
def amb(n, a, b, g, L=11, s=1.5):                                                                      # a recording as a bed, looped with soft joints
    if b - a < .4: return
    x = snd(n, s, L, ch=2, fi=1.2, fo=1.2); n1 = x.shape[1]; hop = n1 - int(1.2 * R); N = int((b - a) * R); y = np.zeros((2, N + n1)); [y.__setitem__((slice(None), slice(i, i + n1)), y[:, i:i + n1] + x) for i in range(0, N, hop)]; y = y[:, :N] * ends(T(N / R + .001)[:N], min(.5, (b - a) / 4), min(.6, (b - a) / 4)); k = int(a * R); l = min(N, m.A.shape[1] - k); m.A[:, k:k + l] += y[:, :l] * g
def reson(x, L): return sum(g * fftconvolve(x, np.sin(2 * np.pi * f * T(.5)) * np.exp(-T(.5) * k))[:len(x)] for f, k, g in L)
def whistle(t, d=.6, g=.16): x = T(d); f = 3750 + 190 * np.sin(2 * np.pi * 31 * x); F((np.sin(2 * np.pi * np.cumsum(f) / R) + .35 * np.sin(2 * np.pi * np.cumsum(f * 1.32) / R) + .25 * bp(noise(d), 3000, 5200)) * (.72 + .28 * np.sin(2 * np.pi * 31 * x)) * ends(x, .012, .05), t, g)
def sub(t, g=.6, d=1.8): x = T(d); F(np.sin(2 * np.pi * np.cumsum(58 * np.exp(-x * 1.6) + 27) / R) * np.exp(-x * 2.0) * ends(x, .004, .3), t, g)
def knockd(t, g=.5): x = np.r_[noise(.008), np.zeros(int(.3 * R))]; y = reson(x, [(210, 36, 1), (460, 60, .7), (900, 90, .4)]); F(y / abs(y).max(), t, g)
def wallhit(t, g=.34): x = np.r_[noise(.010), np.zeros(int(.3 * R))]; y = reson(x, [(92, 26, 1.6), (190, 34, 1), (520, 80, .35)]); F(y / abs(y).max(), t, g, .3); F(bp(noise(.05), 700, 3200) * np.exp(-T(.05) * 90), t, g * .3, .3)
def boot(t, g=.62, big=0): S('kickh', t - .235, g, 0, 1.0); S('kickq', t - .150, g * .8, 0, .8); big and (sub(t, .30 + .30 * big), F(whoosh(.7, 180, 5200), t + .02, .30 * big))
def spark(t, g=.16, d=.42, p=0): x = T(d); y = noise(d) * (np.repeat(rg.uniform(0, 1, int(d * 60) + 2), int(R / 60) + 1)[:len(x)] ** 3); F(hp(y, 1800) * np.exp(-x * 5) + .5 * np.sin(2 * np.pi * 110 * x + 5 * y) * np.exp(-x * 9), t, g, p)
def net(t, g=.34): F(bp(noise(.7), 1200, 7000) * np.exp(-T(.7) * 7) * (.6 + .4 * np.sin(2 * np.pi * 19 * T(.7))), t, g); F(thud(), t, g * 1.1)
def slamS(t, g=.6): S('punch', t - .10, g * .75, 0, 1.2); sub(t, g * .8); F(metal(1.1, 120), t, g * .16)
def bell_(t, g=.20): [F(metal(1.5, 620), t + .32 * i, g) for i in range(2)]
def goalH(t, g=.55): wide('cheer', t - .30, g, 0, 6.5, .12, 2.2); wide('joy', t + .4, g * .7, 2.2, 8.5, .8, 2.5); roar(t, g * .5, 4.0)          # their own goal: the house shakes
def goalA(t, g=.34): wide('joy', t, g, 3.2, 5.0, .15, 2.0, 1.06); F(lp(noise(2.2), 480) * np.sin(np.pi * T(2.2) / 2.2) ** .5, t, g * .5)                      # a goal of the guests: one corner sings, the rest sighs
def feet(a, b, every=.30, g=.26): [(F(step(True), t, g * rg.uniform(.7, 1), .16 * (-1) ** i), F(lp(noise(.1), 150) * np.exp(-T(.1) * 40) * 2, t, g * .8)) for i, t in enumerate(np.arange(a, b, every))]
def cob(a, b, every=.5, g=.2): m.steps(a, b, every, g)
def town(a, b, g=1.0): m.air(birds(b - a) * .7, a, .04 * g); t = T(b - a); m.air(bp(noise(b - a), 180, 900) * (.45 + .55 * np.sin(2 * np.pi * .10 * t + a) ** 2) * ends(t, .5, .5), a, .045 * g)
def eveningS(a, b, g=1.0): t = T(b - a); m.air(np.sin(2 * np.pi * 4100 * t) * (np.sin(2 * np.pi * 17 * t) > .2) * (np.sin(2 * np.pi * .8 * t) > -.2) * ends(t, .4, .4), a, .010 * g); m.air(bp(noise(b - a), 160, 700) * (.4 + .6 * np.sin(2 * np.pi * .09 * t + a) ** 2) * ends(t, .5, .5), a, .05 * g)
def wallgame(a, b, T_=1.15, g=1.0): [(S('kickq', k * T_ - .15, .32 * g, 0, .6), wallhit(k * T_ + .30 * T_, .30 * g)) for k in range(int(a / T_) + 1, int(b / T_) + 1) if a < k * T_ < b - .3]
def crowdB(a, b, g=.10): amb('joy', a, b, g * .55, 11, 1.5); stadium(a, b, g * .8)
def dread_(a, b, g=.3): m.music(drone((33, 40), b - a, 320, .6), a, g)
def swell_(a, b, g=.3): n = b - a; u = T(n) / n; m.music((lp(noise(n), 900) * 1.2 + strings((57, 60, 64), n, 1500, n * .8, .05)) * u ** 2.4, a, g)
def notes(a, b, C, bar=2.4, g=.32, oct_=12): [(m.music(soft(piano(C[i % len(C)][0] - 12, 3.0), 1800), t, g * .9), [m.music(soft(piano(q + oct_, 2.6), 2600), t + bar * (.25 * (j + 1)), g * .75, .25 * (-1) ** j) for j, q in enumerate(C[i % len(C)][1:]) if t + bar * .25 * (j + 1) < b - .3]) for i, t in enumerate(np.arange(a, b - .8, bar))]
SAD = [(57, 64, 60, 69), (53, 60, 57, 65), (48, 55, 64, 60), (55, 62, 59, 67)]; HOPE = [(53, 60, 65, 69), (55, 62, 67, 71), (57, 64, 69, 72), (52, 59, 64, 67)]
B1, C1, D1, E1, F1, F2, G1, H1, I1, J0, K1, L1 = (A(k, -.4) for k in ('b1', 'c1', 'd1', 'e1', 'f1', 'f2', 'g1', 'h1', 'i1', 'j0', 'k1', 'l1'))
G23, G31, G61, G66, G85, G109 = E('f3', 2.55), E('f5', 2.25), E('f7', 1.75), E('f9', 2.45), E('g11', 1.35), E('i5', 1.35); R1, R2 = E('f2', 1.35), E('g1', .15); JK = E('j0', 1.5); KK = A('m1', .35)
# lightning at the big strikes and between their eyes
for q_, g_ in ((G23, .20), (G31, .20), (G61, .18), (G66, .22), (G85, .30), (G109, .20)): spark(q_ + .02, g_); spark(q_ + .16, g_ * .6, .3, .4)
for a_, b_ in ((A('a4', .3), W('a4', 8, -.3)), (R1 + .4, A('f3', -.4)), (R2 + .35, A('g2', -.4))): [spark(t_, .055, .25, rg.uniform(-.5, .5)) for t_ in np.arange(a_, b_, .27)]
# 1 the town, a glimpse of the fight
eveningS(0, A('a2', 1.4)); notes(.3, A('a3', -.2), HOPE, 2.6, .34); town(W('a2', 7, -.1), A('a3', -.2)); wallgame(W('a2', 7), W('a2', 17)); crowdB(A('a3', -.3), W('a4', 8, -.1), .10); swell_(A('a3'), A('a4', -.3), .30); slamS(A('a4', -.33), .55); heartS(A('a4'), W('a4', 8), .25); eveningS(W('a4', 8, -.1), B1); notes(W('a4', 8), B1 + .4, SAD, 2.4, .30)
# 2 crybaby
town(B1, W('b2', 12)); notes(B1 + .4, A('b4', -.3), HOPE, 2.3, .26); eveningS(W('b2', 12), A('b4', -.3)); feet(A('b3', -.2), W('b3', 11), .20, .16); feet(W('b3', 11), A('b4', -.35), .17, .18); town(A('b4', -.3), A('b6', -.3)); S('laughc', A('b4', .1), .34, 0, 3.4, 1.18); bed('sad', A('b5', -.2), W('b6', 9), .8, 3.0, 1.0, .8); eveningS(A('b6', -.3), C1); swell_(W('b6', 9), W('b6', 15, .3), .26); T15 = W('b6', 15, -.12) + .5 + (.55 - .3) / 1.1; boot(T15, .55, .4); wallhit(T15 + .17, .6); sub(T15 + .17, .3)
# 3 the back door
town(C1, W('c1', 10)); cob(A('c1', -.4), W('c1', 6), .52, .20); F(lp(noise(3.4), 500) * np.sin(np.pi * T(3.4) / 3.4) ** 2, W('c1', 5), .30); notes(A('c1'), A('c3', -.3), SAD, 2.5, .28); m.air(wind(W('c2', 5) - W('c1', 10)), W('c1', 10), .06); S('laughc', W('c2', 6), .32, 0, 3.4, 1.12)
amb('talk', A('c3', -.3), W('c3', 18, -.1), .035, 20, 4); amb('talk', W('c3', 18, -.1), A('c6', -.45), .10, 22, 30); [knockd(W('c3', 9) + .14 + .285 * i, .55) for i in range(4)]; F(creak(.8, 90), W('c3', 18, -.05), .20); bed('warm', A('c4', -.3), A('c6', -.5), .75, 2.8); F(paper(.5), A('c4', .8), .22); eveningS(A('c6', -.4), D1); cob(A('c6', .3), A('c6', 1.6), .33, .16); feet(W('c6', 12), D1 - .1, .26, .24); swell_(W('c6', 8), W('c6', 12), .24); bed('hope', W('c6', 12), D1 + .4, .8, 2.4)
# 4 number seven
crowdB(D1, A('d3', -.4), .11); whistle(A('d1', -.1), .5, .10); feet(W('d1', 4), A('d2', -.3), .24, .26); beat('hope', W('d1', 4), A('d2', -.2), .8, 104); goalH(A('d2', -.5), .24); roomt(A('d3', -.4), A('d4', -.3), .02); dread_(A('d3', -.2), W('d3', 17), .22); [slamS(W('d3', i), g) for i, g in ((15, .30), (19, .30))]; swell_(W('d3', 17), W('d3', 20), .30); crowdB(A('d4', -.35), A('d5', -.3), .11); S('laughc', W('d4', 1), .40, 0, 3.6, .92); S('laughc', W('d4', 5), .30, .3, 3.2, 1.02); F(thud(), W('d4', 5, .5), .5); feet(A('d5', -.3), A('d5', 1.5), .25, .26); [boot(t, .40) for t in (A('d5', 2.6), A('d5', 3.7)) if t < A('d6', -.7)]; bed('hope', A('d5', -.2), A('d6', -.4), .7, 2.2)
eveningS(A('d6', -.5), E1); notes(A('d6', -.3), E1 + .3, SAD, 2.9, .34); F(cloth(.6), W('d6', 5), .08)
# 5 the quiet one
rainS(E1, A('e4', -.4), .15); crowdB(E1, W('e2', 0), .10); HE = W('e1', 9, -.35) + .56 * 1.25 / .92; boot(HE, .36); net(HE + .46, .34); goalH(HE + .6, .42); crowdB(W('e2', 0), A('e3', -.35), .035); heartS(A('e2', -.2), W('e2', 11), .34, .95); feet(W('e2', 4), W('e2', 7), .22, .26); PK = W('e2', 11, -.2) + .25 / .9; boot(PK, .52); F(thud(), PK + .36, .7); wide('joy', PK + .4, .16, 6, 4, .4, 2); sub(PK + .4, .4)
goalH(A('e3', -.3), .34); m.M[:, int(W('e3', 4) * R):] *= 1; bed('sad', W('e3', 4, -.2), W('e3', 11), .8, 3.0); bed('warm', W('e3', 11), A('e4', -.4), .9, 2.6); shimmer_ = [F(bell(q, 1.8), W('e3', 11) + .12 * i, .10) for i, q in enumerate((76, 81, 84, 88))]
crowdB(A('e4', -.4), F1, .10); tense(A('e4', -.2), A('e5', -.3), .55); HM = A('e5', -.45) + .56 * 1.25 / .92; boot(HM, .36); net(HM + .45, .34); goalH(HM + .6, .40); m.X[:, int(A('e6', -.3) * R):int(A('e7') * R)] *= .55; bed('sad', A('e6', -.3), W('e7', 11), .85, 3.0); swell_(W('e7', 11), F1, .34); sub(W('e7', 13), .4)
# 6 round one
wide('cheer', F1 - .2, .22, 0, 5, .3, 2.5); crowdB(F1, R1, .13); feet(W('f1', 6), W('f1', 11), .25, .26); epic(F1, F2, .7, 2.2); tense(F2, R1, .9); whistle(A('f2', -.1), .8, .11); cob(W('f2', 9), R1, .56, .20); swell_(W('f2', 9), R1 + .15, .36); slamS(R1 + .18, .9); bell_(R1 + .2, .20); crowdB(R1, A('f11', -.3), .12)
def duel(a, k, tag, mood=0): drive(a, k - .1, .85, 146, 'race', mood); slamS(tag, .55); heartS(k - .75, k, .4, 1.15)
duel(A('f3', -.3), G23, A('f3', -.02)); feet(A('f3', -.3), G23 - .7, .21, .30); boot(G23, .8, .8); net(G23 + 1.08, .5); goalA(G23 + 1.18, .46); epic(G23 + 1.1, A('f5', -.4), .75, 1.6)
duel(A('f5', -.4), G31, A('f5', 0), 1); feet(A('f5', -.4), G31 - .7, .20, .28); S('punch', E('f5', 1.0), .30); boot(G31, .8, .8); net(G31 + 1.06, .5); goalH(G31 + 1.16, .62); epic(G31 + 1.1, A('f7', -.4), .8, 1.6)
tense(A('f7', -.3), G61 - .7, .9); slamS(A('f7', 0), .5); heartS(W('f7', 2), G61, .45, 1.0); boot(G61, .8, .7); F(whoosh(1.5, 200, 2600), G61 + .05, .34); net(G61 + 1.49, .5); goalH(G61 + 1.58, .46); epic(G61 + 1.5, A('f9', -.4), .55, 1.6)
slamS(A('f9', .10), .6); heartS(A('f9', -.3), E('f9', .5), .5, 1.1); drive(E('f9', .4), G66 - .1, 1.0, 152, 'race', 2); feet(E('f9', .4), G66 - .7, .19, .32); boot(G66, .95, 1.0); net(G66 + .74, .55); goalA(G66 + .85, .52); epic(G66 + .8, A('f11', -.3), .85, 1.6)
crowdB(A('f11', -.3), G1, .07); bed('cool', A('f11', -.2), G1, .8, 2.4); [slamS(W('f11', i), .34) for i in (4, 7)]; feet(A('f12', -.3), G1, .56, .16)
# 7 round two: the owner's music, its great blow at 32.75 s lies on the goal
DR = G85 - 32.62; x = snd('drama', max(0, -(DR - (G1 - .3)) if DR < G1 - .3 else 0), None, ch=2, fi=1.2, fo=3.0); t0 = max(DR, G1 - .3); k = int(t0 * R); n = min(x.shape[1], int((A('g13', 2.2) - t0) * R)); y = x[:, :n] * np.interp(np.arange(n) / R + t0, [t0, A('g8', -.6), A('g9'), W('g10', 3), G85 - .06, G85, G85 + .01, A('g13', .6), A('g13', 2.2)], [.62, .62, .40, .10, .02, .02, 1.05, .80, 0]); m.M[:, k:k + n] += y * .92
if DR > G1 + .6: tense(G1, DR + .5, .8)
crowdB(G1, A('g9', -.3), .12); swell_(W('g1', 6), R2 + .1, .34); slamS(R2 + .13, .9); bell_(R2 + .15, .20); [slamS(t, .5) for t in (A('g2', -.05), A('g3', -.10), A('g6', -.20), A('g8', .25))]
boot(A('g2', .22), .45); HP = W('g2', 4, -.25) + (.56 * 1.25 - .18) / 1.12; boot(HP, .40); net(HP + .40, .5); goalH(HP + .5, .62); BZ = A('g3', -.35) + .52 * 2.1; boot(BZ, .75, .7); net(BZ + .55, .45); goalA(BZ + .6, .44)
HB = A('g4', -.3) + (.56 * 1.25 - .15) / 1.1; boot(HB, .4); net(HB + .4, .4); goalA(HB + .45, .30); whistle(W('g4', 4), .9, .22); wide('cheer', W('g4', 5), .20, 0, 3.6, .3, 2.0)
SB = A('g5', -.4) + .95; boot(SB, .7, .6); F(metal(2.2, 330), SB + .42, .60); F(metal(1.6, 870), SB + .42, .25); sub(SB + .42, .5); wide('joy', SB + .5, .24, 5, 4.5, .3, 2)
whistle(W('g6', 1, .2), .5, .20); whistle(W('g6', 1, .85), .9, .22); slamS(W('g6', 4), .5); wide('cheer', W('g6', 3), .32, 0, 6.0, .4, 2.8); heartS(E('g7', -.6), A('g8', .2), .5, .95); swell_(E('g7', .2), A('g8', .2), .36)
boot(A('g8', -.3) + .74, .72, .5); feet(E('g8', .55), W('g9', 5), .22, .26); CH_ = W('g9', 6, -.25) + .36 * 2.4; F(thud(), CH_, .75); S('kickq', CH_ - .15, .30, 0, .7); m.A[:, int(A('g10', -.2) * R):int((G85) * R)] *= .06; m.X[:, int(W('g10', 3) * R):int((G85 - .02) * R)] *= .25; heartS(CH_ + .3, G85 - .15, .62, .78); breathe = lambda t, g: F(bp(noise(1.0), 500, 2600) * np.sin(np.pi * T(1.0)) ** 2, t, g); breathe(E('g10', -.4), .16); breathe(E('g11', -.1), .20)
boot(G85, 1.0, 1.0); S('punch', G85 - .10, .7); sub(G85, .9, 2.4); net(G85 + 1.36, .7); hit(G85 + 1.36, .6); goalA(G85 + 1.45, .80); wide('cheer', G85 + 1.4, .55, 0, 7.5, .1, 3.0); roar(G85 + 1.5, .34, 4.5); crowdB(G85 + 1.4, H1, .10); feet(A('g12'), E('g12', 1.6), .20, .28)
wallgame(A('g13', -.3), A('g13', 1.2), 1.15, .5); hit(W('g13', 2, .1), .6); wide('joy', W('g13', 2, .1), .30, 3, 5, .1, 2.5)
# 8 the truth
eveningS(H1, A('h2', -.3)); notes(H1 + .1, A('h2', -.3), SAD, 2.4, .28); crowdB(A('h2', -.35), W('h2', 13), .12); drive(A('h2', -.3), W('h2', 13, .1), .8, 146, 'race', 1); feet(A('h2', -.3), W('h2', 13, -.3), .21, .28); KM = W('h2', 13, -.35) + .5; boot(KM, .85, .9); net(KM + .56, .5); goalA(KM + .7, .55); m.A[:, int((KM + .8) * R):int(W('h3', 20) * R)] *= .5; epic(KM + .6, A('h3', 1.0), .7, 1.7); F(cloth(.7), A('h3', 2.1), .26); bed('cool', A('h3', .6), A('h4', -.2), .7, 2.8); eveningS(W('h3', 20, -.1), A('h4', -.3)); F(cloth(.5), W('h3', 20), .12)
dread_(A('h4', -.3), A('h5', -.2), .20); [slamS(W('h4', i), .42) for i in (6, 9, 10)]; m.air(wind(I1 - A('h5', -.35)), A('h5', -.35), .05); bed('hope', W('h5', 6), I1, .9, 2.4); feet(W('h5', 7), I1 - .1, .24, .26)
# 9 one leg
crowdB(I1, A('i6', .3), .10); tense(I1, W('i2', 6), .6); F(thud(), A('i2', -.1), .6); whistle(A('i2', .8), .6, .16); bed('sad', W('i2', 6, -.2), A('i3', -.2), .95, 3.0); m.A[:, int(W('i2', 7) * R):int(A('i3', -.3) * R)] *= .5; tense(A('i3', -.2), A('i4', -.2), .8); heartS(A('i4', -.2), A('i5', -.3), .3, .9); bed('hope', W('i4', 6), A('i5', -.3), .7, 2.4); drive(A('i5', -.3), G109 - .1, .9, 148, 'race', 1); slamS(A('i5', -.05), .5); feet(A('i5', -.3), G109 - .6, .22, .28); boot(G109, .95, 1.0); net(G109 + 1.32, .6); goalH(G109 + 1.4, .72); epic(G109 + 1.3, J0, .85, 2.0); wide('joy', A('i7', -.2), .20, 2, 7, .5, 3)
# 10 the flight. Silence, then the hands of the others
crowdB(J0, JK - 1.0, .06); swell_(J0, JK - .9, .30); m.A[:, int((JK - 1.0) * R):int((JK + .9) * R)] *= .1; heartS(E('j0', .1), JK, .45, .7); F(whoosh(1.5, 120, 1400), JK - 1.4, .30); boot(JK, .95, 1.0); net(JK + .74, .6); F(lp(noise(1.6), 600) * np.sin(np.pi * T(1.6) / 1.6), JK + .8, .22); wide('claps', A('j1', -.2), .85, 0, 9.0, 1.2, 4.0); bed('warm', A('j1', -.1), A('j2', -.3), .9, 2.6)
roomt(A('j2', -.4), A('j5', -.3), .02); notes(A('j2', -.2), A('j4', -.2), SAD, 2.9, .36); bed('sad', W('j2', 17), A('j4', -.2), .7, 3.2, .5, 1.0); bed('warm', A('j4', -.2), A('j5', -.2), .8, 2.8); amb('talk', W('j4', 12, -.1), A('j5', -.3), .06, 20, 40); amb('claps', A('j5', -.4), A('j5', 2.6), .20, 5, 1); roomt(A('j5', -.3), K1, .02); notes(A('j5', .3), K1 + .3, HOPE, 2.7, .36); bed('hope', W('j6', 10), K1, .7, 2.8, .4, 1.0)
# 11 the last summer
crowdB(K1, A('k4', -.3), .11); goalH(K1 - .1, .55); epic(K1, A('k2', -.3), .7, 2.2); tense(A('k2', -.2), A('k3', -.2), .7); goalA(A('k3', -.35), .40); bed('sad', A('k3', .2), A('k5', -.3), 1.0, 3.2); m.air(wind(A('k5', -.3) - A('k4', -.4)), A('k4', -.4), .07); feet(A('k4', -.3), A('k5', -.5), .68, .14); crowdB(A('k5', -.3), L1, .09); swell_(A('k5'), W('k5', 9), .30); slamS(W('k5', 9, .1), .5); heartS(A('k6', -.2), L1, .35, .9)
# 12 me
town(L1, A('l9', -.5)); notes(L1 + .3, A('l5', -.3), SAD, 2.8, .36); wallgame(A('l3', -.2), W('l3', 10), .95, .55); bed('warm', A('l4', -.3), A('l6', -.3), .55, 2.8, .6, .8); cob(A('l5', -.5), A('l5', .6), .45, .18); [F(bp(noise(.35), 700, 4200) * np.sin(np.pi * T(.35) / .35), A('l6', .1) + .52 * i, .10) for i in range(int((W('l6', 4) - A('l6', .1)) / .52))]; notes(A('l6', -.2), A('l7'), HOPE, 2.2, .24); LK = W('l6', 13, .55); S('kickq', LK - .15, .5, 0, .8); F(whoosh(.5, 250, 2000), LK, .2); F(knock(), LK + .9, .22, .6); F(leaves(.7), LK + .75, .2, .6)
bed('sad', A('l8', -.2), A('l9', -.4), .6, 3.0); eveningS(A('l9', -.5), D); swell_(A('l9'), KK, .22); bed('hope', KK - .2, E('m1', 3.6), 1.05, 2.5); notes(KK, E('m1', 3.4), HOPE, 2.5, .34)
for i in range(12):
    t = KK + 1.35 * i
    if t < E('m1', 7.2): g = 1 if t < E('m1', 3.4) else .8; S('kickq', t - .15, .42 * g, 0, .7); wallhit(t + .405, .40 * g)
m.done(music=.50, fx=.62)
r = subprocess.run('ffmpeg -hide_banner -i data/mix0.wav -af ebur128 -f null -', shell=True, capture_output=True, text=True).stderr; I = float(r[r.rindex('I:'):].split()[1]); g = -14.0 - I; print(f'raw mix {I} LUFS, gain {g:.1f} dB')
subprocess.run(f'ffmpeg -v error -y -i data/mix0.wav -af volume={g:.2f}dB,aresample=192000,alimiter=limit=0.82:attack=3:release=120:level=false,aresample=48000 mix.wav', shell=True, check=True)
