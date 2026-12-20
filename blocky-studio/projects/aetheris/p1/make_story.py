"""Writes story.json for "Aetheris", Episode One, Part 1 (0 - 263.5 s; 16:9, 1920x1080). One shot per sentence or beat.
usage: .venv/bin/python projects/aetheris/p1/make_story.py   (run from the studio folder)
Layout facts mirror src/engine/sets/aetherisSets.ts:
  skyCity     marble platform r 16 at the origin, balustrade on the -Z half, the Spire far off at (0, -60, -520), cloud sea at y -40
  spireArena  Monolith at the origin on a square plinth (top y 0.5, faces 5.8 from the centre); floor r 36; gates at z 35.2 (hinges x +-7);
              stands from r 36 (tiers 3 deep, 1.6 high) with a gap of +-12 deg at +Z; the Arbiter's balcony floor y 11, front rail z -35.5
  underSilt   street x -9..9 from z +30 to -100; crates at (-6.6, 10), cart at (3.6, 8), ore at x 5.6-7.8 z 4-7, gears on the walls, the pit at z -72
Yaw 0 faces +Z; yaw = atan2(dx, dz) in degrees."""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
def tsec(c): return c if isinstance(c, float) else W[c]["t"]
fr = lambda c: round(tsec(c) * 30)
END = round(WJ["speech_end"] * 30) + 24
shots, CUR, CUES, NEXT = [], {}, [], {}

# ---------------------------------------------------------------- scenes
SH = lambda f, e: {"focus": list(f), "extent": e}
RED = "#ff3040"
SCENES = {
    "skyWide":    dict(set="skyCity", look="AETHER_DAWN", setParams={"platform": False}),
    "skyWideDay": dict(set="skyCity", look="AETHER_DAY", setParams={"platform": False}),
    "sky":        dict(set="skyCity", look="AETHER_DAY", shadow=SH((0, 0, 0), 22)),
    "skyDawn":    dict(set="skyCity", look="AETHER_DAWN", shadow=SH((0, 0, 0), 22)),
    "skyStorm":   dict(set="skyCity", look="RAIN_OVERCAST", setParams={"fliers": 0}, shadow=SH((0, 0, 0), 22)),
    "arena":      dict(set="spireArena", look="AETHER_DAY", shadow=SH((0, 0, 10), 40)),
    "arenaEmpty": dict(set="spireArena", look="AETHER_DAWN", shadow=SH((0, 0, 10), 40)),
    "arenaNight": dict(set="spireArena", look="SILT_NIGHT", setParams={"glow": 0.22}, shadow=SH((0, 0, 6), 30)),
    "arenaRed":   dict(set="spireArena", look="AETHER_DAY", setParams={"glowColor": RED, "glow": 1.0}, shadow=SH((0, 0, 10), 40)),
    "silt":       dict(set="underSilt", look="SILT_GLOOM", shadow=SH((0, 0, 6), 26)),
    "siltNight":  dict(set="underSilt", look="SILT_NIGHT", shadow=SH((0, 0, 6), 26)),
}

# ---------------------------------------------------------------- helpers
def A(ch, x, z, yaw0=0, face="aCalm", faces=(), clips=(), **kw):
    yaw = kw.pop("yaw", yaw0)
    a = {"character": ch, "pos": [x, z], **({} if yaw is None else {"yaw": yaw}),
         "faces": [{"f": 0, "v": face}] + [({"word": w, "v": v} if w >= 0 else {"f": -w - 1000, "v": v}) for w, v in faces]}
    if clips: a["clips"] = [({"clip": c, "word": w} if w >= 0 else {"clip": c, "at": -w - 1000}) for c, w in clips]
    a.update(kw); return a
AT = lambda f: -1000 - f
HELD = lambda clip: (clip, AT(-10))
def yaw_to(x, z, tx, tz): return round(math.degrees(math.atan2(tx - x, tz - z)), 1)
def KAI(x, z, yaw=180, face="aCalm", **kw): return A("kai", x, z, yaw, face, **kw)
NOWINGS = [{"f": 0, "v": -1}]

def C(p0, t0, p1=None, t1=None, fov=40, shake=None, ease="smooth", push=0.07):
    if p1 is None: p1 = [p0[i] + (t0[i] - p0[i]) * push for i in range(3)]
    c = {"fov": fov, "keys": [{"u": 0, "pos": list(p0), "target": list(t0)}, {"u": 1, "pos": list(p1), "target": list(t1 or t0), "ease": ease}]}
    if shake: c["shake"] = shake
    return c
def TK(keys, fov=40, shake=None):
    c = {"fov": fov, "keys": [{"f": k[0], "pos": list(k[1]), "target": list(k[2]), **({"ease": k[3] if len(k) > 3 else "smooth"} if i else {})} for i, k in enumerate(keys)]}
    if shake: c["shake"] = shake
    return c
IMPACT = lambda f=0, a=0.6: [{"f0": f, "f1": f + 10, "ampDeg": [a, a], "mode": "alt", "decay": 0.72}]
RUMBLE = lambda f=0, n=30, a=0.5: [{"f0": f, "f1": f + n, "ampDeg": [0.05, a], "mode": "alt", "bursts": 2}]
BURST = lambda pos, f, size=3.2, color="#fff2a0": {"type": "impact", "pos": list(pos), "start": f, "size": size, "color": color}
DUST = lambda pos, f=0, n=14, size=2.2: {"type": "dustBurst", "pos": list(pos), "start": f, "count": n, "size": size}
def FLASH(f, color="#ffffff", peak=0.85, n=6): return {"type": "fade", "color": color, "keys": [{"f": max(0, f - 1), "v": 0}, {"f": f, "v": peak}, {"f": f + n, "v": 0}]}
SPEED = lambda f0, f1, o=0.6: {"type": "speedLines", "opacity": o, "keys": [{"f": f0 - 1, "v": 0}, {"f": f0, "v": 1}, {"f": f1, "v": 1}, {"f": f1 + 4, "v": 0}]}
def MOTES(centre, box, n=160, hot="#fff0c0", cool="#ffb850", size=0.08, rise=1.2, gain=1.4, wind=(0.3, 0.1)):
    return {"type": "embers", "count": n, "centre": list(centre), "box": list(box), "hot": hot, "cool": cool, "size": size, "rise": rise, "gain": gain, "wind": list(wind)}
GOLD_MOTES = lambda c, b, n=160: MOTES(c, b, n)
VIOLET = lambda c, b, n=90: MOTES(c, b, n, "#d8b0ff", "#6a2ad0", 0.09, 0.8, 1.6)
ASH = lambda c=(0, 9, 6), b=(30, 18, 30), n=260: MOTES(c, b, n, "#9a948c", "#6a6560", 0.06, -0.6, 0.5, (0.4, 0.15))
RAIN = {"type": "rain", "count": 2600, "box": [44, 30, 34], "centre": [0, 13, 4], "opacity": 0.5}
def thing(kind, keys, color=None): return {"type": "thing", "kind": kind, "keys": keys, **({"color": color} if color else {})}
def black_out(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 0}, {"f": f1, "v": 1}]}

def arena_crowd(mood="calm", cheer=0.0, scale=1.0):
    """the stands, split around the gate gap (+Z) and the Arbiter's balcony (-Z)"""
    return [{"palette": "aether", "count": int(n * scale), "ring": {"c": [0, 0], "r0": 36, "r1": 60, "a0": a0, "a1": a1, "tier": [3, 1.6]},
             "y": 1.6, "wings": 0.7, "mood": mood, "cheer": cheer, "seed": 7 + i} for i, (a0, a1, n) in enumerate(((14, 166, 620), (194, 346, 620)))]
def silt_crowd(n=14, area=(-7, -44, 7, -6), seed=4, wings=0.3):
    return {"palette": "silt", "count": n, "area": list(area), "walk": 0.55, "bothWays": True, "walkDir": 0, "wings": wings, "mood": "bored", "seed": seed}

# arena positions
TOUCH = (0.0, 4.3)                       # an initiate's palm on the Monolith: stand here on the plinth (y 0.5), yaw 180
PLINTH_Y = 0.5
LINE_Z = 14.0
LINE = [("lyra", -7.2), ("initiate", -4.8), ("initiate2", -2.4), ("initiate3", 0.0), ("initiateWing", 2.4)]
KAI_X = 6.0
HER = (-6.4, 8.6)                        # the Herald, beside the plinth
def line_up(skip=(), face="aCalm", wings_hidden=True, lyra_done=False):
    out = []
    for ch, x in LINE:
        if ch in skip: continue
        kw = {}
        if ch in ("lyra", "initiateWing") and wings_hidden and not (ch == "lyra" and lyra_done): kw["wingOpen"] = NOWINGS
        if ch == "lyra" and lyra_done: kw.update(prop="rapier")
        out.append(A(ch, x, LINE_Z, 180, face, **kw))
    return out
def HERALD(x=HER[0], z=HER[1], yaw=None, face="aCalm", **kw):
    return A("herald", x, z, yaw_to(x, z, 0, LINE_Z) if yaw is None else yaw, face, prop="staff", **kw)
def stand_pos(angle, r=37.5):
    a = math.radians(angle); x, z = r * math.sin(a), r * math.cos(a)
    return round(x, 2), round(z, 2), yaw_to(x, z, 0, 0)
N1 = stand_pos(42.5); N2 = stand_pos(48.5)
def ring_pt(angle, r, y): a = math.radians(angle); return (round(r * math.sin(a), 2), y, round(r * math.cos(a), 2))
NOB_C = ring_pt(45.5, 37.5, 6.0)
def NOBLES(f1="aMock", f2="aLaugh", c1=(), c2=(), **kw):
    return [A("noble1", N1[0], N1[1], N1[2], f1, clips=c1, y=1.6, **kw.get("k1", {})), A("noble2", N2[0], N2[1], N2[2], f2, clips=c2, y=1.6, **kw.get("k2", {}))]
def step_up(x0, z0, x1, z1, f_end, f_start=0):
    """walk from the floor onto the plinth (its edge at z 5.9): air keys that lift 0.5 at the edge"""
    u = (z0 - 6.1) / max(0.01, z0 - z1); fe = f_start + (f_end - f_start) * u
    xe = x0 + (x1 - x0) * u
    return [{"f": f_start, "pos": [x0, 0, z0]}, {"f": round(fe, 1), "pos": [round(xe, 2), 0, 6.1]}, {"f": round(fe + 3, 1), "pos": [round(xe + (x1 - x0) * 0.08, 2), PLINTH_Y, 5.6]}, {"f": f_end, "pos": [x1, PLINTH_Y, z1]}]

# silt positions
KW = (1.6, 9.0)                          # where Kai stops with his crate
VZ = 5.0                                 # where Vance stops

def begin(cue): CUR.clear(); CUR["cue"] = cue
def N(): c = CUR["cue"]; nx = NEXT.get(c, "none"); return ((fr(nx) if nx is not None else END) - fr(c)) if NEXT and nx != "none" else 90
def LOC(w): return fr(w) - fr(CUR["cue"])
# heads are about 4.6 above the feet (Kai 4.4); most cameras below were first aimed a little high, so character shots drop by DY
DY = {"65_void": 0, "53_rank_de": 0, "51_rank_a": 0, "48_rapier": 0, "34_tomorrow": 0, "32_hilts": 0, "30_ido": 0, "29_rim": 0, "11_bare": 0, "10_blade": 0, "02_wings": -0.6, "03_steel": -0.6, "04_spire": 0, "06_gold": -0.5, "08_iron": 0, "09_feather": 0, "10_blade": -0.6, "11_bare": -0.6, "12_world": 0,
      "17_below": 0, "20_stones": 0, "22_collar": 0, "24_notice": 0, "25_minus": 0, "27_vance": 0, "36_up": 0, "41_gates": 0, "44_herald": 0, "47_lyra_wings": -1.2,
      "49_a_rank": 0, "52_rank_bc": -0.6, "54_beneath": 0, "55_F": 0, "58_scabbard": 0, "59_broom": 0, "61_closed": 0, "62_pray": -0.5, "63_something": 0,
      "64_error": 0, "66_laugh": 0, "68_move": 0, "70_heard": 0, "71_arbiter": 0, "72_light": 0, "73_kai_up": 0, "74_take": 0, "75_drag": 0, "76_barred": 0}
def S(id, scene, actors, camera, vfx=(), crowds=(), sfx=(), setParams=None, post=None, blur=False, **kw):
    dy = DY.get(id, -0.9 if actors else 0)
    for k in camera["keys"]: k["pos"][1] = round(k["pos"][1] + dy, 3); k["target"][1] = round(k["target"][1] + dy, 3)
    sc = json.loads(json.dumps(SCENES[scene]))
    sp = sc.pop("setParams", {}) or {}
    if setParams: sp.update(setParams)
    cue = CUR["cue"]
    s = {"id": id, **({"cueT": cue} if isinstance(cue, float) else {"cue": cue}), **sc, "setParams": sp, "actors": actors, "camera": camera, "motionBlur": "auto" if blur else "off", **kw}
    if post: s["lookOverrides"] = {"post": post}
    if vfx: s["vfx"] = list(vfx)
    if crowds: s["crowds"] = list(crowds)
    if sfx: s["sfx"] = list(sfx)
    shots.append(s)

PANELS = []
def panel(t0, t1, **kw): PANELS.append({"t0": round(t0, 2), "t1": round(t1, 2), **kw})

# ======================================================================= the story
def story():
    PANELS.clear()
    # --- the world: wings and steel ---------------------------------------------------------------------------------
    begin(0)    # In the world of Aetheris, they measure the worth of a soul by two things:
    S("01_sky", "skyWide", [], C((0, 40, 200), (0, 60, -400), (0, 46, 140), (0, 74, -400), fov=46),
      sfx=[{"type": "wind_high", "dur": "shot", "gain": -10}])
    begin(13)   # two things: the span of its wings,
    S("02_wings", "sky", [A("sovereign", 0, 0, 0, "aCold", clips=[HELD("armsSide")], wingOpen=[{"f": 0, "v": 0.15}, {"f": LOC(19), "v": 0.2}, {"f": N() - 4, "v": 1.3}], flap=0.6)],
      C((0, 2.2, 9.6), (0, 6.2, 0), (0, 2.6, 7.8), (0, 6.6, 0), fov=44), vfx=[GOLD_MOTES((0, 6, 0), (16, 10, 10))],
      sfx=[{"type": "wing_burst", "word": 19, "gain": -2}])
    k = 34
    begin(20)   # and the song of its steel.
    S("03_steel", "sky", [A("sovereign", 0, 0, 0, "aGlare", prop="broadsword", propRot=[90, 0, 0], clips=[("swordUp", AT(k))], wingOpen=[{"f": 0, "v": 1.3}], flap=0.6)],
      C((3.4, 3.8, 9.6), (0.0, 7.0, 0), (3.0, 3.6, 8.8), (0.0, 7.6, 0), fov=46), vfx=[BURST((0.7, 10.6, 0.4), k + 10, 2.6, "#ffffff"), GOLD_MOTES((0, 8, -3), (14, 8, 6), 50)],
      sfx=[{"type": "sword_shing", "at": k + 6}])

    begin(26)   # From the moment a child takes their seventeenth breath beneath the Spire of Judgment,
    S("04_spire", "skyDawn", [A("initiateWing", 0, -12.6, 180, "aCalm", wingOpen=NOWINGS)],
      C((1.4, 3.0, -4.6), (0, 9, -40), (1.2, 2.6, -5.2), (0, 70, -400), fov=44), vfx=[GOLD_MOTES((0, 6, -10), (20, 10, 14), 120)])
    begin(40)   # the sky claims its own.
    S("05_claims", "skyDawn", [A("initiateWing", 0, -12.6, 180, "aCalm", clips=[("armsSide", AT(8))], wingOpen=[{"f": 0, "v": -1}, {"f": 6, "v": -1}, {"f": 16, "v": 1.35}, {"f": 30, "v": 1.1}])],
      C((0, 5.6, -5.4), (0, 5.4, -12.6), (0, 6.2, -2.6), (0, 6.0, -12.6), fov=44, shake=IMPACT(7, 0.4)),
      vfx=[FLASH(7, "#fff6dc", 0.7), BURST((0, 5.6, -12.2), 7, 5.0, "#ffe7a0"), GOLD_MOTES((0, 5, -12), (14, 10, 8), 220)],
      sfx=[{"type": "wing_burst", "at": 5}, {"type": "chime_gold", "at": 7, "gain": -4}])

    begin(45)   # Gold wings for the Sovereigns, born to command the upper clouds.
    S("06_gold", "sky", [A("sovereign", 0, -2, 0, "aCold", clips=[HELD("heroStand")], wingOpen=[{"f": 0, "v": 1.15}]),
                         A("noble1", -5.0, 0.2, 10, "aCold", wingOpen=[{"f": 0, "v": 1.0}]), A("sovereign", 5.0, 0.2, -10, "aGlare", prop="broadsword", wingOpen=[{"f": 0, "v": 1.0}])],
      C((0, 2.0, 17), (0, 6.2, 0), (0, 2.6, 13.4), (0, 6.8, 0), fov=46), vfx=[GOLD_MOTES((0, 7, 0), (24, 12, 12), 140)])
    begin(56)   # Silver for the Wardens, sworn to guard the gates.
    S("07_silver", "arenaEmpty", [A("warden", -3.8, 31.0, 180, "aCold", prop="spear"), A("warden", 3.8, 31.0, 180, "aGlare", prop="spear")],
      C((0.6, 3.0, 17.5), (0, 6.4, 33), (0.4, 3.4, 21.5), (0, 6.6, 33), fov=42))
    begin(65)   # Iron for the Vanguard, forged to march into storms.
    th = LOC(72)
    S("08_iron", "skyStorm", [A("vanguard", x, z, 0, f, prop="broadsword", propColor="#8a8e96", clips=[HELD("walk")], to=[x, z + 5.5]) for x, z, f in ((0, -4, "aGlare"), (-4.6, -6.5, "aCold"), (4.6, -6.5, "aCold"))],
      C((0, 2.2, 14), (0, 5.4, -2), (0, 2.4, 12.2), (0, 5.8, -2), fov=44, shake=IMPACT(th, 0.35)),
      vfx=[RAIN, FLASH(th, "#dfe8ff", 0.8, 5), FLASH(th + 9, "#dfe8ff", 0.45, 4)],
      sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -10}, {"type": "thunder", "at": max(0, th - 2), "gain": -2}])

    begin(74)   # Each feather is a promise.
    S("09_feather", "skyDawn", [A("initiateWing", 0, 0, 0, "aCalm", wingOpen=[{"f": 0, "v": 1.2}], flap=0.5)],
      C((-7.0, 4.4, -6.0), (-1.5, 3.8, -0.6), (-6.4, 4.8, -6.6), (-1.2, 4.0, -0.6), fov=34), )
    begin(79)   # Each blade is a birthright.
    S("10_blade", "sky", [A("warden", 0, 0, 0, "aCold", prop="rapier", propRot=[90, 0, 0], clips=[HELD("swordUp")])],
      C((2.2, 4.6, 7.4), (0.2, 5.6, 0), (1.9, 4.5, 6.8), (0.2, 5.8, 0), fov=40), vfx=[BURST((0.6, 8.6, 0.4), 12, 2.2, "#ffffff")],
      sfx=[{"type": "sword_shing", "at": 10, "gain": -4}])

    # --- the error ------------------------------------------------------------------------------------------------
    begin(84)   # And for those who step forward with bare shoulders and a silent scabbard?
    S("11_bare", "arenaEmpty", [KAI(0.4, 22, 180, "aSad", clips=[HELD("walk")], to=[0.2, 15.5])],
      C((1.4, 4.4, 34), (0.2, 4.2, 16), (1.0, 4.6, 27), (0.2, 4.2, 10), fov=40))
    begin(97)   # The world does not call them unfortunate.
    S("12_world", "arenaEmpty", [KAI(0.2, 15.0, 180, "aSad", clips=[HELD("headDown")])],
      TK([(0, (0, 52, 26), (0, 0, 12)), (N(), (6, 46, 24), (0.2, 0, 13))], fov=40))
    begin(104)  # It calls them an error.
    S("13_error", "arenaEmpty", [KAI(0.2, 15.0, 180, "aSad", faces=[(108, "aShock")])],
      C((0.5, 5.3, 9.4), (0.2, 5.1, 15), (0.4, 5.3, 10.0), (0.2, 5.1, 15), fov=36, shake=IMPACT(LOC(108), 0.5)),
      vfx=[FLASH(LOC(108), RED, 0.5, 8)], sfx=[{"type": "sys_error", "word": 108}])
    panel(W[108]["t"] - 0.05, 41.0, tone="red", title="SYSTEM", big="ERROR", glitch=True, pos="center", width=0.62)

    begin(109)  # This is the story of the boy who fell through the cracks of heaven.
    S("14_fall", "skyDawn", [], C((0, 16, 26), (0, 0, -4), (0, -26, 32), (0, -64, -30), fov=48, ease="easeInCubic"),
      sfx=[{"type": "whoosh_air", "word": 117}, {"type": "wind_high", "dur": "shot", "gain": -8}])
    begin(123)  # His name is Kai.
    S("15_kai", "silt", [KAI(0.6, 12, 0, "aCalm", clips=[HELD("headUp")])],
      C((0.8, 5.4, 17.6), (0.6, 5.2, 12), (0.7, 5.4, 16.4), (0.6, 5.2, 12), fov=34), vfx=[ASH((0, 8, 12), (16, 12, 14), 160)])
    begin(127)  # And tonight, the dark is going to learn how to bleed.
    S("16_bleed", "siltNight", [KAI(0.2, 6.0, 0, "aGlare")],
      C((1.4, 1.2, 13.0), (0.2, 5.4, 6), (1.2, 1.0, 11.4), (0.2, 5.8, 6), fov=40),
      vfx=[VIOLET((0.2, 3, 6), (8, 6, 6), 110), ASH((0, 8, 6), (18, 14, 16), 160)], sfx=[{"type": "riser_fear", "word": 131, "gain": -10}])
    panel(W[132]["t"], 50.55, tone="gold", title="AETHERIS", lines=["Episode One: The Wingless"], typeEndT=W[132]["t"] + 1.2, pos="center", width=0.5)

    # --- the Under-Silt -------------------------------------------------------------------------------------------
    SC = [silt_crowd()]
    begin(138)  # Below the floating districts of High Aetheris lies the Under-Silt,
    S("17_below", "silt", [A("worker1", -4.2, 6, 160, "aSad", clips=[HELD("walk")], to=[-3.6, -2])],
      C((0, 62, 34), (0, 16, -30), (0.4, 10, 26), (0, 5, -18), fov=48, ease="easeOutCubic"), crowds=SC, vfx=[ASH((0, 30, 0), (30, 60, 50), 320)],
      sfx=[{"type": "gear_grind", "dur": "shot", "gain": -14}])
    begin(148)  # a graveyard of rusted gears, dripping pipes,
    S("18_gears", "silt", [], C((-3.2, 9.0, -4.0), (-9.2, 11.6, -15.5), (-3.6, 10.2, -5.2), (-9.2, 12.6, -17), fov=40),
      vfx=[{"type": "debris", "pos": [-7.6, 15.5, -9.5], "start": 6, "count": 10, "size": 0.12, "color": "#9ab0c0", "velocity": [0, -0.05, 0], "gravity": 0.02, "outline": None, "spread": 0.3}],
      sfx=[{"type": "gear_grind", "dur": "shot", "gain": -6}, {"type": "drip", "word": 153, "gain": -4}, {"type": "metal_clank", "at": 6, "gain": -8}])
    begin(155)  # and people the sky forgot.
    S("19_people", "silt", [A("worker1", -2.6, 12, 200, "aSad", prop="crate", clips=[HELD("carry")], to=[-1.4, 6]),
                            A("worker2", -7.0, 4.0, 90, "aSad", clips=[HELD("sitSlump")], y=-1.0, wingOpen=[{"f": 0, "v": 0.2}]),
                            A("thug2", 6.6, 1.6, -100, "aSad", clips=[HELD("headDown")])],
      C((-1.4, 4.6, 21), (-1.6, 4.0, 5), (-1.2, 4.6, 19.4), (-1.6, 4.0, 5), fov=42), crowds=SC, vfx=[ASH()])

    begin(160)  # The sun never reaches the cobblestones here.
    S("20_stones", "silt", [A("worker1", -1.8, 14, 180, "aSad", clips=[HELD("walk")], to=[-1.4, 4])],
      C((2.2, 0.7, 17), (-0.6, 0.4, 4), (1.6, 0.8, 15.6), (-0.6, 0.6, 4), fov=44), crowds=[silt_crowd(16, (-6, -30, 6, 12), 9)], vfx=[ASH((0, 6, 8), (20, 12, 20), 220)])
    begin(167)  # Only the gray ash drifting down from the nobles' forges,
    S("21_ash", "silt", [], C((0.4, 3.2, 12), (0, 58, -26), (0.2, 3.4, 11), (0, 64, -36), fov=50), vfx=[ASH((0, 20, -4), (24, 40, 30), 420)],
      sfx=[{"type": "wind_high", "dur": "shot", "gain": -16}])
    begin(177)  # settling into every collar and every wound.
    S("22_collar", "silt", [KAI(-5.0, 1.8, 18, "aSad", clips=[HELD("headDown")])],
      C((-3.6, 4.6, 6.8), (-5.0, 4.2, 1.8), (-3.7, 4.5, 6.3), (-5.0, 4.2, 1.8), fov=36), crowds=SC, vfx=[ASH((-5, 7, 3), (6, 6, 6), 90)])

    begin(184)  # KAI: Easy. Just three more crates and Foreman Vance will finally sign off on the water rations.
    S("23_easy", "silt", [KAI(-4.2, 11.4, None, "aCalm", prop="crate", clips=[HELD("carry")], to=list(KW), talk=[184, 199], faces=[(190, "aSmile")]),
                          A("worker2", -7.0, 4.0, 90, "aSad", clips=[HELD("sitSlump")], y=-1.0, wingOpen=[{"f": 0, "v": 0.2}])],
      C((-2.6, 4.8, 20), (-2.8, 4.2, 10.6), (0.6, 4.8, 19.2), (0.8, 4.2, 9.6), fov=40), crowds=SC, vfx=[ASH()])
    begin(200)  # SYSTEM: Notice: physical exertion threshold reached. Rank: F. ...
    S("24_notice", "silt", [KAI(KW[0], KW[1], -15, "aShock", faces=[(205, "aSad")])],
      C((0.2, 4.6, 14.2), (6.5, 4.3, 2), (0.3, 4.6, 13.6), (6.5, 4.3, 2), fov=40), vfx=[thing("crate", [{"f": 0, "pos": [2.6, 0, 10.4], "rot": [0, 20, 0]}]), ASH()], sfx=[{"type": "sys_open", "at": 0}])
    panel(W[200]["t"] - 0.15, 89.5, tone="blue", title="SYSTEM NOTICE", lines=["Notice: Physical exertion threshold reached", "Rank: F", "Wing span: Zero", "Blade affinity: Null",
          "Daily labor credit: -12%", "Reason: Low-output classification"], typeEndT=W[224]["end"], pos="right", width=0.44)
    begin(213)  # Daily labor credit adjusted by minus twelve percent due to low-output classification.
    S("25_minus", "silt", [KAI(KW[0], KW[1], -15, "aSad", faces=[(219, "aShock"), (223, "aGlare")])],
      C((0.4, 4.5, 13.4), (3.0, 4.3, 9.0), (0.5, 4.5, 12.8), (3.0, 4.3, 9.0), fov=32), vfx=[ASH((1, 7, 9), (10, 8, 8), 100)], sfx=[{"type": "sys_blip", "word": 218}])
    begin(225)  # KAI: Twelve percent? I moved two tons of iron ore since dawn.
    S("26_twelve", "silt", [KAI(KW[0], KW[1], 0, "aAngry", clips=[("shrugOut", 225), ("handUpQuick", 228)], talk=[225, 235])],
      C((1.4, 4.8, 16.4), (1.6, 4.6, 9), (1.4, 4.8, 15.0), (1.6, 4.6, 9), fov=38),
      vfx=[thing("crate", [{"f": 0, "pos": [2.6, 0, 10.4], "rot": [0, 20, 0]}]), ASH()], sfx=[{"type": "bag_slam", "at": 0, "gain": -6}])

    VCS = lambda **kw: A("vance", kw.pop("x", 0.6), kw.pop("z", VZ), kw.pop("yaw", 0), kw.pop("face", "aSmirk"), wingOpen=[{"f": 0, "v": 0.55}], flap=0.3, **kw)
    begin(236)  # VANCE: Arguing with the System again, Wingless?
    S("27_vance", "silt", [KAI(KW[0], KW[1], 180, "aGlare", faces=[(241, "aAngry")]), VCS(x=-0.6, z=-6, yaw=None, clips=[HELD("walk")], path=[{"f": 0, "pos": [-0.6, -6]}, {"u": 0.85, "pos": [0.6, VZ]}], talk=[236, 241])],
      C((5.4, 4.4, 13.6), (-0.4, 4.0, 0), (5.2, 4.4, 13.0), (-0.2, 4.0, 2), fov=40), vfx=[thing("crate", [{"f": 0, "pos": [2.6, 0, 10.4], "rot": [0, 20, 0]}]), ASH()],
      sfx=[{"type": "metal_clank", "at": 4, "gain": -10}])
    CRATE_K = thing("crate", [{"f": 0, "pos": [2.6, 0, 10.4], "rot": [0, 20, 0]}])
    begin(242)  # You know the law. F-Rank bodies burn twice the air and produce half the spark.
    S("28_law", "silt", [VCS(face="aMock", clips=[("wagFinger", 246)], talk=[242, 256], faces=[(250, "aSmirk")])],
      C((0.0, 5.6, 10.8), (0.6, 5.5, VZ), (0.2, 5.6, 10.0), (0.6, 5.5, VZ), fov=34), vfx=[ASH((0, 7, 6), (10, 8, 8), 100)])
    begin(257)  # Be grateful they let you haul scrap instead of tossing you over the Rim.
    S("29_rim", "silt", [VCS(face="aSmirk", clips=[("shrugOut", 266)], talk=[257, 270]), KAI(KW[0], KW[1], 180, "aGlare")],
      C((-2.6, 5.0, 1.2), (1.6, 4.2, 9), (-2.4, 5.0, 1.8), (1.6, 4.2, 9), fov=36), vfx=[CRATE_K, ASH()])
    begin(271)  # KAI: The law doesn't haul crates, Vance. I do.
    S("30_ido", "silt", [KAI(KW[0], KW[1], 180, "aGlare", clips=[("armsCrossed", 277)], talk=[271, 278])],
      C((1.2, 2.8, 4.6), (1.6, 4.4, 9), (1.3, 2.7, 5.0), (1.6, 4.5, 9), fov=40), vfx=[ASH((1, 7, 8), (10, 8, 8), 90)])
    begin(279)  # VANCE: Careful, boy. That mouth is going to get your rations cut to zero.
    S("31_careful", "silt", [VCS(face="aAngry", clips=[("wagFinger", 281)], talk=[279, 291]), KAI(KW[0], KW[1], 180, "aGlare", clips=[HELD("armsCrossed")])],
      C((-7.2, 5.0, 7.4), (1.1, 5.0, 7.0), (-6.4, 5.0, 7.2), (1.1, 5.0, 7.0), fov=38), vfx=[ASH(), CRATE_K])
    k = max(0, LOC(294) - 6); hit = k + 6
    begin(292)  # Here, take the broken hilts down to the smelting pit.
    S("32_hilts", "silt", [VCS(face="aSmirk", clips=[("kickR", AT(k)), ("pointLaugh", 299)], talk=[292, 301]), KAI(KW[0], KW[1], 180, "aGlare", faces=[(-1000 - hit, "aShock")])],
      C((-6.6, 2.6, 8.6), (1.1, 2.0, 7.0), (-6.2, 2.7, 8.8), (1.1, 2.2, 7.2), fov=44, shake=IMPACT(hit, 0.4)),
      vfx=[thing("crate", [{"f": 0, "pos": [0.9, 0, 6.3], "rot": [0, 0, 0]}, {"f": hit, "pos": [0.9, 0, 6.3], "rot": [0, 0, 0]}, {"f": hit + 7, "pos": [1.4, 0, 8.0], "rot": [0, 28, 0], "ease": "out"}]),
           DUST((1.4, 0.3, 8.0), hit + 6, 10, 1.6), ASH()],
      sfx=[{"type": "kick", "at": hit, "gain": -2}, {"type": "metal_clank", "at": hit + 1, "gain": -2}, {"type": "bag_slam", "at": hit + 6, "gain": -6}], blur=True)
    HILTS = thing("crate", [{"f": 0, "pos": [1.4, 0, 8.0], "rot": [0, 28, 0]}])
    begin(302)  # And wipe that look off your face.
    S("33_wipe", "silt", [VCS(face="aAngry", talk=[302, 308], clips=[HELD("handsHips")])],
      C((1.4, 5.6, 8.6), (0.6, 5.5, VZ), (1.3, 5.6, 8.0), (0.6, 5.5, VZ), fov=34), vfx=[ASH((0, 7, 6), (10, 8, 8), 100)])
    begin(309)  # The Appraisal Trial is tomorrow. Your kind doesn't even belong on the terrace watching it.
    S("34_tomorrow", "silt", [VCS(face="aSmirk", yaw=180, clips=[HELD("walk")], path=[{"f": 0, "pos": [0.6, VZ]}, {"u": 1, "pos": [-0.4, -9]}], talk=[309, 323]),
                              KAI(KW[0], KW[1], 180, "aGlare", faces=[(318, "aSad")])],
      C((4.8, 4.6, 14.4), (-0.2, 3.8, -2), (4.6, 4.6, 13.8), (-0.4, 3.8, -5), fov=40), vfx=[HILTS, ASH()])

    begin(324)  # Kai did not look down at his empty hands.
    S("35_hands", "silt", [KAI(KW[0], KW[1], 180, "aSad", clips=[HELD("presentPlate")], faces=[(326, "aGlare")])],
      C((1.4, 4.0, 5.4), (1.6, 4.4, 9), (1.5, 4.4, 6.0), (1.6, 5.2, 9), fov=40), vfx=[HILTS, ASH((1, 7, 8), (10, 8, 8), 90)])
    begin(333)  # He looked up past the smoke, past the rust,
    S("36_up", "silt", [KAI(KW[0], KW[1], 180, "aCalm", clips=[("headUp", 334)])],
      C((2.2, 3.4, 11.6), (0.8, 30, -14), (2.0, 3.6, 11.0), (0.4, 52, -28), fov=50), vfx=[HILTS, ASH((0, 20, -2), (24, 40, 30), 360)],
      setParams={"ceiling": False}, sfx=[{"type": "wind_high", "dur": "shot", "gain": -14}])
    begin(342)  # toward the glittering Spire piercing the clouds.
    S("37_spire", "skyWide", [], C((80, -22, -170), (0, 140, -520), (66, -16, -190), (0, 170, -520), fov=44),
      sfx=[{"type": "chime_gold", "word": 344, "gain": -10}])
    begin(349)  # Seventeen years old.
    S("38_seventeen", "silt", [KAI(KW[0], KW[1], 180, "aCalm", clips=[HELD("headUp")])],
      C((1.2, 5.4, 5.8), (1.6, 5.8, 9), (1.3, 5.4, 6.3), (1.6, 5.8, 9), fov=36), vfx=[ASH((1, 8, 8), (10, 10, 10), 120)])
    begin(352)  # Every soul in the city already knew what the stone would say.
    S("39_stone", "arenaNight", [], C((0, 5.4, 34), (0, 13, 0), (0, 6.4, 22), (0, 14, 0), fov=40),
      sfx=[{"type": "rune_hum", "dur": "shot", "gain": -10}])

    # --- the Appraisal Trial --------------------------------------------------------------------------------------
    begin(364)  # The next morning, the Spire of Judgment
    S("40_morning", "skyWideDay", [], C((-130, 14, -250), (0, 110, -520), (-120, 18, -262), (0, 120, -520), fov=46),
      sfx=[{"type": "bell_toll", "at": 4, "gain": -6}])
    begin(371)  # opened its iron gates.
    walk_in = [A(ch, x, 46 + i % 2 * 1.5, 180, "aCalm", clips=[HELD("walk")], to=[x * 0.8, 36 + i % 2 * 1.5], **({"wingOpen": NOWINGS} if ch in ("lyra", "initiateWing") else {}))
               for i, (ch, x) in enumerate([("lyra", -4.0), ("initiate", -2.0), ("initiate2", 0.2), ("initiate3", 2.2), ("initiateWing", 4.2)])]
    S("41_gates", "arena", walk_in + [KAI(6.4, 48.5, 180, "aCalm", clips=[HELD("walk")], to=[5.4, 39.5])],
      C((0, 4.4, 11), (0, 6.4, 34), (0, 4.6, 14), (0, 6.2, 34), fov=44), crowds=arena_crowd("cheer", 0.4),
      setParams={"gatesOpen": [{"f": 0, "v": 0}, {"f": 3, "v": 0}, {"f": 40, "v": 1}]},
      sfx=[{"type": "gate_creak", "at": 2}, {"type": "crowd_cheer", "at": 18, "gain": -12}])
    begin(375)  # At the center of the arena stood the Monolith of Resonance,
    S("42_monolith", "arena", [], C((7.0, 2.0, 15), (0, 5, 0), (5.0, 24, 17), (0, 27, 0), fov=44), crowds=arena_crowd(),
      setParams={"gatesOpen": 1}, sfx=[{"type": "rune_hum", "dur": "shot", "gain": -14}])
    begin(386)  # a thirty-foot pillar of white obsidian carved with runes that predated the first king.
    S("43_runes", "arena", [], C((3.4, 9.0, 4.6), (0.4, 10.0, 1.8), (2.8, 16.6, 4.4), (0.2, 17.2, 1.6), fov=40), crowds=arena_crowd(),
      setParams={"gatesOpen": 1, "glow": [{"f": 0, "v": 0.35}, {"f": 60, "v": 0.6}, {"f": 120, "v": 0.45}]},
      vfx=[MOTES((0.6, 12, 2.6), (6, 12, 3), 70, "#e0faff", "#5fd4ff", 0.07, 0.9, 1.4)], sfx=[{"type": "rune_hum", "dur": "shot", "gain": -8}])

    begin(400)  # HERALD: Step forward, initiates! Place your palm upon the monolith.
    S("44_herald", "arena", [HERALD(face="aCalm", clips=[("pointUp", 400)], talk=[400, 408])] + line_up(),
      C((-2.0, 2.2, 11.6), (-6.4, 5.4, 8.6), (-2.2, 2.3, 11.2), (-6.4, 5.6, 8.6), fov=40), crowds=arena_crowd(), setParams={"gatesOpen": 1})
    begin(409)  # Let the steel within your blood answer the call!
    S("45_line", "arena", line_up() + [KAI(KAI_X, LINE_Z, 180, "aCalm")],
      C((-9.0, 5.4, 8.6), (-7.0, 5.0, LINE_Z), (6.6, 5.4, 8.8), (5.4, 5.0, LINE_Z), fov=40), crowds=arena_crowd("cheer", 0.6), setParams={"gatesOpen": 1},
      sfx=[{"type": "crowd_cheer", "word": 415, "gain": -8}])
    begin(162.3)  # (a pause) Lyra steps up to the stone
    n = N()
    S("46_lyra_up", "arena", [A("lyra", -1.4, 9.6, None, "aCalm", clips=[HELD("walk"), ("reachForward", AT(n - 16))], air=step_up(-1.4, 9.6, 0, TOUCH[1], n - 18), yaw=170, wingOpen=NOWINGS)] + line_up(skip=("lyra",)),
      C((2.8, 5.8, 13.6), (0, 6.2, 2), (2.4, 5.8, 11.6), (0, 6.6, 2), fov=40), crowds=arena_crowd(),
      setParams={"gatesOpen": 1, "glow": [{"f": 0, "v": 0.35}, {"f": n - 14, "v": 0.4}, {"f": n, "v": 0.9}]}, sfx=[{"type": "rune_hum", "at": n - 16, "gain": -6}])
    LYRA_ON = lambda f=0: A("lyra", TOUCH[0], TOUCH[1], 180, "aCalm", clips=[HELD("reachForward")], y=PLINTH_Y, wingOpen=[{"f": 0, "v": -1}, {"f": f, "v": -1}, {"f": f + 10, "v": 1.3}, {"f": f + 26, "v": 1.05}])
    GOLDGLOW = {"gatesOpen": 1, "glowColor": "#ffd98a"}
    begin(418)  # SYSTEM: Initiate Lyra Vale. Wing classification: ivory-crested, tier two.
    S("47_lyra_wings", "arena", [LYRA_ON(8)] + line_up(skip=("lyra",)),
      C((0, 6.4, 13.4), (0, 7.4, 2), (0, 6.6, 10.6), (0, 7.8, 2), fov=44, shake=IMPACT(9, 0.35)), crowds=arena_crowd("cheer", 0.5),
      setParams={**GOLDGLOW, "glow": [{"f": 0, "v": 0.6}, {"f": 8, "v": 0.85}, {"f": 40, "v": 0.6}]},
      vfx=[FLASH(8, "#fff6dc", 0.75), BURST((0, 5.8, 4.8), 8, 6.0, "#ffe7a0"), GOLD_MOTES((0, 6, 4), (14, 10, 8), 240)],
      sfx=[{"type": "wing_burst", "at": 6}, {"type": "chime_gold", "at": 8, "gain": -2}, {"type": "crowd_cheer", "at": 14, "gain": -6}])
    panel(W[418]["t"] - 0.15, 174.4, tone="gold", title="APPRAISAL", lines=["Initiate: Lyra Vale", "Wing classification: Ivory-crested, Tier 2", "Blade form: Sun-piercer rapier", "Rank assigned: A"],
          typeEndT=W[432]["end"], pos="right", width=0.42)
    LYRA_UP = lambda f="aSmile", **kw: A("lyra", TOUCH[0], TOUCH[1], 0, f, prop="rapier", propRot=[90, 0, 0], clips=[HELD("swordUp")], y=PLINTH_Y, wingOpen=[{"f": 0, "v": 1.05}], flap=0.5, **kw)
    begin(426)  # Blade form: sun-piercer rapier.
    S("48_rapier", "arena", [A("lyra", TOUCH[0], TOUCH[1], 0, "aCalm", prop="rapier", propRot=[90, 0, 0], clips=[("swordUp", AT(6))], faces=[(-1000 - 10, "aSmile")], y=PLINTH_Y, wingOpen=[{"f": 0, "v": 1.05}], flap=0.5)],
      C((-1.6, 3.6, 10.6), (0, 6.6, TOUCH[1]), (-1.4, 3.5, 10.0), (0, 7.0, TOUCH[1]), fov=44), crowds=arena_crowd("cheer", 0.5),
      setParams={**GOLDGLOW, "glow": 0.6}, vfx=[BURST((0.6, 6.0, 5.6), 3, 1.5, "#ffffff"), BURST((0.6, 10.6, 4.6), 12, 1.8, "#fff2c0"), GOLD_MOTES((0, 7, 2), (12, 10, 6), 80)],
      sfx=[{"type": "sword_shing", "at": 4}])
    begin(430)  # Rank assigned: A-rank.
    S("49_a_rank", "arena", [LYRA_UP()] + line_up(skip=("lyra",)) + [KAI(KAI_X, LINE_Z, 180, "aCalm"), HERALD()],
      C((24, 22, 31), (0, 4, 3), (22, 21, 29), (0, 5, 3), fov=42), crowds=arena_crowd("cheer", 0.9), setParams={**GOLDGLOW, "glow": 0.6},
      sfx=[{"type": "crowd_cheer", "at": 0, "gain": -4}])

    begin(433)  # Rank S, the mythic blades, whispered to split clouds with a single breath.
    k = max(0, LOC(440) - 8)
    S("50_rank_s", "sky", [A("sovereign", 3.2, -2.0, 200, "aFierce", prop="broadsword", clips=[HELD("guard"), ("throwOver", AT(k))], wingOpen=[{"f": 0, "v": 1.25}])],
      C((-3.2, 3.8, 9.4), (3.0, 6.0, -2.4), (-2.8, 3.6, 8.6), (3.2, 6.2, -2.8), fov=42, shake=IMPACT(k + 8, 0.6)),
      vfx=[SPEED(k + 4, k + 14, 0.5), FLASH(k + 9, "#ffffff", 0.4), BURST((6, 12, -60), k + 9, 12, "#fff4c8"), GOLD_MOTES((2, 6, -2), (14, 10, 10), 120)],
      sfx=[{"type": "swing", "at": k + 5}, {"type": "sword_shing", "at": k + 8}, {"type": "riser_burst", "at": k + 9, "gain": -8}], blur=True)
    panel(W[433]["t"] - 0.1, W[446]["t"] - 0.15, tone="gold", title="RANK", big="S", lines=["Mythic blades"], typeEndT=W[437]["end"], pos="left", width=0.3)
    begin(446)  # Rank A, the radiant, sworn protectors of the upper rings.
    S("51_rank_a", "arena", [LYRA_UP()], C((-4.2, 5.0, 11.4), (1.2, 5.6, TOUCH[1]), (-3.8, 5.1, 10.6), (1.2, 5.8, TOUCH[1]), fov=40),
      crowds=arena_crowd("cheer", 0.6), setParams={**GOLDGLOW, "glow": 0.55}, vfx=[GOLD_MOTES((4, 7, 2), (8, 8, 6), 50)])
    panel(W[446]["t"] - 0.1, W[456]["t"] - 0.15, tone="gold", title="RANK", big="A", lines=["The radiant"], typeEndT=W[449]["end"], pos="left", width=0.3)
    begin(456)  # Ranks B and C, the soldiers, the enforcers, the hands that kept the lower tiers quiet.
    S("52_rank_bc", "arena", [A("guard", x, 25, -90, "aCold", prop="spear", clips=[HELD("walk")], to=[x - 6, 25]) for x in (8, 11, 14, 17)],
      C((0.0, 4.6, 14.6), (9.0, 5.4, 25), (0.4, 4.6, 15.6), (6.0, 5.4, 25), fov=40), crowds=arena_crowd(), setParams={"gatesOpen": 1})
    panel(W[456]["t"] - 0.1, W[472]["t"] - 0.15, tone="blue", title="RANK", big="B·C", lines=["Soldiers · Enforcers"], typeEndT=W[463]["end"], pos="left", width=0.32)
    begin(472)  # Ranks D and E, the laborers who still had the decency to sprout feathers of gray.
    S("53_rank_de", "silt", [A("worker2", -2.2, 13.4, 190, "aSad", prop="crate", clips=[HELD("carry")], to=[-1.2, 7.4], wingOpen=[{"f": 0, "v": 0.5}]),
                             A("thug1", 1.6, 10.6, -70, "aCalm", clips=[HELD("pick")], wingOpen=[{"f": 0, "v": 0.6}]), A("thug2", -3.0, 8.0, 10, "aSad", clips=[HELD("walk")], to=[-2.4, 14.0])],
      C((0.4, 3.8, 21.0), (-0.6, 3.2, 9), (0.3, 3.8, 19.8), (-0.6, 3.2, 9), fov=40), crowds=SC)
    panel(W[472]["t"] - 0.1, W[488]["t"] - 0.1, tone="blue", title="RANK", big="D·E", lines=["Laborers · Gray feathers"], typeEndT=W[477]["end"], pos="left", width=0.32)

    begin(488)  # And beneath them all, a single red letter.
    S("54_beneath", "arena", line_up(lyra_done=True) + [KAI(KAI_X, LINE_Z, 180, "aCalm")],
      C((7.0, 32, 26), (6.0, 2, 14), (6.6, 7.6, 21.4), (6.0, 5.0, LINE_Z), fov=42, ease="easeOutCubic"), crowds=arena_crowd(), setParams={"gatesOpen": 1})
    begin(496)  # F. Not a rank. A sentence.
    S("55_F", "arena", [KAI(KAI_X, LINE_Z, 180, "aSad", faces=[(499, "aGlare")])],
      C((1.0, 4.4, 11.6), (6.4, 4.3, 14.4), (1.2, 4.4, 11.8), (6.4, 4.3, 14.4), fov=34, shake=IMPACT(0, 0.5)), crowds=arena_crowd(),
      setParams={"gatesOpen": 1}, vfx=[FLASH(0, RED, 0.55, 10)], post={"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.3, "radius": 0.6, "threshold": 0.85}, "ao": {"radius": 1.4, "intensity": 1}, "grade": {"saturation": 0.7, "contrast": 1.1, "lift": [0.03, 0, 0], "gain": [1.08, 0.9, 0.9], "gamma": 1, "vignette": 0.55}},
      sfx=[{"type": "sys_error", "at": 0}, {"type": "boom_low", "at": 0, "gain": -4}])
    panel(W[496]["t"] - 0.05, W[502]["t"] - 0.2, tone="red", title="RANK", big="F", glitch=True, pos="left", width=0.3)

    begin(502)  # HERALD: Next. Kai of Sector Nine.
    S("56_next", "arena", [HERALD(face="aCold", talk=[502, 506])] + line_up(skip=("lyra",)),
      C((-3.8, 5.8, 12.4), (-6.4, 5.6, HER[1]), (-4.1, 5.8, 11.8), (-6.4, 5.6, HER[1]), fov=36), crowds=arena_crowd(), setParams={"gatesOpen": 1})
    begin(204.0)  # (a pause) Kai steps out of the line
    S("57_step", "arena", [KAI(KAI_X, LINE_Z, None, "aCalm", clips=[HELD("walk")], to=[1.2, 8.6])] + line_up(skip=("lyra",)),
      C((2.6, 5.4, 1.8), (4.6, 5.0, 12), (2.2, 5.4, 2.4), (1.6, 5.0, 9), fov=42), crowds=arena_crowd("worried"), setParams={"gatesOpen": 1},
      sfx=[{"type": "crowd_murmur", "dur": "shot", "gain": -8}])
    begin(507)  # CROWD: Did he even bother bringing a scabbard?
    S("58_scabbard", "arena", NOBLES("aMock", "aLaugh", c1=[("pointLaugh", 508)], c2=[HELD("laughHard")], k1={"talk": [507, 513]}),
      C(ring_pt(43.5, 32.4, 6.6), ring_pt(43.5, 37.5, 6.1), ring_pt(43.7, 32.9, 6.6), ring_pt(43.5, 37.5, 6.1), fov=40), crowds=arena_crowd("mock"), setParams={"gatesOpen": 1},
      sfx=[{"type": "crowd_murmur", "dur": "shot", "gain": -10}, {"type": "crowd_laugh", "word": 513, "gain": -12}])
    begin(514)  # CROWD: Why waste the iron? Give him a broom!
    S("59_broom", "arena", NOBLES("aLaugh", "aMock", c1=[HELD("laughHard")], c2=[("wagFinger", 517)], k2={"talk": [514, 521]}),
      C(ring_pt(53, 32.0, 6.8), ring_pt(47, 37.5, 6.0), ring_pt(52.5, 32.5, 6.8), ring_pt(47, 37.5, 6.0), fov=36), crowds=arena_crowd("mock"), setParams={"gatesOpen": 1},
      sfx=[{"type": "crowd_laugh", "word": 519, "gain": -6}])

    begin(522)  # Kai placed his scarred right hand against the cold obsidian.
    n = LOC(527)
    S("60_hand", "arena", [KAI(0.8, 8.0, 185, "aCalm", clips=[HELD("walk"), ("reachForward", AT(n - 2))], air=step_up(0.8, 8.0, TOUCH[0], TOUCH[1], n - 4))],
      C((-5.0, 6.0, 6.6), (0.2, 5.4, 3.6), (-4.4, 5.8, 5.8), (0.2, 5.6, 3.2), fov=40), crowds=arena_crowd("worried"), setParams={"gatesOpen": 1},
      sfx=[{"type": "crowd_murmur", "dur": "shot", "gain": -14}, {"type": "rune_hum", "at": n, "gain": -8}])
    KAI_ON = lambda face="aClosed", **kw: KAI(TOUCH[0], TOUCH[1], 180, face, clips=[HELD("reachForward")], y=PLINTH_Y, **kw)
    begin(532)  # He closed his eyes.
    S("61_closed", "arena", [KAI_ON("aCalm", faces=[(533, "aClosed")])],
      C((-3.6, 5.0, 3.0), (0, 4.8, 4.0), (-3.4, 5.0, 3.2), (0, 4.8, 4.0), fov=36), crowds=arena_crowd("stunned"), setParams={"gatesOpen": 1},
      sfx=[{"type": "rune_hum", "dur": "shot", "gain": -10}])
    begin(536)  # He didn't pray for golden wings. He didn't pray for a radiant sword.
    S("62_pray", "arena", [KAI_ON()], TK([(0, (-8, 8.4, 12.4), (0, 5.4, 3.6)), (N(), (8, 8.4, 12.4), (0, 5.4, 3.6))], fov=40), crowds=arena_crowd("stunned"), setParams={"gatesOpen": 1},
      sfx=[{"type": "rune_hum", "dur": "shot", "gain": -10}])
    begin(549)  # He just prayed for something, anything, that would tell the world he was real.
    flick = [{"f": 0, "v": 0.35}, {"f": 24, "v": 0.3}, {"f": 30, "v": 0.08}, {"f": 34, "v": 0.6}, {"f": 40, "v": 0.1}, {"f": 70, "v": 0.45}, {"f": 76, "v": 0.04},
             {"f": 84, "v": 0.5}, {"f": 110, "v": 0.2}, {"f": 116, "v": 0.7}, {"f": 122, "v": 0.05}, {"f": 150, "v": 0.3}, {"f": 156, "v": 0.02}, {"f": 170, "v": 0.6}, {"f": 176, "v": 0.03}]
    S("63_something", "arena", [KAI_ON()], C((6.6, 5.4, 8.4), (0.2, 4.4, 3.6), (6.3, 5.4, 8.1), (0.2, 4.4, 3.6), fov=34), crowds=arena_crowd("stunned"),
      setParams={"gatesOpen": 1, "glow": flick}, sfx=[{"type": "rune_hum", "dur": "shot", "gain": -6}, {"type": "sys_glitch", "at": 30, "gain": -10}, {"type": "sys_glitch", "at": 76, "gain": -8}, {"type": "sys_glitch", "at": 122, "gain": -6}])

    begin(563)  # SYSTEM: Error. Wing signature: none. Blade resonance: null.
    S("64_error", "arenaRed", [KAI_ON("aShock")], C((4.6, 2.6, 17), (0, 12, 0), (4.2, 2.8, 15.4), (0, 13, 0), fov=46, shake=RUMBLE(0, 24, 0.5)),
      crowds=arena_crowd("shocked"), setParams={"gatesOpen": 1}, vfx=[FLASH(0, RED, 0.7, 10)],
      sfx=[{"type": "sys_error", "at": 0}, {"type": "boom_low", "at": 0}, {"type": "crowd_panic", "at": 6, "gain": -18}])
    panel(W[563]["t"] - 0.15, 238.7, tone="red", title="ERROR", lines=["Wing signature: None", "Blade resonance: Null", "Warning: Anomalous void detected", "Defaulting classification", "Rank: F",
          "Designation: UNWORTHY"], typeEndT=W[579]["end"], glitch=True, pos="right", width=0.42)
    begin(570)  # Warning: anomalous void detected.
    S("65_void", "arenaRed", [KAI_ON("aShock")], C((-3.4, 5.0, 3.2), (0, 4.8, 4.2), (-3.2, 5.0, 3.4), (0, 4.8, 4.2), fov=36), crowds=arena_crowd("shocked"), setParams={"gatesOpen": 1},
      vfx=[VIOLET((0.2, 4.2, 2.8), (2.0, 1.6, 1.2), 30)], sfx=[{"type": "sys_glitch", "word": 571, "gain": -4}])
    begin(576)  # Rank: F. Designation: unworthy.
    S("66_laugh", "arenaRed", NOBLES("aLaugh", "aMock", c1=[HELD("laughHard")], c2=[HELD("pointLaugh")]) + [KAI_ON("aShock")],
      C((4.0, 5.2, -0.6), NOB_C, (4.4, 5.2, 0.4), NOB_C, fov=40), crowds=arena_crowd("mock"), setParams={"gatesOpen": 1},
      sfx=[{"type": "crowd_laugh", "word": 577, "gain": -4}])

    # --- cast out -------------------------------------------------------------------------------------------------
    KDOWN = (-1.0, 7.6)                 # Kai, shoved off the plinth
    begin(580)  # KAI: Tell me what it meant.
    S("67_tell", "arenaRed", [KAI(TOUCH[0], TOUCH[1], yaw_to(*TOUCH, *HER), "aFear", clips=[("reachForward", 581)], y=PLINTH_Y, talk=[580, 584]), HERALD(yaw=yaw_to(*HER, *TOUCH), face="aCold")],
      C((-8.6, 6.4, 11.2), (0, 5.8, 4.3), (-8.2, 6.4, 10.6), (0, 5.8, 4.3), fov=38), crowds=arena_crowd("mock"), setParams={"gatesOpen": 1})
    k = 4
    begin(585)  # GUARD: Move, rat!
    S("68_move", "arenaRed", [A("guard", 2.6, 5.4, -110, "aAngry", clips=[("shove", AT(k))], talk=[585, 586], y=PLINTH_Y),
                              KAI(TOUCH[0], TOUCH[1], yaw_to(*TOUCH, *HER), "aFear", faces=[(-1000 - k - 4, "aPain")], clips=[("stumble", AT(k + 4))],
                                  air=[{"f": 0, "pos": [TOUCH[0], PLINTH_Y, TOUCH[1]]}, {"f": k + 4, "pos": [TOUCH[0], PLINTH_Y, TOUCH[1]]}, {"f": k + 10, "pos": [-0.6, PLINTH_Y, 5.6]}, {"f": k + 16, "pos": [KDOWN[0], 0, KDOWN[1]]}])],
      C((-7.6, 5.0, 12.4), (0.4, 4.6, 5.4), fov=38, shake=IMPACT(k + 4, 0.5)), crowds=arena_crowd("mock"), setParams={"gatesOpen": 1},
      sfx=[{"type": "whoosh_quick", "at": k}, {"type": "body_fall", "at": k + 16, "gain": -6}], blur=True)
    FOLD = [{"f": 0, "v": 0}]
    HOLD = lambda yaw=0, w=FOLD: [A("guard", KDOWN[0] - 1.9, KDOWN[1], 90, "aAngry", clips=[HELD("reachForward")], wingOpen=w), A("guard", KDOWN[0] + 1.9, KDOWN[1], -90, "aCold", clips=[HELD("reachForward")], wingOpen=w)]
    begin(587)  # KAI: The System said anomalous void!
    S("69_said", "arenaRed", [KAI(KDOWN[0], KDOWN[1], 0, "aFierce", clips=[HELD("armsSide")], talk=[587, 591])] + HOLD(),
      C((-0.6, 3.6, 15.0), (-1.0, 5.4, KDOWN[1]), (-0.7, 3.5, 14.0), (-1.0, 5.4, KDOWN[1]), fov=38, shake=RUMBLE(0, 20, 0.25)), crowds=arena_crowd("mock"), setParams={"gatesOpen": 1})
    begin(592)  # I heard it! You all heard it!
    S("70_heard", "arenaRed", [KAI(KDOWN[0], KDOWN[1], 42, "aFierce", clips=[HELD("armsSide")], talk=[592, 598])] + HOLD(),
      C((2.2, 6.0, 11.4), (-1.0, 4.8, 7.6), (1.9, 6.0, 10.8), (-1.0, 4.8, 7.6), fov=42), crowds=arena_crowd("mock"), setParams={"gatesOpen": 1},
      sfx=[{"type": "crowd_laugh", "word": 596, "gain": -10}])

    ARB = lambda face="aCold", **kw: A("arbiter", 0, -37.4, kw.pop("yaw", 0), face, y=11, wingOpen=[{"f": 0, "v": 1.15}], flap=0.4, **kw)
    begin(599)  # ARBITER: There is no void in Aetheris.
    S("71_arbiter", "arenaRed", [ARB(talk=[599, 604])], C((1.0, 4.0, -17.5), (0, 14.8, -37.4), (0.8, 4.4, -19.0), (0, 15.0, -37.4), fov=34),
      crowds=arena_crowd("stunned"), setParams={"gatesOpen": 1})
    begin(605)  # Only light, and the garbage that fails to reflect it.
    S("72_light", "arenaRed", [ARB(talk=[605, 614], faces=[(609, "aMock"), (611, "aCold")])],
      C((2.6, 16.2, -30.6), (0, 15.6, -37.4), (2.3, 16.2, -31.4), (0, 15.6, -37.4), fov=34), crowds=arena_crowd("stunned"), setParams={"gatesOpen": 1})
    begin(251.4)  # (a pause) Kai looks up at the balcony
    S("73_kai_up", "arenaRed", [KAI(KDOWN[0], KDOWN[1], 180, "aFear", clips=[HELD("headUp")], faces=[(AT(40), "aSad")])] + HOLD(),
      C((-1.4, 3.6, 4.2), (-1.0, 5.0, KDOWN[1]), (-1.3, 3.5, 4.5), (-1.0, 5.2, KDOWN[1]), fov=38), crowds=arena_crowd("stunned"), setParams={"gatesOpen": 1})
    begin(615)  # ARBITER: Take him out. And mark his file.
    S("74_take", "arenaRed", [ARB(talk=[615, 621], yaw=12)],
      C((-5.4, 14.6, -26.4), (0, 15.4, -37.4), (-5.0, 14.8, -27.2), (0, 15.4, -37.4), fov=38), crowds=arena_crowd("stunned"), setParams={"gatesOpen": 1})
    begin(622)  # From today, Kai of Sector Nine
    S("75_drag", "arenaRed", [KAI(KDOWN[0], KDOWN[1], 180, "aCry", clips=[HELD("reachForward")], path=[{"f": 0, "pos": list(KDOWN)}, {"u": 1, "pos": [-0.6, 13.6]}])] +
      [A("guard", KDOWN[0] + sx * 1.9, KDOWN[1], 0, "aCold", clips=[HELD("walk")], wingOpen=FOLD, path=[{"f": 0, "pos": [KDOWN[0] + sx * 1.9, KDOWN[1]]}, {"u": 1, "pos": [-0.6 + sx * 1.9, 13.6]}], yaw=0) for sx in (-1, 1)],
      C((-1.0, 5.2, 3.0), (-1.0, 4.4, 8.6), (-0.7, 5.2, 8.0), (-0.6, 4.4, 13.8), fov=40), crowds=arena_crowd("mock"), setParams={"gatesOpen": 1},
      sfx=[{"type": "crowd_laugh", "at": 6, "gain": -14}])
    begin(629)  # is barred from the upper rings permanently.
    n = N()
    S("76_barred", "arenaRed", [KAI(-0.6, 15, 180, "aCry", clips=[HELD("reachForward")], path=[{"f": 0, "pos": [-0.6, 15]}, {"u": 0.45, "pos": [0, 41]}])] +
      [A("guard", -0.6 + sx * 1.9, 15, 0, "aCold", clips=[HELD("walk")], wingOpen=FOLD, path=[{"f": 0, "pos": [-0.6 + sx * 1.9, 15]}, {"u": 0.45, "pos": [sx * 1.9, 41]}], yaw=0) for sx in (-1, 1)],
      C((-16, 15, 18), (0, 3, 33), (-15, 15.5, 20), (0, 3, 35), fov=44), crowds=arena_crowd("mock"),
      setParams={"gatesOpen": [{"f": 0, "v": 1}, {"f": int(n * 0.5), "v": 1}, {"f": int(n * 0.72), "v": 0}]},
      vfx=[black_out(n - 26, n - 2)], sfx=[{"type": "gate_slam", "at": int(n * 0.7)}])
    panel(W[629]["t"] - 0.1, 263.2, tone="red", title="SYSTEM", lines=["Kai, Sector Nine", "Upper rings: BARRED", "Duration: Permanent"], typeEndT=W[634]["end"] + 0.2, pos="right", width=0.36)

# two passes: the first finds every shot's cue, the second knows where each shot ends
story(); CUES[:] = [s.get("cue", s.get("cueT")) for s in shots]; NEXT.update({c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}); shots.clear()
story()
for s in shots:
    s["actors"] = [{k: v for k, v in a.items() if v is not None} for a in s["actors"]]
NAMES = ["Kai", "Vance", "Lyra", "Vale", "Aetheris", "Arbiter", "Spire", "Judgment", "Monolith", "Resonance", "Sovereigns", "Wardens", "Vanguard", "Under-Silt", "Foreman",
         "System", "Appraisal", "Trial", "Rim", "Sector", "Nine", "High", "F", "S", "B", "C", "D", "E", "F-Rank", "A-Rank", "Wingless"]
story_json = {"audio": "audio/aetheris_p1.wav", "width": 1920, "height": 1080, "names": NAMES, "sfx": [], "endHoldFrames": 24, "shots": shots, "panels": PANELS,
              "noCaptions": [[200, 224], [418, 432], [563, 579]]}
json.dump(story_json, open(os.path.join(HERE, "story.json"), "w"), indent=1)
lens = [(s["id"], ((fr(NEXT[c]) if NEXT[c] is not None else END) - fr(c)) / 30) for s in shots for c in [s.get("cue", s.get("cueT"))]]
print(f"{len(shots)} shots, {len(PANELS)} panels; shortest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: x[1])[:8]) +
      "; longest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: -x[1])[:6]))
