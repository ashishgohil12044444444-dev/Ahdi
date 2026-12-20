"""Writes story.json for "Aetheris", Episode One, Part 2 (narration from 263.3 s to the end, after a 1.2 s lead; 16:9, 1920x1080).
usage: .venv/bin/python projects/aetheris/p2/make_story.py   (run from the studio folder)
Word numbers below are the episode's own (the full script's words.json): 635 is "People". They are turned into this part's
local numbers (minus 635) when the story is written.
Layout facts mirror src/engine/sets/aetherisSets2.ts:
  siltAlley    walls at x = +-5 from z = 26 to the dead end at -36; rune panels at x = +-4.68 (left z 18, 10, 2, -6, -14, -22; right the
               same + 4); lanterns at (-3.9, 16), (3.9, 4), (-3.9, -8), (3.9, -20), y 7.5; puddles e.g. (0.6, -5.5), (-1.6, -10), (-0.6, 5.2);
               pump at (-3.7, 9), clinic shutter at x 4.48, z 1
  arbiterHall  screen at z -11.6, centre (0, 5.6), 11 x 6.4; columns at x +-9.5, z -9, -1, 7
  sectorEdge   deck top y 0, the broken edge at z -6, lamp post at (6, 2); the city and its rings far off toward -Z, high up
Yaw 0 faces +Z; yaw = atan2(dx, dz) in degrees. Heads are about 4.6 above the feet (Kai 4.4)."""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
OFF = 635                                  # episode word number of this part's first word
def L(n): return n - OFF                   # episode word number -> this part's word index
def WG(n): return W[L(n)]
def tsec(c): return c if isinstance(c, float) else W[c]["t"]
fr = lambda c: round(tsec(c) * 30)
END = round(WJ["speech_end"] * 30) + 30
shots, CUR, CUES, NEXT = [], {}, [], {}

# ---------------------------------------------------------------- scenes
SH = lambda f, e: {"focus": list(f), "extent": e}
SCENES = {
    "alley":    dict(set="siltAlley", look="SILT_NIGHT", shadow=SH((0, 0, -4), 24)),
    "hall":     dict(set="arbiterHall", look="ARBITER_HALL", shadow=SH((0, 0, -4), 18)),
    "edge":     dict(set="sectorEdge", look="EDGE_NIGHT", shadow=SH((0, 0, 2), 16)),
    "skyNight": dict(set="skyCity", look="EDGE_NIGHT", setParams={"platform": False, "fliers": 0}),
}

# ---------------------------------------------------------------- helpers
def A(ch, x, z, yaw0=0, face="aCalm", faces=(), clips=(), **kw):
    """an actor; word numbers in faces, clips, talk and path are the episode's (>= 635); AT(f) means a local frame"""
    yaw = kw.pop("yaw", yaw0)
    a = {"character": ch, "pos": [x, z], **({} if yaw is None else {"yaw": yaw}),
         "faces": [{"f": 0, "v": face}] + [({"word": L(w), "v": v} if w >= 0 else {"f": -w - 1000, "v": v}) for w, v in faces]}
    if clips: a["clips"] = [({"clip": c, "word": L(w)} if w >= 0 else {"clip": c, "at": -w - 1000}) for c, w in clips]
    if "talk" in kw: kw["talk"] = [L(kw["talk"][0]), L(kw["talk"][1])]
    if "path" in kw: kw["path"] = [({**k, "word": L(k["word"])} if "word" in k else k) for k in kw["path"]]
    a.update(kw); return a
AT = lambda f: -1000 - f
HELD = lambda clip: (clip, AT(-10))
def yaw_to(x, z, tx, tz): return round(math.degrees(math.atan2(tx - x, tz - z)), 1)
def KAI(x, z, yaw=180, face="aCalm", **kw): return A("kai", x, z, yaw, face, **kw)
FOLD = [{"f": 0, "v": 0}]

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
def FLASH(f, color="#ffffff", peak=0.85, n=6): return {"type": "fade", "color": color, "keys": [{"f": max(0, f - 1), "v": 0}, {"f": f, "v": peak}, {"f": f + n, "v": 0}]}
SPEED = lambda f0, f1, o=0.6: {"type": "speedLines", "opacity": o, "keys": [{"f": f0 - 1, "v": 0}, {"f": f0, "v": 1}, {"f": f1, "v": 1}, {"f": f1 + 4, "v": 0}]}
def MOTES(centre, box, n=160, hot="#fff0c0", cool="#ffb850", size=0.08, rise=1.2, gain=1.4, wind=(0.3, 0.1)):
    return {"type": "embers", "count": n, "centre": list(centre), "box": list(box), "hot": hot, "cool": cool, "size": size, "rise": rise, "gain": gain, "wind": list(wind)}
GOLD_MOTES = lambda c, b, n=120: MOTES(c, b, n, size=0.07)
VIOLET = lambda c, b, n=70: MOTES(c, b, n, "#d8b0ff", "#6a2ad0", 0.07, 0.8, 1.3)
def RAIN(c=(0, 10, 0), box=(12, 20, 26), n=700, o=0.16): return {"type": "rain", "count": n, "centre": list(c), "box": list(box), "opacity": o, "length": 3.2, "width": 0.02}
def MIST(c, box=(2, 5, 2), n=50, glow="#7a3cff", size=1.6, **kw): return {"type": "darkMist", "centre": list(c), "box": list(box), "count": n, "glow": glow, "size": size, **kw}
def MIST_BURST(pos, f, life=36, spread=4, n=60, size=1.8): return {"type": "darkMist", "count": n, "size": size, "glow": "#8a4cff", "burst": {"start": f, "life": life, "from": list(pos), "spread": spread}}
def VORTEX(c, r=2.6, h=6.5, n=170, keys=None): return {"type": "vortex", "centre": list(c), "radius": r, "height": h, "count": n, **({"keys": keys} if keys else {})}
def LIGHT(pos, color="#9a5cff", i=30, d=14, keys=None): return {"type": "light", "pos": list(pos), "color": color, "intensity": i, "distance": d, **({"keys": keys} if keys else {})}
def thing(kind, keys, **kw): return {"type": "thing", "kind": kind, "keys": keys, **kw}
def black_out(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 0}, {"f": f1, "v": 1}]}
def black_in(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 1}, {"f": f1, "v": 0}]}
def red_pulse(n, period=30, peak=0.22): return {"type": "fade", "color": "#ff1830", "keys": [{"f": k, "v": (peak if (k // (period // 2)) % 2 else 0)} for k in range(0, n + period, period // 2)]}
RAIN_SFX = lambda g=-14: {"type": "rain_light", "dur": "shot", "gain": g}
DRONE = lambda g=-12: {"type": "void_drone", "dur": "shot", "gain": g}

def lying(ch, x, z, yaw, face, **kw):
    """flat on the back, body centred on (x, z)"""
    return A(ch, x, z, yaw, face, rot=[{"f": 0, "v": [-90, 0]}], y=-1.95, **kw)

# ---------------------------------------------------------------- the alley: where everyone stands
KS = (0.2, -6.2)            # Kai, stopped by Darius on his way home (facing -Z)
KX, KZ = 0.6, -3.0          # Kai after the beating: lying, then kneeling, then standing here (facing -Z)
DZ0 = -12.4                 # Darius when he first speaks; he comes on to -10, circles to (-1.6, -8.6), strikes from (-0.8, -9.2)
DO = (0.6, -6.8)            # Darius over the kneeling Kai (facing +Z)
DB = (0.4, -9.6)            # Darius backed away from the void
T1a, T2a = (-2.6, -15.0), (2.8, -14.6)   # his two friends, first
T1, T2 = (-2.4, -12.0), (2.6, -11.6)     # and after they close in
KNEEL = -1.25               # a kneel is a body sunk this far below the cobbles: only in shots that do not see the knees
BLADE = (0.8, -4.6)         # where Erebus rises, out of the shadow of Kai's hand
def DARIUS(x, z, yaw=None, face="aSmirk", sword=True, **kw):
    yaw = yaw_to(x, z, KS[0], KS[1]) if yaw is None else yaw
    return A("darius", x, z, yaw, face, **({"prop": "broadsword"} if sword else {}), wingOpen=kw.pop("wingOpen", [{"f": 0, "v": 0.75}]), flap=0.5, **kw)
def DARIUS_OVER(face="aFierce", raised=True, **kw):
    if raised: kw.setdefault("clips", [HELD("swordUp")]); kw.setdefault("propRot", [90, 0, 0])
    return DARIUS(DO[0], DO[1], 0, face, wingOpen=kw.pop("wingOpen", [{"f": 0, "v": 1.2}]), **kw)
def THUGS(face1="aMock", face2="aSmirk", first=False, **kw):
    c = kw.pop("clips", [HELD("armsCrossed")]); a, b = (T1a, T2a) if first else (T1, T2)
    tx, tz = KS if first else (KX, KZ)
    return [A("thug1", a[0], a[1], yaw_to(*a, tx, tz), face1, clips=c, wingOpen=FOLD, **kw), A("thug2", b[0], b[1], yaw_to(*b, tx, tz), face2, clips=c, wingOpen=FOLD, **kw)]
def KNEELING(face="aHurt", **kw): return KAI(KX, KZ, 180, face, y=KNEEL, **kw)
def STANDING(face="aHurtCold", **kw): return KAI(KX, KZ, 180, face, prop="erebus", propRot=[20, 0, 0], **kw)   # blade forward, a little down
UPRIGHT = lambda f0=0, f1=300, y=1.2: thing("erebus", [{"f": f0, "pos": [BLADE[0], y, BLADE[1]], "rot": [-90, 0, 30]}, {"f": f1, "pos": [BLADE[0], y + 0.3, BLADE[1]], "rot": [-90, 0, 55]}], scale=1.5)
VLIGHT = lambda i=12, d=14: LIGHT((0.8, 6.6, -6.8), "#9a5cff", i, d)

def begin(cue): CUR.clear(); CUR["cue"] = L(cue) if isinstance(cue, int) else cue
def N(): c = CUR["cue"]; nx = NEXT.get(c, "none"); return ((fr(nx) if nx is not None else END) - fr(c)) if NEXT and nx != "none" else 90
def LOC(w): return fr(L(w)) - fr(CUR["cue"])
def S(id, scene, actors, camera, vfx=(), crowds=(), sfx=(), setParams=None, post=None, blur=False, **kw):
    sc = json.loads(json.dumps(SCENES[scene]))
    sp = sc.pop("setParams", {}) or {}
    if setParams: sp.update(setParams)
    cue = CUR["cue"]
    s = {"id": id, **({"cueT": cue} if isinstance(cue, float) else {"cue": cue}), **sc, "setParams": sp, "actors": actors, "camera": camera, "motionBlur": "auto" if blur else "off", **kw}
    if post: s["lookOverrides"] = {"post": post}
    if vfx: s["vfx"] = list(vfx)
    if crowds: s["crowds"] = list(crowds)
    if sfx: s["sfx"] = [({**x, "word": L(x["word"])} if "word" in x else x) for x in sfx]
    shots.append(s)

PANELS = []
def panel(t0, t1, **kw): PANELS.append({"t0": round(t0, 2), "t1": round(t1, 2), **kw})
def te(n, pad=0.0): return WG(n)["end"] + pad
def ts(n, pad=0.0): return WG(n)["t"] + pad

# ======================================================================= the story
def story():
    PANELS.clear()
    VOIDED = {"voidPuddles": 1, "lanterns": 0, "runesBroken": 1, "ripples": 0}
    # --- a thousand small doors ------------------------------------------------------------------------------------------
    begin(635)  # People think discrimination is a sword held to your throat.
    S("01_throat", "alley", [A("guard", 0.4, -1.6, 0, "aCold", prop="rapier", propRot=[70, 0, 0], clips=[HELD("bladeOut")], wingOpen=FOLD),
                            A("worker1", 0.4, 4.6, 180, "aFear", clips=[HELD("cower")], wingOpen=FOLD)],
      C((4.8, 4.6, 1.6), (0.4, 4.0, 1.6), (4.7, 4.5, 1.6), (0.4, 4.0, 1.4), fov=56), vfx=[RAIN((0, 10, 4)), black_in(0, 30)],
      sfx=[RAIN_SFX(-10), {"type": "sword_shing", "at": 30, "gain": -10}])
    panel(0.15, 1.6, tone="gold", title="AETHERIS", lines=["Episode One · Part Two"], typeEndT=1.2, pos="center", width=0.4)
    begin(645)  # It isn't. It's a thousand small doors closing silently before you even reach them.
    S("02_doors", "alley", [KAI(-0.4, 20.5, 180, "aSad", clips=[HELD("walk"), HELD("headDown")], to=[0.2, 13.6])],
      C((0.6, 4.6, 6.0), (-0.2, 4.0, 18), (0.5, 4.5, 6.8), (0.0, 4.0, 15), fov=40), vfx=[RAIN((0, 10, 10))],
      sfx=[RAIN_SFX(-12), {"type": "gate_slam", "word": 651, "gain": -20}, {"type": "gate_slam", "word": 653, "gain": -24}])
    begin(659)  # Access denied. Clean water reserves are restricted to Rank E and above.
    S("03_water", "alley", [KAI(-1.2, 8.6, yaw_to(-1.2, 8.6, -3.7, 9.0), "aSad", clips=[("reachForward", AT(4))], faces=[(661, "aShock"), (667, "aSad")])],
      C((-4.4, 5.0, 11.8), (-1.6, 4.2, 8.8), (-4.3, 5.0, 11.5), (-1.6, 4.2, 8.8), fov=44), vfx=[RAIN((-1, 10, 9))],
      sfx=[RAIN_SFX(-14), {"type": "sys_error", "word": 659, "gain": -6}, {"type": "metal_clank", "at": 8, "gain": -14}])
    panel(ts(659, -0.1), te(670, 0.35), tone="red", title="ACCESS DENIED", lines=["Clean water reserves: restricted", "Required: Rank E and above", "Your rank: F"], typeEndT=te(670), pos="right", width=0.4)
    begin(671)  # Medical aid denied.
    S("04_clinic", "alley", [KAI(0.6, 1.2, 90, "aPain")],
      C((4.2, 4.8, -1.4), (0.6, 4.4, 1.2), (4.1, 4.8, -1.2), (0.6, 4.4, 1.2), fov=40), vfx=[RAIN((1, 10, 3))],
      sfx=[RAIN_SFX(-14), {"type": "sys_error", "word": 672, "gain": -8}])
    panel(ts(671, -0.1), te(673, 0.4), tone="red", title="ACCESS DENIED", lines=["Medical aid: denied"], typeEndT=te(673), pos="right", width=0.34)
    begin(674)  # Priority queue requires winged citizenship.
    S("05_queue", "alley", [A(ch, 3.0, z, 90, f, wingOpen=[{"f": 0, "v": w}]) for ch, z, f, w in (("worker1", 0.2, "aCalm", 0.55), ("worker2", -2.0, "aCold", 0.6), ("thug2", -4.2, "aSmirk", 0.5))] +
      [KAI(2.6, 3.8, 0, "aSad", clips=[HELD("headDown")])],
      C((-2.4, 4.6, 8.6), (2.8, 4.2, -0.6), (-2.2, 4.6, 8.0), (2.8, 4.2, -0.6), fov=42), vfx=[RAIN((0, 10, 3))],
      sfx=[RAIN_SFX(-14), {"type": "sys_blip", "word": 677, "gain": -8}])
    panel(ts(674, -0.1), te(678, 0.5), tone="red", title="ACCESS DENIED", lines=["Priority queue: winged citizens only"], typeEndT=te(678), pos="right", width=0.4)

    # --- Darius ---------------------------------------------------------------------------------------------------------------
    begin(679)  # DARIUS: Look who's still breathing the same air as us.
    S("06_darius", "alley", [DARIUS(0.4, DZ0, 0, "aSmirk", clips=[HELD("walk")], path=[{"f": 0, "pos": [0.4, DZ0 - 3]}, {"u": 0.6, "pos": [0.4, DZ0]}], talk=[679, 687])] + THUGS(first=True),
      C((0.2, 4.4, KS[1] + 1.4), (0.3, 4.4, DZ0 - 1), (0.2, 4.3, KS[1] + 0.8), (0.3, 4.5, DZ0 - 1), fov=40), vfx=[RAIN((0, 10, -9))],
      sfx=[RAIN_SFX(-14), {"type": "riser_fear", "at": 0, "gain": -16}])
    begin(688)  # The famous anomalous void.
    S("07_famous", "alley", [DARIUS(0.4, DZ0, 0, "aMock", talk=[688, 691])] + THUGS("aLaugh", "aMock", first=True, clips=[HELD("laughHard")]),
      C((1.8, 4.9, DZ0 + 5.8), (0.4, 4.6, DZ0), (1.7, 4.9, DZ0 + 5.4), (0.4, 4.6, DZ0), fov=40), vfx=[RAIN((0, 10, DZ0 + 3))],
      sfx=[RAIN_SFX(-14), {"type": "crowd_laugh", "at": 10, "gain": -20}])
    begin(692)  # KAI: I'm not looking for a fight, Darius. I'm just going home.
    S("08_home", "alley", [KAI(KS[0], KS[1], 180, "aSad", talk=[692, 702], faces=[(699, "aCalm")]), DARIUS(0.4, DZ0, 0, "aSmirk")],
      C((-0.9, 4.5, DZ0 + 1.8), (0.2, 4.3, KS[1]), (-0.85, 4.5, DZ0 + 2.1), (0.2, 4.3, KS[1]), fov=42), vfx=[RAIN((0, 10, KS[1] - 2))], sfx=[RAIN_SFX(-14)])
    begin(703)  # DARIUS: Home? You don't have a home, F-Rank. You have a crawlspace.
    S("09_crawl", "alley", [DARIUS(0.4, DZ0 + 2.4, 0, "aMock", clips=[HELD("walk")], path=[{"f": 0, "pos": [0.4, DZ0]}, {"u": 0.5, "pos": [0.4, DZ0 + 2.4]}], talk=[703, 713]), KAI(KS[0], KS[1], 180, "aGlare")],
      C((3.6, 4.8, -2.8), (0.3, 4.4, -8.6), (3.5, 4.8, -3.1), (0.3, 4.4, -8.8), fov=40), vfx=[RAIN((0, 10, KS[1] - 2))], sfx=[RAIN_SFX(-14)])
    begin(714)  # Funny thing, the Arbiter mentioned you had a loud mouth today.
    S("10_mouth", "alley", [DARIUS(-1.6, -8.6, yaw_to(-1.6, -8.6, *KS), "aSmirk", clips=[HELD("walk")], path=[{"f": 0, "pos": [0.4, DZ0 + 2.4]}, {"u": 0.8, "pos": [-1.6, -8.6]}], talk=[714, 724]),
                            KAI(KS[0], KS[1], 200, "aGlare"),
                            A("thug1", T1[0], T1[1], 40, "aMock", clips=[HELD("walk")], wingOpen=FOLD, path=[{"f": 0, "pos": list(T1a)}, {"u": 1, "pos": list(T1)}]),
                            A("thug2", T2[0], T2[1], -30, "aSmirk", clips=[HELD("walk")], wingOpen=FOLD, path=[{"f": 0, "pos": list(T2a)}, {"u": 1, "pos": list(T2)}])],
      C((4.2, 6.2, KS[1] + 5.2), (-0.6, 3.6, -9.0), (3.9, 6.3, KS[1] + 4.8), (-0.6, 3.6, -9.0), fov=42), vfx=[RAIN((0, 10, -6))], sfx=[RAIN_SFX(-14)])
    begin(725)  # Thought we'd teach you how to keep it shut.
    S("11_shut", "alley", [DARIUS(-0.8, -9.2, None, "aGlare", talk=[725, 733], clips=[("swordUp", AT(LOC(731)))], propRot=[90, 0, 0],
                                   wingOpen=[{"f": 0, "v": 0.75}, {"f": LOC(731), "v": 0.8}, {"f": LOC(731) + 6, "v": 1.2}])],
      C((-2.8, 3.4, -3.6), (-0.8, 5.6, -9.2), (-2.75, 3.3, -3.9), (-0.8, 6.0, -9.2), fov=48), vfx=[RAIN((0, 10, -7)), GOLD_MOTES((-0.8, 6, -9.8), (4, 4, 1.5), 30)],
      sfx=[RAIN_SFX(-14), {"type": "wing_burst", "word": 731, "gain": -6}, {"type": "sword_shing", "word": 732, "gain": -4}])

    # --- the beating ------------------------------------------------------------------------------------------------------
    begin(734)
    k = 40  # A C-Rank broadsword moves faster than an unaugmented human eye can track.
    S("12_strike", "alley", [DARIUS(-0.8, -9.2, None, "aFierce", clips=[HELD("swordUp"), ("punchR", AT(k))], propRot=[90, 0, 0], wingOpen=[{"f": 0, "v": 1.2}]),
                             KAI(KS[0], KS[1], 180, "aShock", faces=[(AT(k + 2), "aHurtPain")], clips=[("hitBack", AT(k + 2))],
                                 air=[{"f": 0, "pos": [KS[0], 0, KS[1]]}, {"f": k + 2, "pos": [KS[0], 0, KS[1]]}, {"f": k + 8, "pos": [0.5, 0.6, -4.4]}, {"f": k + 14, "pos": [KX, -1.95, KZ]}],
                                 rot=[{"f": 0, "v": [0, 0]}, {"f": k + 2, "v": [0, 0]}, {"f": k + 8, "v": [-50, 0]}, {"f": k + 14, "v": [-90, 0]}])],
      C((-4.2, 4.2, -1.0), (0.3, 3.4, -5.5), (-4.1, 4.0, -0.9), (0.4, 2.4, -4.6), fov=46, shake=IMPACT(k + 2, 0.9)),
      vfx=[RAIN((0, 10, -6)), SPEED(k - 1, k + 6, 0.7), BURST((0.2, 4.6, -6.4), k + 2, 2.4, "#ffe7a0"), FLASH(k + 2, "#fff4d0", 0.5, 4)],
      sfx=[RAIN_SFX(-14), {"type": "swing", "at": k - 3}, {"type": "punch", "at": k + 2}, {"type": "whoosh_quick", "at": k + 3, "gain": -6}], blur=True)
    begin(746)  # Kai had no wings to lift him.
    S("13_fall", "alley", [lying("kai", KX, KZ, 180, "aHurtPain", clips=[HELD("sprawl")])],
      C((4.6, 4.4, -1.0), (KX, 0.6, -3.2), (4.5, 4.2, -1.2), (KX, 0.6, -3.2), fov=48), vfx=[RAIN((0, 8, KZ)), {"type": "dustBurst", "pos": [KX, 0.2, KZ], "start": 0, "count": 10, "size": 1.6}],
      sfx=[RAIN_SFX(-12), {"type": "splash", "at": 0, "gain": -4}, {"type": "body_fall", "at": 0, "gain": -6}])
    begin(753)  # No System buff to harden his skin.
    S("14_skin", "alley", [lying("kai", KX, KZ, 180, "aHurtPain", clips=[HELD("sprawl")])],
      C((1.2, 3.6, -3.4), (KX, 1.0, -1.3), (1.15, 3.4, -3.2), (KX, 1.0, -1.3), fov=34),
      vfx=[RAIN((KX, 6, KZ + 1), (6, 12, 8), 500, 0.2)], sfx=[RAIN_SFX(-10)])
    begin(760)  # Only instinct, and seventeen years of refusing to stay down.
    n = N()
    S("15_up", "alley", [KAI(KX, KZ, 180, "aHurt", clips=[HELD("headDown"), ("headUp", AT(int(n * 0.7)))],
                            air=[{"f": 0, "pos": [KX, -1.95, KZ]}, {"f": int(n * 0.15), "pos": [KX, -1.95, KZ]}, {"f": int(n * 0.7), "pos": [KX, KNEEL, KZ]}],
                            rot=[{"f": 0, "v": [-90, 0]}, {"f": int(n * 0.15), "v": [-90, 0]}, {"f": int(n * 0.45), "v": [-30, 0]}, {"f": int(n * 0.7), "v": [6, 0]}])],
      C((KX + 0.8, 2.2, KZ - 5.6), (KX, 2.4, KZ), (KX + 0.8, 2.6, KZ - 5.0), (KX, 3.2, KZ), fov=40), vfx=[RAIN((0, 8, KZ - 3))],
      sfx=[RAIN_SFX(-12), {"type": "riser", "word": 766, "gain": -14}])
    begin(770)  # DARIUS: Stay down, wingless. That's the only thing the System designed you to do.
    S("16_stay", "alley", [DARIUS_OVER("aCold", raised=False, talk=[770, 782]), KNEELING("aHurt", clips=[HELD("headUp")])],
      C((0.7, 2.2, -4.0), (0.6, 5.0, DO[1]), (0.7, 2.1, -4.2), (0.6, 5.2, DO[1]), fov=46), vfx=[RAIN((0, 10, -5))], sfx=[RAIN_SFX(-13)])
    begin(783)  # Darius raised the bronze blade overhead.
    S("17_raise", "alley", [DARIUS_OVER("aFierce", clips=[("swordUp", AT(6))]), KNEELING("aHurt", clips=[HELD("headUp")])],
      C((2.6, 1.2, -3.2), (0.6, 6.4, DO[1]), (2.4, 1.0, -3.4), (0.6, 7.0, DO[1]), fov=50), vfx=[RAIN((0, 10, -5))],
      sfx=[RAIN_SFX(-13), {"type": "sword_shing", "at": 8, "gain": -4}])
    begin(789)  # Light flared. Blinding, merciless, absolute.
    S("18_flare", "alley", [DARIUS_OVER("aFierce", wingOpen=[{"f": 0, "v": 1.25}]), KNEELING("aHurtPain", clips=[("guard", AT(LOC(791)))])],
      C((-2.0, 2.0, -0.6), (0.6, 7.6, DO[1]), (-1.8, 2.2, -1.0), (0.6, 7.8, DO[1]), fov=48),
      vfx=[RAIN((0, 10, -5)), BURST((1.0, 8.8, DO[1]), 0, 3.4, "#fff0b0"), FLASH(LOC(791), "#fff6d8", 0.75, 10), BURST((1.0, 8.8, DO[1]), LOC(791), 5.0, "#ffffff"),
           GOLD_MOTES((0.6, 7, DO[1] - 0.6), (4, 4, 2), 30), LIGHT((0.8, 8.2, DO[1] + 0.4), "#ffe0a0", 60, 18)],
      sfx=[RAIN_SFX(-14), {"type": "chime_gold", "at": 0, "gain": -6}, {"type": "riser_burst", "word": 791, "gain": -6}])

    # --- the frozen second -----------------------------------------------------------------------------------------------
    begin(794)  # And in that frozen second, as the System's glowing red letters hovered over Kai's bleeding face,
    S("19_frozen", "alley", [KNEELING("aHurtPain", clips=[HELD("headUp")], faces=[(803, "aHurt")])],
      C((KX + 0.05, 3.3, KZ - 3.0), (KX, 3.15, KZ), (KX + 0.05, 3.25, KZ - 2.0), (KX, 3.15, KZ), fov=36, ease="linear"),
      vfx=[{"type": "fade", "color": "#000000", "keys": [{"f": 0, "v": 0.25}, {"f": 30, "v": 0.15}]}, LIGHT((0.8, 7, -5.4), "#ffe0a0", 30, 14)],
      sfx=[{"type": "rain_light", "dur": "shot", "gain": -26}, {"type": "boom_low", "at": 0, "gain": -8}])
    begin(810)  # SYSTEM: Warning: hostile termination imminent. No intervention authorized.
    S("20_warning", "alley", [KNEELING("aHurtShock", clips=[HELD("headUp")]), DARIUS_OVER("aFierce", wingOpen=[{"f": 0, "v": 1.25}])],
      C((7.4, 4.4, -4.8), (0.6, 5.0, -4.9), (7.0, 4.4, -4.8), (0.6, 5.2, -4.9), fov=46),
      vfx=[red_pulse(200, 24, 0.12), LIGHT((0.8, 7, -5.4), "#ffe0a0", 30, 14)],
      sfx=[{"type": "rain_light", "dur": "shot", "gain": -24}, {"type": "sys_error", "word": 810, "gain": -4}, {"type": "sys_glitch", "word": 814, "gain": -8}])
    panel(ts(810, -0.1), te(816, 0.6), tone="red", title="WARNING", glitch=True, lines=["Hostile termination: imminent", "Intervention: not authorized"], typeEndT=te(816), pos="right", width=0.4)

    # --- the dark answers ------------------------------------------------------------------------------------------------
    begin(817)  # something inside the boy broke.
    S("21_broke", "alley", [KNEELING("aHurtPain", faces=[(821, "aHurt")])],
      C((KX + 0.05, 3.3, KZ - 3.6), (KX, 3.2, KZ), (KX + 0.05, 3.3, KZ - 3.2), (KX, 3.2, KZ), fov=34),
      vfx=[VIOLET((KX, 3.2, KZ - 0.5), (1.6, 1.2, 1.0), 24), LIGHT((KX, 3.2, KZ - 1.8), "#9a5cff", 10, 6, keys=[{"f": 0, "v": 0}, {"f": LOC(821), "v": 0}, {"f": LOC(821) + 4, "v": 1}])],
      sfx=[{"type": "boom_low", "word": 821, "gain": -4}, {"type": "sys_glitch", "word": 821, "gain": -12}])
    begin(822)  # KAI: If the light won't claim me... then let the dark answer!
    S("22_answer", "alley", [KNEELING("aHurt", talk=[822, 832], clips=[HELD("headUp"), ("castForward", AT(LOC(828)))], faces=[(828, "aFierce")]), DARIUS_OVER("aFierce", wingOpen=[{"f": 0, "v": 1.25}])],
      C((1.8, 2.2, -6.2), (KX, 3.3, KZ), (1.7, 2.2, -5.8), (KX, 3.3, KZ), fov=40, shake=RUMBLE(LOC(831), 20, 0.4)),
      vfx=[RAIN((0, 10, -4)), LIGHT((0.8, 7, -5.4), "#ffe0a0", 28, 14), FLASH(LOC(832), "#2a0a4a", 0.7, 10)],
      sfx=[RAIN_SFX(-14), {"type": "shadow_rise", "word": 829, "gain": -2}])
    begin(833)  # The puddles on the cobblestones stopped rippling.
    S("23_ripple", "alley", [], C((-0.2, 0.9, -13.0), (-1.6, 0.0, -10.0), (-0.25, 0.85, -12.7), (-1.6, 0.0, -10.0), fov=40),
      setParams={"ripples": [{"f": 0, "v": 1}, {"f": LOC(838), "v": 1}, {"f": LOC(839), "v": 0}]},
      vfx=[RAIN((-1, 8, -11), o=0.12)], sfx=[{"type": "rain_light", "dur": "shot", "gain": -16}, DRONE(-18)])
    begin(840)  # Then they turned black.
    S("24_black", "alley", [], C((2.6, 3.6, 5.4), (-0.2, 0.0, -4.0), (2.4, 3.4, 5.0), (-0.2, 0.0, -4.0), fov=44),
      setParams={"ripples": 0, "voidPuddles": [{"f": 0, "v": 0}, {"f": LOC(843), "v": 1, "ease": "easeInCubic"}]},
      vfx=[VIOLET((0, 0.6, -2), (6, 1, 14), 40)], sfx=[DRONE(-12), {"type": "mist_hiss", "dur": "shot", "gain": -18}])
    begin(844)  # Not muddy. Not shadowed.
    S("25_not", "alley", [], C((1.0, 1.4, 7.6), (-0.6, 0.0, 5.2), (0.9, 1.3, 7.4), (-0.6, 0.0, 5.2), fov=38),
      setParams={"ripples": 0, "voidPuddles": 1}, vfx=[VIOLET((-0.6, 0.4, 5.2), (3, 0.6, 2), 8)], sfx=[DRONE(-12)])
    begin(848)  # Absolute, light-drinking obsidian.
    S("26_obsidian", "alley", [KNEELING("aFierce"), DARIUS_OVER("aShock")],
      C((0.2, 9.6, 10.0), (0.4, 0.0, -6.0), (0.2, 10.4, 8.4), (0.4, 0.0, -6.0), fov=44),
      setParams={"ripples": 0, "voidPuddles": 1, "lanterns": [{"f": 0, "v": 1}, {"f": 60, "v": 0.85}]}, vfx=[RAIN((0, 10, 2), o=0.1)], sfx=[DRONE(-10)])

    # --- Darius loses the light ---------------------------------------------------------------------------------------------
    begin(851)  # DARIUS: What is this? Hey, my sword!
    S("27_what", "alley", [DARIUS_OVER("aShock", raised=False, talk=[851, 856], clips=[HELD("bladeOut")], propRot=[90, 0, 0], wingOpen=[{"f": 0, "v": 1.2}, {"f": 50, "v": 0.9}])],
      C((-0.4, 4.6, -3.6), (0.6, 4.6, DO[1]), (-0.3, 4.6, -3.9), (0.6, 4.6, DO[1]), fov=38),
      setParams=VOIDED, vfx=[MIST((1.0, 3.2, -5.2), (0.6, 1.4, 2.4), 26, size=0.9), LIGHT((0.6, 4, -3.8), "#7a4cff", 14, 10)], sfx=[DRONE(-12), {"type": "mist_hiss", "dur": "shot", "gain": -14}])
    begin(857)  # Why is my aura dying?
    S("28_aura", "alley", [DARIUS_OVER("aFear", raised=False, talk=[857, 861], wingOpen=[{"f": 0, "v": 1.0}, {"f": 45, "v": -0.6}], clips=[HELD("cower")])],
      C((2.4, 4.2, -2.6), (0.6, 4.8, DO[1]), (2.2, 4.2, -3.0), (0.6, 4.8, DO[1]), fov=42),
      setParams=VOIDED, vfx=[MIST((0.6, 3.0, DO[1] - 0.6), (3, 3, 1.4), 30, size=1.4), LIGHT((0.6, 4, -3.8), "#7a4cff", 14, 10)], sfx=[DRONE(-12), {"type": "wing_burst", "at": 6, "gain": -14}])
    begin(862)  # Every lantern in the alley went dark.
    n = N()
    S("29_lanterns", "alley", [KNEELING("aFierce"), DARIUS_OVER("aFear", raised=False, wingOpen=[{"f": 0, "v": -0.6}], clips=[HELD("cower")])] + THUGS("aFear", "aShock", clips=[HELD("cower")]),
      C((0.0, 5.2, 14.0), (0.2, 4.6, -8.0), (0.0, 5.2, 13.0), (0.2, 4.6, -8.0), fov=40),
      setParams={**VOIDED, "lanterns": [{"f": 0, "v": 1}, {"f": int(n * 0.65), "v": 0}]}, vfx=[RAIN((0, 10, 4), o=0.1)],
      sfx=[DRONE(-12)] + [{"type": "lantern_out", "at": int(n * u), "gain": -6} for u in (0.2, 0.38, 0.5, 0.62)])
    begin(869)  # Every glowing rune along the stone walls cracked and bled black mist.
    S("30_runes", "alley", [], C((-1.2, 3.6, -3.0), (-4.68, 3.2, -6.0), (-1.4, 3.6, -3.6), (-4.68, 3.4, -6.0), fov=38),
      setParams={**VOIDED, "runesBroken": [{"f": 0, "v": 0}, {"f": LOC(876), "v": 0.2}, {"f": LOC(877), "v": 1}], "runes": 0.8},
      vfx=[MIST((-4.4, 2.4, -6.0), (0.4, 5, 2.2), 46, size=1.3, keys=[{"f": 0, "v": 0}, {"f": LOC(877), "v": 0}, {"f": LOC(879), "v": 1}]), LIGHT((-2.5, 3.6, -5.0), "#5fd0ff", 10, 8)],
      sfx=[DRONE(-14), {"type": "metal_clank", "word": 876, "gain": -10}, {"type": "mist_hiss", "word": 878, "dur": 3.0, "gain": -6}])

    # --- something rose ----------------------------------------------------------------------------------------------------
    begin(881)  # And from the shadow cast by Kai's own trembling hand,
    S("31_hand", "alley", [KNEELING("aHurt", clips=[HELD("reachForward")])],
      C((1.0, 2.6, -7.8), (0.9, 2.4, -4.0), (1.0, 2.5, -7.5), (0.9, 2.3, -4.0), fov=46, shake=RUMBLE(0, 90, 0.12)),
      setParams=VOIDED, vfx=[VIOLET((0.8, 0.4, BLADE[1]), (2, 0.6, 1.6), 10), LIGHT((1.6, 0.8, -5.4), "#7a3cff", 6, 6)], sfx=[DRONE(-10)])
    begin(891)  # something rose.
    n = N()
    S("32_rose", "alley", [KNEELING("aHurtShock", clips=[HELD("reachForward")])],
      C((2.8, 2.6, -8.4), (0.8, 2.6, BLADE[1]), (2.7, 2.6, -8.2), (0.8, 3.6, BLADE[1]), fov=40),
      setParams=VOIDED, vfx=[thing("erebus", [{"f": 0, "pos": [BLADE[0], -4.6, BLADE[1]], "rot": [-90, 0, 0]}, {"f": 4, "pos": [BLADE[0], -4.6, BLADE[1]], "rot": [-90, 0, 0]}, {"f": n - 4, "pos": [BLADE[0], 1.2, BLADE[1]], "rot": [-90, 0, 30], "ease": "out"}], scale=1.5),
                             MIST_BURST((BLADE[0], 0.2, BLADE[1]), 2, 40, 3.2), VIOLET((BLADE[0], 2, BLADE[1]), (2, 4, 2), 20), LIGHT((1.6, 1.2, -6.4), "#9a5cff", 14, 10)],
      sfx=[{"type": "shadow_rise", "at": 0, "lead": 2.4}, {"type": "blade_hum", "dur": "shot", "gain": -10}])
    begin(893)  # SYSTEM: Warning. Warning. Unrecognized entity. Code: error zero zero zero. Blade signature exceeds measurement.
    S("33_entity", "alley", [KNEELING("aHurtShock", clips=[HELD("reachForward")])],
      C((1.6, 3.0, -9.6), (0.8, 3.2, -4.0), (1.5, 3.1, -9.0), (0.8, 3.2, -4.0), fov=40),
      setParams=VOIDED, vfx=[UPRIGHT(0, 220), MIST((BLADE[0], 0.0, BLADE[1]), (1.6, 4, 1.6), 40, size=1.2), LIGHT((1.6, 1.2, -6.4), "#9a5cff", 14, 10), VIOLET((BLADE[0], 2.5, BLADE[1]), (2.4, 4, 2), 20)],
      sfx=[{"type": "blade_hum", "dur": "shot", "gain": -12}, {"type": "sys_error", "word": 893, "gain": -4}, {"type": "sys_error", "word": 894, "gain": -6}, {"type": "sys_glitch", "word": 897, "gain": -6}, {"type": "sys_glitch", "word": 902, "gain": -6}])
    panel(ts(893, -0.1), te(905, 0.7), tone="red", title="WARNING", glitch=True, lines=["Unrecognized entity", "Code: ERROR 000", "Blade signature: exceeds measurement"], typeEndT=te(905), pos="right", width=0.42)

    # --- Erebus ------------------------------------------------------------------------------------------------------------
    begin(906)  # EREBUS: Seventeen years beneath their heels... and only now do you call my name?
    S("34_seventeen", "alley", [KNEELING("aHurtShock", clips=[HELD("headUp")])], C((1.8, 1.4, -8.6), (0.8, 3.8, BLADE[1]), (1.7, 1.5, -8.2), (0.8, 4.0, BLADE[1]), fov=40),
      setParams=VOIDED, vfx=[UPRIGHT(), MIST((BLADE[0], 0.0, BLADE[1] + 0.2), (2.4, 3, 1.4), 20, size=1.2, glowAmt=0.7), LIGHT((0.8, 6.5, -6.4), "#9a5cff", 20, 14), VIOLET((BLADE[0], 3, BLADE[1]), (3, 4, 2), 20)],
      sfx=[{"type": "blade_hum", "dur": "shot", "gain": -8}, DRONE(-12)])
    begin(919)  # KAI: Who... what are you?
    S("35_who", "alley", [KNEELING("aHurtShock", talk=[919, 922])],
      C((KX + 0.1, 3.3, KZ - 2.6), (KX, 3.2, KZ), (KX + 0.1, 3.3, KZ - 2.3), (KX, 3.2, KZ), fov=34),
      setParams=VOIDED, vfx=[LIGHT((0.8, 1.4, -5.8), "#9a5cff", 10, 8)], sfx=[{"type": "blade_hum", "dur": "shot", "gain": -12}])
    begin(923)  # EREBUS: I am what the sky buried before it learned to fly.
    S("36_buried", "alley", [KNEELING("aHurtShock", clips=[HELD("headUp")])], C((1.4, 0.5, -7.6), (0.8, 7.0, -4.4), (1.35, 0.55, -7.3), (0.8, 7.6, -4.4), fov=54),
      setParams=VOIDED, vfx=[UPRIGHT(), MIST((BLADE[0], 0.0, BLADE[1] + 1.0), (3, 12, 2), 40, size=2.0, speed=0.18, glowAmt=0.7), LIGHT((0.8, 6.0, -6.6), "#9a5cff", 14, 14)],
      sfx=[{"type": "blade_hum", "dur": "shot", "gain": -10}, {"type": "wind_high", "dur": "shot", "gain": -20}])
    begin(934)  # I am the shadow they fear to cast.
    S("37_fear", "alley", [DARIUS(DB[0], DB[1], 0, "aFear", wingOpen=[{"f": 0, "v": -0.6}], clips=[HELD("cower")]),
                           A("thug1", -2.0, -12.4, 20, "aFear", clips=[HELD("cower")], wingOpen=FOLD), A("thug2", 2.4, -12.2, -20, "aShock", clips=[HELD("cower")], wingOpen=FOLD)],
      C((0.9, 3.8, -5.4), (0.4, 4.2, DB[1]), (0.9, 3.8, -5.8), (0.4, 4.2, DB[1]), fov=40),
      setParams=VOIDED, vfx=[LIGHT((0.6, 3, -6.6), "#9a5cff", 26, 12), MIST((0.4, 0, DB[1] - 0.6), (6, 3, 3), 30, size=1.6)], sfx=[{"type": "blade_hum", "dur": "shot", "gain": -12}])
    begin(942)  # I am Erebus.
    k = LOC(944)
    S("38_erebus", "alley", [KNEELING("aFierce", clips=[HELD("reachForward")], show=[0, k]), KNEELING("aFierce", prop="erebus", propRot=[90, 0, 0], clips=[HELD("swordUp")], show=[k, 9999])],
      C((-2.4, 2.8, -7.6), (0.7, 3.8, KZ - 0.4), (-2.2, 2.9, -7.2), (0.7, 4.4, KZ - 0.4), fov=44, shake=IMPACT(k, 0.7)),
      setParams=VOIDED, vfx=[thing("erebus", [{"f": 0, "pos": [BLADE[0], 1.5, BLADE[1]], "rot": [-90, 0, 55]}], show=[0, k]), BURST((1.0, 6.0, KZ - 0.2), k, 4.2, "#b070ff"), FLASH(k, "#6a2acc", 0.55, 8),
                             MIST_BURST((0.8, 2.4, KZ - 0.4), k, 40, 4.5, 70), LIGHT((0.8, 6.0, KZ - 3.0), "#9a5cff", 20, 14)],
      sfx=[{"type": "blade_hum", "dur": "shot", "gain": -10}, {"type": "boom_low", "at": k, "gain": -2}, {"type": "riser_burst", "at": k, "gain": -8}])
    panel(ts(944, 0.1), ts(944, 2.4), tone="violet", title="EREBUS", lines=["Primordial shadow"], typeEndT=ts(944, 1.0), pos="center", width=0.34)

    # --- Kai stands ----------------------------------------------------------------------------------------------------------
    begin(945)  # Kai stood slowly.
    n = N()
    S("39_stood", "alley", [STANDING("aHurtCold", clips=[HELD("headDown"), ("headUp", AT(int(n * 0.75)))], air=[{"f": 0, "pos": [KX, KNEEL, KZ]}, {"f": int(n * 0.85), "pos": [KX, 0, KZ]}])],
      C((KX + 0.2, 4.4, KZ - 4.8), (KX, 4.0, KZ), (KX + 0.2, 4.5, KZ - 4.6), (KX, 4.4, KZ), fov=36),
      setParams=VOIDED, vfx=[VLIGHT()], sfx=[{"type": "blade_hum", "dur": "shot", "gain": -10}])
    begin(948)  # The wind swirled around him in a silent vortex.
    S("40_vortex", "alley", [STANDING()],
      TK([(0, (6.0, 3.0, KZ - 3.6), (KX, 3.4, KZ)), (150, (-4.2, 4.0, KZ - 5.6), (KX, 3.8, KZ), "easeInOutSine")], fov=44),
      setParams=VOIDED, vfx=[VORTEX((KX, 0.2, KZ), 2.8, 7, 200, keys=[{"f": 0, "v": 0}, {"f": 20, "v": 1}]), MIST((KX, 0, KZ), (3, 2, 3), 30, size=1.4, swirl=2.4), VLIGHT()],
      sfx=[{"type": "wind_high", "dur": "shot", "gain": -8}, {"type": "blade_hum", "dur": "shot", "gain": -14}])
    begin(957)  # DARIUS: Stay back! I'm C-Rank! I'll...
    S("41_back", "alley", [DARIUS(DB[0], DB[1], 0, "aFear", talk=[957, 961], clips=[HELD("bladeOut")], propRot=[90, 0, 0], wingOpen=[{"f": 0, "v": -0.6}])],
      C((1.2, 4.6, -5.6), (0.4, 4.6, DB[1]), (1.1, 4.6, -6.0), (0.4, 4.6, DB[1]), fov=38, shake=RUMBLE(0, 60, 0.15)),
      setParams=VOIDED, vfx=[LIGHT((0.6, 4, -6.6), "#9a5cff", 20, 10)], sfx=[{"type": "wind_high", "dur": "shot", "gain": -14}])
    begin(962)  # Kai didn't even step forward.
    S("42_still", "alley", [STANDING()],
      C((0.3, 1.2, -8.6), (KX, 4.2, KZ), (0.3, 1.2, -8.3), (KX, 4.4, KZ), fov=44),
      setParams=VOIDED, vfx=[VORTEX((KX, 0.2, KZ), 2.8, 7, 160), VLIGHT()], sfx=[{"type": "wind_high", "dur": "shot", "gain": -14}])
    begin(967)  # He raised Erebus by two inches.
    S("43_inches", "alley", [STANDING(clips=[("liftSlight", AT(LOC(969)))])],
      C((4.2, 3.0, -4.2), (1.3, 2.2, -5.2), (4.1, 3.0, -4.3), (1.3, 2.4, -5.2), fov=40),
      setParams=VOIDED, vfx=[LIGHT((3.0, 2.4, -6.2), "#9a5cff", 8, 8), VIOLET((1.4, 2.2, -5.6), (1, 1, 3), 8)], sfx=[{"type": "blade_hum", "dur": "shot", "gain": -6}])
    begin(973)  # The shadow along the blade's edge caught the bronze broadsword and devoured it whole.
    k0, k1 = LOC(979), LOC(986)
    S("44_devour", "alley", [DARIUS(DB[0], DB[1], 0, "aFear", clips=[HELD("bladeOut")], propRot=[90, 0, 0], wingOpen=[{"f": 0, "v": -0.6}], propLen=[{"f": 0, "v": 1}, {"f": k0, "v": 1}, {"f": k1, "v": 0.12}], faces=[(984, "aShock")]),
                             STANDING(clips=[HELD("liftSlight")])],
      C((5.8, 3.8, -6.2), (0.5, 3.2, -6.4), (5.6, 3.8, -6.3), (0.4, 3.2, -6.8), fov=44),
      setParams=VOIDED, vfx=[MIST((-0.4, 3.0, -6.6), (0.6, 1.0, 4.0), 36, size=0.8, speed=0.6, keys=[{"f": 0, "v": 0}, {"f": k0, "v": 0}, {"f": k0 + 6, "v": 1}, {"f": k1 + 10, "v": 1}, {"f": k1 + 30, "v": 0}]),
                             MIST_BURST((-0.4, 3.4, -7.0), k1 - 4, 34, 2.6, 50, 1.2), LIGHT((0.6, 5.0, -6.4), "#9a5cff", 12, 10)],
      sfx=[{"type": "devour", "word": 979, "gain": -2}, {"type": "blade_hum", "dur": "shot", "gain": -14}])
    begin(987)  # DARIUS: My sword... it's gone...
    S("45_gone", "alley", [DARIUS(DB[0], DB[1], 0, "aShock", clips=[HELD("bladeOut")], propRot=[90, 0, 0], wingOpen=[{"f": 0, "v": -0.6}], propLen=[{"f": 0, "v": 0.12}], talk=[987, 990])],
      C((3.0, 4.6, -7.4), (0.4, 4.2, DB[1]), (2.9, 4.6, -7.6), (0.4, 4.2, DB[1]), fov=40),
      setParams=VOIDED, vfx=[LIGHT((1.6, 5, -7.0), "#9a5cff", 10, 8), MIST((-0.4, 3.4, DB[1] + 1.2), (0.8, 2, 0.8), 14, size=0.7)], sfx=[DRONE(-14)])

    # --- the System re-evaluates ---------------------------------------------------------------------------------------------
    begin(991)  # SYSTEM: Re-evaluation initiated. Host: Kai. Wing span: zero. Blade form: Erebus, primordial shadow. Previous classification deleted.
    S("46_reeval", "alley", [STANDING()],
      TK([(0, (-3.6, 4.4, KZ - 4.4), (KX, 4.2, KZ)), (240, (3.8, 4.8, KZ - 4.0), (KX, 4.4, KZ), "easeInOutSine")], fov=40),
      setParams=VOIDED, vfx=[VORTEX((KX, 0.2, KZ), 2.6, 6, 120, keys=[{"f": 0, "v": 0.8}, {"f": 200, "v": 0.3}]), VLIGHT(), VIOLET((KX, 3, KZ), (4, 5, 4), 20)],
      sfx=[{"type": "sys_open", "word": 991, "gain": -4}, {"type": "sys_blip", "word": 993}, {"type": "sys_blip", "word": 995}, {"type": "sys_blip", "word": 998}, {"type": "sys_glitch", "word": 1003, "gain": -6}, {"type": "blade_hum", "dur": "shot", "gain": -16}])
    panel(ts(991, -0.1), te(1005, 0.8), tone="violet", title="RE-EVALUATION", lines=["Host: Kai", "Wing span: Zero", "Blade form: EREBUS (primordial shadow)", "Previous classification: DELETED"],
          typeEndT=te(1005), pos="right", width=0.44)
    begin(1006)  # KAI: You wanted to know what the anomalous void was?
    S("47_wanted", "alley", [STANDING(talk=[1006, 1014])],
      C((KX - 0.4, 4.4, KZ - 3.8), (KX, 4.3, KZ), (KX - 0.35, 4.4, KZ - 3.4), (KX, 4.3, KZ), fov=34), setParams=VOIDED, vfx=[VLIGHT()],
      sfx=[{"type": "blade_hum", "dur": "shot", "gain": -16}])
    begin(1015)  # You're looking at it.
    S("48_looking", "alley", [STANDING("aHurtCold", talk=[1015, 1018], faces=[(1017, "aSmirk")]), DARIUS(DB[0], DB[1], 0, "aFear", sword=False, wingOpen=[{"f": 0, "v": -0.6}], clips=[HELD("cower")])],
      C((2.2, 3.0, -11.8), (KX, 4.4, KZ), (2.1, 3.0, -11.4), (KX, 4.4, KZ), fov=40), setParams=VOIDED, vfx=[VLIGHT()],
      sfx=[{"type": "blade_hum", "dur": "shot", "gain": -12}, {"type": "boom_low", "word": 1018, "gain": -10}])
    begin(1019)  # Darius fled before Kai could even lower the blade.
    S("49_fled", "alley", [STANDING(clips=[HELD("liftSlight")])] +
      [A(ch, x, z, 180, "aFear", clips=[HELD("runLeaning")], wingOpen=w, path=[{"f": 0, "pos": [x, z]}, {"u": 1, "pos": [x * 0.5, -32]}]) for ch, x, z, w in
       (("darius", DB[0], DB[1], [{"f": 0, "v": -0.6}]), ("thug1", -2.0, -12.4, FOLD), ("thug2", 2.4, -12.2, FOLD))],
      C((2.4, 7.2, 3.4), (0.3, 3.0, -12), (2.3, 7.2, 3.0), (0.2, 3.0, -16), fov=40),
      setParams=VOIDED, vfx=[VLIGHT(), RAIN((0, 10, -4), o=0.1)], sfx=[{"type": "whoosh_air", "at": 4, "gain": -10}, {"type": "rain_light", "dur": "shot", "gain": -18}])

    # --- by midnight ------------------------------------------------------------------------------------------------------------
    begin(1028)  # By midnight, every sensor along the Spire of Judgment was screaming in silent alarm.
    n = N()
    S("50_midnight", "skyNight", [], C((0, 60, 120), (0, 150, -520), (0, 70, 60), (0, 180, -520), fov=44),
      vfx=[red_pulse(n, 30, 0.1), black_in(0, 12)], sfx=[{"type": "alarm_pulse", "dur": "shot", "gain": -10}, {"type": "wind_high", "dur": "shot", "gain": -16}])
    begin(1042)  # In a room lined with gold and marble,
    S("51_room", "hall", [A("arbiter", 0, -6.6, 180, "aShock", wingOpen=[{"f": 0, "v": 1.05}], flap=0.3)],
      C((0.0, 9.0, 13.0), (0, 4.6, -8), (0.0, 8.2, 10.6), (0, 4.8, -8), fov=46), setParams={"alarm": 1, "crack": 0.25},
      sfx=[{"type": "alarm_pulse", "dur": "shot", "gain": -14}])
    begin(1050)  # the High Arbiter stood frozen before a shattering crystal screen.
    n = N(); kS = n - 22
    S("52_shatter", "hall", [A("arbiter", 0, -6.6, 180, "aShock", wingOpen=[{"f": 0, "v": 1.05}], flap=0.3, clips=[("cower", AT(kS + 1))])],
      C((0, 10.5, 2.4), (0, 5.2, -11.0), (0, 10.2, 1.6), (0, 5.2, -11.0), fov=46, shake=IMPACT(kS, 0.6)),
      setParams={"alarm": 1, "crack": [{"f": 0, "v": 0.25}, {"f": kS - 2, "v": 1}], "shatter": kS},
      vfx=[FLASH(kS, "#c8f0ff", 0.45, 6)], sfx=[{"type": "alarm_pulse", "dur": "shot", "gain": -16}, {"type": "glass_shatter", "at": kS}])
    begin(1060)  # ARBITER: That's impossible. The Shadow Blades were erased three centuries ago.
    S("53_impossible", "hall", [A("arbiter", 0, -6.6, 0, "aShock", wingOpen=[{"f": 0, "v": 1.05}], flap=0.3, talk=[1060, 1069], faces=[(1062, "aFear")])],
      C((0.4, 4.9, -1.6), (0, 4.7, -6.6), (0.4, 4.9, -2.0), (0, 4.7, -6.6), fov=36), setParams={"alarm": 1, "shatter": -999},
      sfx=[{"type": "alarm_pulse", "dur": "shot", "gain": -18}])
    begin(round(WG(1069)["end"] + 0.7, 2))   # (a pause) the shards settle, the alarm fades
    n = N()
    S("54_shards", "hall", [A("arbiter", 0, -6.6, 0, "aFear", wingOpen=[{"f": 0, "v": 0.5}], flap=0.3, clips=[HELD("headDown")])],
      C((0.6, 3.0, 2.0), (0, 5.0, -6.6), (0.5, 3.1, 1.4), (0, 5.0, -6.6), fov=44), setParams={"alarm": [{"f": 0, "v": 1}, {"f": n, "v": 0.3}], "shatter": -999},
      vfx=[black_out(n - 16, n)], sfx=[{"type": "alarm_pulse", "dur": "shot", "gain": -22}])

    # --- the edge of Sector Nine -------------------------------------------------------------------------------------------
    EX, EZ = 0.4, -3.4
    EDGEKAI = lambda face="aHurtCold", **kw: KAI(EX, EZ, 180, face, prop="erebus", propRot=[20, 0, 0], **kw)
    begin(1070)  # And miles below, standing alone on the rusted edge of Sector Nine,
    n = N()
    S("55_below", "edge", [EDGEKAI("aCalm")],
      TK([(0, (0, 160, -120), (0, 0, -3)), (n - 1, (3.4, 4.6, 8.6), (0.2, 4.2, -4), "easeInOutSine")], fov=46),
      vfx=[black_in(0, 14), RAIN((0, 10, 3))], sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -14}, {"type": "wind_high", "dur": "shot", "gain": -16}])
    begin(1082)  # Kai looked up at the glowing rings of High Aetheris.
    S("56_rings", "edge", [EDGEKAI(clips=[("headUp", AT(6))])],
      C((1.4, 3.2, -6.4), (EX, 4.8, EZ), (1.3, 3.1, -6.2), (EX, 5.0, EZ), fov=36), vfx=[RAIN((0, 10, -4))], sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -14}])
    begin(1088)  # (the rings themselves)
    S("57_sky", "edge", [EDGEKAI(clips=[HELD("headUp")])],
      C((1.2, 3.4, 1.6), (0, 90, -400), (1.1, 3.5, 1.4), (0, 110, -400), fov=58), vfx=[RAIN((0, 10, -1))], sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -14}])
    begin(1092)  # No wings spread from his shoulders.
    S("58_nowings", "edge", [EDGEKAI(clips=[HELD("headUp")])],
      C((0.6, 5.6, 0.6), (EX, 4.0, EZ), (0.6, 5.5, 0.2), (EX, 4.0, EZ), fov=40), vfx=[RAIN((0, 10, -2))], sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -14}])
    begin(1098)  # No golden crest burned on his chest.
    S("59_crest", "edge", [EDGEKAI()],
      C((0.6, 3.6, -7.6), (EX, 3.4, EZ), (0.6, 3.6, -7.2), (EX, 3.5, EZ), fov=36), vfx=[RAIN((0, 10, -5))], sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -14}])
    begin(1105)  # Only a black sword humming softly against the rain,
    S("60_hum", "edge", [EDGEKAI()],
      C((2.8, 1.6, -3.2), (1.0, 0.9, -6.0), (2.7, 1.6, -3.4), (1.0, 0.9, -6.0), fov=42),
      vfx=[RAIN((0, 8, -4)), VIOLET((1.2, 1.0, -5.6), (0.6, 0.6, 2.4), 6), LIGHT((2.4, 1.6, -6.4), "#9a5cff", 8, 6)],
      sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -16}, {"type": "blade_hum", "dur": "shot", "gain": -8}])
    begin(1114)  # and a new line of text hovering silently in the dark.
    S("61_text", "edge", [EDGEKAI(clips=[HELD("headUp")])],
      C((7.0, 6.0, 14.0), (0.2, 6.0, -4.0), (6.4, 6.2, 12.8), (0.2, 7.0, -4.0), fov=44), vfx=[RAIN((2, 10, 6))],
      sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -14}, {"type": "sys_open", "word": 1120, "gain": -8}])
    begin(1125)  # SYSTEM: New quest assigned: shatter the sky.
    S("62_quest", "edge", [EDGEKAI("aHurtCold", clips=[HELD("headUp")], faces=[(1129, "aSmirk")])],
      C((1.2, 3.6, -6.6), (EX, 4.6, EZ), (1.1, 3.6, -6.2), (EX, 4.8, EZ), fov=36), vfx=[RAIN((0, 10, -5))],
      sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -16}, {"type": "chime_gold", "word": 1125, "gain": -4}, {"type": "boom_low", "word": 1128, "gain": -6}])
    panel(ts(1125, -0.1), te(1130, 1.0), tone="gold", title="NEW QUEST", big="SHATTER THE SKY", typeEndT=te(1130), pos="center", width=0.56)
    begin(1131)  # End of Episode One.
    n = N()
    S("63_end", "edge", [EDGEKAI("aCalm", clips=[HELD("headUp")])],
      C((0, 2.0, 24), (0, 30, -300), (0, 2.4, 22), (0, 40, -300), fov=50), vfx=[RAIN((0, 10, 16)), black_out(n - 40, n - 6)],
      sfx=[{"type": "rain_heavy", "dur": "shot", "gain": -18}])
    panel(ts(1131, -0.1), END / 30 - 0.4, tone="gold", title="AETHERIS", lines=["End of Episode One"], typeEndT=te(1134), pos="center", width=0.4)

# two passes: the first finds every shot's cue, the second knows where each shot ends
story(); CUES[:] = [s.get("cue", s.get("cueT")) for s in shots]; NEXT.update({c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}); shots.clear()
story()
for s in shots:
    s["actors"] = [{k: v for k, v in a.items() if v is not None} for a in s["actors"]]
NAMES = ["Kai", "Darius", "Arbiter", "Erebus", "System", "Rank", "E", "C-Rank", "F-Rank", "Spire", "Judgment", "Sector", "Nine", "High", "Aetheris", "Shadow", "Blades", "Episode", "One"]
story_json = {"audio": "audio/aetheris_p2.wav", "width": 1920, "height": 1080, "names": NAMES, "sfx": [], "endHoldFrames": 24, "shots": shots, "panels": PANELS,
              "noCaptions": [[L(659), L(678)], [L(810), L(816)], [L(893), L(905)], [L(991), L(1005)], [L(1125), L(1134)]]}
json.dump(story_json, open(os.path.join(HERE, "story.json"), "w"), indent=1)
lens = [(s["id"], ((fr(NEXT[c]) if NEXT[c] is not None else END) - fr(c)) / 30) for s in shots for c in [s.get("cue", s.get("cueT"))]]
print(f"{len(shots)} shots, {len(PANELS)} panels; shortest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: x[1])[:8]) +
      "; longest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: -x[1])[:6]))
