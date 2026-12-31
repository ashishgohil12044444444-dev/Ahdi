from rbsound import *
from scipy.io import wavfile
import json, subprocess
m = Mix(); a, e = m.at, m.end; WD = json.load(open('data/words.json')); ids = [l['id'] for l in m.J['lines']]
def w(i, n, d=0): return [x for x in WD if x['line'] == ids.index(i)][n]['s'] + d
def fart(d=.8, f0=95, wet=.5):
    t = T(d); f = f0 * (1 + .25 * np.sin(2 * np.pi * 3.1 * t + 1) - .35 * t / d + .06 * np.sin(2 * np.pi * 23 * t)); p = np.cumsum(f) / R; x = np.tanh(4 * (p % 1 * 2 - 1)) * (.55 + .45 * np.sign(np.sin(2 * np.pi * np.cumsum(f * .27) / R)))
    return (bp(x, 70, 1500) + wet * .5 * bp(noise(d), 200, 900) * (p % 1)) * ends(t, .01, .12) * .8
def squeak(d=.5): t = T(d); f = 900 + 700 * t / d + 60 * np.sin(2 * np.pi * 17 * t); return np.sin(2 * np.pi * np.cumsum(f) / R) * ends(t, .02, .2) * .4 + .2 * bp(noise(d), 1500, 4000) * ends(t, .02, .2)
def plate(): return sum(bell(k, .7) * g for k, g in ((96, .5), (101, .4), (107, .3), (110, .2))) + np.pad(hp(noise(.35), 2500) * np.exp(-T(.35) * 14), (0, int(R * .7) - int(R * .35)))
def burp(d=.75): t = T(d); f = 70 + 40 * np.sin(np.pi * t / d); x = saw(1, np.cumsum(f) / R); return (bp(x, 250, 700) * 1.4 + bp(x, 900, 1300) * .5) * (.7 + .3 * np.sin(2 * np.pi * 27 * t)) * ends(t, .04, .15)
def ding2(k=88): return bell(k, 1.2) * .6
def slide(d, f0, f1): t = T(d); return np.sin(2 * np.pi * np.cumsum(f0 * (f1 / f0) ** (t / d)) / R) * ends(t, .02, .08) * .3
T3 = e('b8', .08); PF = T3 + 3.35; T9 = e('h3', .1); BO = e('h4', 1.05); G1 = BO + 1.35; G2 = G1 + 1.45; G3 = G2 + 1.55
FL = w('d2', 7, -.05); LA = w('d2', 12, -.12); stop = w('c1', 5)
# ---- the music that came with the voice-over; it goes away for the quiet jokes
raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', 'vo/bg.mp3', '-f', 'f32le', '-ac', '2', '-ar', str(R), '-'], capture_output=True).stdout; B = np.frombuffer(raw, np.float32).reshape(-1, 2).T[:, :m.N].astype(float)
pts = [(0, 1), (T3 + 1.9, 1), (T3 + 2.4, .45), (PF - .1, .45), (PF, 0), (a('b9', -.2), 0), (a('b9', .25), 1), (stop - .02, 1), (stop + .04, 0), (a('c3', -.05), 0), (a('c3', .3), 1), (e('c7', .5), 1), (e('c7', .75), .3), (a('d1', -.2), .3), (a('d1', .1), 1), (LA - .02, 1), (LA, .25), (a('d4', .2), .55), (a('e1', -.2), .7), (a('e1', .1), 1),
  (w('f3', 1), 1), (w('f3', 1, .2), 0), (e('f4', .9), 0), (a('g1', .3), .9), (e('h2', .1), 1.0), (T9 - .1, 1), (T9 + .2, 0), (G1, 0), (G1 + .35, 1.25), (G3 - .05, 1.25), (G3 + .35, .35), (a('h5', -.2), .7), (a('h5', .2), 1.05), (m.D, 1.05)]
m.M += B * np.interp(np.arange(m.N) / R, *zip(*pts)) * 1.35
F, P = m.fx, m.music
# 1
for i in range(9): F(pop(), .06 + i * .05, .16, (i % 3 - 1) * .5)
F(ding2(), .2, .25); F(whoosh(.3), 1.2, .3); m.steps(1.4, 4.4, .36, .22); F(bell(50, .8), 3.07, .5, .5); F(thud(), 3.07, .5, .5); F(boing(.4), 3.12, .2, .5)
F(whoosh(.2), a('a3', -.1), .25); [F(click(), a('a3', .2 + i * .17), .35, .3) for i in range(6)]; F(whoosh(.2), a('a4', -.1), .25); F(creak(.6, 190), a('a4', .3), .12); F(whoosh(.2), a('a5', -.1), .25); [F(leaves(.25), a('a5', .15 + i * .3), .2) for i in range(4)]
F(whoosh(.25), a('a6', -.15), .25); F(sting(), w('a6', 5, -.12), .16); F(whoosh(.5), w('a6', 5, -.3), .35)
F(slide(1.0, 1300, 260), e('a6', .72), .35); [F(click(), e('a6', .74 + i * .07), .4) for i in range(14)]; F(ding2(83), e('a6', 1.75), .3)
F(phone(.5), a('b1', -.85), .35); F(whoosh(.25), a('b1', .15), .25)
# the phone video
F(box(76, .6), a('b1', .9), .3); [F(box(k, .7), a('b1', .95 + i * .11), .3) for i, k in enumerate((79, 83, 88))]; F(fart(.75, 105), w('b2', 2, .1), .34); F(fart(.95, 85), w('b3', 1, .1), .32); F(slide(1.6, 260, 1100), w('b3', 1, .15), .16); [F(box(k, .7), w('b3', 1, 1.5 + i * .08), .3) for i, k in enumerate((84, 88, 91))]
F(ding2(), a('b4', -.1), .2)
for i, s in enumerate(np.arange(a('b5'), e('b6', .2), .33)): F(pop(), s, .2); 
F(growl(.5), e('b6'), .15); [F(pop(), a('b7', .3 + i * .085), .3, (-1) ** i * .4) for i in range(18)]; F(slide(1.9, 140, 300), a('b7'), .25); F(burp(), a('b7', 2.0), .85)
F(whoosh(.3), a('b8', -.3), .25); F(ding2(76), a('b8', .15), .15)
for i, k in enumerate((64, 64, 64)): F(bell(k + 12, .5), T3 + i * .66, .5); F(kick(.3), T3 + i * .66, .7)
F(rise(1.3), T3 + 2.0, .55); F(growl(1.3), T3 + 2.0, .35); F(creak(1.2, 130), T3 + 2.05, .22)
F(squeak(.42), PF + .1, .4); F(np.concatenate([bp(noise(.08), 4000, 6000) * ends(T(.08)) * .3, np.zeros(int(.07 * R))] * 2), PF + 1.25, .22); m.air(birds(2.2), PF + .3, .10)
F(slide(.6, 500, 230), a('b9', -.35), .25); F(click(), a('b9', .1), .4)
m.steps(a('b10'), e('b10', .8), .2, .2); F(knock(), a('b10', .55), .3, .4)
# 2 teacher
F(whoosh(.25), a('c1', -.2), .25); F(slide(.5, 900, 90), stop, .7); F(thud(), stop, .35); F(sting((60, 67, 72), .9), e('c2', -.05), .16); F(boom(.8), e('c2', -.1), .3)
[F(bp(noise(.1), 3500, 6500) * ends(T(.1)) * .3, a('c3', -.7 + i * .16), .2) for i in range(3)]
for i in range(int((e('c4') - a('c4')) / .35)): F(clap(), a('c4', i * .35), .25)
[F(boing(.35), w('c4', 2, -.1 + i * .42), .2) for i in range(4)]; [F(whoosh(.14), a('c5', i * .25), .2) for i in range(4)]; F(whoosh(.6), a('c6', -.1), .25); [F(bell(k, 1.0), e('c7', .1 + i * .2), .16) for i, k in enumerate((63, 62, 60))]
# 3 Timmy
F(whoosh(.25), a('d1', -.2), .25); [F(whoosh(.3), a('d1', 1.0 + i * .33), .25, (-1) ** i * .5) for i in range(6)]
t = e('d1', .2); k = .5
while t < FL: F(whoosh(min(.4, k)), t, .28, .5 * np.sin(t * 9)); t += k; k = max(.11, k * .84)
F(slide(LA - FL, 1200, 380), FL, .5); F(whoosh(.5), FL, .4); F(boom(.8), LA + .12, .55); F(thud(), LA + .12, .9); F(leaves(.7), LA + .15, .6); F(pop(), LA + 1.25, .4); [F(box(k, .5), LA + 1.35 + i * .13, .14) for i, k in enumerate((90, 93, 90, 93))]
F(whoosh(.2), a('d3', -.2), .2); F(slide(.3, 420, 330), e('d4', .05), .2); [F(slide(.35, 620, 420), a('d5', .1 + i * .5), .16) for i in range(4)]
# 4 mom
F(whoosh(.25), a('e1', -.2), .25); F(slide(1.2, 300, 900), w('e1', 3, -.1), .25); [F(ding2(k), w('e1', 3, .2 + i * .2), .13) for i, k in enumerate((84, 88, 91))]; F(growl(.9), a('e2', -.4), .14)
[F(click(), t, .6 if i % 2 else .45) for i, t in enumerate(np.arange(w('e2', 5), e('e2', .3), .16))]; F(slide(.4, 1400, 500), e('e2', .32), .22); F(plate(), e('e2', .75), .7); F(plate(), e('e2', .83), .4, .4); [F(bell(k, .7), w('e3', 2, .1 + i * .13), .2) for i, k in enumerate((60, 56, 52))]
# 5 angry
F(whoosh(.2), a('f1', -.4), .25); [F(whoosh(.35, 900, 3500), a('f1', -.1 + i * .3), .2, (-1) ** i * .6) for i in range(3)]; F(crowd(e('f2') - w('f1b', 2)), w('f1b', 2, -.2), .75); [F(thud(), w('f1b', 2, i * .45), .35) for i in range(4)]
F(whoosh(.3), w('f3', 1, -.25), .4); F(np.concatenate([bp(noise(.08), 4000, 6000) * ends(T(.08)) * .3, np.zeros(int(.09 * R))] * 3), e('f3', .3), .22); F(box(84, .8), a('f4', -.05), .18); F(slide(.45, 700, 300), a('f4', .75), .2); F(thud(), a('f4', 1.37), .6)
# 6 last video
F(click(), a('g1', .3), .5); F(ding2(81), a('g1', .32), .22); [F(box(k, 1.2), a('g2', .1 + i * .28), .16) for i, k in enumerate((72, 76, 79, 84))]; F(pop(), a('g3', .8), .25); [F(click(), a('g4', i * .12), .35) for i in range(7)]
F(whoosh(.2), e('g4', .1), .2); [F(ding2(k), e('g4', .3 + i * .15), .16) for i, k in enumerate((88, 91, 95))]; F(bell(79, 1), e('g4', 1.25), .22); F(crowd(2.6) + .0, a('g5', -.2), .55); [F(clap(), a('g5', i * .24), .25, (-1) ** i * .4) for i in range(9)]; m.steps(a('g5', .1), a('g5', 1.5), .16, .15)
F(whoosh(.2), a('h1', -.4), .2); F(growl(1.2), e('h1', -.1), .3); F(boing(.4), a('h2', -.2), .15); F(thud(), e('h2', .75), .4); F(ding2(76), e('h2', .75), .2)
# 7 three hours are over
for i in range(3): F(bell(48, 2.6), T9 + .3 + i * .5, .5 - .12 * i)
F(growl(1.6), T9 + .7, .4); F(growl(.9), e('h4', .05), .6); F(rise(1.05), e('h4'), .8); F(creak(1.0, 90), e('h4'), .3); [F(heart(), T9 + .7 + i * .45, .25) for i in range(2)]
F(boom(2.4), BO, 1.6); F(fart(1.9, 62, 1.0), BO + .02, 1.5); F(thunder(2.4), BO, .6); F(whoosh(1.4, 200, 3000), BO + .05, .9)
F(fart(1.2, 80), G1 + .05, .35); F(whoosh(1.4, 300, 2500), G1, .5); F(whoosh(1.5, 200, 1200), G2, .3); F(slide(.45, 1300, 300), G3, .4); F(thud(), G3 + .42, 1.4); F(boom(1.0), G3 + .42, .7); F(boing(.5), G3 + .5, .25)
m.air(wind(m.D - G3), G3, .10); F(ding2(), a('h5', -.15), .25); F(phone(.4), a('h6', -.35), .18); [F(pop(), a('h6', -.25 + i * .05), .12) for i in range(6)]
m.done()
