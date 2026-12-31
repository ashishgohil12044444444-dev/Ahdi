from rbsound import *
m = Mix(); A, E, W = m.at, m.end, m.at
toll = lambda t, g=.6: [m.fx(bell(n, 3.0), t, g * k) for n, k in ((52, 1), (59, .5), (64, .35), (71, .18))]
def wings(a, b, step=.8, g=.5):
    for t in np.arange(a, b, step): m.fx(whoosh(.5, 70, 700), t, g)
def roar(t, g=.8, d=1.6): m.fx(growl(d), t, g); m.fx(growl(d)[::-1] * .8, t + .03, g * .7); m.fx(boom(d), t + .05, g * .35); m.fx(bp(noise(d), 300, 1800) * np.sin(np.pi * T(d) / d) ** .8 * .5, t, g * .5)
chirp = lambda t, g=.22: [m.fx(boing(.22), t + .16 * k, g) for k in range(2)]
clank = lambda t, g=.4: [m.fx(x, t, g * q) for x, q in ((bell(76, .5), .35), (bell(83, .4), .25), (click(), 1), (thud(), .8))]
m.air(birds(A('a2')), 0, .06); m.air(wind(m.D), 0, .035); m.air(fire(A('d4') - A('d2')), A('d2', -.2), .03); m.air(fire(A('e2') - A('e1')), A('e1', -.2), .12); m.air(birds(m.D - A('h1')), A('h1', -.2), .07)
m.bed('funny', 0, A('a2', -.15), .7); m.bed('horror', A('a2', -.1), A('b2', -.6), .6); m.bed('warm', A('b2', -.1), A('c1', -.2), .3); m.bed('chase', A('c1', -.15), A('c3', -.15), .6); m.bed('horror', A('c3', -.1), A('c4', -.15), .7)
m.bed('sad', A('c4', -.1), A('d1', -.15), .95); m.bed('chase', A('d1', -.1), W('d1', 5) + .5, .5); m.bed('horror', A('d2', -.15), A('d3', -.6), .5); m.bed('sad', A('d3', -.1), A('d5', -.2), .42); m.fx(drone([33, 39], 1.4), W('d4', 5) - .1, .25); m.bed('funny', A('d5', -.15), A('e1', -.2), .75)
m.bed('hope', A('e1', -.15), A('e2', -.2), .75); m.bed('chase', A('e2', -.15), A('f1', -.2), .9); m.bed('horror', A('f1', -.1), A('f3', -.1), .55); m.bed('warm', A('f3', .0), E('f3', .1), .7); m.bed('hope', E('f3', .1), A('g2', -.15), 1.0); m.bed('funny', A('g2', -.1), W('g2', 4) + .4, .7); m.bed('hope', A('h1', -.2), A('h2', -.2), 1.0); m.bed('funny', A('h2', -.15), m.D, .95)
# the rule
m.steps(.05, 1.8, .33, .35); toll(A('a2', .05)); toll(A('a2', .75), .5); m.fx(boom(1.5), W('a2', 4), .2)
m.steps(A('a3', -.2), W('a3', 4) - .1, .15, .3); m.fx(whoosh(1.0, 60, 900), A('a3', .05), .6); wings(W('a3', 4) - .1, A('b1', -.3), .72, .6); roar(W('a3', 4) + .1, .55, 1.2)
m.fx(crowd(1.2), W('b1', 2) - .1, .12); m.fx(heart(), W('b1', 2), .4); m.fx(heart(), W('b1', 2) + .6, .25)
# the dog
bark = lambda t, g=.45: m.fx(bp(growl(.16), 200, 1500) * 2.2, t, g)
bark(A('c1', -.1)); bark(A('c1', .15)); m.steps(A('c1', .1), A('c3', -.2), .13, .28); m.steps(A('c2', -.2), A('c3', -.2), .24, .5); bark(A('c2', .5), .35); m.fx(creak(.5, 140), A('c1', -.3), .25)
m.fx(rise(1.0, 150, 700), E('c3', -.85), .3); m.fx(sting() * .7, E('c3', .1), .3); m.fx(boom(2), E('c3', .1), .5); wings(E('c3', .15), A('d1', -.3), .8, .45); roar(E('c3', .3), .6, 1.0)
for k in range(3): m.fx(pop(), A('c5', .1 + .43 * k), .22); m.fx(box(84 - k * 3, .9), A('c5', .1 + .43 * k), .2)
# the dungeon
m.steps(A('d1', -.15), W('d1', 5) - .1, .3, .4); m.fx(crowd(.9), A('d1', -.1), .14)
D = W('d1', 5) - .12; m.fx(whoosh(.5), D, .6); m.fx(thud(), D + .4, 1.0); m.fx(drag(.4), D + .42, .5); clank(D + .8, .9); m.fx(boom(1.8), D + .8, .4)
for k in range(3): m.fx(growl(1.0) * .7, A('d2', .3 + 1.05 * k), .18)
for d in (.9, 1.6, 2.2): m.fx(heart(), A('d2', d), .3)
m.fx(drone([33, 40], 2.4), A('d2', -.1), .1); m.fx(rise(.7, 200, 600), A('d3', -.9), .12); chirp(A('d3', .9)); clank(A('d3', .3), .15); chirp(E('d3', .7))
m.steps(W('d4', 5) - .1, A('d5', -.2), .42, .5); clank(W('d4', 5) + .1, .2); clank(W('d4', 5) + .55, .2); chirp(W('d4', 5) + .4, .12)
for k in range(8): m.fx(coin(), A('d5', -.1 + .21 * k), .22)
# keys
clank(A('e1', -.1), .35); m.fx(creak(.5, 90), A('e1', -.2), .35); m.steps(A('e1', -.1), W('e1', 5) - .15, .16, .22)
for k in range(6): m.fx(bell(92 + k % 3, .3), A('e1', .1 + .26 * k), .09)
bark(W('e1', 5) - .1, .3); m.fx(ding(), W('e1', 5) + .35, .3); clank(E('e1', .06), .8); m.fx(whoosh(.5, 200, 2500), E('e1', .1), .5); chirp(E('e1', .2), .28)
m.steps(A('e2', -.2), A('f1', -.2), .2, .55); m.steps(A('e2', -.1), A('f1', -.2), .27, .4); bark(A('e2', .8), .35); wings(A('e2', -.1), A('f1', -.2), .3, .16); m.fx(crowd(1.4), A('e2', -.1), .16)
# landing
toll(A('f1', -.05), .42); toll(A('f1', .65), .25); m.fx(crowd(1.2), W('f1', 3), .14)
m.fx(whoosh(.9, 60, 900), A('f2', -.25), .55); m.fx(thud(), A('f2', .43), .9); m.fx(boom(2.6), A('f2', .43), .5); roar(E('f2', .05), .8, .85)
m.fx(heart(), A('f3', -.05), .5); m.steps(A('f3', .35), A('f3', .9), .22, .4); chirp(A('f3', .9), .3); chirp(E('f3', .3), .3); wings(E('f3', .1), E('f3', 1.3), .35, .2)
for k, n in enumerate((69, 73, 76, 81, 85, 88)): m.fx(bell(n), E('f3', 1.45) + .09 * k, .22)
m.fx(growl(1.4) * .6, E('f3', 1.6), .2)
for k, n in enumerate((76, 78, 81, 83, 85, 88)): m.fx(box(n), A('g1', .1 + .19 * k), .2)
m.fx(crowd(1.6), E('g1', -.35), .2)
wings(A('g2', .4), A('g2', 1.4), .5, .3); m.fx(thud(), A('g2', 1.4), .6); m.fx(growl(1.0), A('g2', 1.55), .7); m.fx(boing(), A('g2', 1.95), .3)
# now
toll(A('h1', -.15), .45); m.fx(crowd(2.4), A('h1', -.2), .3); wings(A('h1', .0), A('h2', -.2), .75, .4); m.fx(whoosh(1.0, 120, 2500), W('h1', 5) - .3, .5)
m.steps(A('h2', -.2), E('h2', .9), .17, .5)
for k in range(5): m.fx(bp(noise(.4), 200, 2500) * np.sin(np.pi * T(.4) / .4), A('h2', -.2 + .526 * k), .6)
chirp(A('h2', .2), .25); chirp(E('h2', .4), .25)
Z = E('h2', .9) + .32; m.fx(coin(), Z, .5); m.fx(bell(88), Z + .05, .3); bark(Z + .5, .5); bark(Z + .72, .4)
m.done()
