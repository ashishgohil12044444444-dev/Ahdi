from rbsound import *
m = Mix(); a, e = m.at, m.end; m.eerie('f1'); m.echo('e3')
JB = [(71,1),(71,1),(71,2),(71,1),(71,1),(71,2),(71,1),(74,1),(67,1.5),(69,.5),(71,4)]
SN = [(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(71,3),(72,2),(72,1),(67,3)]
def tune(mel, t0, t1, bpm, inst=box, g=.35, low=0):
    t = t0
    for n, b in mel:
        if t > t1 - .1: break
        m.music(inst(n + 12 + low), t, g, .1); m.music(inst(n + low), t, g * .4, -.2); t += b * 60 / bpm
S4 = a('a3', .75)
tune(JB, .05, S4, 150, box, .4); m.bed('warm', 0, S4, .35)
m.music(drone((28, 40), 2.2), S4, .35); m.fx(boom(), S4, .28); m.fx(sting(), S4 + .02, .1)
m.bed('horror', a('b1', -.2), a('b3', -.1), .7); [m.fx(heart(), t, .3) for t in np.arange(a('b1'), a('b3'), .95)]
tune(SN, a('b3', -.1), a('c1', -.1), 105, box, .36, -5); m.bed('horror', a('b3', -.1), a('c1', -.1), .7)
m.bed('horror', a('c1', -.1), a('d2', -.1), .65); [m.fx(heart(), t, .3) for t in np.arange(a('c3'), a('d2', -.3), .85)]
m.bed('chase', a('d2', -.1), a('d3', -.1), .5); m.bed('sad', a('d3', -.1), e('d3', .5), .9)
m.bed('sad', a('e2', -.1), e('e2', .15), .8); m.music(drone((28, 40), 2.2), a('e3', -.15), .6)
m.music(rise(.8), e('e3', .1), .25); m.fx(boom(), a('f1', -.3), .35); m.music(drone((27, 34, 39), 2.6), a('f1', -.1), .32); m.fx(growl(.8), e('f1', .05), .25)
rp = a('f3', 1.89)
m.fx(zap(.35), a('f2', -.15), .4); [m.fx(heart(), t, .45) for t in np.arange(a('f2'), a('f3', -.1), .62)]; m.music(drone((25, 32), 1.7), a('f2', -.1), .5)
m.bed('hope', a('f3', -.1), a('f4', -.1), .6); m.music(rise(1.2), rp - 1.2, .22)
m.fx(boom(), rp, .65); m.fx(thud(), rp, .6); m.fx(zap(.3), rp, .3); m.fx(bell(47, 1.6), rp, .4); m.fx(bell(52, 1.4), rp + .07, .3); m.fx(creak(.6, 70), rp - .5, .4)
m.bed('chase', a('f4', -.1), a('g1', -.2), .5); m.fx(growl(1.1), a('f4', -.1), .28)
m.bed('sad', a('g1', -.15), a('h1', -.25), 1); tune(SN, a('h1', -.2), a('h2', -.3), 120, box, .4); m.bed('warm', a('h1', -.2), a('h2', -.3), .35)
two = a('h2', .57)
m.music(drone((27, 34), m.D - a('h2', -.3)), a('h2', -.3), .4); m.fx(boom(), two, .3); tune(JB, two + .5, m.D - .9, 74, box, .4, -6)
m.music(rise(1.6, 160, 900), m.D - 1.7, .4); m.fx(growl(1.3), m.D - 1.6, .4); m.fx(sting(), two + .8, .3); [m.fx(heart(), t, .5) for t in np.arange(two + .4, m.D - .6, .6)]
m.air(wind(m.D), 0, .09)
for i in ('a2', 'a2b', 'a2c', 'h1b', 'h1c', 'h1d'): m.fx(pop(), a(i), .3); m.fx(ding(), a(i, .03), .16)
for i in ('b1', 'b1b', 'b1c', 'b1d'): m.fx(whoosh(.25), a(i, -.2), .25)
m.steps(a('b3', .1), a('b3', 1.9), .62, .4, True); m.fx(whoosh(.8, 150, 1500), a('b3', 2.6), .35)
m.fx(whoosh(.3), a('c3', .1), .3); m.fx(ding(), a('c3', .55), .2); m.fx(sting(), a('d1', .7), .14)
m.steps(a('d2'), a('d2', .7), .2, .4); m.fx(thud(), a('d2', .55), .45); m.fx(thud(), a('d2', 1.7), .6); m.fx(bell(45, 1.2), a('d2', 1.7), .28); m.fx(click(), a('d2', 1.8), .5)
for t in np.arange(a('d3', .1), e('d3', .5), .5): m.fx(bell(43, .7), t, .13); m.fx(thud(), t, .3)
m.steps(e('e3', .2), e('e3', .7), .2, .3)
m.steps(a('f4'), a('g1', -.3), .17, .4, True); m.fx(sting(), a('e1', .8), .15)
m.done()
