"""
2D character toolkit - "indie ink" style (thick wobbly ink outline, pink skin,
flat cel shading, hatch texture, blush + freckles).
Every character is pure SVG, built from code. Coordinates are on a 1080x1920 (9:16) canvas.
"""
import math, random

INK = '#1d1412'
GREEN = '#00FF00'   # chroma-key background

# ---------------------------------------------------------------- palette
P = dict(
    skin='#F4A3AE', skin_sh='#E27587', skin_line='#B9455C',
    oldskin='#EE8798', oldskin_sh='#D25C74',
    blush='#F2667A', freckle='#C0624A',
    mouth='#4A1620', tongue='#E0566B', teeth='#FBF6EC',
    white='#F7F3EA', eyewhite='#FBF8F1',
    blond='#F6D23C', blond_sh='#D9A12A', blond_line='#A86B1E',
    gray_hair='#DCDDE3', gray_hair_sh='#A9ABB8',
    brown_hair='#8A5A33', brown_hair_sh='#64401F',
    black_hair='#24212B', black_hair_sh='#111015',
    denim='#7C9BD6', denim_sh='#5A77B8', denim_line='#3E5A97',
    navy='#33407A', navy_sh='#222C5A', navy_line='#151C3F',
    khaki='#D98A3D', khaki_sh='#B4682A', khaki_line='#86471A',
    cream='#EFE8D8', cream_sh='#CBBFA9', cream_line='#9C8F78',
    straw='#C2A45E', straw_sh='#977A3E', straw_line='#6D5528',
    tan='#DDA24F', tan_sh='#B37A33', tan_line='#7E5220',
    red='#D9534F', red_sh='#AE3A3A', red_line='#7C2222',
    skyblue='#A9C1EA', skyblue_sh='#8099CF', skyblue_line='#5A73AA',
    black='#2A2A36', black_sh='#16161F', black_line='#05050A',
    slate='#8C93A6', slate_sh='#6A7187', slate_line='#4A5068',
    gold='#F2BE3A', gold_sh='#C98F1E',
    boot='#7A4A2A', boot_sh='#58331B',
    yellow='#F7CD2E', yellow_sh='#D6A419', yellow_line='#9A7310',
    purple='#8E7CC8', purple_sh='#6D5BAA', purple_line='#4B3C86',
    rose='#E98AA6', rose_sh='#C9668A', rose_line='#933E5F',
    iris_blue='#4C8FE0', iris_brown='#7A4B2B', iris_dark='#2B2B3A',
)


# ---------------------------------------------------------------- geometry
def catmull(pts, closed=True, t=1.0):
    """Smooth path through points (Catmull-Rom -> cubic Bezier)."""
    n = len(pts)
    if n < 3:
        return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts)
    d = f'M{pts[0][0]:.1f},{pts[0][1]:.1f}'
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        p0 = pts[(i - 1) % n] if (closed or i > 0) else pts[i]
        p1 = pts[i]
        p2 = pts[(i + 1) % n]
        p3 = pts[(i + 2) % n] if (closed or i + 2 < n) else pts[(i + 1) % n]
        c1 = (p1[0] + (p2[0] - p0[0]) / 6 * t, p1[1] + (p2[1] - p0[1]) / 6 * t)
        c2 = (p2[0] - (p3[0] - p1[0]) / 6 * t, p2[1] - (p3[1] - p1[1]) / 6 * t)
        d += f' C{c1[0]:.1f},{c1[1]:.1f} {c2[0]:.1f},{c2[1]:.1f} {p2[0]:.1f},{p2[1]:.1f}'
    return d + (' Z' if closed else '')


def poly(pts, closed=True):
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + (' Z' if closed else '')


def mirror(half, cx):
    """half = right-side outline from top-centre to bottom-centre -> full closed outline."""
    left = [(2 * cx - x, y) for x, y in reversed(half[1:-1])]
    return half + left


def tube(pts, widths, cap=0.55):
    """Outline of a limb following a polyline skeleton with per-joint widths."""
    n = len(pts)
    L, R = [], []
    for i in range(n):
        if i == 0:
            dx, dy = pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]
        elif i == n - 1:
            dx, dy = pts[-1][0] - pts[-2][0], pts[-1][1] - pts[-2][1]
        else:
            dx, dy = pts[i + 1][0] - pts[i - 1][0], pts[i + 1][1] - pts[i - 1][1]
        ln = math.hypot(dx, dy) or 1
        nx, ny = -dy / ln, dx / ln
        w = widths[i] / 2
        L.append((pts[i][0] + nx * w, pts[i][1] + ny * w))
        R.append((pts[i][0] - nx * w, pts[i][1] - ny * w))
    # end caps
    dx, dy = pts[-1][0] - pts[-2][0], pts[-1][1] - pts[-2][1]
    ln = math.hypot(dx, dy) or 1
    end = (pts[-1][0] + dx / ln * widths[-1] * cap / 2 * 0.6, pts[-1][1] + dy / ln * widths[-1] * cap / 2 * 0.6)
    dx, dy = pts[1][0] - pts[0][0], pts[1][1] - pts[0][1]
    ln = math.hypot(dx, dy) or 1
    start = (pts[0][0] - dx / ln * widths[0] * cap / 2 * 0.6, pts[0][1] - dy / ln * widths[0] * cap / 2 * 0.6)
    return L + [end] + list(reversed(R)) + [start]


def bbox_of(d):
    import re
    nums = [float(v) for v in re.findall(r'-?\d+\.?\d*', d)]
    xs, ys = nums[0::2], nums[1::2]
    return min(xs), min(ys), max(xs), max(ys)


def lerp(a, b, t):
    return (a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t)


# ---------------------------------------------------------------- SVG builder
class Canvas:
    def __init__(self, w=1080, h=1920, seed=1):
        self.w, self.h = w, h
        self.defs, self.body = [], []
        self.n = 0
        self.rng = random.Random(seed)

    def uid(self, p='i'):
        self.n += 1
        return f'{p}{self.n}'

    def add(self, s):
        self.body.append(s)

    # a filled shape with ink outline, hard cel shadow (light from upper-left)
    # and optional hatch texture
    def shape(self, d, fill, shade=None, off=(-22, -14), sw=5.5, hatch=None,
              stroke=INK, opacity=1, transform=''):
        tr = f' transform="{transform}"' if transform else ''
        out = [f'<g{tr}>']
        if shade or hatch:
            cid = self.uid('c')
            self.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
            out.append(f'<g clip-path="url(#{cid})">')
            if shade:
                out.append(f'<path d="{d}" fill="{shade}"/>')
                out.append(f'<path d="{d}" transform="translate({off[0]},{off[1]})" fill="{fill}"/>')
            else:
                out.append(f'<path d="{d}" fill="{fill}"/>')
            if hatch:
                out.append(self.hatch(d, **hatch))
            out.append('</g>')
        else:
            out.append(f'<path d="{d}" fill="{fill}" opacity="{opacity}"/>')
        if stroke:
            out.append(f'<path d="{d}" fill="none" stroke="{stroke}" stroke-width="{sw}" '
                       f'stroke-linejoin="round" stroke-linecap="round"/>')
        out.append('</g>')
        self.add(''.join(out))

    def hatch(self, d, color, n=40, length=(14, 30), angle=70, jitter=25, width=2.4, box=None):
        x0, y0, x1, y1 = box or bbox_of(d)
        s = []
        for _ in range(n):
            x, y = self.rng.uniform(x0, x1), self.rng.uniform(y0, y1)
            a = math.radians(angle + self.rng.uniform(-jitter, jitter))
            L = self.rng.uniform(*length)
            ex, ey = x + math.cos(a) * L, y + math.sin(a) * L
            mx, my = (x + ex) / 2 + self.rng.uniform(-3, 3), (y + ey) / 2 + self.rng.uniform(-3, 3)
            s.append(f'M{x:.1f},{y:.1f} Q{mx:.1f},{my:.1f} {ex:.1f},{ey:.1f}')
        return (f'<path d="{" ".join(s)}" fill="none" stroke="{color}" stroke-width="{width}" '
                f'stroke-linecap="round" opacity="0.85"/>')

    def line(self, d, color=INK, w=4, opacity=1, fill='none'):
        self.add(f'<path d="{d}" fill="{fill}" stroke="{color}" stroke-width="{w}" '
                 f'stroke-linecap="round" stroke-linejoin="round" opacity="{opacity}"/>')

    def circle(self, x, y, r, fill, stroke=INK, sw=4.5):
        st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
        self.add(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{r:.1f}" fill="{fill}"{st}/>')

    def ellipse(self, x, y, rx, ry, fill, stroke=INK, sw=4.5, rot=0, opacity=1):
        st = f' stroke="{stroke}" stroke-width="{sw}"' if stroke else ''
        self.add(f'<ellipse cx="{x:.1f}" cy="{y:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="{fill}"{st} '
                 f'opacity="{opacity}" transform="rotate({rot} {x:.1f} {y:.1f})"/>')

    def group(self, start=True, attrs=''):
        self.add(f'<g {attrs}>' if start else '</g>')

    def svg(self, bg=GREEN, title=''):
        filt = '''
<filter id="wobble" x="-5%" y="-5%" width="110%" height="110%">
  <feTurbulence type="fractalNoise" baseFrequency="0.018" numOctaves="2" seed="7" result="n"/>
  <feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="R" yChannelSelector="G" result="w"/>
  <feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="1" seed="3" result="g"/>
  <feColorMatrix in="g" type="matrix" values="0 0 0 0 0.1  0 0 0 0 0.05  0 0 0 0 0.05  0 0 0 0.10 0" result="g2"/>
  <feComposite in="g2" in2="w" operator="in" result="grain"/>
  <feMerge><feMergeNode in="w"/><feMergeNode in="grain"/></feMerge>
</filter>'''
        bgrect = f'<rect width="{self.w}" height="{self.h}" fill="{bg}"/>' if bg else ''
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{self.w}" height="{self.h}" '
                f'viewBox="0 0 {self.w} {self.h}"><title>{title}</title><defs>{filt}{"".join(self.defs)}</defs>'
                f'{bgrect}<g id="character" filter="url(#wobble)">{"".join(self.body)}</g></svg>')


# ---------------------------------------------------------------- body parts
def hand(c, x, y, ang, s=1.0, skin=None, sh=None, fist=False, open_palm=False, flip=False, point=False):
    """Mitten-style hand. (x,y)=wrist, ang=direction the hand points (deg, 90=down)."""
    skin = skin or P['skin']; sh = sh or P['skin_sh']
    if fist:
        pts = [(0, -24), (30, -30), (58, -22), (66, 0), (60, 24), (30, 32), (0, 26), (-6, 0)]
    elif open_palm:
        pts = [(0, -26), (34, -34), (80, -36), (96, -20), (98, 0), (96, 18), (82, 30), (34, 34), (0, 26), (-6, 0)]
    else:
        pts = [(0, -24), (34, -30), (66, -24), (82, -8), (84, 8), (70, 24), (34, 30), (0, 24), (-6, 0)]
    pts = [(px * s, py * s) for px, py in pts]
    d = catmull(pts)
    if point:  # index finger extended
        pts = [(0, -24), (30, -30), (60, -24), (122, -20), (128, -8), (120, 2), (64, 6), (66, 22), (34, 30), (0, 24), (-6, 0)]
        pts = [(px * s, py * s) for px, py in pts]
        d = catmull(pts, t=0.7)
    tr = f'translate({x:.1f},{y:.1f}) rotate({ang - 0:.1f})' + (' scale(1,-1)' if flip else '')
    c.shape(d, skin, sh, off=(-8, -8), sw=5, transform=tr)
    # thumb
    th = catmull([(10 * s, -20 * s), (34 * s, -44 * s), (52 * s, -46 * s), (54 * s, -32 * s), (36 * s, -16 * s)])
    c.shape(th, skin, sh, off=(-6, -6), sw=5, transform=tr)
    # finger lines
    if point:
        lines = f'M{40*s:.1f},{8*s:.1f} Q{52*s:.1f},{12*s:.1f} {60*s:.1f},{18*s:.1f}'
    elif fist:
        lines = ' '.join(f'M{40*s:.1f},{yy*s:.1f} Q{56*s:.1f},{(yy+3)*s:.1f} {62*s:.1f},{(yy+6)*s:.1f}' for yy in (-12, 2, 14))
    elif open_palm:
        lines = ' '.join(f'M{48*s:.1f},{yy*s:.1f} L{94*s:.1f},{(yy*1.05)*s:.1f}' for yy in (-18, 0, 16))
    else:
        lines = ' '.join(f'M{46*s:.1f},{yy*s:.1f} Q{66*s:.1f},{(yy+2)*s:.1f} {80*s:.1f},{(yy+4)*s:.1f}' for yy in (-12, 2, 14))
    c.add(f'<path d="{lines}" transform="{tr}" fill="none" stroke="{INK}" stroke-width="3.5" stroke-linecap="round"/>')
    # knuckle wrinkles
    c.add(f'<path d="M{20*s},{-6*s} q6,-4 10,0 M{22*s},{8*s} q6,-3 9,1" transform="{tr}" fill="none" '
          f'stroke="{P["skin_line"]}" stroke-width="2.5" stroke-linecap="round"/>')


def ear(c, x, y, side, s=1.0, skin=None, sh=None):
    skin = skin or P['skin']; sh = sh or P['skin_sh']
    k = side
    pts = [(x, y - 42 * s), (x + k * 26 * s, y - 50 * s), (x + k * 40 * s, y - 26 * s),
           (x + k * 36 * s, y + 6 * s), (x + k * 22 * s, y + 34 * s), (x, y + 34 * s)]
    c.shape(catmull(pts), skin, sh, off=(-6 * k, -5), sw=5)
    c.line(f'M{x + k*8*s:.1f},{y - 28*s:.1f} Q{x + k*28*s:.1f},{y - 32*s:.1f} {x + k*24*s:.1f},{y - 4*s:.1f} '
           f'Q{x + k*20*s:.1f},{y + 10*s:.1f} {x + k*10*s:.1f},{y + 16*s:.1f}', P['skin_line'], 4)


def eye(c, x, y, kind='dot', s=1.0, iris=None, look=(0, 0), lid=0.0, side=1):
    """kind: dot | iris | stern | wide | closed | small"""
    iris = iris or P['iris_blue']
    if kind == 'closed':
        c.line(f'M{x-30*s:.1f},{y:.1f} Q{x:.1f},{y+16*s:.1f} {x+30*s:.1f},{y:.1f}', INK, 6)
        return
    rx, ry = {'dot': (32, 38), 'iris': (36, 30), 'stern': (38, 22), 'wide': (40, 46), 'small': (22, 18)}[kind]
    rx, ry = rx * s, ry * s
    cid = c.uid('e')
    d = f'M{x-rx:.1f},{y:.1f} A{rx:.1f},{ry:.1f} 0 1 0 {x+rx:.1f},{y:.1f} A{rx:.1f},{ry:.1f} 0 1 0 {x-rx:.1f},{y:.1f} Z'
    c.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
    lx, ly = x + look[0] * s, y + look[1] * s
    inner = f'<path d="{d}" fill="{P["eyewhite"]}"/>'
    if kind in ('iris', 'stern', 'wide'):
        r = {'iris': 19, 'stern': 17, 'wide': 15}[kind] * s
        inner += (f'<circle cx="{lx:.1f}" cy="{ly:.1f}" r="{r:.1f}" fill="{iris}" stroke="{INK}" stroke-width="3"/>'
                  f'<circle cx="{lx:.1f}" cy="{ly:.1f}" r="{r*0.45:.1f}" fill="{INK}"/>'
                  f'<circle cx="{lx - r*0.4:.1f}" cy="{ly - r*0.4:.1f}" r="{r*0.25:.1f}" fill="#fff"/>')
    else:
        r = (7 if kind == 'dot' else 6) * s
        inner += f'<circle cx="{lx:.1f}" cy="{ly:.1f}" r="{r:.1f}" fill="{INK}"/>'
    # eyelid (skin colour) covering top part
    if lid > 0:
        ly2 = y - ry + 2 * ry * lid
        inner += (f'<path d="M{x-rx-5:.1f},{y-ry-5:.1f} L{x+rx+5:.1f},{y-ry-5:.1f} L{x+rx+5:.1f},{ly2 - 4*side*s:.1f} '
                  f'L{x-rx-5:.1f},{ly2 + 4*side*s:.1f} Z" fill="{P["skin_sh"]}"/>'
                  f'<path d="M{x-rx-5:.1f},{ly2 + 4*side*s:.1f} L{x+rx+5:.1f},{ly2 - 4*side*s:.1f}" stroke="{INK}" stroke-width="6"/>')
    c.add(f'<g clip-path="url(#{cid})">{inner}</g>')
    c.add(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="5"/>')
    # heavy upper lash line
    c.line(f'M{x-rx-4:.1f},{y-ry*0.1:.1f} Q{x-rx*0.6:.1f},{y-ry*1.15:.1f} {x:.1f},{y-ry*1.05:.1f} '
           f'Q{x+rx*0.7:.1f},{y-ry*1.0:.1f} {x+rx+4:.1f},{y-ry*0.2:.1f}', INK, 7)


def brow(c, x, y, kind, side, s=1.0, color=INK):
    k = side
    if kind == 'bushy':  # white old-man brows, drawn as a cloud of strokes
        strokes = []
        for i in range(22):
            t = i / 21
            bx = x - k * 46 * s + k * 92 * s * t
            by = y - math.sin(t * math.pi) * 14 * s
            a = math.radians(-90 + k * (30 + 50 * t) + c.rng.uniform(-20, 20))
            L = c.rng.uniform(16, 30) * s
            strokes.append(f'M{bx:.1f},{by + 8:.1f} l{math.cos(a)*L:.1f},{math.sin(a)*L:.1f}')
        c.add(f'<path d="{" ".join(strokes)}" stroke="{INK}" stroke-width="8" stroke-linecap="round"/>')
        c.add(f'<path d="{" ".join(strokes)}" stroke="{color}" stroke-width="4.5" stroke-linecap="round"/>')
        return
    if kind == 'angry':
        pts = [(x - k * 44 * s, y - 14 * s), (x + k * 6 * s, y - 2 * s), (x + k * 40 * s, y + 12 * s)]
    elif kind == 'worried':
        pts = [(x - k * 44 * s, y + 8 * s), (x, y - 6 * s), (x + k * 40 * s, y - 18 * s)]
    elif kind == 'raised':
        pts = [(x - k * 44 * s, y + 4 * s), (x, y - 20 * s), (x + k * 44 * s, y - 6 * s)]
    else:  # flat
        pts = [(x - k * 44 * s, y), (x, y - 8 * s), (x + k * 42 * s, y - 2 * s)]
    w = 11 if kind != 'thin' else 6
    c.line(catmull(pts, closed=False), color, w * s)


def nose(c, x, y, kind='long', s=1.0, skin_sh=None):
    sh = skin_sh or P['skin_sh']
    if kind == 'long':
        d = (f'M{x - 4*s:.1f},{y - 70*s:.1f} C{x - 2*s:.1f},{y - 30*s:.1f} {x + 24*s:.1f},{y + 10*s:.1f} {x + 22*s:.1f},{y + 30*s:.1f} '
             f'C{x + 20*s:.1f},{y + 44*s:.1f} {x - 4*s:.1f},{y + 46*s:.1f} {x - 14*s:.1f},{y + 36*s:.1f}')
        c.add(f'<path d="{d} Q{x-6*s:.1f},{y:.1f} {x - 4*s:.1f},{y - 70*s:.1f} Z" fill="{sh}" opacity="0.7"/>')
        c.line(d, INK, 5.5)
        c.line(f'M{x - 22*s:.1f},{y + 30*s:.1f} q6,8 14,4', INK, 4.5)
    elif kind == 'big':
        d = catmull([(x - 10*s, y - 60*s), (x + 18*s, y - 10*s), (x + 36*s, y + 22*s), (x + 18*s, y + 46*s),
                     (x - 18*s, y + 46*s), (x - 36*s, y + 22*s), (x - 18*s, y - 10*s)])
        c.shape(d, P['oldskin'], sh, off=(-8, -6), sw=5)
        c.line(f'M{x - 18*s:.1f},{y + 32*s:.1f} q5,6 10,2 M{x + 10*s:.1f},{y + 34*s:.1f} q5,4 10,-2', INK, 4)
    elif kind == 'button':
        c.ellipse(x, y + 16 * s, 20 * s, 15 * s, sh, INK, 4.5)
        c.circle(x - 6 * s, y + 10 * s, 4 * s, '#fff', None)
    elif kind == 'hook':
        d = (f'M{x + 2*s:.1f},{y - 70*s:.1f} C{x + 30*s:.1f},{y - 30*s:.1f} {x + 50*s:.1f},{y + 20*s:.1f} {x + 30*s:.1f},{y + 40*s:.1f} '
             f'C{x + 16*s:.1f},{y + 52*s:.1f} {x - 2*s:.1f},{y + 44*s:.1f} {x - 10*s:.1f},{y + 36*s:.1f}')
        c.add(f'<path d="{d} Q{x:.1f},{y:.1f} {x + 2*s:.1f},{y - 70*s:.1f} Z" fill="{sh}" opacity="0.75"/>')
        c.line(d, INK, 5.5)


def mouth(c, x, y, kind='flat', s=1.0, w=1.0):
    W = 44 * s * w
    if kind == 'flat':
        c.line(f'M{x - W:.1f},{y:.1f} Q{x:.1f},{y + 6*s:.1f} {x + W:.1f},{y - 2*s:.1f}', INK, 5.5)
        c.line(f'M{x - W*0.5:.1f},{y + 16*s:.1f} Q{x:.1f},{y + 22*s:.1f} {x + W*0.5:.1f},{y + 16*s:.1f}', P['skin_line'], 4)
    elif kind == 'lips':  # small coral lips like the stern cowboy
        d = catmull([(x - W, y), (x - W * 0.4, y - 8 * s), (x, y - 4 * s), (x + W * 0.4, y - 8 * s), (x + W, y),
                     (x + W * 0.4, y + 12 * s), (x - W * 0.4, y + 12 * s)])
        c.shape(d, '#F07A6A', '#D85A50', off=(-4, -4), sw=3.5)
        c.line(f'M{x - W:.1f},{y:.1f} Q{x:.1f},{y + 3*s:.1f} {x + W:.1f},{y:.1f}', INK, 4)
    elif kind == 'frown':
        c.line(f'M{x - W:.1f},{y + 10*s:.1f} Q{x:.1f},{y - 14*s:.1f} {x + W:.1f},{y + 10*s:.1f}', INK, 6)
    elif kind == 'smirk':
        c.line(f'M{x - W:.1f},{y + 4*s:.1f} Q{x + W*0.2:.1f},{y + 8*s:.1f} {x + W*1.1:.1f},{y - 16*s:.1f}', INK, 6)
        c.line(f'M{x + W*1.05:.1f},{y - 22*s:.1f} q8,6 4,16', INK, 4)
    elif kind in ('scared', 'shout', 'grin', 'o', 'gasp'):
        if kind == 'scared':
            pts = [(x - W, y + 6 * s), (x - W * 0.5, y - 12 * s), (x + W * 0.5, y - 12 * s), (x + W, y + 6 * s),
                   (x + W * 0.6, y + 30 * s), (x - W * 0.6, y + 30 * s)]
        elif kind == 'shout':
            pts = [(x - W, y - 6 * s), (x, y - 18 * s), (x + W, y - 6 * s), (x + W * 0.7, y + 46 * s),
                   (x, y + 60 * s), (x - W * 0.7, y + 46 * s)]
        elif kind == 'grin':
            pts = [(x - W * 1.3, y - 6 * s), (x, y + 2 * s), (x + W * 1.3, y - 6 * s), (x + W * 0.9, y + 30 * s),
                   (x, y + 42 * s), (x - W * 0.9, y + 30 * s)]
        elif kind == 'gasp':
            pts = [(x - W * 0.6, y), (x, y - 12 * s), (x + W * 0.6, y), (x + W * 0.5, y + 34 * s), (x, y + 42 * s),
                   (x - W * 0.5, y + 34 * s)]
        else:  # o
            pts = [(x - W * 0.35, y), (x, y - 10 * s), (x + W * 0.35, y), (x, y + 22 * s)]
        d = catmull(pts)
        cid = c.uid('m')
        c.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        x0, y0, x1, y1 = bbox_of(d)
        inner = f'<path d="{d}" fill="{P["mouth"]}"/>'
        if kind in ('scared', 'grin', 'shout', 'gasp'):
            inner += f'<rect x="{x0}" y="{y0 - 5}" width="{x1 - x0}" height="{(y1 - y0) * (0.42 if kind == "grin" else 0.3) + 5}" fill="{P["teeth"]}"/>'
            # tooth separators
            for i in range(1, 6 if kind == 'grin' else 4):
                tx = x0 + (x1 - x0) * i / (6 if kind == 'grin' else 4)
                inner += f'<path d="M{tx:.1f},{y0:.1f} L{tx:.1f},{y0 + (y1 - y0) * 0.4:.1f}" stroke="{INK}" stroke-width="2.5"/>'
            if kind in ('scared', 'gasp'):
                inner += f'<rect x="{x0}" y="{y1 - (y1 - y0) * 0.22}" width="{x1 - x0}" height="40" fill="{P["teeth"]}"/>'
        if kind in ('shout', 'gasp'):
            inner += f'<ellipse cx="{x:.1f}" cy="{y1:.1f}" rx="{W*0.5:.1f}" ry="{14*s:.1f}" fill="{P["tongue"]}"/>'
        c.add(f'<g clip-path="url(#{cid})">{inner}</g>')
        c.add(f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="5.5" stroke-linejoin="round"/>')


def blush(c, x, y, s=1.0, rx=34, ry=20, opacity=0.85):
    c.ellipse(x, y, rx * s, ry * s, P['blush'], None, opacity=opacity)
    lines = ' '.join(f'M{x - 18*s + i*9*s:.1f},{y + 8*s:.1f} l{10*s:.1f},{-16*s:.1f}' for i in range(5))
    c.add(f'<path d="{lines}" stroke="#D84A60" stroke-width="2.5" stroke-linecap="round" opacity="0.8"/>')


def freckles(c, x, y, w, h, n=18):
    pts = []
    for _ in range(n):
        fx, fy = c.rng.uniform(x - w, x + w), c.rng.uniform(y - h, y + h)
        pts.append(f'<circle cx="{fx:.1f}" cy="{fy:.1f}" r="{c.rng.uniform(1.8, 3.4):.1f}" fill="{P["freckle"]}"/>')
    c.add(''.join(pts))


def wrinkles(c, hx, hy, s=1.0, level=1, color=None):
    color = color or P['skin_line']
    d = []
    for i in range(2 + level):  # forehead
        yy = hy - 110 * s + i * 16 * s
        d.append(f'M{hx - 70*s:.1f},{yy:.1f} Q{hx:.1f},{yy - 10*s:.1f} {hx + 70*s:.1f},{yy:.1f}')
    for k in (-1, 1):  # crow's feet + cheek folds
        ex = hx + k * 112 * s
        for j in range(level + 1):
            d.append(f'M{ex:.1f},{hy - 30*s + j*14*s:.1f} l{k*22*s:.1f},{-6*s + j*7*s:.1f}')
        d.append(f'M{hx + k*48*s:.1f},{hy + 40*s:.1f} Q{hx + k*70*s:.1f},{hy + 80*s:.1f} {hx + k*56*s:.1f},{hy + 120*s:.1f}')
        if level >= 2:
            d.append(f'M{hx + k*78*s:.1f},{hy + 30*s:.1f} Q{hx + k*96*s:.1f},{hy + 70*s:.1f} {hx + k*86*s:.1f},{hy + 110*s:.1f}')
            d.append(f'M{hx + k*30*s:.1f},{hy + 150*s:.1f} q{k*16*s:.1f},8 {k*30*s:.1f},4')
    c.add(f'<path d="{" ".join(d)}" fill="none" stroke="{color}" stroke-width="4" stroke-linecap="round"/>')


def stubble(c, hx, hy, w, h, n=60, color=None):
    color = color or '#B9455C'
    s = []
    for _ in range(n):
        x, y = c.rng.uniform(hx - w, hx + w), c.rng.uniform(hy - h, hy + h)
        s.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="1.6" fill="{color}"/>')
    c.add(''.join(s))


def strands(c, pts_list, color, w=3.5):
    d = ' '.join(catmull(p, closed=False) for p in pts_list)
    c.add(f'<path d="{d}" fill="none" stroke="{color}" stroke-width="{w}" stroke-linecap="round"/>')


def shoe(c, x, y, side, kind='boot', color=None, sh=None, s=1.0):
    color = color or P['boot']; sh = sh or P['boot_sh']
    k = side
    if kind == 'boot':
        pts = [(x - k * 38 * s, y - 90 * s), (x + k * 38 * s, y - 90 * s), (x + k * 42 * s, y - 30 * s), (x + k * 80 * s, y - 14 * s),
               (x + k * 84 * s, y + 6 * s), (x - k * 44 * s, y + 6 * s), (x - k * 46 * s, y - 40 * s)]
        c.shape(catmull(pts, t=0.6), color, sh, off=(-10 * k, -8), sw=5.5)
        c.line(f'M{x - k*46*s:.1f},{y - 4*s:.1f} L{x + k*84*s:.1f},{y - 4*s:.1f}', INK, 5)
    elif kind == 'shoe':
        pts = [(x - k * 40 * s, y - 34 * s), (x + k * 30 * s, y - 38 * s), (x + k * 76 * s, y - 16 * s),
               (x + k * 80 * s, y + 6 * s), (x - k * 44 * s, y + 6 * s)]
        c.shape(catmull(pts, t=0.7), color, sh, off=(-8 * k, -6), sw=5.5)
        c.line(f'M{x - k*10*s:.1f},{y - 30*s:.1f} l{k*24*s:.1f},4 M{x - k*6*s:.1f},{y - 20*s:.1f} l{k*24*s:.1f},4', INK, 3.5)
    elif kind == 'bare':
        pts = [(x - k * 30 * s, y - 40 * s), (x + k * 26 * s, y - 40 * s), (x + k * 66 * s, y - 14 * s),
               (x + k * 70 * s, y + 6 * s), (x - k * 36 * s, y + 6 * s)]
        c.shape(catmull(pts, t=0.7), P['skin'], P['skin_sh'], off=(-6 * k, -6), sw=5)
        toes = ' '.join(f'M{x + k*(38 + i*9)*s:.1f},{y + 4*s:.1f} l{k*2:.1f},-12' for i in range(4))
        c.line(toes, INK, 3.5)
