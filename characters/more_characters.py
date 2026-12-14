"""Characters 03-10 + accessory helpers (glasses, moustaches, hats, props)."""
from parts import *

CX = 540


# ---------------------------------------------------------------- accessories
def glasses(c, hx, ey, dx=62, rx=46, ry=36):
    for k in (-1, 1):
        c.ellipse(hx + k * dx, ey, rx, ry, '#FFFFFF', INK, 5.5)
        c.add(f'<ellipse cx="{hx + k*dx:.1f}" cy="{ey:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="#FFE6C8" opacity="0.25"/>')
        c.line(f'M{hx + k*dx - rx*0.5:.1f},{ey - ry*0.5:.1f} l14,-8', '#FFFFFF', 4, 0.9)
        c.line(f'M{hx + k*(dx + rx):.1f},{ey - 6:.1f} L{hx + k*(dx + rx + 44):.1f},{ey - 14:.1f}', INK, 5)
    c.line(f'M{hx - dx + rx:.1f},{ey - 4:.1f} Q{hx:.1f},{ey - 16:.1f} {hx + dx - rx:.1f},{ey - 4:.1f}', INK, 5)


def glasses_overlay(c, hx, ey, dx=62, rx=46, ry=36):
    """Frames only, drawn after the eyes so the eyes stay visible."""
    for k in (-1, 1):
        c.add(f'<ellipse cx="{hx + k*dx:.1f}" cy="{ey:.1f}" rx="{rx:.1f}" ry="{ry:.1f}" fill="#FFF3D9" opacity="0.18" '
              f'stroke="{INK}" stroke-width="6"/>')
        c.line(f'M{hx + k*dx - rx*0.55:.1f},{ey - ry*0.35:.1f} l16,-12', '#FFFFFF', 4, 0.8)
        c.line(f'M{hx + k*(dx + rx):.1f},{ey - 6:.1f} L{hx + k*(dx + rx + 40):.1f},{ey - 12:.1f}', INK, 5.5)
    c.line(f'M{hx - dx + rx:.1f},{ey - 4:.1f} Q{hx:.1f},{ey - 18:.1f} {hx + dx - rx:.1f},{ey - 4:.1f}', INK, 5.5)


def moustache(c, hx, y, kind, color, sh, line=None):
    if kind == 'chevron':      # thick, brushy
        d = catmull([(hx, y - 14), (hx + 46, y - 20), (hx + 80, y + 8), (hx + 74, y + 30), (hx + 30, y + 16), (hx, y + 22),
                     (hx - 30, y + 16), (hx - 74, y + 30), (hx - 80, y + 8), (hx - 46, y - 20)], t=0.7)
    elif kind == 'walrus':     # huge, drooping
        d = catmull([(hx, y - 20), (hx + 70, y - 30), (hx + 140, y + 10), (hx + 150, y + 70), (hx + 110, y + 60),
                     (hx + 60, y + 40), (hx, y + 44), (hx - 60, y + 40), (hx - 110, y + 60), (hx - 150, y + 70),
                     (hx - 140, y + 10), (hx - 70, y - 30)], t=0.7)
    else:                      # pencil thin, curled tips
        d = catmull([(hx, y - 4), (hx + 40, y - 8), (hx + 76, y - 2), (hx + 92, y - 22), (hx + 84, y + 6), (hx + 40, y + 8),
                     (hx, y + 6), (hx - 40, y + 8), (hx - 84, y + 6), (hx - 92, y - 22), (hx - 76, y - 2), (hx - 40, y - 8)], t=0.5)
    c.shape(d, color, sh, off=(-10, -8), sw=5, hatch=dict(color=line or sh, n=30, angle=100, length=(10, 22)) if kind != 'thin' else None)


def revolver(c, x, y, ang, s=1.0):
    tr = f'translate({x:.1f},{y:.1f}) rotate({ang:.1f}) scale({s})'
    gun = '#7F8798'; gsh = '#5A6173'
    c.shape(poly([(0, -14), (150, -14), (150, 6), (0, 6)]), gun, gsh, off=(-4, -4), sw=5, transform=tr)            # barrel
    c.shape(catmull([(-10, -28), (40, -28), (46, 20), (-14, 22)], t=0.4), gun, gsh, off=(-6, -6), sw=5, transform=tr)  # cylinder
    c.shape(catmull([(-20, 6), (10, 10), (0, 70), (-30, 92), (-58, 80), (-40, 40)], t=0.5), P['boot'], P['boot_sh'],
            off=(-6, -6), sw=5, transform=tr)                                                                     # grip
    c.add(f'<path d="M14,-20 L14,14 M28,-20 L28,14" transform="{tr}" stroke="{INK}" stroke-width="3"/>')
    c.add(f'<path d="M0,10 q14,24 -6,30" transform="{tr}" fill="none" stroke="{INK}" stroke-width="4"/>')  # trigger guard


def badge(c, x, y, s=1.0, star=True):
    if star:
        pts = []
        for i in range(10):
            a = math.radians(-90 + i * 36)
            r = (30 if i % 2 == 0 else 13) * s
            pts.append((x + math.cos(a) * r, y + math.sin(a) * r))
        c.shape(poly(pts), P['gold'], P['gold_sh'], off=(-4, -4), sw=4)
    else:
        c.shape(catmull([(x, y - 32 * s), (x + 26 * s, y - 20 * s), (x + 24 * s, y + 14 * s), (x, y + 32 * s),
                         (x - 24 * s, y + 14 * s), (x - 26 * s, y - 20 * s)], t=0.6), P['gold'], P['gold_sh'], off=(-5, -5), sw=4.5)
        c.circle(x, y, 9 * s, P['gold_sh'], INK, 3)


# =============================================================== 3. school principal
def harlan(c):
    cx = CX
    legs(c, cx, 1180, 1800, gap=82, top_w=150, knee_w=124, ank_w=116, color='#9BA0AE', sh='#787D8D', line='#585D6E',
         shoe_kind='shoe', shoe_color='#4A3326', shoe_sh='#2E1F16', bend=6, hatch_n=24)
    neck(c, cx, 560, 700, 190)
    torso(c, cx, [(cx, 650), (cx + 150, 656), (cx + 236, 700), (cx + 256, 820), (cx + 250, 1000), (cx + 232, 1150),
                  (cx + 220, 1210), (cx, 1216)], P['skyblue'], P['skyblue_sh'], P['skyblue_line'], hatch_n=60)
    # collar + tie
    for k in (1, -1):
        c.shape(poly([(cx, 700), (cx + k * 92, 650), (cx + k * 104, 720), (cx + k * 30, 748)]), P['skyblue'], P['skyblue_sh'], sw=5)
    c.shape(poly([(cx - 26, 706), (cx + 26, 706), (cx + 18, 750), (cx - 18, 750)]), '#2B2230', '#18121C', sw=5)
    c.shape(poly([(cx - 18, 748), (cx + 18, 748), (cx + 38, 1110), (cx, 1150), (cx - 38, 1110)]), '#2B2230', '#18121C',
            off=(-8, -4), sw=5, hatch=dict(color='#C0413B', n=34, angle=40, length=(6, 14), width=4))
    c.line(f'M{cx + 60},{780} L{cx + 64},{1180}', P['skyblue_line'], 3.5)
    # breast pocket + pen
    c.shape(poly([(cx + 80, 820), (cx + 170, 820), (cx + 168, 910), (cx + 82, 910)]), P['skyblue'], P['skyblue_sh'], sw=4.5)
    c.shape(poly([(cx + 140, 790), (cx + 152, 790), (cx + 152, 846), (cx + 140, 846)]), '#3A3A48', None, sw=3.5)
    # belt
    c.shape(catmull([(cx - 222, 1188), (cx + 222, 1188), (cx + 224, 1226), (cx - 224, 1226)], t=0.2), '#3B2A20', None, sw=5)
    c.shape(poly([(cx - 30, 1184), (cx + 30, 1184), (cx + 30, 1230), (cx - 30, 1230)]), P['gold'], P['gold_sh'], sw=4)
    # both hands up, palms out: "stay calm"
    for k in (1, -1):
        arm(c, [(cx + k * 196, 740), (cx + k * 318, 950), (cx + k * 352, 720)], [124, 104, 92],
            P['skyblue'], P['skyblue_sh'], P['skyblue_line'], sleeve_to=0.5,
            hand_kw=dict(s=1.45, open_palm=True, ang=-90 + k * 6, flip=k < 0))
    # head
    hx, hy = cx, 420
    hd = head(c, hx, hy, [(0, -150), (120, -140), (162, -70), (170, 10), (166, 90), (140, 160), (80, 196), (0, 204)],
              ear_y=6, ear_s=1.2)
    cast_shadow(c, hd, catmull([(hx + 70, hy - 200), (hx + 220, hy - 200), (hx + 220, hy + 220), (hx + 110, hy + 220),
                                (hx + 140, hy + 40)], t=0.6), P['skin_sh'])
    stubble(c, hx, hy + 150, 130, 40, 110)
    blush(c, hx - 110, hy + 50, 1.1, opacity=0.6)
    blush(c, hx + 110, hy + 50, 1.1, opacity=0.6)
    freckles(c, hx, hy + 30, 130, 30, 24)
    eye(c, hx - 62, hy - 14, 'stern', 0.95, iris=P['iris_brown'], lid=0.32, side=-1)
    eye(c, hx + 62, hy - 14, 'stern', 0.95, iris=P['iris_brown'], lid=0.32, side=1)
    glasses_overlay(c, hx, hy - 14, 64, 52, 40)
    brow(c, hx - 64, hy - 70, 'worried', -1, 1.05, color=P['brown_hair'])
    brow(c, hx + 64, hy - 70, 'worried', 1, 1.05, color=P['brown_hair'])
    nose(c, hx, hy + 32, 'big', 1.05, P['skin_sh'])
    moustache(c, hx, hy + 96, 'chevron', P['brown_hair'], P['brown_hair_sh'], '#4A2C14')
    mouth(c, hx, hy + 150, 'flat', 0.9, w=0.8)
    c.line(f'M{hx - 60},{hy + 190} Q{hx},{hy + 206} {hx + 60},{hy + 190}', P['skin_line'], 4)   # double chin
    # flat-top crew cut with greying sides
    top = catmull([(hx - 150, hy - 70), (hx - 154, hy - 150), (hx - 120, hy - 196), (hx, hy - 206), (hx + 120, hy - 196),
                   (hx + 156, hy - 150), (hx + 152, hy - 70), (hx + 128, hy - 110), (hx, hy - 128), (hx - 128, hy - 110)], t=0.6)
    c.shape(top, P['brown_hair'], P['brown_hair_sh'], off=(-18, -10),
            hatch=dict(color='#4A2C14', n=60, angle=-88, length=(10, 22), width=2.6))
    for k in (1, -1):
        c.shape(catmull([(hx + k * 150, hy - 110), (hx + k * 168, hy - 60), (hx + k * 166, hy - 6), (hx + k * 148, hy - 30)], t=0.5),
                P['gray_hair'], P['gray_hair_sh'], sw=4.5, hatch=dict(color='#8F92A0', n=12, angle=95, length=(8, 16)))


# =============================================================== 4. young gunslinger
def jesse(c):
    cx = CX
    # chaps over jeans
    legs(c, cx, 1180, 1800, gap=60, top_w=128, knee_w=110, ank_w=104, color=P['tan'], sh=P['tan_sh'], line=P['tan_line'],
         shoe_kind='boot', shoe_color='#6B3F22', shoe_sh='#47291A', bend=10, hatch_n=34)
    for k in (1, -1):  # chaps fringe
        c.line(' '.join(f'M{cx + k*(110 + (i%2)*4)},{1240 + i*36} l{k*26},8' for i in range(12)), INK, 4)
    # right hand resting on holstered revolver, left arm relaxed
    revolver(c, cx + 214, 1186, 100, 0.95)
    c.shape(catmull([(cx + 176, 1170), (cx + 250, 1166), (cx + 262, 1330), (cx + 214, 1350), (cx + 180, 1300)], t=0.5),
            '#8A5530', '#633A1E', off=(-8, -4), sw=5)  # holster
    arm(c, [(cx + 160, 700), (cx + 254, 930), (cx + 222, 1130)], [100, 84, 72], P['denim'], P['denim_sh'], P['denim_line'],
        hand_kw=dict(s=1.25, ang=70, flip=True), cuff=(P['denim_sh'], P['denim_line']))
    arm(c, [(cx - 160, 700), (cx - 236, 940), (cx - 244, 1160)], [100, 84, 72], P['denim'], P['denim_sh'], P['denim_line'],
        hand_kw=dict(s=1.25, ang=96), cuff=(P['denim_sh'], P['denim_line']))
    neck(c, cx, 540, 690, 120)
    torso(c, cx, [(cx, 640), (cx + 120, 646), (cx + 196, 680), (cx + 214, 780), (cx + 196, 960), (cx + 180, 1110),
                  (cx + 176, 1200), (cx, 1206)], P['denim'], P['denim_sh'], P['denim_line'], hatch_n=50)
    # western shirt yoke + pockets + snaps
    c.line(f'M{cx - 196},{770} Q{cx - 100},{800} {cx},{740} Q{cx + 100},{800} {cx + 196},{770}', P['denim_line'], 4.5)
    for k in (1, -1):
        c.shape(poly([(cx + k * 50, 820), (cx + k * 150, 820), (cx + k * 146, 920), (cx + k * 54, 920)]), P['denim'], P['denim_sh'], sw=4.5)
        c.shape(poly([(cx + k * 46, 810), (cx + k * 154, 810), (cx + k * 100, 850)]), P['denim'], P['denim_sh'], sw=4.5)
        c.circle(cx + k * 100, 838, 6, P['white'], INK, 3)
    for yy in (790, 880, 970, 1060):
        c.circle(cx, yy, 7, P['white'], INK, 3)
    # gun belt with cartridges
    c.shape(catmull([(cx - 186, 1150), (cx + 186, 1150), (cx + 196, 1200), (cx - 196, 1200)], t=0.2), '#8A5530', '#633A1E', sw=5)
    for i in range(-6, 7):
        if abs(i) > 1:
            c.shape(poly([(cx + i * 26 - 7, 1138), (cx + i * 26 + 7, 1138), (cx + i * 26 + 7, 1168), (cx + i * 26 - 7, 1168)]),
                    P['gold'], P['gold_sh'], sw=3)
    c.shape(poly([(cx - 34, 1144), (cx + 34, 1144), (cx + 34, 1206), (cx - 34, 1206)]), '#C9CED8', '#9CA2B0', sw=4.5)
    # red bandana
    c.shape(catmull([(cx - 110, 650), (cx + 110, 650), (cx + 70, 700), (cx, 800), (cx - 70, 700)], t=0.5), P['red'], P['red_sh'],
            off=(-12, -6), sw=5)
    c.line(f'M{cx - 30},{690} l14,8 M{cx + 10},{700} l14,8 M{cx - 10},{740} l14,8', P['white'], 4)
    # head: long lean face
    hx, hy = cx, 400
    hd = head(c, hx, hy, [(0, -150), (100, -140), (140, -70), (142, 20), (128, 100), (90, 170), (40, 206), (0, 212)],
              ear_y=10, ear_s=1.1)
    cast_shadow(c, hd, catmull([(hx - 170, hy - 200), (hx + 170, hy - 200), (hx + 170, hy - 50), (hx, hy - 30),
                                (hx - 170, hy - 60)], t=0.6), P['skin_sh'])
    freckles(c, hx, hy + 20, 90, 30, 34)
    eye(c, hx - 56, hy - 8, 'stern', 0.95, lid=0.42, side=-1, look=(4, 0))
    eye(c, hx + 56, hy - 8, 'stern', 0.95, lid=0.42, side=1, look=(4, 0))
    brow(c, hx - 58, hy - 48, 'angry', -1, 0.9, color=P['blond_line'])
    brow(c, hx + 58, hy - 48, 'angry', 1, 0.9, color=P['blond_line'])
    nose(c, hx, hy + 40, 'long', 1.0)
    mouth(c, hx, hy + 132, 'lips', 0.9, w=0.7)
    c.add(f'<path d="M{hx-60},{hy+196} Q{hx},{hy+226} {hx+60},{hy+196} L{hx+40},{hy+212} Q{hx},{hy+236} {hx-40},{hy+212} Z" '
          f'fill="{INK}"/>')  # strong jaw shadow
    # blond hair peeking out
    for k in (1, -1):
        c.shape(catmull([(hx + k * 100, hy - 110), (hx + k * 150, hy - 96), (hx + k * 160, hy - 40), (hx + k * 140, hy - 56),
                         (hx + k * 132, hy - 10), (hx + k * 112, hy - 60)], t=0.35), P['blond'], P['blond_sh'], sw=5)
    c.shape(catmull([(hx - 110, hy - 110), (hx + 110, hy - 110), (hx + 60, hy - 60), (hx + 20, hy - 90), (hx - 20, hy - 56),
                     (hx - 60, hy - 90), (hx - 100, hy - 60)], t=0.35), P['blond'], P['blond_sh'], sw=5)
    # cowboy hat
    crown = catmull([(hx - 130, hy - 120), (hx - 124, hy - 230), (hx - 60, hy - 286), (hx, hy - 262), (hx + 60, hy - 290),
                     (hx + 128, hy - 232), (hx + 134, hy - 120)], t=0.7)
    c.shape(crown, P['tan'], P['tan_sh'], off=(-24, -10), hatch=dict(color=P['tan_line'], n=40, angle=80, length=(14, 30)))
    c.line(f'M{hx},{hy - 262} Q{hx - 6},{hy - 200} {hx},{hy - 150}', P['tan_line'], 5)
    c.shape(catmull([(hx - 132, hy - 160), (hx, hy - 170), (hx + 134, hy - 160), (hx + 134, hy - 128), (hx, hy - 136),
                     (hx - 132, hy - 128)], t=0.4), '#5A3418', None, sw=5)
    brim = catmull([(hx - 300, hy - 190), (hx - 230, hy - 130), (hx, hy - 110), (hx + 230, hy - 130), (hx + 304, hy - 196),
                    (hx + 260, hy - 112), (hx, hy - 74), (hx - 256, hy - 108)], t=0.8)
    c.shape(brim, P['tan'], P['tan_sh'], off=(-16, -14), hatch=dict(color=P['tan_line'], n=40, angle=0, length=(16, 34)))


# =============================================================== 5. police officer
def bruno(c):
    cx = CX
    legs(c, cx, 1240, 1800, gap=86, top_w=170, knee_w=140, ank_w=124, color=P['navy'], sh=P['navy_sh'], line=P['navy_line'],
         shoe_kind='shoe', shoe_color='#1E1E26', shoe_sh='#0E0E14', bend=12, hatch_n=24)
    for k in (1, -1):
        c.line(f'M{cx + k*(86 + 70)},{1260} L{cx + k*(86 + 62)},{1700}', P['gold'], 6)   # trouser stripe
    neck(c, cx, 610, 740, 220)
    # round belly
    torso(c, cx, [(cx, 700), (cx + 160, 706), (cx + 250, 760), (cx + 290, 900), (cx + 300, 1060), (cx + 270, 1200),
                  (cx + 220, 1270), (cx, 1290)], P['navy'], P['navy_sh'], P['navy_line'], hatch_n=60)
    c.line(f'M{cx},{760} L{cx},{1270}', P['navy_line'], 4)
    for yy in (820, 920, 1020, 1120):
        c.circle(cx + 14, yy, 9, P['gold'], INK, 3)
    for k in (1, -1):
        c.shape(poly([(cx + k * 60, 840), (cx + k * 170, 830), (cx + k * 172, 920), (cx + k * 64, 930)]), P['navy'], P['navy_sh'], sw=4.5)
        c.shape(poly([(cx + k * 120, 724), (cx + k * 236, 760), (cx + k * 230, 790), (cx + k * 118, 756)]), P['navy_sh'], None, sw=4.5)
    badge(c, cx - 116, 800, 1.1, star=False)
    c.shape(poly([(cx + 76, 780), (cx + 164, 780), (cx + 164, 806), (cx + 76, 806)]), '#E8E2D3', None, sw=3.5)  # name tag
    c.shape(catmull([(cx - 270, 1196), (cx + 270, 1196), (cx + 262, 1244), (cx - 262, 1244)], t=0.25), '#1E1E26', None, sw=5)
    c.shape(poly([(cx - 30, 1192), (cx + 30, 1192), (cx + 30, 1248), (cx - 30, 1248)]), '#C9CED8', '#9CA2B0', sw=4.5)
    # fists on hips (elbows out)
    for k in (1, -1):
        arm(c, [(cx + k * 214, 790), (cx + k * 350, 990), (cx + k * 262, 1150)], [126, 108, 94], P['navy'], P['navy_sh'],
            P['navy_line'], hand_kw=dict(s=1.35, fist=True, ang=180 if k > 0 else 0, flip=k > 0))
    # head: round, chubby, shouting
    hx, hy = cx, 470
    hd = head(c, hx, hy, [(0, -130), (130, -120), (186, -40), (196, 50), (180, 140), (124, 196), (60, 216), (0, 220)],
              ear_y=10, ear_s=1.1, ear_x=180)
    stubble(c, hx, hy + 170, 140, 30, 90)
    blush(c, hx - 124, hy + 70, 1.3)
    blush(c, hx + 124, hy + 70, 1.3)
    eye(c, hx - 66, hy - 6, 'dot', 0.85, look=(0, -2))
    eye(c, hx + 66, hy - 6, 'dot', 0.85, look=(0, -2))
    brow(c, hx - 70, hy - 60, 'angry', -1, 1.1)
    brow(c, hx + 70, hy - 60, 'angry', 1, 1.1)
    nose(c, hx, hy + 20, 'button', 1.3)
    mouth(c, hx, hy + 96, 'shout', 1.0, w=1.2)
    c.line(f'M{hx - 90},{hy + 200} Q{hx},{hy + 230} {hx + 90},{hy + 200}', P['skin_line'], 4)
    # police cap
    crown = catmull([(hx - 170, hy - 110), (hx - 200, hy - 200), (hx - 120, hy - 250), (hx + 120, hy - 252),
                     (hx + 204, hy - 200), (hx + 172, hy - 110)], t=0.7)
    c.shape(crown, P['navy'], P['navy_sh'], off=(-22, -10), hatch=dict(color=P['navy_line'], n=24, angle=80))
    c.shape(catmull([(hx - 172, hy - 140), (hx + 172, hy - 140), (hx + 172, hy - 100), (hx - 172, hy - 100)], t=0.2),
            '#1E1E26', None, sw=5)
    c.shape(catmull([(hx - 160, hy - 104), (hx, hy - 110), (hx + 160, hy - 104), (hx + 120, hy - 64), (hx, hy - 56),
                     (hx - 120, hy - 64)], t=0.7), '#15151C', None, sw=5)   # visor
    c.line(f'M{hx - 120},{hy - 92} Q{hx},{hy - 98} {hx + 120},{hy - 92}', '#5E6070', 4)
    badge(c, hx, hy - 186, 1.05, star=False)


# =============================================================== 6. teenage girl
def mina(c):
    cx = CX
    legs(c, cx, 1220, 1800, gap=50, top_w=110, knee_w=88, ank_w=80, color=P['denim'], sh=P['denim_sh'], line=P['denim_line'],
         shoe_kind='shoe', shoe_color='#F3EFE6', shoe_sh='#C9C2B4', bend=4, hatch_n=26)
    # black hair back part (behind body)
    hx, hy = cx, 520
    c.shape(catmull([(hx - 170, hy - 80), (hx - 150, hy - 200), (hx, hy - 236), (hx + 150, hy - 200), (hx + 172, hy - 80),
                     (hx + 176, hy + 140), (hx + 120, hy + 200), (hx - 120, hy + 200), (hx - 176, hy + 140)], t=0.7),
            P['black_hair'], P['black_hair_sh'], off=(-14, -8))
    # right hand clutching jacket at chest, left arm down
    arm(c, [(cx - 150, 820), (cx - 206, 1020), (cx - 210, 1200)], [86, 72, 60], P['purple'], P['purple_sh'], P['purple_line'],
        hand_kw=dict(s=1.1, ang=94), cuff=(P['purple_sh'], P['purple_line']))
    neck(c, cx, 680, 820, 96)
    c.shape(poly([(cx - 90, 790), (cx + 90, 790), (cx + 150, 1240), (cx - 150, 1240)]), '#2A2A36', None, sw=5)  # black tee
    torso(c, cx, [(cx, 780), (cx + 104, 784), (cx + 166, 820), (cx + 176, 930), (cx + 164, 1080), (cx + 160, 1250),
                  (cx + 140, 1262), (cx, 1262)], P['purple'], P['purple_sh'], P['purple_line'], hatch_n=40)
    # open jacket: inner tee visible in the middle
    c.shape(catmull([(cx - 60, 800), (cx + 60, 800), (cx + 64, 1262), (cx - 64, 1262)], t=0.2), '#2A2A36', '#1A1A22', sw=5)
    for k in (1, -1):
        c.shape(poly([(cx + k * 60, 796), (cx + k * 130, 792), (cx + k * 92, 900), (cx + k * 66, 960)]), P['purple'], P['purple_sh'], sw=5)
        c.shape(poly([(cx + k * 82, 1000), (cx + k * 150, 1000), (cx + k * 150, 1070), (cx + k * 86, 1070)]), P['purple'], P['purple_sh'], sw=4)
        c.line(' '.join(f'M{cx + k*68},{1100 + i*40} l{k*6},0' for i in range(4)), INK, 5)
    arm(c, [(cx + 150, 820), (cx + 214, 1010), (cx + 74, 930)], [86, 72, 60], P['purple'], P['purple_sh'], P['purple_line'],
        hand_kw=dict(s=1.1, fist=True, ang=-160, flip=False), cuff=(P['purple_sh'], P['purple_line']))
    # face: smaller oval, big dark eyes
    hd = head(c, hx, hy, [(0, -160), (100, -150), (140, -80), (146, 10), (132, 90), (96, 150), (46, 182), (0, 188)],
              ear_y=20, ear_s=0.95)
    blush(c, hx - 84, hy + 66, 0.9, opacity=0.6)
    blush(c, hx + 84, hy + 66, 0.9, opacity=0.6)
    eye(c, hx - 56, hy + 10, 'iris', 1.08, iris=P['iris_dark'], look=(-3, 0))
    eye(c, hx + 56, hy + 10, 'iris', 1.08, iris=P['iris_dark'], look=(-3, 0))
    for k in (-1, 1):  # lashes
        c.line(f'M{hx + k*90},{hy - 4} l{k*12},-10 M{hx + k*94},{hy + 8} l{k*14},-4', INK, 4)
    brow(c, hx - 58, hy - 40, 'raised', -1, 0.8)
    brow(c, hx + 58, hy - 40, 'raised', 1, 0.8)
    nose(c, hx, hy + 54, 'long', 0.55)
    mouth(c, hx, hy + 120, 'o', 1.0, w=0.9)
    # bangs + side locks
    rng = c.rng
    fr = fringe(hx - 150, hx + 150, hy - 74, 8, 50, rng, slant=0)
    bangs = [(hx - 160, hy - 60), (hx - 150, hy - 170), (hx - 60, hy - 222), (hx + 60, hy - 222), (hx + 152, hy - 170),
             (hx + 160, hy - 60)] + fr
    c.shape(catmull(bangs, t=0.4), P['black_hair'], P['black_hair_sh'], off=(-14, -10))
    for k in (1, -1):
        c.shape(catmull([(hx + k * 130, hy - 90), (hx + k * 166, hy - 20), (hx + k * 170, hy + 120), (hx + k * 150, hy + 200),
                         (hx + k * 136, hy + 150), (hx + k * 120, hy + 186), (hx + k * 122, hy + 40)], t=0.4),
                P['black_hair'], P['black_hair_sh'], off=(-8, -6))
    strands(c, [[(hx - 100 + i * 40, hy - 200), (hx - 96 + i * 40, hy - 140), (hx - 104 + i * 40, hy - 90)] for i in range(6)],
            '#4A4658', 3)
    # hair clip
    c.shape(poly([(hx + 96, hy - 140), (hx + 150, hy - 156), (hx + 154, hy - 138), (hx + 100, hy - 122)]), P['yellow'], P['yellow_sh'], sw=4)


# =============================================================== 7. black-hat villain
def silas(c):
    cx = CX
    legs(c, cx, 1260, 1810, gap=56, top_w=110, knee_w=92, ank_w=86, color=P['black'], sh=P['black_sh'], line='#3D3D4C',
         shoe_kind='boot', shoe_color='#16161D', shoe_sh='#08080C', bend=6, hatch_n=20)
    # long coat (shape behind arms)
    coat = [(cx, 640), (cx + 120, 644), (cx + 200, 690), (cx + 214, 800), (cx + 210, 1000), (cx + 236, 1300),
            (cx + 260, 1480), (cx + 120, 1500), (cx, 1490)]
    # gun hand down (viewer right), left hand on hip
    revolver(c, cx + 262, 1270, 96, 1.05)
    arm(c, [(cx + 170, 700), (cx + 264, 960), (cx + 262, 1180)], [100, 84, 72], P['black'], P['black_sh'], '#3D3D4C',
        hand_kw=dict(s=1.25, fist=True, ang=88, flip=True), cuff=('#E9E4D8', '#BDB5A4'))
    arm(c, [(cx - 170, 700), (cx - 300, 900), (cx - 196, 1090)], [100, 84, 72], P['black'], P['black_sh'], '#3D3D4C',
        hand_kw=dict(s=1.25, fist=True, ang=10), cuff=('#E9E4D8', '#BDB5A4'))
    neck(c, cx, 520, 680, 110, P['oldskin'], P['oldskin_sh'])
    torso(c, cx, coat, P['black'], P['black_sh'], '#3D3D4C', hatch_n=50)
    c.line(f'M{cx},{760} L{cx},{1490}', '#05050A', 5)
    # vest + white shirt + string tie
    c.shape(poly([(cx - 90, 650), (cx + 90, 650), (cx + 30, 900), (cx - 30, 900)]), P['white'], P['cream_sh'], sw=5)
    c.shape(poly([(cx - 70, 680), (cx - 20, 900), (cx - 20, 1160), (cx - 120, 1170), (cx - 130, 760)]), '#7A2230', '#561520', sw=5)
    c.shape(poly([(cx + 70, 680), (cx + 20, 900), (cx + 20, 1160), (cx + 120, 1170), (cx + 130, 760)]), '#7A2230', '#561520', sw=5)
    for yy in (960, 1040, 1110):
        c.circle(cx - 36, yy, 7, P['gold'], INK, 3)
    c.line(f'M{cx - 6},{690} L{cx - 20},{860} M{cx + 6},{690} L{cx + 18},{860}', INK, 5)
    c.circle(cx, 700, 14, P['gold'], INK, 4)
    c.line(f'M{cx - 36},{1000} Q{cx - 90},{1060} {cx - 116},{1010}', P['gold'], 5)   # watch chain
    for k in (1, -1):  # coat lapels
        c.shape(poly([(cx + k * 90, 650), (cx + k * 150, 660), (cx + k * 140, 820), (cx + k * 100, 1050), (cx + k * 120, 820)]),
                P['black'], P['black_sh'], sw=5)
    # long gaunt face
    hx, hy = cx, 380
    hd = head(c, hx, hy, [(0, -140), (96, -132), (128, -60), (126, 40), (106, 140), (70, 220), (30, 250), (0, 254)],
              P['oldskin'], P['oldskin_sh'], ear_y=0, ear_s=1.0)
    cast_shadow(c, hd, catmull([(hx - 160, hy - 200), (hx + 160, hy - 200), (hx + 160, hy - 10), (hx, hy + 6),
                                (hx - 160, hy - 20)], t=0.6), P['oldskin_sh'])
    c.line(f'M{hx - 96},{hy + 60} Q{hx - 80},{hy + 130} {hx - 60},{hy + 190} M{hx + 96},{hy + 60} Q{hx + 80},{hy + 130} {hx + 60},{hy + 190}',
           '#A53A54', 5)   # hollow cheeks
    eye(c, hx - 50, hy - 6, 'stern', 0.85, iris='#C9A23A', lid=0.5, side=1, look=(6, 0))
    eye(c, hx + 50, hy - 6, 'stern', 0.85, iris='#C9A23A', lid=0.5, side=-1, look=(6, 0))
    brow(c, hx - 52, hy - 40, 'angry', -1, 0.95)
    brow(c, hx + 52, hy - 40, 'angry', 1, 0.95)
    nose(c, hx, hy + 50, 'hook', 1.05, P['oldskin_sh'])
    moustache(c, hx, hy + 110, 'thin', P['black_hair'], P['black_hair_sh'])
    mouth(c, hx, hy + 150, 'smirk', 0.85, w=0.8)
    # goatee
    c.shape(catmull([(hx - 22, hy + 196), (hx + 22, hy + 196), (hx + 14, hy + 262), (hx, hy + 280), (hx - 14, hy + 262)], t=0.5),
            P['black_hair'], P['black_hair_sh'], sw=4.5)
    # flat wide black hat
    c.shape(catmull([(hx - 120, hy - 96), (hx - 116, hy - 226), (hx, hy - 236), (hx + 116, hy - 226), (hx + 120, hy - 96)], t=0.4),
            P['black'], P['black_sh'], off=(-22, -8))
    c.shape(catmull([(hx - 120, hy - 136), (hx + 120, hy - 136), (hx + 120, hy - 106), (hx - 120, hy - 106)], t=0.2),
            '#7A2230', None, sw=4.5)
    c.shape(catmull([(hx - 290, hy - 96), (hx, hy - 124), (hx + 290, hy - 96), (hx + 250, hy - 72), (hx, hy - 80),
                     (hx - 250, hy - 72)], t=0.6), P['black'], P['black_sh'], off=(-12, -10))


# =============================================================== 8. grandmother
def rose(c):
    cx = CX
    # long dress (no visible legs, just shoes)
    for k in (1, -1):
        shoe(c, cx + k * 54, 1800, k, 'shoe', '#5A3A4A', '#3C2633')
    dress = catmull([(cx - 200, 1100), (cx + 200, 1100), (cx + 250, 1500), (cx + 270, 1740), (cx, 1756), (cx - 270, 1740),
                     (cx - 250, 1500)], t=0.7)
    c.shape(dress, P['rose'], P['rose_sh'], off=(-40, -8), hatch=dict(color=P['rose_line'], n=40, angle=88, length=(20, 40)))
    for i in range(26):  # little flower print
        x, y = c.rng.uniform(cx - 220, cx + 220), c.rng.uniform(1180, 1700)
        if abs(x - cx) < 200 + (y - 1100) * 0.12:
            c.circle(x, y, 9, '#FFF2C8', INK, 2.5)
            c.circle(x, y, 3.5, P['red'], None)
    # hands folded at the waist
    for k in (1, -1):
        arm(c, [(cx + k * 160, 760), (cx + k * 214, 980), (cx + k * 40, 1080)], [94, 80, 68], P['purple'], P['purple_sh'],
            P['purple_line'], hand_kw=dict(s=1.15, ang=180 if k > 0 else 0, flip=k > 0))
    neck(c, cx, 610, 750, 120)
    torso(c, cx, [(cx, 730), (cx + 110, 736), (cx + 178, 770), (cx + 200, 880), (cx + 200, 1000), (cx + 196, 1100), (cx, 1110)],
          P['rose'], P['rose_sh'], P['rose_line'], hatch_n=30)
    # knitted shawl
    shawl = catmull([(cx - 200, 750), (cx - 100, 720), (cx, 740), (cx + 100, 720), (cx + 200, 750), (cx + 226, 900),
                     (cx + 120, 960), (cx, 1010), (cx - 120, 960), (cx - 226, 900)], t=0.6)
    c.shape(shawl, P['purple'], P['purple_sh'], off=(-30, -10), hatch=dict(color=P['purple_line'], n=70, angle=45, length=(8, 14), width=3))
    c.line(' '.join(f'M{cx - 220 + i*22},{900 + abs(i - 10) * -4 + 60} l0,26' for i in range(21)), P['purple_line'], 4)
    c.circle(cx, 760, 16, P['gold'], INK, 4)   # brooch
    # hands on top again so they read in front of the shawl
    hand(c, cx + 40, 1080, 180, 1.15, flip=True)
    hand(c, cx - 40, 1090, 0, 1.15)
    # head
    hx, hy = cx, 480
    hd = head(c, hx, hy, [(0, -150), (104, -140), (148, -70), (150, 20), (138, 100), (100, 160), (50, 190), (0, 196)],
              P['oldskin'], P['oldskin_sh'], ear_y=14)
    wrinkles(c, hx, hy, 0.95, level=2, color='#B23E58')
    blush(c, hx - 92, hy + 60, 1.1)
    blush(c, hx + 92, hy + 60, 1.1)
    eye(c, hx - 56, hy + 2, 'closed', 1.0)
    eye(c, hx + 56, hy + 2, 'closed', 1.0)
    c.line(f'M{hx - 96},{hy - 10} l-16,-8 M{hx - 96},{hy + 6} l-18,0 M{hx + 96},{hy - 10} l16,-8 M{hx + 96},{hy + 6} l18,0', '#B23E58', 3.5)
    glasses_overlay(c, hx, hy + 18, 58, 42, 30)
    brow(c, hx - 58, hy - 56, 'raised', -1, 0.8, color='#9FA2AE')
    brow(c, hx + 58, hy - 56, 'raised', 1, 0.8, color='#9FA2AE')
    nose(c, hx, hy + 50, 'long', 0.85, P['oldskin_sh'])
    mouth(c, hx, hy + 120, 'grin', 0.9, w=0.85)
    # silver hair with a bun
    c.shape(catmull([(hx - 60, hy - 230), (hx - 70, hy - 300), (hx, hy - 330), (hx + 70, hy - 300), (hx + 60, hy - 230)], t=0.7),
            P['gray_hair'], P['gray_hair_sh'], hatch=dict(color='#8F92A0', n=20, angle=20, length=(14, 26)))
    c.shape(catmull([(hx - 160, hy - 10), (hx - 166, hy - 130), (hx - 100, hy - 216), (hx, hy - 236), (hx + 100, hy - 216),
                     (hx + 166, hy - 130), (hx + 160, hy - 10), (hx + 138, hy - 70), (hx + 80, hy - 130), (hx, hy - 116),
                     (hx - 80, hy - 130), (hx - 138, hy - 70)], t=0.6),
            P['gray_hair'], P['gray_hair_sh'], off=(-16, -10), hatch=dict(color='#8F92A0', n=50, angle=60, length=(16, 30)))
    c.line(f'M{hx - 46},{hy - 262} l60,-30 M{hx - 30},{hy - 250} l60,-30', P['red'], 5)   # hair pins


# =============================================================== 9. cavalry colonel
def brandt(c):
    cx = CX
    legs(c, cx, 1220, 1800, gap=82, top_w=160, knee_w=132, ank_w=120, color=P['skyblue'], sh=P['skyblue_sh'],
         line=P['skyblue_line'], shoe_kind='boot', shoe_color='#1E1E26', shoe_sh='#0E0E14', bend=10, hatch_n=24)
    for k in (1, -1):
        c.line(f'M{cx + k*(82 + 64)},{1240} L{cx + k*(82 + 60)},{1660}', P['yellow'], 9)
        shoe(c, cx + k * 88, 1800, k, 'boot', '#1E1E26', '#0E0E14')
    # left arm down, right hand saluting
    arm(c, [(cx - 200, 760), (cx - 262, 1000), (cx - 258, 1210)], [116, 98, 86], P['navy'], P['navy_sh'], P['navy_line'],
        hand_kw=dict(s=1.3, ang=96, flip=False), cuff=(P['yellow'], P['yellow_sh']))
    neck(c, cx, 580, 740, 200)
    torso(c, cx, [(cx, 700), (cx + 150, 706), (cx + 236, 750), (cx + 270, 880), (cx + 272, 1040), (cx + 250, 1200),
                  (cx + 240, 1250), (cx, 1260)], P['navy'], P['navy_sh'], P['navy_line'], hatch_n=60)
    # double row of gold buttons
    for yy in (820, 900, 980, 1060, 1140):
        for k in (1, -1):
            c.circle(cx + k * 56, yy, 10, P['gold'], INK, 3.5)
    # sash across the body
    c.shape(poly([(cx - 240, 760), (cx - 170, 740), (cx + 260, 1150), (cx + 200, 1220)]), P['yellow'], P['yellow_sh'],
            off=(-6, -10), hatch=dict(color=P['yellow_line'], n=20, angle=45, length=(10, 20)))
    # medals
    for i, col in enumerate((P['red'], P['skyblue'], P['red'])):
        x = cx - 150 + i * 44
        c.shape(poly([(x - 14, 820), (x + 14, 820), (x + 14, 860), (x - 14, 860)]), col, None, sw=3.5)
        c.circle(x, 880, 16, P['gold'], INK, 4)
    c.shape(catmull([(cx - 250, 1200), (cx + 250, 1200), (cx + 248, 1250), (cx - 248, 1250)], t=0.25), '#1E1E26', None, sw=5)
    # epaulettes
    for k in (1, -1):
        c.shape(catmull([(cx + k * 150, 710), (cx + k * 260, 730), (cx + k * 280, 790), (cx + k * 160, 780)], t=0.6),
                P['gold'], P['gold_sh'], sw=5)
        c.line(' '.join(f'M{cx + k*(170 + i*16)},{784 - i*0.5} l{k*2},26' for i in range(7)), P['gold_sh'], 5)
        c.line(' '.join(f'M{cx + k*(170 + i*16)},{784 - i*0.5} l{k*2},26' for i in range(7)), INK, 1.5)
    # head: wide, jowly
    hx, hy = cx - 10, 440
    hd = head(c, hx, hy, [(0, -140), (120, -130), (168, -50), (178, 40), (170, 120), (130, 180), (70, 206), (0, 212)],
              ear_y=10, ear_s=1.15)
    blush(c, hx - 116, hy + 40, 1.2)
    blush(c, hx + 116, hy + 40, 1.2)
    wrinkles(c, hx, hy, 1.0, level=1)
    eye(c, hx - 62, hy - 20, 'dot', 0.85, look=(0, 0))
    eye(c, hx + 62, hy - 20, 'dot', 0.85, look=(0, 0))
    brow(c, hx - 64, hy - 74, 'bushy', -1, 1.05, color=P['white'])
    brow(c, hx + 64, hy - 74, 'bushy', 1, 1.05, color=P['white'])
    nose(c, hx, hy + 30, 'big', 1.2, P['skin_sh'])
    mouth(c, hx, hy + 150, 'frown', 0.8, w=0.8)
    moustache(c, hx, hy + 84, 'walrus', P['white'], '#C9C4BA', '#A5A095')
    # side whiskers
    for k in (1, -1):
        c.shape(catmull([(hx + k * 150, hy - 40), (hx + k * 182, hy + 20), (hx + k * 176, hy + 120), (hx + k * 140, hy + 100),
                         (hx + k * 150, hy + 30)], t=0.5), P['white'], '#C9C4BA', sw=5)
    # kepi cap
    c.shape(catmull([(hx - 156, hy - 100), (hx - 150, hy - 220), (hx - 20, hy - 270), (hx + 150, hy - 260), (hx + 166, hy - 100)], t=0.5),
            P['navy'], P['navy_sh'], off=(-24, -10), hatch=dict(color=P['navy_line'], n=20, angle=80))
    c.shape(catmull([(hx - 158, hy - 140), (hx + 164, hy - 140), (hx + 166, hy - 110), (hx - 158, hy - 110)], t=0.2),
            P['yellow'], P['yellow_sh'], sw=4.5)
    c.shape(catmull([(hx - 150, hy - 108), (hx + 150, hy - 108), (hx + 110, hy - 62), (hx - 110, hy - 62)], t=0.6), '#15151C', None, sw=5)
    c.shape(catmull([(hx - 20, hy - 220), (hx + 20, hy - 220), (hx + 26, hy - 170), (hx - 26, hy - 170)], t=0.5),
            P['gold'], P['gold_sh'], sw=4)
    # saluting arm on top of everything: fingertips touch the cap brim
    arm(c, [(cx + 210, 770), (cx + 390, 600), (cx + 230, 380)], [116, 98, 86], P['navy'], P['navy_sh'], P['navy_line'],
        hand_kw=dict(s=1.3, open_palm=True, ang=-160, flip=True), cuff=(P['yellow'], P['yellow_sh']))


# =============================================================== 10. old sea fisherman
def ole(c):
    cx = CX
    # rubber boots high up the leg
    legs(c, cx, 1240, 1800, gap=70, top_w=140, knee_w=122, ank_w=118, color=P['slate'], sh=P['slate_sh'], line=P['slate_line'],
         shoe_kind='boot', shoe_color='#2E3448', shoe_sh='#1C2030', bend=8, hatch_n=20)
    for k in (1, -1):
        c.shape(catmull([(cx + k * 70 - 72, 1440), (cx + k * 70 + 72, 1440), (cx + k * 76 + 66, 1740), (cx + k * 76 - 66, 1740)], t=0.3),
                '#2E3448', '#1C2030', off=(-14, -4), sw=5.5)
        c.line(f'M{cx + k*70 - 66},{1470} L{cx + k*70 + 66},{1470}', '#4D5670', 5)
    # left arm down holding a fish, right fist raised in triumph
    arm(c, [(cx - 200, 760), (cx - 268, 990), (cx - 268, 1190)], [120, 102, 92], P['yellow'], P['yellow_sh'], P['yellow_line'],
        hand_kw=dict(s=1.35, fist=True, ang=96), cuff=(P['yellow_sh'], P['yellow_line']))
    # fish hanging from hand
    fx, fy = cx - 262, 1250
    fish = catmull([(fx, fy), (fx + 40, fy + 60), (fx + 46, fy + 180), (fx + 20, fy + 260), (fx, fy + 280), (fx - 20, fy + 260),
                    (fx - 46, fy + 180), (fx - 40, fy + 60)], t=0.8)
    c.shape(fish, '#9FB4C8', '#7A90A8', off=(-10, -4), hatch=dict(color='#5E7390', n=40, angle=30, length=(6, 12), width=3))
    c.shape(poly([(fx, fy + 270), (fx + 44, fy + 330), (fx - 44, fy + 330)]), '#9FB4C8', '#7A90A8', sw=5)
    c.circle(fx + 12, fy + 50, 10, P['eyewhite'], INK, 3.5)
    c.circle(fx + 12, fy + 50, 4, INK, None)
    c.line(f'M{fx - 20},{fy + 80} Q{fx},{fy + 96} {fx + 30},{fy + 84}', INK, 4)
    neck(c, cx, 590, 740, 200)
    # yellow raincoat
    torso(c, cx, [(cx, 700), (cx + 150, 706), (cx + 236, 754), (cx + 262, 880), (cx + 262, 1080), (cx + 270, 1280),
                  (cx + 280, 1360), (cx, 1370)], P['yellow'], P['yellow_sh'], P['yellow_line'], hatch_n=40)
    c.line(f'M{cx + 8},{780} L{cx + 8},{1366}', P['yellow_line'], 5)
    for yy in (840, 960, 1080, 1200):
        c.shape(poly([(cx - 10, yy - 8), (cx + 30, yy - 8), (cx + 30, yy + 8), (cx - 10, yy + 8)]), '#2E3448', None, sw=3)
    for k in (1, -1):
        c.shape(poly([(cx + k * 70, 1130), (cx + k * 200, 1130), (cx + k * 206, 1240), (cx + k * 74, 1240)]), P['yellow'], P['yellow_sh'], sw=4.5)
    # knitted roll-neck collar
    c.shape(catmull([(cx - 130, 700), (cx + 130, 700), (cx + 140, 770), (cx - 140, 770)], t=0.4), '#E9E2D2', '#C4BBA7', sw=5,
            hatch=dict(color='#9C917C', n=30, angle=90, length=(16, 22), width=3))
    # raised fist
    arm(c, [(cx + 200, 760), (cx + 350, 660), (cx + 330, 420)], [120, 102, 92], P['yellow'], P['yellow_sh'], P['yellow_line'],
        hand_kw=dict(s=1.4, fist=True, ang=-96, flip=False), cuff=(P['yellow_sh'], P['yellow_line']))
    # head
    hx, hy = cx, 440
    hd = head(c, hx, hy, [(0, -150), (116, -140), (160, -60), (166, 20), (154, 100), (116, 160), (60, 190), (0, 196)],
              P['oldskin'], P['oldskin_sh'], ear_y=10, ear_s=1.15)
    wrinkles(c, hx, hy - 20, 1.0, level=2, color='#B23E58')
    # big grey beard
    beard = catmull([(hx - 160, hy + 20), (hx - 120, hy + 70), (hx - 60, hy + 80), (hx, hy + 70), (hx + 60, hy + 80),
                     (hx + 120, hy + 70), (hx + 160, hy + 20), (hx + 170, hy + 140), (hx + 120, hy + 250), (hx + 50, hy + 300),
                     (hx, hy + 320), (hx - 50, hy + 300), (hx - 120, hy + 250), (hx - 170, hy + 140)], t=0.6)
    c.shape(beard, P['gray_hair'], P['gray_hair_sh'], off=(-24, -12),
            hatch=dict(color='#8F92A0', n=80, angle=90, length=(18, 36), width=3))
    # open grinning mouth inside beard
    mouth(c, hx, hy + 120, 'grin', 1.0, w=0.95)
    moustache(c, hx, hy + 84, 'walrus', P['gray_hair'], P['gray_hair_sh'], '#8F92A0')
    blush(c, hx - 100, hy + 20, 1.1)
    blush(c, hx + 100, hy + 20, 1.1)
    eye(c, hx - 60, hy - 30, 'closed', 1.0)
    eye(c, hx + 60, hy - 30, 'closed', 1.0)
    brow(c, hx - 62, hy - 74, 'bushy', -1, 1.0, color=P['gray_hair'])
    brow(c, hx + 62, hy - 74, 'bushy', 1, 1.0, color=P['gray_hair'])
    nose(c, hx, hy + 20, 'big', 1.25, P['oldskin_sh'])
    # red beanie with folded cuff
    c.shape(catmull([(hx - 168, hy - 100), (hx - 160, hy - 220), (hx - 70, hy - 290), (hx + 70, hy - 290), (hx + 160, hy - 220),
                     (hx + 168, hy - 100)], t=0.6), P['red'], P['red_sh'], off=(-24, -10),
            hatch=dict(color=P['red_line'], n=50, angle=90, length=(20, 34), width=3))
    c.shape(catmull([(hx - 176, hy - 170), (hx, hy - 186), (hx + 176, hy - 170), (hx + 180, hy - 96), (hx, hy - 104),
                     (hx - 180, hy - 96)], t=0.4), P['red'], P['red_sh'], off=(-10, -8),
            hatch=dict(color=P['red_line'], n=40, angle=90, length=(30, 50), width=3.5))
