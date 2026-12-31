# the score of the long film: piano, strings, low drums, real recordings. No toy sounds.
from rbsound import *
import rbsound as rb
m = Mix(); D = m.D; WD = json.load(open('data/words.json')); IDS = [l['id'] for l in m.J['lines']]
A = m.at; E = m.end
def W(i, n, d=0): return [x for x in WD if x['line'] == IDS.index(i)][n]['s'] + d
F = lambda x, t, g=.4, p=0: m.fx(x, t, g, p)
def snd(n, s=0, d=None, rate=1.0, ch=1, fi=.02, fo=.12):
    x = np.frombuffer(subprocess.run(['ffmpeg', '-v', 'error', '-ss', str(s)] + (['-t', str(d)] if d else []) + ['-i', f'snd/{n}.mp3', '-af', f'asetrate={int(48000 * rate)},aresample={R}' if rate != 1 else 'anull', '-ar', str(R), '-ac', str(ch), '-f', 'f32le', '-'], capture_output=True).stdout, np.float32).astype(float)
    if ch == 2: x = x.reshape(-1, 2).T
    x = x / np.abs(x).max(); n1 = x.shape[-1]; q = np.ones(n1); k = min(n1 // 2, int(fi * R)); q[:k] = np.linspace(0, 1, k); k = min(n1 // 2, int(fo * R)); q[-k:] = np.linspace(1, 0, k); return x * q
def track(n, s, t0, t1, g, fi=.05, fo=.4):
    x = snd(n, s, t1 - t0, ch=2, fi=fi, fo=fo); k = int(t0 * R); l = min(x.shape[1], m.M.shape[1] - k); m.M[:, k:k + l] += x[:, :l] * g
PR = dict(warm=[(60, 64, 67, 71), (57, 60, 64, 67), (53, 57, 60, 64), (55, 59, 62, 67)], hope=[(53, 57, 60, 64), (55, 59, 62, 67), (57, 60, 64, 67), (55, 59, 62, 64)], sad=[(57, 60, 64, 71), (53, 57, 60, 64), (50, 53, 57, 60), (52, 56, 59, 64)], cool=[(57, 60, 64, 67), (57, 60, 64, 67), (53, 57, 60, 64), (55, 59, 62, 65)], grand=[(50, 57, 62, 65), (46, 53, 58, 62), (53, 60, 65, 69), (48, 55, 60, 64)])
def soft(x, c=3200): return lp(x, c)
# slow bed: strings and single piano notes. bar = seconds per chord
def bed(mood, a, b, g=1.0, bar=2.6, pno=1.0, st=1.0):
    C = PR[mood]
    for i, t in enumerate(np.arange(a, b - .5, bar)):
        c = C[i % 4]; q = min(bar + .5, b - t); m.music(strings(c[:3], q, 1150, min(.8, q / 3), min(.8, q / 3)), t, .42 * g * st); m.music(bass(c[0] - 12, q), t, .26 * g)
        for k, o in enumerate((0, 2, 1, 3)):
            u = t + k * bar / 4
            if u < b - .5: m.music(soft(piano(c[o] + 12, 2.4)), u, .19 * g * pno, .3 * (-1) ** k)
# modern story beat: round kick, soft snare, hats, bass, piano chords
def beat(mood, a, b, g=1.0, bpm=92, drums=1.0, pno=1.0):
    C = PR[mood]; q = 60 / bpm; n = 0
    for t in np.arange(a, b - .15, q / 2):
        bt = n % 8; c = C[(n // 8) % 4]
        if bt in (0, 5): m.music(rb.kick(), t, .75 * g * drums)
        if bt in (2, 6): m.music(soft(clap(), 2600), t, .22 * g * drums)
        if drums and n % 1 == 0: m.music(hat(), t, .10 * g * drums, .25)
        if bt in (0, 3, 6): m.music(bass(c[0] - 12, q * .9), t, .42 * g)
        if bt == 0: m.music(strings(c[:3], min(q * 4 + .3, b - t), 1000, .3, .4), t, .28 * g); [m.music(soft(piano(x + 12, 2.0)), t + .01 * i, .15 * g * pno, .15 * (i - 1)) for i, x in enumerate(c)]
        if bt in (3, 6): m.music(soft(piano(c[1 + (n // 8) % 3] + 12, 1.4)), t, .17 * g * pno, -.2)
        n += 1
# tension: low drone and a slow pulse
def tense(a, b, g=1.0, pulse=1, root=33):
    m.music(drone((root, root + 7), b - a, 300, min(1.0, (b - a) / 3)), a, .42 * g)
    if pulse:
        for i, t in enumerate(np.arange(a + .2, b - .2, .75)): m.music(rb.kick(.35), t, .5 * g); i % 2 == 0 and m.music(soft(piano(root + 24 + (0, 1, 0, -2)[i // 2 % 4], 2.0), 1500), t, .28 * g)
# big orchestra: rising strings, drums, low brass-like saws
def epic(a, b, g=1.0, bar=2.2, mood='grand'):
    C = PR[mood]
    for i, t in enumerate(np.arange(a, b - .4, bar)):
        c = C[i % 4]; q = min(bar + .3, b - t); m.music(strings([x for x in c] + [c[0] + 12], q, 2300, .25, .4), t, .55 * g); m.music(drone((c[0] - 12, c[0]), q, 500, .15), t, .35 * g); m.music(boom(1.4), t, .5 * g)
        for k in range(8):
            u = t + k * bar / 8
            if u < b - .3: m.music(soft(piano(c[k % 4] + 12, .9)), u, .16 * g, .3 * (-1) ** k); k % 2 == 0 and m.music(rb.kick(), u, .32 * g)
def steps(a, b, every=.36, g=.3): m.steps(a, b, every, g)
def swish(t, g=.2, d=.35): F(whoosh(d, 200, 1800), t, g)
def hit(t, g=.6): F(boom(1.6), t, g)
def paper(d=.28): t = T(d); return hp(noise(d), 1500) * (.5 + .5 * np.abs(np.sin(2 * np.pi * 9 * t))) * np.sin(np.pi * t / d) * .4
def cloth(d=.3): return bp(noise(d), 400, 2200) * np.sin(np.pi * T(d) / d) * .4
def chalkS(a, b, g=.10): [F(bp(noise(.07), 1800, 6500) * np.exp(-T(.07) * 40), t + rg.uniform(0, .05), g) for t in np.arange(a, b, .17)]
def ring(t, g=.14, n=2): [F(sum(np.sin(2 * np.pi * f * T(.09)) for f in (1050, 1320)) * ends(T(.09), .005, .02) * .3, t + i * .13, g) for i in range(n)]      # quiet phone tone
def laugh(t, g=.45): F(snd('kidslaugh'), t, g, -.3); F(snd('kidslaugh', rate=.86), t + .22, g * .8, .35); F(snd('kidslaugh', rate=1.08), t + .5, g * .55, .1)
def clapping(a, b, g=.10): [F(bp(noise(.05), 900, 3800) * np.exp(-T(.05) * 60), t, g * rg.uniform(.5, 1), rg.uniform(-.8, .8)) for t in np.sort(rg.uniform(a, b, int((b - a) * 34)))]
def city(a, b, g=.05): m.air(lp(noise(b - a), 260) * ends(T(b - a), .4, .4), a, g * 2.2); m.air(birds(b - a), a, g * .7)
def school(a, b, g=.13, s=3): m.air(snd('chatter', s, min(55, b - a), fi=.4, fo=.4), a, g)
def cafe(a, b, g=.2): m.air(snd('cafeteria', 5, min(70, b - a), fi=.5, fo=.6), a, g)
def roomt(a, b, g=.02): m.air(lp(noise(b - a), 400) * ends(T(b - a), .3, .3), a, g)
def car(t, d=2.2, g=.25, p=0): F(snd('cararrive', .8, d, fi=.3, fo=.4), t, g, p)
def door(t, g=.5, p=0): F(snd('cardoor', 2.3), t, g, p)
def fountain(a, b, g=.05): m.air(bp(noise(b - a), 700, 5000) * ends(T(b - a), .4, .4), a, g)
