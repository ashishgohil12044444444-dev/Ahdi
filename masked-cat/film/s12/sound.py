from score import *
K2 = A('k2', -.4); K3 = A('k3', -.2); K5 = A('k5', -.35); K7 = A('k7', -.7); OF = A('k8', -.55); K9 = A('k9', -1.0); CP = W('k10', 3, -.1); K11 = A('k11', -.45); K12 = A('k12', -.3); K13 = A('k13', -.5); PT = A('k14', -.3); FT = A('k15', -.6); LN = W('k15', 5); WN = W('k15', 7, -.15)
stadium(0, K2, .13); steps(0, 1.5, .3, .4); tense(0, K2, .7, 1, 33); roomt(K2, CP, .035); m.music(drone((33, 40), K3 - K2, 280), K2, .4); heartS(K2 + .5, K3, .4, .9); hit(K3 + .2, .7); F(snd('shocked'), K3 + .5, .25)
bed('sad', K3 + .4, K5, .7, 3.0); emo(22, K5, K9, .30, 1.0, 1.0); mopS(W('k5', 9), W('k5', 13), .07); F(cloth(.5), OF + .5, .3); swish(OF + .3, .25, .8); hit(OF + 1.0, .5); F(snd('shocked'), OF + 1.3, .4)
[F(bp(noise(.05), 900, 3800) * np.exp(-T(.05) * 60), t, .30, -.3) for t in np.arange(W('k10', 5), W('k10', 8), .34)]; clapping(W('k10', 8), W('k10', 11), .14); [clapping(W('k10', 10) + i * .3, K11 + 1, .16) for i in range(3)]; roar(W('k10', 10), .75, 5.5); stadium(W('k10', 9), D, .17); epic(W('k10', 9), K11, 1.0, 2.0, 'hope'); party(W('k10', 10), .3)
beat('grand', K11, K12, .55, 96, .7); hit(E('k11', -.5), .6); F(snd('shocked'), E('k11', -.2), .3); roar(E('k11', .1), .4, 3.5); F(snd('kidslaugh'), E('k12', -.3), .15); beat('hope', K12, K13, .6, 104, .8)
bed('hope', K13, PT, .9, 2.8); steps(K13, K13 + 1, .3, .4); epic(PT, FT, .8, 2.3, 'hope'); chant(PT, FT, .34); F(creak(1.0, 70), PT + .3, .10); steps(PT, FT, .3, .35); steps(PT + .1, FT, .3, .3)
riser(FT, LN, .25); epic(FT, D, 1.15, 2.0, 'hope'); roar(LN, .8, 5.5); party(LN, .6); party(WN + .4, .4); hit(LN, 1.0); clapping(LN, D, .16); roar(WN + 1.4, .6, 5)
m.done()
