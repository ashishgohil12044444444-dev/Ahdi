from rbsound import *
import json
m = Mix(); a, e = m.at, m.end; WD = json.load(open('data/words.json')); ids = [l['id'] for l in m.J['lines']]
def w(i, n, d=0): return [x for x in WD if x['line'] == ids.index(i)][n]['s'] + d
F, P = m.fx, m.music; r2 = np.random.default_rng(4)
def slide(d, f0, f1): t = T(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / R) * ends(t, .02, .08) * .3
# a monster voice without words: roar (deep) and scream (high), a saw with two mouth resonances
def voice(d, f0, f1, vib=.05, q=(700, 1300), rough=.5):
    t = T(d); f = f0 * (f1 / f0) ** (t / d) * (1 + vib * np.sin(2 * np.pi * 6.7 * t + f0) + rough * .06 * np.sin(2 * np.pi * 31 * t)); x = np.cumsum(f) / R % 1 * 2 - 1; x = np.tanh((x + rough * .5 * noise(d)) * 1.6)
    return (bp(x, q[0] * .7, q[0] * 1.35) + .7 * bp(x, q[1] * .8, q[1] * 1.3)) * ends(t, .05, min(.3, d * .45)) * 1.3
def roar(d=1.0, k=1.0): t = T(d); return (voice(d, 95 * k, 62 * k, .04, (420 * k, 950 * k), 1.6) * 1.3 + lp(voice(d, 48 * k, 34 * k, .02, (200, 420), 1), 500) + .35 * bp(noise(d), 300, 1700) * np.sin(np.pi * t / d)) * ends(t, .06, .3)
def panic(d, n=16):
    x = np.zeros(int(d * R) + 1)
    for i in range(n):
        dd = .5 + .7 * r2.random(); f = 330 * 2 ** (r2.random() * 1.7); s = r2.random() * max(.05, d - dd - .02); y = voice(dd, f, f * (1.5 if i % 3 else .6), .06, (650 + 500 * r2.random(), 1500 + 900 * r2.random()), .4 * r2.random()); k = int(s * R); x[k:k + len(y)] += y[:len(x) - k] * (.25 + .3 * r2.random())
    return x
def grumble(d, n=8):
    x = np.zeros(int(d * R) + 1)
    for i in range(n): dd = .25 + .35 * r2.random(); f = 90 * 2 ** (r2.random() * 1.8); k = int(r2.random() * max(.01, d - dd) * R); y = voice(dd, f, f * (.8 + .5 * r2.random()), .05, (400 + 300 * r2.random(), 1000), .5); x[k:k + len(y)] += y[:len(x) - k] * .3
    return x
def flap(d=.22): return whoosh(d, 90, 700)
def cricket(d): t = T(d); return np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 22 * t) > 0) * ((t * 1.6) % 1 < .45) * .12
def tuba(k, d=.3): t = T(d); return lp(np.tanh(saw(hz(k), t) * 1.4), 420) * ends(t, .015, .1) * .9
def pizz(k, d=.35): return pluck(k, d)
def theremin(k, d, k0=None): t = T(d); f = np.full(len(t), hz(k)); n = int(.09 * R); f[:n] = np.linspace(hz(k0 or k), hz(k), n)[:len(f[:n])]; return np.sin(2 * np.pi * np.cumsum(f * (1 + .012 * np.sin(2 * np.pi * 5.6 * t) * np.minimum(1, t * 5))) / R) * ends(t, .04, .1) * .4
# ================= the tune: a sneaky march in D minor
Bt = 60 / 122; ROOT = [38, 38, 43, 45, 38, 46, 43, 45]; MEL = [(0, 74), (1, 77), (1.5, 76), (2, 74), (3, 69), (4, 70), (5, 74), (5.5, 73), (6, 70), (7, 67), (8, 67), (9, 70), (9.5, 69), (10, 67), (11, 74), (12, 73), (13, 76), (13.5, 74), (14, 73), (15, 69)]
def march(s, t1, g=1.0, lead=True, drums=True, bar0=0):
    n = 0
    while s + n * Bt < t1 - .1:
        t = s + n * Bt; bar = (n // 4 + bar0) % 8; b = n % 4; k = ROOT[bar]; mi = 3 if k in (38, 43) else 4
        P(tuba(k - (12 if 0 else 0) + (7 if b == 2 else 0), .26), t, (.62 if b % 2 == 0 else 0) * g)
        if b % 2: [P(pizz(k + 24 + q, .25), t, .26 * g, .25) for q in (0, mi, 7)]
        P(pizz(k + 36 + [0, 7, mi, 7][b], .2), t + Bt / 2, .13 * g, -.35)
        if drums: (P(kick(.22), t, .55 * g) if b % 2 == 0 else P(clap(.12), t, .2 * g)); P(hat(), t + Bt / 2, .13 * g, .2)
        if lead:
            q = n % 16
            for o, k2 in MEL:
                if q <= o < q + 1: tt = t + (o - q) * Bt; P(theremin(k2, Bt * .8, k2 - 1), tt, .24 * g, .15); P(box(k2 + 12, .5), tt, .10 * g, -.2)
        n += 1
# 1 in this world
march(.05, a('h3', -.1), 1.0); march(a('h4', -.35), a('m1', -.1), .45, False, False, 2)
F(bell(50, 2.2), .0, .5); [F(flap(.24), .12 + i * .27, .5, .3) for i in range(7)]; F(roar(.9, 1.1), .15, .30, -.2); m.steps(.2, a('h2', -.2), .21, .24); [F(boing(.3), .3 + i * .43, .10, (-1) ** i * .5) for i in range(9)]; F(grumble(4.4, 13), .3, .4)
F(whoosh(.2), a('h1', 1.35), .2); F(whoosh(.2), a('h1b', -.15), .2); F(slide(.35, 700, 420), e('h1b', -.1), .2)
F(whoosh(.2), a('h2', -.2), .2); F(sting((50, 57, 62), 1.2), a('h2', .2), .14); F(boom(.6), a('h3', -.2), .6); F(roar(1.0, .9), e('h3', -.15), .3); F(thud(), a('h3', -.02), .35); [F(bell(k, .8), a('h4', -.2 + i * .22), .16) for i, k in enumerate((63, 62, 61, 58))]
# 2 the form
def sunny(s, t1):
    n = 0
    while s + n * .25 < t1 - .1: k = [60, 67, 64, 67, 65, 69, 67, 71][n % 8]; P(box(k + 12, .5), s + n * .25, .30, .2); P(pizz(k - 12, .3) if n % 2 == 0 else hat(), s + n * .25, .34 if n % 2 == 0 else .1); n += 1
sunny(a('m1', -.1), e('m2', .02)); m.air(birds(3.6), a('m1'), .06); F(whoosh(.2), a('m1', -.2), .2); [F(bp(noise(.09), 2500, 6000) * ends(T(.09)) * .3, a('m2', .05 + i * .14), .3) for i in range(int((e('m2') - a('m2')) / .14))]
for i in range(3): F(thud(), e('m2', -.08 + i * .16), .7); F(bell(45 + i, .5), e('m2', -.08 + i * .16), .3)
F(slide(.5, 1500, 260), a('m3', -.1), .5); F(thud(), a('m3', .36), .5); F(boom(.8), a('m3', .36), .15); F(grumble(1.8, 9), a('m3', .3), .22); F(grumble(.9, 8), e('m3', -.1), .5); [F(heart(), a('m3', .7 + i * .55), .3) for i in range(2)]
# 3 a Monday
P(drone((38, 45), e('g1') - a('g1', -.35), 300), a('g1', -.35), .4); F(boom(.7), a('g1', -.05), .5); F(roar(.6, .8), a('g1', -.32), .25); [F(click(), a('g2', -.3 + i * .22), .35) for i in range(3)]; F(boing(.4), w('g2', 1), .25); F(cricket(.5), w('g2', 0, .25), .6)
F(sting((61, 62, 67, 68), .7), a('g3', -.25), .26); F(panic(e('g3') - a('g3') + .1, 10), a('g3', .1), .16); F(panic(.9, 14), e('g3', -.15), .6); F(thud(), a('g3', .1), .6)
# 4 first class
march(a('s1', -.3), a('s4', .1), .6, True, True, 0); F(bell(79, .8), a('s1', -.45), .3); F(bell(79, .8), a('s1', -.22), .2)
F(roar(1.0, 1.15), e('s1', .25), 1.15); F(fire(.9), e('s1', .4), .9); F(whoosh(.7, 200, 2500), e('s1', .38), .8); F(boom(.8), e('s1', .4), .5); F(bell(81, .8), a('s2', .35), .3); F(clap(), a('s2', .35), .3)
F(roar(1.0, .72), e('s2', .25), 1.35); F(boom(1.0), e('s2', .35), .6); F(bell(83, .8), a('s3', .35), .3); F(clap(), a('s3', .35), .3)
m.steps(a('s4', -.05), a('s4', 1.05), .27, .4); F(cricket(1.5), a('s4', .5), .55); P(drone((38, 39), a('s5x', -.25) - a('s5', -.4), 260), a('s5', -.4), .18); [F(heart(), a('s5', -.3 + i * .55), .2) for i in range(4)]; F(bell(38, 2), w('s5', 1, -.3), .4); F(bell(44, 2), w('s5', 1, -.3), .25)
sc, s6 = e('s5', .12), a('s6', -.75); F(sting((61, 62, 67, 68, 74), 1.4), sc, .32); sx = e('s5x', -.1); F(panic(.7, 10), sc, .3); F(panic(sx - sc, 16), sc + .3, .16); F(crowd(sx - sc), sc, .12); F(panic(s6 - sx + .3, 34), sx, .9); F(crowd(s6 - sx), sx, .6); [F(thud(), sc + .5 + i * .19, .14 if sc + .5 + i * .19 < sx else .5, (-1) ** i * .5) for i in range(int((s6 - sc - .5) / .19))]; [F(boing(.3), sc + .8 + i * .21, .16, (-1) ** i * .6) for i in range(7)]; m.steps(sx - .3, s6, .09, .3)
for i in range(3): F(whoosh(.35, 500, 5000), s6 - 1.0 + i * .33, .35, (-1) ** i * .7); F(hp(noise(.35), 3000) * np.exp(-T(.35) * 12), s6 - .85 + i * .33, .22, (-1) ** i * .7)
F(cricket(.55), s6 + .05, .5); [F(bell(k, .7), a('s6', -.42 + i * .09), .28) for i, k in enumerate((74, 78, 81, 86))]; F(clap(), a('s6', -.4), .4); F(bell(86, 1.4), a('s6', .5), .2)
# 5 the scariest kid, little Yeti
march(a('f1', -.3), a('f2', -.1), .95, True, True, 0); m.steps(a('f1', -.2), e('f1'), .3, .45); F(grumble(2.6, 9), a('f1'), .35); [F(slide(.3, 900, 600), a('f1', .5 + i * .8), .12, (-1) ** i * .6) for i in range(3)]
def soft(s, t1, g=1):
    n = 0; C = [(50, 57, 62, 65), (46, 53, 58, 62), (53, 60, 65, 69), (48, 55, 60, 64)]
    while s + n * .3 < t1 - .1: c = C[(n // 8) % 4]; P(box(c[[0, 2, 3, 1, 2, 3, 2, 1][n % 8]] + 12, 1.2), s + n * .3, .26 * g, .2 * (-1) ** n); (P(strings(c, 2.8, 1100), s + n * .3, .24 * g) if n % 8 == 0 else 0); n += 1
soft(a('f2', -.1), e('y1', .3)); [F(boing(.25), a('f2', .3 + i * .6), .12) for i in range(4)]; F(growl(.7), e('f2', -.5), .2); F(cricket(.5), e('f2', .02), .4); F(pop(), a('f3', -.05), .25); F(cricket(.6), e('f3', .05), .6); [F(bell(k, 1.4), e('y1', -.15 + i * .1), .13) for i, k in enumerate((74, 78, 81, 86))]
# 6 the exam, the door, mom
march(a('e1', -.3), a('e2', -.15), .75, False, True, 4); F(boom(.8), a('e1', -.3), .5); F(panic(1.0, 8) + grumble(1.0, 9), w('e1', 3), .5); [F(clap(), w('e1', 3, .1 + i * .17), .3) for i in range(6)]
F(creak(1.1, 85), a('e2', .25), .55); F(rise(1.4, 200, 700), a('e2', .1), .35); P(drone((45, 52, 57), w('e2', 5) - a('e2'), 700), a('e2'), .28); F(whoosh(1.2, 300, 3000), a('e2', .5), .4); F(slide(.4, 420, 330), w('e2', 9, .1), .2); m.air(birds(1.6), w('e2', 9), .07)
F(boom(.9), a('e3', -.28), .7); F(sting((49, 50, 55, 56), .5), a('e3', -.3), .18); F(thunder(1.0), e('e3', -.05), .3); [F(thud(), a('e3', .35 + i * .28), .06) for i in range(2)]
F(whoosh(.25), a('e4', -.2), .3); F(boom(.7), w('e4', 4, -.03), .35); F(boom(.7), w('e4', 9, -.03) if len([x for x in WD if x['line'] == ids.index('e4')]) > 9 else e('e4', -.4), .3)
F(slide(.6, 900, 250), a('e5', -.3), .3); [F(pop(), a('e5', -.2 + i * .06), .25, (-1) ** i * .5) for i in range(12)]; [F(bp(noise(.05), 2200, 4200) * ends(T(.05)) * .4, a('e5', .2 + i * .075), .16, (-1) ** i * .3) for i in range(int((e('e6') - a('e5', .2)) / .075))]; F(grumble(1.6, 6), a('e5', .3), .25)
F(cricket(.5), a('e7', -.35), .4); F(bell(64, 1), e('e7', .02), .2); P(rise(e('e8') - a('e8'), 150, 500), a('e8'), .12); F(boom(.8), e('e8', -.02), .7); F(panic(.8, 9), e('e8', -.02), .4)
F(sting((60, 63, 66), 1.0), a('e9', -.05), .2); [F(heart(), a('e9', i * .5), .3) for i in range(4)]; F(pop(), e('e9', -.2), .4); F(boing(.35), e('e9', -.1), .25)
for d_ in (-.62, -.36): F(boom(.5), a('e10', d_), .8)
F(growl(1.0), a('e10', -.5), .2); F(slide(.5, 800, 200), a('e11', .02), .4); F(thud(), a('e11', .3), 1.0); F(panic(.6, 6), a('e11', .1), .25)
# 7 the new principal
march(a('z1', -.4), w('z2', 1, -.1), .95, True, True, 0); F(bell(79, 1), a('z1', -.4), .3); F(bell(79, 1), a('z1', -.15), .25); F(thud(), w('z2', 1), 1.3); F(boom(.6), w('z2', 1), .6)
[F(bp(noise(.07), 2500, 6500) * ends(T(.07)) * .3, e('z2', .1 + i * .07), .22, (-1) ** i * .5) for i in range(int((w('z3', 3) - e('z2')) / .07))]; soft(a('z3', -.1), a('z3y', -.1), .8); [F(pizz(k, .3), w('z3', 3, i * .22), .3) for i, k in enumerate((62, 63, 64, 65, 66, 67))]
F(sting((61, 62, 67, 68), .8), a('z3m', -.03), .28); F(boing(.5), a('z3m'), .4); F(hp(leaves(.5), 1500), a('z3m', .05), .4); [F(bell(k, 1.4), a('z3g', -.4 + i * .1), .18) for i, k in enumerate((74, 78, 81, 86))]
march(a('z4', -.3), m.D - 1.15, 1.0, True, True, 0); [F(boing(.3), a('z4', .3 + i * .49), .1, .4) for i in range(6)]; F(panic(.7, 6), w('z5', 4, -.8), .2); F(boom(1.4), m.D - 1.3, .7); [P(tuba(k, 1.0), m.D - 1.25, .4) for k in (38, 45, 50)]; F(pop(), w('z5', 4, .15), .3); F(pop(), w('z5', 4, .45), .3); F(bell(86, 1.6), e('z5', .3), .3)
m.done()
