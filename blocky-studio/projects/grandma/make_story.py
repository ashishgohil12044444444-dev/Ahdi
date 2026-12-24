"""Writes story.json for the grandma story (16:9, 1920x1080, about 12 minutes, in three parts). usage: python3 projects/grandma/make_story.py
Shots are cut on the narration's words: `w("G023", "carp")` is the index of the word "carp" in line G023 (voice_lines.txt), so the
storyboard survives a new take. The story itself is in part1.py, part2.py and part3.py; this file holds the helpers.
The camera follows the reference: a wide lens close to the actors, eye level or a little above, static with at most a slight push,
a cut on almost every phrase, no views from overhead, no shake, no motion blur. Set coordinates: src/engine/sets/grandmaSets*.ts.
Yaw 0 faces +Z; yaw = atan2(dx, dz) in degrees. An avatar's left (L) is +X when it faces +Z.
GM_WORDS / GM_LINES (environment) point at other word timings (a stand-in while the voice is being made)."""
import json, os, math, re

HERE = os.path.dirname(os.path.abspath(__file__))
WJ = json.load(open(os.environ.get("GM_WORDS") or os.path.join(HERE, "words.json"), encoding="utf-8"))
LJ = json.load(open(os.environ.get("GM_LINES") or os.path.join(HERE, "audio", "lines.json"), encoding="utf-8"))
W = WJ["words"]
norm = lambda s: re.sub(r"[^a-z0-9']", "", s.lower().replace("’", "'"))
LW, LINE = {}, {}
_k = 0
for ln in LJ:
    n = len([x for x in re.sub(r"\.\.\.", " ", ln["text"]).split() if norm(x)])
    LW[ln["id"]] = list(range(_k, _k + n)); LINE[ln["id"]] = ln; _k += n
assert _k == len(W), (_k, len(W))

def w(lid, key=0, nth=0):
    """a word of a line: by position (0 = first, -1 = last) or by its text (the nth time it comes in that line)"""
    idx = LW[lid]
    if isinstance(key, int): return idx[key]
    hits = [i for i in idx if norm(W[i]["w"]) == norm(key)]
    if len(hits) <= nth: raise KeyError(f"{lid}: no '{key}' (#{nth}) in: {LINE[lid]['text']}")
    return hits[nth]
def tsec(c): return c if isinstance(c, float) else W[c]["t"]
def tend(i): return W[i]["end"]
fr = lambda c: round(tsec(c) * 30)
HOLD = 120
END = round(WJ["speech_end"] * 30) + HOLD
shots, CUR, CUES, NEXT, PANELS = [], {}, [], {}, []

# ---------------------------------------------------------------- the places
SH = lambda f, e: {"focus": list(f), "extent": e}
SCENES = {
    "hosp":    dict(set="hospital", look="GM_HOSP", setParams={"mom": True}, shadow=SH((-2, 0, -4), 18)),
    "house":   dict(set="grannyHouse", look="GM_HOME", setParams={}, shadow=SH((-6, 0, 0), 26)),
    "living":  dict(set="grannyHouse", look="GM_HOME", setParams={}, shadow=SH((7, 0, 1), 16)),
    "kitchen": dict(set="grannyHouse", look="GM_HOME", setParams={}, shadow=SH((-10, 0, -2), 16)),
    "yard":    dict(set="grannyYard", look="GM_DAY", setParams={"patch": 0.1}, shadow=SH((-6, 0, -6), 26)),
    "cellar":  dict(set="cellar", look="GM_CELLAR", setParams={}, shadow=SH((0, 0, 0), 16)),
    "village": dict(set="village", look="GM_DAY", setParams={}, shadow=SH((40, 0, 0), 30)),
    "lot":     dict(set="parkingLot", look="GM_DAY", setParams={}, shadow=SH((-6, 0, -4), 30)),
    "gym":     dict(set="schoolGym", look="GM_GYM", setParams={}, shadow=SH((0, 0, 0), 30)),
    "weights": dict(set="schoolGym", look="GM_GYM", setParams={}, shadow=SH((72, 0, -2), 16)),
    "school":  dict(set="schoolGrounds", look="GM_DAY", setParams={}, shadow=SH((0, 0, 20), 40)),
    "contest": dict(set="contestField", look="GM_DAY", setParams={}, shadow=SH((0, 0, 0), 34)),
    "ski":     dict(set="skiCourse", look="GM_SNOW", setParams={}, shadow=SH((-40, 0, 0), 40)),
    "station": dict(set="skiCourse", look="GM_SNOW", setParams={}, shadow=SH((52, 0, -20), 26)),
    "woods":   dict(set="skiCourse", look="GM_SEPIA", setParams={}, shadow=SH((-190, 0, 0), 30)),
}

# ---------------------------------------------------------------- helpers
def yaw_to(x, z, tx, tz): return round(math.degrees(math.atan2(tx - x, tz - z)), 1)
def fwd(x, z, yaw, d): a = math.radians(yaw); return round(x + math.sin(a) * d, 3), round(z + math.cos(a) * d, 3)
def side(x, z, yaw, d): a = math.radians(yaw); return round(x + math.cos(a) * d, 3), round(z - math.sin(a) * d, 3)   # +d = the actor's left
AT = lambda f: -1000 - f
def _when(v): return {"word": v} if v >= 0 else {"f": -v - 1000}
def A(ch, x, z, yaw=0, face="neutralTalk", faces=(), clips=(), talk=None, **kw):
    """faces / clips: (when, v) pairs; when is a word index, or AT(local frame)"""
    a = {"character": ch, "pos": [round(x, 3), round(z, 3)], "yaw": round(yaw, 1), "faces": [{"f": 0, "v": face}] + [{**_when(t), "v": v} for t, v in faces]}
    if clips: a["clips"] = [({"clip": c, "word": t} if t >= 0 else {"clip": c, "at": -t - 1000}) for c, t in clips]
    if talk: a["talk"] = list(talk)
    a.update({k: v for k, v in kw.items() if v is not None}); return a
def LF(c): return fr(c) - fr(CUR["cue"])            # a word (or a time) -> local frame of the current shot
def lf(t): return round((t - tsec(CUR["cue"])) * 30)
def C(p0, t0, p1=None, t1=None, fov=62, ease="smooth", push=0.035):
    if p1 is None: p1 = [p0[i] + (t0[i] - p0[i]) * push for i in range(3)]
    return {"fov": fov, "keys": [{"u": 0, "pos": [round(v, 2) for v in p0], "target": [round(v, 2) for v in t0]}, {"u": 1, "pos": [round(v, 2) for v in p1], "target": [round(v, 2) for v in (t1 or t0)], "ease": ease}]}
def TK(keys, fov=62):
    return {"fov": fov, "keys": [{"f": k[0], "pos": list(k[1]), "target": list(k[2]), **({"ease": k[3] if len(k) > 3 else "linear"} if i else {})} for i, k in enumerate(keys)]}
K = lambda *kv: [{"f": f, "v": v} for f, v in kv]
R = lambda *kv: [{"f": f, "v": [p, r]} for f, p, r in kv]
AIR = lambda *kv: [{"f": f, "pos": [x, y, z]} for f, x, y, z in kv]
SFX = lambda t, at=None, word=None, g=-10: {"type": t, **({"at": max(0, at or 0)} if word is None else {"word": word}), "gain": g}
AMB = lambda t, g=-22: {"type": t, "dur": "shot", "gain": g}
def black_in(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 1}, {"f": f1, "v": 0}]}
def black_out(f0, f1): return {"type": "fade", "color": "#000000", "keys": [{"f": f0, "v": 0}, {"f": f1, "v": 1}]}
def white_flash(f0, f1): return {"type": "fade", "color": "#ffffff", "keys": [{"f": f0, "v": 0}, {"f": f0 + 2, "v": 0.85}, {"f": f1, "v": 0}]}
def SPRAY(pos, start, kind="drops", **kw): return {"type": "spray", "pos": list(pos), "start": start, "kind": kind, **kw}
def DUST(pos, start, **kw): return {"type": "dustBurst", "pos": list(pos), "start": start, **kw}
def DIZZY(pos, start, life=90, **kw): return {"type": "dizzy", "pos": list(pos), "start": start, "life": life, **kw}
def IMPACT(pos, start, **kw): return {"type": "impact", "pos": list(pos), "start": start, **kw}
def THING(kind, keys, **kw):
    """keys: (frame, pos, rot, ease) - rot in degrees [x, y, z]"""
    return {"type": "thing", "kind": kind, "keys": [{"f": f, "pos": [round(v, 3) for v in p], "rot": list(r), **({"ease": e} if e else {})} for f, p, r, e in keys], **({"scale": SMALL[kind]} if kind in SMALL else {}), **kw}
SMALL = {"bunny": 0.45}                                     # things that stand alone at the size a hand holds them
def STILL(kind, pos, rot=(0, 0, 0), **kw): return {"type": "thing", "kind": kind, "pos": [round(v, 3) for v in pos], "rot": list(rot), **({"scale": SMALL[kind]} if kind in SMALL else {}), **kw}
def ARC(kind, f0, f1, p0, p1, h=2.0, r0=(0, 0, 0), r1=(0, 0, 0), before=True, **kw):
    """a thrown thing: still at p0 until f0 (hidden then unless before), a lob peaking h above the higher end, at p1 from f1 on"""
    mid = [(p0[i] + p1[i]) / 2 for i in range(3)]; mid[1] = max(p0[1], p1[1]) + h
    rm = [(r0[i] + r1[i]) / 2 for i in range(3)]
    keys = [(0, p0, r0, None), (f0, p0, r0, None), ((f0 + f1) // 2, mid, rm, "easeOutQuad"), (f1, p1, r1, "easeInQuad")]
    if f0 <= 0: keys = keys[1:]; keys[0] = (0, p0, r0, None)
    out = THING(kind, keys, **kw)
    if not before: out["show"] = [max(0, f0), 99999]
    return out
def LABEL(lines, pos, rot=(0, 0, 0), size=(4, 1.4), bg="#ffffff", color="#1c2430", show=None, **kw):
    d = {"type": "label", "lines": list(lines), "pos": list(pos), "rot": list(rot), "size": list(size), "bg": bg, "color": color, **kw}
    if show: d["show"] = list(show)
    return d
def ROPE(pts, sag=0.05, show=None, taps=None, width=None, color=None):
    d = {"type": "rope", "pts": pts, "sag": sag}
    if show: d["show"] = list(show)
    if taps: d["taps"] = list(taps)
    if width: d["width"] = width
    if color: d["color"] = color
    return d
PK_ = lambda *kv: {"keys": [{"f": f, "pos": list(p), **({"ease": e} if e else {})} for f, p, e in kv]}   # a moving rope point

def begin(cue): CUR.clear(); CUR["cue"] = cue
def N():
    c = CUR["cue"]; nx = NEXT.get(c, "none")
    return ((fr(nx) if nx is not None else END) - fr(c)) if NEXT and nx != "none" else 90
def S(id, scene, actors, camera, vfx=(), crowds=(), sfx=(), setParams=None, look=None, shadow=None, **kw):
    sc = json.loads(json.dumps(SCENES[scene]))
    sp = sc.pop("setParams", {}) or {}
    if setParams: sp.update(setParams)
    if look: sc["look"] = look
    if shadow: sc["shadow"] = shadow
    cue = CUR["cue"]
    s = {"id": id, **({"cueT": cue} if isinstance(cue, float) else {"cue": cue}), **sc, "setParams": sp, "actors": actors, "camera": camera, "motionBlur": "off", **kw}
    if vfx: s["vfx"] = list(vfx)
    if crowds: s["crowds"] = list(crowds)
    if sfx: s["sfx"] = list(sfx)
    shots.append(s)
def panel(t0, t1, **kw): PANELS.append({"t0": round(t0, 2), "t1": round(t1, 2), **kw})
def AGE(text, sub=None, dur=2.2):
    """the age card at the top of the frame, from the current shot's start"""
    t0 = tsec(CUR["cue"]) + 0.05; panel(t0, t0 + dur, kind="banner", title=text, lines=[sub] if sub else [], pos="top")

# ---------------------------------------------------------------- framing (16:9): a visible height H at the actor
FOV = 62
SZ = {"wide": (2.8, 16.0), "full": (2.7, 9.0), "med": (3.2, 7.0), "close": (4.0, 4.8), "tight": (4.4, 3.4)}
HS = lambda s: s if s >= 1 else 0.4 + 0.6 * s           # small people are framed a little looser than their size
def cam(t, H, az, el=8, fov=FOV):
    """the camera looking at t from far enough that H studs of height fill the frame. az: where it stands, degrees from +Z toward +X"""
    d = H / (2 * math.tan(math.radians(fov / 2))); a, e = math.radians(az), math.radians(el)
    return [round(t[0] + d * math.cos(e) * math.sin(a), 2), round(t[1] + d * math.sin(e), 2), round(t[2] + d * math.cos(e) * math.cos(a), 2)], [round(v, 2) for v in t]
def P(x, z, az, size="med", y=0.0, el=8, s=1.0, dy=0.0, H=None, push=0.035, fov=FOV, ox=0.0, oz=0.0):
    """an actor of scale s at (x, z), framed at a size: wide, full, med (knees up), close (chest up), tight (the face)"""
    ty, h = SZ[size]; p, t = cam((x + ox, y + ty * s + dy, z + oz), H or h * HS(s), az, el, fov); return C(p, t, fov=fov, push=push)
def PK(f, x, z, az, size="med", y=0.0, el=8, s=1.0, dy=0.0, H=None, ease="linear", fov=FOV, ox=0.0, oz=0.0):
    ty, h = SZ[size]; p, t = cam((x + ox, y + ty * s + dy, z + oz), H or h * HS(s), az, el, fov); return (f, p, t, ease)
def P2(a, b, az, H, y=3.0, el=8, push=0.03, fov=FOV, k=0.5):
    """two actors (x, z) in one frame: aimed between them (k: 0 = at a, 1 = at b)"""
    t = (a[0] + (b[0] - a[0]) * k, y, a[1] + (b[1] - a[1]) * k); p, tt = cam(t, H, az, el, fov); return C(p, tt, fov=fov, push=push)

# ---------------------------------------------------------------- the people (scales by age; the heads are already big in cast.json)
S_NEWBORN, S_BABY, S_TODDLER, S_KID5, S_KID, S_KID9, S_TWEEN, S_TEEN13, S_TEEN = 0.3, 0.36, 0.44, 0.56, 0.62, 0.68, 0.8, 0.86, 0.92
TALK = lambda lid, a=0, b=-1: (w(lid, a) if not isinstance(a, int) or a >= 0 else w(lid, a), w(lid, b))

# ---------------------------------------------------------------- the well (yard): the bucket on its rope over the pulley
WELL, PULLEY = (-10.0, -6.0), [-10.0, 7.6, -6.0]
def bucket(ykeys, rot=None, water=True, show=None):
    """the bucket hanging in the well shaft; ykeys: (frame, y of its bottom) - the rim top is 2.7, the water 0.6"""
    keys = [(f, (WELL[0], y, WELL[1]), list(rot(f)) if rot else [0, 0, 0], "smooth" if i else None) for i, (f, y) in enumerate(ykeys)]
    d = THING("bucket" if water else "bucket", keys)
    if show: d["show"] = list(show)
    return d
def well_rope(ykeys, hands, extra=None, taps=None, sag=0.04, show=None):
    """the rope from the bucket's handle over the pulley to the hands; hands: a fixed [x, y, z] or a PK_ key list; extra: a second puller"""
    hk = PK_(*[(f, [WELL[0], y + 1.45, WELL[1]], "smooth" if i else None) for i, (f, y) in enumerate(ykeys)])
    pts = [hk, PULLEY, hands] + ([extra] if extra else [])
    return ROPE(pts, sag=sag, taps=taps, show=show)
def hands_of(x, z, yaw, s, up=4.1, out=1.5):
    """roughly where a puller's hands hold the rope (pullRope / heave), in world space"""
    hx, hz = fwd(x, z, yaw, out * s); return [hx, round(up * s, 3), hz]
def hand(x, z, yaw, s=1.0, f=1.2, sd=-1.0, y=3.6):
    """a point by an actor: f forward, sd to the left (+) or right (-), at height y (all scaled by s)"""
    hx, hz = fwd(x, z, yaw, f * s); hx, hz = side(hx, hz, yaw, sd * s); return [hx, round(y * s, 3), hz]

exec(open(os.path.join(HERE, "part1.py"), encoding="utf-8").read())
for _p in ("part2.py", "part3.py"):
    if os.path.exists(os.path.join(HERE, _p)): exec(open(os.path.join(HERE, _p), encoding="utf-8").read())

def story():
    PANELS.clear()
    part1()
    if "part2" in globals(): part2()
    if "part3" in globals(): part3()

# two passes: the first finds every shot's cue, the second knows where each shot ends
story(); CUES[:] = [s.get("cue", s.get("cueT")) for s in shots]; NEXT.update({c: (CUES[i + 1] if i + 1 < len(CUES) else None) for i, c in enumerate(CUES)}); shots.clear()
assert len(set(map(str, CUES))) == len(CUES), "two shots share a cue"
assert all(fr(CUES[i]) < fr(CUES[i + 1]) for i in range(len(CUES) - 1)), [(shots and None, CUES[i]) for i in range(len(CUES) - 1) if fr(CUES[i]) >= fr(CUES[i + 1])]
story()
# the second cut: the characters bigger in the frame, as in the earlier films (Aetheris was shot on a 40-44 lens). Every camera keeps
# its place and its aim, so nothing new comes between it and the actors; its lens narrows until the frame shows CROP of the height it
# did at the aim, but never tighter than head and chest (HMIN studs), and a shot already that tight keeps its lens.
CROP, HMIN = float(os.environ.get("GM_CROP", "0.75")), 4.4
def _ndc(k0, fov, q):
    """where a world point lands for a camera key: (x, y) in -1..1 across the 16:9 frame, or None behind the camera"""
    p, t = k0["pos"], k0["target"]
    f = [t[i] - p[i] for i in range(3)]; n = math.sqrt(sum(v * v for v in f)); f = [v / n for v in f]
    r = [-f[2], 0.0, f[0]]; n = math.hypot(r[0], r[2]) or 1.0; r = [r[0] / n, 0.0, r[2] / n]
    u = [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]]
    v = [q[i] - p[i] for i in range(3)]; z = sum(v[i] * f[i] for i in range(3))
    if z <= 0.3: return None
    th = math.tan(math.radians(fov / 2)); return (sum(v[i] * r[i] for i in range(3)) / (z * th * 16 / 9), sum(v[i] * u[i] for i in range(3)) / (z * th))
def tighten(shot):
    cam = shot["camera"]; fov0 = cam["fov"]; keys = cam["keys"]
    k0 = keys[0]; d = math.dist(k0["pos"], k0["target"]); h = 2 * d * math.tan(math.radians(fov0 / 2))
    heads = []                 # (camera key, head middle, head top with hair) for every head the first cut shows: each must stay whole
    for a in shot.get("actors", []):
        s = a.get("scale", 1.0); y = a.get("y", 0.0)
        for x, z in [a["pos"]] + [k["pos"] for k in a.get("path", []) if "pos" in k]:
            for ck in (keys[0], keys[-1]):
                c = _ndc(ck, fov0, (x, y + 4.6 * s, z))
                if c and abs(c[0]) <= 0.9 and abs(c[1]) <= 0.9: heads.append((ck, (x, y + 4.6 * s, z), (x, y + 6.0 * s, z)))
    def fits(k):
        fv = math.degrees(2 * math.atan(max(h * k, min(h, HMIN)) / (2 * d)))
        for ck, mid, top in heads:
            m, t = _ndc(ck, fv, mid), _ndc(ck, fv, top)
            if not m or not t or abs(m[0]) > 0.9 or t[1] > 0.95 or m[1] < -0.9: return None
        return fv
    k = CROP_OF.get(shot["id"], CROP)
    while k < 1.0 and not fits(k): k = round(k + 0.025, 3)
    cam["fov"] = round(fits(k) or fov0, 1) if k < 1.0 else fov0
CROP_OF = {"b08_secs": 1.0, "l09_video": 1.0, "w11_shake": 1.0, "r05_slide": 1.0, "a13_bunny": 1.0, "e04_logs": 1.0, "f09_turned": 1.0, "f10_pinky": 1.0}   # shots that keep the first cut's lens: a card sits where the face would go; an over-the-shoulder that needs the room
for _s in shots: tighten(_s)
story_json = {"audio": "audio/grandma.wav", "width": 1920, "height": 1080, "names": ["Jeanne", "Mattis"], "sfx": [], "endHoldFrames": HOLD, "shots": shots, "panels": PANELS,
              "captionLeadBlank": True, "blankGaps": 1.0}
json.dump(story_json, open(os.environ.get("GM_STORY") or os.path.join(HERE, "story.json"), "w"), indent=1)
lens = [(s["id"], ((fr(NEXT[c]) if NEXT[c] is not None else END) - fr(c)) / 30) for s in shots for c in [s.get("cue", s.get("cueT"))]]
print(f"{len(shots)} shots, {len(PANELS)} panels, {END} frames ({END / 30:.2f} s), mean {sum(l for _, l in lens) / len(lens):.2f} s; shortest: " +
      ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: x[1])[:6]) + "; longest: " + ", ".join(f"{i} {l:.2f}s" for i, l in sorted(lens, key=lambda x: -x[1])[:5]))
