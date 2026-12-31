from score import *
L = A('f4', -.25); C5 = A('f5', -.7); TR = A('f8', -.5); roomt(0, L, .02); beat('hope', 0, L, .65, 92); F(snd('schoolbell', .15, 1.4, fo=.6), 0, .08)
beat('hope', L, W('f4', 13), .85, 98); [F(bp(noise(.05), 1500, 5000) * np.exp(-T(.05) * 90), t, .3, .2) for t in np.arange(W('f4', 5), W('f4', 9), .42)]; F(snd('servo'), W('f4', 7), .16); roomt(L, C5, .03); bed('sad', W('f4', 13), C5, .85, 2.8); [F(zap(.05), t, .10) for t in (W('f4', 13, .5), W('f4', 13, 1.3), W('f4', 17))]
bed('grand', C5, TR, .6, 3.0); roomt(C5, TR, .025); ring(C5 + .1); F(zap(.05), A('f6', -.3), .08)
city(TR, D, .06); school(TR, D, .13); car(TR, 3.0, .36, -.3); epic(TR + .3, A('f9', -.3), .6, 2.4, 'hope'); door(W('f8', 7, -.3), .4); F(thud(), W('f8', 7), .6); F(paper(), W('f8', 13), .35)
bed('warm', A('f9', -.3), A('f10', -.25), .8, 2.6); epic(A('f10', -.25), W('f10', 8, -.25), .55, 2.2, 'hope'); F(snd('shocked'), A('f10', -.3), .3); clapping(A('f10', -.2), W('f10', 8), .09); bed('hope', W('f10', 8, -.25), D, .9, 2.4)
m.done()
