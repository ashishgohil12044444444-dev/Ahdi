"""
10 original characters in the 'indie ink' 2D style, each drawn in pure SVG code.
Run:  python3 characters.py   -> writes svg/<name>.svg (green bg) and svg/<name>_alpha.svg (transparent)
"""
import os, sys
sys.path.insert(0, os.path.dirname(__file__))
from parts import *

CX = 540


# =============================================================== 1. old farmer
def elias(c):
    cx = CX
    legs(c, cx, 1150, 1800, gap=72, top_w=136, knee_w=116, ank_w=110, color=P['denim'], sh=P['denim_sh'],
         line=P['denim_line'], shoe_kind='boot', bend=8, cuff=(P['denim_sh'], P['denim_line']))
    # arms first (torso overlaps the shoulder joint); left hand relaxed, right hand a loose fist
    arm(c, [(cx + 170, 700), (cx + 246, 940), (cx + 262, 1160)], [108, 90, 78],
        P['slate'], P['slate_sh'], P['slate_line'], hand_kw=dict(s=1.3, fist=True, ang=84, flip=True),
        skin=P['oldskin'], skin_sh=P['oldskin_sh'], cuff=(P['slate_sh'], P['slate_line']))
    arm(c, [(cx - 170, 700), (cx - 240, 930), (cx - 236, 1150)], [108, 90, 78],
        P['slate'], P['slate_sh'], P['slate_line'], hand_kw=dict(s=1.3, ang=100),
        skin=P['oldskin'], skin_sh=P['oldskin_sh'], cuff=(P['slate_sh'], P['slate_line']))
    neck(c, cx, 540, 700, 156, P['oldskin'], P['oldskin_sh'])
    # work jacket (slate)
    torso(c, cx, [(cx, 640), (cx + 120, 646), (cx + 196, 676), (cx + 224, 760), (cx + 210, 960), (cx + 196, 1110),
                  (cx + 188, 1190), (cx, 1196)], P['slate'], P['slate_sh'], P['slate_line'], hatch_n=70)
    # lapels
    for k in (1, -1):
        c.shape(poly([(cx + k * 76, 650), (cx + k * 128, 652), (cx + k * 104, 760), (cx + k * 30, 900)]),
                P['slate'], P['slate_sh'], sw=5)
    # shirt collar V
    c.shape(poly([(cx - 76, 650), (cx, 790), (cx + 76, 650), (cx + 40, 640), (cx, 704), (cx - 40, 640)]),
            P['cream'], P['cream_sh'], sw=5)
    # overall bib + straps (faded rose denim)
    c.shape(catmull([(cx - 110, 820), (cx + 110, 820), (cx + 120, 1000), (cx + 160, 1200), (cx - 160, 1200),
                     (cx - 120, 1000)], t=0.3), P['rose'], P['rose_sh'], off=(-30, -6),
            hatch=dict(color=P['rose_line'], n=40, angle=88))
    c.shape(poly([(cx - 70, 880), (cx + 70, 880), (cx + 66, 990), (cx - 66, 990)]), P['rose'], P['rose_sh'], sw=4.5)
    c.line(f'M{cx-60},{900} L{cx+60},{900} M{cx+8},{884} L{cx+8},{988}', P['rose_line'], 3)
    for k in (1, -1):
        c.shape(catmull(tube([(cx + k * 96, 830), (cx + k * 120, 740), (cx + k * 150, 660)], [44, 44, 42], cap=0.1), t=0.6),
                P['rose'], P['rose_sh'], sw=5)
        c.circle(cx + k * 90, 836, 13, P['gold'])
        c.circle(cx + k * 90, 836, 5, P['gold_sh'], None)
    # pencil in the pocket
    c.shape(poly([(cx - 40, 846), (cx - 28, 846), (cx - 28, 900), (cx - 40, 900)]), P['yellow'], P['yellow_sh'], sw=4)
    # head
    hx, hy = cx, 420
    hd = head(c, hx, hy, [(0, -150), (96, -140), (140, -80), (146, 0), (138, 80), (110, 150), (60, 186), (0, 196)],
              P['oldskin'], P['oldskin_sh'], ear_y=10, ear_s=1.15)
    cast_shadow(c, hd, catmull([(hx - 160, hy - 160), (hx + 160, hy - 160), (hx + 160, hy - 74), (hx + 40, hy - 52),
                                (hx - 90, hy - 66), (hx - 160, hy - 84)], t=0.6), P['oldskin_sh'])
    wrinkles(c, hx, hy, 1.0, level=2, color='#B23E58')
    stubble(c, hx, hy + 150, 90, 34, 70)
    blush(c, hx - 92, hy + 50, 1.0, opacity=0.5)
    blush(c, hx + 92, hy + 50, 1.0, opacity=0.5)
    eye(c, hx - 58, hy - 22, 'dot', 1.0, look=(2, 4))
    eye(c, hx + 58, hy - 22, 'dot', 1.0, look=(-2, 4))
    # eye bags
    c.line(f'M{hx-88},{hy+22} q30,18 60,4 M{hx+28},{hy+26} q30,14 60,-4', '#B23E58', 4)
    brow(c, hx - 60, hy - 76, 'bushy', -1, color=P['gray_hair'])
    brow(c, hx + 60, hy - 76, 'bushy', 1, color=P['gray_hair'])
    nose(c, hx, hy + 30, 'long', 1.05, P['oldskin_sh'])
    mouth(c, hx, hy + 120, 'gasp', 1.0, w=1.1)
    # gray hair tufts at temples
    for k in (1, -1):
        tuft = [(hx + k * 116, hy - 80), (hx + k * 160, hy - 96), (hx + k * 150, hy - 60), (hx + k * 172, hy - 50),
                (hx + k * 146, hy - 22), (hx + k * 128, hy - 40)]
        c.shape(catmull(tuft, t=0.4), P['gray_hair'], P['gray_hair_sh'], sw=5)
    # straw hat: crown then brim
    crown = catmull([(hx - 120, hy - 108), (hx - 112, hy - 200), (hx - 40, hy - 244), (hx + 50, hy - 240),
                     (hx + 116, hy - 196), (hx + 124, hy - 108)], t=0.8)
    c.shape(crown, P['straw'], P['straw_sh'], hatch=dict(color=P['straw_line'], n=40, angle=10, length=(16, 30)))
    c.shape(catmull([(hx - 122, hy - 140), (hx, hy - 150), (hx + 124, hy - 140), (hx + 124, hy - 112), (hx, hy - 120),
                     (hx - 122, hy - 112)], t=0.5), P['straw_sh'], P['straw_line'], sw=5)   # band
    brim = catmull([(hx - 250, hy - 72), (hx - 180, hy - 120), (hx, hy - 132), (hx + 190, hy - 122), (hx + 262, hy - 78),
                    (hx + 210, hy - 84), (hx, hy - 96), (hx - 200, hy - 84)], t=0.8)
    c.shape(brim, P['straw'], P['straw_sh'], off=(-14, -10),
            hatch=dict(color=P['straw_line'], n=50, angle=-5, length=(18, 34)))
    # frayed brim edge
    c.line(' '.join(f'M{hx - 240 + i*24:.1f},{hy - 80 + abs(i - 10) * -0.6:.1f} l{c.rng.uniform(-4, 4):.1f},10' for i in range(21)), INK, 3.5)


# =============================================================== 2. young farm boy
def tommy(c):
    cx = CX
    legs(c, cx, 1240, 1800, gap=56, top_w=124, knee_w=108, ank_w=102, color=P['khaki'], sh=P['khaki_sh'],
         line=P['khaki_line'], shoe_kind='bare', bend=4)
    # patches on knees
    for k, (px, py) in ((1, (cx + 70, 1520)), (-1, (cx - 58, 1600))):
        c.shape(poly([(px - 26, py - 22), (px + 24, py - 26), (px + 28, py + 22), (px - 24, py + 26)]),
                P['khaki_sh'], P['khaki_line'], sw=4)
        c.line(f'M{px-20},{py-14} l4,-4 M{px+18},{py-18} l4,4 M{px+20},{py+16} l-4,4 M{px-18},{py+20} l-4,-4', INK, 3)
    # clenched fists at sides, rolled sleeves (arms drawn before torso)
    for k in (1, -1):
        arm(c, [(cx + k * 150, 850), (cx + k * 222, 1040), (cx + k * 232, 1226)], [94, 78, 66],
            P['cream'], P['cream_sh'], P['cream_line'], sleeve_to=0.6,
            hand_kw=dict(s=1.15, fist=True, ang=90 - k * 6, flip=k > 0))
    neck(c, cx, 700, 830, 120)
    # baggy cream shirt
    torso(c, cx, [(cx, 790), (cx + 110, 800), (cx + 186, 850), (cx + 196, 960), (cx + 182, 1110), (cx + 180, 1250),
                  (cx, 1262)], P['cream'], P['cream_sh'], P['cream_line'], hatch_n=50)
    c.shape(poly([(cx - 74, 800), (cx - 10, 900), (cx, 860), (cx + 10, 900), (cx + 74, 800), (cx + 40, 790), (cx, 840),
                  (cx - 40, 790)]), P['white'], P['cream_sh'], sw=5)   # open collar
    c.line(f'M{cx},{900} L{cx},{1240}', P['cream_line'], 4)
    for yy in (950, 1040, 1130):
        c.circle(cx + 12, yy, 6, P['white'])
    # suspenders
    for k in (1, -1):
        c.shape(catmull(tube([(cx + k * 104, 806), (cx + k * 100, 1000), (cx + k * 92, 1250)], [26, 26, 26], cap=0.05), t=0.5),
                P['khaki_line'], None, sw=4)
    # waistband
    c.shape(catmull([(cx - 176, 1228), (cx + 176, 1228), (cx + 180, 1266), (cx - 180, 1266)], t=0.3),
            P['khaki'], P['khaki_sh'], sw=5)
    # head (big kid head)
    hx, hy = cx, 540
    head(c, hx, hy, [(0, -176), (116, -160), (166, -86), (172, 10), (158, 96), (116, 160), (58, 194), (0, 200)],
         ear_y=24, ear_s=1.1)
    blush(c, hx - 104, hy + 64, 1.15)
    blush(c, hx + 104, hy + 64, 1.15)
    freckles(c, hx, hy + 48, 110, 26, 30)
    eye(c, hx - 64, hy + 4, 'wide', 1.05, look=(0, 2))
    eye(c, hx + 64, hy + 4, 'wide', 1.05, look=(0, 2))
    c.line(f'M{hx-100},{hy+54} q30,14 64,2 M{hx+36},{hy+56} q30,12 64,-2', P['skin_line'], 3.5)
    brow(c, hx - 66, hy - 62, 'worried', -1, 0.95)
    brow(c, hx + 66, hy - 62, 'worried', 1, 0.95)
    nose(c, hx, hy + 40, 'long', 0.7)
    mouth(c, hx, hy + 124, 'scared', 1.0, w=1.05)
    # messy blond hair: crown spikes + fringe
    rng = c.rng
    top = spiky(hx, hy - 40, 182, 160, 192, 348, 13, 0.22, rng)
    fr = fringe(hx - 170, hx + 170, hy - 92, 9, 58, rng, slant=-10)
    hair = top + [(hx + 176, hy - 40), (hx + 186, hy + 30), (hx + 156, hy - 20)] + fr + \
           [(hx - 156, hy - 20), (hx - 186, hy + 30), (hx - 178, hy - 40)]
    c.shape(catmull(hair, t=0.35), P['blond'], P['blond_sh'], off=(-18, -12), sw=6)
    strands(c, [[(hx - 120 + i * 30, hy - 180 + abs(i - 4) * 8), (hx - 110 + i * 30 + rng.uniform(-10, 10), hy - 120),
                 (hx - 120 + i * 30 + rng.uniform(-14, 14), hy - 80)] for i in range(9)], P['blond_line'], 3.5)


from more_characters import harlan, jesse, bruno, mina, silas, rose, brandt, ole

CHARACTERS = [
    ('01_elias_old_farmer', elias),
    ('02_tommy_farm_boy', tommy),
    ('03_harlan_principal', harlan),
    ('04_jesse_gunslinger', jesse),
    ('05_bruno_police_officer', bruno),
    ('06_mina_student', mina),
    ('07_silas_black_hat', silas),
    ('08_rose_grandmother', rose),
    ('09_brandt_colonel', brandt),
    ('10_ole_fisherman', ole),
]

if __name__ == '__main__':
    out = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'svg')
    os.makedirs(out, exist_ok=True)
    only = sys.argv[1:]
    for i, (name, fn) in enumerate(CHARACTERS):
        if only and not any(o in name for o in only):
            continue
        c = Canvas(seed=11 + i)
        fn(c)
        open(os.path.join(out, name + '.svg'), 'w').write(c.svg(GREEN, name))
        open(os.path.join(out, name + '_alpha.svg'), 'w').write(c.svg(None, name))
        print('wrote', name)
