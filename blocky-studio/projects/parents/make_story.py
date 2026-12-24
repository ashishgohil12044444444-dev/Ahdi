"""Writes story.json for "I Chose the Poorest One" (9:16, 1080x1920). usage: python3 projects/parents/make_story.py
Layout facts mirror src/engine/sets/parentsSets.ts:
  choosingDay: the stage x -10..10, z -31..-23, top y 1.2 (steps to z -21); the CHOOSING DAY arch at z -24 (sign y 14.4); the
    children's home behind (front z -40, its sign y 9.3). The aisle x -6..6; booths face it, counters' fronts at x +-12, centres z -15
    (GOLDWATCH left, GRAND MANSION right), -4, 7; a parent stands at x +-10.8. The corner: the man at (24, 18.5); bare tree (27.5, 16.8),
    stone wall along z 14.5 (x 18..31), crate with a carved horse (21.6, 16.6), old lamp post (20.2, 20.5), broken bench (26.8, 21.2).
  toyCottage: front wall z 0 (x -6..6), door x 1.6, lit window x -3 (y 2.35..4.85), bench in front of it (x -4.7..-1.3, z 1.2, seat
    y 1.5); fence at z 7 with the gate at x 0.6..2.8; the lane runs toward +Z along x 1.7.
  toyHome: the room x -7..7, z -6..6: bed x -6.85..-3.55, z -5.7..0; table (2.4, 2.6) with the lamp; stove (5.4, -4.2); the back
    door x 0.4..3.0 at z -6.2 (setParam door 0..1). The toy room x -10..10, z -6.4..-24: islands x +-(4.3..6.5), z -9.5..-18.5, the
    aisle x -4.2..4.2; rocking horse (3.2, -8.6), toy train (-2.8, -8.4); the shoe cabinet x -6.2..6.2, front z -22.2, top y 6.22
    with ten pairs (SHOE_X below) at z -23.19.
The look follows the earlier films: big characters, a lens of about 44 degrees, eye level, still cameras with a slight push, a cut
on almost every phrase, a warm directional key with real shadows and a soft vignette.
Yaw 0 faces +Z; yaw = atan2(dx, dz) in degrees. An avatar's left (L) is +X when it faces +Z."""
import json, os, math

HERE = os.path.dirname(os.path.abspath(__file__))
WJ = json.load(open(os.path.join(HERE, "words.json"), encoding="utf-8"))
W = WJ["words"]
def tsec(c): return c if isinstance(c, float) else W[c]["t"]
fr = lambda c: round(tsec(c) * 30)
HOLD = 70
END = round(WJ["speech_end"] * 30) + HOLD
shots, CUR, CUES, NEXT = [], {}, [], {}

SH = lambda f, e: {"focus": [round(f[0], 2), 0, round(f[1], 2)], "extent": e}
SCENES = {
    "plaza": dict(set="choosingDay", look="PA_DAY", setParams={}, shadow=SH((0, 0), 30)),
    "cottage": dict(set="toyCottage", look="PA_DUSK", setParams={}, shadow=SH((1, 6), 16)),
    "room": dict(set="toyHome", look="PA_LAMP", setParams={"door": 0, "lamp": 1, "toyLights": 0}, shadow=SH((0, 0), 9)),
    "toys": dict(set="toyHome", look="PA_TOYS", setParams={"door": 1, "lamp": 0, "toyLights": 1}, shadow=SH((0, -15), 12)),
}

# ---------------------------------------------------------------- helpers (as in the other stories)
def yaw_to(x, z, tx, tz): return round(math.degrees(math.atan2(tx - x, tz - z)), 1)
def lf(t): return round((t - tsec(CUR["cue"])) * 30)
def LF(w): return fr(w) - fr(CUR["cue"])
KIDS = {"me", "meNew", "bo", "lia"} | {f"k{i}" for i in range(1, 7)}
def A(ch, x, z, yaw=0, face="aCalm", faces=(), clips=(), **kw):
    """faces/clips: (local frame, v) pairs"""
    a = {"character": ch, "pos": [round(x, 2), round(z, 2)], "yaw": yaw, "faces": [{"f": 0, "v": face}] + [{"f": f, "v": v} for f, v in faces]}
    if ch in KIDS: a["scale"] = 0.8
    if clips: a["clips"] = [{"clip": c, "at": f} for c, f in clips]
    a.update({k: v for k, v in kw.items() if v is not None}); return a
def C(p0, t0, p1=None, t1=None, fov=44, ease="smooth", push=0.04):
    if p1 is None: p1 = [p0[i] + (t0[i] - p0[i]) * push for i in range(3)]
    return {"fov": fov, "keys": [{"u": 0, "pos": [round(v, 2) for v in p0], "target": [round(v, 2) for v in t0]},
                                 {"u": 1, "pos": [round(v, 2) for v in p1], "target": [round(v, 2) for v in (t1 or t0)], "ease": ease}]}
def cam(t, H, az, el=4, fov=44):
    """camera looking at t, far enough that H studs of height fill the frame. az: where the camera stands, degrees from +Z toward +X"""
    d = H / (2 * math.tan(math.radians(fov / 2))); a, e = math.radians(az), math.radians(el)
    return [t[0] + d * math.cos(e) * math.sin(a), t[1] + d * math.sin(e), t[2] + d * math.cos(e) * math.cos(a)], list(t)
def CF(t, H, az, el=4, fov=44, push=0.04, **kw): p, tt = cam(t, H, az, el, fov); return C(p, tt, fov=fov, push=push, **kw)
# the 9:16 frame is narrow (its width is 0.56 of the visible height): these sizes keep a head well inside it, never filling it
SZ = {"wide": (3.2, 12.0), "knees": (3.4, 9.6), "med": (3.9, 7.8), "close": (4.3, 6.4)}       # grown-ups: (aim height, visible height)
SZK = {"wide": (2.6, 9.6), "knees": (2.8, 7.8), "med": (3.2, 6.4), "close": (3.5, 5.4)}       # the kids (scale 0.8, big heads)
def ON(x, z, az, size="med", kid=False, el=3, y=0.0, push=0.04, fov=44, dy=0.0, H=None):
    ty, h = (SZK if kid else SZ)[size]; return CF((x, y + ty + dy, z), H or h, az, el, fov, push=push)
K = lambda *kv: [{"f": f, "v": v} for f, v in kv]
def black_in(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 1}, {"f": f1, "v": 0}]}
def black_out(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 0}, {"f": f1, "v": 1}]}
SFX = lambda t, at=0, g=-10: {"type": t, "at": at, "gain": g}
AMB = lambda t, g=-24: {"type": t, "dur": "shot", "gain": g}

def begin(cue): CUR.clear(); CUR["cue"] = cue
def N(): c = CUR["cue"]; nx = NEXT.get(c, "none"); return ((fr(nx) if nx is not None else END) - fr(c)) if NEXT and nx != "none" else 90
def S(id, scene, actors, camera, vfx=(), crowds=None, sfx=(), setParams=None, look=None, shadow=None, **kw):
    sc = json.loads(json.dumps(SCENES[scene]))
    sp = sc.pop("setParams", {}) or {}
    if setParams: sp.update(setParams)
    if look: sc["look"] = look
    if shadow: sc["shadow"] = shadow
    cue = CUR["cue"]
    s = {"id": id, **({"cueT": cue} if isinstance(cue, float) else {"cue": cue}), **sc, "setParams": sp, "actors": actors, "camera": camera,
         "motionBlur": "off", **kw}
    if vfx: s["vfx"] = list(vfx)
    if crowds: s["crowds"] = crowds
    if sfx: s["sfx"] = list(sfx)
    shots.append(s)
PANELS = []
def panel(t0, t1, **kw): PANELS.append({"t0": round(t0, 2), "t1": round(t1, 2), **kw})

# ---------------------------------------------------------------- the places and the people
MX, MZ = 24.0, 18.5                                   # the man's corner
MYAW = yaw_to(MX, MZ, 2, 6)                           # he faces the fair
STAGE_Y = 1.2
LINEUP = [("k4", -5.6, -25.4), ("k1", -4.2, -25.0), ("bo", -2.6, -25.3), ("me", -0.9, -25.0), ("lia", 0.9, -25.3), ("k2", 2.6, -25.1), ("k3", 4.2, -25.0), ("k5", 5.6, -25.3)]
KIDFACE = {"bo": "aGrin", "lia": "aSmile", "me": "aCalm", "k1": "aHappy", "k2": "aSmile", "k3": "aGrin", "k4": "aHappy", "k5": "aSmile"}
def lineup(over=None):
    out = [A("carer", 0, -27.2, 0, "aSmile", y=STAGE_Y)]
    for ch, x, z in LINEUP:
        o = {"face": KIDFACE[ch], **(over or {}).get(ch, {})}
        out.append(A(ch, x, z, o.pop("yaw", 0), y=STAGE_Y, **o))
    return out
BOOTHP = [("gold", -10.8, -15), ("lady", 10.8, -15), ("p1", -10.8, -4), ("p2", 10.8, -4), ("p3", -10.8, 7), ("p4", 10.8, 7)]
def parents(face="aSmile", clips=(("wave", 0),), aim=(0, -22), over=None):
    """aim None: each faces straight across the aisle"""
    out = []
    for i, (ch, x, z) in enumerate(BOOTHP):
        o = {"face": face, "clips": [(c, f + i * 3) for c, f in clips], **(over or {}).get(ch, {})}
        out.append(A(ch, x, z, o.pop("yaw", (-90 if x > 0 else 90) if aim is None else yaw_to(x, z, *aim)), **o))
    return out
def MAN(face="aCalm", x=MX, z=MZ, yaw=MYAW, **kw): return A("man", x, z, yaw, face, **kw)
CROWD = lambda seed=3: [{"palette": "city", "count": 26, "seed": seed, "area": [-31, -30, -19, 12], "mood": "calm"},
                        {"palette": "city", "count": 22, "seed": seed + 1, "area": [19, -30, 31, 10], "mood": "calm"}]
# the ten pairs on the cabinet top (as SHOE_X in parentsSets.ts)
SC = [0.3 + 0.4 * k / 9 for k in range(10)]
_w = [2.16 * s for s in SC]; _x = -(sum(_w) + 0.14 * 9) / 2; SHOE_X = []
for w in _w: SHOE_X.append(_x + w / 2); _x += w + 0.14
SHOE_Z, SHOE_Y = -23.19, 6.22

# ======================================================================= the story
def story():
    PANELS.clear()
    # ---- 1. the world ------------------------------------------------------------------------------------------------------
    begin(0)         # In this world,  -- the whole square: booths, bunting, the arch, the children's home at the end
    n = N()
    S("01_square", "plaza", lineup() + parents(clips=()),
      C([1.5, 5.2, 21.0], [0, 6.4, -26], [1.5, 5.2, 18.6], [0, 6.4, -26], fov=46), vfx=[black_in(0, 12)],
      shadow=SH((0, -6), 30), crowds=CROWD(), sfx=[AMB("crowd_murmur", -26), SFX("chime_gold", 6, -26)])
    begin(3)         # nobody is born into a family.  -- the children's home; the kids lined up on the stage
    n = N()
    S("01b_home", "plaza", lineup({"me": dict(face="aCalm", clips=[("glanceR", 40)])}),
      C([0, 4.3, -11.0], [0, 6.6, -36], [0, 4.3, -12.6], [0, 6.6, -36], fov=46),
      shadow=SH((0, -28), 16), sfx=[AMB("crowd_murmur", -26)])
    begin(9)         # When you turn ten,  -- me on the stage, looking out at the square
    n = N()
    S("02_me", "plaza", lineup({"me": dict(face="aCalm", faces=[(14, "aNervous")], look=[0.02, 0])}),
      ON(-0.9, -25.0, 10, "knees", kid=True, y=STAGE_Y, el=2), shadow=SH((0, -26), 10), sfx=[AMB("crowd_murmur", -26)])
    begin(13)        # you choose your own parents.  -- the CHOOSING DAY arch over the kids
    n = N()
    S("03_arch", "plaza", lineup({"bo": dict(clips=[("cheerLoop", 4)]), "k3": dict(clips=[("cheerLoop", 0)])}),
      C([0, 4.4, -3.6], [0, 8.4, -24], [0, 4.4, -4.6], [0, 8.6, -24], fov=46), shadow=SH((0, -25), 14),
      sfx=[AMB("crowd_murmur", -24), SFX("crowd_cheer", 2, -22)])
    begin(18)        # On Choosing Day,  -- the booths down the right side, the parents waving across the aisle
    n = N()
    S("04_booths", "plaza", parents(aim=None),
      ON(11.6, -4.6, -52, "knees", el=3, H=11.5), shadow=SH((9, -4), 14), crowds=CROWD(),
      sfx=[AMB("crowd_murmur", -22)])
    begin(21)        # every kid ran to the rich ones.  -- they race down the aisle past the camera; I stay on the steps
    n = N()
    runs = [("bo", (-1.2, -20.4), (-3.2, -7.4)), ("lia", (1.4, -20.6), (3.0, -7.8)), ("k1", (-3.2, -21.0), (-4.6, -9.6)),
            ("k2", (3.4, -21.2), (4.8, -9.8)), ("k3", (-2.2, -22.4), (-1.8, -11.2)), ("k4", (2.4, -22.6), (2.0, -11.6))]
    kids = [A(ch, *a, yaw_to(*a, *b), KIDFACE[ch], clips=[("runLeaning", 0)], path=[{"f": 0, "pos": list(a)}, {"f": n, "pos": list(b)}]) for ch, a, b in runs]
    S("05_run", "plaza", kids + [A("me", 0.2, -20.0, 0, "aCalm", faces=[(30, "aNervous")], clips=[("glanceR", 18)])] + parents(clips=(("beckon", 0),), aim=(0, -18)),
      C([0.6, 4.4, 2.0], [0, 3.0, -16], [0.6, 4.4, 1.2], [0, 3.0, -16], fov=46), shadow=SH((0, -12), 18), crowds=CROWD(),
      sfx=[AMB("crowd_murmur", -22), SFX("crowd_cheer", 0, -16), SFX("whoosh_quick", 2, -22)])
    begin(28)        # The man with the golden watch.  -- he admires his watch in front of the GOLDWATCH painting; a kid gazes up
    n = N()
    GY = 100
    S("06_gold", "plaza", [A("gold", -10.8, -15, GY, "aSmirk", clips=[("admireWatch", 4)]), A("bo", -8.4, -13.4, yaw_to(-8.4, -13.4, -10.8, -15), "aSparkle")],
      ON(-10.4, -14.6, GY + 24, "knees", el=4), shadow=SH((-10, -15), 10), crowds=CROWD(), sfx=[AMB("crowd_murmur", -26), SFX("glint_ting", 12, -16)])
    begin(34)        # The lady with the giant mansion.  -- hands on hips in front of the mansion painting; a kid gazes up
    n = N()
    S("07_lady", "plaza", [A("lady", 10.8, -15, -GY, "aSmile", clips=[("proud", 4)]), A("lia", 8.4, -13.4, yaw_to(8.4, -13.4, 10.8, -15), "aSparkle")],
      ON(10.4, -14.6, -GY - 50, "knees", el=3), shadow=SH((10, -15), 10), crowds=CROWD(), sfx=[AMB("crowd_murmur", -26), SFX("chime_gold", 8, -22)])
    # ---- 2. the man in the corner --------------------------------------------------------------------------------------------
    begin(40)        # But in the corner  -- the fair on the left, and off on the right, one man alone
    n = N()
    S("08_corner", "plaza", [MAN("aCalm")] + parents(clips=()),
      C([11.0, 4.6, 29.5], [23.6, 3.8, 18.2], [11.3, 4.6, 28.6], [23.6, 3.8, 18.2], fov=42), shadow=SH((20, 16), 16), crowds=CROWD(),
      sfx=[AMB("crowd_murmur", -30), AMB("wind_low", -32)])
    begin(46)        # a man in a patched coat.  -- him, knees up: the patches, the worn boots
    n = N()
    S("09_man", "plaza", [MAN("aCalm", faces=[(26, "aSad")])], ON(MX, MZ, MYAW + 24, "knees", el=3), shadow=SH((MX, MZ), 9),
      sfx=[AMB("crowd_murmur", -32), AMB("wind_low", -30)])
    begin(51)        # Every year, he came.  -- over his shoulder: the fair he comes to watch, every year
    n = N()
    S("10_waits", "plaza", [MAN("aSad")] + parents(), C([30.4, 6.2, 26.0], [12.0, 3.0, 10.0], [30.0, 6.2, 25.6], [12.0, 3.0, 10.0], fov=42),
      shadow=SH((20, 16), 14), crowds=CROWD(), sfx=[AMB("crowd_murmur", -30), SFX("wind_low", 0, -24)])
    begin(55)        # Every year, nobody chose him.  -- families stroll past behind him; his head goes down
    n = N()
    walkers = [A("p3", 31.0, 23.6, -90, "aSmile", clips=[("walk", 0)], path=[{"f": 0, "pos": [31.0, 23.6]}, {"f": n, "pos": [22.0, 23.6]}]),
               A("k3", 31.2, 25.0, -90, "aHappy", clips=[("walk", 4)], path=[{"f": 0, "pos": [31.2, 25.0]}, {"f": n, "pos": [22.2, 25.0]}]),
               A("p4", 26.0, 24.4, -90, "aSmile", clips=[("walk", 8)], path=[{"f": 0, "pos": [26.0, 24.4]}, {"f": n, "pos": [17.0, 24.4]}])]
    S("11_nobody", "plaza", [MAN("aSad", clips=[("headDown", LF(57) - 2)])] + walkers,
      ON(MX, MZ, MYAW + 16, "knees", el=3, H=10.4), shadow=SH((24, 20), 10), sfx=[AMB("crowd_murmur", -30), AMB("wind_low", -30)])
    begin(60)        # My friends laughed.  -- Bo and Lia laugh and point at him
    n = N()
    BO, LIA = (12.0, 14.6), (12.9, 16.4)
    fy = lambda p: yaw_to(*p, MX, MZ)
    S("12_laugh", "plaza", [A("bo", *BO, fy(BO), "aLaugh", clips=[("pointLaugh", 0)]), A("lia", *LIA, fy(LIA), "aLaugh", clips=[("laughHard", 2)])],
      ON(12.4, 15.5, fy((12.4, 15.5)) + 50, "knees", kid=True, el=3, H=8.6), shadow=SH((12.4, 16), 8), sfx=[AMB("crowd_murmur", -28)])
    begin(63)        # Him? He can't even buy you shoes!  -- Bo says it, pointing
    n = N()
    S("13_bo", "plaza", [A("bo", *BO, fy(BO), "aMock", clips=[("pointAt", 0)], talk=[[0, LF(69) + 10]]), A("lia", *LIA, fy(LIA), "aLaugh", clips=[("laughHard", 0)])],
      ON(*BO, fy(BO) + 34, "med", kid=True, el=1), shadow=SH(BO, 7), sfx=[AMB("crowd_murmur", -30)])
    # ---- 3. I chose him ------------------------------------------------------------------------------------------------------
    begin(70)        # I walked past the golden watches...  -- the rich parents beckon; I walk past them
    n = N()
    a, b = (13.6, 14.4), (19.6, 16.6)
    S("14_past", "plaza", [A("me", *a, yaw_to(*a, *b), "aCalm", clips=[("walk", 0)], path=[{"f": 0, "pos": list(a)}, {"f": n, "pos": list(b)}]),
                           A("gold", 15.0, 11.4, 10, "aSmile", clips=[("beckon", 0)]), A("lady", 18.2, 12.2, -10, "aSmile", clips=[("beckon", 4)]),
                           MAN("aCalm")],
      C([15.0, 4.4, 26.5], [16.8, 3.2, 14.4], [16.4, 4.4, 26.0], [17.8, 3.2, 14.6], fov=44), shadow=SH((17, 15), 10),
      sfx=[AMB("crowd_murmur", -30), SFX("glint_ting", 6, -20)])
    begin(76)        # and took his hand.  -- I reach up; he looks down at my hand
    n = N()
    ME3 = (21.8, 17.4)
    MY3 = yaw_to(MX, MZ, *ME3)
    S("15_hand", "plaza", [A("me", *ME3, yaw_to(*ME3, MX, MZ), "aSmile", clips=[("reachForward", 4)]),
                           MAN("aShock", yaw=MY3, faces=[(30, "aSparkle")], clips=[("headDown", 4), ("reachForward", 14)])],
      ON(23.5, 18.2, MY3 + 50, "knees", el=3, H=10.6), shadow=SH((23, 18), 8), sfx=[AMB("crowd_murmur", -32), AMB("wind_low", -34)])
    begin(26.75)     # (the beat)  -- his face: nobody ever chose him; and now a smile
    n = N()
    S("16_face", "plaza", [MAN("aSparkle", yaw=MY3, faces=[(12, "aSmile")], clips=[("headDown", -30), ("headUp", 4)])],
      ON(MX, MZ, MY3 + 14, "med", el=1), shadow=SH((MX, MZ), 6), sfx=[AMB("crowd_murmur", -34), SFX("chime_gold", 2, -24)])
    # ---- 4. his house -------------------------------------------------------------------------------------------------------
    begin(80)        # His house was tiny.  -- dusk: up the lane hand in hand to the one lit window
    n = N()
    S("17_lane", "cottage", [A("man", 2.7, 15.4, 180, "aSmile", clips=[("walk", 0), ("holdHandL", 0)], path=[{"f": 0, "pos": [2.7, 15.4]}, {"f": n, "pos": [2.7, 12.6]}]),
                             A("me", 0.4, 15.4, 180, "aSmile", clips=[("walk", 6), ("holdHandR", 0)], path=[{"f": 0, "pos": [0.4, 15.4]}, {"f": n, "pos": [0.4, 12.6]}])],
      C([1.9, 5.0, 27.0], [1.0, 4.6, 2.0], [1.9, 5.0, 25.8], [1.0, 4.6, 2.0], fov=44), shadow=SH((1.5, 8), 14),
      sfx=[AMB("cricket", -26), AMB("wind_low", -34), SFX("gate_creak", 14, -24)])
    begin(84)        # One room.  -- inside: the one room
    n = N()
    S("18_room", "room", [A("man", 0.8, -2.6, -40, "aSmile"), A("me", -3.0, -1.4, 150, "aCalm", clips=[("lookAround", 0)])],
      C([-5.6, 4.8, 5.4], [2.0, 3.0, -3.2], [-5.3, 4.8, 5.0], [2.0, 3.0, -3.2], fov=50), shadow=SH((0, -1), 9), sfx=[AMB("fire", -30)])
    begin(86)        # One lamp.  -- the lamp on the table, one cup, one plate, a half-carved horse
    n = N()
    S("19_lamp", "room", [], ON(3.0, 2.3, 168, "close", el=8, H=4.6, y=-1.4), shadow=SH((2.4, 2.6), 5), sfx=[AMB("fire", -28)])
    begin(88)        # One bed.  -- the bed under its patched quilt; an empty frame on the wall
    n = N()
    S("20_bed", "room", [], CF((-5.0, 2.9, -2.6), 6.4, 52, 8, 44), shadow=SH((-5, -3), 6), sfx=[AMB("fire", -30)])
    begin(90)        # Then he opened a door.  -- the back door swings open; warm light
    n = N()
    S("21_door", "room", [A("man", 3.8, -4.9, -150, "aCalm", clips=[("reachForward", 2)]), A("me", -1.0, -2.2, 160, "aCalm", faces=[(30, "aShock")])],
      C([-2.0, 4.1, 4.2], [1.7, 3.2, -6.2], [-1.7, 4.1, 3.4], [1.7, 3.2, -6.2], fov=46),
      setParams={"door": [{"f": 10, "v": 0}, {"f": 46, "v": 1, "ease": "easeInOutSine"}], "toyLights": 0.7}, shadow=SH((0.5, -3), 8),
      sfx=[AMB("fire", -30), SFX("gate_creak", 10, -14)])
    # ---- 5. the toy room (every camera stays inside it: x -4.2..4.2 in the aisle, z -6.8..-22) --------------------------------
    begin(33.3)      # (the pause) Shelves.  -- just inside the door: the left island and the wall shelves, toys on every shelf; me small
    n = N()
    S("22_shelves", "toys", [A("me", -0.4, -10.2, -142, "aShock")],
      C([1.7, 4.8, -7.0], [-6.0, 4.4, -15.5], [1.5, 4.8, -8.0], [-6.0, 4.6, -15.5], fov=48, ease="easeOutSine"), shadow=SH((-3, -12), 12),
      sfx=[AMB("clock_tick", -30), SFX("chime_gold", 0, -18)])
    begin(96)        # Thousands of tiny  -- me, looking all round, the toys behind me
    n = N()
    S("23_awe", "toys", [A("me", -2.4, -14.0, 50, "aSparkle", clips=[("lookUp", 0), ("lookAround", 10)])],
      ON(-2.4, -14.0, 40, "med", kid=True, el=2, fov=50), shadow=SH((-2, -14), 8), sfx=[AMB("clock_tick", -30)])
    begin(99)        # wooden toys.  -- along a shelf: horses, trains, boats, bears
    n = N()
    S("24_toys", "toys", [], C([-0.8, 4.0, -10.4], [4.35, 3.6, -11.6], [-0.8, 4.0, -14.0], [4.35, 3.6, -15.2], fov=40, ease="linear"),
      shadow=SH((4, -13), 6), sfx=[AMB("clock_tick", -30)])
    begin(101)       # He had made one, every single day.  -- over my shoulder: he holds out a carved horse
    n = N()
    MN, MEh = (0.5, -17.4), (0.1, -14.6)
    S("25_gift", "toys", [A("man", *MN, 8, "aSmile", clips=[("handOver", 4)], prop="toyHorse"),
                          A("me", *MEh, 186, "aSparkle", clips=[("reachForward", 22)])],
      C([2.1, 4.6, -8.4], [0.3, 3.8, -17.4], [2.0, 4.6, -9.0], [0.3, 3.8, -17.4], fov=46), shadow=SH((0.3, -16), 8),
      sfx=[AMB("clock_tick", -30), SFX("pop_soft", 26, -24)])
    begin(108)       # Just in case... someone ever chose me.  -- him, soft
    n = N()
    S("26_justincase", "toys", [A("man", *MN, 8, "aSad", faces=[(LF(111), "aSmile")], talk=[[0, LF(110) + 10], [LF(111) - 2, n + 4]])],
      ON(*MN, 14, "med", el=1, fov=50, H=7.2), shadow=SH(MN, 6), sfx=[AMB("clock_tick", -30)])
    begin(113)       # chose me.  -- me, holding the horse, my eyes wet
    n = N()
    S("27_me", "toys", [A("me", *MEh, 186, "aCry", faces=[(26, "aSmile")], clips=[("reachForward", -20)], prop="toyHorse")],
      ON(*MEh, 200, "med", kid=True, el=1, fov=50), shadow=SH(MEh, 6), sfx=[AMB("clock_tick", -30), SFX("heartbeat_slow", 6, -30)])
    # ---- 6. the shoes -------------------------------------------------------------------------------------------------------
    begin(115)       # And on the top shelf,  -- the two of us look up at the cabinet
    n = N()
    S("28_shelf", "toys", [A("man", -1.0, -18.8, 180, "aCalm", clips=[("lookUp", 4)]), A("me", 1.0, -18.4, 180, "aCalm", clips=[("lookUp", 0)], prop="toyHorse")],
      C([0.2, 6.6, -11.0], [0, 5.4, -23.4], [0.2, 6.6, -12.0], [0, 5.5, -23.4], fov=50), shadow=SH((0, -20), 9), sfx=[AMB("clock_tick", -30)])
    begin(120)       # ten pairs of little shoes.  -- along the top shelf, from the tiniest
    n = N()
    S("29_shoes", "toys", [], C([SHOE_X[0] - 0.2, 7.1, -18.3], [SHOE_X[0] - 0.2, 6.55, SHOE_Z], [SHOE_X[4], 7.1, -18.3], [SHOE_X[4], 6.55, SHOE_Z], fov=40, ease="linear"),
      shadow=SH((0, -22), 8), sfx=[AMB("clock_tick", -28), SFX("chime_gold", 4, -24)])
    begin(125)       # One for every year.  -- on to the biggest, the tenth
    n = N()
    S("30_shoes", "toys", [], C([SHOE_X[5], 7.1, -18.3], [SHOE_X[5], 6.55, SHOE_Z], [SHOE_X[9], 7.0, -18.8], [SHOE_X[9], 6.6, SHOE_Z], fov=40, ease="easeOutSine"),
      shadow=SH((0, -22), 8), sfx=[AMB("clock_tick", -28)])
    begin(49.6)      # (the pause) The last pair  -- new boots on my feet
    n = N()
    S("31_feet", "toys", [A("meNew", 0.6, -17.0, 16, "aHappy", clips=[("bounce", 8)])],
      C([2.4, 1.25, -11.3], [0.6, 1.0, -17.0], [2.3, 1.25, -11.7], [0.6, 1.0, -17.0], fov=40), shadow=SH((0.6, -17), 5),
      sfx=[AMB("clock_tick", -30), SFX("pop_soft", 10, -22)])
    begin(133)       # (fit) me perfectly.  -- me in my boots, bouncing; him, proud
    n = N()
    S("32_fit", "toys", [A("meNew", 0.6, -17.0, 16, "aHappy", clips=[("bounce", 0)]), A("man", -1.8, -18.2, 40, "aSmile", clips=[("proud", 4)])],
      ON(-0.5, -17.4, 8, "wide", el=3, H=9.0, fov=50), shadow=SH((-0.5, -17.6), 8), sfx=[AMB("clock_tick", -30), SFX("family_laugh", 4, -26)])
    # ---- 7. the richest parent -------------------------------------------------------------------------------------------------
    begin(135)       # In this world, the richest parent  -- the hug, with the shoes behind us
    n = N()
    S("33_hug", "toys", [A("man", -2.0, -18.0, 0, "aClosed", faces=[(30, "aSmile")], clips=[("hug", 6)]), A("meNew", -2.0, -16.75, 180, "aClosed", clips=[("hug", 2)])],
      ON(-2.0, -17.4, -12, "knees", el=10, fov=50), shadow=SH((0.3, -17), 7), sfx=[AMB("clock_tick", -32)])
    begin(143)       # isn't the one with the most money.  -- back at the square: the gold watch at his booth, a kid bored beside him
    n = N()
    S("34_gold", "plaza", [A("gold", -10.8, -15, GY, "aDeadpan", clips=[("admireWatch", -8)]), A("bo", -8.4, -13.4, 150, "aDeadpan", clips=[("headDown", 6)])],
      ON(-10.4, -14.6, GY + 24, "knees", el=4), shadow=SH((-10, -15), 10), sfx=[AMB("crowd_murmur", -30), SFX("clock_tick", 0, -22)])
    begin(148)       # It's the one who never stopped waiting for you.  -- dusk, the two of us at his door, hand in hand; the camera drifts back; fade
    n = N()
    S("35_home", "cottage", [A("man", -0.6, 4.4, 14, "aSmile", faces=[(40, "aClosed"), (80, "aSmile")], clips=[("holdHandL", 0), ("headDown", 30)]),
                             A("meNew", 1.2, 4.5, -16, "aHappy", faces=[(50, "aSmile")], clips=[("holdHandR", 0), ("lookUp", 20)])],
      C([1.4, 3.9, 10.6], [0.3, 3.5, 3.0], [1.7, 4.6, 16.8], [0.1, 3.9, 3.0], fov=44, ease="easeInOutSine"), setParams={"window": 0.6},
      lookOverrides={"lights": {"hemi": {"sky": "#9aa8d4", "ground": "#5a463a", "intensity": 1.15}, "key": {"color": "#ffb478", "intensity": 2.0, "from": [0.15, 0.55, 0.82], "shadow": True}}},
      shadow=SH((-3, 2), 8), vfx=[black_out(n - 26, n)], sfx=[AMB("cricket", -24), AMB("wind_low", -34)])
    panel(tsec(156) + 0.9, END / 30 - 0.4, kind="banner", title="He never stopped waiting.", lines=[], pos="top")

# two passes: the first finds every shot's cue, the second knows where each shot ends
story(); CUES[:] = [s.get("cue", s.get("cueT")) for s in shots]; NEXT.update({c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}); shots.clear()
story()
story_json = {"audio": "audio/parents.wav", "width": 1080, "height": 1920, "names": [], "sfx": [], "endHoldFrames": HOLD, "shots": shots, "panels": PANELS,
              "captionLeadBlank": True, "blankGaps": 1.0}
json.dump(story_json, open(os.path.join(HERE, "story.json"), "w"), indent=1)
lens = [(s["id"], ((fr(NEXT[c]) if NEXT[c] is not None else END) - fr(c)) / 30) for s in shots for c in [s.get("cue", s.get("cueT"))]]
print(f"{len(shots)} shots, {len(PANELS)} panels, {END} frames ({END / 30:.2f} s); shortest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: x[1])[:6]) +
      "; longest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: -x[1])[:5]))
