from score import *
B = A('l3', -.55); G5 = A('l5', -.45); L6 = A('l6', -1.15); L8 = A('l8', -.6); MO = A('l10', -.5); CR = W('l10', 6, -.15); WL = A('l12', -.6); PI_ = W('l12', 9, -.2); HU = A('l14', -.7)
ward(0, B, .0); roomt(0, D, .02); [F(click(), t, .28) for t in np.arange(.2, W('l1', 5), .5)]; bed('sad', 0, A('l2', -.5), .8, 3.0); mopS(W('l1', 5), A('l2', -.6), .16, .7); bed('hope', A('l2', -.5), B, 1.0, 2.8); F(cloth(.3), W('l2', 5, .5), .2)
ward(B, MO, .10); bed('warm', B, G5, .75, 2.8); F(snd('kidslaugh', rate=1.12), E('l4', .15), .14); bed('hope', G5, L6, .8, 2.8); paperS(W('l5', 5, .4), .4, 0); F(bell(84, 2.0), W('l5', 5, 1.0), .05)
emo(38, L6, L8, .33, .8, 1.4); F(cloth(.3), L6 + .3, .2); beat('warm', L8, MO, .6, 100, .6); steps(A('l9', -.35), A('l9', .3), .17, .5)
F(snd('schoolbell', 0, 2.0, fo=.8), MO, .10); school(MO, WL, .12, 5); mopS(MO, WL, .15, .6); mopS(MO + .3, WL, .10, .75); beat('hope', MO, WL, .8, 112, .9); hit(CR, .3)
m.air(birds(D - WL), WL, .05); emo(70, WL, D, .36, 1.0, 3.5); F(knock(), PI_ + .1, .12); swish(PI_, .15, .4); steps(HU + .2, HU + 1.1, .18, .35); F(cloth(.4), HU + 1.15, .3); hit(E('l14', .5), .35)
m.done()
