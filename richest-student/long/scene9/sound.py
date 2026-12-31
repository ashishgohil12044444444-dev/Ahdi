from score import *
P = A('i7', -.7); roomt(0, P, .025); tense(0, A('i2', -.4), .75, 1, 34); bed('hope', A('i2', -.4), A('i3', -.3), .95, 2.8); tense(A('i3', -.3), A('i5', -.5), .85, 1, 33); F(paper(.35), A('i3', -.1), .5); F(paper(), W('i3', 5), .4); hit(W('i3', 7), .5); F(snd('shocked'), W('i3', 9), .25)
door(W('i3', 14, -.3), .35); steps(W('i3', 14), E('i3', .2), .42, .5); F(snd('shocked'), A('i4', -.5), .22); epic(A('i5', -.5), P - .15, .6, 2.8); steps(W('i6', 10), W('i6', 10) + 1.6, .2, .4)
city(P, D, .06); epic(P, W('i7', 9), .5, 2.4, 'hope'); clapping(P + .2, W('i7', 9), .08); bed('hope', W('i7', 9), A('i8', -.5), 1.1, 2.6); steps(W('i7', 9), W('i7', 9) + 1.0, .24, .3); bed('warm', A('i8', -.5), D, 1.05, 2.8, 1.2)
m.done()
