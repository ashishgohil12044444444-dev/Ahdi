from score import *
H5 = A('h5', -.35); ST = W('h5', 6, -.15); H6 = A('h6', -.3); H7 = A('h7', -.55); IM = W('h8', 8, -.12); H9 = A('h9', -.55)
roomt(0, D, .02); m.air(birds(D), 0, .04); steps(.3, 1.5, .17, .45); beat('hope', .2, H5, .72, 112, .8); paperS(A('h1', .4), .35, 0); paperS(A('h3', .1), .35, 1); paperS(W('h3', 4), .3, 2); steps(A('h4'), A('h4', 2.2), .45, .25)
m.music(bass(40, .8), H5 + .1, .5); beat('cool', H5 + .4, ST, .45, 84, .5); stadium(ST, H6, .22); F(snd('engine', 0, 2.6), W('h5', 11), .3); beat('cool', H6, H7, .45, 84, .5)
bed('sad', H7, IM, .9, 2.8, 1.3); hit(IM + .02, .7); swish(IM - .1, .4, .5); epic(IM, H9, .5, 2.0); swish(H9 - .15, .3, .4)
beat('warm', H9, D, .55, 92, .55); m.music(bass(38, .7), A('h10', -.35), .5); m.music(bass(38, .7), A('h12', -.45), .5); steps(A('h13', .2), A('h13', 1.9), .26, .3)
m.done()
