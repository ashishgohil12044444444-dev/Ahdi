from score import *
I2 = A('i2', -.25); I3 = A('i3', -.3); L0 = A('i5', -.75); GO = W('i5', 3); I6 = A('i6', -.7); LP = GO + 1.35
stadium(0, D, .17); roar(.1, .5); epic(0, I3, .7, 2.2); chant(I2, I3, .3); engine(0, I3, .05, 60, 80, .9); engine(I3, GO, .10, 62, 95, .8); engine(I3, GO, .08, 55, 88, .65, 3, .4); drive(I3, GO - .05, .7, 126, 'fight'); hit(A('i4', -.2), .4)
[F(sum(np.sin(2 * np.pi * f * T(.22)) for f in (520, 1040)) * ends(T(.22), .005, .05) * .3, t, .30) for t in (W('i5', 0), W('i5', 1), W('i5', 2))]; F(sum(np.sin(2 * np.pi * f * T(.7)) for f in (1040, 2080)) * ends(T(.7), .005, .2) * .3, GO, .34); riser(L0, GO, .3)
screech(GO + .1, .32, 1.2); nitro(GO + .1, 2.2, .5); roar(GO + .1, .55); engine(GO, LP, .22, 80, 230, 1.6); drive(GO, D, .85); race(LP, D, .17); [passby(t, .30, i) for i, t in enumerate((W('i6', 2, .7), W('i6', 5, .7), W('i6', 8, .7)))]; bump(W('i7', 5, .18), .7); grind(W('i7', 5, .18), W('i7', 5, .8), .2); hit(A('i8', -.1), .5)
m.done()
