from score import *
CR = A('a9', -.72); ST = A('a11', 1.2)
track('luxury', 0, 0, E('a4', .45), 1.0, .02, .3); hit(.05, .5); city(0, E('a1', .3)); fountain(0, W('a1', 5)); steps(W('a1', 5), W('a1', 5) + 2.3, .4, .22); swish(A('a2', -.25)); swish(A('a3', -.25)); F(whoosh(1.8, 90, 1100), A('a3', -.2), .5); swish(A('a4', -.25)); car(A('a4', -.1), 1.6, .10)
beat('cool', E('a4', .45), A('a9', -1.75), .8, 94); beat('cool', A('a9', -1.75), CR, .75, 94)
city(E('a4', .4), D, .05); school(E('a4', .4), CR, .09); F(snd('bikebell'), E('a4', .7), .5); F(snd('bikebell'), A('a9', -1.5), .55)
car(A('a6', -.2), 2.6, .22, -.4); car(W('a6', 6, -.2), 1.8, .28, -.3); door(W('a6', 6, 1.4), .35); door(W('a6', 11, -.1), .4); steps(W('a6', 11), W('a6', 11) + 1.6, .4, .2)
swish(W('a7', 3, -.15), .12); swish(W('a7', 5, -.15), .12); swish(W('a7', 8, -.15), .12)
F(snd('horn', 0, .9), CR - .55, .3); F(thud(), CR, 1.3); F(boom(.7), CR, .5); F(hp(noise(.4), 2200) * np.exp(-T(.4) * 9), CR + .02, .25); F(thud(), CR + .62, .8); F(bp(noise(.35), 900, 5000) * np.exp(-T(.35) * 8), CR + .24, .3); F(snd('shocked'), CR + .1, .4)
school(CR + .2, E('a10', .5), .11, 24); laugh(E('a9', .05), .22); steps(E('a10', .5), E('a10', 2.6), .36, .2)
tense(A('a11', -.1), A('a13', -.2), .9); car(A('a11', -.25), 2.6, .34); F(bp(np.sin(2 * np.pi * np.cumsum(1300 - 500 * T(.5) / .5) / R) + .9 * noise(.5), 800, 2400) * ends(T(.5), .03, .3), ST - .25, .14); [door(E('a11', .05 + i * .14), .55, (i - 1) * .6) for i in range(3)]
F(zap(.10), A('a12', -.12), .14); F(zap(.08), E('a12', .02), .12); steps(E('a12', .1), E('a12', .7), .12, .4); m.telephone('a12') if False else None
bed('hope', E('a13', .2), D, .8, 2.6); steps(E('a13', .3), D - 1, .4, .18); school(E('a13'), D, .08, 40); F(snd('schoolbell', .15, 2.4, fo=.9), E('a13', .3), .13)
m.done()
