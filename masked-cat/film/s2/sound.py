from score import *
SO = W('b7', 3, -.1); R1 = W('b8', 4, -.15); R2 = E('b8', -.95); B9 = A('b9', -.25); N1 = A('b13', -.45)
roomt(0, D, .02); beat('warm', 0, SO, .62, 96, .55); steps(A('b2', -.3), A('b2', .4), .2, .4); F(cloth(.3), A('b2', .4), .2); swish(W('b1', 5, -.2), .15, .4)
F(cloth(.3), SO + .4, .3); F(thud(), SO + .72, .6); F(bp(noise(.35), 500, 3600) * np.exp(-T(.35) * 9), SO + .74, .5); F(snd('kidslaugh', rate=1.1), SO + 1.0, .10); beat('warm', A('b8', -.1), R1, .55, 96, .5)
race(R1, R2, .16); drive(R1, R2, .7); passby(R1 + .8, .3, 0); roomt(R2, B9, .03); F(bp(noise(1.0), 120, 420) * np.sin(np.pi * T(1.0)) ** 2 * (1 + .6 * np.sin(2 * np.pi * 24 * T(1.0))), R2 + .1, .3)
bed('warm', B9, N1, .8, 2.8); steps(W('b9', 10), W('b9', 10) + .8, .4, .25); F(click(), N1 + .02, .5); bed('hope', N1, D, .7, 3.2, 1.2, .7); F(cloth(.3), W('b15', 3, -.2), .2)
m.done()
