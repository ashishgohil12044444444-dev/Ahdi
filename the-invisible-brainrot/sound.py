from rbsound import *
m = Mix(); a, e = m.at, m.end
W = json.load(open('data/words.json')); wd = lambda i, k: [w for w in W if m.J['lines'][w['line']]['id'] == i][k]['s']
PR = [(48, (64, 67, 72)), (45, (64, 69, 72)), (41, (65, 69, 72)), (43, (62, 67, 71))]
HOOK = [(79, 0), (76, 1), (72, 1.5), (74, 2.5), (76, 3), (81, 4), (79, 5), (76, 5.5), (72, 7), (77, 8), (76, 9), (74, 9.5), (72, 10.5), (74, 11), (74, 12), (71, 13), (67, 13.5), (71, 14.5), (74, 15)]
def groove(t0, t1, bpm=126, g=1, mel=1):                       # ukulele, bass, clap and a whistled hook
    q = 60 / bpm; n = int((t1 - t0) / q)
    for i in range(n):
        t = t0 + i * q; b, c = PR[i // 4 % 4]
        m.music(bass(b if i % 2 == 0 else b + 7, q * .9), t, .45 * g); m.music(kick(), t, .34 * g) if i % 2 == 0 else m.music(clap(), t, .17 * g)
        for k, off in enumerate((0, .5, .75)):
            for j, x in enumerate(c): m.music(pluck(x, .35), t + off * q + j * .012, (.2, .26, .14)[k] * g, .25 * (-1) ** k)
        m.music(hat(), t + q / 2, .25 * g)
    if mel:
        for r in range(int(n / 16) + 1):
            for x, b in HOOK:
                t = t0 + (r * 16 + b) * q
                if t < t1 - .15: m.music(box(x, 1), t, .2 * g, -.1)
def stop(t): m.fx(zap(.12), t, .12); m.fx(whoosh(.35, 200, 2500)[::-1], t, .3)      # the music cuts out
groove(.02, a('b1', -.15)); stop(a('b1', -.15))
groove(a('b2', -.1), e('b2', .1), mel=0, g=.7); groove(a('b3', -.05), e('d4', -.42)); stop(a('d4', -.05))
RP = a('e1', 1.08)
m.music(rise(.9, 200, 1200), RP - .95, .15); m.fx(fire(1.1), RP - 1, .15); m.fx(boom(), RP, .75); m.fx(thud(), RP, .7); m.music(drone((36, 43), 2.4), RP, .3)
m.bed('chase', a('e2', -.2), a('e3', -.25), .3); m.fx(growl(.6), a('e2', -.2), .15)
[m.music(box(x), a('e3', -.15) + i * .3, .3, .2 * (-1) ** i) for i, x in enumerate((72, 76, 79, 84, 79, 76))]; m.bed('warm', a('e3', -.2), a('f1', -.15), .7)
for i in range(4): m.fx(pop(), a('e3') + i * .34, .2, .3 * (-1) ** i)
stop(a('f1', -.15)); m.fx(boing(.4), a('f1', -.05), .16)
cr = lambda: sum(np.pad(np.sin(2 * np.pi * 4300 * T(.03)) * np.sin(np.pi * T(.03) / .03), (int(k * .045 * R), int((3 - k) * .045 * R))) for k in range(4))
for i in range(3): m.fx(cr(), e('f1', .4) + i * .42, .2, .4)
m.fx(boom(), a('f2', -.1), .25); m.fx(creak(.4, 90), a('f2', -.1), .3)
groove(a('f3', -.1), a('g2', -.2), 172, 1.0); m.steps(a('g1', -.1), a('g2', -.25), .14, .35); [m.fx(thud(), t, .35) for t in np.arange(a('g1'), a('g2', -.3), .45)]; m.fx(crowd(1.7), a('g1', -.1), .4)
stop(a('g2', -.15)); m.bed('sad', a('g2', -.1), a('g3', .1), .8)
B = e('g3', .12); m.fx(whoosh(.5, 300, 1500), a('g3', .3), .2); [m.music(bell(x), a('g3', .3) + i * .13, .14) for i, x in enumerate((72, 74, 78, 80, 84))]
def crunch(t): [m.fx(bp(noise(.09), 700, 5200) * np.exp(-T(.09) * 45), t + d, g) for d, g in ((0, .9), (.05, .6), (.1, .7), (.2, .35), (.27, .3))]
crunch(B); m.fx(sting((72, 78), .7), B + .3, .1); m.fx(boing(.5), a('g5', -.3), .3); m.fx(ding(), a('g5', -.05), .25)
crunch(e('g5', .35)); groove(e('g5', .45), m.D - .15, 126, 1.1); m.fx(ding(), e('g5', .9), .3)
# effects on the jokes
m.fx(boing(.35), wd('a1', 3) - .05, .22); m.fx(pop(), wd('a1', 3), .4); m.fx(pop(), wd('a1', 5), .4); m.fx(pop(), .35, .4)
s = wd('a2', 5) - .02; m.fx(whoosh(.3), s - .3, .35); m.fx(thud(), s, .8); m.fx(knock(), s + .02, .2)
for i in ('a3', 'b2', 'c2', 'c3', 'c4', 'd2', 'd3', 'f3'): m.fx(whoosh(.22, 400, 4500), a(i, -.14), .3)
m.fx(ding(), a('b3', -.02), .3); m.fx(boing(), a('c1', .1), .3); m.fx(thud(), a('c1', .45), .4)
for i in range(6): m.fx(coin(), a('c4', .02) + i * .16, .2, .4 * (-1) ** i)
m.fx(ding(), e('c4', .1), .3); m.fx(crowd(1.8), a('d1'), .14); [m.fx(pop(), wd('d1', 2) + x, .3) for x in (0, .12, .24, .3, .35)]
m.fx(click(), a('d4', -.04), .9); m.fx(boing(.5), a('d4', .02), .35)
m.air(wind(m.D), 0, .02); m.done()
