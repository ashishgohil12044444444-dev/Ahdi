"""Writes story.json for "Everybody Falls in This World!" (9:16, 1080x1920). usage: python3 projects/falls/make_story.py
Layout facts mirror src/engine/sets/fallsSets.ts:
  phoneStreet  road along X (asphalt z 4..20); north sidewalk z -6..3.6, shops at z -6. The pit: x 0..4, z -1.2..2.2, water y -2.2.
               The lamppost hit by the jogger: (18, 2.9). Bench (26, 0.4). Cars on the north kerb at x -30, 36, 52 (z 5.8).
  diningRoom   table at the origin (top y 2.95); the tipping chair (2.4, 4.1) faces -Z, its back feet at z 5.15; `tip` in degrees.
  bathroom     shower tray x -9..-2, z -8..-2.5 (top y 0.25); frosted glass along z -2.5 for x < -5.6; shower head (-5, 8.4, -7.2).
  parkObby     bridge x -3..7, z -1.6..1.6, top y 5; foam pit x -14..14, z -4.5..4.5 (cubes to y ~1.1); path z 9..13.
  townSquare   fountain at the origin (rim r 6.6). Lamps at radius 17.5 every 45 deg from +Z; benches at radius 14 and trees at radius
               22 on the half-way angles (22.5 deg + k*45). Keep cameras off those lines.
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
    "street": dict(set="phoneStreet", look="FL_DAY", setParams={}, shadow=SH((0, 0, 2), 34)),
    "dining": dict(set="diningRoom", look="FL_HOME", setParams={"lamp": False}, shadow=SH((0, 0, 1), 18)),
    "bath":   dict(set="bathroom", look="FL_BATH", setParams={}, shadow=SH((-3.5, 0, -3), 14)),
    "park":   dict(set="parkObby", look="FL_DAY", setParams={}, shadow=SH((0, 0, 4), 30)),
    "square": dict(set="townSquare", look="FL_DAY", setParams={}, shadow=SH((0, 0, 4), 34)),
}

# ---------------------------------------------------------------- helpers (as in the other stories)
def yaw_to(x, z, tx, tz): return round(math.degrees(math.atan2(tx - x, tz - z)), 1)
def LF(w): return fr(w) - fr(CUR["cue"])           # word (or time) -> local frame of the current shot
def lf(t): return round((t - tsec(CUR["cue"])) * 30)
def A(ch, x, z, yaw=0, face="aCalm", faces=(), clips=(), **kw):
    """faces/clips: (word, v) pairs; a negative number -1000-f means local frame f"""
    a = {"character": ch, "pos": [x, z], "yaw": yaw, "faces": [{"f": 0, "v": face}] + [({"word": w, "v": v} if w >= 0 else {"f": -w - 1000, "v": v}) for w, v in faces]}
    if clips: a["clips"] = [({"clip": c, "word": w} if w >= 0 else {"clip": c, "at": -w - 1000}) for c, w in clips]
    a.update(kw); return a
AT = lambda f: -1000 - f
def C(p0, t0, p1=None, t1=None, fov=40, shake=None, ease="smooth", push=0.06):
    if p1 is None: p1 = [p0[i] + (t0[i] - p0[i]) * push for i in range(3)]
    c = {"fov": fov, "keys": [{"u": 0, "pos": list(p0), "target": list(t0)}, {"u": 1, "pos": list(p1), "target": list(t1 or t0), "ease": ease}]}
    if shake: c["shake"] = shake
    return c
def FACE(x, z, frm, frac=0.2, fov=36, y=0.0, dy=0.0, lift=-0.3, push=0.05, s=1.06, **kw):
    hy = y + 4.56 * s; th = math.tan(math.radians(fov / 2))
    d = 1.2 * s / (2 * frac * th); a = math.radians(frm)
    return C([x + math.sin(a) * d, hy + dy, z + math.cos(a) * d], [x, hy + lift * s, z], fov=fov, push=push, **kw)
def TK(keys, fov=40, shake=None):
    c = {"fov": fov, "keys": [{"f": k[0], "pos": list(k[1]), "target": list(k[2]), **({"ease": k[3] if len(k) > 3 else "smooth"} if i else {})} for i, k in enumerate(keys)]}
    if shake: c["shake"] = shake
    return c
K = lambda *kv: [{"f": f, "v": v} for f, v in kv]
R = lambda *kv: [{"f": f, "v": [p, r]} for f, p, r in kv]          # rot keys: (frame, pitch, roll)
AIR = lambda *kv: [{"f": f, "pos": [x, y, z]} for f, x, y, z in kv]
SHAKE = lambda f0, f1, a=1.0: [{"f0": f0, "f1": f1, "ampDeg": [a, a * 0.7], "mode": "random", "decay": 0.8}]
def black_in(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 1}, {"f": f1, "v": 0}]}
def black_out(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 0}, {"f": f1, "v": 1}]}
def SPRAY(pos, start, kind="drops", **kw): return {"type": "spray", "pos": list(pos), "start": start, "kind": kind, **kw}
def DUST(pos, start, **kw): return {"type": "dustBurst", "pos": list(pos), "start": start, **kw}
def DIZZY(pos, start, life=90, **kw): return {"type": "dizzy", "pos": list(pos), "start": start, "life": life, **kw}
def NOTIFS(items, **kw): return {"type": "notifs", "items": [{"pos": list(p), "at": a, "kind": k} for p, a, k in items], **kw}
def THING(kind, keys, **kw): return {"type": "thing", "kind": kind, "keys": [{"f": f, "pos": list(p), "rot": list(r), **({"ease": e} if e else {})} for f, p, r, e in keys], **kw}
SFX = lambda t, at=None, word=None, g=-10: {"type": t, **({"at": at} if word is None else {"word": word}), "gain": g}
AMB = lambda t, g=-22: {"type": t, "dur": "shot", "gain": g}

def begin(cue): CUR.clear(); CUR["cue"] = cue
def N(): c = CUR["cue"]; nx = NEXT.get(c, "none"); return ((fr(nx) if nx is not None else END) - fr(c)) if NEXT and nx != "none" else 90
def S(id, scene, actors, camera, vfx=(), crowds=(), sfx=(), setParams=None, look=None, blur=False, **kw):
    sc = json.loads(json.dumps(SCENES[scene]))
    sp = sc.pop("setParams", {}) or {}
    if setParams: sp.update(setParams)
    if look: sc["look"] = look
    cue = CUR["cue"]
    s = {"id": id, **({"cueT": cue} if isinstance(cue, float) else {"cue": cue}), **sc, "setParams": sp, "actors": actors, "camera": camera,
         "motionBlur": blur if isinstance(blur, list) else ("auto" if blur else "off"), **kw}
    if vfx: s["vfx"] = list(vfx)
    if crowds: s["crowds"] = list(crowds)
    if sfx: s["sfx"] = list(sfx)
    shots.append(s)
PANELS = []
def panel(t0, t1, **kw): PANELS.append({"t0": round(t0, 2), "t1": round(t1, 2), **kw})

# ---------------------------------------------------------------- framing by visible height (9:16 frames are narrow: width = 0.56 x height)
def cam(t, H, az, el=6, fov=40):
    """camera looking at t, far enough that H studs of height fill the frame. az: where the camera stands, degrees from +Z toward +X"""
    d = H / (2 * math.tan(math.radians(fov / 2))); a, e = math.radians(az), math.radians(el)
    return [round(t[0] + d * math.cos(e) * math.sin(a), 2), round(t[1] + d * math.sin(e), 2), round(t[2] + d * math.cos(e) * math.cos(a), 2)], [round(v, 2) for v in t]
def CF(t, H, az, el=6, fov=40, push=0.05, **kw): p, tt = cam(t, H, az, el, fov); return C(p, tt, fov=fov, push=push, **kw)
def KF(f, t, H, az, el=6, fov=40, ease="smooth"): p, tt = cam(t, H, az, el, fov); return (f, p, tt, ease)

# ---------------------------------------------------------------- the people and the crowds
PH = dict(prop="phone")
STREET_CROWD = [   # the north sidewalk between the shop fronts and the kerb, everyone on a phone (kept clear of the pit's barriers)
    {"palette": "city", "count": 13, "area": [-60, -3.4, -4.6, -2.3], "walk": 0.8, "bothWays": True, "walkDir": 90, "facing": 90, "phones": 0.95, "mood": "screen", "seed": 3},
    {"palette": "city", "count": 13, "area": [4.4, -3.4, 60, -2.3], "walk": 0.8, "bothWays": True, "walkDir": 90, "facing": 90, "phones": 0.95, "mood": "screen", "seed": 5},
]
def SQ_CROWD(seed, phones=0.0, off=None, band=0.0, walk=0.0, mood="calm", count=(24, 24, 14), front=0):
    """patches round the fountain, clear of the four people we follow (they stand near (0, 10)); front: a strip walking just behind them"""
    base = {"palette": "city", "mood": mood, "phones": phones, "bandages": band, "walk": walk, "bothWays": True, "walkDir": 90, "facing": 0}
    if off is not None: base["phonesOffAt"] = off
    out = [{**base, "seed": seed + k, "count": count[k], "area": area} for k, area in enumerate([[-28, -15, -11, 5], [11, -15, 28, 5], [-9, -17, 9, -8.5]])]
    if front: out.append({**base, "seed": seed + 9, "count": front, "area": [-13, 6.9, 13, 7.9], "walk": max(walk, 0.75), "facing": 90})
    return out
# the office walker: on z 0.5 walking -X, a slow phone-zombie shuffle; steps over the pit's lip at T_STEP
V_WALK, T_STEP = 2.43, 5.35
wx = lambda t: round(3.4 + V_WALK * (T_STEP - t), 2)
# the obby kids: meet in the middle of the bridge (x 2, top y 5) at T_HIT
T_HIT, V_KID = 27.05, 3.1
kax = lambda t: round(1.5 - V_KID * (T_HIT - t), 2)
kbx = lambda t: round(2.5 + V_KID * (T_HIT - t), 2)
VP = (-9.0, 7.6)                                  # Veer in the park, on the grass beside the foam pit
VPY = 78
H = (0.4, 9.8)                                    # Veer in the square, in front of the fountain (camera lines at az ~16 miss the lamp at (0, 17.5))
HAZ = 16
HYAW = HAZ
def chair_tip(keys):
    """the tipping chair and the boy on it, as one: pivot at the chair's back feet (2.4, 0, 5.15). keys: (frame, degrees back)"""
    air, rot = [], []
    for f, th in keys:
        a = math.radians(th)
        air.append({"f": f, "pos": [2.4, round(1.05 * math.sin(a), 3), round(4.1 + 1.05 * (1 - math.cos(a)), 3)]}); rot.append({"f": f, "v": [-th, 0]})
    return air, rot

# ---------------------------------------------------------------- the reference look: a wide lens close to the actor, eye level or a little above,
# static with at most a slight push, a cut on almost every phrase, no overhead views, no motion blur, no shake
FOV = 62
SZ = {"full": (2.6, 11.0), "med": (3.3, 8.6), "close": (4.0, 6.2)}   # (aim height above the feet, visible height at the actor)
def P(x, z, az, size="med", y=0.0, el=10, dy=0.0, H=None, push=0.035, fov=FOV, **kw):
    ty, h = SZ[size]; return CF((x, y + ty + dy, z), H or h, az, el, fov, push=push, **kw)
def PK(f, x, z, az, size="med", y=0.0, el=10, dy=0.0, H=None, ease="linear", fov=FOV):
    ty, h = SZ[size]; return KF(f, (x, y + ty + dy, z), H or h, az, el, fov, ease)

# ======================================================================= the story
def story():
    PANELS.clear()
    # ---- 1. HOOK: the street ---------------------------------------------------------------------------------------------
    begin(0.001)       # In this weird world,  -- the street, everyone on a phone; the walker shuffles toward us
    n = N(); t1 = tsec(4)
    S("01_street", "street",
      [A("walker", wx(0), 0.5, -90, "aEmpty", clips=[("walk", AT(0)), ("phoneLook", AT(0))], path=[{"f": 0, "pos": [wx(0), 0.5]}, {"f": n, "pos": [wx(t1), 0.5]}], **PH)],
      TK([PK(0, wx(0) - 0.8, 0.5, -30, H=11.5, dy=-1.2, el=8), PK(n - 1, wx(t1) - 0.8, 0.5, -30, H=11.0, dy=-1.2, el=8)], fov=FOV),
      vfx=[black_in(0, 8), NOTIFS([((wx(0.8) - 0.3, 6.4, 0.5), 22, 0)], size=0.8, life=30)],
      crowds=STREET_CROWD,
      sfx=[AMB("city_amb", -20), AMB("crowd_murmur", -30), SFX("notif_ding", 22, g=-14)])
    begin(4)           # everyone's trapped inside their phone.
    n = N(); ta, tb = tsec(4), 3.3
    S("02_walker", "street",
      [A("walker", wx(ta), 0.5, -90, "aEmpty", clips=[("walk", AT(0)), ("phoneLook", AT(0))], path=[{"f": 0, "pos": [wx(ta), 0.5]}, {"f": n, "pos": [wx(tb), 0.5]}], **PH)],
      TK([PK(0, wx(ta), 0.5, -48, "med"), PK(n - 1, wx(tb), 0.5, -48, "med", H=8.3)], fov=FOV),
      crowds=STREET_CROWD, sfx=[AMB("city_amb", -20)])
    begin(3.3)         # ...a ping; he grins at the screen
    n = N(); ta, tb = 3.3, tsec(9)
    S("02b_grin", "street",
      [A("walker", wx(ta), 0.5, -90, "aEmpty", faces=[(AT(lf(3.75)), "aSparkle"), (AT(lf(4.1)), "aGoofy")], clips=[("walk", AT(0)), ("phoneLook", AT(0)), ("phoneJolt", AT(lf(3.7)))],
         path=[{"f": 0, "pos": [wx(ta), 0.5]}, {"f": n, "pos": [wx(tb), 0.5]}], **PH)],
      TK([PK(0, wx(ta), 0.5, -62, "close"), PK(n - 1, wx(tb), 0.5, -62, "close", H=6.0)], fov=FOV),
      vfx=[NOTIFS([((wx(3.7) - 0.6, 5.9, 0.0), lf(3.7), 1)], size=0.7, life=24)],
      crowds=STREET_CROWD, sfx=[AMB("city_amb", -20), SFX("notif_ding", lf(3.7), g=-12)])
    begin(9)           # Walking into pits,  -- a still camera at the open pit; he walks in and drops
    n = N(); fs = lf(T_STEP); x9 = wx(tsec(9))
    S("03_pit", "street",
      [A("walker", x9, 0.5, -90, "aGoofy", faces=[(AT(fs), "aShock")], clips=[("walk", AT(0)), ("phoneLook", AT(0)), ("flail", AT(fs + 1))],
         air=AIR((0, x9, 0, 0.5), (fs, 3.4, 0, 0.5), (fs + 3, 2.8, -0.4, 0.5), (fs + 9, 2.2, -5.4, 0.5)), show=[0, fs + 10], **PH)],
      P(3.4, 0.5, -30, H=9.8, dy=-1.0, el=14, push=0.02),
      vfx=[SPRAY((2.0, -2.0, 0.5), fs + 9, count=50, up=1.1, spread=1.6, life=34, size=0.42), SPRAY((2.0, -2.0, 0.5), fs + 11, count=26, up=0.7, spread=2.2, life=30, size=0.3)],
      crowds=STREET_CROWD,
      sfx=[AMB("city_amb", -20), SFX("whoosh_short", fs, g=-10), SFX("splash", fs + 9, g=4)])
    begin(6.2)         # ...and pops back up, still on the phone
    n = N(); fp = lf(6.68)
    S("03b_popup", "street",
      [A("walker", 2.0, 0.5, -20, "aDeadpan", faces=[(AT(lf(7.42)), "aGoofy")], clips=[("phoneJolt", AT(fp - 20))],
         air=AIR((0, 2.0, -6.8, 0.5), (fp, 2.0, -6.8, 0.5), (fp + 8, 2.0, -2.9, 0.5), (fp + 12, 2.0, -3.35, 0.5), (fp + 18, 2.0, -3.15, 0.5)), **PH)],
      P(2.0, 0.5, 16, "close", y=-3.15, el=14, H=6.2, push=0.03),
      vfx=[SPRAY((2.0, 0.2, 0.5), fp + 8, count=16, up=0.35, spread=1.2, life=24, size=0.26), NOTIFS([((2.6, 3.2, 0.5), lf(7.42), 1)], size=0.8, life=30)],
      crowds=STREET_CROWD,
      sfx=[AMB("city_amb", -20), SFX("pop", fp + 7, g=-8), SFX("notif_ding", lf(7.42), g=-12)])
    begin(12)          # sprinting straight into poles!  -- running with him...
    n = N(); fh = lf(9.15); jx = lambda f: round(18.6 + (fh - f) * 0.42, 2)
    S("04_run", "street",
      [A("jogger", jx(0), 2.9, -90, "aGoofy", clips=[("runLeaning", AT(0)), ("phoneLook", AT(0))], path=[{"f": 0, "pos": [jx(0), 2.9]}, {"f": n, "pos": [jx(n), 2.9]}], **PH)],
      TK([PK(0, jx(0), 2.9, -62, "full"), PK(n - 1, jx(n), 2.9, -62, "full")], fov=FOV),
      crowds=STREET_CROWD, sfx=[AMB("city_amb", -20), SFX("footsteps_wet", 0, g=-22)])
    begin(9.05)        # ...BONK, from a still camera at the lamppost
    n = N(); fh = lf(9.15); jx = lambda f: round(18.6 + (fh - f) * 0.42, 2)
    S("04b_pole", "street",
      [A("jogger", jx(0), 2.9, -90, "aGoofy", faces=[(AT(fh), "aHurtShock")],
         clips=[("runLeaning", AT(-20)), ("phoneLook", AT(-20)), ("hitBack", AT(fh)), ("sprawl", AT(fh + 12))],
         air=AIR((0, jx(0), 0, 2.9), (fh, 18.6, 0, 2.9), (fh + 4, 19.6, 0.6, 2.9), (fh + 11, 20.0, 0, 2.9)),
         rot=R((fh, 0, 0), (fh + 3, -20, 0), (fh + 11, -90, 0), (fh + 14, -84, 0), (fh + 17, -90, 0)), pivotY=0.5, **PH)],
      P(19.4, 2.9, -18, H=9.6, dy=-0.8, el=12, push=0.02),
      vfx=[DUST((18.4, 4.6, 2.9), fh, count=10, size=1.1, life=18, color="#e8e4dc"), {"type": "burst", "pos": [18.3, 4.8, 3.2], "start": fh, "size": 2.4, "life": 6, "kind": "radial", "color": "#fff6d8"}],
      crowds=STREET_CROWD,
      sfx=[AMB("city_amb", -20), SFX("metal_clank", fh, g=-6), SFX("boing", fh, g=-6), SFX("body_fall", fh + 11, g=-6)])
    begin(10.2)        # flat on his back, stars going round
    n = N()
    LIE = dict(clips=[("sprawl", AT(-30))], air=AIR((0, 20.0, 0, 2.9)), rot=R((0, -90, 0)), pivotY=0.5)
    S("04c_dizzy", "street", [A("jogger", 20.0, 2.9, -90, "aHurtShock", faces=[(AT(14), "aGoofy")], **LIE)],
      CF((22.6, 0.6, 2.9), 7.4, -66, 38, FOV, push=0.03),
      vfx=[DIZZY((24.1, 1.7, 2.9), -30, life=n + 40, radius=0.85), THING("phone", [(0, (22.6, 0.05, 5.6), (0, 35, 0), None)])],
      crowds=STREET_CROWD, sfx=[AMB("city_amb", -22), SFX("glint_ting", 4, g=-16)])
    begin(11.2)
    n = N()
    S("04d_dizzy_face", "street", [A("jogger", 20.0, 2.9, -90, "aGoofy", **LIE)],
      CF((23.6, 0.8, 2.9), 5.8, -50, 46, FOV, push=0.03),
      vfx=[DIZZY((24.1, 1.7, 2.9), -60, life=n + 40, radius=0.85)],
      crowds=STREET_CROWD, sfx=[AMB("city_amb", -22), SFX("glint_ting", 6, g=-18)])
    # ---- 2. EATING and SHOWERING ------------------------------------------------------------------------------------------
    begin(16)          # Eating with a screen,  -- the whole family at the table, every one on a phone
    n = N()
    fam = [A("mom", -2.4, -4.1, 0, "aEmpty", clips=[("sit", AT(0)), ("phoneTwo", AT(0))], **PH), A("dad", -2.4, 4.1, 180, "aEmpty", clips=[("sit", AT(0)), ("phoneTwo", AT(-7))], **PH)]
    S("05_table", "dining",
      [A("eater", 2.4, 4.1, 180, "aEmpty", clips=[("eatPhoneL", AT(0))], prop="phone", propL="teaspoon")] + fam,
      CF((1.6, 2.6, 2.4), 12.0, 134, 14, FOV, push=0.03),
      vfx=[NOTIFS([((-2.4, 6.4, -4.1), 6, 1), ((2.4, 6.4, 4.1), 18, 2), ((-2.4, 6.4, 4.1), 26, 0)], size=0.8, life=24)],
      sfx=[AMB("kitchen_amb", -24), SFX("notif_ding", 6, g=-14), SFX("notif_ding", 18, g=-15), SFX("notif_ding", 26, g=-16)])
    begin(13.5)        # the spoon misses his mouth
    n = N()
    EAT = dict(prop="phone", propL="teaspoon")
    S("06_spoon", "dining",
      [A("eater", 2.4, 4.1, 180, "aEmpty", faces=[(AT(12), "aGoofy")], clips=[("eatPhoneL", AT(0))], **EAT)] + fam,
      CF((2.4, 3.2, 4.1), 7.8, 150, 10, FOV, push=0.03),
      sfx=[AMB("kitchen_amb", -24), SFX("whoosh_quick", 12, g=-16)])
    begin(14.75)       # ...and the chair goes over, seen side-on from a still camera
    n = N(); T0 = lf(14.83); tipk = [(T0, 0), (T0 + 5, 16), (T0 + 9, 48), (T0 + 12, 88), (T0 + 15, 81), (T0 + 18, 88)]
    air, rot = chair_tip(tipk)
    S("06b_tip", "dining",
      [A("eater", 2.4, 4.1, 180, "aGoofy", faces=[(AT(T0 + 1), "aShock"), (AT(T0 + 26), "aDeadpan")], clips=[("eatPhoneL", AT(-40)), ("tipBack", AT(T0 + 1))],
         air=air, rot=rot, pivotY=0, **EAT)] + fam,
      CF((2.4, 1.7, 5.9), 9.0, 150, 34, FOV, push=0.02),
      setParams={"tip": K(*tipk)},
      vfx=[DUST((2.4, 0.6, 8.0), T0 + 12, count=8, size=1.0, life=18, color="#e8dccb")],
      sfx=[AMB("kitchen_amb", -24), SFX("chair_clatter", T0, g=-4), SFX("body_fall", T0 + 12, g=-8)])
    begin(20)          # showering with a screen,
    n = N()
    SHOWER = {"type": "rain", "count": 380, "box": [2.4, 7.6, 2.2], "centre": [-4.8, 4.3, -5.9], "length": 1.0, "width": 0.022}
    STEAM = {"type": "steam", "pos": [-4.8, 4.5, -5.4], "count": 10, "spread": 4, "rise": 5, "size": 5, "period": 120, "color": "#f4f6f8"}
    SOAP0 = (-3.8, 0.39, -3.7)
    S("07_shower", "bath",
      [A("bather", -4.2, -5.0, 10, "aEmpty", clips=[("phoneLook", AT(0))], y=0.25, **PH)],
      P(-4.2, -5.0, 30, "med", y=0.25, el=8, H=9.0),
      vfx=[SHOWER, STEAM, THING("soap", [(0, SOAP0, (0, 20, 0), None)])],
      sfx=[AMB("rain_light", -16)])
    begin(17.7)        # a ping in the shower: a big grin
    n = N()
    S("07b_ping", "bath",
      [A("bather", -4.2, -5.0, 10, "aEmpty", faces=[(AT(lf(17.89)), "aTriumph")], clips=[("phoneLook", AT(-30)), ("phoneJolt", AT(lf(17.82)))], y=0.25, **PH)],
      P(-4.2, -5.0, 24, "close", y=0.25, el=8, H=6.4),
      vfx=[SHOWER, STEAM, NOTIFS([((-4.6, 6.1, -4.6), lf(17.76), 3)], size=0.7, life=30)],
      sfx=[AMB("rain_light", -16), SFX("notif_ding", lf(17.76), g=-13)])
    begin(18.9)        # he steps on the soap -- a still, wider view
    n = N()
    S("07c_slip", "bath",
      [A("bather", -4.2, -5.0, 10, "aTriumph", faces=[(AT(10), "aShock"), (AT(32), "aGoofy")], clips=[("walk", AT(0)), ("phoneLook", AT(0)), ("slipUp", AT(10))],
         air=AIR((0, -4.2, 0.25, -5.0), (10, -4.0, 0.25, -4.0), (22, -4.0, 0.25, -2.4), (28, -4.0, 0.25, -2.2)),
         rot=R((10, 0, 0), (14, -24, 0), (22, -90, 0), (25, -84, 0), (28, -90, 0)), pivotY=0.5)],
      CF((-4.0, 2.4, -3.8), 8.8, 36, 12, FOV, push=0.02),
      vfx=[SHOWER, STEAM, THING("soap", [(0, SOAP0, (0, 20, 0), None), (10, SOAP0, (0, 20, 0), None), (18, (-3.3, 0.5, 0.2), (0, 380, 0), None), (26, (-2.8, 0.39, 3.2), (0, 700, 0), "easeOutCubic")]),
           THING("phone", [(10, (-3.6, 3.6, -3.4), (0, 0, 0), None), (20, (-3.4, 8.0, -2.4), (420, 60, 30), "easeOutCubic"), (32, (-3.0, 0.42, -0.8), (900, 120, 0), "easeInQuad")]),
           SPRAY((-4.0, 1.0, -3.6), 22, "bubbles", count=34, up=0.22, spread=1.8, life=44, size=0.5), SPRAY((-4.0, 0.6, -3.4), 22, count=26, up=0.5, spread=1.6, life=24, size=0.3)],
      sfx=[AMB("rain_light", -16), SFX("squeak", 10, g=-6), SFX("whoosh_quick", 12, g=-12), SFX("body_fall", 22, g=-5), SFX("click", 32, g=-10)])
    LIEB = lambda: dict(clips=[("sprawl", AT(0))], air=AIR((0, -4.0, 0.25, -2.2)), rot=R((0, -90, 0)), pivotY=0.5)
    begin(20.1)        # on the floor in the bubbles
    n = N()
    S("07d_floor", "bath", [A("bather", -4.0, -2.2, 10, "aGoofy", **LIEB())],
      CF((-4.0, 0.6, -4.6), 9.0, 12, 40, FOV, push=0.03),
      vfx=[SPRAY((-4.0, 0.8, -4.2), -10, "bubbles", count=40, up=0.06, spread=1.6, life=60, size=0.55), STEAM, THING("phone", [(0, (-3.0, 0.42, -0.8), (0, 30, 0), None)])],
      sfx=[AMB("rain_light", -16), SFX("pop_soft", 12, g=-15)])
    # nobody gets a break from falling here!  -- the three of them again, still on their phones, at eye level
    begin(24)
    n = N()
    S("08a_pit", "street",
      [A("walker", 2.0, 0.5, -20, "aDeadpan", faces=[(AT(24), "aGoofy")], clips=[("phoneJolt", AT(-20))], air=AIR((0, 2.0, -3.15, 0.5)), **PH)],
      P(2.0, 0.5, 4, "close", y=-3.15, el=12, H=5.8),
      vfx=[SPRAY((2.0, -2.1, 0.5), 0, count=10, up=0.12, spread=1.0, life=40, size=0.22), NOTIFS([((2.6, 2.4, 0.5), 22, 2)], size=0.7, life=22)],
      crowds=STREET_CROWD, sfx=[AMB("city_amb", -22), SFX("drip", 4, g=-14), SFX("notif_ding", 22, g=-14)])
    begin(22.75)
    n = N(); air, rot = chair_tip([(0, 88)])
    S("08b_eat", "dining",
      [A("eater", 2.4, 4.1, 180, "aDeadpan", faces=[(AT(16), "aGoofy")], clips=[("tipBack", AT(-30)), ("phoneTwo", AT(0))], air=air, rot=rot, pivotY=0, propL="phone")] + fam,
      CF((2.4, 0.8, 7.6), 8.0, 100, 30, FOV, push=0.03), setParams={"tip": 88},
      sfx=[AMB("kitchen_amb", -24), SFX("notif_ding", 10, g=-15)])
    begin(24.15)
    n = N()
    S("08c_bath", "bath", [A("bather", -4.0, -2.2, 10, "aGoofy", **LIEB())],
      CF((-4.0, 0.7, -5.0), 7.6, -14, 44, FOV, push=0.03),
      vfx=[SPRAY((-4.0, 0.8, -4.2), -40, "bubbles", count=40, up=0.06, spread=1.6, life=60, size=0.55), STEAM, THING("phone", [(0, (-3.0, 0.42, -0.8), (0, 30, 0), None)])],
      sfx=[AMB("rain_light", -18), SFX("pop_soft", 8, g=-14)])
    # ---- 3. PLAYING: the obby, the crash, then me -----------------------------------------------------------------------------
    begin(31)          # Even while playing,  -- one kid on the bridge, eyes on the phone
    n = N(); ta, tb = tsec(31), 26.3
    S("09a_kid", "park",
      [A("kidA", kax(ta), 0, 90, "aEmpty", faces=[(AT(14), "aGoofy")], clips=[("walk", AT(0)), ("phoneLook", AT(0))], path=[{"f": 0, "pos": [kax(ta), 0]}, {"f": n, "pos": [kax(tb), 0]}], y=5.0, **PH)],
      TK([PK(0, kax(ta), 0, 122, "med", y=5.0, el=6), PK(n - 1, kax(tb), 0, 122, "med", y=5.0, el=6)], fov=FOV),
      vfx=[NOTIFS([((kax(ta + 0.3), 8.2, 0), 8, 0)], size=0.7, life=20)],
      sfx=[AMB("crowd_murmur", -30), SFX("notif_ding", 8, g=-12)])
    begin(26.3)        # ...two of them, walking at each other from both sides; the crash and the tumble into the foam
    n = N(); fh = lf(T_HIT); t0 = 26.3
    kx0 = lambda x0: kax(t0) if x0 < 2 else kbx(t0)
    kidfall = lambda x0, x1, z1, sg: dict(air=AIR((0, kx0(x0), 5.0, 0), (fh, x0, 5.0, 0), (fh + 4, x0 - sg * 0.7, 5.5, sg * 0.2), (fh + 17, x1, -1.1, z1), (fh + 21, x1, -0.9, z1), (fh + 25, x1, -1.1, z1)),
                                         rot=R((fh, 0, 0), (fh + 4, -15, 20), (fh + 17, -20, 100), (fh + 25, -20, 95)), pivotY=2.6)
    S("09b_crash", "park",
      [A("kidA", kax(t0), 0, 90, "aGoofy", faces=[(AT(fh), "aShock"), (AT(fh + 24), "aGoofy")], clips=[("walk", AT(0)), ("phoneLook", AT(0)), ("bumpBack", AT(fh)), ("flail", AT(fh + 17))], **kidfall(1.5, 0.4, 2.6, 1)),
       A("kidB", kbx(t0), 0, -90, "aEmpty", faces=[(AT(fh), "aShock"), (AT(fh + 24), "aConfused")], clips=[("walk", AT(0)), ("phoneLook", AT(0)), ("bumpBack", AT(fh)), ("flail", AT(fh + 17))], **kidfall(2.5, 3.6, -2.6, -1))],
      CF((2.0, 6.6, 0.0), 12.6, 22, 6, FOV, push=0.02),
      vfx=[NOTIFS([((kbx(t0 + 0.2), 8.2, 0), 4, 1)], size=0.7, life=18),
           THING("phone", [(fh, (1.6, 7.3, 0), (0, 0, 0), None), (fh + 10, (1.0, 10.2, 1.2), (300, 90, 40), "easeOutCubic"), (fh + 26, (0.2, 1.1, 3.4), (700, 180, 80), "easeInQuad")]),
           THING("phone", [(fh, (2.4, 7.3, 0), (0, 0, 0), None), (fh + 9, (3.0, 9.8, -1.0), (-280, 60, 30), "easeOutCubic"), (fh + 24, (4.0, 1.1, -3.2), (-640, 140, 60), "easeInQuad")]),
           {"type": "burst", "pos": [2.0, 7.4, 0.3], "start": fh, "size": 2.6, "life": 6, "kind": "radial", "color": "#fff6d8"},
           DUST((0.4, 1.4, 2.6), fh + 17, count=12, size=1.3, life=20, color="#f4f0e8"), DUST((3.6, 1.4, -2.6), fh + 17, count=12, size=1.3, life=20, color="#f4f0e8")],
      sfx=[AMB("crowd_murmur", -30), SFX("notif_ding", 4, g=-14), SFX("punch", fh, g=-6), SFX("boing", fh + 1, g=-10), SFX("whoosh_quick", fh + 4, g=-10), SFX("foam_flop", fh + 17, g=-4), SFX("foam_flop", fh + 18, g=-6)])
    begin(28.0)        # in the foam, dazed
    n = N()
    IN_FOAM = lambda x1, z1: dict(air=AIR((0, x1, -0.35, z1)), rot=R((0, -20, 98)), pivotY=2.6)
    S("09c_foam", "park",
      [A("kidA", 0.4, 0, 90, "aGoofy", clips=[("flail", AT(-10))], **IN_FOAM(0.4, 2.6)), A("kidB", 3.6, 0, -90, "aConfused", clips=[("flail", AT(-14))], **IN_FOAM(3.6, -2.6))],
      CF((2.0, 2.0, 0.0), 11.0, 24, 24, FOV, push=0.03),
      vfx=[THING("phone", [(0, (0.2, 1.1, 3.4), (20, 180, 80), None)]), THING("phone", [(0, (4.0, 1.1, -3.2), (-10, 140, 60), None)])],
      sfx=[AMB("crowd_murmur", -30), SFX("pop_soft", 20, g=-12)])
    begin(29.4)        # and there I am, beside the foam pit, hands empty
    n = N()
    S("09d_veer", "park",
      [A("veer", *VP, VPY, "aSmirk", clips=[("rest", AT(0))])],
      P(VP[0], VP[1], VPY, "full", el=8),
      sfx=[AMB("crowd_murmur", -32)])
    begin(36)          # Me? I don't even have a phone!
    n = N()
    S("10a_me", "park",
      [A("veer", *VP, VPY, "aSmirk", faces=[(42, "aGrin")], clips=[("rest", AT(0)), ("emptyHands", 37)], talk=[[0, 10], [LF(37), LF(42) + 12]])],
      P(VP[0], VP[1], VPY - 4, "med", el=8),
      sfx=[AMB("crowd_murmur", -32)])
    begin(32.4)
    n = N()
    S("10b_me_close", "park",
      [A("veer", *VP, VPY, "aGrin", faces=[(AT(20), "aTriumph")], clips=[("rest", AT(0)), ("handsHips", AT(10))])],
      P(VP[0], VP[1], VPY - 14, "close", el=6),
      sfx=[AMB("crowd_murmur", -32)])
    begin(34.3)
    n = N()
    S("10c_me_full", "park",
      [A("veer", *VP, VPY, "aHappy", clips=[("rest", AT(0)), ("handsHips", AT(-30))])],
      P(VP[0], VP[1], VPY + 22, "full", el=8, H=9.4),
      sfx=[AMB("crowd_murmur", -32)])
    # ---- 4. REALIZATION: the square; everyone gets up, bandaged; the chimes stop --------------------------------------------
    begin(43)          # Today it finally clicked...  -- the square from a raised (not overhead) camera
    n = N(); off = LF(46) + 6
    import random; rnd = random.Random(7)
    pts = []
    while len(pts) < 12:
        p = (rnd.uniform(-24, 24), rnd.uniform(-14, 4))
        if abs(p[0]) > 11 or p[1] < -8.5: pts.append(p)
    risers = [("walkerB", -3.0, 8.6, 90, 8), ("joggerB", 2.6, 9.6, -90, 14), ("kidAB", -5.0, 5.0, 0, 20), ("batherB", 5.2, 4.6, 0, 26)]
    RISE = lambda ch, x, z, yw, f0: A(ch, x, z, yw, "aHurtShock", faces=[(AT(f0 + 26), "aConfused")], clips=[("getUp", AT(f0))], rot=R((f0, -90, 0), (f0 + 26, 0, 0)), pivotY=0.5)
    S("12_square", "square",
      [RISE(*r) for r in risers],
      CF((0.1, 1.0, 7.0), 20.0, 12, 28, FOV, push=0.03),
      vfx=[NOTIFS([((x, 7.8, z), 2 + i * 4, i) for i, (x, z) in enumerate(pts)], size=1.5, off=off)],
      crowds=SQ_CROWD(11, phones=0.85, off=off, band=0.6, mood="worried"),
      sfx=[AMB("crowd_murmur", -26)] + [SFX("notif_ding", 2 + i * 4, g=-15 - (i % 3)) for i in range(len(pts))])
    begin(37.8)        # Living on a screen...  -- one of them on his feet, bandaged
    n = N(); f0 = lf(36.39)
    S("12b_up", "square",
      [RISE("walkerB", -3.0, 8.6, 90, f0)],
      P(-3.0, 8.6, 62, "med", el=8),
      crowds=SQ_CROWD(11, phones=0.85, off=-60, band=0.6, mood="worried"),
      sfx=[AMB("crowd_murmur", -26)])
    begin(39.0)        # only brings bruises,
    n = N()
    G = [("walkerB", -0.2, 10.6), ("joggerB", 1.0, 7.8), ("eaterB", 2.4, 10.2)]
    S("13a_look", "square",
      [A(ch, x, z, yaw_to(x, z, 1.0, 9.3) + 180 if i != 1 else yaw_to(x, z, 2.6, 20), "aConfused", faces=[(AT(24 + 8 * i), "aWorry")], clips=[("lookAround", AT(-20 * i))]) for i, (ch, x, z) in enumerate(G)],
      CF((1.1, 2.8, 9.5), 12.0, 14, 8, FOV, push=0.03),
      crowds=SQ_CROWD(21, band=0.5, mood="calm"),
      sfx=[AMB("crowd_murmur", -24)])
    begin(40.3)        # not balance.
    n = N()
    S("13a2_face", "square",
      [A("joggerB", 1.0, 7.8, yaw_to(1.0, 7.8, 2.6, 20), "aWorry", faces=[(AT(14), "aSmile")], clips=[("lookAround", AT(-40))])],
      P(1.0, 7.8, 10, "close", el=6),
      crowds=SQ_CROWD(21, band=0.5, mood="calm"),
      sfx=[AMB("crowd_murmur", -24)])
    begin(41.4)        # ...and the kids laugh at themselves
    n = N()
    S("13b_laugh", "square",
      [A("kidAB", -0.8, 9.4, 46, "aConfused", faces=[(AT(8), "aLaugh")], clips=[("laughHard", AT(8))]), A("kidBB", 1.9, 9.9, -24, "aConfused", faces=[(AT(10), "aLaugh")], clips=[("laughHard", AT(10))])],
      CF((0.5, 3.0, 9.6), 9.0, 12, 8, FOV, push=0.03),
      crowds=SQ_CROWD(31, band=0.4),
      sfx=[AMB("crowd_murmur", -24), SFX("family_laugh", 8, g=-16)])
    # ---- 5. ENDING: phones away; Veer's thumbs-up; the banner ---------------------------------------------------------------
    begin(56)          # Now everyone gets it.
    n = N()
    WALKING = SQ_CROWD(41, walk=0.75, band=0.3, count=(20, 20, 12), front=7)
    S("14_hero", "square",
      [A("veer", *H, HYAW, "aSmile", faces=[(60, "aGrin")], clips=[("rest", AT(0))], talk=[[0, LF(59) + 10], [LF(60), LF(63) + 14]])],
      P(H[0], H[1], HAZ, "med", el=8),
      crowds=WALKING, sfx=[AMB("crowd_murmur", -26)])
    begin(44.34)       # No more overusing mobile.  -- two of them pocket their phones
    n = N()
    S("15_pocket", "square",
      [A("walkerB", -0.8, 9.6, 26, "aCalm", faces=[(AT(lf(45.5)), "aHappy")], clips=[("phoneLook", AT(0)), ("pocket", AT(lf(45.27)))], propLen=K((0, 1), (lf(45.27) + 7, 1), (lf(45.27) + 8, 0)), **PH),
       A("joggerB", 1.7, 9.2, 4, "aCalm", faces=[(AT(lf(45.7)), "aHappy")], clips=[("phoneLook", AT(0)), ("pocket", AT(lf(45.47)))], propLen=K((0, 1), (lf(45.47) + 7, 1), (lf(45.47) + 8, 0)), **PH)],
      CF((0.5, 2.9, 9.4), 9.4, 14, 8, FOV, push=0.03),
      crowds=SQ_CROWD(51, walk=0.7, band=0.3, count=(20, 20, 10), front=6),
      sfx=[AMB("crowd_murmur", -26), SFX("lock_click", lf(45.5), g=-12), SFX("lock_click", lf(45.7), g=-13)])
    begin(46.4)        # Only use it for what actually matters!  -- she checks the map, then puts it away
    n = N(); fl = 30
    S("16_map", "square",
      [A("mapGirl", 0.8, 9.8, 16, "aCalm", faces=[(AT(14), "aSmile"), (AT(fl + 6), "aHappy")], clips=[("phoneLook", AT(0)), ("pocket", AT(fl))], propLen=K((0, 1), (fl + 7, 1), (fl + 8, 0)), **PH)],
      P(0.8, 9.8, 16, "med", el=8),
      vfx=[NOTIFS([((0.4, 6.9, 10.4), 6, 3)], size=0.7, life=fl - 6)],
      crowds=SQ_CROWD(61, walk=0.7, band=0.2, count=(20, 20, 10), front=6),
      sfx=[AMB("crowd_murmur", -26), SFX("notif_ding", 6, g=-16), SFX("lock_click", fl, g=-8)])
    begin(48.3)        # ...matters!  Veer's thumbs-up
    n = N()
    S("17_thumbs", "square",
      [A("veer", *H, HYAW, "aSmile", faces=[(AT(8), "aTriumph")], clips=[("rest", AT(0)), ("thumbsUp", AT(6))], prop="thumb", propColor="#c98f66", talk=[[0, LF(70) + 12]])],
      P(H[0], H[1], HAZ, "med", el=7),
      crowds=WALKING, sfx=[AMB("crowd_murmur", -26), SFX("pop", 10, g=-12)])
    begin(50.6)        # the square, everyone walking with their phones away
    n = N()
    S("17b_square", "square",
      [A("veer", *H, HYAW, "aHappy", clips=[("rest", AT(0)), ("thumbsUp", AT(-60))], prop="thumb", propColor="#c98f66")],
      CF((H[0], 3.4, H[1] - 1.0), 12.0, HAZ, 9, FOV, push=0.03),
      vfx=[black_out(n - 22, n)],
      crowds=WALKING, sfx=[AMB("crowd_murmur", -26)])
    panel(49.2, END / 30 - 0.15, kind="banner", title="Use what matters.", lines=["Keep it brief."], pos="top")

# two passes: the first finds every shot's cue, the second knows where each shot ends
story(); CUES[:] = [s.get("cue", s.get("cueT")) for s in shots]; NEXT.update({c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}); shots.clear()
story()
for s in shots:
    s["actors"] = [{k: v for k, v in a.items() if v is not None} for a in s["actors"]]
story_json = {"audio": "audio/falls.wav", "width": 1080, "height": 1920, "names": ["Veer"], "sfx": [], "endHoldFrames": HOLD, "shots": shots, "panels": PANELS,
              "captionLeadBlank": True, "blankGaps": 1.0}
json.dump(story_json, open(os.path.join(HERE, "story.json"), "w"), indent=1)
lens = [(s["id"], ((fr(NEXT[c]) if NEXT[c] is not None else END) - fr(c)) / 30) for s in shots for c in [s.get("cue", s.get("cueT"))]]
print(f"{len(shots)} shots, {len(PANELS)} panels, {END} frames ({END / 30:.2f} s); shortest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: x[1])[:6]) +
      "; longest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: -x[1])[:5]))
