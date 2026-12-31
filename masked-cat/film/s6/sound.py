from score import *
F3 = A('f3', -.25); F4 = A('f4', -.35); F5 = A('f5', -.3); PZ = W('f5', 10, -.15); J = A('f6', -.35); EN = E('f11', -.6)
stadium(0, J, .14); drive(0, F3, .75, 126, 'fight'); hit(.1, .6); roar(E('f1', -.2), .3); roar(E('f2', -.1), .22, 3)
drive(F3, F4, .85); race(F3, W('f3', 6, -.1), .16); passby(F3 + 1.1, .35, 1); party(W('f3', 6), .3); tense(F4, F5, 1.0, 1, 33); hit(E('f4', -.1), .7); F(snd('shocked'), E('f4'), .25)
epic(F5, J, .75, 2.2); hit(PZ + .05, .8); party(PZ + .1, .4); roar(PZ + .2, .35)
roomt(J, D, .03); bed('hope', J, A('f7', -.35), .7, 2.8); tense(A('f7', -.35), A('f8', -.25), .55, 0, 33); bed('warm', A('f8', -.25), A('f9', -.35), .6, 2.6); bed('sad', A('f9', -.35), A('f11', -.6), 1.0, 3.0, 1.2); F(thud(), A('f10', .3), .3)
drive(A('f11', -.55), D, .8, 126, 'fight'); swish(EN + .2, .3, .6); hit(EN + .75, 1.0)
m.done()
