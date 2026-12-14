"""
Two channel fighters, full body, fight-ready, clean 2D cel style.
  A) "Goggle Kid"  - curly brown hair, orange ski goggles, white tee with orange sleeves
  B) "Blocky"      - blocky avatar, white head with X eyes + tongue, ski goggles, headband, white jacket
Output: fighters/<name>.png (green), <name>_alpha.png, fighters/VS_poster.png
"""
import os, sys, math, random
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from toolkit import catmull, poly, tube, lerp

GREEN = '#00FF00'


class C:
    def __init__(self, seed=3, ink='#3A1D22', sw=7):
        self.defs, self.body, self.n = [], [], 0
        self.ink, self.sw = ink, sw
        self.rng = random.Random(seed)

    def uid(self, p='k'):
        self.n += 1
        return f'{p}{self.n}'

    def add(self, s):
        self.body.append(s)

    def clip(self, d):
        cid = self.uid('c')
        self.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
        return cid

    def shape(self, d, fill, shade=None, off=(-26, -16), light=None, loff=(16, 14), sw=None, inner=None,
              stroke=None, transform=''):
        """fill + hard cel shadow (offset trick) + optional light band + any extra clipped SVG (inner)."""
        sw = self.sw if sw is None else sw
        tr = f' transform="{transform}"' if transform else ''
        out = [f'<g{tr}>']
        if shade or light or inner:
            cid = self.clip(d)
            out.append(f'<g clip-path="url(#{cid})"><path d="{d}" fill="{shade or fill}"/>')
            if shade:
                out.append(f'<path d="{d}" transform="translate({off[0]},{off[1]})" fill="{fill}"/>')
            if light:
                out.append(f'<path d="{d}" fill="{light}"/><path d="{d}" transform="translate({loff[0]},{loff[1]})" '
                           f'fill="{fill}"/>' if not shade else
                           f'<g clip-path="url(#{cid})"><path d="{d}" transform="translate({off[0]},{off[1]})" fill="{light}"/>'
                           f'<path d="{d}" transform="translate({off[0]+loff[0]},{off[1]+loff[1]})" fill="{fill}"/></g>')
            if inner:
                out.append(inner)
            out.append('</g>')
        else:
            out.append(f'<path d="{d}" fill="{fill}"/>')
        if sw:
            out.append(f'<path d="{d}" fill="none" stroke="{stroke or self.ink}" stroke-width="{sw}" '
                       f'stroke-linejoin="round" stroke-linecap="round"/>')
        out.append('</g>')
        self.add(''.join(out))

    def line(self, d, color=None, w=5, op=1, cap='round'):
        self.add(f'<path d="{d}" fill="none" stroke="{color or self.ink}" stroke-width="{w}" stroke-linecap="{cap}" '
                 f'stroke-linejoin="round" opacity="{op}"/>')

    def svg(self, bg=GREEN, sticker=False, w=1080, h=1920, extra_defs=''):
        filt = ('<filter id="stk" x="-10%" y="-10%" width="120%" height="120%">'
                '<feMorphology in="SourceAlpha" operator="dilate" radius="14" result="d"/>'
                '<feFlood flood-color="#ffffff"/><feComposite in2="d" operator="in" result="o"/>'
                '<feMorphology in="SourceAlpha" operator="dilate" radius="19" result="d2"/>'
                '<feFlood flood-color="#1b1b22"/><feComposite in2="d2" operator="in" result="o2"/>'
                '<feMerge><feMergeNode in="o2"/><feMergeNode in="o"/><feMergeNode in="SourceGraphic"/></feMerge></filter>')
        bgr = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
        f = ' filter="url(#stk)"' if sticker else ''
        return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">'
                f'<defs>{filt}{extra_defs}{"".join(self.defs)}</defs>{bgr}<g{f}>{"".join(self.body)}</g></svg>')


def cloud(pts, bulge=0.45, closed=True):
    """Scalloped (curly) outline: quadratic bumps between consecutive points, pushed outward."""
    n = len(pts)
    cx = sum(p[0] for p in pts) / n
    cy = sum(p[1] for p in pts) / n
    d = f'M{pts[0][0]:.1f},{pts[0][1]:.1f}'
    rng = range(n) if closed else range(n - 1)
    for i in rng:
        a, b = pts[i], pts[(i + 1) % n]
        mx, my = (a[0] + b[0]) / 2, (a[1] + b[1]) / 2
        dx, dy = b[0] - a[0], b[1] - a[1]
        L = math.hypot(dx, dy) or 1
        nx, ny = dy / L, -dx / L          # right-hand normal (outward for clockwise order)
        k = bulge * L
        d += f' Q{mx + nx*k:.1f},{my + ny*k:.1f} {b[0]:.1f},{b[1]:.1f}'
    return d + (' Z' if closed else '')


def ellipse_pts(cx, cy, rx, ry, a0, a1, n, jit=0.0, rng=None):
    out = []
    for i in range(n + 1):
        a = math.radians(a0 + (a1 - a0) * i / n)
        j = 1 + (rng.uniform(-jit, jit) if rng else 0)
        out.append((cx + math.cos(a) * rx * j, cy + math.sin(a) * ry * j))
    return out


def rrect(x, y, w, h, r):
    return (f'M{x+r},{y} L{x+w-r},{y} Q{x+w},{y} {x+w},{y+r} L{x+w},{y+h-r} Q{x+w},{y+h} {x+w-r},{y+h} '
            f'L{x+r},{y+h} Q{x},{y+h} {x},{y+h-r} L{x},{y+r} Q{x},{y} {x+r},{y} Z')


# =====================================================================================
#  A) GOGGLE KID
# =====================================================================================
K = dict(
    skin='#FFE3CF', skin_sh='#F3B79F', skin_sh2='#E59580', blush='#F7957F',
    hair='#5B2E2E', hair_sh='#3B1A22', hair_hl='#9C4E57', hair_rim='#2F5F6B',
    tee='#FFFAF6', tee_sh='#DCD3E4', tee_trim='#E0543F',
    orange='#F9A94B', orange_sh='#EA7F38', orange_hl='#FFD08A',
    shorts='#36406E', shorts_sh='#252D52',
    sock='#FFFFFF', shoe='#F07A3A', shoe_sh='#C9542A', sole='#FFF6EA',
    gog_frame='#F7A83E', gog_red='#E5533C', lens='#A3D8FA', lens_sh='#74B6EC',
    iris='#9A5A2C', iris_lt='#E8AE6A', ink='#3A1D22', mouth='#8E2B3C', tongue='#F07C86',
)


def fist(c, x, y, ang, s, skin, sh, ink, thumb_up=False):
    tr = f'translate({x:.1f},{y:.1f}) rotate({ang:.1f}) scale({s:.2f})'
    body = catmull([(-6, -46), (50, -54), (92, -44), (110, -18), (112, 16), (98, 44), (50, 54), (-4, 46), (-14, 0)], t=0.9)
    c.shape(body, skin, sh, off=(-10, -12), transform=tr)
    # knuckle segments
    c.add(f'<path d="M58,-44 Q78,-40 104,-30 M62,-16 Q86,-14 110,-6 M62,12 Q86,14 110,18 M58,38 Q78,40 98,40" '
          f'transform="{tr}" fill="none" stroke="{ink}" stroke-width="5" stroke-linecap="round"/>')
    # thumb wrapped across the fingers
    th = catmull([(4, 18), (40, 8), (70, 14), (76, 30), (56, 40), (10, 40)], t=0.8)
    c.shape(th, skin, sh, off=(-6, -8), transform=tr)
    c.add(f'<path d="M60,22 q8,4 6,14" transform="{tr}" fill="none" stroke="{ink}" stroke-width="3.5"/>')


def anime_eye(c, x, y, rx, ry, look=(0, 0), side=1, angry=0.0):
    cid = c.uid('e')
    d = catmull([(x - rx, y + ry * 0.1), (x - rx * 0.6, y - ry * 0.85), (x + rx * 0.3, y - ry), (x + rx, y - ry * 0.3),
                 (x + rx * 0.8, y + ry * 0.7), (x, y + ry), (x - rx * 0.8, y + ry * 0.7)], t=0.9)
    if side < 0:  # mirror the eye shape for the other eye
        d = catmull([(x + rx, y + ry * 0.1), (x + rx * 0.6, y - ry * 0.85), (x - rx * 0.3, y - ry), (x - rx, y - ry * 0.3),
                     (x - rx * 0.8, y + ry * 0.7), (x, y + ry), (x + rx * 0.8, y + ry * 0.7)], t=0.9)
    c.defs.append(f'<clipPath id="{cid}"><path d="{d}"/></clipPath>')
    gid = c.uid('g')
    c.defs.append(f'<linearGradient id="{gid}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#3B1F1A"/>'
                  f'<stop offset="0.45" stop-color="{K["iris"]}"/><stop offset="1" stop-color="{K["iris_lt"]}"/></linearGradient>')
    ix, iy = x + look[0], y + look[1] + ry * 0.1
    inner = (f'<path d="{d}" fill="#FFFFFF"/>'
             f'<ellipse cx="{ix:.1f}" cy="{iy:.1f}" rx="{rx*0.72:.1f}" ry="{ry*0.86:.1f}" fill="url(#{gid})" stroke="{K["ink"]}" stroke-width="4"/>'
             f'<ellipse cx="{ix:.1f}" cy="{iy - ry*0.05:.1f}" rx="{rx*0.32:.1f}" ry="{ry*0.42:.1f}" fill="#2A1013"/>'
             f'<ellipse cx="{ix - rx*0.28:.1f}" cy="{iy - ry*0.38:.1f}" rx="{rx*0.24:.1f}" ry="{ry*0.2:.1f}" fill="#FFFFFF"/>'
             f'<circle cx="{ix + rx*0.3:.1f}" cy="{iy + ry*0.38:.1f}" r="{rx*0.11:.1f}" fill="#FFFFFF"/>'
             f'<path d="M{x - rx},{y - ry} L{x + rx},{y - ry} L{x + rx},{y - ry*0.55} Q{x},{y - ry*0.75} {x - rx},{y - ry*0.55} Z" '
             f'fill="#E9D6DE" opacity="0.6"/>')
    if angry:
        inner += (f'<path d="M{x - rx*1.2},{y - ry*1.2} L{x + rx*1.2},{y - ry*1.2} L{x + rx*1.2},{y - ry*(1 - angry) + side*ry*angry*0.6} '
                  f'L{x - rx*1.2},{y - ry*(1 - angry) - side*ry*angry*0.6} Z" fill="{K["skin_sh"]}"/>')
    c.add(f'<g clip-path="url(#{cid})">{inner}</g>')
    # thick upper lash with outer flick, thin lower lash
    k = side
    c.line(f'M{x - k*rx*1.05:.1f},{y + ry*0.05:.1f} Q{x - k*rx*0.6:.1f},{y - ry*1.05:.1f} {x + k*rx*0.3:.1f},{y - ry*1.02:.1f} '
           f'Q{x + k*rx*0.95:.1f},{y - ry*0.7:.1f} {x + k*rx*1.25:.1f},{y - ry*0.35:.1f}', K['ink'], 11)
    c.line(f'M{x + k*rx*1.0:.1f},{y - ry*0.55:.1f} l{k*22},-6', K['ink'], 7)
    c.line(f'M{x - k*rx*0.5:.1f},{y + ry*0.98:.1f} Q{x:.1f},{y + ry*1.08:.1f} {x + k*rx*0.6:.1f},{y + ry*0.86:.1f}', K['ink'], 4)


def goggle_kid(c):
    ink = K['ink']
    hx, hy = 500, 620
    # ---------------- back leg (viewer left), stretched back
    bl = [(430, 1360), (350, 1550), (282, 1716)]
    c.shape(catmull(tube(bl, [112, 96, 82]), t=0.85), K['skin'], K['skin_sh'], off=(-14, -10))
    c.shape(catmull(tube([(296, 1660), (282, 1716)], [94, 92], cap=0.1), t=0.6), K['sock'], K['tee_sh'], off=(-8, -6))
    shoe_b = catmull([(330, 1700), (300, 1690), (230, 1702), (176, 1736), (170, 1770), (320, 1774), (340, 1740)], t=0.7)
    c.shape(shoe_b, K['shoe'], K['shoe_sh'], off=(-10, -10))
    c.shape(catmull([(168, 1758), (340, 1756), (342, 1786), (166, 1790)], t=0.4), K['sole'], '#E2D3C2', off=(-4, -4))
    c.line('M250,1716 l30,-8 M262,1736 l30,-8', ink, 4)
    # ---------------- front leg (viewer right), bent forward
    fl = [(580, 1360), (690, 1540), (706, 1716)]
    c.shape(catmull(tube(fl, [118, 100, 84]), t=0.85), K['skin'], K['skin_sh'], off=(-14, -10))
    c.line('M660,1530 q14,10 34,6', K['skin_sh2'], 4)
    c.shape(catmull(tube([(704, 1660), (706, 1716)], [96, 94], cap=0.1), t=0.6), K['sock'], K['tee_sh'], off=(-8, -6))
    shoe_f = catmull([(660, 1700), (700, 1690), (780, 1700), (846, 1736), (852, 1772), (660, 1776), (648, 1740)], t=0.7)
    c.shape(shoe_f, K['shoe'], K['shoe_sh'], off=(-10, -10))
    c.shape(catmull([(646, 1758), (856, 1756), (858, 1788), (644, 1792)], t=0.4), K['sole'], '#E2D3C2', off=(-4, -4))
    c.line('M736,1716 l30,8 M724,1736 l30,8', ink, 4)
    # ---------------- shorts
    shorts = catmull([(372, 1196), (630, 1196), (652, 1300), (668, 1420), (540, 1440), (506, 1350), (468, 1442),
                      (336, 1424), (350, 1300)], t=0.7)
    c.shape(shorts, K['shorts'], K['shorts_sh'], off=(-30, -10))
    c.line('M506,1210 L506,1340', '#1B2140', 4)
    c.line('M372,1238 Q500,1256 630,1238', '#1B2140', 4)
    # ---------------- punching arm (viewer right, in front of torso? -> behind torso edge)
    pa = [(612, 900), (770, 930), (900, 918)]
    c.shape(catmull(tube(pa[1:], [96, 86]), t=0.8), K['skin'], K['skin_sh'], off=(-6, -14))
    # ---------------- torso / tee
    torso = catmull([(410, 856), (500, 846), (598, 858), (652, 900), (642, 1060), (628, 1226), (500, 1240), (378, 1226),
                     (362, 1060), (352, 900)], t=0.85)
    c.shape(torso, K['tee'], K['tee_sh'], off=(-40, -10),
            inner=f'<path d="M520,1000 q30,40 10,90 M450,1120 q20,30 60,30" fill="none" stroke="#C9BFD4" stroke-width="5"/>')
    c.line('M436,858 Q500,920 566,858', K['tee_trim'], 9)          # collar trim
    c.line('M436,858 Q500,920 566,858', ink, 3)
    # sleeve on punch arm
    c.shape(catmull(tube([(600, 900), (700, 916), (782, 928)], [126, 120, 118], cap=0.1), t=0.8),
            K['orange'], K['orange_sh'], off=(-10, -18), inner='<path d="M640,882 q50,-4 100,10" stroke="#FFD08A" stroke-width="10" fill="none" stroke-linecap="round"/>')
    c.line('M772,872 q14,56 0,112', K['tee_trim'], 6)
    fist(c, 900, 918, -4, 1.25, K['skin'], K['skin_sh'], ink)
    # ---------------- neck
    c.shape(catmull([(462, 800), (540, 800), (548, 872), (454, 872)], t=0.4), K['skin'], K['skin_sh'], off=(-12, 0))
    c.shape(catmull([(456, 790), (546, 790), (548, 836), (500, 846), (454, 836)], t=0.5), K['skin_sh'], None, sw=0)
    # ---------------- hair (back mass)
    rng = c.rng
    back = ellipse_pts(hx + 10, hy - 50, 290, 270, 100, 440, 16, 0.06, rng)
    c.shape(cloud(back, 0.38), K['hair'], K['hair_sh'], off=(-34, -20))
    # ---------------- head
    face = catmull([(hx, hy - 236), (hx + 150, hy - 210), (hx + 228, hy - 110), (hx + 238, hy + 10), (hx + 214, hy + 120),
                    (hx + 156, hy + 196), (hx + 78, hy + 236), (hx, hy + 246), (hx - 78, hy + 236), (hx - 156, hy + 196),
                    (hx - 214, hy + 120), (hx - 238, hy + 10), (hx - 228, hy - 110), (hx - 150, hy - 210)], t=0.9)
    c.shape(face, K['skin'], K['skin_sh'], off=(-30, -8))
    # ears
    for k in (-1, 1):
        ex = hx + k * 232
        c.shape(catmull([(ex, hy - 10), (ex + k * 34, hy - 20), (ex + k * 44, hy + 20), (ex + k * 26, hy + 64), (ex, hy + 60)], t=0.8),
                K['skin'], K['skin_sh'], off=(-8 * k, -6))
    # hair shadow on forehead
    cid = c.clip(face)
    c.add(f'<g clip-path="url(#{cid})"><path d="{cloud(ellipse_pts(hx, hy - 70, 250, 120, 170, 370, 9), 0.5)}" fill="{K["skin_sh"]}"/></g>')
    # blush
    for k in (-1, 1):
        c.add(f'<ellipse cx="{hx + k*150}" cy="{hy + 110}" rx="52" ry="28" fill="{K["blush"]}" opacity="0.75"/>')
        c.line(' '.join(f'M{hx + k*150 - 26 + i*14},{hy + 124} l10,-22' for i in range(4)), '#E0685B', 3.5)
    # eyes (looking right toward opponent), fierce-happy
    anime_eye(c, hx - 92, hy + 36, 60, 74, look=(14, 4), side=-1, angry=0.18)
    anime_eye(c, hx + 100, hy + 36, 60, 74, look=(14, 4), side=1, angry=0.18)
    # brows: determined
    c.line(f'M{hx - 150},{hy - 70} Q{hx - 100},{hy - 74} {hx - 46},{hy - 52}', ink, 9)
    c.line(f'M{hx + 52},{hy - 52} Q{hx + 106},{hy - 76} {hx + 156},{hy - 70}', ink, 9)
    # nose
    c.line(f'M{hx + 6},{hy + 110} q8,8 0,14', K['skin_sh2'], 5)
    # big open battle grin
    m = catmull([(hx - 86, hy + 150), (hx, hy + 160), (hx + 92, hy + 146), (hx + 70, hy + 214), (hx + 4, hy + 236),
                 (hx - 64, hy + 214)], t=0.85)
    mid = c.clip(m)
    c.add(f'<g clip-path="url(#{mid})"><path d="{m}" fill="{K["mouth"]}"/>'
          f'<rect x="{hx - 100}" y="{hy + 130}" width="200" height="40" fill="#FFFFFF"/>'
          f'<ellipse cx="{hx + 6}" cy="{hy + 240}" rx="56" ry="34" fill="{K["tongue"]}"/></g>')
    c.add(f'<path d="{m}" fill="none" stroke="{ink}" stroke-width="7" stroke-linejoin="round"/>')
    # front curls / bangs
    top = ellipse_pts(hx, hy - 60, 262, 210, 178, 362, 10, 0.05, rng)
    fringe = [(hx + 250, hy - 20), (hx + 196, hy - 70), (hx + 140, hy - 40), (hx + 90, hy - 96), (hx + 30, hy - 58),
              (hx - 30, hy - 100), (hx - 90, hy - 52), (hx - 150, hy - 90), (hx - 200, hy - 30), (hx - 250, hy - 10)]
    front = cloud(top + fringe, 0.36)
    c.shape(front, K['hair'], K['hair_sh'], off=(-28, -22),
            inner=(f'<path d="{cloud(ellipse_pts(hx + 270, hy - 90, 80, 150, 200, 520, 7), 0.35)}" fill="{K["hair_rim"]}" opacity="0.22"/>'))
    # side curls hanging by the ears
    for k, base in ((-1, hx - 236), (1, hx + 236)):
        curl = cloud([(base, hy - 70), (base + k * 50, hy - 30), (base + k * 46, hy + 30), (base + k * 10, hy + 80),
                      (base - k * 24, hy + 30)][::(1 if k > 0 else -1)], 0.45)
        c.shape(curl, K['hair'], K['hair_sh'], off=(-12, -12))
    # hair shine (pink crescents) + curl lines
    for (sx, sy, r) in ((hx - 120, hy - 200, 34), (hx - 40, hy - 230, 26), (hx + 50, hy - 214, 30), (hx + 160, hy - 160, 22)):
        c.add(f'<ellipse cx="{sx}" cy="{sy}" rx="{r}" ry="{r*0.55}" fill="{K["hair_hl"]}" transform="rotate(-20 {sx} {sy})"/>')
    c.line(f'M{hx - 180},{hy - 150} q20,-30 50,-10 M{hx + 110},{hy - 120} q24,-20 44,6 M{hx - 40},{hy - 150} q16,-24 40,-6',
           K['hair_sh'], 5)
    # ---------------- goggles pushed up on the hair (tilted)
    gtr = f'rotate(-10 {hx} {hy - 190})'
    strap = catmull([(hx - 262, hy - 140), (hx - 200, hy - 178), (hx + 200, hy - 210), (hx + 266, hy - 182), (hx + 262, hy - 150),
                     (hx + 196, hy - 172), (hx - 196, hy - 140), (hx - 256, hy - 106)], t=0.7)
    c.shape(strap, K['gog_red'], '#B53A2B', off=(-6, -8), transform=gtr)
    frame = rrect(hx - 190, hy - 300, 380, 170, 80)
    c.shape(frame, K['gog_frame'], K['gog_red'], off=(-16, -14), transform=gtr)
    lens = rrect(hx - 158, hy - 276, 316, 122, 60)
    lens_inner = (f'<path d="M{hx - 120},{hy - 150} L{hx - 40},{hy - 290} L{hx + 10},{hy - 290} L{hx - 70},{hy - 150} Z" fill="#FFFFFF" opacity="0.85"/>'
                  f'<path d="M{hx + 30},{hy - 150} L{hx + 80},{hy - 290} L{hx + 104},{hy - 290} L{hx + 54},{hy - 150} Z" fill="#FFFFFF" opacity="0.7"/>')
    c.shape(lens, K['lens'], K['lens_sh'], off=(-14, -16), inner=lens_inner, transform=gtr)
    c.line(f'M{hx - 4},{hy - 272} L{hx - 4},{hy - 160}', K['lens_sh'], 5)
    # ---------------- guard arm (viewer left) in front of the chest
    ga = [(380, 900), (318, 1066), (440, 1012)]
    c.shape(catmull(tube(ga[1:], [92, 84]), t=0.8), K['skin'], K['skin_sh'], off=(-6, -12))
    c.shape(catmull(tube([(392, 896), (352, 980), (322, 1056)], [124, 118, 112], cap=0.1), t=0.8),
            K['orange'], K['orange_sh'], off=(-16, -12), inner='<path d="M346,912 q-20,50 -26,100" stroke="#FFD08A" stroke-width="10" fill="none" stroke-linecap="round"/>')
    c.line('M268,1050 q52,30 108,10', K['tee_trim'], 6)
    fist(c, 440, 1008, -38, 1.12, K['skin'], K['skin_sh'], ink)


# =====================================================================================
#  B) BLOCKY
# =====================================================================================
B = dict(ink='#151518', white='#FAFAFC', white_sh='#D7D8E2', white_side='#B9BACA',
         gray='#77767C', gray_sh='#5A5960', dark='#38373F', dark_sh='#24232A', lens='#3A3940', lens_hl='#5E5D66',
         pants='#47464E', pants_sh='#303036', tongue='#F23C78', tongue_sh='#C82A5E')


def block(c, x, y, w, h, rot, front, side, top=None, depth=36, r=26, sideways=-1, inner='', ox=None, oy=None):
    """Front face + visible side face (3/4 look). sideways=-1 shows the left side (body facing left)."""
    ox = x if ox is None else ox
    oy = y if oy is None else oy
    tr = f'rotate({rot:.1f} {ox:.1f} {oy:.1f})'
    fx0, fy0 = x - w / 2, y - h / 2
    if sideways < 0:
        sd = (f'M{fx0 + 4},{fy0 + 4} L{fx0 - depth},{fy0 - depth*0.45} L{fx0 - depth},{fy0 + h - depth*0.45 - r*0.4} '
              f'L{fx0 + 4},{fy0 + h - 4} Z')
    else:
        sd = (f'M{fx0 + w - 4},{fy0 + 4} L{fx0 + w + depth},{fy0 - depth*0.45} L{fx0 + w + depth},{fy0 + h - depth*0.45 - r*0.4} '
              f'L{fx0 + w - 4},{fy0 + h - 4} Z')
    c.shape(sd, side, None, sw=c.sw, transform=tr)
    if top:
        td = (f'M{fx0 + 4},{fy0 + 2} L{fx0 + (-depth if sideways < 0 else depth)},{fy0 - depth*0.45} '
              f'L{fx0 + w + (-depth if sideways < 0 else depth)},{fy0 - depth*0.45} L{fx0 + w - 4},{fy0 + 2} Z')
        c.shape(td, top, None, sw=c.sw, transform=tr)
    fd = rrect(fx0, fy0, w, h, r)
    c.shape(fd, front, None, inner=inner, transform=tr)
    return tr


def blocky(c):
    ink = B['ink']
    c.add('<g transform="translate(0,150)">')   # stand on the same ground line as the kid
    W, S, SS = B['white'], B['white_sh'], B['white_side']
    # ---------------- legs (wide stance, facing left)
    for (x, y, rot, shx) in ((636, 1420, -14, 560), (440, 1420, 16, 400)):
        block(c, x, y, 150, 330, rot, B['pants'], B['pants_sh'], depth=30, r=20, ox=x, oy=y - 160)
    # shoes
    for (x, y, rot) in ((682, 1596, -4), (384, 1596, 6)):
        block(c, x, y, 200, 90, rot, '#F2F2F5', '#C8C9D4', depth=26, r=24,
              inner=f'<rect x="{x - 100}" y="{y + 24}" width="200" height="30" fill="{B["dark"]}"/>')
    # ---------------- back arm (viewer right) pulled back, fist up
    block(c, 760, 1040, 140, 300, -32, W, SS, depth=30, r=22, ox=720, oy=900,
          inner=f'<rect x="690" y="1150" width="140" height="40" fill="{S}"/>')
    # ---------------- torso: white open jacket over gray shirt
    tr = block(c, 540, 1060, 380, 400, 4, W, SS, depth=40, r=28, ox=540, oy=1060,
               inner=(f'<path d="M430,862 L540,1010 L650,862 L640,1262 L440,1262 Z" fill="{B["gray"]}"/>'
                      f'<path d="M500,960 L540,1010 L580,960 L640,1262 L560,1262 Z" fill="{B["gray_sh"]}" opacity="0.7"/>'
                      f'<rect x="350" y="1200" width="380" height="70" fill="{S}"/>'
                      f'<path d="M360,880 L360,1240" stroke="{S}" stroke-width="40"/>'))
    c.add(f'<path d="M430,862 L540,1010 L650,862 M440,1262 L430,862 M640,1262 L650,862" transform="{tr}" fill="none" '
          f'stroke="{ink}" stroke-width="7" stroke-linejoin="round"/>')
    # lapels
    for k in (-1, 1):
        lap = poly([(540 + k * 110, 862), (540 + k * 150, 862), (540 + k * 120, 960), (540 + k * 60, 1040)])
        c.shape(lap, W, None, sw=6, transform=tr)
    # ---------------- head: rounded cube, slight tilt
    hx, hy, hr = 530, 700, -6
    htr = block(c, hx, hy, 360, 330, hr, W, SS, top='#EDEEF4', depth=44, r=50, ox=hx, oy=hy,
                inner=(f'<path d="M{hx - 180},{hy + 90} L{hx + 180},{hy + 90} L{hx + 180},{hy + 165} L{hx - 180},{hy + 165} Z" fill="{S}" opacity="0.6"/>'))
    # headband + tails (tails fly back to the right)
    band = rrect(hx - 186, hy - 120, 372, 74, 14)
    c.shape(band, B['dark'], B['dark_sh'], off=(-10, -10), transform=htr)
    for tail in (catmull([(hx + 170, hy - 96), (hx + 260, hy - 70), (hx + 360, hy - 20), (hx + 430, hy + 30), (hx + 400, hy + 60),
                          (hx + 320, hy + 10), (hx + 236, hy - 34), (hx + 170, hy - 50)], t=0.7),
                 catmull([(hx + 176, hy - 80), (hx + 250, hy - 20), (hx + 310, hy + 70), (hx + 330, hy + 140), (hx + 296, hy + 150),
                          (hx + 270, hy + 80), (hx + 220, hy + 10), (hx + 170, hy - 30)], t=0.7)):
        c.shape(tail, B['dark'], B['dark_sh'], off=(-8, -10), transform=htr)
    c.shape(catmull([(hx + 150, hy - 110), (hx + 200, hy - 104), (hx + 206, hy - 60), (hx + 152, hy - 56)], t=0.6),
            B['dark_sh'], None, transform=htr)   # knot
    # ski goggles on top of the head
    gf = rrect(hx - 200, hy - 250, 400, 140, 60)
    c.shape(gf, W, S, off=(-12, -12), transform=htr)
    gl = rrect(hx - 168, hy - 228, 336, 96, 40)
    c.shape(gl, B['lens'], None, transform=htr,
            inner=(f'<path d="M{hx - 70},{hy - 130} L{hx - 30},{hy - 230} L{hx + 20},{hy - 230} L{hx - 20},{hy - 130} Z" fill="{B["lens_hl"]}"/>'
                   f'<path d="M{hx + 40},{hy - 130} L{hx + 80},{hy - 230} L{hx + 104},{hy - 230} L{hx + 64},{hy - 130} Z" fill="{B["lens_hl"]}"/>'))
    c.add(f'<path d="M{hx - 210},{hy - 180} l-26,0 M{hx + 210},{hy - 180} l26,0" transform="{htr}" stroke="{ink}" stroke-width="18" stroke-linecap="round"/>')
    # face: X eyes + open mouth with tongue (battle cry)
    fx = hx - 20
    xs = ' '.join(f'M{ex - 46},{hy - 26} L{ex + 46},{hy + 34} M{ex + 46},{hy - 26} L{ex - 46},{hy + 34}' for ex in (fx - 70, fx + 70))
    c.add(f'<path d="{xs}" transform="{htr}" stroke="{ink}" stroke-width="12" stroke-linecap="round"/>')
    mouth = f'M{fx - 60},{hy + 58} L{fx + 60},{hy + 58} Q{fx + 58},{hy + 142} {fx},{hy + 144} Q{fx - 58},{hy + 142} {fx - 60},{hy + 58} Z'
    mid = c.clip(mouth)
    c.add(f'<g transform="{htr}"><g clip-path="url(#{mid})"><path d="{mouth}" fill="#2A1A22"/>'
          f'<ellipse cx="{fx + 4}" cy="{hy + 140}" rx="54" ry="44" fill="{B["tongue"]}"/>'
          f'<ellipse cx="{fx + 18}" cy="{hy + 130}" rx="16" ry="10" fill="#FF8DB3"/></g>'
          f'<path d="{mouth}" fill="none" stroke="{ink}" stroke-width="9" stroke-linejoin="round"/></g>')
    # anger mark
    c.add(f'<path d="M{hx - 150},{hy - 50} l18,18 m0,-18 l-18,18 M{hx - 160},{hy - 41} l38,0 M{hx - 141},{hy - 60} l0,38" '
          f'transform="{htr}" stroke="#E83B4A" stroke-width="7" stroke-linecap="round"/>')
    # ---------------- front arm (viewer left): punching / guard toward the left
    block(c, 300, 1040, 150, 300, 70, W, SS, top='#EDEEF4', depth=30, r=22, ox=370, oy=930,
          inner=f'<rect x="225" y="1140" width="150" height="50" fill="{S}"/>')
    # blocky fist at the end of the front arm
    block(c, 166, 1010, 120, 120, 70, W, SS, depth=24, r=26, ox=166, oy=1010,
          inner=f'<path d="M126,980 L206,980 M126,1010 L206,1010 M126,1040 L206,1040" stroke="{S}" stroke-width="10"/>')
    # fist of back arm (up near the shoulder)
    block(c, 870, 1160, 120, 120, -32, W, SS, depth=24, r=26, ox=870, oy=1160,
          inner=f'<path d="M830,1130 L910,1130 M830,1160 L910,1160 M830,1190 L910,1190" stroke="{S}" stroke-width="10"/>')
    c.add('</g>')


def write(name, fn, ink, sw, outdir):
    for bg, sticker, suf in ((GREEN, False, ''), (None, False, '_alpha'), (GREEN, True, '_sticker')):
        c = C(ink=ink, sw=sw)
        fn(c)
        open(os.path.join(outdir, f'{name}{suf}.svg'), 'w').write(c.svg(bg, sticker))


if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'fighters')
    os.makedirs(out, exist_ok=True)
    write('A_goggle_kid', goggle_kid, K['ink'], 7, out)
    write('B_blocky', blocky, B['ink'], 8, out)
    print('ok')
