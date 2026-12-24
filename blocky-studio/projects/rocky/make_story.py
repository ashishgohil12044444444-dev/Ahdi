"""Writes story.json for "Rocky" (16:9, 1920x1080). One shot per sentence or beat, each starting on its cue word.
usage: .venv/bin/python projects/rocky/make_story.py   (run from the studio folder)
Layout facts mirror src/engine/sets/school.ts and rockySets.ts. Yaw 0 faces +Z; a seated actor has y = 0.5 (bench top 2.0).
The washroom scene stays safe: the bullies corner him, Yo Yo laughs and takes a photo of his face; nothing more is shown."""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
fr = lambda i: round(W[i]["t"] * 30)
END = round(WJ["speech_end"] * 30) + 45
shots, CUR, CUES, NEXT = [], {}, [], {}

# ---------------------------------------------------------------- grades and scenes
def grade(sat, lift, gain, vig, contrast=1.04, bloom=0.22):
    return {"toneMapping": "none", "exposure": 1, "bloom": {"strength": bloom, "radius": 0.6, "threshold": 0.9}, "ao": {"radius": 1.4, "intensity": 1},
            "grade": {"saturation": sat, "contrast": contrast, "lift": lift, "gain": gain, "gamma": 1, "vignette": vig}}
SAD = grade(0.38, [0.0, 0.01, 0.03], [0.92, 0.97, 1.08], 0.42)          # the long days: drained, blue
MEMORY = grade(0.42, [0.07, 0.04, 0.0], [1.2, 1.02, 0.75], 0.42, 1.0, 0.35)  # a warm memory of his parents
FLASH = grade(0.12, [0.02, 0.02, 0.02], [1.0, 1.0, 1.0], 0.55, 1.18)     # old Rocky, remembered
SH = lambda f, e: {"focus": list(f), "extent": e}
KITCH_L = {"lights": {"hemi": {"sky": "#f0e2cc", "ground": "#8a7a6a", "intensity": 1.4}, "key": {"color": "#ffd8a0", "intensity": 2.6, "from": [-0.7, 0.5, 0.4], "shadow": True}}}
COLLEGE_BOARD = ["DATA STRUCTURES", "Linked List:  Node -> Next", "Big-O  =  O(n)", "LAB TEST: THURSDAY"]
SCENES = {
    "gate":      dict(set="schoolGate", look="SCHOOL_MORNING", shadow=SH((0, 0, 14), 38)),
    "gateDay":   dict(set="schoolGate", look="SCHOOL_DAY", setParams={"morning": False}, shadow=SH((0, 0, 16), 40)),
    "gateDawn":  dict(set="schoolGate", look="DAWN_GOLD", setParams={"bus": False, "gateOpen": 0}, shadow=SH((-12, 0, 44), 40)),
    "corridor":  dict(set="corridor", look="SCHOOL_DAY", shadow=SH((0, 0, 0), 30)),
    "corrDusk":  dict(set="corridor", look="DUSK_MAGENTA", shadow=SH((-10, 0, 4), 24)),
    "class":     dict(set="classroom", look="SCHOOL_DAY", setParams={"notes": [1, 1]}, shadow=SH((0, 0, 2), 30)),
    "bedroom":   dict(set="bedroom", look="NIGHT_ROOM", setParams={"lamp": 0}, shadow=SH((-2, 0, -4), 18)),
    "parents":   dict(set="bedroom", look="NIGHT_ROOM", setParams={"parents": True, "lamp": 0}, shadow=SH((2, 0, -2), 18)),
    "bedMorning":dict(set="bedroom", look="SCHOOL_MORNING", setParams={"night": False, "lamp": 0}, shadow=SH((-2, 0, -4), 18)),
    "bedDawn":   dict(set="bedroom", look="DAWN_GOLD", setParams={"night": False, "lamp": 0}, shadow=SH((2, 0, -6), 16)),
    "canteen":   dict(set="canteen", look="SCHOOL_DAY", shadow=SH((0, 0, -1), 28)),
    "wash":      dict(set="washroom", look="WASHROOM_COLD", shadow=SH((-4, 0, 0), 16)),
    "roofDawn":  dict(set="rooftop", look="DAWN_GOLD", setParams={"time": "dawn"}, shadow=SH((0, 0, -6), 32)),
    "roofDay":   dict(set="rooftop", look="DAY_SUN", setParams={"time": "day", "bagSwing": 1}, shadow=SH((6, 0, -4), 24)),
    "roofNight": dict(set="rooftop", look="NIGHT_ROOM", setParams={"time": "night"}, shadow=SH((0, 0, 0), 24)),
    "roofRain":  dict(set="rooftop", look="RAIN_OVERCAST", setParams={"time": "day"}, shadow=SH((0, 0, 0), 24)),
    "kitchen":   dict(set="kitchen", look="INTERIOR_NEUTRAL", lookOverrides=KITCH_L, shadow=SH((-4, 3, -7), 22),
                      setParams={"chairs": [], "homey": True, "table": {"x": -4, "z": -6.2, "yaw": 0, "length": 9, "width": 3.2, "height": 3.2, "color": "#c8a468"}}),
    "college":   dict(set="collegeGate", look="COLLEGE_DAY", shadow=SH((0, 0, 6), 38)),
    "ccorr":     dict(set="corridor", look="SCHOOL_DAY", setParams={"college": True}, shadow=SH((-8, 0, 0), 30)),
    "cclass":    dict(set="classroom", look="SCHOOL_DAY", setParams={"college": True, "board": COLLEGE_BOARD, "skip": ["0,3", "1,3", "2,3"]}, shadow=SH((3, 0, 6), 28)),
}

# ---------------------------------------------------------------- helpers
def A(ch, x, z, yaw0=0, face="neutralTalk", faces=(), clips=(), **kw):
    yaw = kw.pop("yaw", yaw0)              # a yaw keyword overrides the positional one (fixed heading while following a path)
    a = {"character": ch, "pos": [x, z], **({} if yaw is None else {"yaw": yaw}),
         "faces": [{"f": 0, "v": face}] + [({"word": w, "v": v} if w >= 0 else {"f": -w - 1000, "v": v}) for w, v in faces]}
    if clips: a["clips"] = [({"clip": c, "word": w} if w >= 0 else {"clip": c, "at": -w - 1000}) for c, w in clips]
    a.update(kw); return a
AT = lambda f: -1000 - f                  # a local frame instead of a word (for clips and faces)
HELD = lambda clip: (clip, AT(-10))       # already playing when the shot starts
BAG = "#c0392b"
def ROCKY(x, z, yaw=180, face="sadDown", **kw): return A("rocky", x, z, yaw, face, backpack=BAG, **kw)
STRONG = [1.12, 1.08, 1.12]
def BIG(x, z, yaw=0, face="coolSmirk", **kw): return A("rockyStrong", x, z, yaw, face, scale=STRONG, **kw)
SIT = 0.5                                  # y of an actor on a school bench or a canteen chair
FLOOR_SIT = -1.45                          # y of an actor sitting on the floor
def seat(c, r, s): return [[-12, 0, 12][c] + (1.5 if s else -1.5), [-6, -0.5, 5, 10.5][r] + 2.1]
def chair(t, k):
    x, z = [[-14, -2], [0, -2], [14, -2], [-14, 9], [0, 9], [14, 9]][t]
    return [x + (2.2 if k % 2 else -2.2), z + (-2.6 if k < 2 else 2.6), 0 if k < 2 else 180]
def SEATED(ch, c, r, s, yaw=180, face="neutralTalk", **kw):
    x, z = seat(c, r, s); clips = kw.pop("clips", ()); return A(ch, x, z, yaw, face, clips=(HELD("sit"),) + tuple(clips), y=SIT, **kw)
def AT_CHAIR(ch, t, k, face="neutralTalk", **kw):
    x, z, yaw = chair(t, k); clips = kw.pop("clips", ()); yaw = kw.pop("yaw", yaw); return A(ch, x, z, yaw, face, clips=(HELD("sit"),) + tuple(clips), y=SIT, **kw)

def C(p0, t0, p1=None, t1=None, fov=40, shake=None, ease="linear", push=0.07):
    """a camera move over the whole shot: from p0 looking at t0 to p1 looking at t1 (default: a slow push toward the target)"""
    if p1 is None: p1 = [p0[i] + (t0[i] - p0[i]) * push for i in range(3)]
    c = {"fov": fov, "keys": [{"u": 0, "pos": list(p0), "target": list(t0)}, {"u": 1, "pos": list(p1), "target": list(t1 or t0), "ease": ease}]}
    if shake: c["shake"] = shake
    return c
def TK(keys, fov=40, shake=None):
    """a camera keyed on local frames: [(f, pos, target, ease?), ...]"""
    c = {"fov": fov, "keys": [{"f": k[0], "pos": list(k[1]), "target": list(k[2]), **({"ease": k[3] if len(k) > 3 else "linear"} if i else {})} for i, k in enumerate(keys)]}
    if shake: c["shake"] = shake
    return c
IMPACT = lambda f=0, a=0.6: [{"f0": f, "f1": f + 10, "ampDeg": [a, a], "mode": "alt", "decay": 0.72}]
RUMBLE = lambda f=0, n=30, a=0.5: [{"f0": f, "f1": f + n, "ampDeg": [0.05, a], "mode": "alt", "bursts": 2}]
POW = lambda pos, f, text=None, size=3.2, color="#fff2a0": {"type": "impact", "pos": list(pos), "start": f, "size": size, "color": color, **({"text": text} if text else {})}
DUST = lambda pos, f=0, n=14, size=2.2: {"type": "dustBurst", "pos": list(pos), "start": f, "count": n, "size": size}
DROPS = lambda pos, f, vel, color="#bfe6ff", n=22, size=0.16: {"type": "debris", "pos": list(pos), "start": f, "count": n, "size": size, "color": color, "velocity": list(vel), "gravity": 0.03, "outline": None, "spread": 0.6}
FLASHW = lambda f: {"type": "fade", "color": "#ffffff", "keys": [{"f": f - 1, "v": 0}, {"f": f, "v": 0.9}, {"f": f + 5, "v": 0}]}
SPEED = lambda f0, f1, o=0.6: {"type": "speedLines", "opacity": o, "keys": [{"f": f0 - 1, "v": 0}, {"f": f0, "v": 1}, {"f": f1, "v": 1}, {"f": f1 + 4, "v": 0}]}
def CROWD(pal, area, n, facing=0, **kw): return {"palette": pal, "count": n, "area": list(area), "facing": facing, "cheer": 0, "seed": len(shots) + 3, **kw}
def bag(keys, color=BAG, show=None): return {"type": "thing", "kind": "bag", "color": color, "keys": keys, **({"show": show} if show else {})}
def fall_back(f, n=10, x=0.0, z=0.0, dx=0.0, dz=0.0, yaw=0.0, y_end=-1.95):
    """air + rot keys for someone knocked flat on their back at local frame f (pivot 2.6: the body ends centred on its holder)"""
    a = math.radians(yaw); bx, bz = -math.sin(a), -math.cos(a)        # backward, in the world
    end = [x + bx * dx, y_end, z + bz * dx]
    return dict(air=[{"f": 0, "pos": [x, 0, z]}, {"f": f, "pos": [x, 0, z]}, {"f": f + n * 0.5, "pos": [x + bx * dx * 0.7, 0.9, z + bz * dx * 0.7]}, {"f": f + n, "pos": end}],
                rot=[{"f": 0, "v": [0, 0]}, {"f": f, "v": [0, 0]}, {"f": f + n, "v": [-90, 0]}])
def lying(x, z, yaw, face="ko", up=True, **kw):
    """someone already flat on the floor (on the back if up), body centred on (x, z), head toward their back (up) or front"""
    return A(kw.pop("ch", "thug1"), x, z, yaw, face, rot=[{"f": 0, "v": [-90 if up else 90, 0]}], y=-1.95, **kw)
def hop(a, b, f0, f1, apex=3.0, step=2):
    out = []; n = max(1, int((f1 - f0) / step))
    for k in range(n + 1):
        u = k / n; p = [a[i] + (b[i] - a[i]) * u for i in range(3)]; p[1] += apex * 4 * u * (1 - u)
        out.append({"f": round(f0 + (f1 - f0) * u, 2), "pos": [round(v, 3) for v in p]})
    return out

def begin(cue): CUR.clear(); CUR["cue"] = cue
def N(): c = CUR["cue"]; nx = NEXT.get(c); return ((fr(nx) if nx is not None else END) - fr(c)) if NEXT else 60
def LOC(w): return fr(w) - fr(CUR["cue"])
def S(id, scene, actors, camera, vfx=(), crowds=(), sfx=(), setParams=None, post=None, blur=False, **kw):
    sc = json.loads(json.dumps(SCENES[scene]))
    sp = sc.pop("setParams", {}) or {}
    if setParams: sp.update(setParams)
    lo = sc.pop("lookOverrides", None) or {}
    if post: lo = {**lo, "post": post}
    s = {"id": id, "cue": CUR["cue"], **sc, "setParams": sp, "actors": actors, "camera": camera, "motionBlur": "auto" if blur else "off", **kw}
    if lo: s["lookOverrides"] = lo
    if vfx: s["vfx"] = list(vfx)
    if crowds: s["crowds"] = list(crowds)
    if sfx: s["sfx"] = list(sfx)
    shots.append(s)

# ======================================================================= the story
def story():
    # --- 1. The school gate, every morning -------------------------------------------------------------------------
    kids_in = CROWD("school", [-10, -34, 10, 8], 34, 180, walk=0.5, walkDir=180)
    begin(0)    # In school, the main character,
    S("01_gate", "gate", [ROCKY(16, 15.5, None, clips=[HELD("walk")], to=[9, 14]), A("st1", -4, 13, None, "dotSmile", clips=[HELD("walk")], to=[-3, 6]), A("st2", 3, 15, None, "neutralTalk", clips=[HELD("walk")], to=[2, 8])],
      C((-30, 22, 54), (0, 8, 4), (-19, 12, 41), (3, 6, 7)), crowds=[kids_in], sfx=[{"type": "bell_pop", "at": 2, "gain": -6}])
    begin(5)    # Rocky, was bullied all the time.
    S("02_rocky", "gate", [ROCKY(4.5, 14.8, None, clips=[HELD("walk"), ("stumble", 7)], faces=[(7, "pain")], path=[{"f": 0, "pos": [4.5, 14.8]}, {"word": 7, "pos": [1.6, 13.4]}, {"u": 1, "pos": [1.4, 13.4]}]),
                           A("bully1", -1.0, 12.0, 70, "evilGrin", clips=[("shove", 7)], faces=[(8, "mockLaugh")])],
      C((-3.6, 5.0, 21.0), (0.6, 4.2, 13.0), (-3.0, 5.0, 20.4), (0.4, 4.2, 12.8), fov=40), sfx=[{"type": "whoosh_quick", "word": 7}, {"type": "hit", "word": 7, "gain": -4}])
    begin(11)   # They beat him every morning,
    k = max(0, LOC(12) - 5)
    S("03_punch", "gate", [A("yoyo", 0, 11.2, 0, "evilGrin", clips=[HELD("guard"), ("punchR", AT(k))], faces=[(13, "mockLaugh")]),
                           ROCKY(0, 14.1, 180, "worried", clips=[("hitBack", AT(k + 5))], faces=[(-1000 - (k + 5), "pain")], air=[{"f": 0, "pos": [0, 0, 14.1]}, {"f": k + 5, "pos": [0, 0, 14.1]}, {"f": k + 10, "pos": [0, 0, 15.0]}]),
                           A("bully1", -3.6, 11.6, 25, "mockLaugh", clips=[HELD("laughHard")]), A("bully3", -5.4, 13.8, 60, "evilGrin", clips=[HELD("armsCrossed")])],
      C((9.5, 4.6, 12.4), (0, 4.0, 12.6), fov=38, shake=IMPACT(k + 5, 0.7)), vfx=[POW((0.3, 4.6, 13.5), k + 5, "POW!")], sfx=[{"type": "punch", "at": k + 5}], blur=True)
    begin(16)   # beat him when he went to school.
    k = max(0, LOC(16) - 5) if LOC(16) > 5 else 2
    S("04_kick", "gate", [A("bully2", -2.7, 13.4, 90, "furious", clips=[("kickR", AT(k))]),
                          ROCKY(0.2, 13.6, 10, "pain", clips=[("stumble", AT(k + 5))], air=[{"f": 0, "pos": [0.2, 0, 13.6]}, {"f": k + 5, "pos": [0.2, 0, 13.6]}, {"f": k + 12, "pos": [1.4, 0, 13.9]}]),
                          A("yoyo", 2.4, 10.8, -30, "mockLaugh", clips=[HELD("pointLaugh")])],
      C((-7.0, 3.0, 24.0), (-1.2, 3.6, 13.4), fov=38, shake=IMPACT(k + 5, 0.6)), vfx=[POW((-0.6, 2.6, 13.8), k + 5, "BAM!")], sfx=[{"type": "kick", "at": k + 5}], blur=True)
    begin(23)   # As soon as he stepped out of his house
    S("05_house", "gate", [ROCKY(-20, 50.4, None, clips=[HELD("walk")], to=[-19.4, 45.6]), A("mom", -22.6, 50.0, 160, "dotSmile", clips=[("wave", 25)])],
      C((-13, 5.2, 34), (-20, 4.6, 48), (-14.5, 5.0, 36.5), (-19.6, 4.4, 47)), crowds=[CROWD("school", [-60, 43, -32, 47], 3, 90, walk=0.4, walkDir=90, bothWays=True), CROWD("school", [-6, 43, 30, 47], 3, 90, walk=0.4, walkDir=90, bothWays=True)])
    begin(32)   # and walked toward the school gate,
    S("06_toward", "gate", [ROCKY(-5.5, 40, None, "sadDown", clips=[HELD("walk")], to=[-3.0, 27.5])],
      C((-4.0, 5.6, 50), (-3.2, 4.0, 30), (-2.6, 5.3, 38.5), (-1.6, 4.0, 18)), crowds=[kids_in])
    begin(38)   # his steps would grow heavy.
    S("07_feet", "gate", [ROCKY(-2.2, 24.2, None, clips=[HELD("walk")], to=[-1.6, 21.4])],
      C((2.6, 0.9, 25.0), (-2.2, 0.7, 23.4), (2.4, 0.9, 22.2), (-1.6, 0.7, 20.6), fov=38), sfx=[{"type": "clock_tick", "at": 0, "gain": -10}])
    GANG = lambda f="smug": [A("yoyo", 0, 11.6, 0, f, clips=[HELD("armsCrossed")]), A("bully1", -3.2, 11.9, 12, f, clips=[HELD("handsHips")]), A("bully2", 3.4, 11.7, -12, f, clips=[HELD("armsCrossed")]),
                             A("bully3", -6.2, 12.4, 22, "evilGrin", clips=[HELD("handsHips")]), A("bully4", 6.4, 12.6, -22, "evilGrin", clips=[HELD("armsCrossed")])]
    begin(43)   # In the early morning sunlight,
    S("08_sun", "gate", GANG(), C((15, 2.8, 34), (0, 8, 6), (12, 3.2, 31), (0, 8, 6), fov=42))
    begin(48)   # as Rocky reached the school gate,
    S("09_reach", "gate", [ROCKY(-0.4, 20.5, None, clips=[HELD("walk")], to=[0, 16.6])] + GANG(),
      C((2.3, 5.6, 24.2), (0, 4.2, 12.4), (1.9, 5.4, 21.0), (0, 4.4, 12.0), fov=40))
    begin(54)   # the boys standing there would intentionally block his way.
    S("10_block", "gate", [A("yoyo", 0, 12.0, 0, "evilGrin", clips=[HELD("armsCrossed")], to=[0, 13.4]), A("bully1", -3.2, 11.9, 0, "smug", clips=[HELD("handsHips")], to=[-1.9, 13.1]),
                           A("bully2", 3.4, 11.7, 0, "smug", clips=[HELD("armsCrossed")], to=[1.9, 13.1]), A("bully3", -6.2, 12.4, 20, "evilGrin", clips=[HELD("handsHips")], to=[-4.4, 12.8]),
                           A("bully4", 6.4, 12.6, -20, "evilGrin", clips=[HELD("armsCrossed")], to=[4.4, 12.9])],
      C((0.4, 3.2, 20.2), (0, 5.2, 12.5), (0.3, 3.1, 18.6), (0, 5.4, 12.5), fov=42), sfx=[{"type": "whoosh_short", "at": 2, "gain": -6}])
    begin(63)   # Sometimes they snatched his school bag
    c0 = max(4, N() - 13)                   # the snatch-and-slam clip lands its slam 3 frames into the next shot
    back = [0, 2.4, 16.5]; over = [0, 6.6, 18.3]
    S("11_snatch", "gate", [ROCKY(0, 15.6, 180, "worried", faces=[(-1000 - (c0 + 3), "shocked")], clips=[("stumble", AT(c0 + 3))]),
                            A("bully1", -0.9, 18.6, 180, "evilGrin", clips=[("reachForward", 65), ("snatchSlam", AT(c0))]),
                            A("yoyo", 0.2, 12.4, 0, "mockLaugh", clips=[HELD("laughHard")])],
      C((10, 4.8, 17.4), (0, 4.0, 16.8), fov=40),
      vfx=[bag([{"f": 0, "pos": back}, {"f": c0 + 3, "pos": back}, {"f": c0 + 8, "pos": [0.2, 3.6, 17.6]}, {"f": c0 + 12, "pos": over, "rot": [-30, 0, 0]}, {"f": c0 + 13, "pos": over, "rot": [-30, 0, 0]}])],
      sfx=[{"type": "swing", "at": c0 + 3}])
    begin(70)   # slammed it onto the ground.
    S("12_slam", "gate", [ROCKY(0, 15.6, 180, "shocked"), A("bully1", -0.9, 18.6, 180, "evilGrin", clips=[("snatchSlam", AT(-13))], faces=[(AT(8), "mockLaugh")])],
      C((4.6, 1.1, 15.4), (1.6, 0.6, 17.4), fov=40, shake=IMPACT(3, 0.5)),
      vfx=[bag([{"f": 0, "pos": over, "rot": [-30, 0, 0]}, {"f": 3, "pos": [1.6, 0.05, 17.2], "rot": [-90, 20, 0], "ease": "in"}]), DUST((1.6, 0.3, 17.2), 3, 16, 2.4)],
      sfx=[{"type": "bag_slam", "at": 3}, {"type": "hit", "at": 3, "gain": -6}])
    begin(75)   # Sometimes they pushed him down from behind
    k = max(0, LOC(77) - 4); g = k + 11
    S("13_push", "gate", [ROCKY(-1, 15.5, 180, "worried", faces=[(77, "scream"), (AT(g), "pain")], clips=[HELD("walk"), ("stumble", AT(k)), ("sprawl", AT(g - 2))], pivotY=0.6,
                                air=[{"f": 0, "pos": [-1, 0, 16.4]}, {"f": k, "pos": [-1, 0, 15.5]}, {"f": g, "pos": [-1, 0, 14.6]}],
                                rot=[{"f": 0, "v": [0, 0]}, {"f": k + 2, "v": [8, 0]}, {"f": g, "v": [90, 0]}]),
                           A("bully2", -1.0, 18.2, 180, "furious", clips=[("shove", AT(k))], faces=[(AT(g), "mockLaugh")])],
      C((10.5, 3.6, 15.0), (-1.4, 2.6, 15.4), (9.5, 3.2, 15.0), (-1.4, 2.0, 15.0), fov=40, shake=IMPACT(g, 0.6)),
      vfx=[DUST((-1, 0.4, 12.4), g, 16, 2.6)], sfx=[{"type": "swing", "at": k}, {"type": "body_fall", "at": g}])
    begin(82)   # and they beat him every morning.
    down = A("rocky", -1, 14.6, 180, "pain", backpack=BAG, clips=[HELD("sprawl")], pivotY=0.6, rot=[{"f": 0, "v": [90, 0]}])
    n = N(); hits = [h for h in range(5, n - 4, 9)]
    S("14_beat", "gate", [down, A("bully1", -3.7, 12.6, 90, "furious", clips=[("kickLoop", AT(0))]), A("bully3", 1.6, 11.6, -95, "furious", clips=[("kickLoop", AT(9))]),
                          A("yoyo", -1.2, 7.8, 0, "mockLaugh", clips=[HELD("laughHard")]), A("bully4", 3.4, 8.6, -30, "laugh", clips=[HELD("pointLaugh")])],
      C((7, 11.5, 21), (-1, 1.5, 11.8), (6, 12.5, 20), (-1, 1.3, 11.6), fov=42, shake=sum((IMPACT(h, 0.35) for h in hits), [])),
      vfx=[POW((-1.6 if i % 2 == 0 else -0.4, 1.4, 12.6 if i % 2 == 0 else 11.4), h, ["POW!", None, "BAM!", None, "POW!", None, None, None][i % 8], 2.4) for i, h in enumerate(hits)],
      sfx=[{"type": "kick", "at": h, "gain": -3} for h in hits], blur=True)
    begin(88)   # The other kids standing nearby would just watch silently.
    watchers = [A("st1", 8.0, 12.0, -100, "worried"), A("st2", 10.2, 13.6, -100, "sadDown", clips=[HELD("armsCrossed")]), A("st3", 12.4, 11.6, -95, "nervous"),
                A("st4", 14.4, 13.4, -100, "worried", clips=[HELD("whisper")]), A("st5", 16.2, 11.8, -90, "blank"), A("girl1", 9.2, 11.0, -110, "worried", clips=[HELD("cower")])]
    S("15_watch", "gate", watchers, C((-2.0, 4.4, 22.0), (11.0, 4.0, 13.4), (-0.6, 4.4, 21.2), (13.0, 4.0, 13.0), fov=44))
    begin(97)   # Nobody stepped in to help Rocky
    S("16_alone", "gate", [A("rocky", -1, 14.6, 180, "cry", backpack=BAG, clips=[HELD("sprawl")], pivotY=0.6, rot=[{"f": 0, "v": [90, 0]}]),
                           A("yoyo", -1.2, 8.0, None, "laugh", clips=[HELD("walk")], to=[-1.2, -2]), A("bully1", -3.6, 9.0, None, "laugh", clips=[HELD("walk")], to=[-3.4, -1]),
                           A("bully3", 1.6, 9.4, None, "smug", clips=[HELD("walk")], to=[1.8, -0.6]), A("st1", 7, 13.4, None, "sadDown", clips=[HELD("walk")], to=[18, 13]),
                           A("st3", 11.4, 13.8, None, "sadDown", clips=[HELD("walk")], to=[22, 13.6])],
      C((-14, 17, 30), (0, 0, 12.6), (-12, 22, 33), (0, 0, 12.6), fov=40), crowds=[kids_in], sfx=[{"type": "loading_soft", "at": 0, "gain": -10}])
    begin(103)  # and every single day
    S("17_tears", "gate", [ROCKY(-1, 15.2, 180, "cry", clips=[HELD("headDown")])], C((-1.6, 5.0, 8.6), (-1, 4.4, 15.2), (-1.4, 4.8, 10.6), (-1, 4.4, 15.2), fov=34), post=SAD)
    begin(107)  # Rocky walked inside carrying that same pain and humiliation.
    S("18_inside", "gate", [ROCKY(-1, 18, None, "sadDown", clips=[HELD("walk"), HELD("headDown")], to=[-1, 3])],
      C((1.6, 4.8, 27), (-1, 4.4, 10), (0.6, 4.8, 19), (-1, 4.4, 1), fov=40), crowds=[CROWD("school", [-14, -34, 12, -8], 22, 180, walk=0.5, walkDir=180)], post=SAD)

    # --- 2. Corridor and classroom -----------------------------------------------------------------------------------
    begin(116)  # Whenever he came to school, everyone bullied him
    S("19_corr", "corridor", [ROCKY(-20, 0.3, None, clips=[HELD("walk"), HELD("headDown")], to=[-9, 0.3]),
                              A("st3", -14, -5.4, 30, "mockLaugh", clips=[HELD("pointLaugh")]), A("st4", -10.5, -5.2, 20, "laugh", clips=[HELD("laughHard")]),
                              A("st5", -16, 5.2, 160, "mockLaugh", clips=[HELD("pointLaugh")]), A("st6", -11.5, 5.4, 170, "laugh", clips=[HELD("laughHard")]),
                              A("bully4", -6.0, 4.0, -120, "mockLaugh", clips=[HELD("pointLaugh")])],
      C((4, 5.2, 2.2), (-12, 4.0, 0), (0.5, 5.2, 1.8), (-8.5, 4.0, 0), fov=40))
    begin(124)  # and they were bullying him so much.
    k = max(0, LOC(127) - 4)
    S("20_wall", "corridor", [ROCKY(-6, -4.2, 90, "worried", faces=[(-1000 - (k + 4), "pain")], clips=[("stumble", AT(k + 4))], air=[{"f": 0, "pos": [-6, 0, -4.2]}, {"f": k + 4, "pos": [-6, 0, -4.2]}, {"f": k + 8, "pos": [-6, 0, -5.7]}]),
                              A("bully3", -6, -1.4, 180, "furious", clips=[("shove", AT(k))], faces=[(-1000 - (k + 8), "mockLaugh")]), A("bully4", -9.6, -2.2, 120, "laugh", clips=[HELD("laughHard")])],
      C((1.5, 4.6, -2.6), (-6, 3.6, -3.4), fov=42, shake=IMPACT(k + 8, 0.5)), vfx=[DUST((-6, 3.4, -6.4), k + 8, 10, 1.6)], sfx=[{"type": "swing", "at": k}, {"type": "body_fall", "at": k + 8, "gain": -4}])
    begin(131)  # Walking down the corridor,
    S("21_track", "corridor", [ROCKY(20, 0.6, None, clips=[HELD("walk"), HELD("headDown")], to=[29, 0.6]), A("st7", 30, -5.4, -50, "laugh", clips=[HELD("laughHard")]), A("st8", 36, 5.0, -140, "mockLaugh", clips=[HELD("pointLaugh")])],
      C((12.5, 5.4, 2.6), (30, 4, 0), (21.5, 5.4, 2.6), (40, 4, 0), fov=40))
    begin(135)  # paper balls and trash were thrown at him from behind.
    throws = [LOC(w) for w in (135, 138, 140, 142)]
    S("22_paper", "corridor", [ROCKY(29.6, 0.6, None, "worried", clips=[HELD("walk"), ("cower", AT(throws[0] + 10))], faces=[(AT(throws[0] + 10), "pain")],
                                    path=[{"f": 0, "pos": [29.6, 0.6]}, {"f": throws[0] + 10, "pos": [31.4, 0.6]}]),
                               A("bully1", 22, -1.2, 90, "mockLaugh", clips=[("throwOver", AT(throws[0] - 4)), ("throwOver", AT(throws[2] - 4))]),
                               A("bully2", 22, 2.2, 90, "evilGrin", clips=[("throwOver", AT(throws[1] - 4)), ("throwOver", AT(throws[3] - 4))])],
      C((40.0, 5.2, -2.8), (27.0, 4.2, 0.6), (39.0, 5.2, -2.6), (27.0, 4.2, 0.6), fov=40),
      vfx=[{"type": "paperBalls", "from": [23.4, 5.2, 0.4], "to": [30.8, 4.0, 0.6], "starts": throws, "flight": 10, "apex": 1.6, "size": 0.32, "floor": 0}],
      sfx=[{"type": "swing", "at": t, "gain": -6} for t in throws] + [{"type": "paper_hit", "at": t + 10} for t in throws])
    CLASS = [SEATED("st1", 0, 0, 0), SEATED("st2", 0, 0, 1), SEATED("st3", 1, 0, 0), SEATED("st4", 1, 0, 1), SEATED("st5", 2, 0, 1), SEATED("st6", 0, 1, 1),
             SEATED("st7", 1, 1, 1), SEATED("st8", 2, 1, 0), SEATED("st9", 2, 1, 1), SEATED("st10", 0, 2, 0), SEATED("st11", 1, 2, 0), SEATED("st12", 2, 2, 1), SEATED("st13", 0, 3, 1), SEATED("st14", 2, 3, 0)]
    RX, RZ = seat(1, 1, 0)   # Rocky's seat: right behind the desk with the notes on it
    begin(145)  # In the classroom,
    S("23_class", "class", [SEATED("rocky", 1, 1, 0, face="sadDown", backpack=BAG)] + CLASS, C((17, 10, -14), (-2, 2.4, 4), (15, 9.6, -12.6), (-2, 2.4, 4), fov=42), sfx=[{"type": "transition", "at": 0, "gain": -6}])
    begin(148)  # mocking things were written on his desk
    S("24_desk", "class", [SEATED("rocky", 1, 1, 0, face="sadDown", clips=[("headDown", AT(0))], backpack=BAG)] + CLASS,
      C((-3.8, 8.6, 2.6), (-0.4, 3.4, -0.6), (-3.8, 8.2, 1.8), (-0.4, 3.4, -0.7), fov=38))
    begin(155)  # and Yo Yo, along with his friends,
    S("25_yoyo", "class", [A("yoyo", -6, 14, None, "smug", clips=[HELD("walk")], to=[-6, 4.6]), A("bully1", -7.8, 16.6, None, "evilGrin", clips=[HELD("walk")], to=[-7.8, 7.0]),
                           A("bully2", -4.3, 16.8, None, "evilGrin", clips=[HELD("walk")], to=[-4.3, 7.3]), SEATED("rocky", 1, 1, 0, face="sadDown", backpack=BAG)] + CLASS,
      C((-5.2, 2.0, -3.4), (-6, 5.2, 6), (-5.3, 2.1, -2.6), (-6, 5.0, 4.6), fov=42), sfx=[{"type": "whoosh_short", "at": 0, "gain": -4}])
    begin(162)  # put him down over every little excuse.
    S("26_putdown", "class", [SEATED("rocky", 1, 1, 0, face="sadDown", clips=[HELD("headDown")], backpack=BAG), A("yoyo", -4.6, 0.9, 70, "angryTalk", clips=[HELD("wagFinger")], talk=True, faces=[(166, "mockLaugh")]),
                              A("bully1", -6.4, 3.6, 60, "laugh", clips=[HELD("laughHard")]), A("bully2", -6.8, -1.6, 80, "mockLaugh", clips=[HELD("pointLaugh")])] + CLASS,
      C((6.0, 5.6, -2.4), (-3, 3.8, 1.2), fov=40))
    LAUGH = [SEATED(a["character"], *[(0, 0, 0), (0, 0, 1), (1, 0, 0), (1, 0, 1), (2, 0, 1), (0, 1, 1), (1, 1, 1), (2, 1, 0), (2, 1, 1), (0, 2, 0), (1, 2, 0), (2, 2, 1), (0, 3, 1), (2, 3, 0)][i],
                    yaw=180 + [20, -15, 30, -30, -25, 35, -60, 25, -10, 30, 0, -20, 10, -10][i], face=["laugh", "mockLaugh"][i % 2],
                    clips=[HELD(["laughHard", "pointLaugh"][i % 2])]) for i, a in enumerate(CLASS)]
    begin(169)  # The whole class laughed at his expense
    S("27_laugh", "class", [SEATED("rocky", 1, 1, 0, face="sadDown", clips=[HELD("headDown")], backpack=BAG)] + LAUGH,
      C((0, 6.2, -14.4), (0, 3.6, 4), (0, 6.0, -12.2), (0, 3.6, 4), fov=44), crowds=[], sfx=[{"type": "crowd_cheer", "dur": "shot", "gain": -16}])
    begin(176)  # while Rocky sat quietly with his head bowed.
    S("28_bowed", "class", [SEATED("rocky", 1, 1, 0, face="sadDown", faces=[(181, "cry")], clips=[HELD("headDown")], backpack=BAG)] + LAUGH,
      C((RX + 1.2, 4.9, -2.4), (RX, 4.2, RZ), (RX + 1.0, 4.85, -2.0), (RX, 4.2, RZ), fov=40), post=SAD)
    begin(184)  # Day after day,
    n = N(); pages = [[0, "JULY", "2021"], [n // 4, "AUGUST", "2021"], [n // 2, "SEPT", "2021"], [3 * n // 4, "OCTOBER", "2021"]]
    S("29_days", "class", [], C((14.2, 7.6, 2.8), (20.6, 7.4, 2), (15.4, 7.5, 2.6), (20.6, 7.4, 2), fov=36),
      vfx=[{"type": "calendar", "pos": [20.7, 7.4, 2], "yaw": -90, "size": [2.6, 3.2], "pages": pages}], post=SAD, sfx=[{"type": "click", "at": p[0]} for p in pages[1:]])
    begin(187)  # the bullying grew heavier
    k = max(0, LOC(188) - 5)
    S("30_heavier", "corridor", [ROCKY(-40, 0.2, 90, "worried", clips=[("stumble", AT(k + 5))], faces=[(AT(k + 5), "pain")], air=[{"f": 0, "pos": [-40, 0, 0.2]}, {"f": k + 5, "pos": [-40, 0, 0.2]}, {"f": k + 12, "pos": [-40, 0, -1.2]}]),
                                 A("bully2", -40, 3.1, 180, "furious", clips=[HELD("guard"), ("punchR", AT(k))]), A("bully1", -37.2, 4.6, -120, "mockLaugh", clips=[HELD("laughHard")])],
      C((-28, 5.0, 1.4), (-39, 3.8, 0.6), fov=40, shake=IMPACT(k + 5, 0.6)), vfx=[POW((-40, 4.4, 1.4), k + 5, "BAM!", 2.8)], sfx=[{"type": "punch", "at": k + 5}], post=SAD, blur=True)
    begin(191)  # and after enduring so much beating and taunting every single day,
    S("31_floor", "corridor", [A("rocky", -30, -5.6, 0, "cry", clips=[HELD("hugKnees")], y=FLOOR_SIT, backpack=BAG)],
      C((-31.6, 3.4, 1.6), (-30, 1.8, -5.4), (-31.4, 3.2, 0.8), (-30, 1.7, -5.4), fov=40),
      crowds=[CROWD("school", [-60, -3, 0, 4], 12, 90, walk=0.6, walkDir=90, bothWays=True)], post=SAD)
    begin(202)  # he felt deep inside that his life had no meaning at all.
    S("32_rail", "corrDusk", [A("rocky", -10, 5.8, 0, "lifeless", clips=[HELD("headDown")], backpack=BAG)],
      C((-4.6, 5.2, 4.2), (-10, 4.6, 6.2), (-5.4, 5.1, 4.4), (-10, 4.6, 6.2), fov=38), post=SAD)
    begin(214)  # He felt that no matter what he did or how hard he tried to hold himself together,
    S("33_try", "class", [SEATED("rocky", 1, 1, 0, face="worried", clips=[("sitDesk", AT(0)), ("scribble", AT(6)), ("faceHands", 226)], faces=[(226, "sob")], backpack=BAG)],
      C((5.8, 6.0, 5.4), (RX, 3.9, 0.8), (5.0, 5.8, 4.8), (RX, 3.9, 0.8), fov=38), setParams={"notes": None}, post=SAD)
    begin(231)  # the very next day, the same humiliation and the same beatings would be waiting for him.
    S("34_waiting", "gate", [A("yoyo", 0, 11.8, 0, "evilGrin", clips=[HELD("beckon")]), A("bully1", -3, 12.2, 10, "furious", clips=[HELD("guard")]), A("bully2", 3, 12, -10, "smug", clips=[HELD("armsCrossed")]),
                             A("bully3", -5.8, 13.0, 20, "evilGrin", clips=[HELD("handsHips")]), A("bully4", 5.8, 13.2, -20, "creepyGrin", clips=[HELD("handsHips")])],
      C((0, 4.6, 22.5), (0, 4.4, 11), (0, 4.4, 18.2), (0, 4.6, 11), fov=40), sfx=[{"type": "riser_fear", "at": 0, "gain": -10}])

    # --- 3. Night --------------------------------------------------------------------------------------------------------
    begin(247)  # At night, when everyone else had gone to sleep,
    S("35_parents", "parents", [A("mom", -0.6, -8.4, 0, "happyArcs", rot=[{"f": 0, "v": [-90, 0]}], y=1.2, blink=False), A("dad", 4.6, -8.4, 0, "happyArcs", rot=[{"f": 0, "v": [-90, 0]}], y=1.2, blink=False)],
      C((2.0, 8.4, -0.6), (2.0, 3.8, -9.8), (2.0, 8.0, -1.0), (2.0, 3.8, -9.8), fov=42), sfx=[{"type": "clock_tick", "dur": "shot", "gain": -12}])
    BED = lambda face="sadDown", clips=(), **kw: A("rockyHome", -7.6, -3.5, 90, face, clips=(HELD("sit"),) + tuple(clips), y=1.2, **kw)
    begin(256)  # Rocky sat alone in his room.
    S("36_room", "bedroom", [BED(clips=[HELD("headDown")])], C((8, 6.8, 9.5), (-6, 3.6, -4.5), (4.6, 6.0, 5.6), (-6.4, 3.8, -4.2), fov=44))
    begin(262)  # In the dim, dark blue night light of the room,
    S("37_dim", "bedroom", [BED(clips=[HELD("headDown")])], C((-4, 7.2, 5), (4, 6.4, -12), (1.5, 7.0, 5), (8.5, 6.0, -12), fov=44))
    begin(272)  # he stared at the wall.
    S("38_stare", "bedroom", [BED("lifeless")], C((-3.6, 5.9, -2.2), (-7.6, 5.7, -3.5), (-4.2, 5.85, -2.4), (-7.6, 5.7, -3.5), fov=38))
    begin(277)  # Once he thinks about suicide,   (kept gentle: alone at his desk, his back to us, facing the night window)
    S("39_window", "bedroom", [A("rockyHome", 4.6, -6.6, 180, "sadDown", clips=[HELD("sit"), HELD("sitSlump")], y=SIT)],
      C((2.8, 6.2, 3.2), (5.6, 5.0, -10), (3.4, 6.0, 1.0), (5.6, 5.0, -10), fov=42))
    begin(282)  # feeling that if everything ended,
    S("40_cry", "bedroom", [BED("sob", clips=[HELD("faceHands")])], C((1.0, 6.6, 1.0), (-7.6, 3.8, -3.5), (0.4, 6.5, 0.4), (-7.6, 3.8, -3.5), fov=40))
    begin(287)  # perhaps this daily pain and humiliation
    S("41_memory", "gate", [A("rocky", -1, 14.6, 180, "pain", backpack=BAG, clips=[HELD("sprawl")], pivotY=0.6, rot=[{"f": 0, "v": [90, 0]}]),
                            A("bully1", -3.7, 12.6, 90, "furious", clips=[("kickLoop", AT(0))]), A("yoyo", -1.2, 8.0, 0, "mockLaugh", clips=[HELD("laughHard")]), A("bully3", 1.6, 11.6, -95, "laugh", clips=[HELD("pointLaugh")])],
      C((5, 6, 21), (-1, 2.4, 12), (4, 6, 19.5), (-1, 2.4, 12), fov=40), post=FLASH, sfx=[{"type": "kick", "at": 5, "gain": -10}, {"type": "kick", "at": 23, "gain": -12}])
    begin(292)  # would stop forever.
    S("42_moon", "bedroom", [A("rockyHome", 4.6, -6.6, 180, "sadDown", clips=[HELD("sit"), HELD("sitSlump")], y=SIT)],
      C((3.4, 7.4, 1.0), (6.5, 7.6, -14), (3.6, 7.3, 0.0), (6.5, 7.6, -14), fov=40))
    begin(296)  # But then he suddenly stops
    S("43_stops", "bedroom", [BED("sob", clips=[HELD("faceHands"), ("headUp", AT(4))], faces=[(AT(4), "shocked")])],
      C((0.6, 6.0, -6.8), (-7.6, 4.6, -3.5), fov=36), sfx=[{"type": "whoosh_quick", "at": 4, "gain": -8}])
    begin(301)  # and thinks about what will happen to his parents.
    S("44_peek", "parents", [A("mom", -0.6, -8.4, 0, "happyArcs", rot=[{"f": 0, "v": [-90, 0]}], y=1.2, blink=False), A("dad", 4.6, -8.4, 0, "happyArcs", rot=[{"f": 0, "v": [-90, 0]}], y=1.2, blink=False),
                             A("rockyHome", 10.6, 6.6, -146, "worried", faces=[(306, "cry")])],
      TK([(0, (6.6, 7.0, 0.8), (2, 3.6, -8.6)), (round(N() * 0.4), (6.6, 7.0, 0.8), (2, 3.6, -8.6)), (round(N() * 0.75), (6.4, 6.6, 0.6), (10.6, 4.8, 6.6), "easeInOutSine"), (N(), (6.6, 6.5, 1.0), (10.6, 4.8, 6.6))], fov=42),
      setParams={"door": 1})
    begin(310)  # What about the dreams they had for him?
    S("45_dreams", "gate", [ROCKY(-0.8, 12.2, 0, "bigHappy", clips=[HELD("wave")]), A("mom", -2.6, 17.2, 180, "bigHappy", clips=[HELD("wave")]), A("dad", 1.2, 17.4, 190, "happyArcs", clips=[HELD("armsUp")])],
      C((4.4, 5.0, 10.8), (-1.0, 4.4, 16.6), (3.9, 5.0, 11.2), (-1.0, 4.4, 16.6), fov=40), post=MEMORY, sfx=[{"type": "bell_pop", "at": 0, "gain": -8}])
    begin(318)  # Holding on to that worry and love for his parents, he stops himself,
    S("46_photo", "bedroom", [A("rockyHome", 4.6, -6.6, 180, "cry", faces=[(329, "determined")], clips=[HELD("sit"), ("sitDesk", AT(0))], y=SIT)],
      TK([(0, (7.0, 5.4, -8.2), (7.4, 4.5, -10.7)), (round(N() * 0.45), (6.6, 5.4, -7.6), (7.4, 4.5, -10.7)), (N() - 1, (6.4, 6.2, -9.6), (4.6, 5.4, -6.6), "easeInOutSine")], fov=36),
      setParams={"lamp": 0.1})
    begin(331)  # then goes back to his room again,
    S("47_back", "bedroom", [A("rockyHome", 13.2, 6.2, None, "sadDown", clips=[HELD("walk")], to=[-5.6, -2.0])], C((-8, 7, 8.5), (6, 3.6, 2), (-6.5, 6.8, 7.4), (-3, 3.6, -1.6), fov=44))
    begin(338)  # lies down,
    S("48_lie", "bedroom", [A("rockyHome", -10.5, -7.4, 0, "sadDown", rot=[{"f": 0, "v": [-90, 0]}], y=0.9)], C((-7.6, 10, -2.6), (-10.5, 3.0, -8.0), (-8.2, 9.4, -3.6), (-10.5, 3.0, -8.0), fov=40))
    begin(340)  # and as soon as morning comes,
    S("49_morning", "bedMorning", [A("rockyHome", -10.5, -7.4, 0, "happyArcs", faces=[(AT(12), "sadDown")], rot=[{"f": 0, "v": [-90, 0]}], y=0.9)],
      C((-3.0, 7.4, 1.5), (-10.5, 3.2, -7.0), (-3.6, 7.2, 0.6), (-10.5, 3.2, -7.0), fov=42), sfx=[{"type": "bell_pop", "at": 2, "gain": -4}])
    begin(346)  # the exact same thing starts again as everyone bullied him.
    k1, k2 = max(0, LOC(350) - 4), max(8, LOC(354) - 4)
    S("50_again", "corridor", [ROCKY(10, 0.2, 90, "pain", clips=[("stumble", AT(k1 + 4)), ("stumble", AT(k2 + 4))], air=[{"f": 0, "pos": [10, 0, 0.2]}, {"f": k1 + 4, "pos": [10, 0, 0.2]}, {"f": k1 + 9, "pos": [10, 0, 1.4]}, {"f": k2 + 4, "pos": [10, 0, 1.4]}, {"f": k2 + 9, "pos": [10.0, 0, 0.2]}]),
                               A("bully1", 10, -2.8, 0, "mockLaugh", clips=[("shove", AT(k1))]), A("bully2", 10, 3.6, 180, "evilGrin", clips=[("shove", AT(k2))]),
                               A("st9", 3.6, -5.0, 60, "laugh", clips=[HELD("laughHard")]), A("st10", 3.6, 5.0, 120, "mockLaugh", clips=[HELD("pointLaugh")])],
      C((22, 5.0, 0.4), (10, 3.8, 0.2), fov=42, shake=IMPACT(k1 + 4, 0.3) + IMPACT(k2 + 4, 0.3)), sfx=[{"type": "swing", "at": k1}, {"type": "swing", "at": k2}, {"type": "hit", "at": k1 + 4, "gain": -6}, {"type": "hit", "at": k2 + 4, "gain": -6}])

    # --- 4. The canteen ----------------------------------------------------------------------------------------------------
    EATERS = [AT_CHAIR("st1", 0, 0, clips=[HELD("eat")]), AT_CHAIR("st2", 0, 3, clips=[HELD("eat")]), AT_CHAIR("st3", 3, 1, clips=[HELD("eat")]), AT_CHAIR("st4", 3, 2, clips=[HELD("eat")]),
              AT_CHAIR("girl1", 4, 0, clips=[HELD("eat")]), AT_CHAIR("boy1", 5, 2, clips=[HELD("eat")]), AT_CHAIR("st5", 5, 1, clips=[HELD("eat")]), AT_CHAIR("st6", 4, 3, clips=[HELD("eat")])]
    GANG_T = [AT_CHAIR("yoyo", 2, 2, "smug"), AT_CHAIR("bully1", 2, 3, "evilGrin"), AT_CHAIR("bully2", 2, 0, "smug")]
    TRAY = [-2.2, 3.56, -2.9]
    begin(356)  # When he went to eat in the kitchen or canteen
    S("51_canteen", "canteen", [A("rocky", 8, 12.5, None, "sadDown", prop="tray", clips=[HELD("walk"), HELD("carry")], to=[1.6, 4.6])] + EATERS + GANG_T,
      C((-20, 10, 14), (2, 2.6, 0), (-18, 9.4, 12), (2, 2.6, 0), fov=44), sfx=[{"type": "transition", "at": 0, "gain": -6}])
    begin(366)  # because he was hungry, they bullied him there.
    S("52_watching", "canteen", [AT_CHAIR("yoyo", 2, 2, "evilGrin", yaw=-100), AT_CHAIR("bully1", 2, 3, "mockLaugh", clips=[HELD("pointLaugh")], yaw=-110), AT_CHAIR("bully2", 2, 0, "smug", yaw=-80),
                                 A("rocky", 1.6, 4.6, None, "sadDown", prop="tray", clips=[HELD("walk"), HELD("carry")], to=[-2.2, -6.4])] + EATERS,
      C((6.4, 5.4, 4.6), (13.4, 4.4, -1.0), (6.8, 5.3, 4.0), (13.4, 4.4, -1.0), fov=40))
    begin(374)  # As soon as he sat down with his plate or food tray,
    S("53_sit", "canteen", [AT_CHAIR("rocky", 1, 0, "sadDown", clips=[HELD("headDown")]), A("yoyo", -7, 5.6, None, "evilGrin", clips=[HELD("walk")], to=[-1.6, 0.5]),
                            A("bully2", -9, -2, None, "smug", clips=[HELD("walk")], to=[-5.6, -3.6]), A("bully3", -6, -10, None, "evilGrin", clips=[HELD("walk")], to=[-2.4, -7.6])] + EATERS,
      C((2.6, 8.4, 2.6), (-2.2, 3.4, -4.4), (2.2, 8.2, 2.0), (-2.2, 3.4, -4.4), fov=40), vfx=[{"type": "thing", "kind": "tray", "pos": TRAY}])
    begin(386)  # Yo Yo or one of his friends would deliberately spill food on him,
    sp = LOC(395)
    S("54_spill", "canteen", [AT_CHAIR("rocky", 1, 0, "sadDown", faces=[(395, "shocked"), (AT(sp + 12), "cry")], clips=[("cower", AT(sp + 2))]),
                              A("yoyo", -1.6, 0.5, 180, "evilGrin", clips=[("reachForward", 393), ("throwOver", AT(sp - 3))], faces=[(AT(sp + 6), "mockLaugh")]),
                              A("bully2", -5.6, -3.6, 110, "laugh", clips=[HELD("laughHard")]), A("bully3", -2.4, -7.6, 0, "smug", clips=[HELD("armsCrossed")])] + EATERS,
      C((1.8, 6.6, 5.0), (-2.2, 4.0, -4.2), (1.6, 6.4, 4.4), (-2.2, 4.0, -4.2), fov=40),
      vfx=[{"type": "thing", "kind": "tray", "keys": [{"f": 0, "pos": TRAY}, {"f": sp - 2, "pos": TRAY}, {"f": sp + 2, "pos": [-2.2, 4.8, -2.6], "rot": [-70, 0, 0]}, {"f": sp + 6, "pos": [-2.2, 4.2, -4.0], "rot": [-170, 0, 0]}, {"f": sp + 12, "pos": [-2.0, 0.1, -3.4], "rot": [-180, 20, 0], "ease": "in"}]},
           DROPS((-2.2, 4.6, -3.0), sp + 3, [0, 0.04, -0.12], "#e8b030", 20, 0.2), DROPS((-2.2, 4.5, -3.0), sp + 3, [0.02, 0.05, -0.1], "#f4f0e4", 18, 0.16)],
      sfx=[{"type": "swing", "at": sp - 2}, {"type": "splash", "at": sp + 4, "gain": -4}, {"type": "bag_slam", "at": sp + 12, "gain": -8}])
    begin(399)  # splash water,
    S("55_water", "canteen", [AT_CHAIR("rocky", 1, 0, "shocked", faces=[(AT(4), "cry")]), A("bully2", -5.0, -3.8, 100, "evilGrin", prop="coffee", clips=[("castForward", AT(0))])],
      C((0.6, 5.3, -1.6), (-2.2, 5.0, -4.6), fov=36), vfx=[DROPS((-4.0, 5.1, -4.2), 2, [0.14, 0.02, -0.01], "#cfeeff", 46, 0.07)], sfx=[{"type": "splash", "at": 2}])
    begin(401)  # or pull his chair away.
    k = max(0, LOC(402)); g = k + 7
    S("56_chair", "canteen", [A("rocky", -2.2, -4.6, 0, "shocked", clips=[HELD("sit")], faces=[(AT(g), "pain")],
                                air=[{"f": 0, "pos": [-2.2, SIT, -4.6]}, {"f": k + 2, "pos": [-2.2, SIT, -4.6]}, {"f": g, "pos": [-2.2, FLOOR_SIT, -5.0]}], rot=[{"f": 0, "v": [0, 0]}, {"f": g - 2, "v": [-24, 0]}, {"f": g + 4, "v": [0, 0]}]),
                              A("bully3", -2.2, -8.4, 0, "evilGrin", clips=[HELD("reachForward")], faces=[(AT(g), "mockLaugh")], path=[{"f": 0, "pos": [-2.2, -8.4]}, {"f": k, "pos": [-2.2, -8.4]}, {"f": k + 5, "pos": [-2.2, -10.6]}], yaw=0)],
      C((-7.4, 5.6, -0.4), (-2.2, 2.4, -5.8), fov=40, shake=IMPACT(g, 0.6)), setParams={"skip": ["1,0"]},
      vfx=[{"type": "thing", "kind": "chair", "color": "#2a6ac8", "keys": [{"f": 0, "pos": [-2.2, 0, -4.6]}, {"f": k, "pos": [-2.2, 0, -4.6]}, {"f": k + 5, "pos": [-2.2, 0, -7.8], "ease": "out"}]}, DUST((-2.2, 0.3, -5.0), g, 10, 1.6)],
      sfx=[{"type": "whoosh_quick", "at": k}, {"type": "body_fall", "at": g}])
    FOOD = {"type": "props", "items": [dict(shape="cyl", pos=[-1.2, 0.04, -4.2], size=[0.7, 0.05], color="#e0a830"), dict(shape="cyl", pos=[-2.8, 0.04, -3.4], size=[0.5, 0.05], color="#f4f0e4"),
                                       dict(shape="cyl", pos=[-0.4, 0.04, -5.4], size=[0.4, 0.05], color="#e0a830"), dict(shape="cyl", pos=[-3.4, 0.04, -5.8], size=[0.35, 0.05], color="#f4f0e4")]}
    FLOORTRAY = {"type": "thing", "kind": "tray", "pos": [-0.8, 0.1, -4.6], "rot": [180, 30, 0]}
    begin(406)  # His food was ruined right in front of everyone
    S("57_ruined", "canteen", [A("rocky", -2.2, -5.6, 0, "cry", clips=[HELD("sit"), HELD("headDown")], y=FLOOR_SIT), A("yoyo", 1.6, -6.6, -100, "mockLaugh", clips=[HELD("laughHard")]),
                               A("bully2", -5.8, -3.6, 120, "laugh", clips=[HELD("pointLaugh")]), A("bully3", -3.4, -9.6, 20, "laugh", clips=[HELD("laughHard")])] + EATERS,
      C((-5.6, 10.0, -9.6), (-1.8, 0.6, -5.2), (-5.9, 10.6, -9.9), (-1.8, 0.6, -5.2), fov=42), setParams={"skip": ["1,0"]}, vfx=[FOOD, FLOORTRAY])
    begin(415)  # amid loud laughter.
    STANDERS = [A(c, x, z, 180 + yw, "laugh", clips=[HELD(cl)]) for c, x, z, yw, cl in (("st7", -8, 4.6, 30, "pointLaugh"), ("st8", 4, 5.4, -20, "laughHard"), ("st9", 8, 3.4, -40, "pointLaugh"), ("st10", -4, 6.4, 10, "laughHard"))]
    S("58_laughter", "canteen", [A(a["character"], *a["pos"], a["yaw"] + 180 if a["yaw"] == 0 else a["yaw"], "laugh", clips=[HELD("sit"), HELD("pointLaugh" if i % 2 else "laughHard")], y=SIT) for i, a in enumerate(EATERS)] + STANDERS +
      [A("yoyo", 1.6, -6.6, -100, "mockLaugh", clips=[HELD("laughHard")])], C((0.5, 5.0, 1.2), (0, 4.0, 9.0), (0.4, 5.0, 1.8), (0, 4.0, 9.0), fov=44),
      setParams={"skip": ["1,0"]}, vfx=[FOOD, FLOORTRAY], sfx=[{"type": "crowd_cheer", "dur": "shot", "gain": -12}])
    begin(418)  # Rocky felt both anger and helplessness,
    S("59_anger", "canteen", [A("rocky", -2.2, -5.6, 0, "sadDown", faces=[(421, "furious"), (423, "cry")], clips=[HELD("sit")], y=FLOOR_SIT)],
      C((-6.4, 4.0, -4.0), (-2.2, 3.0, -5.6), (-5.8, 3.9, -4.3), (-2.2, 3.0, -5.6), fov=38), setParams={"skip": ["1,0"]}, vfx=[FOOD, FLOORTRAY])
    begin(424)  # yet he couldn't say a word and had to walk away hungry.
    S("60_hungry", "canteen", [A("rocky", -3.0, -5.0, None, "sadDown", clips=[HELD("walk"), HELD("headDown")], to=[-8, 12])] + EATERS + [A("yoyo", 1.6, -6.6, -100, "mockLaugh", clips=[HELD("pointLaugh")])],
      C((-4, 6, -11.4), (-6, 3.6, 8), fov=42), setParams={"skip": ["1,0"]}, vfx=[FOOD, FLOORTRAY], post=SAD)

    # --- 5. The washroom (kept far and safe) --------------------------------------------------------------------------------
    RW = (-10.4, -3.5)   # where Rocky ends up: sitting on the floor in the gap between two sinks, his back to the left wall
    RWT = (RW[0], 2.9, RW[1])
    begin(436)  # When he went to the washroom,
    S("61_wash", "wash", [A("rocky", -8.2, -1, -90, "sadDown", clips=[HELD("reachForward"), HELD("headDown")])],
      C((-4.2, 5.6, 4.4), (-9.4, 4.0, -1.0), (-4.8, 5.5, 3.6), (-9.4, 4.0, -1.0), fov=42), sfx=[{"type": "drip", "dur": "shot", "gain": -10}])
    begin(442)  # they pulled down his pants there and bullied him.   (shown: they barge in and shove him down)
    k = max(6, LOC(447) - 4)
    S("62_shove", "wash", [A("rocky", -8.2, -1, None, "worried", faces=[(AT(k + 4), "scream"), (AT(k + 12), "cry")], clips=[("cower", AT(k + 2)), ("hugKnees", AT(k + 10))],
                              air=[{"f": 0, "pos": [-8.2, 0, -1]}, {"f": k + 4, "pos": [-8.2, 0, -1]}, {"f": k + 10, "pos": [RW[0], FLOOR_SIT, RW[1]]}], yaw=60),
                           A("bully1", -1, 9.6, None, "furious", clips=[HELD("walk"), ("shove", AT(k))], path=[{"f": 0, "pos": [-1, 9.6]}, {"f": k, "pos": [-6.6, 0.4]}]),
                           A("bully3", 0.6, 9.8, None, "evilGrin", clips=[HELD("walk")], to=[-4.6, -6.0]), A("yoyo", -1, 11, None, "mockLaugh", clips=[HELD("walk")], to=[-4.0, -0.4])],
      C((3.6, 6.2, -6.4), (-7.4, 3.8, -0.4), (3.4, 6.1, -6.2), (-9.2, 2.8, -3.0), fov=42, shake=IMPACT(k + 10, 0.4), ease="easeInOutSine"),
      sfx=[{"type": "swing", "at": k}, {"type": "body_fall", "at": k + 10, "gain": -4}])
    SITTER = lambda face="cry", up=False, **kw: A("rocky", RW[0], RW[1], 90, face, clips=[HELD("hugKnees")] + ([HELD("headUp")] if up else []), y=FLOOR_SIT, **kw)
    begin(451)  # Standing in front, Yo Yo takes a photo,
    ph = LOC(458)
    S("63_photo", "wash", [SITTER(faces=[(AT(ph), "shocked")], up=True), A("yoyo", -4.8, -3.7, -90, "evilGrin", prop="phone", clips=[("phoneUp", 456)], faces=[(AT(ph + 4), "mockLaugh")]),
                           A("bully1", -6.0, -7.4, -60, "laugh", clips=[HELD("laughHard")])],
      C((-3.0, 4.6, 4.0), (-9.4, 2.8, -3.4), (-3.4, 4.5, 3.6), (-9.4, 2.8, -3.4), fov=40), vfx=[FLASHW(ph)], sfx=[{"type": "camera_shutter", "at": ph}])
    begin(459)  # mocks him in front of Rocky, and shows his stomach.   (he laughs, clutching his own stomach)
    S("64_mock", "wash", [SITTER(), A("yoyo", -4.8, -3.7, -90, "mockLaugh", prop="phone", clips=[HELD("laughHard")]), A("bully1", -6.0, -7.4, -70, "laugh", clips=[HELD("laughHard")])],
      C((-8.8, 3.2, -1.4), (-4.6, 4.9, -3.7), (-8.6, 3.2, -1.6), (-4.6, 4.9, -3.7), fov=40))
    begin(469)  # Their bullying was getting way too much
    S("65_surround", "wash", [SITTER(), A("yoyo", -5.6, -3.5, -90, "evilGrin", clips=[HELD("handsHips")]), A("bully1", -6.4, -6.7, -60, "smug", clips=[HELD("armsCrossed")]),
                              A("bully3", -6.6, -0.1, -120, "evilGrin", clips=[HELD("handsHips")])],
      C((2, 9, 4.0), (-7.4, 1.6, -3.7), (1.4, 9.4, 3.5), (-7.4, 1.6, -3.7), fov=42))
    begin(476)  # and they said that tomorrow, bring whatever valuable things you have from your home,
    S("66_threat", "wash", [SITTER(), A("yoyo", -5.2, -3.5, -90, "angryTalk", clips=[HELD("wagFinger")], talk=True), A("bully1", -6.4, -6.7, -60, "smug", clips=[HELD("armsCrossed")])],
      C((-8.8, 3.8, -0.4), (-5.2, 4.8, -3.5), (-8.6, 3.8, -0.6), (-5.2, 4.8, -3.5), fov=40))
    begin(490)  # otherwise I will strip you naked in front of the whole school.
    S("67_grin", "wash", [SITTER(), A("yoyo", -5.2, -3.5, -90, "creepyGrin", clips=[HELD("wagFinger")], talk=True)],
      C((-8.9, 4.0, -0.4), (-5.2, 4.8, -3.5), (-8.0, 4.3, -1.3), (-5.2, 4.8, -3.5), fov=40), sfx=[{"type": "riser_fear", "at": 0, "gain": -8}])
    begin(502)  # Hearing that threat, the ground slips beneath Rocky's feet
    S("68_slip", "wash", [SITTER("shocked", faces=[(507, "hollowShock")], up=True)],
      TK([(0, (-3.8, 3.4, -3.2), RWT), (10, (-5.0, 3.1, -3.5), RWT, "easeOutCubic"), (N(), (-5.3, 3.0, -3.5), RWT)], fov=38, shake=RUMBLE(LOC(507), 30, 0.7)),
      post=SAD, sfx=[{"type": "hiss", "word": 507, "gain": -6}, {"type": "hit", "word": 507, "gain": -2}])
    begin(511)  # because he realizes that if he keeps taking this abuse,
    S("69_alone", "wash", [SITTER("cry")], C((4.6, 6.4, 7.6), (RW[0], 2.4, RW[1]), (1.4, 5.4, 4.6), (RW[0], 2.4, RW[1]), fov=40), post=SAD)
    begin(521)  # both his dignity and his life will be on the line.
    S("70_line", "wash", [SITTER("cry", faces=[(529, "worried")], up=True)], C((-5.0, 3.2, -0.6), RWT, (-5.4, 3.1, -1.0), RWT, fov=38), post=SAD)

    # --- 6. He changes: two, three years ------------------------------------------------------------------------------------
    begin(532)  # Then the next day, Rocky,
    S("71_dawn", "bedDawn", [A("rockyHome", 1.6, -9.6, 160, "sadDown")], C((-4, 5.6, 2), (4, 5.0, -11), (-3.2, 5.5, 0.8), (4, 5.0, -11), fov=42))
    begin(537)  # he realizes that staying silent and scared won't work anymore
    S("72_realize", "bedDawn", [A("rockyHome", 2, -9, 20, "sadDown", faces=[(544, "determined")])], C((3.0, 5.0, -5.0), (2, 4.7, -9), (2.9, 4.9, -5.4), (2, 4.7, -9), fov=38))
    begin(547)  # and he has to change himself.
    S("73_change", "bedDawn", [A("rockyHome", 2, -9, 20, "determined", clips=[("guard", AT(4))])], C((3.2, 1.6, -3.4), (2, 5.4, -9), (3.0, 1.8, -4.2), (2, 5.6, -9), fov=40),
      vfx=[SPEED(4, N(), 0.35)], sfx=[{"type": "riser_burst", "at": 0, "gain": -8}])
    begin(553)  # He leaves from there
    S("74_leaves", "gateDawn", [A("rockyHome", -6, 46, None, "determined", backpack="#2a3440", clips=[HELD("walk")], to=[-20, 46.2])], C((7, 5, 43.6), (-20, 4, 46.4), (3.6, 5, 43.8), (-24, 4, 46.4), fov=40))
    begin(557)  # and stays away for two, three years.
    n = N(); pg = [[0, "JAN", "2022"], [n // 6, "JUN", "2022"], [2 * n // 6, "DEC", "2022"], [3 * n // 6, "JUN", "2023"], [4 * n // 6, "DEC", "2023"], [5 * n // 6, "JUN", "2024"]]
    S("75_years", "roofDawn", [], C((-18.4, 7.2, -5.6), (-20, 6.4, -13.7), (-18.8, 7.0, -7.2), (-20, 6.4, -13.7), fov=36),
      vfx=[{"type": "calendar", "pos": [-20, 7.2, -13.6], "yaw": 0, "size": [2.6, 3.2], "pages": pg},
           {"type": "label", "text": "2 - 3 YEARS", "size": [7, 1.4], "pos": [-20, 4.6, -13.55], "color": "#ffffff", "outline": "#111111", "font": "bold"}],
      sfx=[{"type": "click", "at": p[0]} for p in pg[1:]])
    begin(564)  # During these two, three years, he does not back down.
    S("76_pushups", "roofDawn", [A("rockyTrain", 0, -4, 90, "grittedAngry", clips=[HELD("pushup")], rot=[{"f": 0, "v": [72, 0]}], pivotY=0, y=0.5)],
      C((3.2, 2.4, 3.8), (3.0, 1.2, -4), (3.0, 2.3, 3.0), (3.0, 1.2, -4), fov=40))
    begin(574)  # He works hard day
    S("77_day", "roofDay", [A("rockyTrain", 8, -2.6, 180, "grittedAngry", clips=[HELD("bagWork")])], C((14, 5.5, 4), (7, 4.6, -4), fov=40), sfx=[{"type": "punch", "at": 3, "gain": -10}, {"type": "punch", "at": 9, "gain": -10}])
    begin(578)  # and night,
    S("78_night", "roofNight", [A("rockyTrain", 0, 2, 0, "determined", clips=[HELD("skip")])], C((-4, 4.4, 11), (0, 3.6, 2), fov=40))
    begin(580)  # prepares his body and mind,
    S("79_mind", "roofDawn", [A("rockyTrain", 0, -26.6, 180, "happyArcs", clips=[HELD("heroStand")])], C((3, 3, -18.5), (-2, 6, -30), (2.6, 3.2, -19.6), (-2, 6, -30), fov=40))
    begin(585)  # wakes up early to cook simple, strong meals himself in the kitchen,
    S("80_cook", "kitchen", [A("rockyHome", -4, -8.8, 0, "determined", clips=[HELD("reachForward")])], C((1.6, 6.2, 4.4), (-4, 4.0, -7), (0.8, 6.0, 3.0), (-4, 4.0, -7), fov=40),
      vfx=[{"type": "props", "items": [dict(shape="box", pos=[-4, 3.45, -6.8], size=[2.6, 0.5, 1.8], color="#2a2a2e"), dict(shape="cyl", pos=[-4.4, 3.95, -6.8], size=[0.8, 0.22], color="#3a3a40"),
                                       dict(shape="cyl", pos=[-1.4, 3.45, -5.6], size=[0.6, 0.12], color="#f0ece4"), dict(shape="cyl", pos=[-1.4, 3.56, -5.6], size=[0.45, 0.1], color="#f0c030"),
                                       dict(shape="cyl", pos=[-6.8, 3.6, -5.8], size=[0.4, 0.5], color="#e8e4dc")]},
           {"type": "flame", "pos": [-4.4, 3.72, -6.8], "size": 0.35, "gain": 1.2}, {"type": "steam", "pos": [-4.4, 4.2, -6.8], "size": 1.4, "rise": 3, "count": 6, "spread": 0.6}],
      sfx=[{"type": "fire", "dur": "shot", "gain": -16}])
    begin(597)  # runs and practices
    S("81_run", "gateDawn", [A("rockyTrain", -34, 46, 90, "determined", clips=[HELD("runLeaning")], to=[-22, 46])], C((-26, 3.2, 38), (-28, 3.6, 46), (-18, 3.2, 38), (-20, 3.6, 46), fov=40), blur=True)
    begin(600)  # punch,
    S("82_punch", "roofDay", [A("rockyTrain", 8, -2.6, 180, "grittedAngry", clips=[HELD("guard"), ("punchR", AT(0))])], C((16.6, 4.2, -3.2), (8, 3.8, -4.2), fov=40, shake=IMPACT(5, 0.4)),
      vfx=[POW((8.2, 4.8, -5.0), 5, None, 2.4)], sfx=[{"type": "punch", "at": 5}], blur=True)
    begin(601)  # kick,
    S("83_kick", "roofDay", [A("rockyTrain", 8, -2.6, 180, "grittedAngry", clips=[("kickR", AT(0))])], C((-0.6, 3.6, -2.8), (8, 3.2, -4.4), fov=40, shake=IMPACT(5, 0.4)),
      vfx=[POW((8.0, 2.8, -5.4), 5, None, 1.6)], sfx=[{"type": "kick", "at": 5}], blur=True)
    begin(602)  # and fast-dodge non-stop.
    S("84_dodge", "roofDay", [A("rockyTrain", 8, -2.2, 180, "determined", clips=[HELD("guard"), ("dodgeBack", AT(2)), ("duck", AT(20)), ("dodgeBack", AT(38))])],
      C((-1.0, 4.4, 0.4), (8, 3.8, -3.2), fov=40), sfx=[{"type": "swing", "at": 2}, {"type": "swing", "at": 20}, {"type": "swing", "at": 38}], blur=True)
    begin(605)  # After falling and rising every single day,
    n = N(); f1 = 6; f2 = int(n * 0.45); f3 = int(n * 0.85)
    S("85_rain", "roofRain", [A("rockyTrain", 0, 0, 90, "grittedAngry", faces=[(AT(f1), "pain"), (AT(f2), "determined")], clips=[HELD("guard"), ("hitBack", AT(f1)), ("guard", AT(f3))],
                               air=[{"f": 0, "pos": [0, 0, 0]}, {"f": f1, "pos": [0, 0, 0]}, {"f": f1 + 8, "pos": [-1.2, -1.95, 0]}, {"f": f2, "pos": [-1.2, -1.95, 0]}, {"f": f3, "pos": [-1.0, 0, 0]}],
                               rot=[{"f": 0, "v": [0, 0]}, {"f": f1, "v": [0, 0]}, {"f": f1 + 8, "v": [-90, 0]}, {"f": f2, "v": [-90, 0]}, {"f": f3, "v": [0, 0]}])],
      C((1.2, 2.6, 9.6), (-0.8, 2.4, 0), (0.8, 3.2, 8.4), (-0.8, 3.6, 0), fov=40, shake=IMPACT(f1 + 8, 0.4)),
      vfx=[{"type": "rain", "centre": [0, 8, 2], "box": [40, 20, 30], "count": 900}, DUST((-1.4, 0.3, 0), f1 + 8, 12, 1.8)], sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -8}, {"type": "body_fall", "at": f1 + 8}])
    begin(612)  # over two, three years,
    n = N(); pg2 = [[0, "JUN", "2024"], [n // 3, "DEC", "2024"], [2 * n // 3, "JUN", "2025"]]
    S("86_years", "roofDawn", [], C((-18.6, 7.2, -6.6), (-20, 7.2, -13.7), (-19.0, 7.2, -8.0), (-20, 7.2, -13.7), fov=34),
      vfx=[{"type": "calendar", "pos": [-20, 7.2, -13.6], "yaw": 0, "size": [2.6, 3.2], "pages": pg2}], sfx=[{"type": "click", "at": p[0]} for p in pg2[1:]])
    begin(616)  # he comes back having made himself completely
    S("87_back", "roofDawn", [BIG(0, -22, None, "determined", clips=[HELD("walk")], to=[0, -10])], C((0.8, 1.4, 1.6), (0, 6.4, -12), (0.7, 1.5, 0.6), (0, 6.2, -12), fov=40),
      sfx=[{"type": "riser", "at": 0, "gain": -8}])
    begin(623)  # strong,
    S("88_strong", "roofDawn", [BIG(0, -8, 0, "determined", clips=[("heroStand", AT(0))])], C((1.2, 1.2, -2.2), (0, 6.0, -8), (1.0, 1.4, -2.8), (0, 6.2, -8), fov=40),
      vfx=[SPEED(0, N(), 0.5)], sfx=[{"type": "whoosh_short", "at": 0}])
    begin(624)  # fast,
    S("89_fast", "roofDawn", [BIG(0, -8, 0, "grittedAngry", clips=[HELD("guard"), ("punchR", AT(0))])], C((3.6, 5.2, -3.2), (0, 5.0, -8), fov=38, shake=IMPACT(5, 0.4)),
      vfx=[SPEED(0, N(), 0.7), POW((0.6, 5.2, -5.8), 5, None, 2.2)], sfx=[{"type": "whoosh_quick", "at": 0}, {"type": "punch", "at": 5, "gain": -4}], blur=True)
    begin(625)  # and fearless.
    S("90_fearless", "roofDawn", [BIG(0, -8, 0, "determined")], C((0.4, 5.4, -3.4), (0, 5.2, -8), (0.35, 5.35, -3.9), (0, 5.2, -8), fov=34), sfx=[{"type": "hit", "at": 0, "gain": -4}])

    # --- 7. College ------------------------------------------------------------------------------------------------------------
    begin(627)  # And then after two, three years, he goes to school.
    S("91_school", "gateDay", [BIG(0, 32, None, "coolSmirk", clips=[HELD("walk")], to=[0, 21])], C((2.4, 5.2, 42), (0, 6, 10), (1.6, 5.2, 36), (0, 6, 10), fov=42),
      crowds=[CROWD("school", [-12, -30, 12, 6], 20, 180, walk=0.4, walkDir=180)], sfx=[{"type": "transition", "at": 0, "gain": -4}])
    begin(637)  # I mean, he goes to college.
    S("92_college", "college", [BIG(0, 24, None, "coolSmirk", clips=[HELD("walk")], to=[0, 17])], C((-22, 16, 50), (0, 10, 0), (-15, 10, 41), (0, 9, 0), fov=44),
      crowds=[CROWD("college", [-22, -34, 22, 6], 34, 0, walk=0.4, bothWays=True)], sfx=[{"type": "whoosh_air", "at": 0}])
    begin(643)  # When he steps inside college,
    S("93_inside", "college", [BIG(0, 16, None, "coolSmirk", clips=[HELD("walk")], to=[0, 5.4]), A("cs1", -5.4, 2.4, 60, "shocked"), A("cs2", 5.2, 3.2, -60, "hollowShock")],
      C((1.6, 3.0, -2.6), (0, 5.4, 8), (1.4, 3.0, -2.0), (0, 5.6, 6), fov=42), crowds=[CROWD("college", [-24, -30, 24, -6], 24, 0, walk=0.3, bothWays=True)], sfx=[{"type": "whoosh_short", "at": 0, "gain": -6}])
    begin(648)  # his attitude, posture, and look seem completely different
    S("94_walk", "college", [BIG(0, 4, None, "coolSmirk", clips=[HELD("walk")], to=[0, -8])], C((1.8, 4.6, -6.0), (0, 4.4, 2.6), (1.8, 4.6, -16.0), (0, 4.4, -7.4), fov=40),
      crowds=[CROWD("college", [-24, -38, 24, -22], 24, 0, walk=0.3, bothWays=True)])
    begin(656)  # from before.
    S("95_before", "gate", [ROCKY(0, 15.8, None, "sadDown", clips=[HELD("walk"), HELD("headDown")], to=[0, 13])], C((2.6, 4.8, 10.8), (0, 4.0, 15.0), (2.4, 4.8, 10.6), (0, 4.0, 13.6), fov=40), post=FLASH,
      sfx=[{"type": "camera_shutter", "at": 0, "gain": -8}])
    STARE = [A("cs1", -6, -4, 80, "shocked"), A("cs2", -8.2, -2, 95, "hollowShock"), A("cs3", -7.2, -6.6, 70, "shocked", clips=[HELD("cower")]), A("cs4", -9.8, -4.6, 85, "nervous")]
    begin(658)  # Everyone is shocked seeing him
    S("96_shocked", "college", STARE, C((0.2, 4.8, -2.8), (-8, 4.4, -4.2), (0.2, 4.8, -4.6), (-8, 4.4, -4.6), fov=38))
    begin(663)  # thinking a new admission has come,
    S("97_whisper", "college", [A("cs6", 5, -6, -60, "bigHappy", clips=[HELD("whisper")]), A("cs7", 6.6, -4.8, -110, "dotSmile")], C((1.8, 5.0, -1.4), (5.8, 4.5, -5.6), fov=36))
    begin(669)  # but nobody knows that he is the same loser.
    S("98_loser", "gate", [A("rocky", -1, 14.6, 180, "cry", backpack=BAG, clips=[HELD("sprawl")], pivotY=0.6, rot=[{"f": 0, "v": [90, 0]}]),
                           A("yoyo", -1.2, 8.6, 0, "mockLaugh", clips=[HELD("pointLaugh")]), A("bully1", -3.8, 11.6, 60, "laugh", clips=[HELD("laughHard")]), A("bully3", 1.8, 11.4, -70, "mockLaugh", clips=[HELD("pointLaugh")])],
      C((6, 8, 21), (-1, 1.6, 12), (5, 8.4, 20), (-1, 1.6, 12), fov=40), post=FLASH)
    begin(678)  # In the class and around campus, everyone starts watching him closely,
    WATCH = [A("cs1", -12, -5.0, 20, "shocked"), A("cs2", -8, -5.2, 0, "hollowShock"), A("cs3", -4, 5.0, 180, "nervous", clips=[HELD("whisper")]), A("cs4", 0, 5.2, 190, "shocked"), A("cs5", 4, -5.0, -20, "worried")]
    S("99_ccorr", "ccorr", [BIG(-20, 0, None, "coolSmirk", clips=[HELD("walk")], to=[-8, 0])] + WATCH, C((-27, 4.4, 2), (-10, 4.6, 0), (-15.5, 4.4, 2), (2, 4.6, 0), fov=42))
    begin(689)  # wondering who this new guy is walking with so much confidence.
    S("100_front", "ccorr", [BIG(-16, 0, None, "coolSmirk", clips=[HELD("walk")], to=[-6, 0])] + [A(a["character"], a["pos"][0] - 12, a["pos"][1], a["yaw"], "nervous", clips=[HELD("whisper")]) for a in WATCH],
      C((4, 5.0, 1.2), (-12, 4.8, 0), (0.6, 5.0, 1.2), (-8, 4.8, 0), fov=40))
    # the college classroom: Rocky on the aisle end of a bench, turned to the aisle; the back row is gone (open floor behind)
    BX, BZ = seat(1, 2, 1)
    ROCK_SIT = lambda face="coolSmirk", yaw=90, **kw: BIG(BX, BZ, yaw, face, clips=(HELD("sit"),) + tuple(kw.pop("clips", ())), y=SIT, **kw)
    CSEATED = [SEATED("cs6", 0, 0, 1, yaw=20), SEATED("cs7", 1, 0, 0, yaw=10), SEATED("cs8", 1, 1, 1, yaw=30), SEATED("cs9", 2, 1, 0, yaw=-40), SEATED("cs10", 2, 0, 1, yaw=-20),
               SEATED("girl1", 0, 1, 0, yaw=50), SEATED("boy1", 2, 2, 1, yaw=-90)]
    GATHER = {"cs1": (6.0, 8.6, -108), "cs2": (6.2, 4.8, -64), "cs3": (4.0, 11.6, -151), "cs4": (7.8, 7.0, -89), "cs5": (0.0, 11.2, 160)}
    FROM = {"cs1": (7, 1), "cs2": (6.6, -2), "cs3": (9, 14), "cs4": (11, 12.4), "cs5": (-5, 13.5)}
    begin(700)  # And the teacher says, I mean, they all come close.
    S("101_gather", "cclass", [ROCK_SIT("coolSmirk", 180), A("professor", 5, -12.4, 10, "neutralTalk", talk=[701, 703], y=0.8)] + CSEATED +
      [A(c, *FROM[c], None, "nervous", clips=[HELD("walk")], to=list(GATHER[c][:2])) for c in GATHER],
      C((14, 9, -6), (3, 3.4, 7.4), (12.6, 8.4, -4.6), (3, 3.4, 7.4), fov=42))
    GATHERED = lambda face="shocked", talker=None: [A(c, GATHER[c][0], GATHER[c][1], GATHER[c][2], face if c != talker else "neutralTalk", **({"talk": True} if c == talker else {})) for c in GATHER]
    begin(710)  # Hey, who are you?
    S("102_who", "cclass", [ROCK_SIT()] + GATHERED("nervous", "cs1") + CSEATED, C((-0.4, 6.8, 3.6), (6.0, 4.9, 8.6), (-0.1, 6.7, 3.9), (6.0, 4.9, 8.6), fov=38))
    begin(714)  # Is it your new admission?
    S("103_admission", "cclass", [ROCK_SIT()] + GATHERED("dotSmile", "cs2") + CSEATED, C((2.4, 5.8, 3.0), (6.2, 4.8, 4.8), (2.7, 5.75, 3.2), (6.2, 4.8, 4.8), fov=38))
    begin(719)  # The others nearby also step closer and stare at him in surprise.
    S("104_stare", "cclass", [ROCK_SIT()] + [A(c, GATHER[c][0] + 0.8, GATHER[c][1] + 0.6, GATHER[c][2], "hollowShock", clips=[HELD("walk")], to=[GATHER[c][0], GATHER[c][1]]) for c in GATHER] + CSEATED,
      C((-6, 10, 12.4), (3.4, 3, 7.4), (-4.6, 10.4, 13.4), (3.4, 3, 7.4), fov=40))
    begin(731)  # And then he says in a calm voice,
    S("105_calm", "cclass", [ROCK_SIT("deadpan")] + GATHERED() + CSEATED, C((5.0, 5.7, 6.8), (BX, 5.4, BZ), (4.7, 5.7, 6.85), (BX, 5.4, BZ), fov=38))
    begin(739)  # I am Rocky.
    S("106_iam", "cclass", [ROCK_SIT("coolSmirk", talk=True)] + GATHERED() + CSEATED, C((5.8, 5.6, 6.8), (BX, 5.5, BZ), (5.3, 5.6, 6.9), (BX, 5.5, BZ), fov=36), sfx=[{"type": "hit", "word": 741, "gain": -4}])
    begin(742)  # And everyone is shocked hearing this.
    S("107_gasp", "cclass", [ROCK_SIT()] + GATHERED("hollowShock") + CSEATED, C((-1.4, 7.0, 3.4), (6.2, 4.6, 8.2), (-1.2, 6.9, 3.8), (6.2, 4.6, 8.2), fov=40), sfx=[{"type": "whoosh_short", "at": 0, "gain": -6}])
    begin(748)  # Nobody can believe it's the same old weak Rocky.
    S("108_old", "class", [SEATED("rocky", 1, 1, 0, face="sadDown", clips=[HELD("headDown")], backpack=BAG)] + LAUGH, C((0, 6.2, -14.4), (0, 3.6, 4), (0, 6.0, -12.6), (0, 3.6, 4), fov=44), post=FLASH)

    # --- 8. Yo Yo comes back, and the fight -------------------------------------------------------------------------------------
    YX, YZ = 4.4, 9.2                       # where Yo Yo stands over seated Rocky
    THUGS = lambda face="mockLaugh", clip="laughHard": [A("thug1", 7.0, 5.8, -110, face, clips=[HELD(clip)]), A("thug2", 7.6, 9.4, -90, face, clips=[HELD("armsCrossed")]),
                                                         A("thug3", 6.0, 12.0, -130, face, clips=[HELD(clip)]), A("thug4", 9.0, 12.6, -110, face, clips=[HELD("handsHips")]), A("thug5", 2.6, 12.4, -160, face, clips=[HELD("armsCrossed")])]
    begin(757)  # And then the one who was bullying him comes,
    S("109_door", "cclass", [A("yoyoCollege", 20.4, -10.4, None, "smug", clips=[HELD("walk")], to=[12, -9.4]), A("thug1", 22.6, -10.4, None, "evilGrin", clips=[HELD("walk")], to=[15.0, -8.0]),
                             A("thug2", 23.4, -12.0, None, "smug", clips=[HELD("walk")], to=[16.2, -9.6])] + CSEATED,
      C((4, 6.4, -2), (16, 5, -10.6), (5, 6.2, -2.6), (13.6, 5, -9.8), fov=40), sfx=[{"type": "riser_fear", "at": 0, "gain": -10}])
    begin(766)  # Yo Yo,
    S("110_yoyo", "cclass", [A("yoyoCollege", 12, -9.4, -42, "smug")], C((8.4, 4.6, -5.4), (12, 5.0, -9.4), (9.0, 4.6, -6.0), (12, 5.0, -9.4), fov=36), sfx=[{"type": "bell_pop", "at": 0, "gain": -6}])
    begin(768)  # showing that same old arrogance and attitude.
    S("111_swagger", "cclass", [A("yoyoCollege", 6, -6, None, "smug", clips=[HELD("walk")], to=[YX + 0.4, YZ - 1.2]), A("thug1", 7.8, -9, None, "evilGrin", clips=[HELD("walk")], to=[7.0, 4.6]),
                                A("thug2", 4.4, -9.4, None, "smug", clips=[HELD("walk")], to=[6.0, 3.6]), A("thug3", 6.6, -10.4, None, "evilGrin", clips=[HELD("walk")], to=[6.8, 1.0])] + CSEATED,
      C((5.8, 1.6, 10.4), (6, 5.6, -2), (5.6, 1.7, 9.6), (5.6, 5.6, 2), fov=42))
    YOYO = lambda face="mockLaugh", clips=(), **kw: A("yoyoCollege", YX, YZ, -126, face, clips=clips, **kw)
    begin(775)  # He steps forward and says, oh, you came?
    S("112_youcame", "cclass", [ROCK_SIT("deadpan", 90), YOYO("mockLaugh", [HELD("handsHips")], talk=[779, 782])] + THUGS() + CSEATED,
      C((-0.2, 7.0, 2.8), (YX, 5.0, YZ), (0.1, 6.9, 3.2), (YX, 5.0, YZ), fov=38))
    begin(783)  # Where were you for two, three years?
    S("113_where", "cclass", [ROCK_SIT("deadpan", 90), YOYO("angryTalk", [HELD("armsCrossed")], talk=True)] + THUGS() + CSEATED,
      C((4.0, 5.4, 3.6), (YX, 5.2, YZ), (4.0, 5.4, 4.0), (YX, 5.2, YZ), fov=38))
    begin(790)  # Now go and get me a coffee.
    S("114_coffee", "cclass", [ROCK_SIT("deadpan", 90), YOYO("evilGrin", [HELD("pointLaugh")], talk=True)] + THUGS("laugh") + CSEATED,
      C((0.0, 4.6, 10.4), (YX, 5.6, YZ), (0.3, 4.6, 10.3), (YX, 5.6, YZ), fov=40), sfx=[{"type": "crowd_cheer", "dur": "shot", "gain": -18}])
    begin(797)  # He thinks Rocky is still as scared and submissive as before,
    S("115_thinks", "cclass", [ROCK_SIT("deadpan", 90), YOYO("mockLaugh", [HELD("laughHard")])] + THUGS("laugh") + CSEATED, C((-8.0, 6.6, 12.8), (3.4, 4.6, 8.4), (-7.4, 6.5, 12.6), (3.4, 4.6, 8.4), fov=38))
    begin(808)  # but this time the story has changed.
    S("116_eyes", "cclass", [ROCK_SIT("determined", 90)] + CSEATED, C((BX + 2.6, 5.6, BZ), (BX, 5.55, BZ), (BX + 1.9, 5.56, BZ), (BX, 5.55, BZ), fov=30),
      sfx=[{"type": "riser", "at": 0, "lead": 0, "gain": -6}])
    begin(815)  # Rocky calmly gets up from his place
    up = 16
    S("117_getsup", "cclass", [BIG(BX + 0.3, BZ + 0.3, 90, "determined", clips=[HELD("sit"), ("heroStand", AT(4))], air=[{"f": 0, "pos": [BX + 0.3, SIT, BZ + 0.3]}, {"f": 4, "pos": [BX + 0.3, SIT, BZ + 0.3]}, {"f": up, "pos": [BX + 0.6, 0, BZ + 1.6]}]),
                               YOYO("mockLaugh", [HELD("handsHips")], faces=[(AT(up), "nervous")])] + THUGS("mockLaugh") + CSEATED,
      C((5.8, 6.4, 2.2), (2.0, 5.0, 8.6), (5.6, 6.2, 2.6), (2.0, 5.6, 8.6), fov=42), sfx=[{"type": "whoosh_short", "at": 4, "gain": -8}])
    # the punch: Rocky faces +X at (2.4, 9.2), Yo Yo faces him from (5.2, 9.2)
    PX, PZ = 2.4, 9.2
    begin(822)  # and knocks him out with a single punch.
    k = max(0, LOC(829) - 5); hit = k + 5
    S("118_punch", "cclass", [BIG(PX, PZ, 90, "determined", clips=[HELD("guard"), ("punchR", AT(k))], faces=[(AT(hit), "grittedAngry")]),
                              A("yoyoCollege", PX + 2.9, PZ, -90, "mockLaugh", faces=[(AT(hit), "ko")], clips=[("hitBack", AT(hit))], **fall_back(hit, 12, PX + 2.9, PZ, 3.2, 0, -90))] + THUGS("shocked", "armsCrossed")[2:] + CSEATED,
      C((PX + 1.6, 4.4, PZ - 7.2), (PX + 1.8, 4.2, PZ), fov=40, shake=IMPACT(hit, 0.9)), vfx=[POW((PX + 2.6, 5.2, PZ), hit, "POW!", 3.6), SPEED(hit - 3, hit + 8, 0.7)],
      sfx=[{"type": "swing", "at": k}, {"type": "punch", "at": hit, "gain": 2}, {"type": "hit", "at": hit}, {"type": "body_fall", "at": hit + 12}], blur=True)
    YDOWN = lambda face="ko": lying(PX + 6.1, PZ, -90, face, ch="yoyoCollege")
    begin(830)  # With one heavy punch, Yo Yo drops straight to the floor
    d = LOC(836)
    S("119_drops", "cclass", [BIG(PX, PZ, 90, "grittedAngry", clips=[HELD("guard")]), A("yoyoCollege", PX + 2.9, PZ, -90, "ko", clips=[("hitBack", AT(0))], **fall_back(max(2, d - 12), 12, PX + 2.9, PZ, 3.2, 0, -90))] + CSEATED,
      C((PX + 5.0, 2.6, PZ + 6.6), (PX + 4.8, 2.0, PZ), (PX + 5.2, 2.4, PZ + 6.0), (PX + 5.2, 1.4, PZ), fov=42, shake=IMPACT(d, 0.6)), vfx=[DUST((PX + 6.1, 0.3, PZ), d, 18, 2.8)],
      sfx=[{"type": "body_fall", "word": 836, "gain": 2}])
    begin(841)  # and passes out.
    S("120_out", "cclass", [YDOWN()], C((PX + 6.4, 9.0, PZ + 1.2), (PX + 6.2, 0.4, PZ), (PX + 6.3, 7.6, PZ + 1.0), (PX + 6.2, 0.4, PZ), fov=38), sfx=[{"type": "pop_soft", "at": 4, "gain": -6}])
    SHOCKED = [SEATED(a["character"], *[(0, 0, 1), (1, 0, 0), (1, 1, 1), (2, 1, 0), (2, 0, 1), (0, 1, 0), (2, 2, 1)][i], yaw=[20, 10, 30, -40, -20, 50, -90][i], face="hollowShock",
                      clips=[HELD("cower")] if i % 3 == 0 else ()) for i, a in enumerate(CSEATED)]
    WALLED = [A("cs1", -12, 13.6, 140, "shocked", clips=[HELD("cower")]), A("cs2", -15, 9.2, 110, "hollowShock"), A("cs3", 16.6, 11.6, -120, "shocked"), A("cs4", 12.6, 14.6, -150, "nervous", clips=[HELD("cower")]), A("cs5", -8.8, 15.4, 160, "shocked")]
    begin(844)  # Seeing all this, everyone is shocked
    S("121_everyone", "cclass", SHOCKED + WALLED + [BIG(PX, PZ, 90, "determined"), YDOWN()], C((2, 7.6, -14), (2, 3.6, 6), (2, 7.4, -12.6), (2, 3.6, 6), fov=44))
    begin(850)  # and dead silence falls over the whole place.
    S("122_silence", "cclass", SHOCKED + [BIG(PX, PZ, 90, "determined"), YDOWN()], C((-13, 9.6, -10), (-13, 9.8, -16.8), (-13, 9.4, -11.6), (-13, 9.8, -16.8), fov=34),
      sfx=[{"type": "clock_tick", "dur": "shot", "gain": -2}])
    begin(858)  # Then Yo Yo's friends come angrily to beat Rocky.
    S("123_angry", "cclass", [A("thug1", 10.5, 12.6, -120, "furious", clips=[HELD("guard")]), A("thug2", 8.6, 14.6, -140, "grittedAngry", clips=[HELD("guard")]), A("thug3", 12.6, 15.0, -130, "furious", clips=[HELD("armsCrossed")]),
                              A("thug4", 6.6, 15.6, -160, "furious", clips=[HELD("guard")]), A("thug5", 14.6, 12.8, -110, "grittedAngry", clips=[HELD("handsHips")]), YDOWN()],
      C((3.4, 2.6, 7.6), (10.4, 5.0, 13.6), (3.8, 2.7, 8.0), (10.4, 5.2, 13.6), fov=40), sfx=[{"type": "riser_fear", "at": 0, "gain": -8}])
    begin(867)  # They all try to rush at Rocky together,
    S("124_rush", "cclass", [BIG(PX, PZ, 60, "determined", clips=[HELD("guard")])] + [A(c, x0, z0, None, "furious", clips=[HELD("runLeaning")], to=[x1, z1]) for c, x0, z0, x1, z1 in
                            (("thug1", 12, 13, 6.6, 11.4), ("thug2", 10, 16, 5.0, 13.0), ("thug3", 15, 14.4, 8.4, 12.6), ("thug4", -9, 12.0, -1.6, 10.4), ("thug5", 16, 10.6, 9.6, 10.4))] + [YDOWN()],
      C((-13.0, 6.0, 14.0), (6.0, 4.0, 11.4), (-11.6, 5.9, 13.7), (5.4, 4.0, 11.0), fov=44), vfx=[SPEED(0, N(), 0.45)], blur=True)
    begin(875)  # but Rocky beats them all down one by one.
    S("125_guard", "cclass", [BIG(PX, PZ, 60, "grittedAngry", clips=[HELD("guard")])], C((9.4, 3.6, 15.6), (PX, 4.0, PZ), (9.0, 3.6, 15.4), (PX, 4.0, PZ), fov=40), sfx=[{"type": "whoosh_short", "at": 0, "gain": -6}])
    # the fight: Rocky turns from one to the next
    RX2, RZ2 = 2.2, 9.6
    begin(884)  # He gives a kick to the first one,
    k = max(0, LOC(887) - 5); hit = k + 5
    S("126_kick", "cclass", [BIG(RX2, RZ2, 0, "grittedAngry", clips=[HELD("guard"), ("kickR", AT(k))]),
                             A("thug1", RX2, RZ2 + 6.4, 180, "furious", faces=[(AT(hit), "pain")], clips=[HELD("runLeaning"), ("hitBack", AT(hit))],
                               air=[{"f": 0, "pos": [RX2, 0, RZ2 + 6.4]}, {"f": hit, "pos": [RX2, 0, RZ2 + 3.0]}, {"f": hit + 6, "pos": [RX2 + 0.2, 1.4, RZ2 + 3.6]}, {"f": hit + 13, "pos": [RX2 + 0.3, -1.95, RZ2 + 4.0]}],
                               rot=[{"f": 0, "v": [0, 0]}, {"f": hit, "v": [0, 0]}, {"f": hit + 13, "v": [-90, 0]}]), YDOWN()],
      C((RX2 - 11.2, 4.4, RZ2 + 2.4), (RX2, 3.4, RZ2 + 1.8), fov=40, shake=IMPACT(hit, 0.8)), vfx=[POW((RX2, 3.4, RZ2 + 2.4), hit, "WHAM!", 3.2), DUST((RX2 + 0.3, 0.3, RZ2 + 4.0), hit + 13, 14, 2.2)],
      sfx=[{"type": "kick", "at": hit, "gain": 2}, {"type": "body_fall", "at": hit + 13}], blur=True)
    begin(892)  # gives a punch to the second one.
    k = max(0, LOC(894) - 5); hit = k + 5
    S("127_punch2", "cclass", [BIG(RX2, RZ2, -90, "grittedAngry", clips=[HELD("guard"), ("punchR", AT(k))]),
                               A("thug2", RX2 - 6.0, RZ2, 90, "furious", faces=[(AT(hit), "ko")], clips=[HELD("runLeaning"), ("hitBack", AT(hit))],
                                 air=[{"f": 0, "pos": [RX2 - 6.0, 0, RZ2]}, {"f": hit, "pos": [RX2 - 2.9, 0, RZ2]}, {"f": hit + 6, "pos": [RX2 - 4.6, 1.2, RZ2]}, {"f": hit + 13, "pos": [RX2 - 6.6, -1.95, RZ2]}],
                                 rot=[{"f": 0, "v": [0, 0]}, {"f": hit, "v": [0, 0]}, {"f": hit + 13, "v": [-90, 0]}]), lying(RX2 + 0.3, RZ2 + 4.0, 180, ch="thug1"), YDOWN()],
      C((-12.6, 5.0, 12.2), (0.2, 3.6, 9.8), fov=36, shake=IMPACT(hit, 0.8)), vfx=[POW((RX2 - 2.6, 5.0, RZ2), hit, "POW!", 3.2)],
      sfx=[{"type": "punch", "at": hit, "gain": 2}, {"type": "body_fall", "at": hit + 13}], blur=True)
    T3X, T3Z = RX2 + 2.5, RZ2 + 2.0
    begin(899)  # And the third one goes to hit him,
    k = max(0, LOC(905) - 5)
    S("128_third", "cclass", [BIG(RX2, RZ2, 52, "determined", clips=[HELD("guard")]),
                              A("thug3", T3X + 3, T3Z + 2.4, None, "furious", clips=[HELD("runLeaning"), ("punchR", AT(k))], path=[{"f": 0, "pos": [T3X + 3, T3Z + 2.4]}, {"f": k, "pos": [T3X, T3Z]}], yaw=-128),
                              lying(RX2 + 0.3, RZ2 + 4.0, 180, ch="thug1"), lying(RX2 - 6.6, RZ2, 90, ch="thug2"), YDOWN()],
      C((16.4, 5.0, 8.4), (3.4, 4.2, 10.6), (15.4, 5.0, 8.6), (3.4, 4.2, 10.6), fov=36), sfx=[{"type": "swing", "at": k + 3}], blur=True)
    begin(907)  # but he dodges quickly
    S("129_dodge", "cclass", [BIG(RX2, RZ2, 52, "determined", clips=[HELD("guard"), ("dodgeBack", AT(0))]), A("thug3", T3X, T3Z, -128, "shocked", clips=[("punchR", AT(-5))])],
      C((14.0, 4.8, 8.6), (3.2, 4.2, 10.4), fov=36), vfx=[SPEED(0, 8, 0.5)], sfx=[{"type": "whoosh_quick", "at": 0}], blur=True)
    begin(911)  # and beats him down too.
    k = max(0, LOC(912) - 6); hit = k + 6
    S("130_upper", "cclass", [BIG(RX2, RZ2, 52, "grittedAngry", clips=[HELD("guard"), ("uppercut", AT(k))]),
                              A("thug3", T3X, T3Z, -128, "pain", faces=[(AT(hit), "ko")], clips=[("hitBack", AT(hit))],
                                air=[{"f": 0, "pos": [T3X, 0, T3Z]}, {"f": hit, "pos": [T3X, 0, T3Z]}] + hop((T3X, 0, T3Z), (T3X + 3.0, -1.95, T3Z + 2.4), hit, hit + 16, 3.4)[1:],
                                rot=[{"f": 0, "v": [0, 0]}, {"f": hit, "v": [0, 0]}, {"f": hit + 16, "v": [-90, 0]}]), lying(RX2 + 0.3, RZ2 + 4.0, 180, ch="thug1"), lying(RX2 - 6.6, RZ2, 90, ch="thug2"), YDOWN()],
      C((14.6, 2.2, 8.4), (4.0, 5.0, 11.0), fov=40, shake=IMPACT(hit, 0.9)), vfx=[POW((T3X - 0.4, 5.4, T3Z - 0.2), hit, "BAM!", 3.4)],
      sfx=[{"type": "punch", "at": hit, "gain": 2}, {"type": "body_fall", "at": hit + 16}], blur=True)
    DOWN3 = [lying(RX2 + 0.3, RZ2 + 4.0, 180, ch="thug1"), lying(RX2 - 6.6, RZ2, 90, ch="thug2"), lying(T3X + 3.0, T3Z + 2.4, -128, ch="thug3"), YDOWN()]
    GL, GR = RX2 - 2.4, RX2 + 2.4
    begin(916)  # And two come from the sides to grab Rocky.
    S("131_grab", "cclass", [BIG(RX2, RZ2, 180, "determined", clips=[HELD("armsSide")]),
                             A("thug4", GL - 3.6, RZ2 + 3.2, None, "furious", clips=[HELD("runLeaning"), ("reachForward", AT(N() // 2))], path=[{"f": 0, "pos": [GL - 3.6, RZ2 + 3.2]}, {"u": 0.55, "pos": [GL, RZ2]}], yaw=90),
                             A("thug5", GR + 2.6, RZ2 - 3.0, None, "furious", clips=[HELD("runLeaning"), ("reachForward", AT(N() // 2))], path=[{"f": 0, "pos": [GR + 2.6, RZ2 - 3.0]}, {"u": 0.55, "pos": [GR, RZ2]}], yaw=-90)] + DOWN3,
      C((RX2, 5.0, RZ2 - 9.6), (RX2, 4.4, RZ2), (RX2, 5.0, RZ2 - 8.4), (RX2, 4.4, RZ2), fov=42))
    begin(925)  # And Rocky picks both of them up with both hands
    lift = max(2, LOC(927)); top = lift + 5
    held = lambda ch, x, yaw, sx: A(ch, x, RZ2, yaw, "scream", clips=[HELD("reachForward"), ("flail", AT(top))],
                                    air=[{"f": 0, "pos": [x, 0, RZ2]}, {"f": lift, "pos": [x, 0, RZ2]}, {"f": top, "pos": [RX2 + sx * 2.9, 2.4, RZ2]}])
    S("132_lift", "cclass", [BIG(RX2, RZ2, 180, "grittedAngry", clips=[HELD("armsSide"), ("liftBoth", AT(lift))]), held("thug4", GL, 90, -1), held("thug5", GR, -90, 1)] + DOWN3,
      C((5.8, 6.2, 1.4), (RX2, 5.0, RZ2), (5.6, 6.1, 2.0), (RX2, 5.2, RZ2), fov=46, shake=IMPACT(top, 0.4)), sfx=[{"type": "whoosh_air", "at": lift}])
    begin(935)  # and throws them.
    k = max(0, LOC(936) - 5); rel = k + 5
    flung = lambda ch, sx, yaw, land: A(ch, RX2 + sx * 2.9, RZ2, yaw, "scream", clips=[HELD("flail")],
                                        air=[{"f": 0, "pos": [RX2 + sx * 2.9, 2.4, RZ2]}, {"f": rel, "pos": [RX2 + sx * 2.9, 2.4, RZ2]}] + hop((RX2 + sx * 2.9, 2.4, RZ2), land, rel, rel + 16, 3.0)[1:],
                                        rot=[{"f": 0, "v": [0, 0]}, {"f": rel, "v": [0, 0]}, {"f": rel + 16, "v": [90, 0]}])
    S("133_throw", "cclass", [BIG(RX2, RZ2, 180, "grittedAngry", clips=[("liftBoth", AT(-10)), ("throwBoth", AT(k))]), flung("thug4", -1, 90, (-6, -1.95, 3.4)), flung("thug5", 1, -90, (6, -1.95, 3.2))] + DOWN3 + SHOCKED[:3],
      C((RX2, 6.8, RZ2 - 14), (RX2, 3.4, RZ2 - 2), (RX2, 7.2, RZ2 - 15.4), (RX2, 3.2, RZ2 - 3), fov=46, shake=IMPACT(rel + 16, 0.8)),
      vfx=[DUST((-6, 0.4, 3.4), rel + 16, 16, 2.6), DUST((6, 0.4, 3.2), rel + 16, 16, 2.6), POW((-6, 2.6, 3.4), rel + 16, None, 2.6), POW((6, 2.6, 3.2), rel + 17, None, 2.6), SPEED(rel - 2, rel + 10, 0.5)],
      sfx=[{"type": "swing", "at": rel}, {"type": "body_fall", "at": rel + 16, "gain": 2}, {"type": "body_fall", "at": rel + 18}], blur=True)
    ALLDOWN = DOWN3 + [lying(-6, 3.4, 90, up=False, ch="thug4"), lying(6, 3.2, -90, up=False, ch="thug5")]
    begin(938)  # Seeing all this in school and college, everyone gets scared.
    S("134_scared", "cclass", [SEATED(a["character"], *[(0, 0, 1), (1, 0, 0), (1, 1, 1), (2, 1, 0), (2, 0, 1), (0, 1, 0), (2, 2, 1)][i], yaw=[20, 10, 30, -40, -20, 50, -90][i], face="scream" if i % 2 else "hollowShock",
                                       clips=[HELD("cower")]) for i, a in enumerate(CSEATED)] + WALLED,
      C((-2, 6.4, -14.6), (2, 3.6, 4), (-1, 6.2, -13.2), (2, 3.6, 4), fov=46), sfx=[{"type": "crowd_panic", "dur": "shot", "gain": -14}])
    begin(948)  # Everyone only says, hey, what is this?
    S("135_what", "cclass", [A(c, x, z, yw, "shocked", clips=[HELD("whisper")] if i % 2 else (), talk=[951, 954] if i == 0 else None) for i, (c, x, z, yw) in
                             enumerate((("cs1", -12, 13.6, 140), ("cs5", -9.4, 15.0, 120), ("cs2", -14.6, 10.6, 100)))] + ALLDOWN,
      C((-7.4, 5.4, 9.6), (-12, 4.8, 13.4), (-7.8, 5.3, 10.0), (-12, 4.8, 13.4), fov=38))
    begin(955)  # He is no longer the old Rocky.
    S("136_hero", "cclass", [BIG(RX2, RZ2, 180, "coolSmirk", clips=[("heroStand", AT(0))])] + ALLDOWN,
      C((4.0, 8.4, 0.6), (RX2, 4.8, RZ2), (3.4, 7.4, 2.8), (RX2, 5.0, RZ2), fov=40),
      vfx=[{"type": "fade", "color": "#000000", "keys": [{"f": N() - 22, "v": 0}, {"f": N() - 2, "v": 1}]}], sfx=[{"type": "riser_burst", "at": 0, "gain": -8}])

# two passes: the first finds every shot's cue, the second knows where each shot ends
story(); CUES[:] = [s["cue"] for s in shots]; NEXT.update({c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}); shots.clear()
story()
# drop actors' None-valued keys (talk=None and the like)
for s in shots:
    s["actors"] = [{k: v for k, v in a.items() if v is not None} for a in s["actors"]]
story_json = {"audio": "audio/rocky.wav", "width": 1920, "height": 1080, "names": ["Rocky", "Rocky's", "Yo", "Yo's"], "sfx": ["POW!", "BAM!"], "endHoldFrames": 45, "shots": shots}
json.dump(story_json, open(os.path.join(HERE, "story.json"), "w"), indent=1)
lens = [(s["id"], ((fr(NEXT[s["cue"]]) if NEXT[s["cue"]] is not None else END) - fr(s["cue"])) / 30) for s in shots]
print(f"{len(shots)} shots; shortest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: x[1])[:8]))
