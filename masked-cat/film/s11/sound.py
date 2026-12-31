from score import *
T1 = W('j1', 3, -.1); HI = W('j2', 5, -.1); FA = A('j3', -.5); J6 = A('j6', -.3); J7 = A('j7', -.9); SL = A('j9', -.75); J10 = A('j10', -.35); CL = E('j10', .1); J11 = A('j11', -.3); J13 = A('j13', -.45); FB = W('j13', 9, -.15); J14 = A('j14', -.45)
drive(0, HI, 1.0, 150, 'fight'); race(0, HI, .17); riser(T1, A('j2', .1), .3); screech(A('j2', -.1), .4, 1.6); crash(HI + .02, 1.1); hit(HI + .02, 1.0); F(snd('shocked'), HI + .4, .5); [F(metal(.6, rg.uniform(300, 800)), HI + rg.uniform(.4, 1.8), .16, rg.uniform(-.7, .7)) for _ in range(9)]; stadium(0, J7, .12)
tense(HI + .3, J7, .8, 1, 33); F(snd('shocked', rate=.92), FA + .3, .45); F(thud(), FA + 1.35, .7); m.music(drone((36, 43), 3, 300), FA + 1.3, .4); engine(J6, W('j6', 10), .2, 110, 220, 1.6); engine(J6, W('j6', 10), .15, 100, 200, 1.3, 5, .4); engine(W('j6', 10), J7, .12, 120, 160, 3)
heartS(J7, SL + .1, .65, .95); m.music(drone((38, 45, 50), SL - J7, 380, 1.0), J7, .35); bed('hope', W('j7', 1, -.2), A('j8', -.3), .8, 2.4); riser(A('j8', -.1), SL + .1, .35)
screech(SL + .1, .55, 2.6); epic(SL, J10, 1.0, 2.0); roar(SL + .8, .4); hit(SL + .1, .9); epic(J10, CL, .8, 2.0); screech(J10 + .3, .38, 2.0, .88); engine(J10, J10 + 1.8, .16, 200, 60, 2.0); hit(J10 + 2.0, .5)
steps(CL + .1, CL + 1.35, .17, .6); F(thud(), CL + 1.4, .4); emo(6, CL, J13, .30, .8, 1.2); bed('sad', J13, D, 1.1, 3.4, 1.5); swish(FB - .1, .25, .5); hit(E('j14', -.35), .3); heartS(J14 - .2, J14 + 1.6, .3, .85); m.air(lp(noise(D - CL), 300) * .5, CL, .03)
m.done()
