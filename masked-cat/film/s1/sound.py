from score import *
P4 = A('a4', -.2); G = A('a8', -.55); O = A('a9', -1.35); C1 = W('a9', 3, -.12); C2 = W('a10', 6, -.2); HO = A('a11', -.3); LN = E('a6', -.6)
drive(0, G, .9); race(0, P4, .15); passby(1.5, .4, 0); passby(A('a3', .4), .4, 1); nitro(A('a3', -.1), 2.4, .35); stadium(0, G, .12); stadium(P4, G, .16); race(A('a6', -.25), A('a7', -.4), .16); passby(LN, .5, 2); roar(LN, .5); party(LN + .3, .5); hit(LN, .5); F(snd('cararrive', .8, 1.8, fi=.2, fo=.5), G - .1, .10)
tense(G, O, .8, 1, 33); steps(G + .1, G + (O - G) * .5, .36, .4); roomt(G, C1, .03); swish(O + .15, .2, .8); hit(O + .3, .5); bed('warm', O + .3, HO, .8, 2.6); F(cloth(.4), O + .9, .3)
school(C1, A('a10', -.25), .08, 6); mopS(C1, A('a10', -.25), .16); race(A('a10', -.25), C2, .16); drive(A('a10', -.25), C2, .7); passby(A('a10', .4), .35, 1); mopS(C2, HO, .16, .8); school(C2, HO, .10, 14); steps(C2, HO, .4, .2)
bed('hope', HO, D, .9, 2.8); roomt(HO, D, .02); hit(W('a11', 9, -.1), .25)
m.done()
