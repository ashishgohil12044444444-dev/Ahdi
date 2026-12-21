"""Writes story.json for "Unseen" (9:16, 1080x1920). usage: python3 projects/unseen/make_story.py (from the studio folder)
Layout facts mirror src/engine/sets/station.ts:
  station     platform top y 0, z -15..6; edge coping at z 5.4 (yellow strip z 3.6..4.5). Near track z 16.4 (rail tops y -4.2).
              Columns at z -3, x = 8 + 16k. Free benches facing +Z at z -0.6, x 0, +-16, -32, +-48 (seats at x -2.7, 0, 2.7 from
              the centre, seat top y 1.9; a sitting actor stands at the seat with the sit clip). Wall benches at z -12.6.
              Waiting room x 28..44, z -15..-7, its dark glass front at z -7. Exit passage at x 52..60. Clock (0, 10.4, -14.6).
              Tubes every 8 studs at z -9 and z 0 (y 15); point lights at params.lights x.
  concourse   hall x +-50, z +-30, ceiling 24. Ticket gates along z 18 (x -20..20). Pillars at x +-20, z +-10. Booking office on
              the back wall (z -30), departure board above it. Tea stall (34, -14).
  footbridge  deck y 0, x -90..90, z +-5, glass railings at z +-5, curved roof; tracks 34 studs below.
Yaw 0 faces +Z; yaw = atan2(dx, dz) in degrees. An avatar's left (L) is +X when it faces +Z."""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
def tsec(c): return c if isinstance(c, float) else W[c]["t"]
fr = lambda c: round(tsec(c) * 30)
HOLD = 150
END = round(WJ["speech_end"] * 30) + HOLD
shots, CUR, CUES, NEXT = [], {}, [], {}

SH = lambda f, e: {"focus": list(f), "extent": e}
SCENES = {
    "night":  dict(set="station", look="UN_NIGHT", setParams={"lights": [-24, -8, 8, 24, 40]}, shadow=SH((0, 0, 0), 26)),
    "amber":  dict(set="station", look="UN_AMBER", setParams={"lights": [8, 24]}, shadow=SH((16, 0, 0), 14)),
    "fog":    dict(set="station", look="UN_FOG", setParams={"lights": [-8, 8], "lit": [-16, -8, 0, 8], "fog": [{"f": 0, "v": 1}]}, shadow=SH((0, 0, 2), 14)),
    "hall":   dict(set="concourse", look="UN_HALL", setParams={}, shadow=SH((0, 0, 2), 30)),
    "bridge": dict(set="footbridge", look="UN_OVERCAST", setParams={}, shadow=SH((-12, 0, 0), 30)),
}

# ---------------------------------------------------------------- helpers (as in the other stories)
def yaw_to(x, z, tx, tz): return round(math.degrees(math.atan2(tx - x, tz - z)), 1)
def LF(w): return fr(w) - fr(CUR["cue"])           # word (or time) -> local frame of the current shot
def A(ch, x, z, yaw=0, face="aCalm", faces=(), clips=(), **kw):
    """faces/clips: (word, v) pairs; a negative number -1000-f means local frame f"""
    a = {"character": ch, "pos": [x, z], "yaw": yaw, "faces": [{"f": 0, "v": face}] + [({"word": w, "v": v} if w >= 0 else {"f": -w - 1000, "v": v}) for w, v in faces]}
    if clips: a["clips"] = [({"clip": c, "word": w} if w >= 0 else {"clip": c, "at": -w - 1000}) for c, w in clips]
    a.update(kw); return a
AT = lambda f: -1000 - f
def C(p0, t0, p1=None, t1=None, fov=50, shake=None, ease="smooth", push=0.06, roll=None):
    if p1 is None: p1 = [p0[i] + (t0[i] - p0[i]) * push for i in range(3)]
    c = {"fov": fov, "keys": [{"u": 0, "pos": list(p0), "target": list(t0)}, {"u": 1, "pos": list(p1), "target": list(t1 or t0), "ease": ease}]}
    if shake: c["shake"] = shake
    if roll is not None: c["roll"] = roll
    return c
def FACE(x, z, frm, frac=0.2, fov=40, y=0.0, dy=0.0, lift=-0.3, push=0.05, s=1.0, **kw):
    """a close shot of the actor standing at (x, z) with feet at y: the camera sits in direction frm (degrees, 0 = +Z) from them,
    far enough that their head is frac of the frame height"""
    hy = y + 4.56 * s; th = math.tan(math.radians(fov / 2))
    d = 1.2 * s / (2 * frac * th); a = math.radians(frm)
    return C([x + math.sin(a) * d, hy + dy, z + math.cos(a) * d], [x, hy + lift * s, z], fov=fov, push=push, **kw)
def TK(keys, fov=50, shake=None, roll=None):
    c = {"fov": fov, "keys": [{"f": k[0], "pos": list(k[1]), "target": list(k[2]), **({"ease": k[3] if len(k) > 3 else "smooth"} if i else {})} for i, k in enumerate(keys)]}
    if shake: c["shake"] = shake
    if roll is not None: c["roll"] = roll
    return c
def OTS(ax, az, tx, tz, back=2.6, side=1.1, h=5.35, th=4.3, fov=38, push=0.12):
    """over the right shoulder of the actor at (ax, az) who faces the point (tx, tz)"""
    dx, dz = tx - ax, tz - az; L = math.hypot(dx, dz); fx, fz = dx / L, dz / L
    rx, rz = -fz, fx                                   # his right (his left is (fz, -fx))
    p0 = (ax - fx * back + rx * side, h, az - fz * back + rz * side)
    return C(p0, (tx, th, tz), fov=fov, push=push)
K = lambda *kv: [{"f": f, "v": v} for f, v in kv]
def black(n): return {"type": "fade", "color": "#000000", "keys": [{"f": 0, "v": 1}, {"f": n, "v": 1}]}
def black_out(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 0}, {"f": f1, "v": 1}]}
def black_in(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 1}, {"f": f1, "v": 0}]}
def WISPS(x, z, keys, n=60, opacity=0.4, **kw): return {"type": "wisps", "pos": [x, z], "count": n, "opacity": opacity, "keys": keys, **kw}
def FOGBANK(centre, box, n=30, size=9, opacity=0.22, color="#8a96a2", drift=0.02, keys=None):
    return {"type": "fogBank", "centre": list(centre), "box": list(box), "count": n, "size": size, "color": color, "opacity": opacity, "drift": drift, **({"keys": keys} if keys else {})}
def LIGHT(pos, color="#ffc890", i=6, d=9): return {"type": "light", "pos": list(pos), "color": color, "intensity": i, "distance": d}
def flick(f0, f1, lo=0.06, hi=0.15, step=5, seed=1):
    """an outline that will not settle: the erase level jitters between lo and hi"""
    out, f, k = [], f0, 0
    while f <= f1:
        h = (math.sin((k + seed) * 12.9898) * 43758.5453) % 1
        out.append({"f": f, "v": round(lo + (hi - lo) * h, 3)}); f += step; k += 1
    return out
AMB = lambda g=-20: {"type": "station_amb", "dur": "shot", "gain": g}
WIND = lambda g=-18: {"type": "wind_low", "dur": "shot", "gain": g}

def begin(cue): CUR.clear(); CUR["cue"] = cue
def N(): c = CUR["cue"]; nx = NEXT.get(c, "none"); return ((fr(nx) if nx is not None else END) - fr(c)) if NEXT and nx != "none" else 90
def S(id, scene, actors, camera, vfx=(), crowds=(), sfx=(), setParams=None, post=None, look=None, blur=False, **kw):
    sc = json.loads(json.dumps(SCENES[scene]))
    sp = sc.pop("setParams", {}) or {}
    if setParams: sp.update(setParams)
    if look: sc["look"] = look
    cue = CUR["cue"]
    s = {"id": id, **({"cueT": cue} if isinstance(cue, float) else {"cue": cue}), **sc, "setParams": sp, "actors": actors, "camera": camera,
         "motionBlur": blur if isinstance(blur, list) else ("auto" if blur else "off"), **kw}
    if post: s["lookOverrides"] = {"post": post}
    if vfx: s["vfx"] = list(vfx)
    if crowds: s["crowds"] = list(crowds)
    if sfx: s["sfx"] = list(sfx)
    shots.append(s)

PANELS = []
def panel(t0, t1, **kw): PANELS.append({"t0": round(t0, 2), "t1": round(t1, 2), **kw})

# ---------------------------------------------------------------- the people
def ARUN(x, z, yaw, face="aCalm", **kw): return A("arun", x, z, yaw, face, **kw)
COMMUTE = lambda n, area, seed=5, walk=0.85, **kw: {"palette": "commute", "count": n, "area": list(area), "walk": walk, "bothWays": True, "facing": 90, "seed": seed, **kw}
def WALKER(ch, x0, z, x1, f0, f1, prop=None, propL=None, face="aCalm"):
    """a commuter who crosses the frame along X between local frames f0 and f1 (hidden outside them)"""
    a = A(ch, x0, z, 90 if x1 > x0 else -90, face, clips=[("walk", AT(0))], path=[{"f": f0, "pos": [x0, z]}, {"f": f1, "pos": [x1, z]}], show=[f0, f1])
    if prop: a["prop"] = prop
    if propL: a["propL"] = propL
    return a

# platform spots
EDGE = (-4.0, 3.0)        # Arun at the platform edge (the yellow strip is at z 3.6..4.5)
ALONE = (-4.0, 2.2)       # Arun, still, as the crowd thins out
GLASS = (36.0, -3.6)      # Arun in front of the waiting-room glass, facing it (yaw 180)
MIRROR = (36.0, -10.4)    # his reflection: mirrored, behind the glass
CORNER = TK([(0, (30, 13.2, 4.6), (-6, 1.0, -3.5))], fov=46)   # the high, static corner shot (under the roof edge)

# ======================================================================= the story
def story():
    PANELS.clear()
    # --- 1. cold open: the empty, foggy platform; he walks toward us and comes apart into fog; the doors slam -------------
    begin(0.001)
    n = N(); g0 = fr(6) - 0
    S("01_open", "fog",
      [ARUN(-16, 1.6, 98, "aEmpty", clips=[("walk", AT(0)), ("rest", AT(g0 - 8))],
            path=[{"f": 0, "pos": [-16, 1.6]}, {"f": g0, "pos": [-7.5, 2.2]}],
            erase=K((0, 0), (fr(1) - 0, 0.02), (fr(6), 0.12), (fr(10) + 6, 0.96), (fr(10) + 14, 1.0)))],
      TK([(0, (5.5, 3.4, 6.5), (-14, 4.4, 0.6)), (n - 1, (4.0, 3.6, 6.0), (-9, 4.2, 1.2), "easeInOutSine")], fov=44),
      setParams={"train": 64, "lights": [-8, 8], "flicker": [-24]},
      vfx=[black_in(0, 20), FOGBANK((-10, 1, 6), (60, 6, 20), 34, 10, 0.2),
           WISPS(-7.5, 2.2, K((0, 0), (fr(5), 0.1), (fr(8), 0.9), (fr(10) + 10, 1), (n, 0.3)), n=70, opacity=0.45)],
      sfx=[WIND(-16), AMB(-30), {"type": "footsteps_wet", "at": 2, "gain": -16}, {"type": "dissolve", "word": 7, "gain": -10},
           {"type": "door_slam", "at": n - 3, "gain": -3}])
    # --- the title over black -----------------------------------------------------------------------------------------------
    begin(5.55)
    n = N()
    S("02_title", "night", [], C((0, 5, 10), (0, 4, 0)), vfx=[black(n)],
      sfx=[{"type": "train_depart", "at": 10, "gain": -16}])
    panel(5.8, 8.3, kind="title", title="UNSEEN")

    # --- 2. the concourse: he stands still while everyone streams past --------------------------------------------------------
    begin(11)          # In this world, you have no real existence of your own.
    n = N()
    S("03_hall", "hall", [ARUN(0, 2, 0, "aEmpty", clips=[("rest", AT(0))])],
      C((1.2, 4.9, 17.0), (0, 4.6, 2), (0.8, 4.9, 15.6), fov=44),
      crowds=[COMMUTE(26, (-34, 6, 34, 11), 5, 0.95, speed=1.3), COMMUTE(40, (-40, -14, 40, -2), 9, 0.9, speed=1.2), COMMUTE(30, (-40, -26, 40, -16), 13, 0.6)],
      blur=[[0, n]], sfx=[AMB(-14), {"type": "chime_station", "at": 20, "gain": -16}])
    begin(22)          # We tell ourselves we have a name... a face... an identity.
    n = N()
    S("04_push", "hall",
      [ARUN(0, 2, 0, "aEmpty", faces=[(30, "aCalm"), (31, "aSad")], clips=[("rest", AT(0))]),
       WALKER("c1", -9, 7.4, 9, 2, 48, prop="briefcase"), WALKER("c3", 9, 8.6, -9, 30, 80),
       WALKER("c5", -9, 7.8, 9, 62, 112, propL="umbrella"), WALKER("c8", 9, 7.2, -9, 92, 140)],
      C((0.5, 4.8, 15.0), (0, 4.45, 2), (0.2, 4.7, 10.5), (0, 4.4, 2), fov=40),
      crowds=[COMMUTE(34, (-40, -14, 40, -2), 9, 0.9, speed=1.2)],
      blur=[[0, n]], sfx=[AMB(-14), {"type": "heartbeat_slow", "word": 30, "gain": -18}])
    begin(33)          # Yet we were never truly in control of it.
    n = N()
    S("05_high", "hall", [ARUN(0, 2, 0, "aEmpty")],
      TK([(0, (14, 21, 20), (0, 0, 1)), (n - 1, (11, 22.5, 16), (0, 0, 1.5), "easeInOutSine")], fov=46),
      crowds=[COMMUTE(110, (-44, -26, 44, 14), 21, 0.9, speed=1.25)],
      sfx=[AMB(-15)])

    # --- 3. the platform at night: the bench, the girl ----------------------------------------------------------------------
    begin(42)          # Every mind paints a different picture of you.
    n = N()
    S("06_walk", "night",
      [ARUN(-14, 2.4, 90, "aCalm", clips=[("walk", AT(0))], path=[{"f": 0, "pos": [-14, 2.4]}, {"f": n - 1, "pos": [-5.5, 2.6]}]),
       A("meera", 2.7, -0.6, 0, "aCalm", clips=[("sit", AT(0))], prop="phone"),
       A("c2", -30, -0.6, 0, "aCalm", clips=[("sit", AT(0))]),
       A("c6", 18, -12.6, 0, "aCalm", clips=[("sit", AT(0))])],
      TK([(0, (-6.5, 4.4, 10.5), (-13, 4.2, 1.0)), (n - 1, (0.5, 4.4, 10.5), (-6, 4.2, 1.2), "linear")], fov=46),
      setParams={"lights": [-24, -8, 8, 24, 40]},
      sfx=[AMB(-18), {"type": "footsteps_wet", "at": 0, "gain": -14}])
    begin(50)          # For some, you're the shelter they found in the dark.
    n = N()
    # every light along the platform dims but the one over him: a small pool of light in the dark
    S("07_shelter", "night",
      [ARUN(-8, 2.0, 20, "aCalm", faces=[(54, "aSmile")], clips=[("headUp", 54)])],
      C((3.5, 2.6, 13.0), (-8, 4.6, 0), (1.5, 2.8, 10.5), (-8, 4.9, 0), fov=50),
      setParams={"lights": [-8], "lit": [-8], "flicker": []}, look="UN_DARK",
      sfx=[AMB(-22), {"type": "tube_buzz", "at": 6, "gain": -22}])
    begin(60)          # For others, you're the mistakes that still sting today.
    n = N()
    S("08_sting", "night",
      [ARUN(-8, 2.0, 20, "aSad", faces=[(64, "aHurt"), (67, "aSad")], clips=[])],
      FACE(-8, 2.0, 35, 0.3, 42, dy=0.15, push=0.12, roll=-8),
      setParams={"lights": [-8], "lit": [-8], "flicker": [-8]}, look="UN_DARK",
      sfx=[AMB(-24), {"type": "tube_buzz", "at": 0, "gain": -12}, {"type": "tube_buzz", "word": 66, "gain": -14}])
    begin(69)          # In her fear, one version of you is written.
    n = N()
    MX, MZ = 6.2, 0.4                                    # she stands at the end of the bench
    AX, AZ = 2.6, 5.0                                    # Arun, facing her (we are over his right shoulder)
    S("09_her_fear", "night",
      [ARUN(AX, AZ, yaw_to(AX, AZ, MX, MZ), "aCalm"),
       A("meera", MX, MZ, yaw_to(MX, MZ, AX, AZ), "aCalm", faces=[(71, "aNervous"), (72, "aFear")], prop="phone",
         clips=[("phoneUp", AT(0)), ("rest", 70), ("dodgeBack", 73)],
         path=[{"word": 73, "pos": [MX, MZ]}, {"word": 77, "pos": [MX + 1.4, MZ - 1.6]}])],
      OTS(AX, AZ, MX, MZ, back=2.4, side=1.35, h=5.3, th=4.2, fov=40),
      setParams={"lights": [-8, 8]},
      sfx=[AMB(-20), {"type": "heartbeat_slow", "word": 71, "gain": -14}])

    # --- 4. the old man under the amber lamp -------------------------------------------------------------------------------
    begin(78)          # In his memories... you're someone else.
    n = N()
    S("10_his_smile", "amber",
      [A("dada", 16, -0.6, 0, "aCalm", faces=[(80, "aSmile")], clips=[("sit", AT(0))], look=[0.01, 0.0])],
      C((16.9, 4.3, 8.4), (16, 3.7, -0.6), (16.6, 4.2, 6.2), (16, 3.75, -0.6), fov=40),
      vfx=[LIGHT((18.5, 4.5, 3.5))],
      sfx=[AMB(-22), {"type": "chime_station", "at": 40, "gain": -24}])
    begin(36.6)        # (the pause after "someone else": Arun, seen from the old man's bench)
    n = N()
    S("11_seen_as", "amber",
      [ARUN(15.0, 6.0, yaw_to(15, 6, 16, -0.6), "aCalm", faces=[(AT(30), "aSad")]),
       A("dada", 16, -0.6, 0, "aSmile", clips=[("sit", AT(0))])],
      C((17.9, 4.0, 0.3), (15.0, 4.4, 6.0), (17.7, 4.05, 0.7), fov=40),
      vfx=[LIGHT((16.5, 5.5, 3.0), i=4)],
      sfx=[AMB(-22)])

    # --- 5. the footbridge, an overcast day: three people, three versions --------------------------------------------------
    begin(84)          # Friends call you strong.
    n = N()
    S("12_friend", "bridge",
      [A("kabir", -6, -2.6, yaw_to(-6, -2.6, 2, 1.0), "aSparkle", faces=[(86, "aGrin")], clips=[("wave", 85)])],
      TK([(0, (4.0, 4.9, 1.6), (-6, 4.4, -2.6)), (n - 1, (0.6, 4.85, 1.0), (-6, 4.4, -2.6), "linear")], fov=42),
      sfx=[WIND(-22), AMB(-30), {"type": "footsteps_wet", "at": 0, "gain": -18}])
    begin(88)          # Strangers watch you with doubt.
    n = N()
    S("13_stranger", "bridge",
      [A("stranger", -14, -3.6, 40, "aGlare", faces=[(90, "aCold")], clips=[("armsCrossed", AT(0))], look=[-0.03, 0]),
       ARUN(-8, 1.2, -90, "aCalm", clips=[("walk", AT(0))], path=[{"f": 0, "pos": [-8, 1.2]}, {"f": n - 1, "pos": [-12.5, 1.2]}], show=[0, 40])],
      C((-9.6, 4.7, 2.6), (-14, 4.3, -3.6), (-10.2, 4.65, 1.6), fov=40),
      sfx=[WIND(-22), AMB(-30)])
    begin(93)          # And the one who used to be closest to you...
    n = N()
    RX, RZ = -34.0, 1.6
    S("14_closest", "bridge",
      [A("riya", RX, RZ, -75, "aSad", clips=[("rest", AT(0))]),
       ARUN(-26, 0.6, -90, "aCalm", clips=[("walk", AT(0)), ("rest", AT(36))], path=[{"f": 0, "pos": [-24, 0.6]}, {"f": 36, "pos": [-28.5, 0.8]}])],
      TK([(0, (-17, 6.2, -3.0), (-31, 3.6, 1.0)), (n - 1, (-19.5, 6.0, -2.4), (-32, 3.8, 1.2), "easeInOutSine")], fov=42),
      sfx=[WIND(-20), AMB(-32)])
    begin(103)         # ...probably sees you as an unfinished question.
    n = N()
    S("15_turned_away", "bridge",
      [A("riya", RX, RZ, -75, "aSad", faces=[(108, "aWorry"), (AT(n - 30), "aSad")], clips=[("headDown", 108)])],
      C((RX - 4.3, 4.75, RZ + 2.2), (RX, 4.45, RZ), (RX - 3.8, 4.72, RZ + 1.9), fov=42),
      sfx=[WIND(-20)])
    begin(110)         # So ask yourself...
    n = N()
    S("16_ask", "bridge",
      [ARUN(-20, 2.8, 0, "aCalm", clips=[("rest", AT(0))])],
      TK([(0, (-11.5, 5.6, 0.5), (-20, 4.0, 3.2)), (n - 1, (-9.0, 6.4, -1.5), (-20, 3.8, 3.2), "easeInOutSine")], fov=44),
      sfx=[WIND(-16), {"type": "train_depart", "at": 10, "gain": -24}])
    begin(119)         # where does the real you survive?
    n = N()
    S("17_survive", "bridge",
      [ARUN(-20, -1.2, 25, "aSad", faces=[(124, "aEmpty")], clips=[("rest", AT(0))])],
      FACE(-20, -1.2, 40, 0.3, 58, dy=0.1, push=0.1),
      sfx=[WIND(-18)])

    # --- 6. the glass: his reflection has no clear face -------------------------------------------------------------------
    begin(125)         # Stand in front of the glass, and look.
    n = N()
    S("18_glass", "night",
      [ARUN(29, 2.2, 135, "aCalm", clips=[("walk", AT(0)), ("rest", AT(n - 20))], path=[{"f": 0, "pos": [29, 2.2]}, {"f": n - 22, "pos": [GLASS[0], GLASS[1]]}]),
       ARUN(MIRROR[0], MIRROR[1], 0, "aSmudge", scale=[-1, 1, 1], erase=K((0, 0.1)), show=[n - 22, n])],
      TK([(0, (22.5, 5.0, 7.0), (31, 4.2, -3.0)), (n - 1, (25.0, 5.0, 5.0), (35, 4.4, -5.0), "easeInOutSine")], fov=46),
      setParams={"kiosk": 0, "lights": [24, 40]},
      sfx=[AMB(-22), {"type": "footsteps_wet", "at": 0, "gain": -16}])
    begin(133)         # There's no clear face inside... just a blurred shape.
    n = N()
    S("19_reflection", "night",
      [ARUN(GLASS[0], GLASS[1], 180, "aCalm"),
       ARUN(MIRROR[0], MIRROR[1], 0, "aSmudge", scale=[-1, 1, 1], erase=flick(0, n, 0.08, 0.14, 7, 3))],
      C((39.0, 5.5, 0.6), (36.2, 4.7, -7.5), (38.0, 5.2, -0.8), (36.0, 4.6, -10.0), fov=36),
      setParams={"kiosk": 0, "lights": [24, 40]},
      sfx=[AMB(-24), {"type": "heartbeat_slow", "word": 140, "gain": -14}])
    begin(142)         # The voice is the same. The breath is the same.
    n = N()
    S("20_breath", "night",
      [ARUN(GLASS[0], GLASS[1], 180, "aSad", faces=[(147, "aCalm")], clips=[("reachForward", 148)])],
      C((36.8, 4.8, -6.7), (36, 4.3, -3.6), (36.7, 4.78, -6.45), fov=62),
      setParams={"kiosk": 0, "lights": [24, 40]},
      sfx=[AMB(-26)])
    # --- 7. the platform edge in the fog: low angle, wind only, his outline will not settle -----------------------------------
    begin(152)         # Yet the moment no one is watching... even that shape loses its weight.
    n = N()
    S("21_edge", "fog",
      [ARUN(EDGE[0], EDGE[1], 8, "aEmpty", erase=flick(0, n, 0.05, 0.16, 5, 7))],
      TK([(0, (-2.6, 0.9, 7.6), (-4, 2.4, 3.0)), (n - 1, (-2.9, 1.1, 7.4), (-4, 5.6, 2.6), "easeInOutSine")], fov=52),
      vfx=[FOGBANK((-4, 1, 6), (50, 7, 18), 34, 9, 0.24), WISPS(EDGE[0], EDGE[1], K((0, 0.15), (n, 0.35)), n=40, opacity=0.3)],
      sfx=[WIND(-10)])

    # --- 8. the crowd thins out (jump cuts, one high static corner) ------------------------------------------------------
    for i, (cue, cnt, sd, tr) in enumerate([(165, 80, 31, "stand"), (169, 40, 31, "stand"), (172, 16, 31, "go"), (178, 5, 31, "gone")]):
        begin(cue)
        n = N()
        sp = {"lights": [-24, -8, 8, 24, 40]}
        if tr == "stand": sp["train"] = 40
        if tr == "go": sp.update(train=40, trainMove=[{"f": 0, "v": 40}, {"f": 20, "v": 42}, {"f": n, "v": 140}])
        e0 = 0.08 + 0.03 * i
        S(f"{22 + i}_thin{i + 1}", "night", [ARUN(*ALONE, 10, "aEmpty", erase=K((0, e0), (n, e0 + 0.03)))], CORNER,
          crowds=[COMMUTE(cnt, (-36, -11, 26, -4.2), sd, 0.75, speed=1.0), COMMUTE(max(1, cnt // 6), (-36, 3.9, 26, 4.8), sd + 4, 1.0, speed=1.0)], setParams=sp,
          sfx=[AMB(-16 - 3 * i)] + ([{"type": "chime_station", "at": 4, "gain": -18}] if i == 0 else []) +
              ([{"type": "train_depart", "at": 0, "gain": -12}] if tr == "go" else []))
    begin(183)         # The platform goes quiet.
    n = N()
    S("26_quiet", "night",
      [ARUN(*ALONE, 10, "aEmpty", erase=K((0, 0.18), (n, 0.24))),
       WALKER("c8", -30, -1.0, 34, 0, n - 10)],
      CORNER, setParams={"lights": [-24, -8, 8, 24, 40], "flicker": [24]},
      sfx=[AMB(-30), {"type": "footsteps_wet", "at": 6, "gain": -20}, {"type": "tube_buzz", "at": 50, "gain": -22}])

    # --- 9. the edges go; the last line; the dissolve to black ----------------------------------------------------------------
    begin(187)         # And as the gazes pull away, your edges start to erase.
    n = N()
    e1 = LF(193)
    S("27_edges", "night",
      [ARUN(*ALONE, 10, "aEmpty", faces=[(197, "aSad")], erase=K((0, 0.24), (e1, 0.28), (n, 0.42)))],
      FACE(ALONE[0], ALONE[1], 18, 0.22, 42, dy=-0.2, push=0.1),
      vfx=[WISPS(*ALONE, K((0, 0.1), (e1, 0.2), (n, 0.7)), n=60, opacity=0.4)],
      setParams={"lights": [-8], "lit": [-8, 0], "flicker": [8]},
      sfx=[AMB(-30), WIND(-24), {"type": "dissolve", "word": 194, "gain": -14}])
    begin(198)         # Because you aren't the hero, or the villain, of any story.
    n = N()
    S("28_no_story", "night",
      [ARUN(*ALONE, 10, "aEmpty", erase=K((0, 0.42), (n, 0.46)))],
      TK([(0, (-3.0, 4.4, 9.0), (-4, 4.2, 2.4)), (n - 1, (8.0, 8.5, 28.0), (-4, 3.4, 0.0), "easeInOutSine")], fov=46),
      vfx=[WISPS(*ALONE, K((0, 0.6), (n, 0.7)), n=60, opacity=0.4)],
      setParams={"lights": [-8], "lit": [-8, 0], "flicker": [8]},
      sfx=[WIND(-20), AMB(-34)])
    begin(209)         # You are their thought.
    n = N()
    S("29_thought", "night",
      [ARUN(*ALONE, 10, "aEmpty", faces=[(AT(n - 16), "aClosed")], erase=K((0, 0.44), (n, 0.47)))],
      FACE(ALONE[0], ALONE[1], 8, 0.3, 40, dy=-0.1, push=0.08),
      vfx=[WISPS(*ALONE, K((0, 0.7), (n, 0.8)), n=60, opacity=0.42)],
      setParams={"lights": [-8], "lit": [-8, 0]},
      sfx=[WIND(-22), {"type": "heartbeat_slow", "at": 4, "gain": -12}])
    begin(213)         # And when everyone stops thinking about you... you don't exist at all.
    n = N()
    k0, k1 = LF(219), LF(224) + 12
    S("30_gone", "fog",
      [ARUN(EDGE[0], EDGE[1], 8, "aClosed", erase=K((0, 0.47), (k0, 0.56), (k1, 1.0)))],
      TK([(0, (-1.0, 3.6, 13.5), (-4, 4.0, 2.6)), (n - 1, (-0.4, 4.2, 17.0), (-4, 3.8, 2.6), "easeInOutSine")], fov=44),
      vfx=[FOGBANK((-4, 1, 6), (50, 7, 18), 34, 9, 0.24), WISPS(EDGE[0], EDGE[1], K((0, 0.6), (k0, 0.9), (k1, 1), (k1 + 30, 0)), n=80, opacity=0.45),
           black_out(k1 + 40, k1 + 64)],
      setParams={"lights": [-8], "flicker": [8]},
      sfx=[WIND(-14), {"type": "dissolve", "word": 219, "gain": -8}, {"type": "lock_click", "at": k1 + 82, "gain": 4}])

# two passes: the first finds every shot's cue, the second knows where each shot ends
story(); CUES[:] = [s.get("cue", s.get("cueT")) for s in shots]; NEXT.update({c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}); shots.clear()
story()
for s in shots:
    s["actors"] = [{k: v for k, v in a.items() if v is not None} for a in s["actors"]]
story_json = {"audio": "audio/unseen.wav", "width": 1080, "height": 1920, "names": ["Arun"], "sfx": [], "endHoldFrames": HOLD, "shots": shots, "panels": PANELS,
              "captionLeadBlank": True, "blankGaps": 1.0}
json.dump(story_json, open(os.path.join(HERE, "story.json"), "w"), indent=1)
lens = [(s["id"], ((fr(NEXT[c]) if NEXT[c] is not None else END) - fr(c)) / 30) for s in shots for c in [s.get("cue", s.get("cueT"))]]
print(f"{len(shots)} shots, {len(PANELS)} panels, {END} frames ({END / 30:.2f} s); shortest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: x[1])[:6]) +
      "; longest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: -x[1])[:5]))
