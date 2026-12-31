from score import *
J = A('h2', -.35); K = W('h2', 11, .35); C4 = W('h4', 4, -.1); IN = A('h5', -.6); school(0, C4, .16); beat('hope', 0, J, .85, 100); clapping(W('h1', 11), E('h1', .3), .12); F(snd('servo'), W('h1', 6), .14); F(snd('servo'), W('h1', 9), .10)
tense(J, K, .9, 1, 34); steps(W('h2', 4), W('h2', 4) + 2.0, .4, .2); F(click(), W('h2', 11, .5), .5); F(snd('poweroff'), K + .05, .6); F(snd('shocked'), E('h2', .4), .3)
bed('sad', A('h3', -.1), C4, .9, 2.8); epic(C4, IN, .62, 2.2); city(C4, IN, .05); car(C4, 3.4, .28, -.5); car(C4 + .8, 3.2, .22, .1); car(C4 + 1.7, 3.0, .2, .3); [door(E('h4', -.6 + i * .13), .45, (i % 3 - 1) * .7) for i in range(6)]; steps(E('h4', .1), IN, .34, .5); steps(E('h4', .2), IN, .34, .4)
S = A('h8', -.35); roomt(IN, D, .025); school(IN, S, .10, 24); tense(IN, S, .7, 1, 36); steps(IN, IN + 1.6, .4, .4); laugh(A('h7', -.2), .18)
Q9 = A('h9', -.45); tense(S, Q9, 1.0, 0, 33); steps(S, Q9, .5, .8); [m.music(rb.kick(.5), t, .6) for t in np.arange(S, Q9, 1.0)]; bed('grand', Q9, E('h9', .1), .7, 3.0, .7)
Z = E('h9', .12); hit(Z, 1.0); F(snd('shocked'), Z + .02, .5); F(thud(), A('h10', 1.35), .4); m.music(drone((38, 45), A('h11', -.5) - Z, 260), Z, .22); bed('hope', A('h11', -.5), D, .85, 3.0)
m.done()
