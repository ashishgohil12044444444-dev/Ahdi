from rbsound import *
m = Mix(); a, e = m.at, m.end; m.eerie('a2', 'f3')
def sleigh(g=1): t = T(.16); return g * (hp(noise(.16), 6500) * np.exp(-t * 26) * .55 + sum(np.sin(2 * np.pi * f * t) * np.exp(-t * 30) for f in (5210, 6130, 7480)) * .09)
def carol(mel, ch, t0, t1, bpm, inst=bell, g=.3, beat=1):
    q = 60 / bpm; t = t0
    for n, b in mel:
        if t > t1 - .15: break
        m.music(inst(n + 12), t, g, .12); m.music(inst(n), t, g * .45, -.25); t += b * q
    for i in range(int((t1 - t0) / q)):
        tt = t0 + i * q; b, c = ch[i // 4 % len(ch)]
        if tt > t1 - .1: break
        m.music(sleigh(), tt, .35, .3)
        if beat: m.music(bass(b + 12 if i % 2 == 0 else b + 19, q), tt, .5); m.music(kick(), tt, .35) if i % 2 == 0 else (m.music(clap(), tt, .12), [m.music(pluck(n), tt, .22) for n in c])
        elif i % 4 == 0: m.music(strings(c, 4 * q, 1200, .3, .3), tt, .4)
JB = [(71,1),(71,1),(71,2),(71,1),(71,1),(71,2),(71,1),(74,1),(67,1.5),(69,.5),(71,4)]; G = [(43,(59,62,67)),(43,(59,62,67)),(48,(60,64,67)),(43,(59,62,67))]
carol(JB, G, .05, a('a2', -.15), 184)
m.music(drone((28, 40), 2.6), a('a2', -.15), .5); m.fx(boom(), a('a2', -.12), .4)
carol(JB, G, a('b1', -.1), a('b3', -.1), 184)
m.bed('funny', a('b3', -.1), a('c1', -.2), .7)
m.bed('sad', a('c1', -.15), a('c3', -.2), .9)
SN = [(67,1.5),(69,.5),(67,1),(64,3),(67,1.5),(69,.5),(67,1),(64,3),(74,2),(74,1),(71,3),(72,2),(72,1),(67,3)]
m.bed('hope', a('c3', -.1), a('d1', -.1), .5)
m.bed('sad', a('d1', -.05), a('e1', -.35), .9)
m.bed('chase', a('e1', -.3), a('e2', -.1), .65)
carol(SN, [(48,(60,64,67))], a('e3', -.1), a('f2', -.2), 150, box, .42, 0)
m.music(rise(1.1), a('f2', -.1), .2); L = a('f2', 1.26)
m.fx(boom(), L, .6); m.fx(bp(noise(1.4), 700, 6000) * np.exp(-T(1.4) * 3), L, .3); m.fx(growl(1.0), a('f2', .05), .18)
m.bed('hope', L + .3, a('g1', -.2), .7)
m.bed('sad', a('g1', -.15), e('g2', .1), .9)
carol(SN, [(48,(60,64,67))], e('g2', .15), a('h1', -.2), 170, box, .4, 0)
WW = [(62,1),(67,1),(67,.5),(69,.5),(67,.5),(66,.5),(64,1),(64,1),(64,1),(69,1),(69,.5),(71,.5),(69,.5),(67,.5),(66,1),(62,1),(62,1),(71,1),(71,.5),(72,.5),(71,.5),(69,.5),(67,1),(64,1)]
carol(WW, [(43,(59,62,67)),(48,(60,64,67)),(45,(61,64,69)),(50,(57,62,66))], a('h1', -.2), m.D - .7, 200, bell, .24)
for i, n in enumerate((67, 71, 74, 79, 83, 86)): m.music(bell(n), m.D - .95 + i * .04, .25, (i - 3) * .15)
m.air(wind(m.D), 0, .05)
# effects
m.fx(whoosh(1.1, 150, 1800), 0, .3); m.fx(crowd(2.2), a('b1'), .25)
for i in range(5): m.fx(coin(), a('b1', 1.6) + i * .22, .16, (-1) ** i * .4)
m.fx(boing(), a('b2', .75), .25); m.fx(crowd(1.2), e('b3', -.3), .4)
m.steps(a('c1', -.1), a('c1', 1.2), .3, .3, True); m.fx(sting(), a('c1', 1.45), .16)
m.fx(knock(), a('c3', -.35), .5); m.fx(coin(), a('c3', 1.85), .3); m.fx(ding(), a('c3', 2.5), .25)
m.fx(sting(), a('d1', .9), .2); m.fx(coin(), a('d2', .1), .25); m.steps(a('d2', 1.0), a('e1', -.4), .3, .3, True)
m.steps(a('e1', -.3), a('e1', 1.0), .17, .4, True); m.fx(thud(), a('e1', 1.55), .5); m.fx(coin(), a('e1', 1.6), .25)
m.fx(creak(), a('f1', -.55), .35); m.steps(a('f1'), e('f1'), .36, .3, True)
m.fx(ding(), a('f3', .55), .35); m.fx(whoosh(.4), e('g2', .15), .4); m.fx(pop(), e('g2', .62), .5); m.fx(ding(), e('g2', .7), .25)
for i in range(4): m.fx(boom(.8), a('h2', .95) + i * .5, .13, (i - 2) * .3); m.fx(hp(noise(.8), 3000) * np.exp(-T(.8) * 4) * (rg.random(int(R * .8)) > .9), a('h2', 1.05) + i * .5, .35, (i - 2) * .3)
m.done()
