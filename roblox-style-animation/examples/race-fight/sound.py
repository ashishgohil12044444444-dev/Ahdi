from score import *
HB = W('r1', 4, -.1); BR = W('r7', 14, -.25); TN = A('r9', -.8); GP = A('r13', -.6); SP = W('r13', 2, -.1); UP = A('r15', -.3); LA = A('r17', -.55); NI = W('r17', 12, -.25); HIT = W('r17', 14, .05); FN = A('r19', -.35); W7 = W('r7', 8, -.15)
drive(0, W7, 1.0, 146, 'fight'); race(0, W7, .17); stadium(0, A('r5', -.25), .13); passby(.8, .3, 0); crash(HB + .05, .8); screech(HB + .1, .34, 1.8); crash(HB + .6, .6); roar(HB + .3, .4)
for t in (A('r4', -.06), W('r4', 5, -.06)): bump(t, .95); grind(t, t + .6, .24); hit(t, .5)
screech(W('r4', 6, .35), .2, 1.0); flames(A('r5', -.25), BR, .24); passby(W('r2', 11), .3, 1)
tense(W7, BR, 1.1, 1, 33); engine(W7, BR, .07, 100, 130, 3); heartS(W7, BR + .1, .5, 1.05); riser(W('r7', 11), BR + .1, .16); screech(BR + .38, .5, 1.1); passby(BR + .7, .5, 1); hit(BR + .4, .6); crash(A('r8', -.5), .6); grind(A('r8', -.5), A('r8', .4), .22); drive(BR + .3, TN, 1.0, 146, 'fight'); race(BR + .3, TN, .16)
hit(TN, .7); m.air(lp(noise(GP - TN), 240) * ends(T(GP - TN), .3, .3), TN, .30); engine(TN, GP, .15, 90, 170, 1.5); engine(TN, GP, .11, 80, 160, 1.2, 4, .4); drive(TN + 1.2, GP, .95, 146, 'fight'); grind(W('r9', 2), A('r11', -.25), .22); grind(A('r11', -.25), W('r11', 14), .32); bump(W('r11', 7), .8); F(metal(1.0, 620), W('r11', 7, .05), .3); crash(W('r11', 14), .7); bump(A('r12', .25), 1.0); grind(A('r12', .25), A('r12', .8), .24)
drive(GP, UP, 1.0, 150, 'fight'); race(GP, UP, .16); screech(SP + .05, .42, 2.2); crash(SP + 1.3, .4); passby(W('r13', 10), .3, 0); grind(A('r14', -.1), A('r15', -.3), .22); [bump(A('r14', .2 + i * .55), .5) for i in range(3)]
hit(UP + .3, .9); swish(UP + .2, .5, 1.2); epic(UP, LA, 1.0, 1.7); engine(UP, LA, .17, 110, 240, 2.0); roar(A('r16', -.6), .6); grind(UP + .5, A('r16', -.8), .12); bump(W('r16', 9, 1.0), .8); [m.music(rb.kick(), t, .6) for t in np.arange(UP, LA, .4)]
drive(LA, NI, 1.05, 152, 'race'); race(LA, NI, .17); grind(W('r17', 2, .1), W('r17', 5), .2); flames(LA, HIT, .22); stadium(LA, D, .15); riser(NI - .3, HIT, .4); F(click(), HIT - .02, .9); nitro(HIT + .02, 4.5, .95); nitro(HIT + .3, 3.0, .5); drive(HIT + .28, FN, 1.15, 152, 'win'); engine(HIT + .2, FN, .24, 150, 290, 2.6); passby(HIT + 1.0, .5, 1); roar(A('r18', .2), .6)
engine(FN, D, .10, 140, 180, 4); heartS(FN, D, .6, 1.0); bed('grand', FN, D, .9, 2.4); m.music(drone((38, 45), D - FN, 320), FN, .35)
m.done()
