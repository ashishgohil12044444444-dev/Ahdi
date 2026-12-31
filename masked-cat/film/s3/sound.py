from score import *
OLD = A('c2', -.35); RN = A('c4', -.5); RT = W('c4', 7, -.35); C5 = A('c5', -.5); C8 = A('c8', -.4); S9 = A('c9', -.45); FL = W('c9', 5, -.1)
bed('sad', 0, OLD, .8, 2.8); roomt(0, D, .02); swish(OLD, .25, .8); bed('hope', OLD, RN, 1.0, 2.8); F(snd('kidslaugh', rate=1.05), OLD + .3, .12); F(snd('engine', 0, 2.6), OLD + .4, .10)
rainS(RN, C5 + .3, .30); F(thunder(3.5), RN + .9, .5); F(thunder(3.0), RT + 1.1, .4); engine(RN, RT, .12, 70, 130, 2.6); engine(RT, C5 - .6, .07, 90, 60, 6); tense(RN, C5, .8, 0, 31)
rainS(C5, C8, .06); bed('sad', C5, C8, 1.0, 3.2, 1.3); F(cloth(.35), W('c5', 9), .25)
bed('sad', C8, S9, .7, 3.0); mopS(W('c8', 6), W('c8', 13), .15); school(W('c8', 6), S9, .08); paperS(A('c8', .3), .2, 1)
school(S9, FL, .10, 20); steps(S9, FL, .36, .3); [F(thud(), FL + .02 + i * .11, .45 - i * .05) for i in range(5)]; hit(FL + .5, .8); m.music(drone((33, 40), D - FL, 300), FL + .1, .5); heartS(FL + .7, D, .5, .9); steps(E('c9', -.9), E('c9', -.1), .2, .5); F(knock(), E('c9', -.6), .15)
m.done()
