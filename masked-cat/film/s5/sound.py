from score import *
C2 = A('e2', -.25); E7 = A('e7', -.75); CR = W('e8', 1, .1); BK = W('e8', 8, -.2); SI = W('e10', 9, -.25)
drive(0, C2, .9); race(0, C2, .16); passby(1.4, .38, 0); stadium(0, C2, .16); chant(W('e1', 10, -.3), C2, .35)
school(C2, D, .11, 8); mopS(C2, A('e3', -.4), .16); steps(C2, A('e3', -.4), .42, .3); beat('cool', A('e3', -.45), A('e6', -.35), .5, 88, .6); F(snd('kidslaugh', rate=1.12), E('e3', -.2), .22); F(snd('kidslaugh', rate=1.2), E('e4', -.3), .2)
tense(A('e6', -.35), E7, .55, 1, 36); heartS(A('e6', -.2), E7 + 1.0, .35); hit(E('e7', .05), .5); F(snd('kidslaugh', rate=1.1), E('e7', .35), .25)
race(CR, BK, .15); screech(CR + .25, .34, 1.3); crash(CR + 1.45, .55); bed('sad', E('e7', .1), CR, .8, 2.6); bed('sad', BK, D, 1.0, 3.2, 1.3); steps(A('e10', .1), SI, .34, .35); F(cloth(.4), SI, .25); roomt(SI, D, .03)
m.done()
