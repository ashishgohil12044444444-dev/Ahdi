"""Mid-level body builders (legs, torso, arms, head) on top of toolkit primitives."""
from toolkit import *


def legs(c, cx, hip_y, foot_y, gap=60, top_w=120, knee_w=96, ank_w=84, color=None, sh=None, line=None,
         shoe_kind='boot', shoe_color=None, shoe_sh=None, bend=10, cuff=None, hatch_n=30, skin_legs=False,
         sock=None):
    color = color or P['denim']; sh = sh or P['denim_sh']; line = line or P['denim_line']
    knee_y = (hip_y + foot_y) / 2 + 20
    for k in (1, -1):
        hx = cx + k * gap
        pts = [(hx, hip_y - 20), (hx + k * bend, knee_y), (hx + k * (bend * 0.6), foot_y - 70)]
        outline = tube(pts, [top_w, knee_w, ank_w], cap=0.2)
        fill, shd = (P['skin'], P['skin_sh']) if skin_legs else (color, sh)
        c.shape(catmull(outline, t=0.8), fill, shd, off=(-16 * k if k < 0 else -16, -6), sw=5.5,
                hatch=None if skin_legs else dict(color=line, n=hatch_n, angle=85, length=(16, 34)))
        if not skin_legs:
            # crease lines at knee / hem
            c.line(f'M{hx + k*bend - 22:.1f},{knee_y - 12:.1f} q14,10 34,2 M{hx + k*bend - 10:.1f},{knee_y + 14:.1f} q12,6 24,0', line, 3.5)
        if cuff:
            cy = foot_y - 92
            d = catmull([(hx - ank_w / 2 - 8, cy), (hx + ank_w / 2 + 8, cy), (hx + ank_w / 2 + 10, cy + 30), (hx - ank_w / 2 - 10, cy + 30)], t=0.5)
            c.shape(d, cuff[0], cuff[1], off=(-6, -4), sw=5)
        if sock:
            c.shape(catmull([(hx - 30, foot_y - 110), (hx + 30, foot_y - 110), (hx + 32, foot_y - 40), (hx - 32, foot_y - 40)], t=0.4),
                    sock, None, sw=5)
        shoe(c, hx + k * (bend * 0.6), foot_y, k, shoe_kind, shoe_color, shoe_sh)


def torso(c, cx, half, color, sh, line=None, hatch_n=60, off=(-46, -10), angle=80):
    d = catmull(mirror(half, cx), t=0.85)
    c.shape(d, color, sh, off=off, sw=6,
            hatch=dict(color=line, n=hatch_n, angle=angle, length=(14, 30)) if line else None)
    return d


def arm(c, pts, widths, sleeve, sleeve_sh, sleeve_line=None, sleeve_to=1.0, hand_kw=None, skin=None, skin_sh=None,
        cuff=None):
    """pts: [shoulder, elbow, wrist]; sleeve_to: fraction of the arm covered (1 = long sleeve)."""
    skin = skin or P['skin']; skin_sh = skin_sh or P['skin_sh']
    hand_kw = hand_kw or {}
    # bare arm underneath
    if sleeve_to < 1:
        c.shape(catmull(tube(pts, [w * 0.82 for w in widths]), t=0.8), skin, skin_sh, off=(-10, -6), sw=5)
        for i in range(6):  # arm hair / texture
            t = 0.55 + i * 0.07
            p = lerp(pts[1], pts[2], t)
            c.line(f'M{p[0]-10:.1f},{p[1]:.1f} l6,-4', P['skin_line'], 2.5)
    # hand
    wx, wy = pts[-1]
    ex, ey = pts[-2]
    ang = math.degrees(math.atan2(wy - ey, wx - ex))
    hk = dict(hand_kw)
    ang = hk.pop('ang', ang)
    hand(c, wx, wy, ang, skin=skin, sh=skin_sh, **hk)
    # sleeve
    if sleeve_to >= 1:
        sp = pts
    else:
        mid = lerp(pts[0], pts[1], min(1, sleeve_to * 2)) if sleeve_to <= 0.5 else lerp(pts[1], pts[2], (sleeve_to - 0.5) * 2)
        sp = [pts[0], lerp(pts[0], mid, 0.5), mid] if sleeve_to <= 0.5 else [pts[0], pts[1], mid]
    sw = [widths[0] * 1.05, widths[1] * 1.05, widths[2] * (1.12 if sleeve_to >= 1 else 1.25)]
    so = tube(sp, sw, cap=0.15)
    c.shape(catmull(so, t=0.8), sleeve, sleeve_sh, off=(-14, -8), sw=5.5,
            hatch=dict(color=sleeve_line, n=26, angle=60, length=(12, 26)) if sleeve_line else None)
    # elbow crease
    e = pts[1]
    c.line(f'M{e[0]-14:.1f},{e[1]-6:.1f} q10,8 22,4 M{e[0]-8:.1f},{e[1]+10:.1f} q8,4 16,0', sleeve_line or INK, 3.5)
    if cuff and sleeve_to >= 1:
        a, b = lerp(pts[1], pts[2], 0.86), pts[2]
        c.shape(catmull(tube([a, b], [sw[2] * 1.02, sw[2] * 1.02], cap=0.1), t=0.6), cuff[0], cuff[1], off=(-6, -4), sw=5)


def neck(c, cx, top, bottom, w, skin=None, sh=None):
    skin = skin or P['skin']; sh = sh or P['skin_sh']
    d = catmull([(cx - w / 2, top), (cx + w / 2, top), (cx + w / 2 + 6, bottom), (cx - w / 2 - 6, bottom)], t=0.4)
    c.shape(d, skin, sh, off=(-16, 0), sw=5)
    cast_shadow(c, d, catmull([(cx - w, top - 10), (cx + w, top - 10), (cx + w, top + (bottom - top) * 0.55),
                               (cx, top + (bottom - top) * 0.75), (cx - w, top + (bottom - top) * 0.5)], t=0.6), sh)
    c.line(f'M{cx - w*0.25:.1f},{bottom - 30:.1f} l4,18 M{cx + w*0.2:.1f},{bottom - 34:.1f} l-3,20', P['skin_line'], 3)


def head(c, hx, hy, half, skin=None, sh=None, ears=True, ear_y=0, ear_x=None, ear_s=1.0):
    skin = skin or P['skin']; sh = sh or P['skin_sh']
    pts = [(hx + x, hy + y) for x, y in half]
    d = catmull(mirror(pts, hx), t=0.9)
    if ears:
        exx = ear_x or max(x for x, _ in half) - 6
        ear(c, hx - exx, hy + ear_y, -1, ear_s, skin, sh)
        ear(c, hx + exx, hy + ear_y, 1, ear_s, skin, sh)
    c.shape(d, skin, sh, off=(-26, -14), sw=6)
    return d


def cast_shadow(c, clip_d, shadow_d, color, opacity=1.0):
    cid = c.uid('cs')
    c.defs.append(f'<clipPath id="{cid}"><path d="{clip_d}"/></clipPath>')
    c.add(f'<g clip-path="url(#{cid})"><path d="{shadow_d}" fill="{color}" opacity="{opacity}"/></g>')


def spiky(cx, cy, rx, ry, a0, a1, n, spike, rng, jitter=0.25):
    pts = []
    for i in range(n * 2 + 1):
        t = i / (n * 2)
        a = math.radians(a0 + (a1 - a0) * t)
        r = 1 + (spike * (1 + rng.uniform(-jitter, jitter)) if i % 2 else 0)
        pts.append((cx + math.cos(a) * rx * r, cy + math.sin(a) * ry * r))
    return pts


def fringe(x0, x1, y, n, drop, rng, slant=0):
    """Downward-pointing hair spikes from x1 to x0 (right to left)."""
    pts = []
    for i in range(n * 2 + 1):
        t = i / (n * 2)
        x = x1 + (x0 - x1) * t
        yy = y + (drop * (1 + rng.uniform(-0.3, 0.3)) if i % 2 else 0)
        pts.append((x + (slant if i % 2 else 0), yy))
    return pts
