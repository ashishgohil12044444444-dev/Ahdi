from rbsound import *
m = Mix(); a, e = m.at, m.end; m.eerie('d3'); m.echo('e4', 'g4')
JB = [(71,1),(71,1),(71,2),(71,1),(71,1),(71,2),(71,1),(74,1),(67,1.5),(69,.5),(71,4)]
WW = [(62,1),(67,1),(67,.5),(69,.5),(67,.5),(66,.5),(64,1),(64,1),(64,1),(69,1),(69,.5),(71,.5),(69,.5),(67,.5),(66,1),(62,1)]
W = json.load(open('data/words.json')); wd = lambda i, k: [w for w in W if m.J['lines'][w['line']]['id'] == i][k]['s']
def tune(mel, t0, t1, bpm, inst=box, g=.35, low=0):
    t = t0
    for n, b in mel:
        if t > t1 - .1: break
        m.music(inst(n + 12 + low), t, g, .1); m.music(inst(n + low), t, g * .4, -.2); t += b * 60 / bpm
def wake(t, g=.3): m.fx(creak(.5, 80), t, g); m.fx(growl(.7), t + .15, g * .9); m.music(drone((27, 34), 1.3), t, .4)
tune(WW, .05, a('a2', .7), 170, bell, .3); m.bed('warm', 0, a('a2', -.1), .4); wake(a('a2', .95), .2)
m.bed('funny', a('b1', -.1), e('b2', .05), .6); wake(e('b2', .08), .4); m.fx(sting(), e('b2', .2), .2)
m.bed('sad', a('b3', -.1), a('b4', -.1), .8); m.bed('horror', a('b4', -.1), a('c1', -.1), .7)
hat = wd('b4', 5) - .1; m.fx(pop(), hat, .5); wake(hat + .5, .28)
m.bed('funny', a('c1', -.1), e('c2'), .5); m.steps(a('c1'), e('c1'), .2, .35); m.fx(drag(1.0), a('c1'), .22)
wake(e('c2', .02), .45); m.fx(sting(), e('c2', .25), .28); m.fx(boom(), e('c2', .68), .45)
m.bed('horror', a('c3', -.1), a('d1', -.1), .7); m.fx(pop(), wd('c3', 4), .5); m.fx(ding(), wd('c3', 4) + .03, .2)
m.bed('horror', a('d1', -.1), a('d3', -.4), .7); m.fx(crowd(1.4), a('d1', .1), .12)
for i, t in enumerate(np.arange(a('d2', -.05), a('d3', -.45), .449)): m.fx(thud(), t, .2 + .08 * i)
[m.fx(heart(), t, .4) for t in np.arange(a('d3', -.4), a('e2'), .72)]; m.music(drone((25, 32), 2.4), a('d3', -.4), .4); m.fx(growl(.8), e('d3', .1), .35)
m.bed('horror', a('e1', -.1), a('e2', -.1), .55); m.music(drone((33, 40), a('e4') - a('e2')), a('e2', -.1), .4); m.fx(drag(.7), a('e2', .6), .15)
rv = wd('e4', 2); m.fx(whoosh(.35, 400, 5000), rv, .35); m.fx(bell(76, 2.4), rv + .15, .4); m.fx(bell(71, 2.6), rv + .15, .3); m.bed('sad', rv + .1, a('f1', -.15), 1)
P = a('f1', 1.0); m.music(rise(1.1), P - 1.1, .28); m.fx(creak(.6, 140), P - .7, .25); m.fx(boom(), P, .7); m.fx(whoosh(.8, 300, 6000), P, .5); [m.music(bell(n), P + .05 + i * .05, .25, (i - 3) * .15) for i, n in enumerate((60, 64, 67, 72, 76, 79))]
m.bed('hope', P + .1, a('f3', -.1), .7)
for t in (a('f2', .05), wd('f2', 4) - .12): m.fx(whoosh(.4), t, .35); m.fx(thud(), t + .55, .55)
m.fx(pop(), a('f3', .6), .4); m.fx(ding(), a('f3', .65), .2); m.bed('sad', a('f3', -.1), a('g1', -.2), 1)
tune(JB, a('g1', -.15), a('g2', -.15), 190, bell, .34); m.bed('hope', a('g1', -.15), a('g2', -.15), .5); m.fx(crowd(1.8), a('g1'), .22)
g2 = a('g2', -.15); m.bed('horror', g2, a('g3', -.35), .7); m.fx(drag(1.3), g2, .4); m.fx(whoosh(.7, 200, 2500), g2 + 1.35, .5); m.fx(whoosh(.4, 300, 4000), g2 + 1.9, .5); m.fx(thud(), g2 + 2.3, .6); m.fx(sting(), g2 + 1.7, .2)
tune(WW, a('g3', -.3), a('g4', -.1), 88, box, .4, -3); m.music(drone((28, 35), m.D - a('g3', -.3)), a('g3', -.3), .32); m.steps(a('g3'), e('g3'), .28, .2)
E4 = e('g4', .35); m.fx(whoosh(.5, 200, 3000), E4, .4); m.fx(bell(64, 2.2), E4 + .3, .5); m.fx(bell(58, 2.2), E4 + .3, .4); m.fx(boom(), E4 + .35, .5); [m.fx(heart(), t, .45) for t in np.arange(e('g4', .05), m.D - .4, .55)]
m.air(wind(m.D), 0, .08)
m.done()
