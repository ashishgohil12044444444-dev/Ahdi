"""Writes story.json for "Triple Zero" (16:9, 1920x1080). usage: .venv/bin/python projects/heartbeat/make_story.py (from the studio folder)
Layout facts mirror src/engine/sets/heartbeatSets.ts:
  rankStreet  sidewalk z -6..3.6 (top y 0), road z 4..20 (y -0.4). The HAPPY BOWL diner front x -8..8 at z -6, door at x 5.4.
              cafe tables (-4.6, -2.4), (4.2, -2.6); sandwich board (-7.2, -0.6); planters (+-7.6, -5.2); tree pits (-14, 1.2), (14, 1.2);
              lamps x -18, 18 (z 2.9); hydrant (10, 3); bins (-10.5, 2.9); parked cars z 5.8 at x -30, 17, 34; z 18.2 at x -20, 2, 24.
  diner       room x -14..14, z -11..11, ceiling 11. Counter along X at z -3.5 (x -10..6, top y 3.0), stools z -1.6; pot (-4.6, 3.1, -3.7).
              booths x -11.2 at z 5, -1; family table (9, 4); high chair (11.6, -7.6) facing yaw -45, seat top y 4.5; door x 9.6 on the
              front wall z 11; old photo on the right wall (x 14) at z -3, clipping at z 1.4, family photo z 7.4, crack at (14, 5, 6).
Yaw 0 faces +Z; yaw = atan2(dx, dz) in degrees."""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
def tsec(c): return c if isinstance(c, float) else W[c]["t"]
fr = lambda c: round(tsec(c) * 30)
END = round(WJ["speech_end"] * 30) + 54
shots, CUR, CUES, NEXT = [], {}, [], {}

SH = lambda f, e: {"focus": list(f), "extent": e}
SCENES = {
    "day":     dict(set="rankStreet", look="HB_DAY", shadow=SH((-2, 0, 0), 26)),
    "dark":    dict(set="rankStreet", look="HB_PURPLE", setParams={"night": 1}, shadow=SH((-6, 0, 2), 24)),
    "gold":    dict(set="rankStreet", look="HB_GOLDEN", shadow=SH((-6, 0, 0), 26)),
    "roof":    dict(set="rankStreet", look="HB_PURPLE", setParams={"night": 1}, shadow=SH((-3, 25, 31), 14)),
    "diner":   dict(set="diner", look="HB_DINER", shadow=SH((0, 0, -2), 16)),
    "dinerP":  dict(set="diner", look="HB_DINER_PURPLE", setParams={"steam": False}, shadow=SH((4, 0, 0), 16)),
    "dinerG":  dict(set="diner", look="HB_DINER", setParams={"crack": 1}, shadow=SH((4, 0, 0), 16)),
}

# the looks' own post settings (src/engine/looks/index.ts), so a shot can change one value and keep the rest
POST = {
    "HB_DAY": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.25, "radius": 0.6, "threshold": 0.92}, "ao": {"radius": 1.2, "intensity": 0.5}, "grade": {"saturation": 1.14, "contrast": 1.04, "lift": [0, 0, 0], "gain": [1.02, 1.0, 0.98], "gamma": 1, "vignette": 0.08}},
    "HB_PURPLE": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.6, "radius": 0.8, "threshold": 0.8}, "ao": {"radius": 1.2, "intensity": 0.6}, "grade": {"saturation": 1.1, "contrast": 1.08, "lift": [0.01, 0, 0.02], "gain": [1.0, 0.94, 1.08], "gamma": 1, "vignette": 0.28}},
    "HB_DINER": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.3, "radius": 0.6, "threshold": 0.9}, "ao": {"radius": 1.1, "intensity": 0.55}, "grade": {"saturation": 1.1, "contrast": 1.03, "lift": [0, 0, 0], "gain": [1.04, 1.0, 0.95], "gamma": 1, "vignette": 0.12}},
    "HB_DINER_PURPLE": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.6, "radius": 0.8, "threshold": 0.8}, "ao": {"radius": 1.1, "intensity": 0.6}, "grade": {"saturation": 1.08, "contrast": 1.06, "lift": [0.01, 0, 0.02], "gain": [1.02, 0.95, 1.06], "gamma": 1, "vignette": 0.26}},
    "HB_GOLDEN": {"toneMapping": "none", "exposure": 1, "bloom": {"strength": 0.45, "radius": 0.8, "threshold": 0.86}, "ao": {"radius": 1.2, "intensity": 0.5}, "grade": {"saturation": 1.14, "contrast": 1.03, "lift": [0.01, 0.005, 0], "gain": [1.06, 1.0, 0.92], "gamma": 1, "vignette": 0.12}},
}

# ---------------------------------------------------------------- helpers
def yaw_to(x, z, tx, tz): return round(math.degrees(math.atan2(tx - x, tz - z)), 1)
def LF(w): return fr(w) - fr(CUR["cue"])           # word -> local frame of the current shot
def A(ch, x, z, yaw=0, face="aCalm", faces=(), clips=(), **kw):
    """faces/clips: (word, v) pairs; a negative number -1000-f means local frame f"""
    a = {"character": ch, "pos": [x, z], "yaw": yaw, "faces": [{"f": 0, "v": face}] + [({"word": w, "v": v} if w >= 0 else {"f": -w - 1000, "v": v}) for w, v in faces]}
    if clips: a["clips"] = [({"clip": c, "word": w} if w >= 0 else {"clip": c, "at": -w - 1000}) for c, w in clips]
    a.update(kw); return a
AT = lambda f: -1000 - f
HELD = lambda clip: (clip, AT(-10))
SC = {"jax": 0.82, "bully1": 0.8, "bully2": 0.8, "bully3": 0.84, "dad": 1.25, "dadGold": 1.3, "puppet": 1.1, "grandpa": 0.95, "mom": 1.0, "baby": 0.5, "stranger": 0.86}
HEAD = {k: 4.5 * v for k, v in SC.items()}         # eye height of each, standing
def P(ch, x, z, yaw=0, face="aCalm", **kw):
    kw.setdefault("scale", SC.get(ch, 1)); return A(ch, x, z, yaw, face, **kw)
def TAG(text, style="num", **kw): return {"keys": [{"f": 0, "text": text, "style": style}], **kw}
def TAGK(keys, **kw): return {"keys": [{"f": f, "text": t, "style": s} for f, t, s in keys], **kw}
JAXTAG = lambda **kw: TAG("000", "zero", **{"flicker": 0.55, "glitch": 0.35, **kw})
DADTAG = lambda **kw: TAG("ERROR", "error", **{"flicker": 0.2, "glitch": 0.2, **kw})
GOLDTAG = lambda **kw: TAG("SOVEREIGN|ZERO", "gold", **{"size": 1.0, **kw})
ADMIN = lambda **kw: TAG("\u221e|SYSTEM ADMIN", "admin", **{"size": 1.1, **kw})

def C(p0, t0, p1=None, t1=None, fov=40, shake=None, ease="smooth", push=0.06):
    if p1 is None: p1 = [p0[i] + (t0[i] - p0[i]) * push for i in range(3)]
    c = {"fov": fov, "keys": [{"u": 0, "pos": list(p0), "target": list(t0)}, {"u": 1, "pos": list(p1), "target": list(t1 or t0), "ease": ease}]}
    if shake: c["shake"] = shake
    return c
def FACE(x, z, s, frm, frac=0.3, fov=38, y=0.0, dy=0.0, lift=-0.35, push=0.05, off=0.0, **kw):
    """a close shot of the scale-s actor standing at (x, z) with feet at y: the camera sits in direction frm (degrees, 0 = +Z) from them,
    far enough that their head is frac of the frame height; lift moves the aim point from the eyes (in units of s); off > 0 puts them left"""
    hy = y + 4.56 * s; th = math.tan(math.radians(fov / 2))
    d = 1.2 * s / (2 * frac * th); a = math.radians(frm); hw = d * th * 16 / 9
    p0 = [x + math.sin(a) * d, hy + dy, z + math.cos(a) * d]
    t = [x + math.cos(a) * off * hw, hy + lift * s, z - math.sin(a) * off * hw]
    return C(p0, t, fov=fov, push=push, **kw)
def TK(keys, fov=40, shake=None):
    c = {"fov": fov, "keys": [{"f": k[0], "pos": list(k[1]), "target": list(k[2]), **({"ease": k[3] if len(k) > 3 else "smooth"} if i else {})} for i, k in enumerate(keys)]}
    if shake: c["shake"] = shake
    return c
IMPACT = lambda f=0, a=0.6: [{"f0": f, "f1": f + 10, "ampDeg": [a, a], "mode": "alt", "decay": 0.72}]
RUMBLE = lambda f=0, n=30, a=0.4: [{"f0": f, "f1": f + n, "ampDeg": [0.05, a], "mode": "alt", "bursts": 2}]
def FLASH(f, color="#ffffff", peak=0.85, n=6): return {"type": "fade", "color": color, "keys": [{"f": max(0, f - 1), "v": 0}, {"f": f, "v": peak}, {"f": f + n, "v": 0}]}
SPEED = lambda f0, f1, o=0.55: {"type": "speedLines", "opacity": o, "keys": [{"f": f0 - 1, "v": 0}, {"f": f0, "v": 1}, {"f": f1, "v": 1}, {"f": f1 + 4, "v": 0}]}
def BURST(pos, f, size=3.0, kind="radial", color="#ffffff", life=9, rot=None): return {"type": "burst", "pos": list(pos), "start": f, "size": size, "kind": kind, "color": color, "life": life, **({"rot": rot} if rot is not None else {})}
def GLINT(pos, f, color="#ff3040", size=1.0, gap=0.5, life=14, single=False): return {"type": "glint", "pos": list(pos), "start": f, "color": color, "size": size, "gap": gap, "life": life, **({"single": True} if single else {})}
def RAYS(pos, keys, size=16, color="#ffd860", spin=0.01, light=30): return {"type": "rays", "pos": list(pos), "keys": keys, "size": size, "color": color, "spin": spin, "light": light}
def RING(pos, f, size=14, color="#ffd860", life=20): return {"type": "shockRing", "pos": list(pos), "start": f, "size": size, "color": color, "life": life}
def MOTES(centre, box, n=120, hot="#fff0c0", cool="#ffb850", size=0.08, rise=1.2, gain=1.4, wind=(0.3, 0.1)):
    return {"type": "embers", "count": n, "centre": list(centre), "box": list(box), "hot": hot, "cool": cool, "size": size, "rise": rise, "gain": gain, "wind": list(wind)}
VIOLET = lambda c, b, n=70: MOTES(c, b, n, "#e0b8ff", "#7a2ad0", 0.07, 0.6, 1.3)
GOLDM = lambda c, b, n=120: MOTES(c, b, n, size=0.07)
def LIGHT(pos, color="#9a5cff", i=30, d=14, keys=None): return {"type": "light", "pos": list(pos), "color": color, "intensity": i, "distance": d, **({"keys": keys} if keys else {})}
def FOG(centre, box, n=46, size=7, op=0.32, keys=None, freezeAt=None, color="#8a3cff"):
    return {"type": "fogBank", "centre": list(centre), "box": list(box), "count": n, "size": size, "opacity": op, "color": color, **({"keys": keys} if keys else {}), **({"freezeAt": freezeAt} if freezeAt is not None else {})}
def thing(kind, keys, **kw): return {"type": "thing", "kind": kind, "keys": keys, **kw}
def black_out(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 0}, {"f": f1, "v": 1}]}
def black_in(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 1}, {"f": f1, "v": 0}]}
def tint(color, keys): return {"type": "fade", "color": color, "keys": [{"f": f, "v": v} for f, v in keys]}
def red_pulse(n, period=16, peak=0.25): return {"type": "fade", "color": "#ff1830", "keys": [{"f": k, "v": (peak if (k // (period // 2)) % 2 else 0)} for k in range(0, n + period, period // 2)]}
CITY = lambda g=-16: {"type": "city_amb", "dur": "shot", "gain": g}
DRONE = lambda g=-12: {"type": "void_drone", "dur": "shot", "gain": g}
KITCHEN = lambda g=-18: {"type": "kitchen_amb", "dur": "shot", "gain": g}

def begin(cue): CUR.clear(); CUR["cue"] = cue
def N(): c = CUR["cue"]; nx = NEXT.get(c, "none"); return ((fr(nx) if nx is not None else END) - fr(c)) if NEXT and nx != "none" else 90
def S(id, scene, actors, camera, vfx=(), crowds=(), sfx=(), setParams=None, post=None, blur=False, look=None, **kw):
    sc = json.loads(json.dumps(SCENES[scene]))
    sp = sc.pop("setParams", {}) or {}
    if setParams: sp.update(setParams)
    if look: sc["look"] = look
    cue = CUR["cue"]
    s = {"id": id, **({"cueT": cue} if isinstance(cue, float) else {"cue": cue}), **sc, "setParams": sp, "actors": actors, "camera": camera, "motionBlur": "auto" if blur else "off", **kw}
    if post:
        base = json.loads(json.dumps(POST[sc["look"]]))
        for k2, v2 in post.items(): base[k2] = {**base.get(k2, {}), **v2} if isinstance(v2, dict) else v2
        s["lookOverrides"] = {"post": base}
    if vfx: s["vfx"] = list(vfx)
    if crowds: s["crowds"] = list(crowds)
    if sfx: s["sfx"] = list(sfx)
    shots.append(s)

PANELS = []
def panel(t0, t1, **kw): PANELS.append({"t0": round(t0, 2), "t1": round(t1, 2), **kw})
def te(n, pad=0.0): return W[n]["end"] + pad
def ts(n, pad=0.0): return W[n]["t"] + pad

# ---------------------------------------------------------------- where everyone stands
JZ = 0.7                                   # Jax's lane along the north sidewalk
GP = (-10.0, -2.2)                         # Grandpa outside the diner with his coffee
B1, B2, B3 = (3.0, 2.4), (3.6, -0.2), (5.0, 1.2)   # the bullies, blocking Jax's way
JB = (0.8, JZ)                             # Jax, stopped by them
PUP = (-4.0, 7.4)                          # the Puppeteer hovers over the road, just off the kerb
PY = 0.4                                   # his hover (road top is -0.4)
JRUN0, JRUN1 = (-9.4, 1.6), (-7.2, 3.0)    # Jax's run at him
JPIT = (-12.6, 2.1)                        # Jax lands in the dirt of the tree pit
DADS = (-10.4, 3.2)                        # Dad standing over Jax, facing the Puppeteer
CAGE = dict(pos=[GP[0], 0, GP[1]], size=[3.0, 6.0, 3.0], color="#c070ff")
def BULLIES(face1="aMock", face2="aGrin", face3="aSmirk", tgt=JB, **kw):
    c1, c2, c3 = kw.pop("c1", ()), kw.pop("c2", ()), kw.pop("c3", ())
    ts_ = kw.pop("tsize", 0.7)
    return [P("bully1", *B1, yaw_to(*B1, *tgt), face1, tag=TAG("214", size=ts_), clips=c1, **kw), P("bully2", *B2, yaw_to(*B2, *tgt), face2, tag=TAG("187", size=ts_), clips=c2, **kw),
            P("bully3", *B3, yaw_to(*B3, *tgt), face3, tag=TAG("305", size=ts_), clips=c3, **kw)]
def GRANDPA_DAY(**kw): return P("grandpa", *GP, 30, kw.pop("face", "aHappy"), prop="coffee", tag=TAG("980"), **kw)
def CAGED(face="aWorry", **kw): kw.setdefault("tag", TAG("---", "dead")); return P("grandpa", *GP, yaw_to(*GP, *PUP), face, **kw)
def PUPPET(x=PUP[0], z=PUP[1], yaw=None, face="aEvil", y=PY, **kw):
    yaw = yaw_to(x, z, *JPIT) if yaw is None else yaw
    kw.setdefault("tag", TAG("???", "red", glitch=0.3)); kw.setdefault("prop", "controlRod"); kw.setdefault("propRot", [20, 0, 0])
    return P("puppet", x, z, yaw, face, y=y, **kw)
def JAX_PIT(face="aHurt", **kw):
    return P("jax", *JPIT, yaw_to(*JPIT, *PUP), face, rot=[{"f": 0, "v": [-62, 0]}], y=-1.2, clips=[HELD("hitBack")], tag=JAXTAG(), **kw)
STREET_CROWD = lambda mood="calm", n=26, **kw: [
    {"palette": "city", "count": n, "area": [16, -4.8, 46, -2.6], "walk": 0.7, "bothWays": True, "facing": 90, "mood": mood, "tags": {"fraction": 1, "size": 0.62}, **kw},
    {"palette": "city", "count": n, "area": [-46, -4.8, -18, -3.0], "walk": 0.7, "bothWays": True, "facing": 90, "mood": mood, "seed": 9, "tags": {"fraction": 1, "size": 0.62}, **kw},
    {"palette": "city", "count": n + 6, "area": [-40, 21.5, 40, 27.5], "walk": 0.75, "bothWays": True, "facing": 90, "mood": mood, "seed": 4, "tags": {"fraction": 1, "size": 0.62}, **kw}]
def DINER_FAMILY(dad_face="aGoofy", **kw):
    d = {"prop": "spoon", "tag": DADTAG(), "clips": [HELD("stir")], **kw.pop("dad", {})}
    m = {"tag": TAG("612"), **kw.pop("mom", {})}
    bb = {"face": "aCute", "y": 3.5, "tag": TAG("12", size=0.6, lift=0.2), "clips": [HELD("sit")], **kw.pop("baby", {})}
    return [P("dad", -3.0, -5.5, 0, dad_face, **d), P("mom", 4.4, -5.4, 0, "aHappy", **m), P("baby", 11.6, -7.6, -45, **bb)]

# ======================================================================= the story
def story():
    PANELS.clear()
    # --- the city of ranks ----------------------------------------------------------------------------------------------
    begin(0)  # In a city where every citizen has a glowing Heartbeat Rank floating above their head,
    n = N()
    S("01_city", "day", [P("jax", -9, JZ, 90, "aWorry", tag=JAXTAG()), GRANDPA_DAY()],
      TK([(0, (-60, 46, 44), (40, 30, -60)), (n - 1, (-30, 9, 16), (6, 6, -4), "easeInOutSine")], fov=52),
      crowds=STREET_CROWD(), vfx=[black_in(0, 16)], sfx=[CITY(-12), {"type": "heartbeat", "at": 8, "gain": -8}])
    panel(0.2, 3.0, tone="blue", title="TRIPLE ZERO", lines=["A Heartbeat Rank story"], typeEndT=1.4, pos="center", width=0.4)
    begin(8)  # (glowing) Heartbeat Rank floating above their head,
    S("02_tags", "day", [], C((-12.0, 4.6, 8.0), (-12.0, 4.0, 24.4), (-8.0, 4.6, 8.0), (-8.0, 4.0, 24.4), fov=40),
      crowds=[{"palette": "city", "count": 18, "area": [-18, 21.8, -2, 26.4], "walk": 0.8, "bothWays": True, "facing": 90, "tags": {"fraction": 1, "size": 0.75}}],
      sfx=[CITY(-14), {"type": "sys_blip", "word": 9, "gain": -14}])
    begin(15)  # Jax is the joke of the neighborhood.
    n = N()
    S("03_jax", "day", [P("jax", -11, JZ, 90, "aWorry", tag=JAXTAG(), path=[{"u": 0, "pos": [-11.5, JZ]}, {"u": 1, "pos": [-5.8, JZ]}], clips=[("walk", AT(0)), ("headDown", AT(0))]),
                        GRANDPA_DAY(face="aHappy", clips=[("wave", 17)])],
      C((-10.4, 3.9, 9.6), (-10.6, 3.3, 0.4), (-6.6, 3.9, 9.6), (-6.8, 3.3, 0.4), fov=44),
      crowds=STREET_CROWD(n=10) + [{"palette": "city", "count": 6, "area": [-2.2, -5.2, 2.2, -3.6], "facing": -52, "mood": "mock", "seed": 21, "tags": {"fraction": 1, "size": 0.62}}],
      sfx=[CITY(-16), {"type": "crowd_murmur", "dur": "shot", "gain": -22}, {"type": "crowd_laugh", "word": 18, "gain": -18}])
    begin(22)  # His number is stuck on a flickering triple zero,
    S("05_zero", "day", [P("jax", -5.8, JZ, 90, "aSad", tag=TAG("000", "zero", flicker=0.9, glitch=0.7, size=1.0), path=[{"u": 0, "pos": [-5.8, JZ]}, {"u": 1, "pos": [-4.6, JZ]}], clips=[("walk", AT(0))])],
      C((-2.2, 2.2, 3.2), (-5.2, 4.6, JZ), (-1.8, 2.3, 3.0), (-4.2, 4.5, JZ), fov=40),
      vfx=[GLINT((-5.0, 4.15, 1.4), 20, "#9ad8ff", 0.5, 0.0, 10, True)], sfx=[CITY(-20), {"type": "sys_glitch", "word": 28, "gain": -8}, {"type": "sys_glitch", "word": 30, "gain": -10}])
    begin(31)  # so everyone assumes he is weak.
    S("06_weak", "day", [P("jax", -4.6, JZ, 90, "aSad", tag=JAXTAG(), path=[{"u": 0, "pos": [-4.6, JZ]}, {"u": 1, "pos": [-1.6, JZ]}], clips=[("walk", AT(0)), ("headDown", AT(0))]),
                         P("bully1", 3.0, -1.6, yaw_to(3.0, -1.6, -2.0, JZ), "aSmirk", tag=TAG("214"), clips=[HELD("whisper")]), P("bully3", 4.2, -0.6, yaw_to(4.2, -0.6, -2.0, JZ), "aMock", tag=TAG("305"))],
      C((0.6, 4.4, 7.4), (-1.4, 3.6, 0.0), fov=48), sfx=[CITY(-18)])
    # --- the bullies ---------------------------------------------------------------------------------------------------
    begin(37)  # BULLY1: Hey, look! It's Triple Zero!
    S("07_heylook", "day", BULLIES(c1=[("pointAt", 37)], talk=[37, 41], tgt=JB)[:1] + BULLIES(tgt=JB)[1:] + [P("jax", *JB, 90, "aNervous", tag=JAXTAG(), faces=[(40, "aShock")])],
      C((-3.8, 4.5, 3.4), (3.8, 3.4, 1.1), fov=42), vfx=[BURST((3.0, 4.6, 2.4), LF(38), 2.0, "splash", "#fff6c0", 8)],
      sfx=[CITY(-20), {"type": "pop", "word": 38, "gain": -10}])
    begin(42)  # BULLY2: Zero, zero, zero!
    S("08_zerozero", "day", BULLIES("aMock", "aGrin", "aMock", c1=[HELD("laughHard")], c2=[HELD("pointLaugh")], c3=[HELD("pointLaugh")], tsize=0.6),
      C((-0.6, 3.2, 0.9), (4.0, 4.0, 1.0), (-0.3, 3.2, 0.9), (4.0, 4.0, 1.0), fov=46),
      vfx=[BURST((3.6, 5.0, -0.2), LF(42), 2.2, "radial", "#ffffff", 8), BURST((3.0, 5.0, 2.4), LF(43), 1.9, "radial", "#fff2a0", 8), BURST((5.0, 5.2, 1.2), LF(44), 2.4, "radial", "#ffffff", 9)],
      sfx=[CITY(-20), {"type": "crowd_laugh", "at": 4, "gain": -14}])
    shots[-1]["actors"][1]["talk"] = [42, 44]
    begin(45)  # My hamster has a higher rank than you!
    S("09_hamster", "day", [P("bully2", *B2, yaw_to(*B2, *JB), "aSmirk", tag=TAG("187", size=0.55), talk=[45, 52], clips=[("wagFinger", 45)], faces=[(49, "aGrin")])],
      FACE(*B2, 0.8, yaw_to(*B2, *JB) + 28, 0.3, 38, dy=-0.5, lift=-0.3), sfx=[CITY(-22)])
    begin(53)  # Bully kids laugh at him on the sidewalk,
    S("10_laugh", "day", [P("jax", *JB, 90, "aSad", tag=JAXTAG(), clips=[HELD("headDown")])] + BULLIES("aMock", "aMock", "aGrin", c1=[HELD("laughHard")], c2=[HELD("pointLaugh")], c3=[HELD("laughHard")]),
      C((2.6, 8.6, 12.4), (2.6, 2.6, 1.0), (2.2, 8.0, 11.4), (2.6, 2.6, 1.0), fov=40), crowds=STREET_CROWD(n=10),
      sfx=[CITY(-18), {"type": "crowd_laugh", "at": 0, "gain": -12}])
    # --- home: the diner -----------------------------------------------------------------------------------------------
    begin(61)  # while at home,
    S("11_home", "day", [P("jax", *JB, 90, "aSad", tag=JAXTAG(), clips=[HELD("headDown")])], C((0, 8.0, 14), (0, 8.4, -6), (0, 7.4, 12.6), (0, 7.4, -6), fov=46), sfx=[CITY(-16)])
    begin(64)  # his massive, overprotective dad tries to stir soup,
    n = N()
    S("12_dad", "diner", DINER_FAMILY(), C((-1.6, 6.4, 4.8), (-3.0, 5.0, -5.0), (-1.8, 6.1, 3.6), (-3.0, 5.0, -5.0), fov=46),
      sfx=[KITCHEN(-16), {"type": "soup_bubble", "dur": "shot", "gain": -18}])
    begin(72)  # and snaps a wooden spoon in half.
    k = LF(73)
    S("13_snap", "diner", [P("dad", -3.0, -5.5, 0, "aGoofy", prop="spoon", tag=DADTAG(), clips=[HELD("stir")], faces=[(73, "aShock")]),],
      C((-3.4, 5.4, 0.2), (-4.4, 4.2, -3.8), (-3.5, 5.3, -0.1), (-4.4, 4.2, -3.8), fov=36, shake=IMPACT(k, 0.4)),
      vfx=[BURST((-4.5, 4.4, -3.6), k, 2.0, "radial", "#ffffff", 8), thing("spoonHalf", [{"f": k, "pos": [-4.6, 4.6, -3.6], "rot": [0, 0, 20]}, {"f": k + 16, "pos": [-6.0, 3.2, -2.4], "rot": [300, 80, 200], "ease": "in"}], show=[k, 999])],
      sfx=[KITCHEN(-18), {"type": "wood_snap", "word": 73, "gain": -2}])
    shots[-1]["actors"][0]["propLen"] = [{"f": 0, "v": 1}, {"f": k, "v": 0.45}]
    begin(79)  # DAD: Oops. Heh. Weak spoon.
    S("14_oops", "diner", [P("dad", -3.0, -5.5, 0, "aGoofy", prop="spoonHalf", propRot=[60, 0, 0], tag=DADTAG(), talk=[79, 82], clips=[("sheepish", 80)], faces=[(81, "aHappy")])],
      FACE(-3.0, -5.5, 1.25, 26, 0.3, 38, dy=0.2), sfx=[KITCHEN(-20)])
    begin(83)  # Dad always wears a rusted collar that reads Error,
    S("15_collar", "diner", [P("dad", -3.0, -5.5, 0, "aGoofy", tag=DADTAG(glitch=0.4), clips=[HELD("stir")], prop="ladle")],
      FACE(-3.0, -5.5, 1.25, -18, 0.36, 36, dy=-0.4, lift=-0.55),
      vfx=[GLINT((-3.0, 4.95, -4.5), LF(91), "#ff6040", 0.6, 0, 10, True)], sfx=[KITCHEN(-20), {"type": "sys_error", "word": 91, "gain": -10}])
    begin(92)  # acting goofy and harmless.
    S("16_goofy", "diner", DINER_FAMILY("aGoofy", dad=dict(clips=[HELD("goofyWave")], prop="ladle"), baby=dict(face="aHappy", clips=[HELD("sit"), HELD("babyWiggle")])),
      C((10.6, 6.8, 6.4), (3.6, 4.4, -5.8), (10.0, 6.6, 5.6), (3.8, 4.4, -5.8), fov=50), sfx=[KITCHEN(-18), {"type": "baby_giggle", "word": 94, "gain": -12}])
    shots[-1]["actors"][1].update(clips=[{"clip": "laughHard", "at": -10}], yaw=yaw_to(4.4, -5.4, -3.0, -5.5))
    # --- the dark ------------------------------------------------------------------------------------------------------
    begin(96)  # Then the sky turns dark.
    n = N()
    S("17_dark", "day", [GRANDPA_DAY(face="aConfused", clips=[HELD("headUp")]), P("jax", *JB, 160, "aConfused", tag=JAXTAG(), clips=[HELD("headUp")])],
      C((-2.0, 2.0, 12.0), (-10, 30, -40), (-2.2, 2.2, 11.4), (-10, 34, -40), fov=60),
      vfx=[tint("#2a0a4a", [(0, 0), (n * 0.35, 0.25), (n - 1, 0.62)]), LIGHT((-4, 20, 0), "#8a3cff", 0, 60, [{"f": 0, "v": 0}, {"f": n, "v": 40}])],
      sfx=[CITY(-18), {"type": "thunder", "word": 99, "gain": -6}, {"type": "void_drone", "word": 98, "dur": 3, "gain": -14}])
    begin(101)  # Purple fog swallows the street.
    n = N()
    S("18_fog", "dark", [P("jax", *JB, 270, "aShock", tag=JAXTAG(glitch=0.7))],
      C((9.0, 3.6, 11.6), (-14, 3.0, 2.0), (7.6, 3.8, 11.2), (-14, 3.0, 2.0), fov=50),
      vfx=[FOG((-40, 0, 9), (30, 2.6, 26), 60, 7, 0.36, [{"f": 0, "v": 0.3}, {"f": n, "v": 1}]), FOG((-10, 0, 9), (40, 2.0, 26), 50, 6, 0.3, [{"f": 0, "v": 0}, {"f": n, "v": 1}]), VIOLET((0, 3, 6), (40, 6, 20), 90)],
      crowds=[{"palette": "city", "count": 22, "area": [-30, 21.5, 30, 27.5], "facing": 180, "mood": "scared", "seed": 4, "tags": {"fraction": 1, "size": 0.62}}],
      sfx=[DRONE(-12), {"type": "mist_hiss", "dur": "shot", "gain": -12}, {"type": "crowd_panic", "word": 103, "gain": -20}])
    begin(106)  # The Masked Puppeteer arrives,
    n = N(); land = LF(109)
    S("19_arrive", "dark", [PUPPET(face="aEvil", air=[{"f": 0, "pos": [PUP[0], 14, PUP[1]]}, {"f": land, "pos": [PUP[0], PY, PUP[1]]}], yaw=180, clips=[("powerUp", AT(0))])],
      TK([(0, (-3.6, 1.0, -1.0), (PUP[0], 12, PUP[1])), (land, (-3.6, 1.0, -1.0), (PUP[0], 5.2, PUP[1]), "easeOutCubic"), (n - 1, (-3.8, 1.2, -0.2), (PUP[0], 5.6, PUP[1]))], fov=48, shake=IMPACT(land, 0.5)),
      vfx=[FOG((PUP[0], -0.4, PUP[1]), (20, 1.6, 12), 30, 6, 0.4), RING((PUP[0], -0.3, PUP[1]), land, 14, "#c070ff"), VIOLET((PUP[0], 3, PUP[1]), (8, 6, 6), 60),
           GLINT((PUP[0], 5.0, PUP[1] - 0.6), land + 10, "#ff3040", 1.2, 0.46, 18)],
      sfx=[DRONE(-12), {"type": "whoosh_air", "at": 0, "gain": -8}, {"type": "boom_low", "word": 109, "gain": -4}, {"type": "glint_ting", "at": land + 10, "gain": -8}])
    begin(110)  # tearing glowing ranks straight out of people's chests,
    n = N(); k0 = LF(112)
    S("20_tear", "dark", [PUPPET(-4.0, 7.4, 0, "aEvil", clips=[("castUpBoth", 110)], tag=TAG("???", "red"))],
      C((-14, 3.8, 13.0), (-2, 5.6, 0), (-13, 4.0, 12.4), (-2, 5.6, 0), fov=50),
      crowds=[{"palette": "city", "count": 12, "area": [-6, -4.6, 8, -2.8], "facing": 180, "mood": "panic", "seed": 31, "tags": {"fraction": 1, "size": 0.7, "stealAt": k0, "stealTo": [-4.0, 9.0, 7.4]}},
              {"palette": "city", "count": 12, "area": [-24, -1.0, -16, 2.2], "facing": 120, "mood": "panic", "seed": 33, "tags": {"fraction": 1, "size": 0.7, "stealAt": k0 + 6, "stealTo": [-4.0, 9.0, 7.4]}}],
      vfx=[FOG((-6, -0.4, 6), (30, 1.6, 18), 30, 6, 0.32), LIGHT((-4, 9, 7.4), "#c070ff", 30, 18)],
      sfx=[DRONE(-14), {"type": "crowd_panic", "dur": "shot", "gain": -14}, {"type": "rank_rip", "word": 112, "gain": -6}, {"type": "rank_rip", "word": 116, "gain": -8}])
    begin(118)  # and locking Grandpa inside a cage of light.
    n = N(); k = LF(123)
    S("21_cage", "dark", [P("grandpa", *GP, 40, "aShock", tag=TAGK([(0, "980", "num"), (k + 4, "---", "dead")]), clips=[("cower", 121)])],
      C((-8.4, 4.0, 4.4), (GP[0], 3.6, GP[1]), (-8.6, 4.0, 4.0), (GP[0], 3.6, GP[1]), fov=46, shake=IMPACT(k, 0.5)),
      vfx=[{"type": "cage", **CAGE, "keys": [{"f": k - 6, "v": 0}, {"f": k, "v": 1}]}, BURST((GP[0], 3, GP[1]), k, 3.0, "ring", "#e0b0ff", 9),
           {"type": "rankFly", "items": [{"from": [GP[0], 4.6, GP[1]], "to": [PUP[0], 9.0, PUP[1]], "f0": k + 4, "f1": k + 34, "text": "980", "style": "stolen", "arc": 2.0}]},
           FOG((-6, -0.4, 4), (20, 1.4, 14), 24, 6, 0.3)],
      sfx=[DRONE(-14), {"type": "cage_slam", "word": 123, "gain": -2}, {"type": "rank_rip", "at": k + 4, "gain": -8}])
    begin(126)  # GRANDPA: Jax! Stay back!
    S("22_stayback", "dark", [P("grandpa", *GP, yaw_to(*GP, *JRUN0), "aWorry", tag=TAG("---", "dead"), talk=[126, 128])],
      FACE(*GP, 0.95, 0, 0.28, 36),
      vfx=[{"type": "cage", **CAGE, "bars": 3, "glow": 1.3}], sfx=[DRONE(-16), {"type": "rune_hum", "dur": "shot", "gain": -18}])
    begin(129)  # JAX: Grandpa! Let him go!
    S("23_lethimgo", "dark", [P("jax", -8.6, 1.4, yaw_to(-8.6, 1.4, *PUP), "aRage", tag=JAXTAG(glitch=0.6), talk=[129, 132], clips=[("guard", 130)])],
      FACE(-8.6, 1.4, 0.82, yaw_to(-8.6, 1.4, *PUP) - 22, 0.28, 38, dy=-0.3), vfx=[VIOLET((-8, 3, 2), (6, 4, 6), 30)],
      sfx=[DRONE(-16)])
    begin(133)  # Jax rushes forward,
    n = N()
    S("24_rush", "dark", [P("jax", *JRUN0, yaw_to(*JRUN0, *PUP), "aRage", tag=JAXTAG(), path=[{"u": 0, "pos": list(JRUN0)}, {"u": 1, "pos": list(JRUN1)}], clips=[("runLeaning", AT(0))]),
                           PUPPET(face="aEvil", yaw=yaw_to(*PUP, *JRUN1))],
      C((-17.0, 3.6, 8.4), (-6.8, 3.8, 3.8), (-16.6, 3.6, 8.2), (-6.0, 3.8, 4.2), fov=46), vfx=[SPEED(4, n - 2, 0.35)],
      sfx=[DRONE(-16), {"type": "whoosh_quick", "at": 2, "gain": -10}])
    begin(136)  # only to get knocked back into the dirt.
    n = N(); hit = 6; land = LF(143)
    S("25_knock", "dark", [P("jax", *JRUN1, yaw_to(*JRUN1, *PUP), "aShock", tag=JAXTAG(glitch=0.9), clips=[("hitBack", AT(hit))], faces=[(-1000 - hit, "aHurt")],
                             air=[{"f": 0, "pos": [JRUN1[0], 0, JRUN1[1]]}, {"f": hit, "pos": [JRUN1[0], 0, JRUN1[1]]}, {"f": (hit + land) // 2, "pos": [(JRUN1[0] + JPIT[0]) / 2, 2.6, (JRUN1[1] + JPIT[1]) / 2]}, {"f": land, "pos": [JPIT[0], -1.2, JPIT[1]]}],
                             rot=[{"f": 0, "v": [0, 0]}, {"f": hit, "v": [0, 0]}, {"f": land, "v": [-62, 0]}]),
                           PUPPET(face="aEvil", yaw=yaw_to(*PUP, *JRUN1), clips=[("castForward", AT(hit - 6))])],
      C((-9.0, 3.2, 10.6), (-9.6, 2.2, 2.2), (-9.4, 3.0, 10.0), (-10.4, 2.0, 2.2), fov=50, shake=IMPACT(land, 0.7)),
      vfx=[BURST((JRUN1[0], 3.4, JRUN1[1]), hit, 3.2, "radial", "#ffffff", 9), BURST((JPIT[0], 1.0, JPIT[1]), land, 2.6, "splash", "#e8d0a8", 10), SPEED(hit, hit + 10, 0.5),
           {"type": "steam", "pos": [JPIT[0], 0.2, JPIT[1]], "size": 1.4, "rate": 2, "color": "#8a7058"}],
      sfx=[DRONE(-16), {"type": "punch", "at": hit, "gain": -4}, {"type": "dirt_thud", "word": 143, "gain": -4}])
    begin(144)  # PUPPET: Triple zero?
    S("26_triple", "dark", [PUPPET(face="aEvil", talk=[144, 145]), JAX_PIT()],
      C((-9.4, 2.0, 3.6), (PUP[0], 5.2, PUP[1]), (-9.1, 2.0, 3.8), (PUP[0], 5.3, PUP[1]), fov=40),
      vfx=[GLINT((PUP[0] - 0.3, 5.05, PUP[1] - 0.58), 12, "#ff3040", 0.9, 0.46, 12)], sfx=[DRONE(-14), {"type": "glint_ting", "at": 12, "gain": -12}])
    begin(146)  # That number is nothing, boy,
    S("27_nothing", "dark", [PUPPET(face="aEvil", talk=[146, 150], clips=[("wagFinger", 147)]), JAX_PIT("aHurt", faces=[(149, "aRage")])],
      C((-6.0, 4.2, 13.6), (-8.0, 3.2, 4.0), (-6.2, 4.2, 13.2), (-8.2, 3.2, 4.0), fov=52), sfx=[DRONE(-14)])
    begin(151)  # compared to what I just stole from your grandfather.
    n = N()
    S("28_stole", "dark", [PUPPET(face="aEvil", talk=[151, 159], clips=[HELD("pointUp")]), CAGED("aWorry")],
      C((-14.0, 4.4, 14.0), (-7.0, 5.0, 4.2), (-13.4, 4.4, 13.4), (-7.0, 5.2, 4.2), fov=46),
      vfx=[{"type": "rankFly", "items": [{"from": [PUP[0] - 0.6, 7.8, PUP[1]], "to": [PUP[0] - 0.6, 8.2, PUP[1]], "f0": 0, "f1": n, "text": "980", "style": "stolen", "arc": 0.3, "size": 1.1}]},
           {"type": "cage", **CAGE}, LIGHT((PUP[0], 8, PUP[1]), "#c070ff", 26, 12)],
      sfx=[DRONE(-14)])
    # --- the father ----------------------------------------------------------------------------------------------------
    begin(160)  # Golden control strings shoot toward Jax.
    n = N()
    S("29_strings", "dark", [PUPPET(face="aEvil", clips=[("castForward", 160)]), JAX_PIT("aShock")],
      C((-9.0, 4.0, 12.6), (-7.4, 3.2, 4.6), (-8.8, 4.0, 12.2), (-7.4, 3.2, 4.6), fov=56),
      vfx=[{"type": "strings", "from": [PUP[0] - 0.4, 6.4, PUP[1] - 0.6], "targets": [[JPIT[0] + d, 1.6 + e, JPIT[1] + g] for d, e, g in [(0.4, 0.4, 0.2), (0.0, 0.8, -0.2), (0.6, 1.2, 0.3), (-0.2, 0.2, 0.4), (0.3, 1.0, -0.4)]],
            "keys": [{"f": 8, "v": 0}, {"f": n - 4, "v": 0.86}], "stagger": 3}, SPEED(10, n, 0.3)],
      sfx=[DRONE(-14), {"type": "string_zip", "at": 8, "gain": -4}])
    begin(166)  # And in a single second,
    n = N()
    S("30_second", "dark", [P("dad", *DADS, yaw_to(-1.4, -1.4, *DADS), "aGoofy", tag=DADTAG(), prop="ladle", path=[{"u": 0, "pos": [-1.4, -1.4]}, {"u": 1, "pos": list(DADS)}], clips=[("runLeaning", AT(0))])],
      C((-13.4, 4.8, 8.4), (-4.4, 4.8, -0.6), (-13.6, 4.8, 8.6), (-7.0, 4.8, 1.6), fov=46), vfx=[{"type": "strings", "from": [PUP[0] - 0.4, 6.4, PUP[1] - 0.6], "targets": [[JPIT[0] + 0.4, 2.0, JPIT[1]], [JPIT[0], 2.4, JPIT[1] - 0.2]], "keys": [{"f": 0, "v": 0.86}, {"f": n, "v": 0.9}]}],
      sfx=[DRONE(-16), {"type": "whoosh_quick", "at": 0, "gain": -10}])
    begin(171)  # Dad's goofy smile disappears.
    k = LF(174)
    DY = yaw_to(*DADS, *PUP); EYE = lambda s_=1.25, y_=0.0: (DADS[0] + math.sin(math.radians(DY)) * 0.62 * s_, y_ + 4.5 * s_, DADS[1] + math.cos(math.radians(DY)) * 0.62 * s_)
    S("31_smile", "dark", [P("dad", *DADS, DY, "aGoofy", tag=DADTAG(size=0.8), faces=[(173, "aGrin"), (174, "aCold")])],
      FACE(*DADS, 1.25, DY + 30, 0.3, 34, push=0.12),
      vfx=[GLINT(EYE(), k + 2, "#ffd040", 0.55, 0.36, 16)], post={"grade": {"saturation": 0.8}},
      sfx=[{"type": "void_drone", "dur": "shot", "gain": -22}, {"type": "riser_fear", "word": 172, "gain": -8}, {"type": "glint_ting", "at": k + 2, "gain": -6}])
    begin(175)  # DAD: Get away from my son.
    n = N()
    S("32_getaway", "dark", [P("dad", *DADS, yaw_to(*DADS, *PUP), "aCold", tag=DADTAG(glitch=0.5), talk=[175, 179], clips=[("grabHigh", AT(0))]), JAX_PIT("aShock")],
      C((-7.0, 2.0, 12.0), (-10.8, 4.4, 3.0), (-7.2, 2.0, 11.6), (-10.8, 4.6, 3.0), fov=48),
      vfx=[{"type": "strings", "from": [PUP[0] - 0.4, 6.4, PUP[1] - 0.6], "targets": [[DADS[0] + 0.6, 5.2, DADS[1] + 0.6], [DADS[0] + 0.4, 5.4, DADS[1] + 0.8]], "keys": [{"f": 0, "v": 1}, {"f": 12, "v": 1}, {"f": 13, "v": 0}], "wave": 0.08},
           BURST((DADS[0] + 0.4, 5.4, DADS[1] + 0.8), 13, 2.0, "radial", "#ffe080", 8)],
      sfx=[{"type": "void_drone", "dur": "shot", "gain": -18}, {"type": "string_snap", "at": 13, "gain": -6}])
    begin(180)  # He grabs his rusted collar with both hands,
    S("33_grab", "dark", [P("dad", *DADS, yaw_to(*DADS, *PUP), "aRage", tag=DADTAG(glitch=0.5), clips=[("collarRip", 181)], faces=[(181, "aIrritated")])],
      FACE(*DADS, 1.25, DY + 25, 0.33, 36, lift=-0.75),
      sfx=[{"type": "void_drone", "dur": "shot", "gain": -20}, {"type": "metal_clank", "word": 184, "gain": -10}, {"type": "riser", "word": 185, "gain": -10}])
    shots[-1]["actors"][0]["clips"] = [{"clip": "collarRip", "word": 181}]
    begin(188)  # and rips it apart.
    n = N(); k = LF(189)
    S("34_rip", "dark", [P("dad", *DADS, yaw_to(*DADS, *PUP), "aRage", tag=DADTAG(glitch=0.8), clips=[("collarRip", AT(k - 15))], collar=[{"f": 0, "v": 1}, {"f": k, "v": 0}])],
      FACE(*DADS, 1.25, DY + 38, 0.26, 42, lift=-0.6, shake=IMPACT(k, 0.8)),
      vfx=[BURST((DADS[0], 5.0, DADS[1] + 0.7), k, 3.0, "radial", "#ffd860", 10), FLASH(k, "#fff2c0", 0.6, 5),
           thing("spoonHalf", [{"f": k, "pos": [DADS[0] + 0.6, 5.0, DADS[1] + 0.8], "rot": [0, 0, 0]}, {"f": k + 18, "pos": [DADS[0] + 4.0, 0.3, DADS[1] + 3.0], "rot": [400, 200, 90], "ease": "out"}], show=[k, 999], color="#8a4a2a")],
      sfx=[{"type": "collar_rip", "word": 189, "gain": -2}, {"type": "boom_low", "word": 189, "gain": -8}])
    begin(192)  # The Error tag explodes into golden light,
    n = N(); k = LF(195)
    S("35_explode", "dark", [P("dad", *DADS, yaw_to(*DADS, *PUP), "aRage", tag=TAGK([(0, "ERROR", "error"), (k, "", "gold")], glitch=0.9), clips=[HELD("powerUp")], collar=[{"f": 0, "v": 0}])],
      C((-5.2, 4.6, 12.2), (-10.4, 5.0, 3.2), (-5.6, 4.8, 11.2), (-10.4, 5.4, 3.2), fov=46, shake=RUMBLE(k, n - k, 0.5)),
      vfx=[BURST((DADS[0], 6.4, DADS[1]), k, 3.4, "radial", "#ffd860", 12), FLASH(k, "#ffe9a0", 0.6, 6), RAYS((DADS[0] - 0.6, 5.0, DADS[1] - 1.2), [{"f": k - 1, "v": 0}, {"f": k + 4, "v": 0.6}], 12),
           RING((DADS[0], 0.1, DADS[1]), k, 18), GOLDM((DADS[0] - 1, 3.5, DADS[1] - 2), (6, 7, 4), 50), LIGHT((DADS[0], 6, DADS[1] + 2), "#ffd060", 0, 22, [{"f": k - 1, "v": 0}, {"f": k + 3, "v": 45}])],
      sfx=[{"type": "gold_burst", "word": 195, "gain": -2}, {"type": "riser_burst", "word": 193, "gain": -10}])
    begin(199)  # and transforms into Sovereign Zero.
    n = N(); k = LF(202)
    S("36_sovereign", "dark", [P("dadGold", *DADS, yaw_to(*DADS, *PUP), "aCold", tag=TAGK([(0, "SOVEREIGN|ZERO", "gold")], size=1.0, pop=k), clips=[("heroStand", AT(4))])],
      TK([(0, (-5.9, 1.0, 11.4), (-10.4, 6.4, 3.2)), (n - 1, (-6.6, 1.8, 10.0), (-10.4, 5.8, 3.2), "easeOutCubic")], fov=46),
      vfx=[RAYS((DADS[0] + 0.6, 6.4, DADS[1] - 2.4), [{"f": 0, "v": 0.5}, {"f": n, "v": 0.32}], 15, light=0), GOLDM((DADS[0] - 1, 4, DADS[1] - 2.5), (6, 8, 3), 50), FLASH(0, "#fff4c8", 0.6, 8),
           LIGHT((-8.4, 3.0, 6.8), "#ffd060", 28, 10), GLINT(EYE(1.3), k, "#ffd040", 0.6, 0.38, 16)],
      sfx=[{"type": "chime_gold", "word": 202, "gain": -4}, {"type": "boom_low", "at": 2, "gain": -8}, {"type": "wing_burst", "at": 4, "gain": -12}])
    begin(204)  # SYSTEM: Founder detected. Rank: Sovereign Zero.
    S("37_founder", "dark", [P("dadGold", *DADS, yaw_to(*DADS, *PUP), "aCold", tag=GOLDTAG(), clips=[HELD("heroStand")])],
      FACE(*DADS, 1.3, DY + 22, 0.27, 36, off=0.32, lift=-0.45),
      vfx=[RAYS((DADS[0] - 0.8, 5.4, DADS[1] - 2), [{"f": 0, "v": 0.4}], 14)],
      sfx=[{"type": "sys_open", "word": 204, "gain": -8}, {"type": "chime_gold", "word": 207, "gain": -8}])
    panel(ts(204, -0.1), te(208, 0.9), tone="gold", title="SYSTEM", lines=["Founder: detected"], big="SOVEREIGN 0", typeEndT=te(208), pos="right", width=0.4)
    begin(209)  # Dad is the vanished founder of the Ranking System,
    S("38_clipping", "dinerG", [], C((8.8, 6.3, 2.4), (14, 6.4, 1.4), (9.8, 6.35, 2.0), (14, 6.4, 1.4), fov=40),
      post={"grade": {"saturation": 0.75, "vignette": 0.4}},
      sfx=[{"type": "clock_tick", "dur": "shot", "gain": -20}])
    begin(218)  # the man who gave up his crown for a quiet life.
    S("39_quiet", "dinerG", [], C((8.6, 6.4, 8.8), (14, 6.6, 7.4), (9.5, 6.45, 8.4), (14, 6.6, 7.4), fov=38),
      post={"grade": {"saturation": 0.8, "vignette": 0.4}}, sfx=[{"type": "clock_tick", "dur": "shot", "gain": -22}])
    # --- the rival -----------------------------------------------------------------------------------------------------
    begin(229)  # The villain tears half his mask away,
    k = LF(231)
    S("40_mask", "dark", [PUPPET(face="aIrritated", yaw=yaw_to(*PUP, *DADS), clips=[("handUpQuick", AT(k - 6))], mask=[{"f": 0, "v": 0}, {"f": k, "v": 1}])],
      FACE(*PUP, 1.1, yaw_to(*PUP, *DADS) + 24, 0.3, 36, y=PY, shake=IMPACT(k, 0.5)),
      vfx=[BURST((PUP[0] - 0.4, 5.6, PUP[1] - 0.8), k, 2.0, "splash", "#ffffff", 8)], sfx=[DRONE(-16), {"type": "mask_rip", "word": 231, "gain": -4}])
    shots[-1]["actors"][0]["clips"] = [{"clip": "handUpQuick", "at": max(0, k - 6)}]
    begin(236)  # exposing himself as Grandpa's old rival,
    n = N()
    S("41_rival", "dark", [PUPPET(face="aEvil", yaw=yaw_to(*PUP, *DADS), mask=[{"f": 0, "v": 1}])],
      FACE(*PUP, 1.1, yaw_to(*PUP, *DADS) + 8, 0.42, 32, y=PY, lift=-0.1, push=0.1),
      vfx=[GLINT((PUP[0] - 0.62, PY + 4.95, PUP[1] - 0.36), 8, "#c040ff", 0.5, 0, 14, True)],
      sfx=[DRONE(-14), {"type": "riser_fear", "at": 0, "gain": -10}])
    begin(242)  # the man who stole the prototype engine years ago.
    S("42_photo", "dinerG", [], C((9.4, 6.6, -2.2), (14, 6.6, -3.0), (10.4, 6.6, -2.5), (14, 6.6, -3.0), fov=36),
      post={"grade": {"saturation": 0.6, "vignette": 0.45}}, sfx=[{"type": "clock_tick", "dur": "shot", "gain": -20}])
    begin(251)  # GRANDPA: You! After all these years!
    S("43_you", "dark", [P("grandpa", *GP, 18, "aRage", tag=TAG("---", "dead"), talk=[251, 255])],
      FACE(*GP, 0.95, 4, 0.33, 38, dy=-0.5), vfx=[{"type": "cage", **CAGE, "bars": 3, "glow": 1.3}],
      sfx=[DRONE(-16), {"type": "rune_hum", "dur": "shot", "gain": -18}])
    # --- the diner fight -----------------------------------------------------------------------------------------------
    begin(256)  # Before Dad can finish the fight,
    n = N(); hit = 12
    S("44_punch", "dark", [P("dadGold", -4.0, 9.9, 180, "aRage", tag=GOLDTAG(), path=[{"f": 0, "pos": [-4.0, 13.6]}, {"f": hit, "pos": [-4.0, 9.9]}], clips=[("runLeaning", AT(0)), ("bigPunch", AT(hit - 7))]),
                           PUPPET(face="aShock", mask=[{"f": 0, "v": 1}], yaw=0, clips=[("hitBack", AT(hit))],
                                  air=[{"f": 0, "pos": [PUP[0], PY, PUP[1]]}, {"f": hit, "pos": [PUP[0], PY, PUP[1]]}, {"f": n, "pos": [-0.8, 3.0, -5.2]}])],
      C((-14.6, 4.8, 10.4), (-4.0, 4.6, 8.0), (-14.6, 4.8, 10.0), (-2.6, 4.4, 2.0), fov=48, shake=IMPACT(hit, 0.9)),
      vfx=[BURST((-4.0, 5.6, 8.6), hit, 4.2, "radial", "#ffe080", 10), FLASH(hit, "#fff2c0", 0.5, 4), SPEED(hit, n, 0.5)],
      sfx=[{"type": "void_drone", "dur": "shot", "gain": -18}, {"type": "punch", "at": hit, "gain": -1}, {"type": "whoosh_air", "at": hit + 1, "gain": -8}])
    begin(262)  # the Puppeteer targets Mom's frozen rank,
    n = N(); hit = 7
    S("45_crash", "dinerP", [PUPPET(12.0, 4.6, -90, "aIrritated", mask=[{"f": 0, "v": 1}], tag=TAG("???", "red"),
                                    air=[{"f": 0, "pos": [8.0, 3.0, 11.0]}, {"f": hit, "pos": [13.0, 1.6, 6.0]}, {"f": hit + 10, "pos": [12.0, 0.0, 4.8]}], rot=[{"f": 0, "v": [-50, 0]}, {"f": hit + 10, "v": [0, 0]}], clips=[("castForward", 268)]),
                              P("mom", 4.4, -5.4, 0, "aFrozen", tag=TAG("612", "frozen"), blink=False)],
      C((2.0, 6.0, 9.6), (8.0, 4.4, 0.0), (2.2, 6.0, 9.2), (7.0, 4.4, -1.0), fov=58, shake=IMPACT(hit, 0.8)),
      setParams={"crack": [{"f": 0, "v": 0}, {"f": hit, "v": 0.15}, {"f": hit + 4, "v": 1}]},
      vfx=[BURST((13.6, 4.4, 6.0), hit, 3.6, "radial", "#ffffff", 10), {"type": "steam", "pos": [13.4, 4.0, 6.0], "size": 1.8, "rate": 2.5, "color": "#d8ccb8"},
           FOG((2, 0, 4), (22, 1.6, 14), 26, 5, 0.28), LIGHT((4.4, 6, -4.0), "#a8e8ff", 12, 8)],
      sfx=[{"type": "void_drone", "dur": "shot", "gain": -18}, {"type": "glass_shatter", "at": 0, "gain": -10}, {"type": "wall_crash", "at": hit, "gain": -2}])
    begin(268)  # and wraps Dad in glowing chains.
    n = N(); k = 6
    S("46_chains", "dinerP", [P("dadGold", 6.0, 6.4, yaw_to(6.0, 6.4, 12.0, 4.6), "aRage", tag=GOLDTAG(), clips=[("pinned", AT(k + 8))], faces=[(270, "aIrritated")]),
                               PUPPET(12.0, 4.6, yaw_to(12.0, 4.6, 6.0, 6.4), "aEvil", mask=[{"f": 0, "v": 1}], y=0, clips=[HELD("castForward")])],
      C((-3.4, 6.4, 8.8), (8.0, 4.4, 4.6), (-3.0, 6.3, 8.6), (8.0, 4.4, 4.6), fov=50),
      vfx=[{"type": "chains", "centre": [6.0, 0.6, 6.4], "height": 5.2, "radius": 1.9, "turns": 4, "links": 60, "keys": [{"f": k, "v": 0}, {"f": k + 24, "v": 1}], "spin": 0.02},
           FOG((2, 0, 4), (22, 1.4, 14), 24, 5, 0.26), BURST((6.0, 4.0, 6.4), k + 24, 3.0, "ring", "#ffd860", 9)],
      sfx=[{"type": "void_drone", "dur": "shot", "gain": -18}, {"type": "chain_rattle", "at": k, "gain": -4}])
    begin(274)  # PUPPET: One more move, Founder, and her rank is mine.
    n = N()
    S("47_onemore", "dinerP", [PUPPET(12.0, 4.6, yaw_to(12.0, 4.6, 4.4, -5.4), "aEvil", mask=[{"f": 0, "v": 1}], y=0, talk=[274, 282], clips=[HELD("castForward")]),
                                P("mom", 4.4, -5.4, 0, "aFrozen", tag=TAG("612", "frozen", size=0.95), blink=False)],
      C((9.6, 6.2, 8.4), (6.0, 5.0, -3.4), (9.2, 6.0, 7.6), (5.6, 5.4, -4.0), fov=46),
      vfx=[{"type": "strings", "from": [11.4, 5.6, 3.8], "targets": [[4.4, 6.0, -5.2], [4.6, 5.7, -5.0], [4.2, 5.8, -5.3]], "keys": [{"f": 0, "v": 1}], "wave": 0.1, "color": "#c070ff"},
           FOG((2, 0, 4), (22, 1.4, 14), 24, 5, 0.26), LIGHT((4.4, 6, -4.4), "#a8e8ff", 14, 8)],
      sfx=[{"type": "void_drone", "dur": "shot", "gain": -16}, {"type": "ice_crackle", "dur": "shot", "gain": -22}])
    begin(283)  # Victory looks certain,
    S("48_victory", "dinerP", [PUPPET(12.0, 4.6, yaw_to(12.0, 4.6, 6.0, 6.4), "aEvil", mask=[{"f": 0, "v": 1}], y=0, clips=[HELD("castUpBoth")]),
                                P("dadGold", 6.0, 6.4, yaw_to(6.0, 6.4, 12.0, 4.6), "aIrritated", tag=GOLDTAG(), clips=[HELD("pinned")]),
                                P("mom", 4.4, -5.4, 0, "aFrozen", tag=TAG("612", "frozen"), blink=False)],
      C((-6.0, 8.6, 9.4), (6.4, 3.6, 0.0), (-5.4, 8.4, 9.0), (6.4, 3.6, 0.0), fov=52),
      vfx=[{"type": "chains", "centre": [6.0, 0.6, 6.4], "height": 5.2, "radius": 1.9, "turns": 4, "links": 60, "keys": [{"f": 0, "v": 1}], "spin": 0.02},
           {"type": "strings", "from": [11.4, 5.6, 3.8], "targets": [[4.4, 6.0, -5.2], [4.6, 5.7, -5.0]], "keys": [{"f": 0, "v": 1}], "wave": 0.1, "color": "#c070ff"}, FOG((0, 0, 2), (26, 1.6, 18), 30, 5, 0.28)],
      sfx=[{"type": "void_drone", "dur": "shot", "gain": -16}, {"type": "evil_laugh", "at": 4, "gain": -10}])
    # --- the baby ------------------------------------------------------------------------------------------------------
    BABY = (11.6, -7.6)
    begin(286)  # until the corner of the room lights up.
    n = N(); k = LF(292)
    S("49_corner", "dinerP", [P("baby", *BABY, -45, "aDeadpan", y=3.5, tag=TAG("12", size=0.6, lift=0.2), clips=[HELD("sit")], prop="pacifier", propRot=[90, 0, 0])],
      C((3.6, 6.4, 2.6), (11.2, 5.0, -7.2), (4.4, 6.2, 1.6), (11.2, 5.0, -7.2), fov=44),
      vfx=[RAYS((11.8, 5.2, -8.2), [{"f": k - 2, "v": 0}, {"f": k + 8, "v": 0.8}], 10, "#d8c0ff", 0.015, 24), FLASH(k, "#f0e8ff", 0.35, 6), FOG((2, 0, 0), (26, 1.6, 18), 30, 5, 0.26)],
      sfx=[{"type": "void_drone", "dur": "shot", "gain": -18}, {"type": "chime_gold", "word": 292, "gain": -8}, {"type": "riser", "word": 290, "gain": -12}])
    begin(294)  # Jax's baby sister drops her pacifier,
    n = N(); k = LF(297)
    S("50_pacifier", "dinerP", [P("baby", *BABY, -45, "aDeadpan", y=3.5, tag=TAG("12", size=0.6, lift=0.2), clips=[HELD("sit")])],
      C((7.0, 6.2, -3.0), (11.3, 5.2, -7.3), (7.4, 6.1, -3.4), (11.3, 5.0, -7.3), fov=38),
      vfx=[thing("pacifier", [{"f": 0, "pos": [11.25, 5.0, -7.25], "rot": [90, 0, 0]}, {"f": k, "pos": [11.25, 5.0, -7.25], "rot": [90, 0, 0]}, {"f": k + 14, "pos": [10.6, 0.15, -6.6], "rot": [180, 60, 40], "ease": "in"}], scale=0.8),
           RAYS((11.8, 5.2, -8.4), [{"f": 0, "v": 0.6}], 9, "#d8c0ff", 0.015, 14)],
      sfx=[{"type": "pop_soft", "word": 297, "gain": -8}, {"type": "click", "at": k + 14, "gain": -10}])
    begin(300)  # floats above her high chair,
    n = N()
    S("51_float", "dinerP", [P("baby", *BABY, -45, "aDeadpan", y=3.5, tag=TAG("12", size=0.6, lift=0.2), clips=[HELD("sit"), ("powerUp", AT(4))],
                               air=[{"f": 0, "pos": [BABY[0], 3.5, BABY[1]]}, {"f": n - 1, "pos": [BABY[0] - 0.8, 6.6, BABY[1] + 0.8]}])],
      C((5.4, 4.0, -1.0), (11.0, 6.2, -7.0), (5.8, 3.8, -1.6), (11.0, 7.0, -7.0), fov=46),
      vfx=[{"type": "cosmic", "centre": [BABY[0] - 0.4, 6.0, BABY[1] + 0.4], "radius": 2.8, "keys": [{"f": 0, "v": 0}, {"f": n, "v": 0.6}]}, FOG((2, 0, 0), (26, 1.6, 18), 30, 5, 0.26)],
      sfx=[{"type": "cosmic_hum", "dur": "shot", "gain": -12}])
    BF = (BABY[0] - 0.8, 6.6, BABY[1] + 0.8)       # where she floats from now on
    BABY_UP = lambda face="aDeadpan", **kw: P("baby", BF[0], BF[2], kw.pop("yaw", -45), face, air=[{"f": 0, "pos": list(BF)}], clips=kw.pop("clips", [HELD("sit"), HELD("powerUp")]), **kw)
    COSMIC = lambda v=1: {"type": "cosmic", "centre": [BF[0], BF[1] + 1.0, BF[2]], "radius": 3.0, "keys": [{"f": 0, "v": v}]}
    begin(305)  # and flips her tag to Infinity, System Admin.
    k = LF(306)
    S("52_flip", "dinerP", [BABY_UP("aDeadpan", tag=TAGK([(0, "12", "num"), (k + 3, "\u221e|SYSTEM ADMIN", "admin")], flip=[k + 3], size=1.0))],
      C((BF[0] - 3.6, BF[1] + 2.0, BF[2] + 3.6), (BF[0], BF[1] + 2.4, BF[2]), (BF[0] - 3.2, BF[1] + 2.1, BF[2] + 3.2), (BF[0], BF[1] + 2.6, BF[2]), fov=42),
      vfx=[COSMIC(0.7), BURST((BF[0], BF[1] + 2.8, BF[2]), k + 3, 3.0, "ring", "#c8f0ff", 10), FLASH(k + 3, "#e8f8ff", 0.4, 5)],
      sfx=[{"type": "cosmic_hum", "dur": "shot", "gain": -14}, {"type": "card_flip", "word": 306, "gain": -4}, {"type": "chime_gold", "word": 310, "gain": -6}])
    begin(313)  # SYSTEM: Administrator online.
    S("53_admin", "dinerP", [BABY_UP("aSparkle", tag=ADMIN())],
      C((BF[0] - 7.0, BF[1] - 1.0, BF[2] + 7.0), (BF[0], BF[1] + 1.0, BF[2]), (BF[0] - 6.4, BF[1] - 0.8, BF[2] + 6.4), (BF[0], BF[1] + 1.2, BF[2]), fov=50),
      vfx=[COSMIC(1), GLINT((BF[0] + 0.1, BF[1] + 3.0, BF[2] + 0.4), 10, "#9af0ff", 1.0, 0.44, 16)],
      sfx=[{"type": "cosmic_hum", "dur": "shot", "gain": -12}, {"type": "sys_open", "word": 313, "gain": -8}])
    panel(ts(313, -0.1), te(314, 1.0), tone="violet", title="SYSTEM", lines=["Administrator: online"], big="\u221e", typeEndT=te(314), pos="left", width=0.36)
    begin(315)  # She freezes the purple fog in midair.
    n = N(); k = LF(316) + 4
    S("54_freeze", "dinerP", [BABY_UP("aDeadpan", tag=ADMIN(), clips=[HELD("sit"), ("pointAt", 316)]),
                               PUPPET(12.0, 4.6, yaw_to(12.0, 4.6, *BF[::2]), "aShock", mask=[{"f": 0, "v": 1}], y=0, clips=[HELD("cower")])],
      C((0.0, 5.0, 10.0), (8.0, 4.0, -2.0), (0.6, 5.2, 9.4), (8.0, 4.2, -2.0), fov=54),
      vfx=[COSMIC(0.9), FOG((4, 0, 1), (22, 4.0, 18), 70, 4, 0.36, freezeAt=k), BURST((6, 4, 2), k, 2.4, "ring", "#c8f0ff", 8)],
      sfx=[{"type": "cosmic_hum", "dur": "shot", "gain": -16}, {"type": "ice_freeze", "at": k, "gain": -4}])
    begin(322)  # She turns gravity upside down,
    n = N(); k = LF(324)
    FLOAT_ITEMS = [{"kind": kd, "pos": p, "rot": r} for kd, p, r in [
        ("stool", [-5.2, 0, -1.6], [0, 0, 0]), ("stool", [-0.6, 0, -1.6], [0, 0, 0]), ("chair", [9.8, 0, 6.4], [0, 30, 0]), ("chair", [7.2, 0, 2.4], [0, -60, 0]),
        ("plate", [9.0, 3.1, 4.2], [0, 0, 0]), ("cup", [8.4, 3.1, 3.6], [0, 0, 0]), ("pot", [-4.6, 3.1, -3.7], [0, 0, 0]), ("apple", [1.0, 3.0, -3.2], [0, 0, 0]),
        ("book", [-11.0, 3.1, 5.0], [0, 20, 0]), ("plate", [-11.2, 3.1, -1.0], [0, 0, 0]), ("cup", [-10.6, 3.1, 4.4], [0, 0, 0]), ("bread", [2.4, 3.0, -3.4], [0, 0, 0]),
        ("fork", [9.6, 3.1, 3.4], [0, 40, 0]), ("can", [-6.4, 3.0, -3.2], [0, 0, 0])]]
    S("55_gravity", "dinerP", [BABY_UP("aDeadpan", tag=ADMIN(), clips=[HELD("sit"), ("castUpBoth", 323)]),
                                PUPPET(12.0, 4.6, yaw_to(12.0, 4.6, *BF[::2]), "aShock", mask=[{"f": 0, "v": 1}], clips=[HELD("flail")],
                                       air=[{"f": 0, "pos": [12.0, 0, 4.6]}, {"f": k, "pos": [12.0, 0, 4.6]}, {"f": k + 20, "pos": [11.0, 6.0, 4.2]}],
                                       rot=[{"f": 0, "v": [0, 0]}, {"f": k, "v": [0, 0]}, {"f": k + 20, "v": [180, 0]}])],
      C((-3.0, 4.0, 10.4), (4.0, 4.4, 0.0), (-2.6, 3.6, 9.8), (4.0, 5.0, 0.0), fov=60, shake=RUMBLE(k, 20, 0.3)),
      vfx=[COSMIC(0.9), {"type": "floaters", "items": FLOAT_ITEMS, "f0": k, "height": 3.6, "spin": 0.08}, FOG((4, 0, 1), (22, 4.0, 18), 70, 4, 0.36, freezeAt=-100)],
      sfx=[{"type": "cosmic_hum", "dur": "shot", "gain": -16}, {"type": "gravity_flip", "word": 324, "gain": -4}])
    PUP_UP = lambda face="aShock", **kw: PUPPET(11.0, 4.2, yaw_to(11.0, 4.2, *BF[::2]), face, mask=[{"f": 0, "v": 1}], air=[{"f": 0, "pos": [11.0, 6.0, 4.2]}], rot=[{"f": 0, "v": [180, 0]}], **kw)
    FLOATING = lambda: {"type": "floaters", "items": FLOAT_ITEMS, "f0": -60, "height": 3.6, "spin": 0.08}
    begin(327)  # for a deadpan pause.
    S("56_deadpan", "dinerP", [BABY_UP("aDeadpan", tag=ADMIN())],
      C((BF[0] - 3.3, BF[1] + 2.9, BF[2] + 3.3), (BF[0], BF[1] + 2.6, BF[2]), (BF[0] - 3.1, BF[1] + 2.9, BF[2] + 3.1), (BF[0], BF[1] + 2.6, BF[2]), fov=36),
      vfx=[COSMIC(0.7), FLOATING()], sfx=[{"type": "cosmic_hum", "dur": "shot", "gain": -20}, {"type": "cricket", "at": 4, "gain": -16}])
    begin(331)  # PUPPET: What.
    S("57_what", "dinerP", [PUP_UP("aConfused", talk=[331, 331], clips=[HELD("armsSide")])],
      C((6.4, 6.8, 8.8), (11.0, 6.2, 4.2), (6.7, 6.8, 8.5), (11.0, 6.2, 4.2), fov=44), vfx=[FLOATING()],
      sfx=[{"type": "cosmic_hum", "dur": "shot", "gain": -22}])
    begin(332)  # Then she tosses Jax a glowing Reboot Key.
    n = N(); k = LF(334); JD = (4.0, 8.0)
    S("58_toss", "dinerP", [BABY_UP("aCute", tag=ADMIN(), yaw=yaw_to(*BF[::2], *JD), clips=[HELD("sit"), ("toss", AT(k - 9))]),
                             P("jax", *JD, yaw_to(*JD, *BF[::2]), "aShock", tag=JAXTAG(), faces=[(337, "aTriumph")])],
      C((-6.0, 6.6, 1.2), (8.0, 5.0, 0.6), (-5.4, 6.5, 1.2), (8.0, 5.0, 0.6), fov=62),
      vfx=[COSMIC(0.8), FLOATING(), thing("rebootKey", [{"f": k, "pos": [BF[0] - 0.4, BF[1] + 1.2, BF[2] + 0.6], "rot": [0, 0, 0]}, {"f": n + 6, "pos": [JD[0] - 0.3, 5.2, JD[1] - 0.8], "rot": [0, 720, 360]}], show=[k, 999], scale=1.3),
           LIGHT((10, 6, -2), "#7af0ff", 18, 10)],
      sfx=[{"type": "cosmic_hum", "dur": "shot", "gain": -20}, {"type": "whoosh_short", "word": 334, "gain": -8}, {"type": "chime_gold", "word": 338, "gain": -8}])
    begin(340)  # Jax catches it,
    S("59_catch", "dinerP", [P("jax", *JD, yaw_to(*JD, 11.0, 4.2), "aTriumph", tag=JAXTAG(), prop="rebootKey", clips=[("catchHigh", AT(0))])],
      FACE(*JD, 0.82, 175, 0.26, 40, dy=-0.8, lift=-0.2),
      vfx=[BURST((8.0, 5.4, 8.2), 2, 2.0, "radial", "#9af0ff", 8), GLINT((8.25, 3.72, 8.0), 8, "#7af0ff", 0.7, 0.36, 14)],
      sfx=[{"type": "catch_slap", "at": 2, "gain": -6}, {"type": "glint_ting", "at": 8, "gain": -10}])
    begin(343)  # and smashes the control rod.
    n = N(); k = LF(344) + 6
    S("60_smash", "dinerP", [P("jax", 10.2, 5.6, yaw_to(10.2, 5.6, 11.0, 4.2), "aRage", tag=JAXTAG(), prop="rebootKey", clips=[("smash", AT(k - 11))], air=[{"f": 0, "pos": [6.4, 0, 7.4]}, {"f": k - 4, "pos": [10.2, 2.4, 5.6]}, {"f": k + 10, "pos": [10.2, 0, 5.6]}]),
                             PUP_UP("aShock", prop=None)],
      C((3.6, 5.2, 9.6), (10.4, 4.6, 4.8), (4.0, 5.1, 9.2), (10.4, 4.6, 4.8), fov=50, shake=IMPACT(k, 1.0)),
      vfx=[FLOATING(), thing("controlRod", [{"f": 0, "pos": [10.6, 3.2, 4.6], "rot": [180, 0, 0]}, {"f": k, "pos": [10.6, 3.2, 4.6], "rot": [180, 0, 0]}, {"f": k + 18, "pos": [8.0, 0.2, 2.0], "rot": [300, 200, 90], "ease": "out"}], scale=1.1),
           BURST((10.6, 3.6, 4.6), k, 4.6, "radial", "#c8f0ff", 12), FLASH(k, "#ffffff", 0.9, 8), RING((10.6, 3.4, 4.6), k, 16, "#9af0ff"), SPEED(k, k + 10, 0.6)],
      sfx=[{"type": "rod_smash", "at": k, "gain": -1}, {"type": "glass_shatter", "at": k + 1, "gain": -8}])
    shots[-1]["actors"][1].pop("prop", None)
    # --- the light comes back ------------------------------------------------------------------------------------------
    begin(348)  # Light floods back across the city.
    n = N()
    S("61_light", "gold", [P("jax", 3.4, -5.0, 180, "aTriumph", tag=JAXTAG(), prop="rebootKey")][:0],
      TK([(0, (-8, 6.0, 14), (10, 8, -4)), (n - 1, (-10, 15, 19), (30, 12, -30), "easeInOutSine")], fov=56),
      vfx=[RAYS((0, 30, -60), [{"f": 0, "v": 0.3}, {"f": 30, "v": 1}], 90, "#ffe0a0", 0.004, 0), FOG((-20, -0.4, 9), (60, 2.0, 26), 50, 7, 0.32, [{"f": 0, "v": 1}, {"f": n, "v": 0}]),
           GOLDM((-20, 6, 8), (60, 12, 26), 200), FLASH(0, "#fff4d0", 0.8, 14)],
      crowds=STREET_CROWD("stunned", 18), sfx=[{"type": "riser_burst", "at": 0, "gain": -6}, {"type": "chime_gold", "at": 6, "gain": -8}, CITY(-20)])
    begin(354)  # Stolen ranks return to the crowd,
    n = N()
    S("62_return", "gold", [], C((-2, 3.4, 13.0), (-8, 4.8, -2.0), (-1.4, 3.6, 12.4), (-7.0, 4.8, -2.0), fov=50),
      crowds=[{"palette": "city", "count": 14, "area": [-6, -4.6, 8, -2.8], "facing": 0, "mood": "cheer", "seed": 31, "tags": {"fraction": 1, "size": 0.7, "returnAt": 4, "stealTo": [-4.0, 9.0, 7.4]}},
              {"palette": "city", "count": 14, "area": [-24, -1.0, -16, 2.2], "facing": 60, "mood": "cheer", "seed": 33, "cheer": 0.5, "tags": {"fraction": 1, "size": 0.7, "returnAt": 10, "stealTo": [-4.0, 9.0, 7.4]}}],
      vfx=[GOLDM((-8, 5, 0), (30, 8, 10), 120)], sfx=[{"type": "rank_return", "at": 4, "gain": -6}, {"type": "crowd_cheer", "at": 14, "gain": -10}, CITY(-20)])
    begin(360)  # and Grandpa steps out of the cage unharmed.
    n = N(); k = 4
    S("63_grandpa", "gold", [P("grandpa", *GP, 30, "aTriumph", tag=TAGK([(0, "---", "dead"), (k + 26, "980", "num")], pop=k + 26),
                               path=[{"f": 0, "pos": list(GP)}, {"f": k + 8, "pos": list(GP)}, {"f": n - 1, "pos": [GP[0] + 2.2, GP[1] + 3.0]}], clips=[("walk", AT(k + 8))])],
      C((-8.2, 4.0, 5.6), (GP[0] + 0.6, 3.6, GP[1] + 1), (-8.4, 3.8, 5.2), (GP[0] + 1.6, 3.6, GP[1] + 2), fov=46),
      vfx=[{"type": "cage", **CAGE, "burstAt": k}, BURST((GP[0], 3, GP[1]), k, 3.4, "ring", "#ffe0a0", 9),
           {"type": "rankFly", "items": [{"from": [-4.0, 9.0, 7.4], "to": [GP[0], 4.8, GP[1]], "f0": k, "f1": k + 26, "text": "980", "style": "gold", "arc": 2.0}]}],
      sfx=[{"type": "glass_shatter", "at": k, "gain": -10}, {"type": "chime_gold", "at": k + 26, "gain": -8}, CITY(-20)])
    # --- dinner ------------------------------------------------------------------------------------------------------
    begin(368)  # Dad calmly snaps his rusted collar back on.
    n = N(); k = LF(370) + 6
    S("64_collaron", "dinerG", [P("dadGold", 4.0, 6.0, 200, "aCalm", tag=TAGK([(0, "SOVEREIGN|ZERO", "gold"), (k, "ERROR", "error")], flip=[k]), clips=[("collarOn", AT(k - 12))], show=[0, k]),
                                 P("dad", 4.0, 6.0, 200, "aCalm", tag=TAGK([(0, "ERROR", "error")], flicker=0.2), clips=[("collarOn", AT(k - 12))], show=[k, 9999], faces=[(-1000 - k - 6, "aGoofy")])],
      FACE(4.0, 6.0, 1.3, 215, 0.3, 40, lift=-0.5),
      vfx=[FLASH(k, "#fff2c0", 0.7, 8), BURST((4.0, 5.2, 5.3), k, 2.4, "radial", "#ffe080", 8)],
      sfx=[{"type": "click", "at": k, "gain": -2}, {"type": "power_down", "at": k, "gain": -8}, KITCHEN(-22)])
    # the family stands in the open floor between the counter's end and the family table, facing the room
    DF, MF, JF, GF = (9.2, -1.6), (9.8, -4.0), (8.2, 0.8), (12.0, 3.2)
    LOOK = (2.0, 0.0)
    begin(376)  # DAD: Sorry I burned dinner, honey. And, uh, cracked the drywall.
    S("65_sorry", "dinerG", [P("dad", *DF, 200, "aNervous", tag=DADTAG(), talk=[376, 385], clips=[("sheepish", 381)], faces=[(380, "aGoofy"), (383, "aNervous")]),
                              P("mom", *MF, -40, "aIrritated", tag=TAG("612"), clips=[HELD("handsHips")])],
      C((2.2, 6.2, -6.0), (9.8, 4.6, -0.4), (2.6, 6.1, -5.6), (9.8, 4.6, -0.4), fov=50), sfx=[KITCHEN(-20)])
    begin(386)  # MOM: Again?
    S("66_again", "dinerG", [P("mom", *MF, -40, "aIrritated", tag=TAG("612"), talk=[386, 386], clips=[HELD("handsHips")])],
      FACE(*MF, 1.0, -78, 0.34, 36, off=0.12), sfx=[KITCHEN(-22)])
    begin(388)  # And everyone laughs like nothing happened.
    n = N()
    FAMILY = lambda jax_kw=None: [P("dad", *DF, yaw_to(*DF, *LOOK), "aHappy", tag=DADTAG(), clips=[HELD("laughHard")]), P("mom", *MF, yaw_to(*MF, *LOOK), "aHappy", tag=TAG("612"), clips=[HELD("laughHard")]),
                                  P("jax", *JF, yaw_to(*JF, *LOOK), "aHappy", tag=JAXTAG(), **(jax_kw or dict(prop="rebootKey", clips=[HELD("laughHard")]))),
                                  P("grandpa", *GF, yaw_to(*GF, *LOOK), "aHappy", tag=TAG("980"), clips=[HELD("laughHard")]),
                                  P("baby", 11.6, -7.6, -45, "aHappy", y=3.5, tag=ADMIN(size=0.7), clips=[HELD("sit"), HELD("babyWiggle")])]
    S("67_laugh", "dinerG", FAMILY(), C((-1.0, 6.4, 1.6), (10.0, 4.2, -0.4), (-0.4, 6.3, 1.4), (10.0, 4.2, -0.4), fov=52),
      sfx=[{"type": "family_laugh", "at": 0, "gain": -6}, KITCHEN(-22)])
    begin(393)  # But just as the camera pulls back,
    n = N()
    S("68_pullback", "dinerG", FAMILY(dict(prop="phone", faces=[(399, "aConfused")], clips=[HELD("laughHard"), ("phoneUp", 398)])),
      TK([(0, (2.6, 5.6, 0.6), (10.0, 4.4, -0.6)), (n - 1, (-7.0, 8.4, 6.0), (8.0, 4.0, -1.4), "easeInOutSine")], fov=52),
      sfx=[{"type": "family_laugh", "at": 0, "gain": -12}, KITCHEN(-22)])
    begin(400)  # Jax's phone buzzes with a harsh red alert.
    n = N()
    S("69_phone", "dinerG", [P("jax", *JF, yaw_to(*JF, *LOOK), "aConfused", tag=JAXTAG(glitch=0.8, size=0.7), prop="phone", clips=[HELD("phoneUp")], faces=[(405, "aShock")])],
      FACE(*JF, 0.82, yaw_to(*JF, *LOOK) + 32, 0.3, 40, dy=-0.2, push=0.1),
      vfx=[red_pulse(n, 14, 0.22), LIGHT((JF[0] - 1.2, 3.8, JF[1] + 0.4), "#ff2030", 12, 5)],
      sfx=[{"type": "phone_buzz", "word": 402, "gain": -4}, {"type": "alarm_pulse", "word": 405, "gain": -14}])
    begin(408)  # SYSTEM: Warning. Someone else just awakened a triple zero rank.
    n = N()
    S("70_warning", "roof", [P("stranger", -3.0, 31.0, 180, "aCold", y=25.6, tag=TAG("000", "red", flicker=0.6, glitch=0.8, size=1.0), clips=[HELD("heroStand")], glow=0.6)],
      TK([(0, (-1.2, 23.6, 24.0), (-3.0, 28.0, 31.0)), (n - 1, (-1.6, 24.6, 26.4), (-3.0, 29.4, 31.0), "easeInOutSine")], fov=44),
      look="HB_PURPLE", post={"grade": {"saturation": 0.6, "gain": [1.15, 0.85, 0.85], "vignette": 0.5}},
      vfx=[GLINT((-3.0, 29.36, 30.4), LF(414), "#ff2030", 1.0, 0.46, 20), red_pulse(n, 24, 0.12), black_out(n - 30, n - 2)],
      sfx=[{"type": "sys_error", "word": 408, "gain": -6}, {"type": "alarm_pulse", "dur": "shot", "gain": -18}, {"type": "glint_ting", "word": 414, "gain": -6}, {"type": "heartbeat", "word": 415, "gain": -4}])
    panel(ts(408, -0.1), te(416, 0.8), tone="red", title="WARNING", lines=["Someone else just awakened", "a TRIPLE ZERO rank."], typeEndT=te(416), pos="left", width=0.4)
    panel(te(416, 1.0), END / 30 - 0.1, tone="red", title="TRIPLE ZERO", lines=["To be continued..."], typeEndT=te(416, 1.8), pos="center", width=0.36)

# two passes: the first finds every shot's cue, the second knows where each shot ends
story(); CUES[:] = [s.get("cue", s.get("cueT")) for s in shots]; NEXT.update({c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}); shots.clear()
story()
for s in shots:
    s["actors"] = [{k: v for k, v in a.items() if v is not None} for a in s["actors"]]
NAMES = ["Jax", "Dad", "Mom", "Grandpa", "Puppeteer", "Masked", "Error", "Sovereign", "Zero", "Triple", "Heartbeat", "Rank", "Reboot", "Key", "System", "Admin", "Founder", "Ranking"]
story_json = {"audio": "audio/heartbeat.wav", "width": 1920, "height": 1080, "names": NAMES, "sfx": [], "endHoldFrames": 54, "shots": shots, "panels": PANELS,
              "noCaptions": [[204, 208], [313, 314], [408, 416]]}
json.dump(story_json, open(os.path.join(HERE, "story.json"), "w"), indent=1)
lens = [(s["id"], ((fr(NEXT[c]) if NEXT[c] is not None else END) - fr(c)) / 30) for s in shots for c in [s.get("cue", s.get("cueT"))]]
print(f"{len(shots)} shots, {len(PANELS)} panels; shortest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: x[1])[:8]) +
      "; longest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: -x[1])[:6]))
