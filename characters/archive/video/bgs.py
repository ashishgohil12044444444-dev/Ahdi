"""Backgrounds + props for every shot of Part 1, as SVG (rendered to PNG by ../render_dir.js)."""
import os, math, random
HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, 'assets_svg'); os.makedirs(OUT, exist_ok=True)
INK = '#07070C'; CYAN = '#46E3FF'; ORANGE = '#FF8A2A'; RED = '#FF3B3B'
rng = random.Random(7)

DEFS = f'''<defs>
<filter id="glow" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur stdDeviation="10" result="b"/>
<feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
<filter id="blur8"><feGaussianBlur stdDeviation="8"/></filter>
<filter id="blur30"><feGaussianBlur stdDeviation="30"/></filter>
</defs>'''


def svg(name, w, h, body, bg=None):
    b = f'<rect width="{w}" height="{h}" fill="{bg}"/>' if bg else ''
    open(os.path.join(OUT, name + '.svg'), 'w').write(
        f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}">{DEFS}{b}{body}</svg>')


def poly(pts):
    return 'M' + ' L'.join(f'{x:.1f},{y:.1f}' for x, y in pts) + ' Z'


def text(x, y, s, size, fill, family='Teko', weight=600, anchor='middle', extra=''):
    return (f'<text x="{x}" y="{y}" font-family="{family}, sans-serif" font-size="{size}" font-weight="{weight}" '
            f'fill="{fill}" text-anchor="{anchor}" {extra}>{s}</text>')


# ------------------------------------------------------------------ 1. ocean descent (tall, vertical pan)
def descent():
    W, H = 1920, 3800
    b = [f'<linearGradient id="sea" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#2E7FA0"/>'
         f'<stop offset="0.18" stop-color="#14466A"/><stop offset="0.5" stop-color="#0A1E38"/><stop offset="1" stop-color="#03050B"/></linearGradient>',
         f'<rect width="{W}" height="{H}" fill="url(#sea)"/>']
    # surface ripples + god rays
    for i in range(14):
        y = 30 + i * 12
        b.append(f'<path d="M0,{y} Q480,{y - 10} 960,{y} T1920,{y}" stroke="#9FE6FF" stroke-opacity="{0.35 - i*0.02:.2f}" stroke-width="3" fill="none"/>')
    for i in range(7):
        x = 160 + i * 270 + rng.uniform(-60, 60)
        b.append(f'<path d="{poly([(x - 40, 0), (x + 40, 0), (x + 260, 1500), (x - 120, 1500)])}" fill="#BDEFFF" opacity="0.07" filter="url(#blur30)"/>')
    # floating particles (marine snow)
    for _ in range(420):
        x, y = rng.uniform(0, W), rng.uniform(0, H)
        b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="{rng.uniform(1, 3.2):.1f}" fill="#CFEFFF" opacity="{rng.uniform(0.1, 0.45):.2f}"/>')
    # trench walls (black rock) closing in toward the bottom
    for k in (-1, 1):
        pts = [(960 + k * 980, 1200)]
        for i in range(26):
            y = 1200 + i * 100
            x = 960 + k * (900 - i * 22 + rng.uniform(-50, 50))
            pts.append((x, y))
        pts += [(960 + k * 980, H)]
        b.append(f'<path d="{poly(pts)}" fill="#05070D" stroke="{INK}" stroke-width="10"/>')
        # rim light on the rock edge
        edge = ' L'.join(f'{x + (-6*k):.0f},{y:.0f}' for x, y in pts[1:-1])
        b.append(f'<path d="M{edge}" fill="none" stroke="#2C6E8F" stroke-width="5" opacity="0.8"/>')
    # sea-floor plateau + bulkhead frame
    b.append(f'<path d="{poly([(0, 3480), (600, 3440), (1320, 3440), (1920, 3480), (1920, H), (0, H)])}" fill="#04060B" stroke="{INK}" stroke-width="10"/>')
    gx, gy = 960, 3150
    b.append(f'<rect x="{gx - 520}" y="{gy - 420}" width="1040" height="760" rx="40" fill="#121726" stroke="{INK}" stroke-width="14"/>')
    b.append(f'<rect x="{gx - 470}" y="{gy - 370}" width="940" height="660" rx="24" fill="#05060A" stroke="{INK}" stroke-width="10"/>')
    for i in range(9):   # rivets
        for yy in (gy - 395, gy + 315):
            b.append(f'<circle cx="{gx - 440 + i*110}" cy="{yy}" r="9" fill="#3A4258" stroke="{INK}" stroke-width="3"/>')
    b.append(text(gx, gy - 440, 'BLACK-ROCK TRENCH · DEPTH 4000 M', 54, '#7FB6CC', extra='letter-spacing="6"'))
    svg('descent', W, H, ''.join(b))
    # gate door halves (separate, they slide open)
    for side, name in ((-1, 'gate_left'), (1, 'gate_right')):
        x0 = 0 if side < 0 else 470
        d = [f'<rect x="{x0}" y="0" width="470" height="660" fill="#1D2438" stroke="{INK}" stroke-width="12"/>']
        for i in range(6):
            d.append(f'<path d="M{x0 + 20},{60 + i*100} L{x0 + 450},{60 + i*100}" stroke="#2B3450" stroke-width="10"/>')
        d.append(f'<rect x="{x0 + (420 if side < 0 else 10)}" y="250" width="40" height="160" fill="#0B0D15" stroke="{INK}" stroke-width="6"/>')
        d.append(f'<path d="M{x0 + 40},{620} L{x0 + 430},{620}" stroke="{ORANGE}" stroke-width="8" opacity="0.7"/>')
        svg(name, 940, 660, ''.join(d))


# ------------------------------------------------------------------ 2. corridor (one-point perspective)
def corridor():
    W, H = 1920, 1080
    vx, vy = 960, 470
    b = [f'<rect width="{W}" height="{H}" fill="#0A0E1A"/>']
    # walls / ceiling / floor planes
    b.append(f'<path d="{poly([(0, 0), (vx - 220, vy - 160), (vx - 220, vy + 160), (0, H)])}" fill="#141B2E"/>')
    b.append(f'<path d="{poly([(W, 0), (vx + 220, vy - 160), (vx + 220, vy + 160), (W, H)])}" fill="#10162A"/>')
    b.append(f'<path d="{poly([(0, 0), (W, 0), (vx + 220, vy - 160), (vx - 220, vy - 160)])}" fill="#0C1120"/>')
    b.append(f'<path d="{poly([(0, H), (W, H), (vx + 220, vy + 160), (vx - 220, vy + 160)])}" fill="#0D1222"/>')
    b.append(f'<rect x="{vx - 220}" y="{vy - 160}" width="440" height="320" fill="#05070D" stroke="{INK}" stroke-width="8"/>')
    b.append(f'<rect x="{vx - 120}" y="{vy - 110}" width="240" height="270" fill="#0B0F1C" stroke="{CYAN}" stroke-width="3" opacity="0.6"/>')
    # depth ribs
    for i in range(1, 9):
        t = (i / 9) ** 1.6
        x0, x1 = 0 + (vx - 220) * t, W - (W - vx - 220) * t
        y0, y1 = 0 + (vy - 160) * t, H - (H - vy - 160) * t
        b.append(f'<path d="M{x0:.0f},{y0:.0f} L{x0:.0f},{y1:.0f} M{x1:.0f},{y0:.0f} L{x1:.0f},{y1:.0f}" stroke="{INK}" stroke-width="{10 - i}"/>')
        b.append(f'<path d="M{x0 + 6:.0f},{y0:.0f} L{x0 + 6:.0f},{y1:.0f}" stroke="#2A3C66" stroke-width="2"/>')
        # cell door + red light on each wall segment
        if i < 8:
            t2 = ((i + 0.5) / 9) ** 1.6
            for k, xs in ((-1, (vx - 220) * t2), (1, W - (W - vx - 220) * t2)):
                hh = (H - (H - vy - 160) * t2) - ((vy - 160) * t2)
                yy = (vy - 160) * t2 + hh * 0.18
                b.append(f'<circle cx="{xs:.0f}" cy="{yy:.0f}" r="{max(3, 12 * (1 - t2)):.0f}" fill="{RED}" filter="url(#glow)"/>')
    # ceiling light strips
    for k in (-1, 1):
        b.append(f'<path d="M{vx + k*500},0 L{vx + k*70},{vy - 150}" stroke="#BFF6FF" stroke-width="14" opacity="0.85" filter="url(#glow)"/>')
    # floor grid lines (static, dim)
    for i in range(-8, 9):
        b.append(f'<path d="M{vx + i*30},{vy + 160} L{vx + i*260},{H}" stroke="#1E2D50" stroke-width="3"/>')
    for i in range(1, 12):
        t = (i / 12) ** 1.8
        y = vy + 160 + (H - vy - 160) * t
        xl = (vx - 220) - (vx - 220) * t
        b.append(f'<path d="M{xl:.0f},{y:.0f} L{W - xl:.0f},{y:.0f}" stroke="#1E2D50" stroke-width="3"/>')
    svg('corridor', W, H, ''.join(b))
    # glowing grid overlay (pulses on each step)
    g = []
    for i in range(-8, 9):
        g.append(f'<path d="M{vx + i*30},{vy + 160} L{vx + i*260},{H}" stroke="{CYAN}" stroke-width="4"/>')
    for i in range(1, 12):
        t = (i / 12) ** 1.8
        y = vy + 160 + (H - vy - 160) * t
        xl = (vx - 220) - (vx - 220) * t
        g.append(f'<path d="M{xl:.0f},{y:.0f} L{W - xl:.0f},{y:.0f}" stroke="{CYAN}" stroke-width="4"/>')
    svg('corridor_grid_glow', W, H, f'<g filter="url(#glow)">{"".join(g)}</g>')


# ------------------------------------------------------------------ 3. cell #00 (interior + glass overlay)
def cell():
    W, H = 1920, 1080
    b = [f'<radialGradient id="cellg" cx="0.5" cy="0.55" r="0.6"><stop offset="0" stop-color="#1A2846"/><stop offset="1" stop-color="#04050A"/></radialGradient>',
         f'<rect width="{W}" height="{H}" fill="url(#cellg)"/>']
    for i in range(9):
        x = 160 + i * 200
        b.append(f'<path d="M{x},0 L{x},{H}" stroke="#0E1424" stroke-width="10"/>')
    b.append(f'<path d="M0,820 L{W},820 L{W},{H} L0,{H} Z" fill="#070A12" stroke="{INK}" stroke-width="10"/>')
    b.append(f'<ellipse cx="960" cy="1060" rx="600" ry="120" fill="{CYAN}" opacity="0.12" filter="url(#blur30)"/>')
    svg('cell_bg', W, H, ''.join(b))
    g = [f'<rect x="0" y="0" width="{W}" height="{H}" fill="#7FD9FF" opacity="0.06"/>']
    for i in range(0, H, 6):
        g.append(f'<path d="M0,{i} L{W},{i}" stroke="#AFEFFF" stroke-width="1" opacity="0.05"/>')
    for (x, w) in ((240, 120), (420, 40), (1380, 90), (1560, 30)):
        g.append(f'<path d="{poly([(x, 0), (x + w, 0), (x + w - 380, H), (x - 380, H)])}" fill="#FFFFFF" opacity="0.07"/>')
    g.append(f'<rect x="20" y="20" width="{W - 40}" height="{H - 40}" fill="none" stroke="#1B2335" stroke-width="40"/>')
    g.append(f'<rect x="40" y="40" width="{W - 80}" height="{H - 80}" fill="none" stroke="{INK}" stroke-width="8"/>')
    g.append(f'<rect x="80" y="70" width="260" height="70" fill="#0B0F1A" stroke="{CYAN}" stroke-width="3"/>' + text(210, 125, 'CELL #00', 56, CYAN))
    svg('cell_glass', W, H, ''.join(g))


# ------------------------------------------------------------------ 4. comic panels (vault, guard, gold)
def panels():
    def frame(inner, bgc):
        return (f'<rect x="10" y="10" width="560" height="740" fill="{bgc}" stroke="{INK}" stroke-width="16"/>{inner}'
                f'<rect x="10" y="10" width="560" height="740" fill="none" stroke="#F2F2F2" stroke-width="4" opacity="0.2"/>')
    # vault door
    v = [f'<circle cx="290" cy="380" r="220" fill="#59627A" stroke="{INK}" stroke-width="12"/>',
         f'<circle cx="290" cy="380" r="160" fill="#3E465C" stroke="{INK}" stroke-width="10"/>']
    for i in range(6):
        a = math.radians(i * 60)
        v.append(f'<path d="M290,380 L{290 + math.cos(a)*120:.0f},{380 + math.sin(a)*120:.0f}" stroke="{INK}" stroke-width="22" stroke-linecap="round"/>'
                 f'<path d="M290,380 L{290 + math.cos(a)*120:.0f},{380 + math.sin(a)*120:.0f}" stroke="#AEB8CF" stroke-width="10" stroke-linecap="round"/>')
    v.append(f'<circle cx="290" cy="380" r="34" fill="#C9D2E3" stroke="{INK}" stroke-width="8"/>')
    v.append(f'<path d="M110,230 L170,200" stroke="#FFFFFF" stroke-width="10" opacity="0.5"/>')
    svg('panel_vault', 580, 760, frame(''.join(v), '#1A2236'))
    # sleeping guard silhouette in front of CCTV glow
    gd = [f'<rect x="60" y="80" width="460" height="260" fill="#0B1A2A" stroke="{INK}" stroke-width="10"/>',
          f'<rect x="80" y="100" width="420" height="220" fill="#1E4F6E" opacity="0.6"/>',
          f'<path d="M100,300 L200,220 L300,260 L460,140" stroke="{CYAN}" stroke-width="6" fill="none" opacity="0.6"/>',
          f'<path d="M180,760 L180,560 Q180,470 290,470 Q400,470 400,560 L400,760 Z" fill="#0A0B12" stroke="{INK}" stroke-width="10"/>',
          f'<circle cx="290" cy="420" r="70" fill="#0A0B12" stroke="{INK}" stroke-width="10"/>',
          f'<path d="M222,380 Q290,330 358,380 L358,360 Q290,300 222,360 Z" fill="#232A40" stroke="{INK}" stroke-width="6"/>',
          f'<path d="M230,600 L350,600" stroke="#2C3350" stroke-width="8"/>',
          text(450, 150, 'z', 60, '#9FB4D8') + text(490, 110, 'z', 44, '#9FB4D8')]
    svg('panel_guard', 580, 760, frame(''.join(gd), '#141A2A'))
    # gold bar pyramid
    gb = []
    rows = [5, 4, 3, 2, 1]
    for r, n in enumerate(rows):
        for i in range(n):
            x = 290 - n * 50 + i * 100
            y = 640 - r * 70
            gb.append(f'<path d="{poly([(x, y), (x + 96, y), (x + 84, y - 60), (x + 12, y - 60)])}" fill="#F2BE3A" stroke="{INK}" stroke-width="7"/>'
                      f'<path d="{poly([(x + 12, y - 60), (x + 84, y - 60), (x + 78, y - 46), (x + 18, y - 46)])}" fill="#FFE28A"/>')
    gb.append(f'<circle cx="420" cy="220" r="10" fill="#FFF2B8" filter="url(#glow)"/><circle cx="150" cy="300" r="7" fill="#FFF2B8" filter="url(#glow)"/>')
    svg('panel_gold', 580, 760, frame(''.join(gb), '#2A1E10'))


# ------------------------------------------------------------------ 5. alley + gun close-up
def alley():
    W, H = 1920, 1080
    b = [f'<linearGradient id="al" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A0D18"/><stop offset="1" stop-color="#121A30"/></linearGradient>',
         f'<rect width="{W}" height="{H}" fill="url(#al)"/>']
    for k in (-1, 1):   # brick walls in perspective
        x_out, x_in = (0, 700) if k < 0 else (W, 1220)
        b.append(f'<path d="{poly([(x_out, 0), (x_in, 260), (x_in, 760), (x_out, H)])}" fill="#161B2C" stroke="{INK}" stroke-width="10"/>')
        for i in range(1, 14):
            t = i / 14
            y0, y1 = 0 + 260 * t, H - (H - 760) * t
            x = x_out + (x_in - x_out) * t
            b.append(f'<path d="M{x:.0f},{y0:.0f} L{x:.0f},{y1:.0f}" stroke="#0C0F1A" stroke-width="4"/>')
        for j in range(1, 18):
            y = j * 60
            b.append(f'<path d="M{x_out},{y} L{x_in},{260 + (y - 0) * (500 / H)}" stroke="#0C0F1A" stroke-width="3"/>')
    b.append(f'<path d="{poly([(0, H), (700, 760), (1220, 760), (W, H)])}" fill="#0B0F1C"/>')
    # wet reflections
    for i in range(10):
        x = rng.uniform(500, 1400)
        b.append(f'<path d="M{x:.0f},{800 + i*26} l{rng.uniform(80, 240):.0f},0" stroke="{CYAN}" stroke-width="4" opacity="0.25"/>')
    # neon sign
    b.append(f'<g filter="url(#glow)"><rect x="300" y="240" width="300" height="110" rx="12" fill="none" stroke="{CYAN}" stroke-width="8"/>'
             + text(450, 320, 'HOTEL', 80, CYAN) + '</g>')
    b.append(f'<g filter="url(#glow)"><path d="M1380,300 L1380,520" stroke="{ORANGE}" stroke-width="10"/></g>')
    # far street light + fog
    b.append(f'<ellipse cx="960" cy="520" rx="400" ry="160" fill="#7FB6E0" opacity="0.12" filter="url(#blur30)"/>')
    b.append(f'<rect x="1500" y="640" width="260" height="200" fill="#0A0C14" stroke="{INK}" stroke-width="10"/>')   # dumpster
    svg('alley', W, H, ''.join(b))
    # gun close-up (side view, barrel cut-away showing the prism)
    g = [f'<path d="{poly([(250, 470), (1300, 470), (1300, 600), (250, 600)])}" fill="#2C3246" stroke="{INK}" stroke-width="14"/>',
         f'<path d="M260,486 L1290,486" stroke="#6A7590" stroke-width="8"/>',
         f'<path d="{poly([(250, 600), (760, 600), (700, 690), (520, 700), (500, 960), (250, 980)])}" fill="#1E2232" stroke="{INK}" stroke-width="14"/>',
         f'<path d="M560,690 Q600,800 520,820" fill="none" stroke="{INK}" stroke-width="14"/>',
         f'<rect x="980" y="500" width="260" height="70" rx="10" fill="#07080E" stroke="{CYAN}" stroke-width="4"/>',
         f'<g filter="url(#glow)"><path d="{poly([(1110, 506), (1150, 562), (1070, 562)])}" fill="#BFF6FF"/></g>',
         f'<path d="{poly([(1110, 506), (1150, 562), (1070, 562)])}" fill="#DFFBFF" stroke="{INK}" stroke-width="4"/>',
         f'<path d="M0,620 Q140,560 260,600 L260,980 Q120,1000 0,960 Z" fill="#16171F" stroke="{INK}" stroke-width="12"/>',   # gloved hand
         text(1110, 450, 'PRISM', 40, CYAN, extra='letter-spacing="6"')]
    svg('gun_closeup', 1920, 1080, ''.join(g))


# ------------------------------------------------------------------ 6. world map + port
def worldmap():
    W, H = 1920, 1080
    b = [f'<rect width="{W}" height="{H}" fill="#060A16"/>']
    for x in range(0, W, 80):
        b.append(f'<path d="M{x},0 L{x},{H}" stroke="#0F1A33" stroke-width="2"/>')
    for y in range(0, H, 80):
        b.append(f'<path d="M0,{y} L{W},{y}" stroke="#0F1A33" stroke-width="2"/>')
    # stylised (generic) land masses as dotted blobs
    blobs = [(430, 360, 260, 200), (560, 720, 130, 210), (1000, 330, 160, 120), (1060, 620, 170, 230),
             (1400, 380, 330, 190), (1600, 780, 140, 90)]
    for (cx, cy, rx, ry) in blobs:
        for _ in range(int(rx * ry / 120)):
            a, r = rng.uniform(0, 2 * math.pi), math.sqrt(rng.uniform(0, 1))
            x = cx + math.cos(a) * rx * r * rng.uniform(0.8, 1.05)
            y = cy + math.sin(a) * ry * r * rng.uniform(0.8, 1.05)
            b.append(f'<circle cx="{x:.0f}" cy="{y:.0f}" r="4" fill="#2C4D7A"/>')
    b.append(text(140, 90, 'OPERATION: RED SKY', 64, RED, anchor='start', extra='letter-spacing="6"'))
    svg('worldmap', W, H, ''.join(b))
    # port: storm sky, cranes, sea
    p = [f'<linearGradient id="st" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0A1022"/><stop offset="1" stop-color="#1D2C52"/></linearGradient>',
         f'<rect width="{W}" height="{H}" fill="url(#st)"/>']
    for _ in range(12):
        x, y = rng.uniform(0, W), rng.uniform(40, 380)
        p.append(f'<ellipse cx="{x:.0f}" cy="{y:.0f}" rx="{rng.uniform(200, 420):.0f}" ry="{rng.uniform(50, 110):.0f}" fill="#0C1328" opacity="0.9"/>')
    p.append(f'<rect x="0" y="780" width="{W}" height="300" fill="#060A16"/>')
    for i in range(30):
        p.append(f'<path d="M{rng.uniform(0, W):.0f},{800 + i*9} l{rng.uniform(40, 160):.0f},0" stroke="#3B5A90" stroke-width="3" opacity="0.4"/>')
    for (x, h) in ((380, 460), (760, 520), (1260, 480)):   # cranes
        p.append(f'<path d="M{x},780 L{x},{780 - h} L{x + 360},{780 - h} M{x},{780 - h + 40} L{x + 300},{780 - h} M{x - 80},{780 - h} L{x},{780 - h}" '
                 f'stroke="{INK}" stroke-width="22" fill="none"/>')
        p.append(f'<path d="M{x + 300},{780 - h} L{x + 300},{780 - h + 200}" stroke="{INK}" stroke-width="6"/>')
        p.append(f'<circle cx="{x}" cy="{780 - h}" r="8" fill="{RED}" filter="url(#glow)"/>')
    p.append(f'<path d="M0,780 L{W},780 L{W},760 L1500,760 L1480,700 L1700,700 L1720,760 L0,760 Z" fill="{INK}"/>')
    svg('port', W, H, ''.join(p))


# ------------------------------------------------------------------ 7. split screen halves
def split():
    L = [f'<rect width="960" height="1080" fill="#1A0608"/>']
    for r in range(3):
        for cc in range(2):
            x, y = 80 + cc * 420, 140 + r * 290
            L.append(f'<rect x="{x}" y="{y}" width="380" height="240" fill="#2A0A0E" stroke="{INK}" stroke-width="10"/>'
                     f'<rect x="{x + 16}" y="{y + 16}" width="348" height="208" fill="{RED}" opacity="0.25"/>')
            L.append(f'<path d="M{x + 30},{y + 180} L{x + 120},{y + 110} L{x + 200},{y + 150} L{x + 340},{y + 60}" stroke="{RED}" stroke-width="6" fill="none"/>')
    L.append(f'<rect x="0" y="960" width="960" height="120" fill="#0B0306" stroke="{INK}" stroke-width="8"/>')
    svg('control_room', 960, 1080, ''.join(L))
    R = [f'<linearGradient id="bk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0B1020"/><stop offset="1" stop-color="#1A2038"/></linearGradient>',
         f'<rect width="960" height="1080" fill="url(#bk)"/>',
         f'<path d="M80,1080 L80,380 L880,380 L880,1080 Z" fill="#2A2F3E" stroke="{INK}" stroke-width="12"/>',
         f'<rect x="300" y="520" width="360" height="560" fill="#141822" stroke="{INK}" stroke-width="12"/>',
         f'<path d="M300,700 L660,700 M300,880 L660,880" stroke="#20242F" stroke-width="10"/>',
         f'<path d="M80,460 L880,460" stroke="#1C202C" stroke-width="18"/>']
    for x in (140, 210, 750, 820):     # cooling pipes
        R.append(f'<rect x="{x - 22}" y="380" width="44" height="700" fill="#3A4256" stroke="{INK}" stroke-width="8"/>')
    R.append(f'<circle cx="480" cy="440" r="16" fill="{RED}" filter="url(#glow)"/>')
    svg('bunker', 960, 1080, ''.join(R))


# ------------------------------------------------------------------ 8. clear glowing sky + skyline (wide pan)
def sky():
    W, H = 2880, 1080
    b = [f'<linearGradient id="sk" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#0E1D46"/><stop offset="0.6" stop-color="#3D4F9A"/>'
         f'<stop offset="0.85" stop-color="#E9785A"/><stop offset="1" stop-color="#FFB37A"/></linearGradient>',
         f'<rect width="{W}" height="{H}" fill="url(#sk)"/>']
    for _ in range(260):
        b.append(f'<circle cx="{rng.uniform(0, W):.0f}" cy="{rng.uniform(0, 560):.0f}" r="{rng.uniform(1, 2.6):.1f}" fill="#FFFFFF" opacity="{rng.uniform(0.3, 0.9):.2f}"/>')
    x = 0
    sk = [(0, H)]
    while x < W:
        w = rng.uniform(60, 180); h = rng.uniform(140, 420)
        sk += [(x, H - h), (x + w, H - h)]
        x += w
    sk += [(W, H)]
    b.append(f'<path d="{poly(sk)}" fill="#07070C"/>')
    for tx in (500, 1500, 2400):   # radio towers
        b.append(f'<path d="M{tx - 50},{H} L{tx},{H - 640} L{tx + 50},{H} M{tx - 34},{H - 200} L{tx + 34},{H - 200} M{tx - 20},{H - 400} L{tx + 20},{H - 400}" '
                 f'stroke="#07070C" stroke-width="12" fill="none"/>')
        b.append(f'<circle cx="{tx}" cy="{H - 650}" r="10" fill="{RED}" filter="url(#glow)"/>')
    svg('sky', W, H, ''.join(b))


# ------------------------------------------------------------------ 9. cell door (closing) + stamp + title
def ending():
    for side, name in ((-1, 'door_left'), (1, 'door_right')):
        d = [f'<rect x="0" y="0" width="960" height="1080" fill="#1A2032" stroke="{INK}" stroke-width="16"/>']
        for i in range(8):
            d.append(f'<path d="M30,{80 + i*125} L930,{80 + i*125}" stroke="#262E46" stroke-width="14"/>')
        ex = 900 if side < 0 else 0
        d.append(f'<rect x="{ex}" y="0" width="60" height="1080" fill="#0D1020" stroke="{INK}" stroke-width="10"/>')
        d.append(f'<path d="M{ex + 30},380 L{ex + 30},700" stroke="{CYAN}" stroke-width="6" filter="url(#glow)"/>')
        svg(name, 960, 1080, ''.join(d))
    s = (f'<g transform="rotate(-8 700 260)"><rect x="60" y="90" width="1280" height="340" rx="20" fill="none" stroke="{RED}" stroke-width="22"/>'
         f'<rect x="90" y="120" width="1220" height="280" rx="12" fill="none" stroke="{RED}" stroke-width="8"/>'
         + text(700, 340, 'ARCHIVE SEALED', 170, RED, extra='letter-spacing="10"') + '</g>')
    svg('stamp', 1400, 520, s)


if __name__ == '__main__':
    descent(); corridor(); cell(); panels(); alley(); worldmap(); split(); sky(); ending()
    print('bg svgs:', len(os.listdir(OUT)))
