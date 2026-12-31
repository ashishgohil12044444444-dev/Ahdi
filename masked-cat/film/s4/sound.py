from score import *
WD = A('d5', -.5); G9 = A('d9', -.5); CL = W('d9', 9, -.15); D12 = A('d12', -.5); ON = E('d12', .05); RC = A('d13', -.15); WN = W('d13', 4, -.1)
ward(0, WD, .05); bed('sad', 0, WD, .9, 3.0); hit(W('d3', 0, -.05), .4); heartS(E('d3', -.1), A('d4', 1.2), .35, .9); F(coin(), W('d4', 1, .1), .10); paperS(W('d4', 1), .25, 0)
ward(WD, G9, .13); bed('sad', WD, G9, .9, 3.4, 1.3)
roomt(G9, RC, .03); tense(G9, A('d10', -.4), .55, 0, 33); steps(G9 + .2, G9 + 1.6, .5, .35); F(cloth(.9), CL + .2, .7); F(cloth(.6), CL + .7, .5); hit(CL + 1.1, .4); bed('sad', A('d10', -.4), D12, .9, 3.0, 1.2); F(drag(.7), W('d10', 1), .15); paperS(W('d10', 6), .2, 1)
tense(D12, ON, 1.0, 1, 33); riser(ON - 1.6, ON + .75, .25); swish(ON + .3, .3, .6); hit(ON + .8, 1.0); F(snd('engine', 0, 2.8), ON + .9, .35)
drive(RC, D, 1.0); race(RC, WN, .17); passby(RC + 1.0, .4, 1); stadium(RC, D, .14); roar(WN, .45); party(WN + .1, .4)
m.done()
