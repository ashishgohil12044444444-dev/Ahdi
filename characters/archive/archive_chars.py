"""
"अंधेरे का आर्काइव" — character assets (dark 2D: thick black outline, neon cyan / orange light, film grain).

Every part sits in its own named layer group (<g id="L_..." class="L">) so the same drawing can be exported
as a full character or as single rig layers (coat, scan-band, eyes, jaw ...).

python3 archive_chars.py  ->  svg/*.svg   (then: node render_dir.js svg png)
"""
import os, sys, math, random
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.dirname(HERE))
from toolkit import catmull, poly, tube, lerp
from fighters import fist, rrect

GREEN = '#00FF00'
INK = '#07070C'
CYAN = '#46E3FF'
CYAN_SOFT = '#9FF3FF'
ORANGE = '#FF8A2A'
RED = '#FF4B2B'
SIL = '#0D0E16'        # silhouette body
SIL_SH = '#07070C'


class D:
    def __init__(self, w=1080, h=1920, seed=5, sw=9):
        self.w, self.h, self.sw = w, h, sw
        self.defs, self.body, self.n = [], [], 0
        self.rng = random.Random(seed)
        self.layers = []
        self.rim = CYAN

    def uid(self, p='k'):
        self.n += 1
        return f'{p}{self.n}'

    def add(self, s):
        self.body.append(s)

    def clip(self, d, tr=''):
        cid = self.uid('c')
        t = f' transform="{tr}"' if tr else ''
        self.defs.append(f'<clipPath id="{cid}"><path d="{d}"{t}/></clipPath>')
        return cid

    # ---------------------------------------------------------------- layers
    def begin(self, name):
        self.layers.append(name)
        self.add(f'<g id="L_{name}" class="L">')

    def end(self):
        self.add('</g>')

    # ---------------------------------------------------------------- shapes
    def lit(self, d, base, shadow, rim=CYAN, rw=9, sx=-34, sy=-12, key=True, sw=None, inner='', transform='', stroke=INK):
        """Base colour + cool shadow on the right/bottom + thin neon rim on the right edge + warm key gradient."""
        sw = self.sw if sw is None else sw
        tr = f' transform="{transform}"' if transform else ''
        cid = self.clip(d)
        g = [f'<g{tr}><g clip-path="url(#{cid})">']
        g.append(f'<path d="{d}" fill="{rim or shadow}"/>')
        g.append(f'<path d="{d}" transform="translate({-rw if rim else 0},0)" fill="{shadow}"/>')
        g.append(f'<path d="{d}" transform="translate({sx},{sy})" fill="{base}"/>')
        if key:
            g.append(f'<path d="{d}" fill="url(#key)"/>')
        g.append(inner)
        g.append('</g>')
        if sw:
            g.append(f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round" stroke-linecap="round"/>')
        g.append('</g>')
        self.add(''.join(g))

    def shape(self, d, fill, shade=None, off=(-10, -12), transform='', **kw):
        """Compatibility with fighters.fist(): neon-rim cel shape."""
        self.lit(d, fill, shade or fill, rim=self.rim, rw=5, sx=off[0], sy=off[1], key=False, transform=transform)

    def flat(self, d, fill, sw=None, transform='', stroke=INK, op=1):
        sw = self.sw if sw is None else sw
        tr = f' transform="{transform}"' if transform else ''
        st = f' stroke="{stroke}" stroke-width="{sw}" stroke-linejoin="round"' if sw else ''
        self.add(f'<path d="{d}" fill="{fill}"{st}{tr} opacity="{op}"/>')

    def line(self, d, color=INK, w=6, op=1, glow=False):
        f = ' filter="url(#glow)"' if glow else ''
        self.add(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round" '
                 f'stroke-linejoin="round" opacity="{op}"{f}/>')

    def glow(self, svg):
        self.add(f'<g filter="url(#glow)">{svg}</g>')

    # ---------------------------------------------------------------- output
    def svg(self, bg=GREEN, only=None, hide=None, grain=True):
        css = ''
        if only:
            css = '.L{display:none}' + ''.join(f'#L_{o}{{display:inline}}' for o in only)
        if hide:
            css += ''.join(f'#L_{h}{{display:none}}' for h in hide)
        defs = f'''
<linearGradient id="key" x1="0" y1="0" x2="1" y2="0.7">
  <stop offset="0" stop-color="{ORANGE}" stop-opacity="0.42"/><stop offset="0.42" stop-color="{ORANGE}" stop-opacity="0"/>
</linearGradient>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%">
  <feGaussianBlur in="SourceGraphic" stdDeviation="9" result="b"/>
  <feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
</filter>
<filter id="grain" x="0" y="0" width="100%" height="100%">
  <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="2" seed="4" result="n"/>
  <feColorMatrix in="n" type="matrix" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0.7 0 0 0 -0.40" result="n2"/>
  <feComposite in="n2" in2="SourceGraphic" operator="in" result="g"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.012" numOctaves="2" seed="9" result="w"/>
  <feDisplacementMap in="SourceGraphic" in2="w" scale="4" xChannelSelector="R" yChannelSelector="G" result="wob"/>
  <feMerge><feMergeNode in="wob"/><feMergeNode in="g"/></feMerge>
</filter>'''
        bgr = f'<rect width="{self.w}" height="{self.h}" fill="{bg}"/>' if bg else ''
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" viewBox="0 0 {self.w} {self.h}">'
                f'<style>{css}</style><defs>{defs}{"".join(self.defs)}</defs>{bgr}'
                f'<g{" filter=\"url(#grain)\"" if grain else ""}>{"".join(self.body)}</g></svg>')


def mirror(half, cx):
    return half + [(2 * cx - x, y) for x, y in reversed(half[1:-1])]


def oval(x, y, rx, ry):
    return (f'M{x-rx:.1f},{y:.1f} A{rx:.1f},{ry:.1f} 0 1 0 {x+rx:.1f},{y:.1f} A{rx:.1f},{ry:.1f} 0 1 0 {x-rx:.1f},{y:.1f} Z')


# =====================================================================================
#  1) IRON RUDRA — warden. Layers: coat_back, legs, body, coat_front, arm_hang, arm_scan, scanband,
#     head, hair, eyes_<variant>, jaw_<variant>
# =====================================================================================
R = dict(coat='#252C44', coat_sh='#121624', shirt='#1B1F2E', shirt_sh='#0E1018', pants='#1A1D2A', pants_sh='#0C0E15',
         boot='#111219', boot_sh='#07070B', glove='#16171F', glove_sh='#0A0A0F',
         skin='#C58A6B', skin_sh='#5E4A6E', skin_line='#7A4650', hair='#15151D', hair_sh='#0A0A10', gray='#7B8196',
         steel='#8E98AE', steel_sh='#4C556B')

EYES_R = ('stern', 'angry', 'wide', 'blink')
JAWS_R = ('closed', 'talk', 'grit')


def rudra(c, eyes='stern', jaw='closed', band_state='scan'):
    cx = 540
    hx, hy = 540, 380
    # ---------------- coat back (behind legs)
    c.begin('coat_back')
    back = catmull([(cx - 236, 660), (cx + 236, 660), (cx + 292, 1000), (cx + 328, 1420), (cx + 336, 1650), (cx + 60, 1660),
                    (cx, 1540), (cx - 60, 1660), (cx - 336, 1650), (cx - 328, 1420), (cx - 292, 1000)], t=0.6)
    c.lit(back, '#1C2236', '#0E111C', rim=CYAN, rw=8, key=False)
    c.end()
    # ---------------- legs + boots
    c.begin('legs')
    for k in (-1, 1):
        lx = cx + k * 84
        leg = catmull(tube([(lx, 1170), (lx + k * 10, 1440), (lx + k * 6, 1660)], [150, 126, 116], cap=0.15), t=0.8)
        c.lit(leg, R['pants'], R['pants_sh'], rw=7, key=k < 0)
        c.line(f'M{lx - 30},{1430} q24,14 52,2', '#2D3246', 4)
        boot = catmull([(lx - 66, 1620), (lx + 60, 1620), (lx + 64, 1720), (lx + k * 110, 1760), (lx + k * 116, 1812),
                        (lx - k * 72, 1812), (lx - k * 70, 1720)], t=0.6)
        c.lit(boot, R['boot'], R['boot_sh'], rw=7)
        c.line(f'M{lx - k*72},{1798} L{lx + k*116},{1798}', CYAN, 4, glow=True)        # neon sole strip
        c.line(f'M{lx - 50},{1660} l100,0 M{lx - 50},{1690} l100,0', '#2A2C3A', 5)        # straps
    c.end()
    # ---------------- shirt / harness
    c.begin('body')
    torso = catmull([(cx - 120, 610), (cx + 120, 610), (cx + 150, 900), (cx + 138, 1190), (cx - 138, 1190), (cx - 150, 900)], t=0.5)
    c.lit(torso, R['shirt'], R['shirt_sh'], rw=6)
    c.flat(poly([(cx - 150, 760), (cx - 110, 740), (cx + 150, 1080), (cx + 120, 1110)]), '#2C2F3E', sw=6)   # harness strap
    c.flat(catmull([(cx - 146, 1140), (cx + 146, 1140), (cx + 148, 1196), (cx - 148, 1196)], t=0.2), '#101119', sw=6)
    c.flat(rrect(cx - 34, 1136, 68, 64, 10), '#2A2C3A', sw=5)
    c.glow(f'<rect x="{cx - 16}" y="{1158}" width="32" height="20" rx="4" fill="{ORANGE}"/>')
    c.end()
    # ---------------- coat front panels + popped collar
    c.begin('coat_front')
    for k in (-1, 1):
        panel = catmull([(cx + k * 76, 596), (cx + k * 240, 650), (cx + k * 272, 790), (cx + k * 284, 1100), (cx + k * 318, 1440),
                         (cx + k * 334, 1652), (cx + k * 150, 1666), (cx + k * 124, 1300), (cx + k * 122, 1000), (cx + k * 104, 760)], t=0.7)
        c.lit(panel, R['coat'], R['coat_sh'], rw=9, key=k < 0)
        lapel = poly([(cx + k * 76, 596), (cx + k * 186, 640), (cx + k * 150, 760), (cx + k * 112, 940), (cx + k * 104, 760)])
        c.lit(lapel, '#2E3653', R['coat_sh'], rw=6, key=k < 0, sw=7)
        for yy in (1010, 1160, 1310):
            c.flat(oval(cx + k * 150, yy, 12, 12), '#0B0C12', sw=4)
        c.line(f'M{cx + k*200},{1250} l{k*60},6', '#141826', 6)                       # pocket flap
        collar = catmull([(cx + k * 64, 600), (cx + k * 92, 500), (cx + k * 176, 470), (cx + k * 200, 560), (cx + k * 182, 650)], t=0.6)
        c.lit(collar, '#2E3653', R['coat_sh'], rw=7, key=k < 0, sw=8)
    c.end()
    # ---------------- hanging arm (viewer left)
    c.begin('arm_hang')
    sleeve = catmull(tube([(cx - 232, 700), (cx - 292, 960), (cx - 292, 1200)], [132, 114, 104], cap=0.15), t=0.8)
    c.lit(sleeve, R['coat'], R['coat_sh'], rw=8)
    c.line(f'M{cx - 316},{950} q20,14 46,4 M{cx - 314},{990} q18,8 38,0', '#141826', 5)
    c.lit(catmull(tube([(cx - 292, 1170), (cx - 292, 1214)], [114, 114], cap=0.05), t=0.5), '#2E3653', R['coat_sh'], rw=6, sw=7)
    fist(c, cx - 296, 1222, 92, 1.12, R['glove'], R['glove_sh'], INK)
    c.end()
    # ---------------- scan arm (viewer right) — wrist raised in front of the body
    c.begin('arm_scan')
    sp = [(cx + 232, 700), (cx + 304, 950), (cx + 168, 1050)]
    c.lit(catmull(tube(sp, [132, 114, 104], cap=0.15), t=0.8), R['coat'], R['coat_sh'], rw=8)
    c.line(f'M{cx + 290},{930} q22,16 40,-4', '#141826', 5)
    ang = math.degrees(math.atan2(sp[2][1] - sp[1][1], sp[2][0] - sp[1][0]))
    fist(c, sp[2][0] - 14, sp[2][1] + 6, ang, 1.12, R['glove'], R['glove_sh'], INK)
    c.end()
    # ---------------- scan band (own layer so it can blink green on "beep")
    c.begin('scanband')
    bx, by = lerp(sp[1], sp[2], 0.58)
    col = {'scan': CYAN, 'ok': '#3DFF8A', 'alert': RED}[band_state]
    tr = f'rotate({ang:.1f} {bx:.1f} {by:.1f})'
    c.flat(rrect(bx - 46, by - 62, 92, 124, 16), '#0B0C12', sw=8, transform=tr)
    c.add(f'<g transform="{tr}" filter="url(#glow)"><rect x="{bx - 30}" y="{by - 46}" width="60" height="92" rx="8" fill="{col}" opacity="0.9"/></g>')
    bars = ' '.join(f'M{bx - 18 + i*12},{by + 30} L{bx - 18 + i*12},{by + 30 - 12 - (i*9) % 34}' for i in range(4))
    c.add(f'<path d="{bars}" transform="{tr}" stroke="#062030" stroke-width="7" stroke-linecap="round"/>')
    c.add(f'<rect x="{bx - 24}" y="{by - 40}" width="48" height="12" rx="4" fill="#062030" transform="{tr}"/>')
    c.end()
    # ---------------- head (neck, ears, face base, nose, scar)
    c.begin('head')
    neck = catmull([(cx - 78, 500), (cx + 78, 500), (cx + 92, 640), (cx - 92, 640)], t=0.4)
    c.lit(neck, R['skin'], R['skin_sh'], rw=7)
    c.flat(catmull([(cx - 90, 500), (cx + 90, 500), (cx + 92, 590), (cx, 610), (cx - 92, 584)], t=0.5), R['skin_sh'], sw=0)
    for k in (-1, 1):
        ear = catmull([(hx + k * 128, hy - 30), (hx + k * 160, hy - 40), (hx + k * 170, hy + 10), (hx + k * 152, hy + 60), (hx + k * 126, hy + 50)], t=0.8)
        c.lit(ear, R['skin'], R['skin_sh'], rw=6, sw=7)
    face = catmull(mirror([(hx, hy - 160), (hx + 100, hy - 150), (hx + 134, hy - 80), (hx + 140, hy), (hx + 138, hy + 80),
                           (hx + 126, hy + 150), (hx + 84, hy + 192), (hx, hy + 200)], hx), t=0.85)
    c.lit(face, R['skin'], R['skin_sh'], rw=10, sx=-40, sy=-14)
    c.line(f'M{hx - 112},{hy + 40} Q{hx - 96},{hy + 100} {hx - 70},{hy + 130} M{hx + 112},{hy + 40} Q{hx + 98},{hy + 96} {hx + 76},{hy + 126}', R['skin_line'], 5)
    nose = (f'M{hx - 6},{hy - 40} L{hx + 10},{hy + 52} Q{hx + 24},{hy + 76} {hx + 2},{hy + 82} Q{hx - 20},{hy + 84} {hx - 30},{hy + 70}')
    c.flat(nose + f' L{hx - 6},{hy - 40} Z', R['skin_sh'], sw=0, op=0.8)
    c.line(nose, INK, 6)
    c.end()
    # ---------------- hair: undercut, swept back, grey temples
    c.begin('hair')
    top = catmull([(hx - 140, hy - 56), (hx - 150, hy - 140), (hx - 96, hy - 196), (hx, hy - 214), (hx + 104, hy - 200),
                   (hx + 152, hy - 146), (hx + 144, hy - 60), (hx + 116, hy - 110), (hx + 46, hy - 124), (hx, hy - 106),
                   (hx - 50, hy - 128), (hx - 118, hy - 112)], t=0.55)
    c.lit(top, R['hair'], R['hair_sh'], rw=8, key=False)
    c.line(f'M{hx - 90},{hy - 170} q60,-30 140,-10 M{hx - 60},{hy - 146} q50,-20 110,-4', '#2B2E40', 5)
    for k in (-1, 1):
        c.flat(catmull([(hx + k * 140, hy - 110), (hx + k * 150, hy - 60), (hx + k * 140, hy - 20), (hx + k * 126, hy - 70)], t=0.5), R['gray'], sw=6)
    c.end()
    # ---------------- eyes + brows (+ scar over the left brow)
    c.begin(f'eyes_{eyes}')
    for k in (-1, 1):
        ex, ey = hx + k * 54, hy - 6
        if eyes == 'blink':
            c.line(f'M{ex - 34},{ey} Q{ex},{ey + 8} {ex + 34},{ey}', INK, 8)
        else:
            ry = {'stern': 15, 'angry': 11, 'wide': 24}[eyes]
            d = f'M{ex - 36},{ey} Q{ex - 10},{ey - ry - 6} {ex + 36},{ey - 4} Q{ex + 6},{ey + ry} {ex - 36},{ey} Z'
            cid = c.clip(d)
            c.add(f'<g clip-path="url(#{cid})"><path d="{d}" fill="#E8E4DC"/>'
                  f'<circle cx="{ex + 4}" cy="{ey}" r="{13 if eyes != "wide" else 11}" fill="{ORANGE}"/>'
                  f'<circle cx="{ex + 4}" cy="{ey}" r="6" fill="{INK}"/><circle cx="{ex}" cy="{ey - 5}" r="3" fill="#fff"/></g>')
            c.add(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>')
            c.line(f'M{ex - 40},{ey + 2} Q{ex - 10},{ey - ry - 10} {ex + 40},{ey - 6}', INK, 10)
        drop = {'stern': 14, 'angry': 28, 'wide': -10, 'blink': 12}[eyes]
        brow = poly([(ex - k * 52, ey - 44 - (0 if eyes != 'wide' else 12)), (ex + k * 44, ey - 44 + drop - (0 if eyes != 'wide' else 12)),
                     (ex + k * 44, ey - 26 + drop - (0 if eyes != 'wide' else 12)), (ex - k * 52, ey - 30 - (0 if eyes != 'wide' else 12))])
        c.flat(brow, INK, sw=4)
    c.line(f'M{hx - 92},{hy - 74} L{hx - 50},{hy + 28}', '#E7B7A8', 6)                              # scar
    c.line(f'M{hx - 86},{hy - 54} l14,-6 M{hx - 76},{hy - 30} l14,-6 M{hx - 66},{hy - 6} l14,-6', '#E7B7A8', 3.5)
    c.end()
    # ---------------- jaw: mouth + stubble + steel jaw plate (swap for lip-sync)
    c.begin(f'jaw_{jaw}')
    stub = ''.join(f'<circle cx="{c.rng.uniform(hx - 100, hx + 100):.1f}" cy="{c.rng.uniform(hy + 110, hy + 188):.1f}" r="1.9" fill="#3B2B3C"/>'
                   for _ in range(140))
    cid = c.clip(face)
    c.add(f'<g clip-path="url(#{cid})">{stub}</g>')
    my = hy + 128
    if jaw == 'closed':
        c.line(f'M{hx - 46},{my} Q{hx},{my + 6} {hx + 46},{my - 2}', INK, 7)
        c.line(f'M{hx - 50},{my + 6} l-6,8 M{hx + 50},{my + 2} l6,8', INK, 4)
    else:
        mo = (f'M{hx - 50},{my - 8} Q{hx},{my - 16} {hx + 50},{my - 10} Q{hx + 46},{my + (44 if jaw == "talk" else 26)} {hx},'
              f'{my + (50 if jaw == "talk" else 30)} Q{hx - 46},{my + (44 if jaw == "talk" else 26)} {hx - 50},{my - 8} Z')
        cid = c.clip(mo)
        teeth = (f'<rect x="{hx - 60}" y="{my - 20}" width="120" height="{22 if jaw == "talk" else 60}" fill="#E9E4DA"/>' +
                 (''.join(f'<path d="M{hx - 40 + i*20},{my - 16} L{hx - 40 + i*20},{my + 30}" stroke="{INK}" stroke-width="3"/>' for i in range(5))
                  + f'<path d="M{hx - 50},{my + 8} L{hx + 50},{my + 8}" stroke="{INK}" stroke-width="4"/>' if jaw == 'grit' else ''))
        c.add(f'<g clip-path="url(#{cid})"><path d="{mo}" fill="#2A0F18"/>{teeth}</g>')
        c.add(f'<path d="{mo}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>')
    c.line(f'M{hx - 10},{hy + 176} q10,8 20,0', R['skin_line'], 4)                                   # chin cleft
    plate = poly([(hx + 92, hy + 70), (hx + 136, hy + 92), (hx + 126, hy + 152), (hx + 84, hy + 194), (hx + 38, hy + 198), (hx + 56, hy + 150)])
    c.lit(plate, R['steel'], R['steel_sh'], rw=7, key=False, sw=7)
    c.line(f'M{hx + 60},{hy + 150} L{hx + 128},{hy + 110}', CYAN, 3.5, glow=True)
    for (px, py) in ((hx + 110, hy + 100), (hx + 100, hy + 160), (hx + 62, hy + 186)):
        c.flat(oval(px, py, 6, 6), '#C9D2E3', sw=3)
    c.end()


# =====================================================================================
#  2) SHUNYA — prisoner of cell #00. Only eyes + smile animate (5 expressions).
# =====================================================================================
S_EXPR = {  # name: (eyes, mouth)
    '1_sleeping': ('closed', 'line'),
    '2_waking': ('half', 'line'),
    '3_stare': ('open', 'flat'),
    '4_smirk': ('narrow', 'smirk'),
    '5_grin': ('open', 'grin'),
}


def shunya(c, eyes='open', mouth='grin'):
    cx, hx, hy = 540, 540, 470
    c.begin('base')
    # shoulders in a prison jumpsuit, lost in the dark
    body = catmull([(cx - 120, 760), (cx + 120, 760), (cx + 330, 860), (cx + 420, 1000), (cx + 440, 1090), (cx - 440, 1090),
                    (cx - 420, 1000), (cx - 330, 860)], t=0.6)
    c.lit(body, '#7A3618', '#240E08', rim=CYAN, rw=10, sx=-50)
    c.flat(rrect(cx + 150, 900, 120, 80, 10), '#C9C2B4', sw=6)
    c.add(f'<text x="{cx + 210}" y="{962}" font-family="Teko, sans-serif" font-size="70" font-weight="600" fill="{INK}" text-anchor="middle">00</text>')
    neck = catmull([(cx - 60, 680), (cx + 60, 680), (cx + 74, 800), (cx - 74, 800)], t=0.4)
    c.lit(neck, '#2E3348', '#12141E', rw=6, key=False)
    head = catmull(mirror([(hx, hy - 280), (hx + 136, hy - 256), (hx + 196, hy - 150), (hx + 204, hy - 20), (hx + 184, hy + 110),
                           (hx + 132, hy + 214), (hx + 60, hy + 266), (hx, hy + 276)], hx), t=0.9)
    c.lit(head, '#2C3248', '#10121C', rim=CYAN, rw=13, sx=-56, sy=-20, key=False)
    # darkness: heavy shadow from the top (cell light from below)
    cid = c.clip(head)
    c.defs.append('<radialGradient id="under" cx="0.5" cy="0.95" r="0.75"><stop offset="0" stop-color="#7FA6D6" stop-opacity="0.55"/>'
                  '<stop offset="0.55" stop-color="#3B4D78" stop-opacity="0.25"/><stop offset="1" stop-color="#05050A" stop-opacity="0.7"/></radialGradient>')
    c.add(f'<g clip-path="url(#{cid})"><path d="{head}" fill="url(#under)"/>'
          f'<path d="M{hx - 120},{hy - 120} Q{hx - 60},{hy - 150} {hx - 10},{hy - 130} M{hx + 30},{hy - 140} Q{hx + 90},{hy - 150} {hx + 130},{hy - 110}" '
          f'fill="none" stroke="#1A1D2C" stroke-width="5"/>'
          f'<path d="M{hx - 150},{hy + 120} Q{hx - 120},{hy + 170} {hx - 70},{hy + 200} M{hx + 150},{hy + 120} Q{hx + 120},{hy + 170} {hx + 70},{hy + 200}" '
          f'fill="none" stroke="#1A1D2C" stroke-width="6"/></g>')
    c.line(f'M{hx - 150},{hy + 40} Q{hx - 110},{hy + 30} {hx - 60},{hy + 52} M{hx + 60},{hy + 52} Q{hx + 110},{hy + 30} {hx + 150},{hy + 40}',
           '#22263A', 6)     # eye bags
    c.add(f'<ellipse cx="{hx}" cy="{hy - 150}" rx="22" ry="28" fill="none" stroke="{CYAN}" stroke-width="5" opacity="0.8" filter="url(#glow)"/>')  # the "0" mark
    c.end()
    # ---------------- eyes: pale glowing whites, pupils are hollow "0" rings
    c.begin(f'eyes_{eyes}')
    for k in (-1, 1):
        ex, ey = hx + k * 86, hy - 8
        if eyes == 'closed':
            c.line(f'M{ex - 54},{ey} Q{ex},{ey + 20} {ex + 54},{ey}', CYAN_SOFT, 7, glow=True)
            c.line(f'M{ex - 54},{ey} Q{ex},{ey + 20} {ex + 54},{ey}', INK, 3)
            continue
        ry = {'half': 40, 'open': 48, 'narrow': 34}[eyes]
        d = oval(ex, ey, 62, ry)
        cid = c.clip(d)
        lid = ''
        if eyes == 'half':
            lid = f'<path d="M{ex - 70},{ey - 60} L{ex + 70},{ey - 60} L{ex + 70},{ey + 2} Q{ex},{ey + 10} {ex - 70},{ey + 2} Z" fill="#141725"/>'
        if eyes == 'narrow':
            lid = (f'<path d="M{ex - 70},{ey - 60} L{ex + 70},{ey - 60} L{ex + 70},{ey - 14 + k*8} L{ex - 70},{ey - 14 - k*8} Z" fill="#141725"/>'
                   f'<path d="M{ex - 70},{ey + 60} L{ex + 70},{ey + 60} L{ex + 70},{ey + 22} L{ex - 70},{ey + 22} Z" fill="#141725"/>')
        c.add(f'<g filter="url(#glow)" opacity="0.55"><path d="{d}" fill="{CYAN_SOFT}"/></g>')
        c.add(f'<g clip-path="url(#{cid})"><path d="{d}" fill="#EEF8FF"/>'
              f'<circle cx="{ex}" cy="{ey + 4}" r="24" fill="none" stroke="{INK}" stroke-width="10"/>'
              f'<circle cx="{ex}" cy="{ey + 4}" r="13" fill="none" stroke="{CYAN}" stroke-width="3"/>{lid}</g>')
        c.add(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="7"/>')
        if eyes == 'half':
            c.line(f'M{ex - 62},{ey + 2} Q{ex},{ey + 10} {ex + 62},{ey + 2}', INK, 8)
        if eyes == 'narrow':
            c.line(f'M{ex - 62},{ey - 14 - k*8} L{ex + 62},{ey - 14 + k*8}', INK, 8)
    c.end()
    # ---------------- mouth
    c.begin(f'mouth_{mouth}')
    my = hy + 150
    if mouth == 'line':
        c.line(f'M{hx - 40},{my} L{hx + 40},{my}', INK, 6)
    elif mouth == 'flat':
        c.line(f'M{hx - 70},{my} Q{hx},{my + 4} {hx + 70},{my - 2}', INK, 7)
    elif mouth == 'smirk':
        c.line(f'M{hx - 60},{my + 4} Q{hx + 20},{my + 14} {hx + 96},{my - 30}', INK, 8)
        c.line(f'M{hx + 96},{my - 30} l10,-4', INK, 6)
    else:  # wide crescent grin with small neat teeth
        mo = f'M{hx - 140},{my - 40} Q{hx},{my + 40} {hx + 140},{my - 40} Q{hx + 100},{my + 70} {hx},{my + 80} Q{hx - 100},{my + 70} {hx - 140},{my - 40} Z'
        cid = c.clip(mo)
        teeth = ''.join(f'<rect x="{hx - 130 + i*26}" y="{my - 40}" width="22" height="80" fill="#EEF8FF"/>' for i in range(11))
        c.add(f'<g filter="url(#glow)" opacity="0.45"><path d="{mo}" fill="{CYAN_SOFT}"/></g>')
        c.add(f'<g clip-path="url(#{cid})"><path d="{mo}" fill="#05050A"/>{teeth}'
              f'<path d="M{hx - 150},{my + 22} Q{hx},{my + 66} {hx + 150},{my + 22} L{hx + 150},{my + 100} L{hx - 150},{my + 100} Z" fill="#05050A"/></g>')
        c.add(f'<path d="{mo}" fill="none" stroke="{INK}" stroke-width="7" stroke-linejoin="round"/>')
    c.end()


# =====================================================================================
#  3) MIRROR-MAN (#09) — black silhouette + one highlight colour (icy cyan). Faceted mirror mask.
# =====================================================================================
def mask_shards(hx, hy, rng):
    ring = []
    for i in range(10):
        a = math.radians(-90 + i * 36 + rng.uniform(-8, 8))
        ring.append((hx + math.cos(a) * 104, hy + math.sin(a) * 132))
    inner = []
    for i in range(5):
        a = math.radians(-60 + i * 72 + rng.uniform(-10, 10))
        inner.append((hx + math.cos(a) * 44, hy + math.sin(a) * 52))
    centre = (hx + 6, hy + 4)
    tris = []
    for i in range(10):
        a, b = ring[i], ring[(i + 1) % 10]
        m = inner[(i // 2) % 5]
        tris.append([a, b, m])
    for i in range(5):
        tris.append([inner[i], inner[(i + 1) % 5], centre])
    for i in range(5):
        tris.append([inner[i], ring[(2 * i + 1) % 10], inner[(i + 1) % 5]])
    return ring, tris


def mirror_man(c, broken=False):
    c.rim = CYAN_SOFT
    cx = 540
    hx, hy = 540, 360
    shades = ['#E9FDFF', '#A8F4FF', '#5FA9C2', '#2F5C73', '#C8F8FF', '#7FD3EA']
    c.begin('body')
    for k in (-1, 1):   # thin legs, pointed shoes
        lx = cx + k * 54
        c.lit(catmull(tube([(lx, 1240), (lx + k * 6, 1520), (lx + k * 2, 1770)], [96, 80, 70], cap=0.15), t=0.8), SIL, SIL_SH, rim=CYAN_SOFT, rw=10, key=False)
        c.lit(catmull([(lx - 40, 1750), (lx + 40, 1750), (lx + k * 140, 1806), (lx + k * 130, 1818), (lx - k * 50, 1818)], t=0.5), SIL, SIL_SH, rim=CYAN_SOFT, rw=8, key=False)
    coat = catmull([(cx - 90, 560), (cx + 90, 560), (cx + 200, 620), (cx + 216, 760), (cx + 190, 1000), (cx + 210, 1240),
                    (cx + 250, 1400), (cx + 40, 1390), (cx, 1300), (cx - 40, 1390), (cx - 250, 1400), (cx - 210, 1240),
                    (cx - 190, 1000), (cx - 216, 760), (cx - 200, 620)], t=0.6)
    c.lit(coat, SIL, SIL_SH, rim=CYAN_SOFT, rw=12, key=False)
    c.line(f'M{cx},{640} L{cx},{1300}', '#1C2030', 5)
    c.line(f'M{cx - 190},{1000} Q{cx},{1030} {cx + 190},{1000}', '#1C2030', 6)          # waist seam
    for k in (-1, 1):   # tall collar
        c.lit(catmull([(cx + k * 40, 570), (cx + k * 70, 470), (cx + k * 150, 450), (cx + k * 196, 620)], t=0.6), '#141724', SIL_SH, rim=CYAN_SOFT, rw=10, key=False, sw=8)
    # arm down (viewer left)
    c.lit(catmull(tube([(cx - 190, 640), (cx - 236, 900), (cx - 232, 1130)], [100, 86, 76], cap=0.15), t=0.8), SIL, SIL_SH, rim=CYAN_SOFT, rw=10, key=False)
    fist(c, cx - 232, 1140, 94, 1.0, '#11131D', SIL_SH, INK)
    # arm up holding the prism (viewer right)
    c.lit(catmull(tube([(cx + 190, 640), (cx + 260, 880), (cx + 150, 860)], [100, 86, 76], cap=0.15), t=0.8), SIL, SIL_SH, rim=CYAN_SOFT, rw=10, key=False)
    c.lit(catmull([(cx + 150, 830), (cx + 110, 812), (cx + 60, 820), (cx + 52, 850), (cx + 96, 872), (cx + 150, 892)], t=0.7), '#11131D', SIL_SH, rim=CYAN_SOFT, rw=8, key=False, sw=7)
    c.end()
    c.begin('prism')
    px, py = cx + 70, 770
    tri = poly([(px, py - 60), (px + 52, py + 34), (px - 52, py + 34)])
    c.glow(f'<path d="{tri}" fill="{CYAN_SOFT}" opacity="0.6"/>')
    c.flat(tri, '#DFFBFF', sw=6)
    c.flat(poly([(px, py - 60), (px + 52, py + 34), (px + 4, py + 34)]), '#7FD3EA', sw=0)
    c.line(f'M{px - 140},{py + 10} L{px - 30},{py}', CYAN_SOFT, 4, glow=True)              # light beam in / rainbow-less out
    c.line(f'M{px + 40},{py} L{px + 170},{py - 40} M{px + 40},{py + 8} L{px + 170},{py + 30}', CYAN_SOFT, 3, glow=True)
    c.end()
    # ---------------- head + mirror mask
    c.begin('head')
    neck = catmull([(hx - 40, 470), (hx + 40, 470), (hx + 46, 580), (hx - 46, 580)], t=0.4)
    c.lit(neck, SIL, SIL_SH, rim=CYAN_SOFT, rw=8, key=False)
    head = oval(hx, hy, 116, 146)
    c.lit(head, SIL, SIL_SH, rim=CYAN_SOFT, rw=12, key=False)
    c.lit(catmull([(hx - 118, hy - 40), (hx - 110, hy - 130), (hx, hy - 168), (hx + 112, hy - 130), (hx + 120, hy - 40),
                   (hx + 70, hy - 110), (hx, hy - 124), (hx - 70, hy - 110)], t=0.6), '#11131D', SIL_SH, rim=CYAN_SOFT, rw=10, key=False)  # slick hair
    c.end()
    rng = random.Random(9)
    ring, tris = mask_shards(hx, hy + 20, rng)
    c.begin('mask_broken' if broken else 'mask')
    if broken:
        c.flat(oval(hx, hy + 20, 100, 128), '#05050A', sw=0)                                  # void under the mask
        c.glow(f'<circle cx="{hx + 34}" cy="{hy + 6}" r="9" fill="{CYAN_SOFT}"/>')            # one eye glinting through
    missing = {2, 6, 13, 17} if broken else set()
    for i, t in enumerate(tris):
        if i in missing:
            continue
        col = shades[(i * 7 + 3) % len(shades)]
        if broken:
            mx = sum(p[0] for p in t) / 3 - hx
            my = sum(p[1] for p in t) / 3 - (hy + 20)
            L = math.hypot(mx, my) or 1
            push = rng.uniform(6, 22)
            dx, dy = mx / L * push, my / L * push
            rot = rng.uniform(-8, 8)
            ccx, ccy = sum(p[0] for p in t) / 3, sum(p[1] for p in t) / 3
            tr = f'translate({dx:.1f},{dy:.1f}) rotate({rot:.1f} {ccx:.1f} {ccy:.1f})'
        else:
            tr = ''
        c.flat(poly(t), col, sw=4, transform=tr)
    if not broken:
        c.line(f'M{hx - 60},{hy - 70} L{hx - 10},{hy - 100} M{hx - 70},{hy - 40} L{hx - 40},{hy - 56}', '#FFFFFF', 6)   # reflection streaks
        c.add(f'<path d="{poly(ring)}" fill="none" stroke="{INK}" stroke-width="9" stroke-linejoin="round"/>')
    c.end()
    if broken:   # shards falling in slow motion (own layer to animate)
        c.begin('falling_shards')
        for i in sorted(missing):
            t = tris[i]
            ccx, ccy = sum(p[0] for p in t) / 3, sum(p[1] for p in t) / 3
            dx, dy = rng.uniform(-120, 160), rng.uniform(240, 520)
            rot = rng.uniform(-60, 60)
            tr = f'translate({dx:.1f},{dy:.1f}) rotate({rot:.1f} {ccx:.1f} {ccy:.1f})'
            c.flat(poly(t), shades[i % len(shades)], sw=4, transform=tr)
            c.line(f'M{ccx + dx:.1f},{ccy + dy - 30:.1f} l0,-80', CYAN_SOFT, 3, op=0.6)
        c.end()


# =====================================================================================
#  4) SIGNAL-GIRL (#17) — black silhouette + one highlight colour (neon red-orange). Radio + cables.
# =====================================================================================
def signal_girl(c, waves=True):
    c.rim = RED
    cx = 540
    hx, hy = 540, 400
    H = RED
    c.begin('body')
    for k in (-1, 1):   # baggy cargo pants + boots
        lx = cx + k * 70
        c.lit(catmull(tube([(lx, 1080), (lx + k * 20, 1400), (lx + k * 14, 1680)], [150, 140, 120], cap=0.15), t=0.8), SIL, SIL_SH, rim=H, rw=10, key=False)
        c.flat(rrect(lx + k * 40 - 34, 1300, 68, 90, 10), '#141724', sw=5)                     # side pocket
        c.lit(catmull([(lx - 66, 1640), (lx + 66, 1640), (lx + 74, 1760), (lx + k * 100, 1790), (lx + k * 104, 1818),
                       (lx - k * 76, 1818)], t=0.5), '#10121B', SIL_SH, rim=H, rw=8, key=False)
    # cropped puffy jacket
    jacket = catmull([(cx - 110, 610), (cx + 110, 610), (cx + 210, 660), (cx + 230, 800), (cx + 210, 1040), (cx + 120, 1090),
                      (cx - 120, 1090), (cx - 210, 1040), (cx - 230, 800), (cx - 210, 660)], t=0.6)
    c.lit(jacket, SIL, SIL_SH, rim=H, rw=12, key=False)
    c.line(f'M{cx - 214},{860} Q{cx},{890} {cx + 214},{860} M{cx - 210},{960} Q{cx},{990} {cx + 210},{960}', '#1C2030', 6)
    c.line(f'M{cx},{640} L{cx},{1086}', '#1C2030', 5)
    # arm down (viewer left) with cable coiled around the forearm
    c.lit(catmull(tube([(cx - 200, 680), (cx - 250, 920), (cx - 260, 1130)], [112, 96, 84], cap=0.15), t=0.8), SIL, SIL_SH, rim=H, rw=10, key=False)
    fist(c, cx - 262, 1140, 94, 1.0, '#11131D', SIL_SH, INK)
    c.end()
    c.begin('cables')
    coil = ' '.join(f'M{cx - 304},{960 + i*34} Q{cx - 250},{940 + i*34} {cx - 206},{972 + i*34}' for i in range(5))
    c.line(coil, '#20232F', 14)
    c.line(coil, H, 3, glow=True)
    trail = catmull([(cx - 230, 1120), (cx - 300, 1300), (cx - 220, 1500), (cx - 330, 1650), (cx - 420, 1800), (cx - 520, 1810)], closed=False, t=0.8)
    c.line(trail, '#20232F', 14)
    c.line(trail, H, 3, glow=True)
    trail2 = catmull([(cx + 60, 1080), (cx + 120, 1240), (cx + 260, 1300), (cx + 330, 1500), (cx + 300, 1700), (cx + 460, 1810)], closed=False, t=0.8)
    c.line(trail2, '#20232F', 12)
    c.line(trail2, H, 2.5, glow=True)
    c.end()
    c.begin('radio_arm')
    sp = [(cx + 200, 680), (cx + 290, 900), (cx + 236, 700)]
    c.lit(catmull(tube(sp, [112, 96, 84], cap=0.15), t=0.8), SIL, SIL_SH, rim=H, rw=10, key=False)
    c.end()
    c.begin('radio')
    rx, ry = cx + 250, 600
    c.lit(rrect(rx - 56, ry - 100, 112, 190, 18), '#151826', SIL_SH, rim=H, rw=10, key=False)
    c.line(f'M{rx + 30},{ry - 100} L{rx + 46},{ry - 220}', INK, 10)
    c.glow(f'<circle cx="{rx + 46}" cy="{ry - 224}" r="10" fill="{H}"/>')
    c.glow(f'<circle cx="{rx}" cy="{ry - 30}" r="30" fill="none" stroke="{H}" stroke-width="6"/>'
           f'<path d="M{rx},{ry - 30} L{rx + 18},{ry - 50}" stroke="{H}" stroke-width="6" stroke-linecap="round"/>'
           f'<rect x="{rx - 36}" y="{ry + 20}" width="72" height="44" rx="6" fill="{H}" opacity="0.85"/>')
    c.add(f'<path d="M{rx - 26},{ry + 50} l12,-16 l12,10 l12,-20 l12,14 l12,-8" fill="none" stroke="#2A0806" stroke-width="5"/>')
    fist(c, rx - 10, ry + 70, -110, 1.05, '#11131D', SIL_SH, INK)
    c.end()
    if waves:
        c.begin('signal_waves')
        for i in range(4):
            r = 90 + i * 70
            c.line(f'M{rx + 60 + r*0.2:.0f},{ry - 220 - r*0.9:.0f} A{r},{r} 0 0 1 {rx + 60 + r*0.95:.0f},{ry - 220 + r*0.1:.0f}', H, 6 - i, op=1 - i * 0.2, glow=True)
        c.end()
    # ---------------- head: asymmetric bob, big headphones with antenna, glowing eye slits
    c.begin('head')
    c.lit(catmull([(hx - 40, 520), (hx + 40, 520), (hx + 48, 630), (hx - 48, 630)], t=0.4), SIL, SIL_SH, rim=H, rw=8, key=False)
    hair_back = catmull([(hx - 150, hy + 20), (hx - 160, hy - 110), (hx - 90, hy - 180), (hx + 20, hy - 196), (hx + 130, hy - 160),
                         (hx + 172, hy - 60), (hx + 176, hy + 120), (hx + 150, hy + 190), (hx + 110, hy + 110), (hx - 120, hy + 110)], t=0.6)
    c.lit(hair_back, '#0A0B11', SIL_SH, rim=H, rw=10, key=False)
    face = oval(hx - 6, hy + 10, 112, 136)
    c.lit(face, '#151826', SIL_SH, rim=H, rw=10, key=False)
    bang = catmull([(hx - 120, hy - 70), (hx - 80, hy - 160), (hx + 40, hy - 180), (hx + 150, hy - 120), (hx + 166, hy + 20),
                    (hx + 150, hy + 150), (hx + 118, hy + 60), (hx + 70, hy - 30), (hx + 20, hy - 70), (hx - 50, hy - 66)], t=0.5)
    c.lit(bang, '#0A0B11', SIL_SH, rim=H, rw=10, key=False)
    for k in (-1, 1):    # eye slits (one hidden under the bang on the right)
        ex = hx - 50 if k < 0 else hx + 40
        c.glow(f'<path d="M{ex - 30},{hy + 18} Q{ex},{hy + 4} {ex + 30},{hy + 14} Q{ex},{hy + 26} {ex - 30},{hy + 18} Z" fill="{H}"/>')
    c.line(f'M{hx - 40},{hy + 94} L{hx + 6},{hy + 90}', '#2A2D3C', 5)
    # headphones
    c.lit(catmull([(hx - 170, hy - 40), (hx - 150, hy - 190), (hx, hy - 236), (hx + 150, hy - 190), (hx + 176, hy - 40),
                   (hx + 150, hy - 40), (hx + 128, hy - 170), (hx, hy - 206), (hx - 126, hy - 170), (hx - 146, hy - 40)], t=0.6), '#151826', SIL_SH, rim=H, rw=8, key=False, sw=7)
    for k in (-1, 1):
        c.lit(rrect(hx + k * 160 - 42, hy - 70, 84, 140, 34), '#151826', SIL_SH, rim=H, rw=10, key=False)
        c.glow(f'<circle cx="{hx + k*160}" cy="{hy}" r="22" fill="none" stroke="{H}" stroke-width="5"/>')
    c.line(f'M{hx + 186},{hy - 50} L{hx + 280},{hy - 210}', INK, 9)
    c.glow(f'<circle cx="{hx + 284}" cy="{hy - 216}" r="11" fill="{H}"/>')
    c.end()


# =====================================================================================
def build(outdir):
    os.makedirs(outdir, exist_ok=True)

    def save(name, c, only=None, bg=GREEN, hide=None):
        # rig layers are exported clean (no grain): add film grain once over the whole frame in the editor
        open(os.path.join(outdir, name + '.svg'), 'w').write(c.svg(bg, only=only, hide=hide, grain=only is None))

    # Rudra: full + alpha + every layer (all variants drawn, hidden except the requested ones)
    c = D(seed=21)
    rudra(c)
    save('rudra_full', c)
    save('rudra_full_alpha', c, bg=None)
    for L in c.layers:
        save(f'rudra_layer_{L}', c, only=[L], bg=None)
    for e in EYES_R:
        cc = D(seed=21); rudra(cc, eyes=e); save(f'rudra_layer_eyes_{e}', cc, only=[f'eyes_{e}'], bg=None)
    for j in JAWS_R:
        cc = D(seed=21); rudra(cc, jaw=j); save(f'rudra_layer_jaw_{j}', cc, only=[f'jaw_{j}'], bg=None)
    for b in ('ok', 'alert'):
        cc = D(seed=21); rudra(cc, band_state=b); save(f'rudra_layer_scanband_{b}', cc, only=['scanband'], bg=None)
    # Shunya: 5 expressions, 1080x1080
    for name, (e, m) in S_EXPR.items():
        c = D(1080, 1080, seed=31)
        shunya(c, e, m)
        save(f'shunya_{name}', c)
        save(f'shunya_{name}_alpha', c, bg=None)
        save(f'shunya_layer_eyes_{e}', c, only=[f'eyes_{e}'], bg=None)
        save(f'shunya_layer_mouth_{m}', c, only=[f'mouth_{m}'], bg=None)
    save('shunya_layer_base', c, only=['base'], bg=None)
    # Mirror-Man
    for broken in (False, True):
        c = D(seed=41)
        mirror_man(c, broken)
        n = 'mirror_man_broken_mask' if broken else 'mirror_man'
        save(n, c)
        save(n + '_alpha', c, bg=None)
        if broken:
            save('mirror_man_layer_falling_shards', c, only=['falling_shards'], bg=None)
    # Signal-Girl
    c = D(seed=51)
    signal_girl(c)
    save('signal_girl', c)
    save('signal_girl_alpha', c, bg=None)
    save('signal_girl_no_waves_alpha', c, bg=None, hide=['signal_waves'])
    save('signal_girl_layer_signal_waves', c, only=['signal_waves'], bg=None)


if __name__ == '__main__':
    build(os.path.join(HERE, 'svg'))
    print('svg ok')
