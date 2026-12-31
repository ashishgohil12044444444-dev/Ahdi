from score import *
C = A('j4', -.45); O = A('j7', -.6); V = A('j12', -.45); city(0, C, .06); school(0, C, .13); beat('hope', 0, C - .2, .75, 96); F(snd('bikebell'), 1.0, .5); clapping(W('j1', 11), E('j1', .4), .10); steps(A('j2', -.5), A('j2', .3), .2, .3); laugh(E('j3', .08), .35)
roomt(C, O, .02); F(snd('schoolbell', .15, 1.5, fo=.6), C - .6, .09); bed('cool', C, W('j4', 11), .5, 2.8); tense(W('j4', 11), A('j6', -.4), .6, 1, 36); F(paper(.35), W('j4', 12, .2), .5); laugh(E('j6', .08), .5); laugh(E('j6', .9), .35)
roomt(O, V, .022); bed('grand', O, A('j9', -.4), .55, 3.0); ring(O + .05); beat('warm', A('j9', -.4), E('j11', .1), .6, 88); laugh(E('j11', .08), .55); laugh(E('j11', .9), .4)
city(V, D, .05); bed('hope', V, A('j13', -.2), 1.1, 2.8, 1.2); epic(A('j13', -.2), D, .55, 2.6, 'hope')
m.done()
