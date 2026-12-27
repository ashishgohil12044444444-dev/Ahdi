from score import *
G2 = A('g2', -.4); G3 = A('g3', -.45); FI = W('g5', 7, -.2); G8 = A('g8', -.4); G9 = A('g9', -.7); G10 = A('g10', -.35)
roomt(0, D, .025); beat('warm', 0, W('g1', 9, -.2), .5, 92, .5); F(drag(.8), .3, .2); steps(.1, 1.4, .4, .35); paperS(1.5, .4, 0); paperS(2.3, .35, 1); m.music(drone((45, 52), G3 - W('g1', 9), 420, .8), W('g1', 9), .3); hit(W('g1', 9), .35); paperS(W('g1', 11), .35, 2); paperS(G3 + .1, .45, 0)
bed('sad', G3, G8, .95, 3.4, 1.5); bed('hope', G2, G3, .4, 2.0)
F(snd('kidslaugh', rate=1.1), W('g3', 15), .08); mopS(W('g4', 8), W('g4', 12), .12); school(W('g4', 8), A('g5', -.35), .08, 12); ring(FI, .06, 1); F(knock(), FI + .6, .08); F(cloth(.25), W('g5', 15), .15); F(drag(.5), W('g6', 8), .12)
bed('sad', G8, G9, .7, 3.6, 1.6, .6); heartS(E('g8', -.2), G9 + .8, .25, .85); bed('hope', G9, D, 1.05, 3.2, 1.4); chalkS(W('g9', 6), W('g9', 6) + 1.3, .05); chalkS(G10, G10 + 3, .03); mopS(W('g10', 13), W('g10', 15), .12); paperS(W('g10', 23), .4, 1)
m.done()
