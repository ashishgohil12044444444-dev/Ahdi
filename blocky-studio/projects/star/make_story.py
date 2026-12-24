"""Writes story.json for "The Star" (9:16, 1080x1920). usage: python3 projects/star/make_story.py (from the studio folder)
Layout facts mirror src/engine/sets/starSets.ts:
  starArena  octagon floor radius 34 (top y 0). Match ring centre (0, 2), radius 9. Jump pads (-7, 6), (7, -2).
             The giant Star on its pedestal at z -18, star centre y 16.8; steps up the front at z -10.4, -12.5, -14.6 (tops y 1, 2, 3).
             Spawn arch at z 21 (beam y 12.4, signs both sides), spawn pad (0, 15). Leaderboard at (-21, -5), screen centre y 9.4,
             12 wide, facing the point (0, 4). Shops at x 23 (z -1.5, 7.5). Floating crates over the ring.
  gamerRoom  room x -10..10, z -8..8, ceiling 10. Desk top y 3.15, front edge z -4.94. Main monitor centre (0, 5.6, -7.3), screen
             5.1 x 2.87 at z -7.17. Chat monitor (4.7, 5.5, -6.9). Desk lamp bulb (-3.0, 5.65, -6.25). PC tower (7.4, -6.6). Bed under
             the window on the left wall (x -7.2, z -1.7..6.6). Door ajar on the right wall (x 9.85, z -1..2.8) onto a dark hall.
             Gaming chair at chair.pos, seat top y 2.26: a seated actor stands at y 0.75.
Yaw 0 faces +Z; yaw = atan2(dx, dz) in degrees. An avatar's left (L) is +X when it faces +Z."""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
CAST = json.load(open(os.path.join(HERE, "cast.json"), encoding="utf-8"))
def tsec(c): return c if isinstance(c, float) else W[c]["t"]
fr = lambda c: round(tsec(c) * 30)
HOLD = 140
END = round(WJ["speech_end"] * 30) + HOLD
shots, CUR, CUES, NEXT = [], {}, [], {}

SH = lambda f, e: {"focus": list(f), "extent": e}
GAME = {"cast": [CAST["me"], CAST["blaze"]], "pos": [[0, 4, 200], [3, 0, 170]]}
ROOM = dict(seed=6, chair={"pos": [0, -3.2], "yaw": 180}, game=GAME)
SCENES = {
    "arena": dict(set="starArena", look="STAR_DAY", shadow=SH((0, 0, 0), 30)),
    "room":  dict(set="gamerRoom", look="STAR_ROOM", setParams=ROOM, shadow=SH((0, 0, -3), 12)),
    "red":   dict(set="gamerRoom", look="STAR_ROOM_RED", setParams=ROOM, shadow=SH((0, 0, -3), 12)),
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
HELD = lambda clip: (clip, AT(-10))
def C(p0, t0, p1=None, t1=None, fov=50, shake=None, ease="smooth", push=0.06):
    if p1 is None: p1 = [p0[i] + (t0[i] - p0[i]) * push for i in range(3)]
    c = {"fov": fov, "keys": [{"u": 0, "pos": list(p0), "target": list(t0)}, {"u": 1, "pos": list(p1), "target": list(t1 or t0), "ease": ease}]}
    if shake: c["shake"] = shake
    return c
def FACE(x, z, frm, frac=0.2, fov=40, y=0.0, dy=0.0, lift=-0.3, push=0.05, s=1.0, **kw):
    """a close shot of the actor standing at (x, z) with feet at y: the camera sits in direction frm (degrees, 0 = +Z) from them,
    far enough that their head is frac of the frame height"""
    hy = y + 4.56 * s; th = math.tan(math.radians(fov / 2))
    d = 1.2 * s / (2 * frac * th); a = math.radians(frm)
    return C([x + math.sin(a) * d, hy + dy, z + math.cos(a) * d], [x, hy + lift * s, z], fov=fov, push=push, **kw)
def TK(keys, fov=50, shake=None):
    c = {"fov": fov, "keys": [{"f": k[0], "pos": list(k[1]), "target": list(k[2]), **({"ease": k[3] if len(k) > 3 else "smooth"} if i else {})} for i, k in enumerate(keys)]}
    if shake: c["shake"] = shake
    return c
IMPACT = lambda f=0, a=0.6: [{"f0": f, "f1": f + 10, "ampDeg": [a, a], "mode": "alt", "decay": 0.72}]
RUMBLE = lambda f=0, n=30, a=0.4: [{"f0": f, "f1": f + n, "ampDeg": [0.05, a], "mode": "alt", "bursts": 2}]
def FLASH(f, color="#ffffff", peak=0.85, n=6): return {"type": "fade", "color": color, "keys": [{"f": max(0, f - 1), "v": 0}, {"f": f, "v": peak}, {"f": f + n, "v": 0}]}
def BURST(pos, f, size=3.0, kind="radial", color="#ffffff", life=9): return {"type": "burst", "pos": list(pos), "start": f, "size": size, "kind": kind, "color": color, "life": life}
def GLINT(pos, f, color="#ff3040", size=1.0, gap=0.5, life=14, single=False): return {"type": "glint", "pos": list(pos), "start": f, "color": color, "size": size, "gap": gap, "life": life, **({"single": True} if single else {})}
def RING(pos, f, size=6, color="#ffd860", life=18): return {"type": "shockRing", "pos": list(pos), "start": f, "size": size, "color": color, "life": life}
def MOTES(centre, box, n=120, hot="#fff0c0", cool="#ffb850", size=0.07, rise=1.0, gain=1.3, wind=(0.3, 0.1)):
    return {"type": "embers", "count": n, "centre": list(centre), "box": list(box), "hot": hot, "cool": cool, "size": size, "rise": rise, "gain": gain, "wind": list(wind)}
def LIGHT(pos, color="#ff2030", i=20, d=10, keys=None): return {"type": "light", "pos": list(pos), "color": color, "intensity": i, "distance": d, **({"keys": keys} if keys else {})}
def thing(kind, keys, **kw): return {"type": "thing", "kind": kind, "keys": keys, **kw}
def black_out(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 0}, {"f": f1, "v": 1}]}
def black_in(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 1}, {"f": f1, "v": 0}]}
def tint(color, keys): return {"type": "fade", "color": color, "keys": [{"f": f, "v": v} for f, v in keys]}
def red_pulse(n, period=24, peak=0.16): return {"type": "fade", "color": "#ff1830", "keys": [{"f": k, "v": (peak if (k // (period // 2)) % 2 else 0)} for k in range(0, n + period, period // 2)]}
def STAR(pos=None, path=None, size=0.42, **kw):
    """his Star: the small gold star that floats at his shoulder"""
    return {"type": "starItem", **({"pos": list(pos)} if pos else {"path": path}), "size": size, **kw}
K = lambda *kv: [{"f": f, "v": v} for f, v in kv]
ARENA_AMB = lambda g=-20: {"type": "crowd_murmur", "dur": "shot", "gain": g}
WIND = lambda g=-24: {"type": "wind_high", "dur": "shot", "gain": g}
HUM = lambda g=-20: {"type": "cosmic_hum", "dur": "shot", "gain": g}
DRONE = lambda g=-14: {"type": "void_drone", "dur": "shot", "gain": g}

def begin(cue): CUR.clear(); CUR["cue"] = cue
TEND = W[94]["t"]                                  # "...zero point zero one": the countdown reaches 0.01 here
def TIMER(end=TEND, floor=0.01):
    """keys (every 6 frames, so the count runs evenly) for a countdown that reaches floor at time end"""
    c0, n = fr(CUR["cue"]), N()
    return [{"f": f, "v": round(max(floor, end - (c0 + f) / 30 + floor), 3)} for f in list(range(0, n, 6)) + [n]]
def N(): c = CUR["cue"]; nx = NEXT.get(c, "none"); return ((fr(nx) if nx is not None else END) - fr(c)) if NEXT and nx != "none" else 90
def S(id, scene, actors, camera, vfx=(), crowds=(), sfx=(), setParams=None, post=None, look=None, blur=False, **kw):
    sc = json.loads(json.dumps(SCENES[scene]))
    sp = sc.pop("setParams", {}) or {}
    if setParams: sp.update(setParams)
    if look: sc["look"] = look
    cue = CUR["cue"]
    s = {"id": id, **({"cueT": cue} if isinstance(cue, float) else {"cue": cue}), **sc, "setParams": sp, "actors": actors, "camera": camera, "motionBlur": "auto" if blur else "off", **kw}
    if post: s["lookOverrides"] = {"post": post}
    if vfx: s["vfx"] = list(vfx)
    if crowds: s["crowds"] = list(crowds)
    if sfx: s["sfx"] = list(sfx)
    shots.append(s)

PANELS = []
def panel(t0, t1, **kw): PANELS.append({"t0": round(t0, 2), "t1": round(t1, 2), **kw})
def te(n, pad=0.0): return W[n]["end"] + pad
def ts(n, pad=0.0): return W[n]["t"] + pad

# ---------------------------------------------------------------- the players
def ME(x, z, yaw, face="aCalm", room=False, **kw): return A("meRoom" if room else "me", x, z, yaw, face, **kw)
def RIV(ch, x, z, yaw, face="aCalm", **kw): return A(ch, x, z, yaw, face, **kw)
PLAYERS = lambda n=40, mood="calm", **kw: [
    {"palette": "city", "count": n, "area": [-22, -8, 22, 12], "walk": 0.45, "bothWays": True, "facing": 90, "mood": mood, "seed": 5, **kw}]
LOOKERS = lambda n=34, mood="cheer", area=(-14, -7, 14, 3), **kw: [
    {"palette": "city", "count": n, "area": list(area), "facing": 180, "mood": mood, "cheer": 0.35, "seed": 11, **kw}]
# the dodgeball match: NovaKid at NK facing the Star end, Blaze at BZ throwing back at him
NK, BZ, VT = (0.0, 6.0), (0.4, -3.4), (-1.2, -3.0)
NK_STAR = (-1.65, 5.9, 6.25)                         # his Star at his left shoulder (he faces -Z, so his left is -X)
SEAT = (0.0, -3.35)                                  # NovaKid in the gaming chair
STAND = (-0.9, -4.1)                                 # NovaKid on his feet at the desk, the chair pushed back behind him
CHAIR_BACK = [0.4, -1.2]
NKYAW = -70                                          # standing, he has turned from the desk toward the bed
CHAIR_FACE = round(math.degrees(math.atan2(STAND[0] - CHAIR_BACK[0], STAND[1] - CHAIR_BACK[1])))   # the chair, turned to face him
THROW1, THROW2 = fr(27) / 30 + 13 / 30, fr(34) / 30 + 12 / 30   # when Blaze lets go of the ball (08_dodge), and when NovaKid does (10_win)

# ======================================================================= the story
def story():
    PANELS.clear()
    # --- cold open: the giant Star, the server -------------------------------------------------------------------------
    begin(0.001)  # (not 0.0: that would share a dict key with word 0)
    n = N()
    S("01_star", "arena", [],
      TK([(0, (6.0, 9.0, 8.0), (0, 16.0, -18)), (n - 1, (2.5, 12.5, 3.0), (0, 16.6, -18), "easeInOutSine")], fov=52),
      vfx=[black_in(0, 14), MOTES((0, 15, -14), (16, 10, 8), 140), GLINT((2.6, 19.4, -16.6), 30, "#fff2b0", 1.4, 0.4, 18, True)],
      crowds=LOOKERS(40, "cheer", (-12, -9, 12, 2)), sfx=[WIND(-22), ARENA_AMB(-24), {"type": "chime_gold", "at": 4, "gain": -10}, {"type": "riser", "at": 20, "gain": -16}])
    panel(0.35, 2.4, tone="gold", title="THE STAR", lines=["It sees the future.", "Ten seconds late."], typeEndT=1.6, pos="top", width=0.82)
    begin(2.5)
    n = N()
    S("02_spawn", "arena", [ME(0, 15.5, 180, "aHappy", path=[{"u": 0, "pos": [0, 15.5]}, {"u": 1, "pos": [0, 11.8]}], clips=[("walk", AT(0))])],
      TK([(0, (0.8, 9.5, 38.0), (0, 8.0, 4)), (n - 1, (1.2, 5.6, 22.5), (0, 6.0, 4), "easeInOutSine")], fov=56),
      crowds=PLAYERS(42), vfx=[RING((0, 0.4, 15.5), 4, 5, "#5fd4ff", 16)],
      sfx=[ARENA_AMB(-18), {"type": "whoosh_air", "at": 0, "gain": -12}, {"type": "sys_blip", "at": 6, "gain": -16}])

    # --- L01 Everyone in this server wants to be the Star in This World ------------------------------------------------
    begin(0)
    n = N()
    S("03_everyone", "arena", [RIV("blaze", -2.6, -1.0, 175, clips=[("pointUp", 3)]), RIV("pixel", 2.8, -1.8, 190, clips=[HELD("headUp")])],
      TK([(0, (3.2, 6.6, 11.0), (0, 12.5, -18)), (n - 1, (2.4, 7.4, 9.0), (0, 13.6, -18), "easeInOutSine")], fov=60),
      crowds=LOOKERS(44, "cheer"), vfx=[MOTES((0, 12, -14), (16, 10, 8), 120)],
      sfx=[ARENA_AMB(-16), {"type": "crowd_cheer", "word": 8, "gain": -18}])
    begin(8)
    n = N()
    R4 = [RIV("blaze", -0.4, -3.0, 178, "aGrin", clips=[HELD("headUp")]), RIV("volt", 1.1, -3.2, 186, "aSparkle", clips=[HELD("handsHips"), HELD("headUp")]),
          RIV("pixel", -1.6, -5.4, 172, "aSparkle", clips=[HELD("headUp")]), RIV("rook", 1.7, -5.6, 190, "aHappy", clips=[HELD("headUp")])]
    S("04_rivals", "arena", R4,
      TK([(0, (-1.6, 3.8, -11.6), (-0.4, 4.9, -3.6)), (n - 1, (1.8, 3.8, -11.8), (0.8, 5.0, -3.8), "easeInOutSine")], fov=58),
      sfx=[ARENA_AMB(-20)])
    # NAMES over the rivals come from their own tags? none: the chat monitor names them later.

    # --- L02 I just got one that predicts the future... ten seconds late ------------------------------------------------
    begin(12)
    n = N(); k = LF(14)
    S("05_gotone", "arena", [ME(0, 9, 0, "aCalm", faces=[(15, "aSparkle")], clips=[(("liftSlight"), 15)])],
      C((1.4, 4.9, 15.2), (0.4, 4.7, 9), (1.3, 4.9, 14.4), (0.4, 4.7, 9), fov=46),
      vfx=[STAR((1.75, 5.9, 9.3), size=0.42, show=K((k - 1, 0), (k, 1)), timer=10), BURST((1.75, 5.9, 9.3), k, 2.2, "radial", "#fff2a0", 10),
           GLINT((1.75, 6.3, 9.4), k + 2, "#fff6c0", 0.8, 0.2, 12, True)],
      crowds=PLAYERS(30, seed=7, area=[-22, -8, 22, 4]), sfx=[ARENA_AMB(-22), {"type": "pop", "at": k, "gain": -8}, {"type": "chime_gold", "at": k + 1, "gain": -12}])
    begin(20)
    n = N()
    S("06_tenlate", "arena", [ME(0, 9, 0, "aSparkle", faces=[(22, "aGrin")], clips=[HELD("liftSlight")])],
      C((3.0, 5.8, 14.5), (0.9, 5.4, 9.1), (2.7, 5.75, 13.8), (0.9, 5.4, 9.1), fov=40),
      vfx=[STAR((1.75, 5.9, 9.3), size=0.42, timer=K((0, 10.0), (n, 10.0 - n / 30)))],
      crowds=PLAYERS(30, seed=7, area=[-22, -8, 22, 4]), sfx=[ARENA_AMB(-24), {"type": "clock_tick", "at": 0, "gain": -14}, {"type": "clock_tick", "at": 30, "gain": -14}, {"type": "clock_tick", "at": 60, "gain": -14}])

    # --- L03 A slight tilt... meant a dodge -----------------------------------------------------------------------------
    begin(23)
    n = N()
    S("07_tilt", "arena", [ME(*NK, 180, "aSmirk"), RIV("blaze", *BZ, 0, "aGrin", prop="dodgeball", clips=[HELD("liftSlight")])],
      C((-2.6, 7.2, 9.6), (-0.3, 5.0, 0.0), (-2.5, 7.1, 9.2), (-0.3, 5.0, 0.0), fov=42),
      vfx=[STAR(NK_STAR, size=0.42, tilt=K((4, 0), (14, -28)), timer=TIMER(THROW1, 0.0))],
      crowds=LOOKERS(26, "calm", (-14, -12, 14, -7)), sfx=[ARENA_AMB(-22), {"type": "sys_blip", "at": 8, "gain": -12}])
    begin(27)
    n = N(); rel = 13; hit = rel + 9
    ball = [{"f": 0, "pos": [-0.2, -100, 0]}, {"f": rel, "pos": [BZ[0] - 0.9, 6.8, BZ[1] + 0.8]}, {"f": hit, "pos": [0.1, 5.6, NK[1]], "ease": "linear"},
            {"f": hit + 9, "pos": [-0.3, 4.4, NK[1] + 10], "ease": "linear"}]
    S("08_dodge", "arena", [ME(*NK, 180, "aSmirk", faces=[(AT(rel + 3), "aGrin")], clips=[("duck", AT(rel - 2))]),
                            RIV("blaze", *BZ, 0, "aGrin", faces=[(AT(hit + 4), "aShock")], prop="dodgeball", propLen=K((rel - 1, 1), (rel, 0)), clips=[("throwOver", AT(0)), ("rest", AT(22))])],
      C((5.2, 4.6, 12.6), (0.2, 4.0, 1.4), (4.6, 4.4, 12.0), (0.2, 4.0, 1.4), fov=48, shake=IMPACT(hit, 0.3)),
      vfx=[thing("dodgeball", ball, show=[rel, hit + 10]), STAR((-1.65, 5.2, 6.25), size=0.42, tilt=-28, timer=TIMER(THROW1, 0.0)), {"type": "speedLines", "opacity": 0.4, "keys": [{"f": rel, "v": 0}, {"f": rel + 1, "v": 1}, {"f": hit + 6, "v": 1}, {"f": hit + 10, "v": 0}]}],
      crowds=LOOKERS(26, "shocked", (-14, -12, 14, -7)),
      sfx=[ARENA_AMB(-20), {"type": "swing", "at": rel - 2, "gain": -8}, {"type": "whoosh_quick", "at": hit - 3, "gain": -4}, {"type": "crowd_cheer", "at": hit + 8, "gain": -16}], blur=True)

    # --- L04 A flash of light... meant a win ------------------------------------------------------------------------------
    begin(29)
    n = N(); k = LF(30) + 3
    S("09_flash", "arena", [ME(*NK, 180, "aSmirk", prop="dodgeball", clips=[HELD("liftSlight")])],
      C((-3.0, 6.3, 8.6), (-1.6, 5.9, 6.2), (-2.8, 6.25, 8.2), (-1.6, 5.9, 6.2), fov=36),
      vfx=[STAR(NK_STAR, size=0.42, flash=[k], timer=TIMER(THROW2, 0.0)), FLASH(k, "#fff6d0", 0.55, 8), GLINT((-1.65, 6.2, 6.4), k, "#ffffff", 1.6, 0.0, 14, True)],
      sfx=[ARENA_AMB(-22), {"type": "glint_ting", "at": k, "gain": -6}])
    begin(34)
    n = N(); rel = 12; hit = rel + 8
    ball = [{"f": 0, "pos": [0, -100, 0]}, {"f": rel, "pos": [NK[0] + 0.9, 6.6, NK[1] - 0.8]}, {"f": hit, "pos": [VT[0] + 0.1, 4.0, VT[1] + 0.4], "ease": "linear"},
            {"f": hit + 6, "pos": [VT[0] + 1.6, 5.6, VT[1] + 3.0], "ease": "out"}, {"f": hit + 14, "pos": [VT[0] + 2.8, 0.62, VT[1] + 5.2], "ease": "in"}, {"f": hit + 40, "pos": [VT[0] + 4.0, 0.62, VT[1] + 7.0], "ease": "out"}]
    S("10_win", "arena", [ME(*NK, 180, "aSmirk", faces=[(AT(hit + 6), "aTriumph")], prop="dodgeball", propLen=K((rel - 1, 1), (rel, 0)),
                             clips=[("throwOver", AT(0)), ("rest", AT(22)), ("cheerLoop", AT(hit + 8))]),
                          RIV("volt", *VT, 0, "aShock", faces=[(AT(hit), "aHurt")], clips=[("hitBack", AT(hit))])],
      C((2.5, 4.4, -11.0), (-2.4, 4.8, 6.0), (2.4, 4.5, -10.4), (-2.4, 4.9, 6.0), fov=50, shake=IMPACT(hit, 0.45)),
      vfx=[thing("dodgeball", ball, show=[rel, 999]), BURST((VT[0], 4.4, VT[1]), hit, 3.2, "radial", "#ffffff", 9),
           RING((0, 0.3, 6.0), hit + 8, 5, "#ffd34a", 18), STAR((-1.65, 6.2, 6.25), size=0.42, flash=[hit + 8]), MOTES((0, 6, 3), (10, 5, 8), 120)],
      crowds=[{"palette": "city", "count": 30, "area": [-14, 9.5, 14, 15], "facing": 180, "mood": "cheer", "cheer": 0.5, "seed": 12}],
      sfx=[ARENA_AMB(-20), {"type": "swing", "at": rel - 2, "gain": -8}, {"type": "punch", "at": hit, "gain": -6}, {"type": "crowd_cheer", "at": hit + 4, "gain": -8}, {"type": "gold_burst", "at": hit + 8, "gain": -12}], blur=True)
    panel(ts(34) + (hit + 10) / 30, ts(36) - 0.1, tone="gold", title="VICTORY", lines=["NovaKid wins the round", "+150 \u2605"], typeEnd=None, pos="low", width=0.74)

    # --- L05 For a week, I was untouchable --------------------------------------------------------------------------------
    begin(36)
    n = N(); k = 14
    S("11_week", "arena", [],
      C((-0.6, 8.2, 4.4), (-21, 9.6, -5), (-1.6, 8.4, 4.0), (-21, 9.6, -5), fov=54),
      setParams={"leader": K((k - 1, 0), (k, 1))},
      vfx=[FLASH(k, "#fff2c0", 0.45, 6), BURST((-16.0, 12.2, -3.0), k, 4.0, "radial", "#ffd34a", 10), GLINT((-21 + 0.92 * 0.6, 14.4, -5 + 0.39 * 0.6), k + 4, "#fff2b0", 1.4, 0.3, 14, True)],
      sfx=[ARENA_AMB(-24), {"type": "card_flip", "at": k - 2, "gain": -8}, {"type": "money", "at": k, "gain": -10}, {"type": "chime_gold", "at": k + 2, "gain": -10}])
    begin(41)
    n = N()
    TOP = (0.0, -12.5)
    S("12_untouchable", "arena", [ME(*TOP, 0, "aTriumph", y=2.0, clips=[HELD("heroStand")])],
      TK([(0, (1.4, 3.6, -4.4), (0, 8.2, -13)), (n - 1, (1.0, 3.8, -5.2), (0, 8.6, -13), "easeInOutSine")], fov=58),
      vfx=[STAR((1.6, 7.0, -12.3), size=0.42), MOTES((0, 8, -12), (12, 8, 6), 160), RING((0, 2.2, -12.5), 0, 6, "#ffd34a", 20)],
      crowds=[{"palette": "city", "count": 14, "area": [-10, -10.5, -4.6, -7.6], "facing": 160, "mood": "cheer", "cheer": 0.6, "seed": 13},
              {"palette": "city", "count": 14, "area": [4.6, -10.5, 10, -7.6], "facing": 200, "mood": "cheer", "cheer": 0.6, "seed": 14}],
      sfx=[{"type": "crowd_cheer", "at": 0, "gain": -10}, ARENA_AMB(-18)])

    # --- night: from the game on his monitor back out into his room -----------------------------------------------------
    begin(23.6)
    n = N()
    S("13_night", "room", [ME(*SEAT, 180, "aHappy", room=True, y=0.75, clips=[HELD("sitDesk")], faces=[(42, "aCalm")])],
      TK([(0, (0.0, 5.7, -5.3), (0, 5.6, -7.3)), (round(n * 0.3), (0.8, 7.7, -4.7), (0, 5.4, -6.9)), (round(n * 0.6), (2.6, 8.5, -1.6), (0, 5.0, -5.8)),
          (n - 1, (5.2, 8.2, 5.6), (-0.4, 4.4, -4.2), "easeInOutSine")], fov=48),
      setParams={"timer": TIMER()},
      vfx=[FLASH(0, "#ffffff", 0.5, 8)],
      sfx=[{"type": "transition", "at": 0, "gain": -10}, {"type": "cricket", "dur": "shot", "gain": -26}, {"type": "clock_tick", "at": 40, "gain": -18}, {"type": "clock_tick", "at": 70, "gain": -18}])

    # --- L06 Tonight... the signal changed ---------------------------------------------------------------------------------
    begin(43)
    n = N()
    S("14_signal", "room", [],
      C((0.6, 5.8, -3.6), (0, 5.6, -7.3), (0.5, 5.75, -4.2), (0, 5.6, -7.3), fov=50),
      setParams={"timer": TIMER(), "glitch": K((0, 0), (LF(45) - 4, 0.0), (LF(45), 0.9), (LF(45) + 5, 0.15), (LF(45) + 12, 0.7), (LF(45) + 16, 0.2), (n, 0.3)),
                 "tilt": K((0, 0), (LF(45), 0), (LF(45) + 6, 50), (n, -30))},
      vfx=[FLASH(LF(45), "#9ad8ff", 0.25, 4)],
      sfx=[{"type": "sys_glitch", "word": 45, "gain": -8}, {"type": "cricket", "dur": "shot", "gain": -28}])
    begin(28.9)
    n = N()
    S("15_confused", "room", [ME(*SEAT, 180, "aConfused", room=True, y=0.75, clips=[HELD("sit")], faces=[(47, "aWorry")])],
      FACE(*SEAT, 180, 0.4, 46, y=0.75, dy=0.1),
      setParams={"timer": TIMER(), "glitch": K((0, 0.3), (n, 0.5)), "screenGlow": K(*[(f, 1.0 if (f // 5) % 3 else 0.45) for f in range(0, n + 5, 5)])},
      sfx=[{"type": "sys_glitch", "at": 10, "gain": -14}, {"type": "sys_glitch", "word": 47, "gain": -10}, {"type": "cricket", "dur": "shot", "gain": -30}])

    # --- L07 ...and started showing my room --------------------------------------------------------------------------------
    begin(30.9)
    n = N(); k = LF(52)
    S("16_room", "room", [ME(*SEAT, 180, "aWorry", room=True, y=0.75, clips=[HELD("sitDesk")])],
      C((2.2, 7.0, -2.6), (0, 5.6, -7.3), (1.9, 6.8, -3.2), (0, 5.6, -7.3), fov=46),
      setParams={"screen": K((0, 0), (k - 1, 0), (k, 1)), "glitch": K((0, 0.6), (k - 2, 0.9), (k + 4, 0.2), (k + 10, 0)), "timer": TIMER()},
      sfx=[{"type": "sys_glitch", "at": 0, "gain": -10}, {"type": "sys_error", "at": k, "gain": -12}, {"type": "camera_shutter", "at": k + 4, "gain": -16}])
    begin(32.9)
    n = N()
    S("17_shock", "room", [ME(*SEAT, 180, "aShock", room=True, y=0.75, clips=[HELD("sit")], faces=[(AT(16), "aFear")])],
      FACE(*SEAT, 172, 0.4, 46, y=0.75, dy=0.15, push=0.1),
      setParams={"screen": 1, "screenGlow": 1.15, "timer": TIMER()},
      sfx=[{"type": "heartbeat", "at": 2, "gain": -8}])

    # --- L08 The Star turned blood red... and one line burned across my screen ----------------------------------------------
    begin(34.3)
    n = N(); k = LF(60)
    S("18_red", "room", [],
      C((0.9, 6.0, -3.0), (0, 5.6, -7.3), (0.6, 5.8, -3.8), (0, 5.6, -7.3), fov=52),
      setParams={"screen": K((0, 1), (k - 1, 1), (k, 2)), "glitch": K((0, 0), (k - 6, 0.0), (k - 1, 1.0), (k + 6, 0.1)), "ledRed": K((k, 0), (k + 8, 1)), "timer": TIMER()},
      vfx=[FLASH(k, "#ff2030", 0.55, 8)],
      sfx=[{"type": "sys_error", "at": k - 2, "gain": -8}, {"type": "boom_low", "at": k, "gain": -6}, {"type": "alarm_pulse", "at": k + 6, "gain": -20}])
    begin(35.9)
    n = N(); b0, b1 = fr(36.4) - fr(35.9), fr(42.1) - fr(35.9)
    BURN = K((b0, 0), (b1, 1))
    S("19_burn", "red", [ME(*SEAT, 180, "aFear", room=True, y=0.75, clips=[HELD("sitDesk")])],
      C((4.2, 7.6, 2.8), (0, 5.2, -6.6), (3.6, 7.3, 1.6), (0, 5.2, -6.6), fov=48),
      setParams={"screen": 2, "ledRed": 1, "burn": BURN, "timer": TIMER(), "lamp": 0.7},
      vfx=[red_pulse(n, 30, 0.1)],
      sfx=[{"type": "fire", "word": 64, "gain": -18}, DRONE(-16)])

    # --- L09 SERVER: Tonight, the server doesn't kick you... your login dies ------------------------------------------------
    begin(68)
    n = N(); o = fr(68) - fr(35.9)
    S("20_text", "red", [],
      C((0.0, 5.5, -3.4), (0, 5.35, -7.3), (0.0, 5.45, -4.2), (0, 5.35, -7.3), fov=52, shake=RUMBLE(LF(74), 30, 0.3)),
      setParams={"screen": 2, "ledRed": 1, "burn": K((b0 - o, 0), (b1 - o, 1)), "timer": TIMER(), "glitch": K((0, 0), (LF(74), 0), (LF(74) + 3, 0.5), (LF(74) + 10, 0.1)), "lamp": 0.7},
      vfx=[red_pulse(n, 26, 0.12)],
      sfx=[DRONE(-12), {"type": "sys_glitch", "word": 74, "gain": -12}])
    begin(41.6)
    n = N(); o = fr(41.6) - fr(35.9)
    S("21_face", "red", [ME(*SEAT, 180, "aFear", room=True, y=0.75, clips=[HELD("sit")], faces=[(AT(40), "aFrozen")])],
      FACE(*SEAT, 182, 0.42, 46, y=0.75, dy=0.1, push=0.1),
      setParams={"screen": 2, "ledRed": 1, "burn": 1, "timer": TIMER(), "lamp": 0.7},
      vfx=[red_pulse(n, 30, 0.1)],
      sfx=[DRONE(-14), {"type": "heartbeat", "at": 4, "gain": -6}, {"type": "heartbeat", "at": 34, "gain": -8}])
    begin(43.7)
    n = N()
    S("22_watcher", "red", [ME(*SEAT, 180, "aFrozen", room=True, y=0.75, clips=[HELD("sitDesk")])],
      C((7.4, 8.6, 7.0), (0, 4.2, -4.6), (6.4, 8.0, 5.6), (0, 4.4, -4.6), fov=44),
      setParams={"screen": 2, "ledRed": 1, "burn": 1, "timer": TIMER(), "lamp": 0.7},
      post={"toneMapping": "none", "exposure": 1, "ao": {"radius": 1.0, "intensity": 0.65}, "grade": {"saturation": 0.75, "contrast": 1.1, "lift": [0.02, 0, 0], "gain": [1.1, 0.85, 0.85], "gamma": 1, "vignette": 0.55}, "bloom": {"strength": 0.8, "radius": 0.8, "threshold": 0.7}},
      vfx=[{"type": "fade", "color": "#000000", "keys": [{"f": 0, "v": 0.15}, {"f": n, "v": 0.15}]}],
      sfx=[DRONE(-14), {"type": "clock_tick", "at": 8, "gain": -14}, {"type": "clock_tick", "at": 38, "gain": -14}, {"type": "clock_tick", "at": 68, "gain": -14}])

    # --- L10 My desk lamp flickered off ----------------------------------------------------------------------------------
    begin(77)
    n = N(); f0 = LF(80); f1 = LF(81) + 10
    S("23_lamp", "red", [ME(*SEAT, 180, "aFrozen", room=True, y=0.75, clips=[HELD("sitDesk")])],
      C((-5.5, 6.4, -1.5), (-2.6, 5.0, -6.0), (-5.2, 6.3, -1.9), (-2.6, 5.0, -6.0), fov=48),
      setParams={"screen": 2, "ledRed": 1, "burn": 1, "timer": TIMER(), "lamp": 0.9, "lampFlicker": [f0, f1]},
      sfx=[DRONE(-16), {"type": "power_down", "at": f1 - 2, "gain": -8}, {"type": "click", "at": f0, "gain": -10}, {"type": "click", "at": f0 + 5, "gain": -12}, {"type": "lantern_out", "at": f1, "gain": -8}])

    # --- L11 My chair creaked... behind me --------------------------------------------------------------------------------
    begin(82)
    n = N()
    S("24_creak", "red", [ME(*STAND, NKYAW, "aFear", room=True, faces=[(85, "aFrozen")])],
      C((-4.5, 5.2, -5.2), (3.5, 3.6, 0.0), (-4.2, 5.1, -4.9), (3.4, 3.6, 0.0), fov=58),
      vfx=[GLINT((10.1, 6.4, 1.4), 18, "#ff2030", 0.8, 0.2, 16, True)],
      setParams={"screen": 2, "ledRed": 0.8, "led": 0.6, "burn": 1, "timer": TIMER(), "lamp": 0,
                 "chair": {"pos": CHAIR_BACK, "yaw": 120, "rock": K((LF(84) - 2, 0), (LF(84) + 4, 4), (LF(84) + 10, -3), (LF(84) + 16, 2), (LF(84) + 24, 0))}},
      sfx=[DRONE(-16), {"type": "gate_creak", "word": 84, "gain": -6}])
    begin(85)
    n = N()
    S("25_chair", "red", [ME(*STAND, NKYAW, "aFrozen", room=True)],
      TK([(0, (3.8, 2.2, 2.8), (-0.2, 3.4, -2.6)), (n - 1, (3.2, 2.3, 2.0), (-0.2, 3.5, -2.6), "easeInOutSine")], fov=54),
      setParams={"screen": 2, "ledRed": 0.8, "led": 0.6, "burn": 1, "timer": TIMER(), "lamp": 0,
                 "chair": {"pos": CHAIR_BACK, "yaw": K((0, 120), (10, 120), (40, 160), (70, 196), (n, CHAIR_FACE)), "rock": K((10, 0), (14, 3), (22, -2), (30, 0))}},
      vfx=[LIGHT((0.6, 5.6, 1.6), "#ff1a2a", 5, 6, keys=[{"f": 0, "v": 0}, {"f": 50, "v": 1}])],
      sfx=[DRONE(-14), {"type": "gate_creak", "at": 8, "gain": -8}, {"type": "gate_creak", "at": 44, "gain": -10}, {"type": "glint_ting", "at": 46, "gain": -16}])

    # --- L12 And the timer hit... zero point zero one ----------------------------------------------------------------------
    begin(87)
    n = N()
    S("26_timer", "red", [],
      C((0.0, 5.5, -2.8), (0, 5.35, -7.3), (0.0, 5.5, -3.4), (0, 5.35, -7.3), fov=52),
      setParams={"screen": 2, "ledRed": 1, "burn": 1, "lamp": 0, "chair": {"pos": CHAIR_BACK, "yaw": CHAIR_FACE}, "timer": TIMER()},
      vfx=[red_pulse(n, 16, 0.12)],
      sfx=[DRONE(-12), {"type": "alarm_pulse", "dur": "shot", "gain": -20}, {"type": "clock_tick", "word": 89, "gain": -8}, {"type": "clock_tick", "word": 91, "gain": -8}, {"type": "clock_tick", "word": 93, "gain": -6}])
    panel(ts(94), ts(94) + 0.62, tone="red", title="TIMER", lines=[], big="0.01", pos="center", width=0.7, glitch=True)
    begin(54.0)
    n = N(); k = fr(94) - fr(54.0) + 10
    S("27_end", "red", [ME(*STAND, NKYAW, "aFrozen", room=True)],
      FACE(*STAND, NKYAW + 10, 0.45, 40, dy=0.05, push=0.2),
      setParams={"screen": 2, "ledRed": 1, "burn": 1, "lamp": 0, "timer": TIMER(), "chair": {"pos": CHAIR_BACK, "yaw": CHAIR_FACE}},
      vfx=[red_pulse(k, 10, 0.2), FLASH(k, "#ff1020", 1.0, 2), black_out(k + 1, k + 2)],
      sfx=[{"type": "heartbeat", "at": 0, "gain": -4}, {"type": "sys_error", "at": k, "gain": -4}, {"type": "power_down", "at": k, "gain": -4}])
    begin(56.6)
    n = N()
    # the empty room: his chair turned to face us, his Star floating over it, blood red, then the screen dies
    S("28_empty", "red", [],
      TK([(0, (0.6, 4.4, 6.0), (0.3, 5.8, -1.0)), (n - 1, (0.5, 4.6, 4.4), (0.3, 6.0, -1.0), "easeInOutSine")], fov=56),
      setParams={"screen": 2, "ledRed": 1, "led": 0.3, "burn": 1, "lamp": 0, "timer": 0.0, "chair": {"pos": CHAIR_BACK, "yaw": 0},
                 "screenGlow": K((0, 1), (n - 24, 1), (n - 20, 0.2), (n - 18, 0.9), (n - 12, 0))},
      vfx=[black_in(0, 16), STAR((0.4, 7.4, -0.6), size=0.7, red=1, light=12, flash=[30], show=K((0, 1), (n - 18, 1), (n - 17, 0))),
           GLINT((0.4, 7.4, -0.5), 30, "#ff2030", 1.2, 0.3, 16, True), black_out(n - 14, n - 2)],
      sfx=[{"type": "void_drone", "dur": "shot", "gain": -16}, {"type": "glint_ting", "at": 30, "gain": -12}, {"type": "power_down", "at": n - 22, "gain": -8}], look="STAR_ROOM")
    panel(56.6 + 0.9, END / 30 - 0.7, tone="red", title="LOGGED OUT", lines=["NovaKid: 0.00"], pos="top", width=0.74, glitch=True)

# two passes: the first finds every shot's cue, the second knows where each shot ends
story(); CUES[:] = [s.get("cue", s.get("cueT")) for s in shots]; NEXT.update({c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}); shots.clear()
story()
for s in shots:
    s["actors"] = [{k: v for k, v in a.items() if v is not None} for a in s["actors"]]
for p in PANELS:
    if p.get("typeEnd", 0) is None: p.pop("typeEnd")
NAMES = ["NovaKid", "Star"]
story_json = {"audio": "audio/star.wav", "width": 1080, "height": 1920, "names": NAMES, "sfx": [], "endHoldFrames": HOLD, "shots": shots, "panels": PANELS,
              "captionLeadBlank": True, "blankGaps": 1.0}
json.dump(story_json, open(os.path.join(HERE, "story.json"), "w"), indent=1)
lens = [(s["id"], ((fr(NEXT[c]) if NEXT[c] is not None else END) - fr(c)) / 30) for s in shots for c in [s.get("cue", s.get("cueT"))]]
print(f"{len(shots)} shots, {len(PANELS)} panels, {END} frames ({END / 30:.2f} s); shortest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: x[1])[:6]) +
      "; longest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: -x[1])[:5]))
