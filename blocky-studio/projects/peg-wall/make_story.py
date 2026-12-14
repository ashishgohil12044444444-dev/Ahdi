"""Writes story.json for 'Don't Grab The Pegs'. One shot per sentence or beat, listed in order with the word it starts on.
usage: python projects/peg-wall/make_story.py   (run from the studio folder)
Layout facts mirror src/engine/sets/pegStory.ts (PEG, pegAt)."""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
fr = lambda i: round(W[i]["t"] * 30)
END = round(WJ["speech_end"] * 30) + 32
shots = []

# ---------------------------------------------------------------- the Peg Wall's layout (as in pegStory.ts)
def peg(row, col):
    n = 6 if row % 2 == 0 else 7
    return ((col - (n - 1) / 2) * 10, 26 + row * 9, 1.6)
MOM = (0, 5)        # bottom row, right above the Hole
GUSDAD = (1, 5)     # the row above, x = 20
SLOT = {"castle": -24, "orchards": -8, "quarry": 8, "hole": 24}
PLANK = (0, 118.05, 14)

# ---------------------------------------------------------------- looks and scenes
BLUE_SKY = {"top": "#4f86d8", "horizon": "#b4d2f4", "gradientHeight": 0.5, "haze": "#e2edf9", "hazeHeight": 0.06, "cloudLight": "#ffffff", "cloudDark": "#aebcd8", "cloudCover": 0.36, "cloudScale": 1.3, "cloudSeed": 5}
DAY = {"sky": BLUE_SKY, "fog": {"color": "#cfdcf2", "density": 0.0018},
       "lights": {"hemi": {"sky": "#dfe6ff", "ground": "#9a948c", "intensity": 1.0}, "key": {"color": "#fff0d8", "intensity": 3.0, "from": [0.45, 0.62, 0.65], "shadow": True}}}
GOLD = {"sky": {"top": "#6a8ad0", "horizon": "#f2c8a0", "gradientHeight": 0.55, "haze": "#f6d8b8", "hazeHeight": 0.06, "cloudLight": "#fff0e0", "cloudDark": "#c89a90", "cloudCover": 0.4, "cloudScale": 1.2, "cloudSeed": 7},
        "fog": {"color": "#e8d0bc", "density": 0.0016},
        "lights": {"hemi": {"sky": "#f0dcc8", "ground": "#8a7060", "intensity": 1.05}, "key": {"color": "#ffd8a8", "intensity": 3.0, "from": [0.5, 0.45, 0.7], "shadow": True}}}
DUSK = {"sky": {"top": "#5f4f86", "horizon": "#e8a0a0", "gradientHeight": 0.55, "haze": "#eab0a8", "hazeHeight": 0.06, "cloudLight": "#f6c8c0", "cloudDark": "#8f6488", "cloudCover": 0.5, "cloudScale": 1.2, "cloudSeed": 4},
        "fog": {"color": "#b890a8", "density": 0.0022},
        "lights": {"hemi": {"sky": "#c79ab4", "ground": "#4a2a30", "intensity": 1.1}, "key": {"color": "#ffc4a4", "intensity": 2.4, "from": [0.4, 0.5, 0.8], "shadow": True}}}
MEMORY_POST = {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.3, "radius": 0.7, "threshold": 0.92}, "grade": {"saturation": 0.32, "contrast": 1.02, "lift": [0.07, 0.04, 0.0], "gain": [1.22, 1.02, 0.7], "gamma": 1, "vignette": 0.35}}
MEMORY = {**DUSK, "post": MEMORY_POST}
QUARRY_L = {"sky": {"top": "#8a8a90", "horizon": "#b0aaa0", "gradientHeight": 0.5, "haze": "#b0aaa0", "hazeHeight": 0.05, "cloudLight": "#c8c4bc", "cloudDark": "#8a8680", "cloudCover": 0.6, "cloudScale": 1, "cloudSeed": 2},
            "fog": {"color": "#a8a298", "density": 0.0026},
            "lights": {"hemi": {"sky": "#d8d2c8", "ground": "#5a5650", "intensity": 1.3}, "key": {"color": "#ffe8c8", "intensity": 2.0, "from": [0.4, 0.6, 0.7], "shadow": True}}}
KITCH_L = {"lights": {"hemi": {"sky": "#e6ddd2", "ground": "#8a7a6a", "intensity": 1.55}, "key": {"color": "#ffe6c0", "intensity": 2.5, "from": [-0.55, 0.6, 0.6], "shadow": True}}}
WALL_SH = {"focus": [0, 40, 0], "extent": 90}
SCENES = {
    "wall":    dict(set="pegWall", look="DAY_SUN", lookOverrides=DAY),
    "wallG":   dict(set="pegWall", look="DAY_SUN", lookOverrides=GOLD),
    "wallD":   dict(set="pegWall", look="DUSK_MAGENTA", lookOverrides=DUSK),
    "wallM":   dict(set="pegWall", look="DUSK_MAGENTA", lookOverrides=MEMORY),
    "yard":    dict(set="backyard", look="DAY_SUN", lookOverrides=DAY, shadow={"focus": [0, 0, -4], "extent": 30}),
    "nellyard":dict(set="backyard", setParams={"wall": "#f0c0c8", "roof": "#3a5a7a", "clothesline": False, "rig": False}, look="DAY_SUN", lookOverrides=DAY, shadow={"focus": [0, 0, -4], "extent": 30}),
    "orchard": dict(set="orchard", look="DAY_SUN", lookOverrides=GOLD, shadow={"focus": [0, 0, -4], "extent": 34}),
    "castleM": dict(set="castle", look="DAY_SUN", lookOverrides={**GOLD, "post": MEMORY_POST}, shadow={"focus": [0, 0, -8], "extent": 44}),
    "yardG":   dict(set="backyard", look="DAY_SUN", lookOverrides=GOLD, shadow={"focus": [6, 0, 2], "extent": 34}),
    "quarry":  dict(set="quarry", look="DAY_COOL", lookOverrides=QUARRY_L, shadow={"focus": [0, 0, -6], "extent": 34}),
    "quarryM": dict(set="quarry", look="DAY_COOL", lookOverrides={**QUARRY_L, "post": MEMORY_POST}, shadow={"focus": [0, 0, -6], "extent": 34}),
    "castle":  dict(set="castle", look="DAY_SUN", lookOverrides=DAY, shadow={"focus": [0, 0, -8], "extent": 44}),
    "kitchen": dict(set="kitchen", setParams={"chairs": [], "table": None, "homey": True}, look="INTERIOR_NEUTRAL", lookOverrides=KITCH_L, shadow={"focus": [-4, 3, -3], "extent": 26}),
    "kitchenM":dict(set="kitchen", setParams={"chairs": [], "table": None, "homey": True}, look="INTERIOR_NEUTRAL", lookOverrides={**KITCH_L, "post": MEMORY_POST}, shadow={"focus": [-4, 3, -3], "extent": 26}),
    "street":  dict(set="fireStreet", setParams={"bowls": None}, look="DAY_SUN", lookOverrides=DAY, shadow={"focus": [0, 0, -8], "extent": 44}),
}

# ---------------------------------------------------------------- helpers
CUR = {}
def A(ch, x, z, yaw=0, face="neutralTalk", faces=(), clips=(), **kw):
    a = {"character": ch, "pos": [x, z], **({} if yaw is None else {"yaw": yaw}), "faces": [{"f": 0, "v": face}] + [({"word": w, "v": v} if w >= 0 else {"f": -w - 1000, "v": v}) for w, v in faces]}
    if clips: a["clips"] = [({"clip": c, "word": w} if w >= 0 else {"clip": c, "at": -w - 1000}) for c, w in clips]
    a.update(kw); return a
HELD = lambda clip: (clip, -990)       # already held when the shot starts
AT = lambda f: -1000 - f               # a local frame instead of a word, for clips and faces
def P(ch, cell, face="blank", faces=(), lean=None, **kw):
    """a peg-person actor standing in the stump of `cell` (the set leaves that cell empty)"""
    x, y, z = peg(*cell)
    a = A(ch, x, z, 0, face, faces, legs=False, y=y - 2, pivotY=2, **kw)
    if lean: a["rot"] = [{"f": f, "v": [0, r]} for f, r in lean]
    CUR.setdefault("skip", []).append(f"{cell[0]},{cell[1]}")
    return a
def cam(target, frm, push=0.18, whip=None, out=None, shake=None, fov=47, rise=0, to=None):
    t = list(target); p0 = list(frm)
    near = math.dist(p0, t) < 9.5
    p1 = list(to) if to else [p0[i] + (t[i] - p0[i]) * (min(push, 0.05) if near else push) for i in range(3)]
    p1[1] += rise
    if not to: p1[0] += 0.8 * (1 if len(shots) % 2 else -1)
    keys = [{"f": -1, "pos": p0, "target": [t[0] + whip, t[1], t[2]]}, {"f": 4, "pos": p0, "target": t, "ease": "easeOutCubic"}] if whip else [{"u": 0, "pos": p0, "target": t}]
    if out: keys += [{"u": 0.9, "pos": p1, "target": t, "ease": "linear"}, {"u": 1.07, "pos": p1, "target": [t[0] + out, t[1], t[2]], "ease": "easeInQuart"}]
    else: keys += [{"u": 1, "pos": p1, "target": t, "ease": "linear"}]
    c = {"fov": fov, "keys": keys}
    if shake: c["shake"] = shake
    return c
def med(x, z, side=3.0, dist=11.5, h=4.4, ty=3.9, y=0, **kw): return cam([x, ty + y, z], [x + side, h + y, z + dist], **kw)
def close(x, z, side=1.6, dist=8.6, h=4.8, ty=4.7, y=0, **kw): return cam([x, ty + y, z], [x + side, h + y, z + dist], **kw)
def wide(x, z, side=7, dist=30, h=8, ty=5, y=0, **kw): return cam([x, ty + y, z], [x + side, h + y, z + dist], **kw)
def track(keys, fov=47, shake=None):
    """camera keyed on local frames: [(f, pos, target), ...]"""
    c = {"fov": fov, "keys": [{"f": f, "pos": list(p), "target": list(t), **({"ease": "linear"} if i else {})} for i, (f, p, t) in enumerate(keys)]}
    if shake: c["shake"] = shake
    return c
IMPACT = lambda f=0, a=0.5: [{"f0": f, "f1": f + 10, "ampDeg": [a, a], "mode": "alt", "decay": 0.75}]
RUMBLE = lambda f=0, n=40: [{"f0": f, "f1": f + n, "ampDeg": [0.04, 0.5], "mode": "alt", "bursts": 2}]
DOWN = lambda keys, fov=50: track(keys, fov)   # the reference's favourite angle: from above the cliff top, looking down its face
def hop(a, b, f0, f1, apex=4.0, step=2):
    """keys for a hop from a to b (feet positions) between local frames f0 and f1: a parabola with its top `apex` above the line"""
    out = []
    n = max(1, int((f1 - f0) / step))
    for k in range(n + 1):
        u = k / n
        p = [a[i] + (b[i] - a[i]) * u for i in range(3)]
        p[1] += apex * 4 * u * (1 - u)
        out.append({"f": round(f0 + (f1 - f0) * u, 2), "pos": [round(v, 3) for v in p]})
    return out
def on_head(cell, dx=0.0, dz=1.0):
    x, y, z = peg(*cell); return (x + dx, y + 3.3, z + dz)
def spin(f0, f1, deg0, deg1, roll=0):
    return [{"f": f0, "v": [deg0, roll]}, {"f": f1, "v": [deg1, roll]}]
def LOC(w): return fr(w) - fr(CUR["cue"])
def CROWD(area, n, pal="fire", facing=0, **kw): return {"palette": pal, "count": n, "area": list(area), "facing": facing, "seed": len(shots) + 1, **kw}
TOWNFOLK = lambda mood="calm", cheer=0.0: [CROWD([-30, 12, 30, 34], 60, "fire", 180, mood=mood, cheer=cheer), CROWD([-30, 18, 30, 40], 50, "water", 180, mood=mood, cheer=cheer)]
DUST = lambda pos, start=0, n=14, size=2.4: {"type": "dustBurst", "pos": list(pos), "start": start, "count": n, "size": size}

def S(id, cue, scene, actors, camera, vfx=(), crowds=(), sfx=(), sound=None, setParams=None, **kw):
    sc = dict(SCENES[scene])
    sp = dict(sc.pop("setParams", {}) or {})
    if setParams: sp.update(setParams)
    if CUR.get("skip"): sp["skip"] = sorted(set(sp.get("skip", []) + CUR["skip"]))
    if sc["set"] == "pegWall" and "shadow" not in sc and "shadow" not in kw: sc["shadow"] = WALL_SH
    s = {"id": id, "cue": cue, **sc, "setParams": sp, "actors": actors, "camera": camera, "motionBlur": "auto" if id[:2] in BLUR else "off", **kw}
    vfx = [({"outline": None, "color": "#9c9282", **v} if v.get("type") == "debris" else v) for v in vfx]
    # floating specks of sunlit dust and pollen around whatever the camera looks at (outdoor shots): the air feels alive
    if scene in MOTES and camera.get("keys"):
        t = camera["keys"][0]["target"]
        vfx.append({"type": "embers", "count": 90, "box": [16, 10, 7], "centre": [t[0], t[1] + 1, t[2]], "rise": 0.3, "wind": [0.4, 0.1], "size": 0.045,
                    "hot": MOTES[scene], "cool": MOTES[scene], "gain": 0.32})
    if vfx: s["vfx"] = vfx
    if crowds: s["crowds"] = list(crowds)
    if sfx: s["sfx"] = list(sfx)
    if sound: s["sound"] = sound
    shots.append(s); CUR.clear()
BLUR = {"15", "17", "42", "46", "48", "49", "56", "57", "58", "59", "72", "73", "74", "75", "76", "77", "78", "79"}   # fast action: smear these (the rest stay crisp, and render far faster)
MOTES = {"wall": "#fff4d6", "wallG": "#ffe2b0", "wallD": "#ffc8d8", "orchard": "#fff0c0", "castle": "#fff4d6", "yard": "#fff4d6", "yardG": "#ffe2b0", "nellyard": "#fff4d6", "street": "#fff4d6"}
def begin(cue): CUR.clear(); CUR["cue"] = cue
def length(cue, nxt): return (fr(nxt) if nxt is not None else END) - fr(cue)

# ======================================================================= the story
CUES = [0, 3, 7, 14, 19, 23, 29, 33, 37, 39, 41, 44, 49, 54, 59, 64, 69, 72, 79, 84, 92, 96, 99, 103, 105, 107, 112,
        116, 120, 121, 122, 124, 129, 132, 139, 144, 148, 153, 158, 163, 168, 175, 181, 186, 195,
        201, 205, 213, 217, 223, 226, 230, 236, 239, 242, 247, 253, 261, 263, 267,
        271, 276, 279, 282, 283, 284, 285, 291, 294, 300, 301, 305, 308, 316, 319, 324, 333, 338,
        343, 346, 348, 350, 355, 357, 359, 360, 363, 364, 365, 370, 380, 388, 392, 400, 405, 413, 420]
NEXT = {c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}
N = lambda c: length(c, NEXT[c])

# --- 1. Premise -------------------------------------------------------------------------------------------------
begin(0)   # In this world,
S("01_wall", 0, "wall", [], track([(0, (10, 24, 150), (0, 66, 0)), (N(0), (5, 34, 118), (0, 70, 0))], fov=52), crowds=TOWNFOLK(), sfx=[{"type": "transition", "at": 0}])
begin(3)   # when you turn 12,
S("02_cake12", 3, "kitchen", [A("velcro", -4.2, -3, 20, "bigHappy", clips=[("armsUp", 4)]), A("dad", -0.6, -4.2, -25, "dotSmile")],
  med(-2.6, -3, side=2.4, dist=12, ty=3.7),
  vfx=[{"type": "props", "items": [dict(shape="box", pos=[-2.4, 1.4, -1.2], size=[3, 2.8, 2], color="#8a5a3a"), dict(shape="cyl", pos=[-2.4, 3.2, -1.2], size=[0.9, 0.8], color="#fff2e2"),
       dict(shape="cyl", pos=[-2.4, 3.62, -1.2], size=[0.93, 0.08], color="#e85a8a"), dict(shape="box", pos=[-2.7, 4.0, -1.2], size=[0.12, 0.6, 0.12], color="#4a8ad8"), dict(shape="box", pos=[-2.1, 4.0, -1.2], size=[0.12, 0.6, 0.12], color="#e8c02a")]},
       {"type": "flame", "pos": [-2.7, 4.42, -1.2], "size": 0.25, "light": 0}, {"type": "flame", "pos": [-2.1, 4.42, -1.2], "size": 0.25, "light": 0}],
  sfx=[{"type": "bell_pop", "word": 6}])
begin(7)   # they drop you down the Peg Wall.
x, y, z = PLANK
S("03_ledge", 7, "wall", [A("velcro", x, z, 0, "nervous", look=[0, 0.06], y=y), A("kid1", -3.5, 9, 10, "worried", y=118.0), A("kid2", 3.5, 8.5, -10, "blank", y=118.0)],
  track([(0, (5, y + 1.5, z + 13), (0, y + 3.6, z)), (N(7), (4, y + 0.5, z + 11), (0, y + 3.8, z))]), sfx=[{"type": "whoosh_air", "at": 0}])
begin(14)  # You see, it's a cliff covered in stone pegs,
S("04_pegs", 14, "wall", [], track([(0, (-40, 52, 34), (-4, 58, 0)), (N(14), (-30, 56, 38), (6, 58, 0))]))
begin(19)  # covered in stone pegs,
S("04b_down", 19, "wall", [], DOWN([(0, (3, 152, 30), (0, 74, 0)), (N(19), (-1, 144, 26), (0, 62, 0))]))
begin(23)  # with four slots at the bottom.
S("05_slots", 23, "wall", [], cam([0, 8, 2], [0, 14, 52], push=0.12), sfx=[{"type": "pop_soft_in", "word": 25}])
begin(29)  # The Castle, where they eat cake every day.
S("06_castle", 29, "castle", [A("kid2", -3, -4.6, 10, "bigHappy", clips=[("cheerLoop", 33)]), A("kid3", 3.2, -4.6, -10, "laugh")],
  med(0, -6, side=0, dist=13, ty=3.6, h=5), crowds=[CROWD([-14, -16, 14, -10], 26, "water", 0, mood="cheer", cheer=0.4), CROWD([-16, -4, -7, 6], 10, "fire", 60, mood="cheer")],
  sfx=[{"type": "transition", "at": 0}, {"type": "crowd_cheer", "dur": "shot", "gain": -8}])
begin(33)  # eat cake every day.
S("06b_cake", 33, "castle", [A("kid3", 0.6, -5.4, 0, "bigHappy", faces=[(35, "laugh")], clips=[("pick", 33)]), A("kid1", -2.6, -6.2, 20, "happyArcs", clips=[("cheerLoop", 34)])],
  close(0, -5.6, side=1.0, dist=9.2, ty=4.2), sfx=[{"type": "pop_c", "word": 34}])
begin(37)  # The Orchards.
S("07_orchards", 37, "orchard", [A("kid1", -2, -2, 10, "happyArcs", clips=[("pick", 37)]), A("dad", 6, -8, -20, "dotSmile", prop="basket")], wide(0, -4, side=4, dist=20, h=6, ty=4), sfx=[{"type": "whoosh_short", "at": 0}])
begin(39)  # The Quarry.
S("08_quarry", 39, "quarry", [A("kid3", -1, -2, 15, "worried", prop="pickaxe", clips=[HELD("reachForward")])], wide(0, -6, side=-4, dist=18, h=6, ty=4), sfx=[{"type": "whoosh_quick", "at": 0}])
begin(41)  # Or the Hole,
S("09_hole", 41, "wallD", [], cam([24, -1, 4.6], [24.6, 30, 9.2], push=0.22), sfx=[{"type": "riser_fear", "at": 0, "gain": -6}])
begin(44)  # where stone grows over you
S("10_stone", 44, "wallD", [A("kid1", 24, 4, 0, "worried", y=-1.0, faces=[(45, "hollowShock")], stone=[{"f": 0, "v": 0.6}, {"f": N(44), "v": 4.0}])], cam([24, 2.6, 4], [25.2, 7.6, 12.8], push=0.05))
begin(49)  # and you become a peg.
S("11_peg", 49, "wallD", [P("peg", (2, 4), "blank", faces=[(51, "deadpan")])], close(peg(2, 4)[0], 1.6, dist=8.5, y=peg(2, 4)[1] - 2 - 0.2), sfx=[{"type": "bell_pop", "word": 52}])
begin(54)  # Every peg on that wall used to be a kid.
S("12_kids", 54, "wall", [], track([(0, (-14, 46, 28), (-12, 45, 0)), (N(54), (14, 44, 28), (14, 44, 0))]))
begin(59)  # used to be a kid.
c = (3, 1); x, y, z = peg(*c)
S("12b_face", 59, "wall", [P("peg", c, "blank", faces=[(61, "worried")])], close(x, z, side=-1.0, dist=8.6, y=y - 2, push=0.12), sfx=[{"type": "loading_soft", "at": 0, "gain": -8}])
begin(64)  # And every peg can lean,
c = (3, 3)
S("13_lean", 64, "wall", [P("peg", c, "smug", lean=[(0, 0), (LOC(67), 0), (LOC(68), 14)], clips=[("armsSide", 67)])], med(peg(*c)[0], 1.6, side=2, dist=12, y=peg(*c)[1] - 2))
begin(69)  # just a little,
S("14_little", 69, "wall", [P("peg", c, "happyArcs", lean=[(0, 14), (6, -8), (12, 6)])], close(peg(*c)[0], 1.6, dist=7.5, y=peg(*c)[1] - 2), sfx=[{"type": "pop_soft", "at": 6}])
begin(72)  # enough to bounce you left or right.
c2 = (5, 3); hx, hy, hz = on_head(c2)
S("15_bounce", 72, "wall", [P("peg", c2, "smug", lean=[(0, 0), (8, 0), (11, 18)]),
                            A("kid2", hx, hz, 0, "scream", clips=[HELD("curl")], air=hop((hx + 1, hy + 10, hz), (hx, hy, hz), 0, 10, 0) + hop((hx, hy, hz), (hx - 9, hy - 9, hz + 0.5), 10, N(72), 3.5),
                              rot=spin(0, N(72), 0, -540))],
  cam([hx - 3, hy + 1, hz], [hx - 1, hy + 2, hz + 22], push=0.06), sfx=[{"type": "pop_c", "at": 10}, {"type": "whoosh_quick", "at": 11}])
begin(79)  # A peg only walks free
S("16_free", 79, "wallG", [A("peg", -8, 10, 0, "dotSmile", clips=[HELD("walk")], to=[-8, 3])], med(-8, 6, side=3, dist=12, ty=3.8), vfx=[DUST((-8, 0.5, 4), 0, 10)])
begin(84)  # when its own kid lands in the Hole
hx = 24
S("17_lands", 84, "wall", [A("kid3", hx, 4, 0, "scream", clips=[HELD("flail")], air=hop((hx - 2, 30, 4), (hx, -1.0, 4), 0, 14, 1) , rot=spin(0, 14, -40, 0))],
  cam([24, 4, 4], [27, 11, 25], push=0.12, shake=IMPACT(14, 0.35)), vfx=[DUST((24, -0.8, 4.6), 14, 10, 1.3)], sfx=[{"type": "whoosh_air", "at": 0}, {"type": "hit", "at": 14}])
begin(92)  # and takes its place.
S("18_place", 92, "wall", [A("kid3", 24, 4, 0, "hollowShock", y=-1.0, stone=[{"f": 0, "v": 1.0}, {"f": N(92), "v": 3.5}]), P("peg", (0, 5), "bigHappy", show=[0, 999])],
  cam([24, 2.6, 4], [22.6, 7.8, 13], push=0.05), vfx=[DUST(peg(0, 5)[:2] + (2.5,), LOC(93), 10)], sfx=[{"type": "pop_b", "word": 93}])
begin(96)  # So we all practice in our backyards.
RIG = (9.5, 7.51, 5); HAY = (9.5, 1.1, 11.5)
S("19_yards", 96, "yard", [A("velcro", RIG[0], RIG[2], 20, "bigHappy", y=RIG[1], clips=[("armsUp", 97)]), A("kid1", -6, 3, 40, "happyArcs", clips=[("curl", 97)], air=hop((-6, 0, 3), (-6, 0, 3), LOC(97), N(96), 2.5))],
  cam([7.5, 6, 5], [-4, 8, 27], push=0.1), sfx=[{"type": "transition", "at": 0}])
begin(99)  # practice in our backyards.
k0 = LOC(100)
S("19b_rig", 99, "yard", [A("velcro", RIG[0], RIG[2], 90, "grittedAngry", faces=[(101, "bigHappy")], clips=[("curl", 99), ("kickOff", 100)],
                           air=[{"f": 0, "pos": list(RIG)}, {"f": k0, "pos": list(RIG)}] + hop(RIG, HAY, k0, k0 + 14, 3.5)[1:], rot=spin(k0, k0 + 14, 0, 360))],
  cam([9.5, 4.6, 8.2], [-8, 6, 15], push=0.05, shake=IMPACT(k0 + 14, 0.25)), vfx=[DUST((9.5, 0.8, 11.8), k0 + 14, 10, 1.6)], sfx=[{"type": "whoosh_short", "at": k0}, {"type": "pop_soft", "at": k0 + 14}])
begin(103) # Curl up.
S("20_curl", 103, "yard", [A("velcro", 0, -1, 15, "angryTalk", clips=[("curl", 103)], air=hop((0, 0, -1), (0, 1.2, -1), 0, N(103), 1.2))], med(0, -1, side=2, dist=11, h=3.0, ty=4.4), sfx=[{"type": "pop_soft_in", "at": 2}])
begin(105) # Kick off.
S("21_kick", 105, "yard", [A("velcro", 0, -1, 15, "grittedAngry", clips=[HELD("curl"), ("kickOff", 105)], air=hop((0, 1.2, -1), (0, 0, -1), 0, N(105), 2.0))],
  med(0, -1, side=-2, dist=14, h=5.4, ty=5.6, shake=IMPACT(2, 0.3)), sfx=[{"type": "whoosh_short", "at": 1}])
begin(107) # And there's only one rule.
S("22_rule", 107, "kitchen", [A("dad", -3, -3, 15, "angryTalk", clips=[("pointUp", 109)], talk=True)], med(-3, -3, side=2, dist=11), sfx=[{"type": "click", "word": 110}])
begin(112) # Never grab a peg.
S("23_never", 112, "kitchen", [A("dad", -3, -3, 15, "angryFrown", faces=[(113, "angryTalk")], talk=True)], close(-3, -3, side=1.2), sfx=[{"type": "pop_c", "word": 113}])

# --- 2. The narrator ---------------------------------------------------------------------------------------------
begin(116) # Me, I'm a grabber.
S("24_grabber", 116, "yard", [A("velcro", 1, -2, 0, "smug", faces=[(119, "bigHappy")], clips=[("reachBoth", 119)])], med(1, -2, side=2, dist=11.5), sfx=[{"type": "pop_b", "word": 119}])
begin(120) # Railings.
S("25_railings", 120, "yard", [A("velcro", -3, -3.6, 180, "grittedAngry", clips=[("grabHigh", 120)])], cam([-3, 3.4, -4.5], [-0.5, 4.2, 4.5], push=0.08), sfx=[{"type": "click", "at": 2}])
begin(121) # Sleeves.
S("26_sleeves", 121, "yard", [A("dad", 2, -2, -30, "worried"), A("velcro", 0.2, -0.6, 60, "bigHappy", clips=[("reachForward", 121)])], med(1, -1.5, side=-2, dist=10, ty=3.6), sfx=[{"type": "pop_soft", "at": 2}])
begin(122) # The cat.
S("27_cat", 122, "yard", [A("velcro", 0, -2, 5, "laugh", clips=[HELD("hug")])], close(0, -2, side=1.0, dist=9, ty=4.2),
  vfx=[{"type": "cat", "pos": [0.05, 2.25, -0.8], "yaw": 0, "held": True}], sfx=[{"type": "pop_c", "word": 123}])
begin(124) # Now everyone calls me Velcro.
S("28_names", 124, "street", [A("velcro", 2, 0, -10, "deadpan"), A("gus", -1.5, -4, 30, "laugh", clips=[("pointUp", 126)]), A("kid2", 5.5, -5, -40, "laugh"), A("kid1", -4.5, -1, 50, "smug")],
  med(1.5, -1.5, side=1, dist=13, ty=3.8), crowds=[CROWD([-6, -40, 12, -12], 30, "water", 0, mood="cheer", walk=0.3, walkDir=0, bothWays=True)], sfx=[{"type": "transition", "at": 0}, {"type": "bell_pop", "word": 128}])
begin(129) # Dad doesn't mind.
S("29_dad", 129, "kitchen", [A("dad", -3, -3, 20, "dotSmile", faces=[(131, "happyArcs")])], med(-3, -3, side=2.4, dist=11), sfx=[{"type": "pop_soft_in", "at": 0}])
begin(132) # He says I won't need to kick,
S("30_says", 132, "kitchen", [A("dad", -4.5, -4, 35, "neutralTalk", talk=True), A("velcro", -0.2, -2.2, -50, "worried")], cam([-2.4, 3.6, -3], [3.5, 4.2, 6], push=0.12))
begin(139) # because Mom's on the wall.
x, y, z = peg(*MOM)
S("31_momwall", 139, "wall", [P("mompeg", MOM, "dotSmile")], cam([x, y + 1.6, z], [x - 4, y + 3, z + 14], push=0.25), sfx=[{"type": "bell_pop", "word": 140}])
begin(144) # She slipped into the Hole before I could walk.
S("32_slipped", 144, "wallM", [A("mom", 21.5, 9.6, 170, "worried", faces=[(145, "scream")], air=hop((21.5, 0, 9.4), (23.8, 0, 6.5), LOC(145), LOC(145) + 6, 2.5) + hop((23.8, 0, 6.5), (24, -12, 4.5), LOC(145) + 6, LOC(148), 0.5),
                                 rot=spin(LOC(145), LOC(148), 0, -70))],
  cam([22.5, 2.6, 7], [17, 7.5, 21], push=0.1), sfx=[{"type": "transition", "at": 0}, {"type": "whoosh_air", "word": 145}])
begin(148) # Hole before I could walk.
S("32b_shaft", 148, "wallM", [A("mom", 24, 4.4, 0, "scream", faces=[(150, "hollowShock")], clips=[HELD("flail")], air=[{"f": 0, "pos": [24, 7, 4.4]}, {"f": 9, "pos": [24, -1.0, 4.4]}],
                              rot=[{"f": 0, "v": [-60, 0]}, {"f": 9, "v": [0, 0]}], pivotY=3, stone=[{"f": 9, "v": 0.0}, {"f": N(148), "v": 2.6}])],
  DOWN([(0, (25.2, 12.5, 9.5), (24, 0.5, 4.2)), (N(148), (25.0, 11, 8.8), (24, 0.8, 4.2))], fov=50),
  vfx=[DUST((24, -0.8, 4.4), 9, 10, 1.6)], sfx=[{"type": "whoosh_air", "at": 0, "gain": -6}, {"type": "hit", "at": 9}])
begin(153) # Dad always says one thing.
S("33_always", 153, "kitchen", [A("dad", -3, -3, 15, "dotSmile")], med(-3, -3, side=-2, dist=11.5), sfx=[{"type": "pop_soft", "at": 0}])
begin(158) # "She's been waiting for you."
S("34_waiting", 158, "kitchen", [A("dad", -3, -3, 15, "happyArcs", talk=True)], close(-3, -3, side=1.0, dist=8), sfx=[{"type": "loading_soft", "at": 0, "gain": -4}])

begin(163) # But here's the weird part.
S("35_weird", 163, "yard", [A("velcro", 0, -2, 0, "smug")], close(0, -2, side=1.4), sfx=[{"type": "whoosh_short", "at": 0}])
begin(168) # Mom hated her job in the Quarry.
S("36_quarry", 168, "quarryM", [A("mom", -1, -3, 15, "angryFrown", prop="pickaxe", clips=[HELD("reachForward")], faces=[(169, "disgust")])], med(-1, -3, side=2.4, dist=11.5),
  crowds=[CROWD([-12, -30, 12, -14], 14, "fire", 0, mood="worried")], sfx=[{"type": "transition", "at": 0}, {"type": "hiss", "word": 172, "gain": -10}])
begin(175) # And the Hole has a fence.
S("37_fence", 175, "wall", [], cam([24, 2.5, 8.6], [17, 4, 18], push=0.25), sfx=[{"type": "click", "word": 180}])
begin(181) # Nobody slips over a fence.
S("38_nobody", 181, "wall", [A("velcro", 20, 13, -30, "deadpan")], med(21.5, 10.5, side=-4, dist=12, ty=3.6), sfx=[{"type": "pop_soft", "word": 185}])
begin(186) # My best friend Nell has nobody on the wall.
S("39_nell", 186, "nellyard", [A("nell", 0, -2, 10, "dotSmile", clips=[("wave", 189)]), A("velcro", -4, 0, 40, "happyArcs")], med(-1, -1.5, side=2, dist=12), sfx=[{"type": "pop_b", "word": 189}])
begin(195) # So she practices grabbing fence posts.
S("40_posts", 195, "nellyard", [A("nell", 14.6, 4, 90, "grittedAngry", clips=[("grabHigh", 197)])], cam([15.5, 3.5, 4], [9, 4.4, 13], push=0.15), sfx=[{"type": "click", "word": 198}, {"type": "click", "word": 199}])

# --- 3. Drop Day ---------------------------------------------------------------------------------------------------
begin(201) # Then came Drop Day.
S("41_dropday", 201, "wallG", [], track([(0, (-6, 7, 62), (0, 48, 0)), (N(201), (-3, 9, 54), (0, 54, 0))], fov=55), crowds=TOWNFOLK("cheer", 0.4), sfx=[{"type": "riser_burst", "at": 0, "lead": 2.31, "gain": -4}, {"type": "crowd_cheer", "dur": "shot", "gain": -8}])
begin(205) # Nell grabbed three pegs on the way down.
cells = [(8, 2), (7, 2), (6, 2)]
keys = []; f = 0; n = N(205); step = n / 3
prev = (peg(9, 3)[0], peg(9, 3)[1] + 8, 3.0)
for k, cc in enumerate(cells):
    tgt = on_head(cc, 0, 1.0); keys += hop(prev, tgt, f, f + step * 0.7, 2.5); f += step; prev = tgt
S("42_nellfall", 205, "wallG", [P("peg", cc2, "worried") for cc2 in cells] + [A("nell", 0, 3, 0, "grittedAngry", clips=[HELD("grabHigh")], air=keys)],
  track([(0, (peg(8, 2)[0] + 4, peg(8, 2)[1] + 6, 26), (peg(8, 2)[0], peg(8, 2)[1] + 4.5, 1)), (n, (peg(6, 2)[0] + 4, peg(6, 2)[1] + 5, 26), (peg(6, 2)[0], peg(6, 2)[1] + 4, 1))]),
  sfx=[{"type": "click", "at": round(step * 0.7)}, {"type": "click", "at": round(step * 1.7)}, {"type": "click", "at": round(step * 2.7)}])
begin(213) # The third one wobbled.
c = (6, 2); x, y, z = peg(*c)
S("43_wobble", 213, "wallG", [P("peg", c, "nervous", lean=[(0, 0)] + [(k * 3, (8 if k % 2 else -8) * (1 - k / 12)) for k in range(1, 13)])],
  close(x, z, dist=8, y=y - 2), vfx=[{"type": "debris", "pos": [x, y - 1, z + 1], "start": 3, "count": 6, "size": 0.18, "outline": None, "color": "#c8c4c0"}], sfx=[{"type": "pop_soft", "at": 3}, {"type": "pop_c", "at": 9}])
begin(217) # She landed in the Orchards, grinning.
S("44_landed", 217, "wallG", [A("nell", -8, 5, 0, "bigHappy", faces=[(222, "laugh")], clips=[HELD("curl"), ("armsUp", 219)], air=hop((-7, 12, 4), (-8, 0.3, 5), 0, 8, 0.5))],
  med(-8, 5, side=2, dist=12, ty=3.8, shake=IMPACT(8, 0.3)), vfx=[DUST((-8, 0.5, 5), 8, 10)], sfx=[{"type": "hit", "at": 8}, {"type": "crowd_cheer", "at": 10, "gain": -10}])
begin(223) # Then Gus, the best kicker in town,
x, y, z = PLANK
S("45_gus", 223, "wallG", [A("gus", x, z, 0, "smug", y=y, clips=[("cheerLoop", 226)])], track([(0, (4, y + 4, z + 10), (0, y + 3.6, z)), (N(223), (3, y + 4.2, z + 8.5), (0, y + 3.6, z))]),
  sfx=[{"type": "crowd_cheer", "dur": "shot", "gain": -9}, {"type": "pop_b", "word": 227}])
begin(226) # the best kicker in town,
k0 = LOC(227)
S("45b_kicker", 226, "yardG", [A("gus", RIG[0], RIG[2], 90, "smug", y=RIG[1], clips=[("curl", 226), ("kickOff", 227)],
                               air=[{"f": 0, "pos": list(RIG)}, {"f": k0, "pos": list(RIG)}] + hop(RIG, HAY, k0, k0 + 16, 5)[1:], rot=spin(k0, k0 + 16, 0, 720)),
                             A("kid1", 13, 14.5, -130, "bigHappy", clips=[("cheerLoop", 227)])],
  cam([8, 5, 8.5], [-9, 6.5, 17], push=0.06), vfx=[DUST((9.5, 0.8, 11.8), k0 + 16, 10, 1.6)], sfx=[{"type": "whoosh_air", "at": k0}, {"type": "crowd_cheer", "at": k0 + 12, "gain": -10}])
begin(230) # was headed straight for the Castle.
S("46_headed", 230, "wallG", [A("gus", -12, 3, 0, "bigHappy", clips=[HELD("curl")], air=hop((-6, 70, 3), (-14, 52, 3), 0, N(230), 3), rot=spin(0, N(230), 0, 360))],
  track([(0, (-4, 73, 26), (-6, 72, 2)), (N(230) // 2, (-8, 66, 26), (-10, 65, 2)), (N(230), (-12, 56, 26), (-14, 55, 2))]), sfx=[{"type": "whoosh_air", "at": 0}])
begin(236) # One peg leaned.
x, y, z = peg(*GUSDAD)
S("47_oneleaned", 236, "wallG", [P("gusdadpeg", GUSDAD, "smug", lean=[(0, 0), (LOC(238) - 2, 0), (LOC(238) + 3, 16)])], close(x, z, dist=8.5, side=-1.5, y=y - 2), sfx=[{"type": "pop_c", "word": 238}])
begin(239) # Just a little.
hx, hy, hz = on_head(GUSDAD)
S("48_justalittle", 239, "wallG", [P("gusdadpeg", GUSDAD, "smug", lean=[(0, 16)]),
                                   A("gus", hx, hz, 0, "scream", clips=[HELD("curl")], air=hop((hx - 3, hy + 6, hz), (hx, hy, hz), 0, 6, 1) + hop((hx, hy, hz), (hx + 5, hy - 7, hz + 0.5), 6, N(239), 3), rot=spin(0, N(239), 0, 420))],
  cam([hx + 1.5, hy + 1.5, hz], [hx - 1, hy + 2.5, hz + 21], push=0.06), sfx=[{"type": "pop_b", "at": 6}, {"type": "whoosh_quick", "at": 7}])
begin(242) # Gus dropped into the Hole,
S("49_gushole", 242, "wall", [A("gus", 24, 4, 0, "scream", clips=[HELD("flail")], air=hop((25, 24, 4), (24, -1.0, 4), 0, 12, 1), rot=spin(0, 12, 200, 360))],
  cam([24, 2, 4], [28, 10, 22], push=0.15, shake=IMPACT(12, 0.4)), vfx=[DUST((24, -0.8, 4.6), 12, 10, 1.3)], sfx=[{"type": "hit", "at": 12}, {"type": "crowd_panic", "dur": "shot", "gain": -12}])
begin(247) # and stone crept up his legs.
S("50_crept", 247, "wall", [A("gus", 24, 4, 0, "hollowShock", y=-1.0, faces=[(250, "scream")], stone=[{"f": 0, "v": 0.3}, {"f": N(247), "v": 3.2}])], cam([24, 2.6, 4], [22.8, 7.6, 12.6], push=0.05),
  sfx=[{"type": "loading_anim", "at": 0, "gain": -6}])
begin(253) # Above him, a peg stepped off the wall.
x, y, z = peg(*GUSDAD)
S("51_stepped", 253, "wall", [A("gusdadpeg", x, z, 0, "smug", y=y - 2, legs=True, air=[{"f": 0, "pos": [x, y - 2, z]}, {"f": LOC(257), "pos": [x, y - 2, z]}, {"f": LOC(257) + 10, "pos": [x + 0.5, y - 2, z + 4]}, {"f": N(253), "pos": [x + 0.5, y - 2, z + 4]}]),
                              ] + [P("gus", GUSDAD, "hollowShock", show=[LOC(257) + 10, 9999])],
  cam([x, y, z + 2], [x - 6, y + 2, z + 18], push=0.12), vfx=[DUST((x, y, z + 1.5), LOC(257), 14), {"type": "debris", "pos": [x, y - 0.5, z + 1], "start": LOC(257), "count": 10, "size": 0.25}],
  sfx=[{"type": "pop_b", "word": 257}, {"type": "hit", "word": 257}])
begin(261) # His dad.
S("52_hisdad", 261, "castle", [A("gusdad", 0, -2, 0, "dotSmile", prop="cane")], close(0, -2, side=-1.2, dist=9, ty=5.0, h=5.2),
  setParams={"feast": True}, sfx=[{"type": "bell_pop", "at": 0}])
begin(263) # He walked to the Castle without looking back.
S("53_walked", 263, "wall", [A("gusdad", 20, 15.5, None, "dotSmile", prop="cane", clips=[HELD("walk")], to=[2, 15.5]), A("gus", 20, 1.6, 0, "worried", legs=False, y=peg(*GUSDAD)[1] - 2, pivotY=2)],
  track([(0, (27, 9, 36), (19, 7, 15.5)), (N(263), (9, 9, 36), (3, 7, 15.5))]), setParams={"skip": ["1,5"]}, sfx=[{"type": "clock_tick", "at": 0, "gain": -6}])
begin(267) # the Castle without looking back.
S("53b_gate", 267, "castle", [A("gusdad", 0, 6, 180, "dotSmile", prop="cane", clips=[HELD("walk")], to=[0, -2])],
  cam([0, 4.2, 1], [2.4, 3.6, 16], push=0.08), crowds=[CROWD([-14, -16, 14, -10], 22, "water", 0, mood="cheer", cheer=0.3)], sfx=[{"type": "crowd_cheer", "dur": "shot", "gain": -14}])

# --- 4. My turn -----------------------------------------------------------------------------------------------------
x, y, z = PLANK
begin(271) # Then it was my turn.
S("54_myturn", 271, "wallD", [A("velcro", x, z, 0, "nervous", y=y, look=[0, 0.03])], track([(0, (2, y + 4.4, z + 9), (0, y + 3.8, z)), (N(271), (1.4, y + 4.4, z + 7.5), (0, y + 3.9, z))]),
  crowds=[CROWD([-7, 1, -2, 8], 8, "water", 30, mood="worried"), CROWD([2, 1, 7, 8], 8, "fire", -30, mood="worried")], sfx=[{"type": "riser", "at": 0, "lead": 1.84, "gain": -6}])
begin(276) # I curled up.
S("55_curl", 276, "wallD", [A("velcro", x, z, 0, "grittedAngry", y=y, clips=[("curl", 277)])], close(x, z, side=1.0, dist=9, h=-1.5, ty=4.6, y=y), sfx=[{"type": "pop_soft_in", "word": 277}])
begin(279) # I kicked off.
top = on_head((9, 3))
S("56_kick", 279, "wallD", [A("velcro", x, z, 0, "grittedAngry", clips=[HELD("curl"), ("kickOff", 280)], air=[{"f": 0, "pos": [x, y, z]}, {"f": LOC(280), "pos": [x, y, z]}] + hop((x, y, z), (top[0], top[1] + 4, 3), LOC(280), N(279), 4),
                            rot=spin(LOC(280), N(279), 0, 180))],
  track([(0, (5, y + 4, z + 13), (0, y + 4.5, z)), (LOC(280), (5, y + 4, z + 13), (0, y + 4.5, z)), (N(279), (5, top[1] + 9, 21), (0, top[1] + 9, 3))], fov=52), sfx=[{"type": "whoosh_air", "word": 280}])
def bounce(id, cue, cell, nxt_cell, face="scream", sfx_type="pop_b", look=None):
    begin(cue)
    hx, hy, hz = on_head(cell); nx, ny, nz = on_head(nxt_cell)
    n = N(cue)
    S(id, cue, "wallD", [P("peg", cell, "smug", lean=[(0, 0), (5, 0), (8, 14 if nx > hx else -14)]),
                         A("velcro", hx, hz, 0, face, clips=[HELD("curl")], air=hop((hx - (nx - hx) * 0.4, hy + 6, hz), (hx, hy, hz), 0, 6, 0.5) + hop((hx, hy, hz), (nx, ny, nz), 6, max(n, 20), 3.5), rot=spin(0, n, 0, 300))],
      track([(0, (hx + 2.5, hy + 2, hz + 16), (hx, hy + 2.6, hz)), (n, ((hx + nx) / 2 + 2.5, (hy + ny) / 2 + 2, hz + 15), ((hx + nx) / 2, (hy + ny) / 2 + 2.4, hz))], shake=IMPACT(6, 0.45)),
      sfx=[{"type": sfx_type, "at": 6}, {"type": "hit", "at": 6}])
bounce("57_b1", 282, (9, 3), (8, 3))
bounce("58_b2", 283, (8, 3), (7, 4), sfx_type="pop_c")
bounce("59_b3", 284, (7, 4), (6, 4), sfx_type="pop")
begin(285) # Every peg leaned the same way.
cells = [(4, 2), (4, 3), (4, 4), (3, 3), (3, 4), (3, 5), (2, 3), (2, 4)]
S("60_samedir", 285, "wallD", [P("peg", cc, "smug", lean=[(0, 0), (LOC(287) + k * 2, 0), (LOC(287) + k * 2 + 4, -16)]) for k, cc in enumerate(cells)],
  cam([14, 48, 1.6], [12, 48, 42], push=0.12), sfx=[{"type": "whoosh_quick", "word": 287}, {"type": "pop_soft", "word": 289}])
begin(291) # Toward the Hole,
S("61_toward", 291, "wallD", [], cam([24, 2, 4], [20, 22, 30], push=0.15), sfx=[{"type": "riser_fear", "at": 0, "gain": -8}])
begin(294) # and the peg right above it.
x, y, z = peg(*MOM)
S("62_above", 294, "wallD", [P("mompeg", MOM, "blank")], cam([x, y + 1, z], [x - 2, y + 12, z + 14], push=0.25))
begin(300) # Mom.
S("63_mom", 300, "wallD", [P("mompeg", MOM, "dotSmile", faces=[(300, "smug")])], close(x, z, side=-1.0, dist=7.6, y=y - 2), sfx=[{"type": "camera_shutter", "at": 0}])
begin(301) # That's when I understood.
S("64_understood", 301, "wallD", [A("velcro", 0, 0, 0, "hollowShock", clips=[HELD("armsSide")], air=[{"f": 0, "pos": [x - 4, y + 22, 3]}, {"f": N(301), "pos": [x - 3, y + 20, 3]}])],
  track([(0, (x - 2.5, y + 23.5, 14), (x - 4, y + 26, 3)), (N(301), (x - 2, y + 22, 11), (x - 3, y + 24, 3))]), sfx=[{"type": "riser_fear", "at": 0, "gain": -4}])
begin(305) # Mom didn't slip.
S("65_didnt", 305, "wallM", [A("mom", 21, 11, -15, "angryFrown")], med(21, 11, side=-2.5, dist=10.5, ty=3.9), sfx=[{"type": "transition", "at": 0}])
begin(308) # She jumped, to get out of the Quarry.
S("66_jumped", 308, "wallM", [A("mom", 21, 10.2, 170, "grittedAngry", clips=[("grabHigh", 308), ("kickOff", 309)],
                                air=[{"f": 0, "pos": [21, 0, 10.2]}, {"f": LOC(309), "pos": [21, 0, 10.2]}] + hop((21, 0, 10.2), (22.5, 3.4, 8.6), LOC(309), LOC(309) + 8, 1) + hop((22.5, 3.4, 8.6), (24, -14, 4), LOC(309) + 8, N(308), 3), rot=spin(LOC(309) + 8, N(308), 0, -60))],
  cam([22.5, 3.2, 8], [26.5, 6.5, 21], push=0.08), vfx=[{"type": "props", "items": [dict(shape="cyl", pos=[18.5, 0.2, 12], size=[0.09, 2.6], color="#6a4a32", rotZ=80), dict(shape="box", pos=[17.3, 0.3, 12], size=[1.6, 0.22, 0.22], color="#8a8c94")]}],
  sfx=[{"type": "whoosh_air", "word": 309}])
begin(316) # Dad was right.
S("67_right", 316, "kitchenM", [A("dad", -3, -3, 15, "dotSmile")], med(-3, -3, side=2, dist=11), sfx=[{"type": "transition", "at": 0}])
x, y, z = peg(*MOM)
begin(319) # She was waiting for me.
S("68_waitingme", 319, "wallD", [P("mompeg", MOM, "smug", clips=[("armsSide", 320)])], close(x, z, side=1.3, dist=7.8, y=y - 2), sfx=[{"type": "pop_c", "word": 322}])
begin(324) # Waiting 12 years for me to take her place.
r1 = on_head((1, 4)); hz = 3
S("69_take", 324, "wallD", [P("mompeg", MOM, "smug", lean=[(0, 0), (LOC(330), 0), (LOC(330) + 6, -10)]), P("peg", (1, 4), "smug", lean=[(0, 0), (8, 0), (11, 14)]),
                            A("velcro", 0, 0, 0, "scream", clips=[HELD("curl")], air=hop((r1[0] - 3, r1[1] + 8, hz), (r1[0], r1[1], hz), 0, 10, 0.5) + hop((r1[0], r1[1], hz), (x - 1.6, y + 0.5, 3.4), 10, LOC(330) + 8, 3), rot=spin(0, LOC(330) + 8, 0, 360))],
  cam([x - 3, y + 4, 2], [x - 10, y + 7, 26], push=0.1), sfx=[{"type": "pop_b", "at": 10}, {"type": "clock_tick", "word": 325, "gain": -6}])
begin(333) # And the rule about grabbing?
S("70_rule", 333, "wallD", [], DOWN([(0, (-14, 108, 30), (-8, 48, 0)), (N(333), (-10, 104, 26), (-4, 40, 0))]), sfx=[{"type": "whoosh_short", "at": 0}])
begin(338) # The pegs made it up.
cells = [(5, 2), (5, 3), (5, 4), (6, 3)]
S("71_madeup", 338, "wallD", [P("peg", cc, "smug", faces=[(340, "laugh")]) for cc in cells], cam([0, 74.5, 1.6], [0, 74, 22], push=0.12), sfx=[{"type": "pop_c", "word": 340}])
begin(343) # So I grabbed.
VY, VZ = y - 4.0, 3.6        # Velcro hangs on the peg: his head at Mom's waist, legs dangling below the stump
HANG_OFF = [0, -2.0, 2.0]    # ...that is, this far from Mom's feet in her own frame: chest against her front, arms round her sides
TURNED = (HELD("hugWide"), HELD("turnL"))   # from "around Mom" on, his cheek is pressed to her: head turned to the side, face to camera-left
def HANG(face, clips=TURNED, **kw):
    """Velcro riding on actor 0 (Mom) as one rigid body: whatever she does (lean, fall, tumble), he moves with her"""
    return A("velcro", x, VZ, None, face, clips=clips, attach={"to": 0, "offset": HANG_OFF, "yaw": 180}, **kw)
GRABCAM = lambda **kw: cam([x - 0.3, y + 1.2, 2.4], [x + 5.5, y + 1.4, 12.5], **kw)
S("72_grabbed", 343, "wallD", [P("mompeg", MOM, "hollowShock"), A("velcro", x, VZ, 180, "grittedAngry", clips=[("reachBoth", 343), ("hugWide", 345)],
                               air=[{"f": 0, "pos": [x - 2.5, y + 4, VZ + 4]}, {"f": LOC(345), "pos": [x, VY, VZ]}])],
  GRABCAM(push=0.12, shake=IMPACT(LOC(345), 0.4)), sfx=[{"type": "hit", "word": 345}, {"type": "pop_b", "word": 345}])
begin(346) # Both arms, around Mom, as tight as I could.
S("73_tight", 346, "wallD", [P("mompeg", MOM, "worried"), HANG("grittedAngry", clips=(HELD("hugWide"),))],
  cam([x, y + 1.6, 2.4], [x - 5, y + 1.0, 11], push=0.08))
begin(348) # around Mom,
S("73c_cheek", 348, "wallD", [P("mompeg", MOM, "nervous"), HANG("grittedAngry", clips=(HELD("hugWide"), ("turnL", 348)))],
  cam([x - 0.3, y + 0.8, 3.4], [x - 4.8, y + 1.4, 5.8], push=0.06))
begin(350) # as tight as I could.
S("73b_above", 350, "wallD", [P("mompeg", MOM, "nervous"), HANG("grittedAngry")],
  DOWN([(0, (x + 1.2, y + 10.5, 7.2), (x, y - 1.2, 3.4)), (N(350), (x + 1.0, y + 9.2, 6.6), (x, y - 1.2, 3.4))], fov=50))
begin(355) # She leaned.
S("74_leaned", 355, "wallD", [P("mompeg", MOM, "angryTalk", lean=[(0, 0), (4, -22)]), HANG("grittedAngry")],
  GRABCAM(push=0.05, shake=IMPACT(4, 0.3)), sfx=[{"type": "whoosh_quick", "at": 2}])
begin(357) # I held.
S("75_held", 357, "wallD", [P("mompeg", MOM, "angryFrown", lean=[(0, -22), (6, -16)]), HANG("grittedAngry")],
  cam([x - 0.2, y + 1.5, 3.0], [x - 5.4, y + 2.8, 7.8], push=0.04), sfx=[{"type": "click", "at": 1}])
begin(359) # Crack!
S("76_crack", 359, "wallD", [P("mompeg", MOM, "hollowShock", lean=[(0, -16)]), HANG("scream")],
  cam([x, y + 0.6, 2.4], [x + 3, y + 1.5, 13], push=0.06, shake=IMPACT(0, 0.9) + RUMBLE(4, 24)),
  vfx=[{"type": "crack", "pos": [x, y - 0.4, 3.2], "start": 0, "dur": 6, "size": 2.4, "branches": 8}, {"type": "debris", "pos": [x, y - 1.2, 3.4], "start": 2, "count": 10, "size": 0.25},
       {"type": "debris", "pos": [x, y - 0.6, 2.4], "start": 1, "count": 14, "size": 0.32, "big": True, "velocity": [0.06, 0.05, 0.08], "gravity": 0.035}, DUST((x, y - 1.6, 2.4), 1, 12, 2.2)],
  sfx=[{"type": "thunder", "at": 0, "gain": -2}, {"type": "hit", "at": 0}])
begin(360) # We fell together, Mom, me and a chunk of rock.
n = N(360)
FULL = fr(370) - fr(360)
fall = hop((x, y - 2, 1.6), (x - 0.5, 13, 6.0), 0, FULL, 1.5)
for k in fall:   # the crack throws them out from the wall at once (her head must never swing back into the rock)
    u = k["f"] / FULL; k["pos"][2] = round(1.6 + 4.4 * (1 - (1 - min(1, u * 1.6)) ** 3), 3)
def at(keys, f):
    for a, b in zip(keys, keys[1:]):
        if a["f"] <= f <= b["f"]:
            u = (f - a["f"]) / max(1e-6, b["f"] - a["f"]); return [a["pos"][i] + (b["pos"][i] - a["pos"][i]) * u for i in range(3)]
    return keys[-1]["pos"]
TUMBLE = lambda f: -70 * f / FULL          # Mom's pitch over the whole fall (continuous across the cut)
S("77_fell", 360, "wallD", [A("mompeg", x, 1.6, 0, "scream", prop="rockChunk", air=fall, rot=[{"f": 0, "v": [0, -16]}, {"f": n, "v": [TUMBLE(n), -16]}], pivotY=3), HANG("scream")],
  track([(f, (at(fall, f)[0] + 12, at(fall, f)[1] + 3, at(fall, f)[2] + 8.5), (at(fall, f)[0], at(fall, f)[1] + 1.0, at(fall, f)[2] + 0.6)) for f in (0, n // 2, n)], shake=RUMBLE(0, 20)),
  vfx=[{"type": "debris", "pos": [x, y - 2.5, 3.6], "start": 0, "count": 8, "size": 0.45, "big": True, "velocity": [0.02, 0.0, 0.06], "gravity": 0.03}], setParams={"skip": ["0,5"]},
  sfx=[{"type": "whoosh_air", "at": 0}, {"type": "riser_burst", "word": 376, "lead": 2.31, "gain": -6}])
import math as _m
def tilt_pt(rel, f, roll=-16):
    """a point given relative to Mom's pivot (her feet + 3) in her own frame -> world, at fall frame f (roll first, then pitch, as three.js XYZ)"""
    p = at(fall, f); th = _m.radians(TUMBLE(f)); r = _m.radians(roll)
    x0, y0, z0 = rel
    x1, y1 = x0 * _m.cos(r) - y0 * _m.sin(r), x0 * _m.sin(r) + y0 * _m.cos(r)
    y2, z2 = y1 * _m.cos(th) - z0 * _m.sin(th), y1 * _m.sin(th) + z0 * _m.cos(th)
    return [p[0] + x1, p[1] + 3 + y2, p[2] + z2]
def shifted(keys, d): return [{"f": 0, "pos": at(keys, d)}] + [{"f": k["f"] - d, "pos": k["pos"]} for k in keys if k["f"] > d]
for cue, sid, who in ((363, "77c_momface", "mom"), (364, "77d_meface", "me")):
    begin(cue)
    d = fr(cue) - fr(360); n = N(cue)
    acts = [A("mompeg", x, 1.6, 0, "scream", prop="rockChunk", air=shifted(fall, d), rot=[{"f": 0, "v": [TUMBLE(d), -16]}, {"f": n, "v": [TUMBLE(d + n), -16]}], pivotY=3), HANG("scream")]
    keys = []
    for f in (0, n):
        if who == "mom":
            h = tilt_pt((0, 1.72, 0), d + f); nrm = tilt_pt((0, 1.72, 1), d + f)
            nv = [nrm[i] - h[i] for i in range(3)]
            keys.append((f, [h[0] + nv[0] * 4.6 + 0.8, h[1] + nv[1] * 4.6 + 0.4, h[2] + nv[2] * 4.6], [h[0], h[1] - 0.15, h[2]]))
        else:
            h = tilt_pt((0, -0.4, 2.0), d + f)
            keys.append((f, [h[0] - 4.4, h[1] + 2.4, h[2] + 3.6], [h[0] - 0.3, h[1] - 0.1, h[2] + 0.2]))
    S(sid, cue, "wallD", acts, track(keys, fov=44, shake=RUMBLE(0, n)), setParams={"skip": ["0,5"]},
      sfx=[{"type": "whoosh_quick", "at": 0, "gain": -8}])
begin(370) # Right above the Hole, I kicked off one last time.
k0 = LOC(375)
drop = [{"f": 0, "pos": [24.5, 13, 6.0]}, {"f": k0, "pos": [24.2, 8.5, 6.0]}] + hop((24.2, 8.5, 6.0), (14, 6, 7), k0, N(370), 4)[1:]
begin(365) # and a chunk of rock.
d = LOC(365); n = N(365)
fall2 = [{"f": 0, "pos": at(fall, d)}] + [{"f": k["f"] - d, "pos": k["pos"]} for k in fall if k["f"] > d]
S("77b_down", 365, "wallD", [A("mompeg", x, 1.6, 0, "scream", prop="rockChunk", air=fall2, rot=[{"f": 0, "v": [TUMBLE(d), -16]}, {"f": n, "v": [TUMBLE(d + n), -16]}], pivotY=3), HANG("scream")],
  DOWN([(f, (at(fall2, f)[0] + 1.5, at(fall2, f)[1] + 15, at(fall2, f)[2] + 3.5), (at(fall2, f)[0], at(fall2, f)[1] - 3, at(fall2, f)[2] - 1.0)) for f in (0, n)], fov=52),
  vfx=[{"type": "debris", "pos": [at(fall2, 0)[0] + 0.5, at(fall2, 0)[1] - 1, 4.2], "start": 0, "count": 10, "size": 0.5, "big": True, "velocity": [0.03, -0.05, 0.05], "gravity": 0.03}], setParams={"skip": ["0,5"]})
S("78_lastkick", 370, "wallD", [A("mompeg", 24, 4, 0, "scream", prop="rockChunk", air=drop, rot=[{"f": 0, "v": [-70, -16]}, {"f": k0, "v": [-110, -8]}, {"f": N(370), "v": [-360, 0]}], pivotY=3),
                                HANG("grittedAngry", clips=(HELD("hugWide"), ("kickOff", 375)))],
  track([(0, (30, 44, 15), (24, 11, 3.5)), (k0, (29.5, 42, 15), (23.5, 9, 3.5)), (N(370), (21, 41, 15), (15, 7.5, 5))], fov=36), setParams={"skip": ["0,5"]}, sfx=[{"type": "whoosh_air", "word": 375}])
begin(380) # We rolled into the Orchards, next to Nell.
S("79_rolled", 380, "wallG", [A("mom", -8, 5, 0, "blank", air=hop((-2, 6, 5), (-7, 0.3, 5), 0, 10, 1) + [{"f": N(380), "pos": [-7.4, 0.3, 5]}], rot=spin(0, 14, -300, -360)),
                              A("velcro", -10, 5, 0, "laugh", air=hop((-3, 6, 6), (-10, 0.3, 6), 0, 12, 1) + [{"f": N(380), "pos": [-10.2, 0.3, 6]}], rot=spin(0, 16, -280, -360)),
                              A("nell", -4.2, 4, -30, "bigHappy", clips=[("armsUp", 384)])],
  med(-7.5, 5, side=2, dist=14, ty=3.6, shake=IMPACT(10, 0.4)), vfx=[DUST((-7, 0.5, 5), 10, 14), {"type": "debris", "pos": [-6, 3, 5], "start": 0, "count": 8, "size": 0.3, "velocity": [-0.25, 0.1, 0.05]}],
  sfx=[{"type": "hit", "at": 10}, {"type": "crowd_cheer", "at": 12, "gain": -10}], setParams={"skip": ["0,5"]})
begin(388) # The Hole stayed empty.
S("80_empty", 388, "wallG", [], cam([24, -1, 4.6], [23.4, 29, 9.0], push=0.2), setParams={"skip": ["0,5"]}, sfx=[{"type": "pop_soft", "word": 391}])
begin(392) # Mom looked at me for a long time.
S("81_looked", 392, "orchard", [A("mom", 1.2, -2, -25, "blank", faces=[(396, "worried")], look=[-0.03, 0]), A("velcro", -2, -1, 30, "worried")],
  med(1.2, -2, side=-3, dist=11, ty=4.0), sfx=[{"type": "clock_tick", "at": 0, "gain": -8}])
begin(400) # Then she hugged me back.
S("82_hug", 400, "orchard", [A("mom", 0.4, -2.2, -40, "laugh", clips=[("hug", 401)]), A("velcro", -1.4, -0.7, 140, "happyArcs", clips=[HELD("hug")])],
  close(-0.4, -1.5, side=2.5, dist=9, ty=4.4), sfx=[{"type": "bell_pop", "word": 402}])

# --- 5. Coda ------------------------------------------------------------------------------------------------------------
begin(405) # Now Mom picks apples with me and Nell.
S("83_apples", 405, "orchard", [A("mom", 2.2, -3, -10, "happyArcs", clips=[("pick", 405)]), A("velcro", -1.0, -1.5, 15, "bigHappy", prop="basket"), A("nell", -4, -3.2, 30, "laugh", clips=[("pick", 408)])],
  wide(-0.6, -3, side=3, dist=17, h=5.5, ty=4.0), sfx=[{"type": "transition", "at": 0}, {"type": "pop_c", "word": 408}])
begin(413) # And every kid in town practices grabbing.
S("84_everykid", 413, "yard", [A("kid1", -4, 0.35, 180, "grittedAngry", clips=[("grabHigh", 414)]), A("kid2", 6.5, 3.75, 180, "bigHappy", clips=[("grabHigh", 416)]),
                               A("gus", 10.5, 8.1, 180, "smug", y=1.3, clips=[HELD("grabHigh")]), A("kid3", 2.2, 6, 160, "laugh", clips=[("reachBoth", 418)])],
  track([(0, (1.5, 7.5, 25), (3, 4, 1)), (N(413), (3.5, 7.0, 22), (3.5, 4, 1))], fov=52), sfx=[{"type": "click", "word": 414}, {"type": "click", "word": 416}, {"type": "click", "word": 418}])
begin(420) # They call it doing a Velcro.
S("85_velcro", 420, "yard", [A("velcro", 0, -2, 5, "smug", faces=[(424, "bigHappy")], clips=[HELD("hug")])], close(0, -2, side=-1.2, dist=9.0, ty=4.4),
  vfx=[{"type": "cat", "pos": [0.05, 1.95, -0.7], "yaw": 0, "held": True}], sfx=[{"type": "bell_pop", "word": 425}])

assert [s["cue"] for s in shots] == CUES, "shot cues out of step with CUES"
story = {"audio": "audio/peg-wall.wav", "width": 720, "height": 1280, "names": ["Velcro", "Nell", "Gus", "Mom", "Dad", "Castle", "Orchards", "Quarry", "Hole", "Peg", "Wall", "Drop", "Day"], "sfx": ["Crack!"],
         "endHoldFrames": 32, "shots": shots}
json.dump(story, open(os.path.join(HERE, "story.json"), "w"), indent=1)
print(f"{len(shots)} shots written")
