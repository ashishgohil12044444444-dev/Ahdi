"""Writes story.json for the one-million game short (9:16, 1080x1920). usage: python3 projects/million/make_story.py
Layout facts mirror src/engine/sets/millionSets.ts (the set "millionHall"):
  Everything is laid out round C = (0, -26), the foot of the screen wall. The big screen: 28 x 15.75 centred (0, 16.9, -26.2).
  Eight podiums on the arc of radius 24 round C at -47 -34 -21 -8 8 21 34 47 degrees (from +Z toward +X); platform top y 0.9.
  A player stands 0.5 out from the platform centre (radius 24.5), facing C; the lectern (top y 3.8) is in front, toward C,
  its balance display facing C. Podium k: 0 Zara, 1 Bruno, 2 Pip, 3 You, 4 Jax, 5 Milo, 6 Nova, 7 Rex.
  Host booth: the host stands at (22.15, -23.32), y 7.6, yaw -52, behind a desk with a boom mic; the booth's own spotlight.
  Stands: four tiers round C from radius 33 to 43, angles -56..56 (aisles at -30, 0, 30). Ceiling y 30; truss ring y 21.
The look follows the earlier films (the school one and the magic one): big characters, a lens of about 44 degrees, eye level,
still cameras with a slight push, a cut on almost every phrase, a warm directional key with real shadows and a soft vignette.
Yaw 0 faces +Z; yaw = atan2(dx, dz) in degrees. An avatar's left (L) is +X when it faces +Z."""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
def tsec(c): return c if isinstance(c, float) else W[c]["t"]
fr = lambda c: round(tsec(c) * 30)
HOLD = 66
END = round(WJ["speech_end"] * 30) + HOLD
shots, CUR, CUES, NEXT = [], {}, [], {}

SH = lambda f, e: {"focus": [round(f[0], 2), 0, round(f[1], 2)] if len(f) == 2 else [round(v, 2) for v in f], "extent": e}
SCENES = {"hall": dict(set="millionHall", look="MG_HALL", setParams={}, shadow=SH((0, 0, -12), 34))}

# ---------------------------------------------------------------- helpers (as in the other stories)
def yaw_to(x, z, tx, tz): return round(math.degrees(math.atan2(tx - x, tz - z)), 1)
def lf(t): return round((t - tsec(CUR["cue"])) * 30)
def LF(w): return fr(w) - fr(CUR["cue"])
def A(ch, x, z, yaw=0, face="aCalm", faces=(), clips=(), **kw):
    """faces/clips: (local frame, v) pairs"""
    a = {"character": ch, "pos": [round(x, 2), round(z, 2)], "yaw": yaw, "faces": [{"f": 0, "v": face}] + [{"f": f, "v": v} for f, v in faces]}
    if clips: a["clips"] = [{"clip": c, "at": f} for c, f in clips]
    a.update({k: v for k, v in kw.items() if v is not None}); return a
def C(p0, t0, p1=None, t1=None, fov=44, ease="smooth", push=0.04):
    if p1 is None: p1 = [p0[i] + (t0[i] - p0[i]) * push for i in range(3)]
    return {"fov": fov, "keys": [{"u": 0, "pos": [round(v, 2) for v in p0], "target": [round(v, 2) for v in t0]},
                                 {"u": 1, "pos": [round(v, 2) for v in p1], "target": [round(v, 2) for v in (t1 or t0)], "ease": ease}]}
K = lambda *kv: [{"f": f, "v": v} for f, v in kv]
def black_in(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 1}, {"f": f1, "v": 0}]}
def black_out(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 0}, {"f": f1, "v": 1}]}
SFX = lambda t, at=0, g=-10: {"type": t, "at": at, "gain": g}
AMB = lambda t, g=-24: {"type": t, "dur": "shot", "gain": g}

def begin(cue): CUR.clear(); CUR["cue"] = cue
def N(): c = CUR["cue"]; nx = NEXT.get(c, "none"); return ((fr(nx) if nx is not None else END) - fr(c)) if NEXT and nx != "none" else 90
def S(id, actors, camera, vfx=(), crowds=None, sfx=(), setParams=None, look=None, **kw):
    sc = json.loads(json.dumps(SCENES["hall"]))
    sp = sc.pop("setParams", {}) or {}
    if setParams: sp.update(setParams)
    if look: sc["look"] = look
    cue = CUR["cue"]
    s = {"id": id, **({"cueT": cue} if isinstance(cue, float) else {"cue": cue}), **sc, "setParams": sp, "actors": actors, "camera": camera,
         "motionBlur": "off", **kw}
    if vfx: s["vfx"] = list(vfx)
    cr = CROWD() if crowds is None else crowds
    if cr: s["crowds"] = cr
    if sfx: s["sfx"] = list(sfx)
    shots.append(s)
PANELS = []
def panel(t0, t1, **kw): PANELS.append({"t0": round(t0, 2), "t1": round(t1, 2), **kw})

def cam(t, H, az, el=4, fov=44):
    """camera looking at t, far enough that H studs of height fill the frame. az: where the camera stands, degrees from +Z toward +X"""
    d = H / (2 * math.tan(math.radians(fov / 2))); a, e = math.radians(az), math.radians(el)
    return [t[0] + d * math.cos(e) * math.sin(a), t[1] + d * math.sin(e), t[2] + d * math.cos(e) * math.cos(a)], list(t)
def CF(t, H, az, el=4, fov=44, push=0.04, **kw): p, tt = cam(t, H, az, el, fov); return C(p, tt, fov=fov, push=push, **kw)

# ---------------------------------------------------------------- the hall, the players, the host, the crowd
CX, CZ = 0.0, -26.0
ANG = [-47, -34, -21, -8, 8, 21, 34, 47]
WHO = ["zara", "bruno", "pip", "me", "jax", "milo", "nova", "rex"]
PY = 0.9                                              # the podium platforms' top
FOV = 44
def pod(k, r=24.5): a = math.radians(ANG[k]); return (CX + math.sin(a) * r, CZ + math.cos(a) * r)
def yawC(k): x, z = pod(k); return yaw_to(x, z, CX, CZ)
SZ = {"wide": (3.0, 10.0), "knees": (3.3, 8.2), "med": (3.8, 6.6), "close": (4.45, 4.7)}   # (aim height above the feet, visible height)
def PL(k, size="med", off=0.0, el=4, H=None, dy=0.0, push=0.035, fov=FOV, **kw):
    """the camera in front of player k (on the hall's side), az = their facing + off"""
    x, z = pod(k); ty, h = SZ[size]
    return CF((x, PY + ty + dy, z), H or h, yawC(k) + off, el, fov, push=push, **kw)
def TWO(k1, k2, off=55, H=8.2, ty=3.5, el=3, w=0.5, push=0.035, fov=FOV):
    """two neighbours at once: the camera stands off to one side of them, so one is a little behind the other"""
    (x1, z1), (x2, z2) = pod(k1), pod(k2); mx, mz = x1 + (x2 - x1) * w, z1 + (z2 - z1) * w
    return CF((mx, PY + ty, mz), H, yaw_to(mx, mz, CX, CZ) + off, el, fov, push=push)
def PLAYER(k, face="aCalm", faces=(), clips=(), yaw=None, **kw):
    x, z = pod(k); return A(WHO[k], x, z, yawC(k) if yaw is None else yaw, face, faces, clips, y=PY, **kw)
def ALL(over=None, skip=(), turned=False):
    """everyone on their podium; over: {k: dict(face=..., faces=..., clips=...)}; turned: everyone's back to the hall"""
    out = []
    for k in range(8):
        if k in skip: continue
        o = dict((over or {}).get(k, {}))
        if turned and "yaw" not in o: o["yaw"] = round(yawC(k) + 180 + (12 if k % 2 else -12), 1)
        out.append(PLAYER(k, **o))
    return out
HX, HZ, HYAW, HY = 22.15, -23.32, -52.0, 7.6
def HOST(face="aSmirk", faces=(), clips=(), **kw): return A("host", HX, HZ, HYAW, face, faces, clips, y=HY, **kw)
def HOSTCAM(size="med", off=0.0, el=2, H=None, push=0.04, fov=FOV):
    ty, h = SZ[size]; return CF((HX, HY + ty, HZ), H or h, HYAW + off, el, fov, push=push)
def CROWD(seed=4, mood="calm", count=110):
    return [{"palette": "commute", "count": count, "seed": seed, "mood": mood, "cheer": 0.0, "sit": 1.7,
             "ring": {"c": [CX, CZ], "r0": 33.3, "r1": 43.3, "a0": -54, "a1": 54, "tier": [2.5, 1.3], "seat": 2.3, "skip": [-30, 0, 30]}}]
def SCREEN(H=19.5, y=15.6, x=0.0, push=0.03, fov=FOV, dx=0.0, dy=0.0):
    """the big screen, straight on, from far enough that H studs of its height fill the frame (the narrow frame then sees the
    middle 40% of its width, where everything that matters is drawn)"""
    d = H / (2 * math.tan(math.radians(fov / 2))); return C([x + dx, y + dy, -26.2 + d], [x, y, -26.2], fov=fov, push=push)

# ---------------------------------------------------------------- the game's numbers
M1 = 1000000
B3 = [880000, 610000, 930000, 740000, 1000000, 1000000, 690000, 820000]       # the third minute: everyone has moved
def timer10(t): return round(max(0.0, 10 - (t - tsec(28)) * 2.0), 3)          # the first ten seconds go by at double speed
def TIMER(t0, t1, f): return [{"f": 0, "v": f(t0)}, {"f": round((t1 - t0) * 30), "v": f(t1)}]
def BAL(d=None):
    b = [M1] * 8
    for i, v in (d or {}).items(): b[i] = v
    return b

# ======================================================================= the story
def story():
    PANELS.clear()
    # ---- 1. the world: a hall, eight podiums, a million each ------------------------------------------------------------
    begin(0.001)     # In this world,  -- the hall from the top of the middle aisle; the screen with the coin; a slow push
    n = N()
    S("01_hall", ALL() + [HOST()],
      C([0, 12.0, 21.0], [0, 9.6, -26], [0, 11.2, 15.0], [0, 9.6, -26], fov=50),
      vfx=[black_in(0, 10)], setParams={"screen": "logo"},
      sfx=[AMB("crowd_murmur", -26), AMB("void_drone", -34), SFX("riser", 0, -22)])
    begin(3)         # every player starts the game  -- my balance counts up from nothing
    n = N()
    S("02_count", ALL({3: dict(face="aCalm", faces=[(14, "aSparkle")], clips=[("lookUp", 0)])}),
      PL(3, "med", off=-14, el=3), setParams={"screen": "logo", "bal": BAL({3: K((0, 0), (26, M1))})},
      shadow=SH(pod(3), 14), sfx=[AMB("crowd_murmur", -26), SFX("money", 2, -14), SFX("chime_gold", 26, -16)])
    begin(8)         # with one million Robux...  -- the screen: THE MILLION, behind my head
    n = N(); m = pod(3)
    S("03_screen", ALL(), C([m[0] + 0.6, 6.1, m[1] + 5.0], [-0.6, 13.6, -26.2], fov=FOV, push=0.03),
      setParams={"screen": "logo"}, shadow=SH((m[0], 0, m[1]), 14), sfx=[AMB("crowd_murmur", -26)])
    begin(12)        # with one catch.  -- the screen flips to THE CATCH; Jax in front
    n = N(); j = pod(4)
    S("04_catch", ALL({4: dict(clips=[("lookUp", 0)])}), C([j[0] - 0.6, 6.1, j[1] + 5.0], [0.6, 13.6, -26.2], fov=FOV, push=0.03),
      setParams={"screen": "rules"}, shadow=SH((j[0], 0, j[1]), 14),
      sfx=[AMB("crowd_murmur", -28), SFX("card_flip", 0, -12), SFX("boom_low", 2, -16)])
    begin(15)        # To win, you have to pick someone  -- Jax, side-eye toward Milo
    n = N()
    S("05_jax", ALL({4: dict(face="aCalm", faces=[(10, "aSmirk")], clips=[("glanceR", 8)], look=[0.03, 0])}),
      PL(4, "close", off=12, el=3), setParams={"screen": "rules"}, shadow=SH(pod(4), 12), sfx=[AMB("crowd_murmur", -28)])
    begin(22)        # whose Robux will drop to zero.  -- the card rolls down to 0
    n = N()
    S("06_zero", ALL(), SCREEN(H=19.5, y=15.6),
      setParams={"screen": "rules", "demo": [{"f": 4, "v": M1}, {"f": 44, "v": 0, "ease": "easeInQuad"}]},
      sfx=[AMB("crowd_murmur", -30), SFX("money", 4, -16), SFX("sys_error", 44, -12)])

    # ---- 2. ten quiet seconds ---------------------------------------------------------------------------------------------
    begin(28)        # For the first ten seconds,  -- the timer starts
    n = N(); t0, t1 = tsec(28), tsec(33)
    S("07_timer", ALL(), SCREEN(H=19.5, y=15.6), look="MG_TENSE",
      setParams={"screen": "timer", "timer": TIMER(t0, t1, timer10)}, sfx=[AMB("crowd_murmur", -32), SFX("clock_tick", 0, -14), SFX("clock_tick", 15, -14), SFX("clock_tick", 30, -14), SFX("clock_tick", 45, -14)])
    begin(33)        # everyone stayed quiet.  -- along the arc: Bruno, Pip and me, nobody moves
    n = N(); t0, t1 = tsec(33), tsec(36)
    S("08_quiet", ALL({1: dict(face="aCold"), 2: dict(face="aNervous"), 3: dict(face="aCold")}),
      TWO(2, 3, off=-62, H=9.0, w=0.0), look="MG_TENSE", setParams={"screen": "timer", "timer": TIMER(t0, t1, timer10)},
      shadow=SH(pod(2), 18), sfx=[AMB("void_drone", -30), SFX("clock_tick", 4, -16), SFX("clock_tick", 19, -16), SFX("clock_tick", 34, -16)])
    begin(36)        # Nobody  -- Nova's eyes slide to the side
    n = N(); t0, t1 = tsec(36), 13.6
    S("09_nova", ALL({6: dict(face="aCold", faces=[(6, "aGlare")], clips=[("glanceL", 4)], look=[-0.03, 0])}),
      PL(6, "close", off=-10, el=3), look="MG_TENSE", setParams={"screen": "timer", "timer": TIMER(t0, t1, timer10)},
      shadow=SH(pod(6), 12), sfx=[AMB("void_drone", -30), SFX("clock_tick", 8, -16), SFX("whoosh_quick", 4, -24)])
    begin(13.6)      # trusted anyone.  -- Zara glares back
    n = N(); t0, t1 = 13.6, tsec(39)
    S("09b_zara", ALL({0: dict(face="aCold", faces=[(5, "aGlare")], clips=[("glanceR", 2)], look=[0.03, 0])}),
      PL(0, "close", off=14, el=3), look="MG_TENSE", setParams={"screen": "timer", "timer": TIMER(t0, t1, timer10)},
      shadow=SH(pod(0), 12), sfx=[AMB("void_drone", -30), SFX("clock_tick", 2, -16), SFX("clock_tick", 17, -16)])

    # ---- 3. the mic: the rule ------------------------------------------------------------------------------------------------
    begin(39)        # Then the mic clicked on.  -- the booth, from the floor; he leans to the mic
    n = N(); fc = LF(42)
    S("10_booth", ALL() + [HOST("aCalm", faces=[(fc, "aSmirk")], clips=[("micLean", fc - 6)])],
      CF((HX, HY + 3.9, HZ), 9.0, HYAW + 8, -14, FOV, push=0.04), look="MG_TENSE",
      setParams={"screen": "timer", "timer": 0}, shadow=SH((HX, HY, HZ), 14),
      sfx=[AMB("void_drone", -30), SFX("click", fc, -6), SFX("tube_buzz", fc + 2, -26)])
    begin(44)        # "Whoever has the lowest balance...  -- the host at the mic
    n = N()
    S("11_host", ALL() + [HOST("aSmirk", faces=[(18, "aEvil")], clips=[("micLean", -20)], talk=[[0, n]])],
      HOSTCAM("med", off=-6, el=1), look="MG_TENSE", setParams={"screen": "board"}, shadow=SH((HX, HY, HZ), 10),
      sfx=[AMB("void_drone", -30)])
    begin(48)        # balance gets eliminated."  -- the board: eight names, eight millions
    n = N()
    S("12_board", ALL(), SCREEN(H=20.5, y=15.9), look="MG_TENSE", setParams={"screen": "board"},
      sfx=[AMB("crowd_murmur", -32), SFX("sys_open", 0, -16)])
    begin(50)        # eliminated.  -- Pip looks up at the booth, scared
    n = N()
    S("13_pip", ALL({2: dict(face="aWorry", faces=[(8, "aFear")], clips=[("lookUpR", 2)])}),
      PL(2, "close", off=18, el=2), look="MG_TENSE", setParams={"screen": "board"}, shadow=SH(pod(2), 12),
      sfx=[AMB("crowd_murmur", -30), SFX("heartbeat", 0, -18)])

    # ---- 4. two friends ----------------------------------------------------------------------------------------------------
    begin(51)        # Suddenly, two friends shook hands.  -- Jax and Milo meet on the floor in front of their lecterns
    n = N(); fs = LF(54)
    a = math.radians(14.5); Mx, Mz = CX + math.sin(a) * 20.5, CZ + math.cos(a) * 20.5
    tx, tz, ox, oz = math.cos(a), -math.sin(a), math.sin(a), math.cos(a)
    ja = (Mx - 1.9 * tx - 1.22 * ox, Mz - 1.9 * tz - 1.22 * oz); mi = (Mx + 1.9 * tx + 1.22 * ox, Mz + 1.9 * tz + 1.22 * oz)
    yj = round(math.degrees(math.atan2(tx, tz)), 1)
    S("14_shake", [*ALL(skip=(4, 5)),
                   A("jax", *ja, yj, "aSmile", faces=[(fs, "aGrin")], clips=[("handshake", fs - 6)]),
                   A("milo", *mi, round(yj - 180, 1), "aSmile", faces=[(fs + 2, "aHappy")], clips=[("handshake", fs - 6)])],
      CF((Mx, 3.7, Mz), 11.0, yaw_to(Mx, Mz, CX, CZ) - 10, 3, FOV, push=0.03), look="MG_HALL", setParams={"screen": "board"},
      shadow=SH((Mx, 0, Mz), 12), sfx=[AMB("crowd_murmur", -28), SFX("catch_slap", fs, -8), SFX("pop_soft", fs + 1, -18)])

    # ---- 5. the third minute: it flips ----------------------------------------------------------------------------------------
    begin(56)        # By the third minute,  -- the clock: 3:00
    n = N()
    S("15_three", ALL(), SCREEN(H=19.5, y=15.6), look="MG_TENSE",
      setParams={"screen": "timer", "timer": [{"f": 0, "v": 181}, {"f": n, "v": 179.8}]},
      sfx=[AMB("void_drone", -28), SFX("transition", 0, -16), SFX("clock_tick", 6, -14)])
    begin(60)        # the game completely flipped.  -- the board shuffles: everyone's numbers move
    n = N()
    bal = [[{"f": 0, "v": M1}, {"f": 14 + (i % 3) * 4, "v": B3[i], "ease": "smooth"}] for i in range(8)]
    S("16_flip", ALL(), SCREEN(H=20.5, y=15.9), look="MG_TENSE", setParams={"screen": "board", "bal": bal},
      sfx=[AMB("void_drone", -28), SFX("money", 2, -14), SFX("sys_glitch", 12, -14), SFX("boom_low", 0, -14)])
    begin(64)        # The friends who swore they had each other's backs  -- thumbs up across the gap, big smiles
    n = N()
    S("17_backs", ALL({4: dict(face="aGrin", clips=[("thumbsUp", 4)], prop="thumb", propColor="#e8c6a2"),
                      5: dict(face="aGrin", faces=[(10, "aHappy")], clips=[("thumbsUp", 8)], prop="thumb", propColor="#9a6440")}),
      TWO(4, 5, off=-40, H=9.6, w=0.58), look="MG_TENSE", setParams={"screen": "board", "bal": B3},
      shadow=SH(pod(4), 16), sfx=[AMB("crowd_murmur", -30), SFX("pop", 6, -16)])
    begin(73)        # started dropping secret codes,  -- Jax types; a code card rises
    n = N()
    S("18_codeJ", ALL({4: dict(face="aSmirk", faces=[(12, "aEvil")], clips=[("typeKeys", 0)])}),
      PL(4, "med", off=-12, el=4), look="MG_TENSE",
      setParams={"screen": "board", "bal": B3, "codes": [{"k": 4, "at": 10, "text": "K9-7X"}]}, shadow=SH(pod(4), 12),
      sfx=[AMB("void_drone", -28), SFX("sys_blip", 2, -16), SFX("sys_blip", 6, -17), SFX("sys_blip", 9, -16), SFX("sys_open", 10, -14)])
    begin(77)        # just to betray  -- Milo types too
    n = N()
    S("19_codeM", ALL({5: dict(face="aSmirk", faces=[(8, "aEvil")], clips=[("typeKeys", 0)])}),
      PL(5, "med", off=12, el=4), look="MG_TENSE",
      setParams={"screen": "board", "bal": B3, "codes": [{"k": 5, "at": 5, "text": "Q4-ZZ"}]}, shadow=SH(pod(5), 12),
      sfx=[AMB("void_drone", -28), SFX("sys_blip", 0, -16), SFX("sys_blip", 3, -17), SFX("sys_open", 5, -14)])
    begin(80)        # one another.  -- Jax's balance falls through the floor
    n = N()
    S("20_drain", ALL({4: dict(face="aSmirk", faces=[(8, "aShock")], clips=[("lookHands", 0)])}),
      PL(4, "med", off=0, el=-3, dy=-0.8, H=7.2), look="MG_TENSE",
      setParams={"screen": "board", "bal": [*B3[:4], K((0, M1), (30, 40000)), K((0, M1), (30, 25000)), *B3[6:]]}, shadow=SH(pod(4), 12),
      sfx=[AMB("void_drone", -28), SFX("sys_error", 2, -10), SFX("power_down", 6, -16)])

    # ---- 6. five seconds: one name ---------------------------------------------------------------------------------------------
    BL = [*B3[:4], 40000, 25000, *B3[6:]]
    begin(82)        # Five seconds left.  -- the clock goes red
    n = N(); t0 = tsec(82)
    S("21_five", ALL(), SCREEN(H=19.5, y=15.6), look="MG_RED",
      setParams={"screen": "timer", "timer": [{"f": 0, "v": 5.0}, {"f": n, "v": 5.0 - n / 30}], "bal": BL},
      sfx=[AMB("void_drone", -26), SFX("alarm_pulse", 0, -14), SFX("heartbeat", 0, -14)])
    begin(32.65)     # (left.)  -- me, sweating it out under the red light
    n = N()
    S("22_me", ALL({3: dict(face="aNervous", faces=[(12, "aWorry")], clips=[("lookUp", 0)])}),
      PL(3, "close", off=-8, el=2), look="MG_RED",
      setParams={"screen": "timer", "timer": [{"f": 0, "v": 4.0}, {"f": n, "v": 3.0}], "bal": BL}, shadow=SH(pod(3), 12),
      sfx=[AMB("void_drone", -26), SFX("heartbeat", 0, -12)])
    begin(85)        # Only one name glowed on the screen...  -- HOST
    n = N(); m = pod(3)
    S("23_name", ALL({3: dict(clips=[("lookUp", 0)])}), C([m[0] + 0.6, 6.1, m[1] + 5.0], [-0.4, 13.8, -26.2], [m[0] + 0.6, 6.0, m[1] + 3.8], [-0.4, 13.8, -26.2], fov=FOV),
      look="MG_TENSE", setParams={"screen": "host", "bal": BL, "house": 0.6, "timer": 0}, shadow=SH((m[0], 0, m[1]), 14),
      sfx=[AMB("void_drone", -26), SFX("boom_low", 0, -10), SFX("riser_fear", 4, -20)])
    begin(92)        # and it wasn't a player's.  -- Jax and Milo turn to look at each other, lost
    n = N()
    S("24_lost", ALL({4: dict(face="aConfused", clips=[("glanceR", 4)]), 5: dict(face="aConfused", clips=[("glanceL", 6)])}),
      TWO(4, 5, off=-40, H=9.6, w=0.58), look="MG_TENSE", setParams={"screen": "host", "bal": BL, "house": 0.6, "timer": 0},
      shadow=SH(pod(4), 16), crowds=CROWD(mood="stunned"), sfx=[AMB("void_drone", -26), SFX("crowd_murmur", 0, -26)])
    begin(97)        # It was the host's.  -- the booth in its spotlight; he smiles down
    n = N()
    S("25_host", ALL() + [HOST("aSmirk", faces=[(10, "aEvil")])],
      CF((HX, HY + 3.9, HZ), 8.2, HYAW + 4, -10, FOV, push=0.05), look="MG_TENSE",
      setParams={"screen": "host", "bal": BL, "house": 0.5, "timer": 0}, shadow=SH((HX, HY, HZ), 12),
      crowds=CROWD(mood="stunned"), sfx=[AMB("void_drone", -26), SFX("evil_laugh", 8, -22)])

    # ---- 7. the real rule: alone -----------------------------------------------------------------------------------------------
    begin(101)       # Because the real rule of this game  -- Jax and Milo turn their backs on each other
    n = N()
    j5 = pod(4)
    S("26_backs", ALL({4: dict(face="aCold", faces=[(14, "aIrritated")], yaw=round(yawC(4) + 55, 1), clips=[("armsCrossed", 4)]),
                      5: dict(face="aCold", yaw=round(yawC(5) - 120, 1), clips=[("armsCrossed", 0)])}),
      PL(4, "med", off=30, el=3), look="MG_TENSE", setParams={"screen": "host", "bal": BL, "house": 0.4, "timer": 0},
      shadow=SH(pod(4), 16), crowds=CROWD(mood="stunned"), sfx=[AMB("void_drone", -26)])
    begin(109)       # was never who wins...  -- the whole arc: eight backs, the hall going dark
    n = N()
    S("27_arc", ALL(turned=True), C([0, 8.2, -15.0], [0, 4.6, -1.0], [0, 8.0, -13.6], [0, 4.6, -1.0], fov=52), look="MG_TENSE",
      setParams={"screen": "off", "bal": BL, "house": 0.55, "timer": 0}, shadow=SH((0, 0, -4), 26), crowds=CROWD(mood="stunned", count=70),
      sfx=[AMB("void_drone", -24), SFX("power_down", 0, -12)])
    begin(112)       # it was who ends up completely  -- the empty hall; one light on the booth
    n = N()
    S("28_alone", [HOST("aSmirk")], C([3.0, 4.2, -4.0], [HX, HY + 4.2, HZ], [3.2, 4.2, -5.0], [HX, HY + 4.2, HZ], fov=FOV), look="MG_DARK",
      setParams={"screen": "off", "bal": [0] * 8, "house": 0.0, "crowdLights": False, "timer": 0}, shadow=SH((HX, HY, HZ), 14), crowds=[],
      sfx=[AMB("void_drone", -22), SFX("lantern_out", 0, -14)])
    begin(118)       # alone.  -- his smile goes
    n = N()
    S("28b_face", [HOST("aSmirk", faces=[(14, "aCalm"), (30, "aEmpty")])], HOSTCAM("close", off=-4, el=1, push=0.05), look="MG_DARK",
      setParams={"screen": "off", "bal": [0] * 8, "house": 0.0, "crowdLights": False, "timer": 0}, shadow=SH((HX, HY, HZ), 10), crowds=[],
      sfx=[AMB("void_drone", -22), SFX("heartbeat_slow", 10, -18)])
    begin(119)       # In this world, trusting anyone  -- me, alone on my podium
    n = N()
    S("29_me", [PLAYER(3, "aEmpty", faces=[(20, "aSad")], clips=[("headDown", 18)])], PL(3, "close", off=-6, el=2, push=0.04), look="MG_DARK",
      setParams={"screen": "off", "bal": [0] * 8, "house": 0.0, "crowdLights": False, "timer": 0, "pspot": 3}, shadow=SH(pod(3), 12), crowds=[],
      sfx=[AMB("void_drone", -22)])
    begin(46.3)      # is the biggest loss.  -- the empty hall, every balance at zero; fade
    n = N()
    S("30_end", [PLAYER(3, "aSad", clips=[("headDown", -30)])], C([-1.0, 6.8, -12.5], [-1.4, 4.0, -1.5], [-1.0, 8.2, -16.0], [-1.4, 4.0, -1.5], fov=52), look="MG_DARK",
      setParams={"screen": "off", "bal": [0] * 8, "house": 0.0, "crowdLights": False, "timer": 0, "pspot": 3}, crowds=[],
      vfx=[black_out(n - 24, n)], sfx=[AMB("void_drone", -22), SFX("boom_low", 0, -14)])
    panel(tsec(125), END / 30 - 0.3, kind="banner", title="Trust is the real price.", lines=[], pos="top")

# two passes: the first finds every shot's cue, the second knows where each shot ends
story(); CUES[:] = [s.get("cue", s.get("cueT")) for s in shots]; NEXT.update({c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}); shots.clear()
story()
story_json = {"audio": "audio/million.wav", "width": 1080, "height": 1920, "names": [], "sfx": [], "endHoldFrames": HOLD, "shots": shots, "panels": PANELS,
              "captionLeadBlank": True, "blankGaps": 1.0}
json.dump(story_json, open(os.path.join(HERE, "story.json"), "w"), indent=1)
lens = [(s["id"], ((fr(NEXT[c]) if NEXT[c] is not None else END) - fr(c)) / 30) for s in shots for c in [s.get("cue", s.get("cueT"))]]
print(f"{len(shots)} shots, {len(PANELS)} panels, {END} frames ({END / 30:.2f} s); shortest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: x[1])[:6]) +
      "; longest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: -x[1])[:5]))
