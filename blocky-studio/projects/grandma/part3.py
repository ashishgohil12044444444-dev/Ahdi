# Part 3 (G078-G108): the cellar of secrets, the giant's first lesson, the village strength contest, the obstacle race and the
# cable-car rescue, how she breathed at the bottom of the well, young Jeanne in the woods, the pinky, the car, and the bucket that
# doesn't budge. Executed inside make_story.py after part2.py (its helpers and part 1/2 globals are in scope).

def part3():
    k16 = S_TEEN
    KIDF = (-3.6, 4.0)
    GS = 1.35
    # ======================================================================= THE CELLAR (G078-G082)
    CD = (12.6, -17.6)                   # in front of the cellar's slanted doors (x 9..13 on the house front)
    begin(w("G078", 0))        # Grandma appears in her bathrobe
    n = N(); j0, j1 = (5.5, -19.2), (8.0, -16.4)
    S("a01_robe", "yard",
      [A("jeanneRobe", *j0, yaw_to(*j0, *j1), "deadpan", clips=[("walk", AT(0)), ("rest", AT(n - 14))], path=[{"f": 0, "pos": list(j0)}, {"f": n - 14, "pos": list(j1)}]),
       A("youTeen", 3.0, -10.0, 160, "nervous", scale=k16),
       A("sprinter", 6.0, -8.6, 180, "hollowShock", scale=1.05), A("lifter", 9.4, -9.4, 200, "hollowShock", scale=1.05), A("giant", 12.6, -8.0, 210, "hollowShock", scale=GS)],
      C([1.0, 5.4, -10.4], [8.0, 3.8, -17.0], push=0.03),
      setParams={"patch": 1.0, "gate": 1}, sfx=[AMB("wind_low", -28), SFX("door_slam", 2, g=-20)])
    begin(w("G078", 5))        # and opens the cellar
    n = N(); fo = 6
    S("a02_cellar", "yard",
      [A("jeanneRobe", *CD, 180, "smug", clips=[("reachBoth", AT(0)), ("liftSlight", AT(fo))]),
       A("youTeen", 8.0, -11.0, yaw_to(8.0, -11.0, 12.6, -17.6), "hollowShock", scale=k16)],
      C([19.0, 4.6, -13.0], [11.5, 2.4, -19.0], push=0.03),
      setParams={"patch": 1.0, "gate": 1, "cellar": K((0, 0), (fo, 0), (fo + 16, 1))}, sfx=[AMB("wind_low", -28), SFX("gate_creak", fo, g=-12)])
    begin(w("G078", 9))        # where she hides Christmas gifts:  -- down the stairs into the vault
    n = N()
    S("a03_gifts", "cellar",
      [A("jeanneRobe", 8.0, -4.0, -120, "dotSmile", clips=[("walk", AT(0)), ("rest", AT(18))], path=[{"f": 0, "pos": [8.4, -6.0]}, {"f": 18, "pos": [4.0, -3.0]}]),
       A("youTeen", 8.4, -6.6, -120, "hollowShock", clips=[("walk", AT(0)), ("rest", AT(22))], scale=k16, path=[{"f": 0, "pos": [8.8, -7.4]}, {"f": 22, "pos": [6.4, -4.6]}])],
      C([8.0, 5.2, 6.0], [-4.0, 2.6, -4.6], push=0.03),
      vfx=[{"type": "glint", "pos": [-6.0, 2.0, -4.6], "start": 10}], sfx=[AMB("drip", -30), SFX("footsteps_wet", 0, g=-24), SFX("chime_gold", 10, g=-24)])
    begin(w("G079", 0))        # each shelf is an age,
    n = N()
    S("a04_shelves", "cellar",
      [A("youTeen", 3.0, -1.0, 200, "hollowShock", clips=[("headUp", AT(4))], scale=k16)],
      C([-1.0, 4.4, 3.6], [-1.0, 3.6, -8.0], push=0.04),
      sfx=[AMB("drip", -30), SFX("whoosh_air", 2, g=-24)])
    begin(w("G079", 5))        # stacked with old buckets, disc boxes,
    n = N()
    S("a05_stacked", "cellar",
      [],
      C([-7.0, 3.4, -2.6], [-2.0, 2.8, -7.6], [-5.0, 3.6, -2.6], [0.0, 3.0, -7.6]),
      sfx=[AMB("drip", -30), SFX("metal_clank", 6, g=-22)])
    JN = (4.4, 2.4)            # Jeanne at the workbench (6, 4) with the notebook; you beside her
    YN = (1.6, 1.0)
    begin(w("G079", 11))       # and the notebook she's kept since your birth.
    n = N()
    S("a06_notebook", "cellar",
      [A("jeanneRobe", *JN, yaw_to(*JN, *YN), "dotSmile", clips=[("presentPlate", AT(2))], prop="notebook"),
       A("youTeen", *YN, yaw_to(*YN, *JN), "hollowShock", faces=[(AT(n - 14), "worried")], scale=k16)],
      P2(JN, YN, yaw_to(*JN, *YN) + 90, 8.6, y=3.4, el=8, k=0.5),
      sfx=[AMB("drip", -30), SFX("paper_hit", 4, g=-18)])
    begin(w("G080", 0))        # "If I'd told you to wake up at seven to work out, would you have come?...
    n = N()
    S("a07_seven", "cellar",
      [A("jeanneRobe", *JN, yaw_to(*JN, *YN), "neutralTalk", faces=[(w("G080", 12), "smug")], clips=[("presentPlate", AT(-40)), ("wagFinger", AT(10))], prop="notebook", talk=TALK("G080", 0, 15))],
      P(*JN, yaw_to(*JN, *YN) + 20, "med", el=6),
      sfx=[AMB("drip", -30)])
    begin(tsec(w("G080", 16)) - 0.3)       # No....
    n = N()
    S("a08_no", "cellar",
      [A("youTeen", *YN, yaw_to(*YN, *JN), "nervous", faces=[(AT(8), "deadpan")], clips=[("sheepish", AT(2))], scale=k16)],
      P(*YN, yaw_to(*YN, *JN) - 20, "close", s=k16, el=6),
      sfx=[AMB("drip", -30), SFX("pop_soft", 4, g=-24)])
    begin(w("G080", 17))       # And for strawberries?"
    n = N()
    S("a09_strawb", "cellar",
      [A("jeanneRobe", *JN, yaw_to(*JN, *YN), "smug", clips=[("handsHips", AT(0))], talk=TALK("G080", 17, 19)),
       A("youTeen", *YN, yaw_to(*YN, *JN), "deadpan", faces=[(AT(n - 16), "laugh")], scale=k16)],
      P2(JN, YN, yaw_to(*JN, *YN) - 90, 8.6, y=3.4, el=8, k=0.5),
      sfx=[AMB("drip", -30), SFX("family_laugh", n - 14, g=-26)])
    VT = (-8.0, 3.0)           # the vitrine (top 4.4) with the bunny on its red cloth
    begin(w("G081", 0))        # In a display case is your bunny,
    n = N()
    S("a10_vitrine", "cellar",
      [A("youTeen", -5.0, 5.6, yaw_to(-5.0, 5.6, *VT), "hollowShock", faces=[(AT(14), "happyArcs")], scale=k16)],
      C([-3.0, 4.2, 1.0], [-8.0, 3.2, 3.0], push=0.04),
      vfx=[STILL("bunny", (VT[0], 2.5, VT[1]), (0, 60, 0)), {"type": "glint", "pos": [VT[0], 3.6, VT[1] + 0.8], "start": 6}],
      sfx=[AMB("drip", -30), SFX("glint_ting", 6, g=-16)])
    begin(w("G081", 7))        # "Just a little in the ears".
    n = N(); JV = (-5.0, 1.4)
    S("a11_ears", "cellar",
      [A("jeanneRobe", *JV, yaw_to(*JV, *VT), "smug", faces=[(AT(n - 12), "dotSmile")], clips=[("pointAt", AT(2))], talk=TALK("G081", 7, 12))],
      P(*JV, yaw_to(*JV, *VT) + 60, "med", el=6),
      vfx=[STILL("bunny", (VT[0], 2.5, VT[1]), (0, 60, 0))], sfx=[AMB("drip", -30)])
    GC = (6.0, -3.6)           # the giant has come down the stairs
    begin(w("G082", 0))        # The giant asks if she takes students;
    n = N()
    S("a12_giant", "cellar",
      [A("giant", *GC, yaw_to(*GC, *JV), "nervous", clips=[("sheepish", AT(0))], scale=GS, y=-0.2, talk=TALK("G082", 2, 6)),
       A("jeanneRobe", *JV, yaw_to(*JV, *GC), "deadpan")],
      P2(GC, JV, yaw_to(*GC, *JV) + 95, 10.0, y=4.0, el=6, k=0.4),
      sfx=[AMB("drip", -30)])
    begin(w("G082", 7))        # she hands him the bunny for seven a. m. tomorrow.
    n = N(); fh = LF(w("G082", "bunny")); JG = (3.0, -1.6)
    S("a13_bunny", "cellar",
      [A("jeanneRobe", *JG, yaw_to(*JG, *GC), "smug", clips=[("handOver", AT(fh - 8)), ("emptyHands", AT(fh + 6))], prop="bunny", propLen=K((0, 1), (fh, 1), (fh + 1, 0))),
       A("giant", *GC, yaw_to(*GC, *JG), "nervous", faces=[(AT(fh + 4), "happyArcs")], clips=[("rest", AT(0)), ("cradle", AT(fh))], scale=GS, y=-0.2, prop="bunny", propLen=K((0, 0), (fh, 0), (fh + 1, 1)))],
      P2(JG, GC, yaw_to(*JG, *GC) - 90, 9.4, y=4.0, el=8, k=0.5),
      sfx=[AMB("drip", -30), SFX("squeak", fh, g=-18)])
    panel(tsec(w("G082", 13)), tsec(w("G082", 13)) + 1.6, kind="banner", title="7:00 A.M.", lines=["TOMORROW"], pos="top")

    # ======================================================================= THE GIANT'S FIRST LESSON (G083-G084)
    begin(w("G083", 0))        # Next day, he sweeps with a water-filled aquarium on his head,
    n = N(); g0, g1 = (-6.0, -2.0), (2.0, 1.0); fy = round(5.2 * GS, 2)
    gp = lambda f: (g0[0] + (g1[0] - g0[0]) * f / n, g0[1] + (g1[1] - g0[1]) * f / n)
    S("b01_sweep", "yard",
      [A("giant", *g0, yaw_to(*g0, *g1), "determined", faces=[(AT(n // 2), "nervous")], clips=[("sweep", AT(0))], prop="broom", scale=GS, path=[{"f": 0, "pos": list(g0)}, {"f": n, "pos": list(g1)}]),
       A("jeanneRobe", 10.0, -16.0, -30, "dotSmile", clips=[("sit", AT(0)), ("sip", AT(10))], y=-0.35, prop="mug")],
      C([8.0, 6.0, 10.0], [-1.0, 4.2, -3.0], push=0.03),
      setParams={"patch": 1.0},
      vfx=[THING("aquarium", [(0, (g0[0], fy, g0[1]), (0, yaw_to(*g0, *g1), 0), None), (n, (g1[0], fy, g1[1]), (0, yaw_to(*g0, *g1), 0), "linear")]),
           SPRAY((gp(n * 0.4)[0], fy + 2.0, gp(n * 0.4)[1]), round(n * 0.4), count=8, up=0.4, spread=0.6, life=16, size=0.14)],
      sfx=[AMB("wind_low", -28), SFX("drip", round(n * 0.4), g=-18), SFX("splash", round(n * 0.4) + 2, g=-26)])
    AGE("THE NEXT DAY", dur=1.6)
    GK = (-9.0, -4.6)          # the kitchen floor, soaped
    begin(w("G083", 11))       # catches eggs on soapy tile,
    n = N(); fc = LF(w("G083", "eggs"))
    S("b02_eggs", "kitchen",
      [A("giant", *GK, 90, "nervous", faces=[(AT(fc + 2), "hollowShock")], clips=[("balance", AT(0)), ("catchSideL", AT(fc - 4))], scale=GS, prop="egg", propLen=K((0, 0), (fc, 0), (fc + 1, 1))),
       A("jeanneApron", -2.4, -5.4, -80, "smug", clips=[("toss", AT(fc - 10))])],
      C([-2.0, 4.8, -1.4], [-8.4, 3.6, -5.0], push=0.03),
      setParams={"jar": False},
      vfx=[ARC("egg", fc - 8, fc, hand(-2.4, -5.4, -80, 1.0, 0.8, -0.8, 3.6), hand(*GK, 90, GS, 0.9, 1.0, 3.0), h=1.0, before=False),
           {"type": "spray", "pos": [GK[0], 0.2, GK[1]], "start": 0, "kind": "bubbles", "count": 26, "up": 0.6, "spread": 2.4, "life": 60, "size": 0.3},
           {"type": "glint", "pos": [GK[0] + 1.6, 0.1, GK[1] + 1.0], "start": 4}],
      sfx=[AMB("kitchen_amb", -30), SFX("squeak", 4, g=-16), SFX("catch_slap", fc, g=-14)])
    begin(w("G084", 0))        # and keeps the water level on the mark.
    n = N()
    S("b03_level", "yard",
      [A("giant", -2.0, 0.0, 30, "determined", faces=[(AT(n - 16), "bigHappy")], clips=[("sweep", AT(-40))], prop="broom", scale=GS),
       A("jeanneRobe", 4.0, 3.0, -120, "dotSmile", clips=[("thumbsUp", AT(n - 20))])],
      P(-2.0, 0.0, 30, "close", s=GS, el=8, dy=0.6),
      setParams={"patch": 1.0},
      vfx=[STILL("aquarium", (-2.0, fy, 0.0), (0, 30, 0)), LABEL(["— MARK"], [-0.6, fy + 1.4, 1.6], (0, 30, 0), size=(1.6, 0.5), bg="#d8302a", color="#ffffff")],
      sfx=[AMB("wind_low", -28), SFX("glint_ting", n - 18, g=-18)])

    # ======================================================================= THE VILLAGE STRENGTH CONTEST (G085-G090)
    MP = (2.0, -6.0); YP = (5.4, -7.4)
    begin(w("G085", 0))        # Mattis brings a sign-up sheet for the village strength contest,
    n = N(); fh = n // 2
    S("c01_sheet", "yard",
      [A("matis", *MP, yaw_to(*MP, *YP), "bigHappy", clips=[("handOver", AT(fh - 8))], prop="clipboard", propLen=K((0, 1), (fh, 1), (fh + 1, 0)), talk=TALK("G085", 0, 4)),
       A("youTeen", *YP, yaw_to(*YP, *MP), "dotSmile", clips=[("rest", AT(0)), ("presentPlate", AT(fh))], scale=k16, prop="clipboard", propLen=K((0, 0), (fh, 0), (fh + 1, 1)))],
      P2(MP, YP, yaw_to(*MP, *YP) + 90, 9.0, y=3.4, el=8, k=0.5),
      setParams={"patch": 1.0}, sfx=[AMB("wind_low", -28), SFX("paper_hit", fh, g=-18)])
    begin(w("G086", 0))        # which qualifies for the national obstacle race at the ski resort.
    n = N()
    S("c02_race", "yard",
      [A("youTeen", *YP, yaw_to(*YP, *MP), "hollowShock", faces=[(AT(14), "determined")], clips=[("presentPlate", AT(-40))], scale=k16, prop="clipboard")],
      P(*YP, yaw_to(*YP, *MP) - 25, "close", s=k16, el=8),
      setParams={"patch": 1.0}, sfx=[AMB("wind_low", -28), SFX("riser", 0, g=-24)])
    t0 = tsec(w("G086", 4)); panel(t0, t0 + 2.4, kind="banner", title="NATIONAL OBSTACLE RACE", lines=["SKI RESORT"], pos="top")
    begin(w("G086", 11))       # Grandma approves.
    n = N()
    S("c03_approves", "yard",
      [A("jeanneApron", 10.0, -16.6, 0, "smug", faces=[(AT(8), "dotSmile")], clips=[("sit", AT(0)), ("thumbsUp", AT(4))], y=-0.35)],
      P(10.0, -16.6, 20, "med", y=-0.35, el=6),
      setParams={"patch": 1.0}, sfx=[AMB("wind_low", -28), SFX("pop_b", 4, g=-18)])
    CROWD_C = [{"palette": "city", "count": 22, "area": [-40, -18, 40, -14], "facing": 0, "seed": 31, "mood": "cheer"},
               {"palette": "city", "count": 22, "area": [-40, 26, 40, 30], "facing": 180, "seed": 32, "mood": "cheer"}]
    begin(w("G087", 0))        # Saturday, you pull a truck,
    n = N(); tk0, tk1 = -26.0, -14.0; yk0, yk1 = -6.0, 6.0
    S("d01_truck", "contest",
      [A("youSport", yk0, 0.0, 90, "grittedAngry", clips=[("walk", AT(0)), ("pullRope", AT(0))], scale=k16, path=[{"f": 0, "pos": [yk0, 0.0]}, {"f": n, "pos": [yk1, 0.0]}])],
      TK([(0, [yk0 - 2.0, 5.0, 18.0], [yk0 - 6.0, 3.4, 0.0]), (n, [yk1 - 2.0, 5.0, 18.0], [yk1 - 6.0, 3.4, 0.0])]),
      crowds=CROWD_C,
      vfx=[THING("truck", [(0, (tk0, 0, 0), (0, 0, 0), None), (n, (tk1, 0, 0), (0, 0, 0), "linear")]),
           ROPE([PK_((0, [tk0 + 9.0, 1.6, 0.0], None), (n, [tk1 + 9.0, 1.6, 0.0], "linear")), PK_((0, hands_of(yk0, 0.0, 270, k16), None), (n, hands_of(yk1, 0.0, 270, k16), "linear"))], sag=0.02),
           DUST((tk0 + 1.0, 0.2, 2.0), 4, count=10), DUST((tk0 + 5.0, 0.2, 2.0), 16, count=10)],
      sfx=[AMB("crowd_murmur", -26), SFX("gear_grind", 0, g=-22), SFX("crowd_cheer", 10, g=-24)])
    begin(w("G087", 5))        # handbrake still on,
    n = N()
    S("d02_brake", "contest",
      [A("referee", -6.0, 6.0, -150, "hollowShock", clips=[("pointAt", AT(4))])],
      C([-3.0, 4.6, 16.0], [-9.0, 3.0, 0.0], push=0.03),
      crowds=CROWD_C,
      vfx=[STILL("truck", (-14.0, 0, 0)), LABEL(["HANDBRAKE: ON"], [-9.0, 5.6, 1.6], (0, 20, 0), size=(3.6, 0.9), bg="#d8302a", color="#ffffff"),
           {"type": "steam", "pos": [-14.0, 0.6, 2.2], "start": 0, "color": "#8a8a86"}, {"type": "steam", "pos": [-6.0, 0.6, 2.2], "start": 2, "color": "#8a8a86"}],
      sfx=[AMB("crowd_murmur", -26), SFX("hiss", 0, g=-18), SFX("squeak", 6, g=-18)])
    TL = (42.0, 4.0)           # you at the throwing line, throwing toward +X
    begin(w("G088", 0))        # launch the stone so far
    n = N(); ft = LF(w("G088", "far")) - 4
    S("d03_launch", "contest",
      [A("youSport", *TL, 90, "determined", faces=[(AT(ft), "grittedAngry"), (AT(ft + 8), "coolSmirk")], clips=[("windUp", AT(ft - 12)), ("throwOver", AT(ft))], scale=k16)],
      C([TL[0] - 4.0, 4.2, TL[1] + 8.4], [TL[0] + 1.0, 3.6, TL[1]], push=0.03),
      crowds=CROWD_C,
      vfx=[ARC("stone", ft, ft + 40, hand(*TL, 90, k16, -0.6, -1.4, 4.4), (TL[0] + 220, 60.0, TL[1]), h=20.0), {"type": "speedLines", "start": ft, "life": 12, "opacity": 0.3}],
      sfx=[AMB("crowd_murmur", -26), SFX("whoosh_air", ft, g=-10), SFX("crowd_cheer", ft + 8, g=-20)])
    begin(w("G088", 5))        # the referee takes five minutes to report back
    n = N()
    S("d04_far", "contest",
      [A("referee", 120.0, 4.0, -90, "hollowShock", clips=[("headUp", AT(0))])],
      C([108.0, 4.0, 10.0], [128.0, 12.0, 0.0], push=0.02),
      vfx=[ARC("stone", -40, 30, (TL[0] + 30, 30.0, TL[1]), (TL[0] + 420, 0.6, TL[1]), h=10.0), {"type": "glint", "pos": [170.0, 30.0, 4.0], "start": 4}],
      sfx=[AMB("wind_low", -26), SFX("whoosh_air", 0, g=-14)])
    t0 = tsec(w("G088", 8)); panel(t0, t0 + 1.6, kind="banner", title="5 MINUTES LATER...", lines=[], pos="center")
    begin(w("G088", 13))       # on a walkie-talkie,
    n = N()
    S("d05_walkie", "contest",
      [A("referee", TL[0] - 3.0, TL[1] - 3.0, 60, "neutralTalk", faces=[(AT(n - 10), "hollowShock")], clips=[("phoneUp", AT(0))], prop="walkie"),
       A("youSport", *TL, -120, "dotSmile", clips=[("handsHips", AT(0))], scale=k16)],
      P2((TL[0] - 3.0, TL[1] - 3.0), TL, 140, 8.6, y=3.4, el=6, k=0.4),
      crowds=CROWD_C, sfx=[AMB("crowd_murmur", -26), SFX("click", 2, g=-14), SFX("sys_blip", 6, g=-20)])
    # tug-of-war: you on the east side of the chalk line (x 0, z 18), fifteen men on the west, all dragged east
    n_t = None
    TUG = [("uncle", -3.0), ("dad", -5.0), ("postman", -7.0), ("coach", -9.0), ("lifter", -11.0), ("sprinter", -13.0), ("rescuer", -15.0)]
    def tug_line(n, dx, face="grittedAngry", faces=()):
        out = []
        for i, (ch, x) in enumerate(TUG):
            out.append(A(ch, x, 18.0 + (0.5 if i % 2 else -0.5), 90, face, faces=faces, clips=[("pullRope", AT(0)), ("stumble", AT(n - 10 - i))] if dx else [("pullRope", AT(0))],
                         scale=1.0, path=[{"f": 0, "pos": [x, 18.0 + (0.5 if i % 2 else -0.5)]}, {"f": n, "pos": [x + dx, 18.0 + (0.5 if i % 2 else -0.5)]}]))
        return out
    begin(w("G089", 0))        # drag fifteen men in tug-of-war
    n = N(); dx = 6.0
    S("d06_tug", "contest",
      tug_line(n, dx, faces=[(AT(n // 2), "scream")]) + [A("youSport", 4.0, 18.0, -90, "coolSmirk", clips=[("pullRope", AT(0)), ("walk", AT(0))], scale=k16, path=[{"f": 0, "pos": [4.0, 18.0]}, {"f": n, "pos": [4.0 + dx, 18.0]}])],
      C([2.0, 5.0, 25.4], [-4.0, 3.0, 18.0], push=0.03, fov=70),
      crowds=CROWD_C + [{"palette": "city", "count": 8, "area": [-30, 17, -18, 19], "facing": 90, "seed": 33, "mood": "panic", "walk": 0.5}],
      vfx=[THING("tugRope", [(0, (-12.0, 3.2, 18.0), (0, 0, 0), None), (n, (-12.0 + dx, 3.2, 18.0), (0, 0, 0), "linear")]), DUST((-6.0, 0.2, 18.0), n // 3, count=14)],
      sfx=[AMB("crowd_murmur", -26), SFX("crowd_cheer", 6, g=-20), SFX("dirt_thud", n // 3, g=-18)])
    begin(w("G089", 5))        # while asking Grandma on speaker how she wants her baguette,
    n = N()
    S("d07_phone", "contest",
      [A("youSport", 10.0, 18.0, -90, "neutralTalk", faces=[(w("G089", "baguette"), "dotSmile")], clips=[("pullRope", AT(0)), ("phoneUp", AT(0))], scale=k16, prop="phone", talk=TALK("G089", 5, 14))] +
      tug_line(n, 0, face="pain")[:3],
      P(10.0, 18.0, -40, "med", s=k16, el=6),
      crowds=CROWD_C, vfx=[STILL("tugRope", (-6.0, 3.2, 18.0))], sfx=[AMB("crowd_murmur", -26), SFX("phone_buzz", 2, g=-22)])
    begin(w("G089", 15))       # and win arm wrestling.
    n = N(); fw = LF(w("G089", "wrestling")) - 2; AT0 = (-32.0, 18.0)
    S("d08_arm", "contest",
      [A("youSport", AT0[0] + 2.0, AT0[1], -90, "coolSmirk", clips=[("armWrestle", AT(0)), ("armWin", AT(fw))], scale=k16, y=0.6),
       A("lifter", AT0[0] - 2.0, AT0[1], 90, "grittedAngry", faces=[(AT(fw), "ko")], clips=[("armWrestle", AT(0)), ("bumpBack", AT(fw + 2))], scale=1.05, y=0.6)],
      C([AT0[0] + 1.0, 5.4, AT0[1] + 9.0], [AT0[0], 3.8, AT0[1]], push=0.03),
      crowds=CROWD_C, vfx=[STILL("armTable", (AT0[0], 0.6, AT0[1])), IMPACT((AT0[0] - 0.6, 3.6, AT0[1]), fw + 2)],
      sfx=[AMB("crowd_murmur", -26), SFX("punch", fw + 2, g=-10), SFX("crowd_cheer", fw + 4, g=-16)])
    begin(w("G090", 0))        # Village champion, off to nationals.
    n = N()
    S("d09_champ", "contest",
      [A("youSport", 0.0, -6.0, 0, "bigHappy", clips=[("cheerLoop", AT(0))], scale=k16),
       A("jeanneApron", -4.0, -12.0, 20, "bigHappy", clips=[("proud", AT(0))]), A("matis", 4.0, -11.0, -20, "laugh", clips=[("cheerLoop", AT(4))])],
      C([0.0, 5.0, 4.0], [0.0, 4.0, -10.0], push=0.03),
      crowds=[{"palette": "city", "count": 26, "area": [-30, -18, 30, -14], "facing": 0, "seed": 31, "mood": "cheer"}],
      vfx=[{"type": "burst", "pos": [0.0, 9.0, -6.0], "start": 2}, {"type": "burst", "pos": [-6.0, 10.0, -8.0], "start": 8}],
      sfx=[AMB("crowd_cheer", -18), SFX("gold_burst", 2, g=-14)])
    t0 = tsec(w("G090", 0)); panel(t0, t0 + 2.6, kind="banner", title="VILLAGE CHAMPION", lines=["OFF TO NATIONALS"], pos="top")

    # ======================================================================= THE OBSTACLE RACE (G091-G093)
    CROWD_S = [{"palette": "city", "count": 30, "area": [-96, 10, 28, 14], "facing": 180, "seed": 41, "mood": "cheer"},
               {"palette": "city", "count": 30, "area": [-96, -14, 28, -10], "facing": 0, "seed": 42, "mood": "cheer"}]
    begin(w("G091", 0))        # Three weeks later on the course:
    n = N()
    S("e01_course", "ski",
      [A("youSport", -100.0, 0.0, 90, "determined", clips=[("sitReady", AT(0))], scale=k16)],
      C([-116.0, 9.0, 18.0], [-80.0, 4.0, 0.0], push=0.03),
      crowds=CROWD_S, vfx=[black_in(0, 8)], sfx=[AMB("crowd_murmur", -24), AMB("wind_high", -32)])
    AGE("3 WEEKS LATER", dur=1.8)
    PX = [-76, -68, -60, -52]
    def pend(n, phase=0):
        out = []
        for i, x in enumerate(PX):
            ks = [(f, (x, 13.0, 0.0), (32 * (1 if (f // 14 + i + phase) % 2 == 0 else -1), 0, 0), "smooth" if f else None) for f in range(0, n + 14, 14)]
            out.append(THING("pendulum", ks))
        return out
    begin(w("G092", 0))        # you dodge foam pendulums,
    n = N(); r0, r1 = -82.0, -48.0
    S("e02_pendulums", "ski",
      [A("youSport", r0, 0.0, 90, "determined", faces=[(AT(n // 2), "coolSmirk")], clips=[("runLeaning", AT(0)), ("duck", AT(n // 3))], scale=k16, path=[{"f": 0, "pos": [r0, 0.0]}, {"f": n, "pos": [r1, 0.0]}])],
      C([-56.0, 4.8, 7.4], [-66.0, 4.4, 0.0], push=0.02, fov=70),
      crowds=CROWD_S, vfx=pend(n), sfx=[AMB("crowd_murmur", -24), SFX("whoosh_short", 4, g=-16), SFX("whoosh_short", 18, g=-18)])
    begin(w("G092", 4))        # climb with a two hundred kilo pack,
    n = N(); wx = -43.0
    S("e03_climb", "ski",
      [A("youSport", wx, 0.0, 90, "grittedAngry", clips=[("climb", AT(0))], scale=k16, air=AIR((0, wx, 0.0, 0.0), (n, wx, 7.0, 0.0)))],
      C([wx - 10.0, 6.0, 7.0], [wx, 5.0, 0.0], push=0.02),
      crowds=CROWD_S,
      vfx=[THING("discBox", [(0, (wx - 1.0, 3.0, 0.0), (0, 90, 0), None), (n, (wx - 1.0, 10.0, 0.0), (0, 90, 0), "linear")], scale=1.6)],
      sfx=[AMB("crowd_murmur", -24), SFX("metal_clank", 6, g=-22)])
    LX = [-27.0, -21.0, -15.0, -9.0]
    begin(w("G092", 11))       # pass on suspended logs,
    n = N(); l0, l1 = -30.0, -6.0
    S("e04_logs", "ski",
      [A("youSport", l0, 0.0, 90, "determined", clips=[("runLeaning", AT(0)), ("balance", AT(4))], scale=k16, air=AIR((0, l0, 4.6, 0.0), (n, l1, 4.6, 0.0)))],
      C([-12.0, 6.4, 7.4], [-19.0, 5.0, 0.0], push=0.02, fov=70),
      crowds=CROWD_S,
      vfx=[THING("hungLog", [(f, (x, 9.4, 0.0), (8 * (1 if (f // 12 + i) % 2 == 0 else -1), 0, 0), "smooth" if f else None) for f in range(0, n + 12, 12)]) for i, x in enumerate(LX)],
      sfx=[AMB("crowd_murmur", -24), SFX("wood_snap", 6, g=-24)])
    begin(w("G092", 15))       # and run the treadmill.
    n = N()
    S("e05_treadmill", "ski",
      [A("youSport", 10.0, 0.0, 90, "grittedAngry", faces=[(AT(n // 2), "coolSmirk")], clips=[("runLeaning", AT(0))], scale=k16, y=1.2)],
      P(10.0, 0.0, 60, "full", s=k16, y=1.2, el=6),
      crowds=CROWD_S, vfx=[{"type": "speedLines", "start": 0, "life": n, "opacity": 0.35}], sfx=[AMB("crowd_cheer", -24), SFX("gear_grind", 0, g=-26)])
    begin(w("G093", 0))        # Three meters from the finish,
    n = N()
    S("e06_finish", "ski",
      [A("youSport", 18.0, 0.0, 90, "determined", faces=[(AT(n - 8), "hollowShock")], clips=[("runLeaning", AT(0)), ("rest", AT(n - 6))], scale=k16, path=[{"f": 0, "pos": [18.0, 0.0]}, {"f": n - 6, "pos": [27.0, 0.0]}])],
      C([40.0, 5.0, 12.0], [24.0, 4.0, 0.0], push=0.03),
      crowds=CROWD_S, sfx=[AMB("crowd_cheer", -20)])
    t0 = tsec(w("G093", 1)); panel(t0, t0 + 1.4, kind="banner", title="3 m", lines=[], pos="top")
    begin(w("G093", 5))        # a rockslide hits the cable-car station;
    n = N(); fr0 = 2
    S("e07_rockslide", "ski",
      [A("youSport", 27.0, 0.0, 160, "hollowShock", clips=[("rest", AT(0))], scale=k16)],
      C([22.0, 7.0, 16.0], [60.0, 12.0, -22.0], push=0.03),
      setParams={"dust": True},
      vfx=[{"type": "rockslide", "from": [98, 46, -20], "to": [62, 14, -20], "start": fr0, "dur": 30, "count": 30, "size": 2.2, "spread": 10},
           {"type": "dustBurst", "pos": [62, 12, -20], "start": fr0 + 22}, {"type": "debris", "pos": [60, 14, -20], "start": fr0 + 24, "count": 30, "big": True}],
      sfx=[AMB("crowd_murmur", -26), SFX("boom_low", fr0, g=-8), SFX("wall_crash", fr0 + 22, g=-10), SFX("crowd_panic", fr0 + 26, g=-18)])
    CB = (58.2, -46.0)         # the cabin, out over the drop on the cable (y 16)
    def cabin(keys): return THING("cabin", [(f, (CB[0], 16.0, z), (rx, 90, 0), "smooth" if i else None) for i, (f, z, rx) in enumerate(keys)])
    begin(w("G093", 11))       # a cabin with thirty people swings over the drop.
    n = N()
    S("e08_cabin", "station",
      [],
      C([52.0, 7.0, -27.0], [58.0, 9.0, -46.0], push=0.04, fov=56),
      crowds=[], vfx=[cabin([(0, CB[1], 14), (14, CB[1], -16), (28, CB[1], 12), (42, CB[1], -10), (56, CB[1], 8), (n + 10, CB[1], -4)])],
      sfx=[AMB("wind_high", -22), SFX("crowd_panic", 4, g=-14), SFX("chain_rattle", 2, g=-14), SFX("chain_rattle", 28, g=-16)])

    # ======================================================================= THE RESCUE (G094-G098)
    begin(w("G094", 0))        # You turn back,
    n = N()
    S("e09_turn", "ski",
      [A("youSport", 27.0, 0.0, 90, "hollowShock", faces=[(AT(8), "determined")], clips=[("turnL", AT(2))], scale=k16)],
      P(27.0, 0.0, 120, "med", s=k16, el=6),
      crowds=CROWD_S, vfx=[STILL("cabin", (CB[0], 16.0, CB[1]), (6, 90, 0))], sfx=[AMB("crowd_murmur", -22), SFX("whoosh_short", 2, g=-18)])
    begin(tsec(w("G094", 3)) - 0.1)        # vault the barrier,
    n = N(); fv = 4
    S("e10_vault", "ski",
      [A("youSport", 30.0, -5.0, 180, "determined", clips=[("runLeaning", AT(0)), ("armsUp", AT(fv)), ("runLeaning", AT(fv + 10))], scale=k16,
         air=AIR((0, 30.0, 0.0, -5.0), (fv, 30.5, 0.0, -7.0), (fv + 5, 31.0, 2.8, -8.0), (fv + 10, 31.5, 0.0, -9.6), (n, 33.0, 0.0, -14.0)))],
      C([36.0, 4.4, -16.0], [31.0, 2.6, -8.0], push=0.02),
      crowds=CROWD_S, vfx=[DUST((31.5, 0.2, -9.6), fv + 10, count=12)], sfx=[AMB("crowd_murmur", -22), SFX("whoosh_air", fv, g=-14), SFX("dirt_thud", fv + 10, g=-16)])
    # inside the station (floor top y 1, open front toward the drop, back wall at z -12.5): the winch wheel stands upright facing Z at
    # (50, 4.4, -18.6), in front of the winch posts; the rope leaves its drum along +X at z -18.4 through the crew's hands; the crew
    # (all facing -X, toward the wheel) stand staggered either side of it, so a camera on the +Z side at the front quarter sees faces
    FL = 1.0                   # the station floor's top
    LZ = -18.4                 # the rope's line
    WH = (50.0, 4.4, -18.6)
    KY = (57.0, -18.9); JR = (58.6, -17.8); R1 = (60.2, -18.9); R2 = (61.8, -17.9)
    def hnd(x, z, s=1.0): hx, hy, hz = hands_of(x, z, -90, s, up=2.9, out=1.3); return [hx, round(hy + FL, 3), LZ]
    def wheel(keys): return THING("winchWheel", [(f, WH, (0, 0, a), "smooth" if i else None) for i, (f, a) in enumerate(keys)])
    def crew_rope(jeanne=False, crew=True, taps=()):
        pts = [[WH[0] + 1.4, WH[1] + 0.2, WH[2] - 0.9], hnd(*KY, k16)] + ([hnd(*JR)] if jeanne else []) + ([hnd(*R1), hnd(*R2)] if crew else [])
        return ROPE(pts, sag=0.02, taps=list(taps))
    def out_rope(z, y=16.0): return ROPE([[WH[0], WH[1] - 1.4, WH[2] - 0.9], [54.0, 13.6, -25.6], [CB[0], y, z]], sag=0.03)
    def KID(face="determined", faces=(), clips=(("ropeHold", AT(0)),), **kw): return A("youSport", *KY, -90, face, faces=faces, clips=list(clips), scale=k16, y=FL, **kw)
    def JEANNE(face="determined", faces=(), **kw): return A("jeannePurse", *JR, -90, face, faces=faces, clips=[("ropeHold", AT(0))], y=FL, **kw)
    CREW = lambda face="grittedAngry", faces=(), clips=(("ropeHold", AT(0)),): [A("rescuer", *R1, -90, face, faces=faces, clips=list(clips), y=FL), A("coach", *R2, -90, face, faces=faces, clips=list(clips), y=FL)]
    def PS(x, z, az, size="med", s=1.0, el=6, **kw): return P(x, z, az, size, y=FL, s=s, el=el, **kw)
    begin(w("G094", 7))        # and join the winch crew.
    n = N(); fj = 14
    S("e11_crew", "station",
      CREW("grittedAngry") + [A("youSport", 63.0, -15.0, -120, "determined", clips=[("runLeaning", AT(0)), ("ropeHold", AT(fj))], scale=k16, y=FL,
                               path=[{"f": 0, "pos": [63.0, -15.0]}, {"f": fj, "pos": list(KY)}])],
      C([53.4, 5.8, -13.0], [58.4, 4.0, -19.4], push=0.03, fov=66),
      vfx=[wheel([(0, 0), (n, -40)]), crew_rope(), out_rope(CB[1])], sfx=[AMB("wind_high", -26), SFX("gear_grind", 0, g=-20)])
    begin(w("G095", 0))        # When the wheel surges,
    n = N(); fsg = 4
    S("e12_surge", "station",
      CREW("scream", clips=[("ropeHold", AT(0)), ("stumble", AT(fsg + 2))]) + [KID("hollowShock", faces=[(AT(fsg + 8), "grittedAngry")])],
      C([52.6, 5.4, -13.4], [55.0, 4.2, -19.6], push=0.02, fov=66),
      vfx=[wheel([(0, 0), (fsg, 0), (fsg + 10, 140), (n, 170)]), crew_rope(), out_rope(CB[1]), {"type": "burst", "pos": [WH[0], WH[1] + 2.0, WH[2]], "start": fsg + 2}, IMPACT((WH[0], WH[1] + 3.2, WH[2]), fsg + 2)],
      sfx=[AMB("wind_high", -26), SFX("gear_grind", fsg, g=-8), SFX("crowd_panic", fsg + 4, g=-20)])
    begin(w("G095", 4))        # you use Grandma's lessons,
    n = N()
    S("e13_lessons", "station",
      [KID("determined", faces=[(AT(6), "eyesClosedTalk")])] + CREW("grittedAngry"),
      PS(*KY, -45, "med", s=k16),
      vfx=[crew_rope()], sfx=[AMB("wind_high", -28), SFX("riser", 0, g=-20)])
    # three flashes of the lessons, in sepia
    begin(w("G095", 8))        # soup,
    S("e14_soup", "yard",
      [A("youKid", *KIDF, -90, "determined", clips=[("carry", AT(0))], scale=S_KID9, prop="tray8")],
      C([-7.6, 5.6, 5.4], [-3.8, 3.2, 4.0]),
      setParams={"feast": True, "patch": 0.35}, look="GM_SEPIA", vfx=[white_flash(0, 4)], sfx=[SFX("transition", 0, g=-18)])
    begin(w("G095", 9))        # eggs,
    S("e15_eggs", "kitchen",
      [A("youKid", -9.0, -4.6, 90, "determined", clips=[("catchSideL", AT(0))], scale=0.6, prop="egg")],
      P(-9.0, -4.6, 120, "med", s=0.6, el=12),
      setParams={"jar": False}, look="GM_SEPIA", vfx=[white_flash(0, 4)], sfx=[SFX("transition", 0, g=-18)])
    begin(w("G095", 10))       # courtyard,
    S("e16_court", "yard",
      [A("youKid", -4.0, 1.0, -60, "determined", clips=[("sweep", AT(0))], scale=0.7, prop="broom")],
      P(-4.0, 1.0, -20, "full", s=0.7, el=10),
      setParams={"patch": 1.0}, look="GM_SEPIA", vfx=[white_flash(0, 4)], sfx=[SFX("transition", 0, g=-18)])
    begin(w("G095", 11))       # to bring the cabin back smoothly.
    n = N(); z0, z1 = CB[1], CB[1] + 7.0
    S("e17_smooth", "station",
      CREW("grittedAngry") + [KID("determined")],
      C([64.6, 8.6, -12.8], [53.0, 6.6, -36.0], push=0.02),
      vfx=[wheel([(0, 0), (n, 60)]), crew_rope(), out_rope(z0), cabin([(0, z0, 4), (n, z1, 0)])],
      sfx=[AMB("wind_high", -26), SFX("gear_grind", 0, g=-24)])
    begin(w("G096", 0))        # Your forearms shake,
    n = N()
    S("e18_shake", "station",
      [KID("pain", rot=[{"f": f, "v": [0, 1.4 if f % 4 < 2 else -1.4]} for f in range(0, n + 4, 2)])] + CREW("grittedAngry"),
      PS(*KY, -55, "med", s=k16),
      vfx=[crew_rope()], sfx=[AMB("wind_high", -26), SFX("squeak", 4, g=-20)])
    begin(w("G096", 3))        # a finger slips...
    n = N(); fs = 6
    S("e19_slip", "station",
      [KID("pain", faces=[(AT(fs), "scream")], rot=[{"f": 0, "v": [0, 0]}, {"f": fs, "v": [0, 0]}, {"f": fs + 3, "v": [12, 0]}, {"f": fs + 12, "v": [3, 0]}])],
      PS(*KY, -50, "med", s=k16, el=8),
      vfx=[crew_rope(crew=False), {"type": "speedLines", "start": fs, "life": 10, "opacity": 0.2}], sfx=[AMB("wind_high", -26), SFX("string_zip", fs, g=-10)])
    begin(w("G096", 6))        # then two taps on the rope.
    n = N(); t1 = LF(w("G096", "taps")) - 4; t2 = t1 + 8
    S("e20_taps", "station",
      [KID("pain", faces=[(AT(t2 + 4), "hollowShock")])],
      PS(*KY, -38, "med", s=k16, el=8),
      vfx=[crew_rope(crew=False, taps=[t1, t2])], sfx=[AMB("wind_high", -28), SFX("click", t1, g=-8), SFX("click", t2, g=-8)])
    begin(w("G097", 0))        # Grandma is right behind you, purse on her shoulder:
    n = N()
    S("e21_jeanne", "station",
      [KID("hollowShock", faces=[(AT(16), "bigHappy")]), JEANNE("smug")] + CREW("grittedAngry"),
      P2(KY, JR, -45, 7.6, y=3.6 + FL * 0.5, el=6, k=0.5),
      vfx=[crew_rope(jeanne=True)], sfx=[AMB("wind_high", -28), SFX("chime_gold", 2, g=-20)])
    begin(w("G097", 9))        # "Come on, kiddo, this time we're pulling from the same side."
    n = N()
    S("e22_same", "station",
      [KID("determined"), JEANNE("determined", faces=[(w("G097", 18), "smug")], talk=TALK("G097", 9, 19))],
      PS(*JR, -62, "med"),
      vfx=[crew_rope(jeanne=True, crew=False)], sfx=[AMB("wind_high", -28)])
    begin(w("G098", 0))        # Together you bring the cabin in;
    n = N(); z0, z1 = CB[1] + 7.0, -31.0
    S("e23_together", "station",
      [KID("determined"), JEANNE("determined", faces=[(AT(n - 10), "dotSmile")])] + CREW("determined"),
      C([64.6, 8.6, -12.8], [54.0, 6.4, -34.0], push=0.02),
      vfx=[wheel([(0, 60), (n, 300)]), out_rope(z1, 12.8), THING("cabin", [(0, (CB[0], 16.0, z0), (0, 90, 0), None), (n - 12, (CB[0], 16.0, z1), (0, 90, 0), "smooth"), (n, (CB[0], 12.8, z1), (0, 90, 0), "smooth")]),
           crew_rope(jeanne=True)],
      sfx=[AMB("wind_high", -26), SFX("gear_grind", 0, g=-20), SFX("crowd_cheer", n - 14, g=-22)])
    begin(w("G098", 6))        # all thirty passengers step out safely.
    n = N()
    S("e24_out", "station",
      [A("youSport", 58.4, -18.0, 30, "bigHappy", clips=[("cheerLoop", AT(4))], scale=k16, y=FL), A("jeannePurse", 56.2, -17.2, 40, "dotSmile", y=FL)],
      C([62.4, 5.6, -13.2], [55.0, 4.4, -24.0], push=0.03),
      crowds=[{"palette": "city", "count": 12, "area": [54, -25, 62, -20], "facing": 0, "seed": 51, "mood": "cheer", "walk": 0.5, "y": FL}],
      vfx=[STILL("cabin", (CB[0], 12.8, -31.0), (0, 90, 0)), wheel([(0, 300)])], sfx=[AMB("crowd_cheer", -18)])

    # ======================================================================= HOW SHE BREATHED (G099-G100)
    YS, JS = (36.0, -16.0), (39.4, -17.8)
    begin(w("G099", 0))        # You ask how she breathed at the bottom of the well:
    n = N()
    S("f01_ask", "station",
      [A("youSport", *YS, yaw_to(*YS, *JS), "neutralTalk", faces=[(AT(n - 12), "worried")], scale=k16, talk=TALK("G099", 0, 10)),
       A("jeannePurse", *JS, yaw_to(*JS, *YS), "dotSmile", faces=[(AT(n - 10), "smug")])],
      C([40.4, 4.6, -8.6], [37.7, 3.6, -17.0], push=0.03),
      vfx=[STILL("cabin", (CB[0], 12.8, -31.0), (0, 90, 0))], sfx=[AMB("wind_low", -26)])
    begin(w("G100", 0))        # she was in the cellar, with pulleys
    n = N(); JC_ = (3.6, 0.6)
    S("f02_cellar", "cellar",
      [A("jeanneApron", *JC_, -90, "determined", faces=[(AT(n // 2), "smug")], clips=[("pullRope", AT(0))])],
      C([-2.0, 4.6, 6.4], [2.6, 4.6, 0.0], push=0.03),
      look="GM_SEPIA",
      vfx=[ROPE([[2.0, 8.0, 0.0], [2.0, 7.4, 0.0], [-4.0, 7.4, 0.0], hands_of(*JC_, -90, 1.0)], sag=0.02), white_flash(0, 5)],
      sfx=[SFX("transition", 0, g=-18), SFX("gear_grind", 4, g=-26)])
    begin(w("G100", 7))        # and a second rope tied under the bucket.
    n = N()
    S("f03_rope2", "yard",
      [],
      C([WELL[0] + 3.4, 4.0, WELL[1] + 3.4], [WELL[0], 1.0, WELL[1]], push=0.03),
      look="GM_SEPIA",
      vfx=[bucket([(0, 1.6)]), ROPE([[WELL[0], 1.6, WELL[1]], [WELL[0], -4.0, WELL[1]]], sag=0.0),
           LABEL(["2ND ROPE"], [WELL[0] + 1.6, 2.4, WELL[1] + 1.6], (0, 45, 0), size=(2.2, 0.7), bg="#f2c230", color="#1c2430", show=[LF(w("G100", "rope")), 9999])],
      sfx=[SFX("string_zip", LF(w("G100", "rope")), g=-16)])

    # ======================================================================= THE OLD PHOTO AND THE WOODS (G101-G102)
    RS = (35.0, -19.6)
    begin(w("G101", 0))        # A rescuer recognizes Jeanne and shows an old photo:
    n = N(); fp = LF(w("G101", "shows"))
    S("f04_photo", "station",
      [A("rescuer", *RS, yaw_to(*RS, *JS), "hollowShock", faces=[(AT(fp), "bigHappy")], clips=[("pocket", AT(fp - 10)), ("presentPlate", AT(fp))], prop="oldPhoto", propLen=K((0, 0), (fp - 4, 0), (fp - 3, 1))),
       A("jeannePurse", *JS, yaw_to(*JS, *RS), "deadpan", faces=[(AT(fp + 6), "nervous")])],
      C([33.9, 4.6, -10.8], [37.2, 3.6, -18.7], push=0.03),
      sfx=[AMB("wind_low", -26), SFX("paper_hit", fp, g=-18)])
    begin(w("G102", 0))        # at seventeen, she lived alone in the woods
    n = N(); YJ = (-194.0, -7.4)
    S("f05_woods", "woods",
      [A("jeanne", *YJ, 90, "determined", clips=[("walk", AT(0))], scale=0.92, path=[{"f": 0, "pos": [-204.0, -7.4]}, {"f": n, "pos": list(YJ)}])],
      C([-182.0, 4.6, -8.6], [-196.0, 3.4, -6.6], push=0.03),
      vfx=[white_flash(0, 5)], sfx=[SFX("transition", 0, g=-18), AMB("wind_low", -24)])
    AGE("JEANNE, 17", dur=1.8)
    EDGE = (-190.0, -10.0)        # the ravine's edge (the cliff face drops at z -10)
    begin(w("G102", 8))        # and pulled mountaineers from a ravine with ropes,
    n = N(); cy0 = -14.0
    S("f06_ravine", "woods",
      [A("jeanne", EDGE[0] + 1.0, EDGE[1] + 1.6, 180, "grittedAngry", clips=[("pullRope", AT(0))], scale=0.92),
       A("rescuer", EDGE[0] - 1.6, EDGE[1] - 0.8, 0, "worried", faces=[(AT(n - 10), "bigHappy")], clips=[("climb", AT(0))], air=AIR((0, EDGE[0] - 1.6, cy0, EDGE[1] - 0.8), (n, EDGE[0] - 1.6, -3.0, EDGE[1] - 0.8))),
       A("postman", EDGE[0] + 3.0, EDGE[1] - 0.8, 0, "scream", clips=[("hangOn", AT(0))], air=AIR((0, EDGE[0] + 3.0, cy0 - 4.0, EDGE[1] - 0.8), (n, EDGE[0] + 3.0, -7.0, EDGE[1] - 0.8)))],
      C([-180.0, 2.6, -17.0], [-190.0, -2.0, -10.0], push=0.03),
      vfx=[ROPE([hands_of(EDGE[0] + 1.0, EDGE[1] + 1.6, 180, 0.92), [EDGE[0], 0.3, EDGE[1] - 0.1], PK_((0, [EDGE[0] - 1.6, cy0 + 4.6, EDGE[1] - 0.8], None), (n, [EDGE[0] - 1.6, 1.6, EDGE[1] - 0.8], "linear"))], sag=0.01),
           ROPE([hands_of(EDGE[0] + 1.0, EDGE[1] + 1.6, 180, 0.92), [EDGE[0] + 2.0, 0.3, EDGE[1] - 0.1], PK_((0, [EDGE[0] + 3.0, cy0 + 0.6, EDGE[1] - 0.8], None), (n, [EDGE[0] + 3.0, -2.4, EDGE[1] - 0.8], "linear"))], sag=0.01)],
      sfx=[AMB("wind_low", -24), SFX("string_zip", 4, g=-20)])
    begin(w("G102", 16))       # a local legend.
    n = N()
    S("f07_legend", "station",
      [],
      C([RS[0] + 1.4, 3.6, RS[1] + 3.0], [RS[0] + 1.2, 3.4, RS[1] + 0.8], push=0.03, fov=44),
      vfx=[STILL("oldPhoto", (RS[0] + 1.2, 3.4, RS[1] + 0.8), (0, 0, 0)), {"type": "glint", "pos": [RS[0] + 1.5, 3.9, RS[1] + 0.9], "start": 6}],
      sfx=[AMB("wind_low", -26), SFX("chime_gold", 4, g=-18)])

    # ======================================================================= TAKING OVER (G103-G105)
    begin(w("G103", 0))        # Grandma admits she's losing strength and wanted to see who would take over,
    n = N()
    S("f08_admits", "station",
      [A("jeannePurse", *JS, yaw_to(*JS, *YS), "sadDown", faces=[(w("G103", "wanted"), "dotSmile")], clips=[("lookHands", AT(0)), ("rest", AT(LF(w("G103", "wanted"))))], talk=TALK("G103", 1, 12))],
      P(*JS, yaw_to(*JS, *YS) + 25, "med", el=6),
      sfx=[AMB("wind_low", -26)])
    begin(w("G104", 0))        # especially after you turned back three meters from winning to help.
    n = N()
    S("f09_turned", "station",
      [A("youSport", *YS, yaw_to(*YS, *JS), "nervous", faces=[(AT(n // 2), "happyArcs")], clips=[("rubHead", AT(4))], scale=k16),
       A("jeannePurse", *JS, yaw_to(*JS, *YS), "dotSmile", clips=[("proud", AT(6))])],
      C([35.0, 4.6, -24.6], [37.7, 3.6, -16.9], push=0.03),
      sfx=[AMB("wind_low", -26)])
    begin(w("G105", 0))        # She slips her pinky into yours without checking her watch.
    n = N(); fwch = LF(w("G105", "watch"))
    YS2, JS2 = (37.0, -16.6), (38.6, -17.6)
    S("f10_pinky", "station",
      [A("youSport", *YS2, yaw_to(*YS2, *JS2), "happyArcs", clips=[("pinky", AT(2))], scale=k16),
       A("jeannePurse", *JS2, yaw_to(*JS2, *YS2), "happyArcs", faces=[(AT(fwch), "eyesClosedTalk")], clips=[("pinky", AT(2))])],
      C([34.6, 4.0, -22.2], [37.8, 3.4, -17.1], push=0.03),
      sfx=[AMB("wind_low", -26), SFX("chime_gold", 4, g=-22), SFX("clock_tick", fwch, g=-24)])

    # ======================================================================= THE CAR, AND THE BUCKET (G106-G108)
    CAR = (-12.0, 3.0)          # the hatchback in the lane of the snowy car park, front at +X (bumper at x -4.4)
    JL = (-3.0, 3.0)
    begin(w("G106", 0))        # Ten minutes later in the parking lot,
    n = N(); fd = n // 2
    S("g01_lot", "lot",
      [A("jeannePurse", *JL, -90, "dotSmile", faces=[(AT(fd + 2), "worried")], clips=[("walk", AT(-10)), ("rest", AT(0)), ("headDown", AT(fd + 4))]),
       A("youSport", 2.0, 8.0, -120, "dotSmile", scale=k16), A("giant", 5.0, 6.0, -105, "dotSmile", scale=GS)],
      C([-9.0, 4.6, -3.4], [-3.4, 3.2, 3.6], push=0.03),
      setParams={"snow": 1},
      vfx=[STILL("car", (CAR[0], 0, CAR[1])), ARC("specs", fd, fd + 10, hand(*JL, -90, 1.0, 0.8, 0.0, 4.6), (CAR[0] + 7.0, 0.08, CAR[1] + 0.4), h=0.3)],
      sfx=[AMB("wind_low", -26), SFX("pop_soft", fd + 10, g=-20)])
    begin(w("G106", 7))        # she lifts the front of a car one-handed to grab her glasses.
    n = N(); fl = LF(w("G106", "lifts")) + 2; fg = LF(w("G106", "grab"))
    S("g02_lift", "lot",
      [A("jeannePurse", *JL, -90, "dotSmile", clips=[("liftUnder", AT(0)), ("liftOneUp", AT(fl)), ("pick", AT(fg))]),
       A("youSport", 2.0, 8.0, -120, "hollowShock", faces=[(AT(fl + 6), "scream")], scale=k16), A("giant", 5.0, 6.0, -105, "hollowShock", faces=[(AT(fl + 8), "shocked")], scale=GS)],
      C([-10.0, 4.8, -4.6], [-3.0, 3.4, 4.0], push=0.03),
      setParams={"snow": 1},
      vfx=[THING("car", [(0, (CAR[0], 0, CAR[1]), (0, 0, 0), None), (fl, (CAR[0], 0, CAR[1]), (0, 0, 0), None), (fl + 10, (CAR[0], 0, CAR[1]), (0, 0, 22), "smooth")]),
           THING("specs", [(0, (CAR[0] + 7.0, 0.08, CAR[1] + 0.4), (0, 0, 0), None), (fg + 6, (CAR[0] + 7.0, 0.08, CAR[1] + 0.4), (0, 0, 0), None)], show=[0, fg + 6])],
      sfx=[AMB("wind_low", -26), SFX("metal_clank", fl, g=-14), SFX("crowd_panic", fl + 8, g=-30)])
    YW = K11                   # the next morning at the well: you, sixteen, where you pulled as a kid
    begin(w("G107", 0))        # And the next morning at the well: two taps,
    n = N(); t1 = LF(w("G107", "taps")) - 6; t2 = t1 + 8
    S("h01_taps", "yard",
      [A("youTeen", *YW, KWY, "dotSmile", faces=[(AT(t1), "smug")], clips=[("reachBoth", AT(0))], scale=k16)],
      P2(YW, WELL, KWY + 45, 10.0, y=3.6, el=10, k=0.25),
      setParams={"patch": 1.0}, vfx=[bucket([(0, 0.6)]), ROPE([[WELL[0], 2.05, WELL[1]], PULLEY, hands_of(*YW, KWY, k16)], sag=0.03, taps=[t1, t2])],
      sfx=[AMB("wind_low", -28), SFX("click", t1, g=-10), SFX("click", t2, g=-10)])
    AGE("THE NEXT MORNING", dur=1.6)
    begin(w("G107", 9))        # you pull with all your might,
    n = N()
    S("h02_pull", "yard",
      [A("youTeen", *YW, KWY, "grittedAngry", faces=[(AT(n // 2), "pain")], clips=[("heave", AT(0)), ("strain", AT(6))], scale=k16)],
      C([fwd(*YW, KWY + 35, 6.8)[0], 4.6, fwd(*YW, KWY + 35, 6.8)[1]], [YW[0], 3.4, YW[1]], push=0.03),
      setParams={"patch": 1.0}, vfx=[bucket([(0, 0.6)]), ROPE([[WELL[0], 2.05, WELL[1]], PULLEY, hands_of(*YW, KWY, k16)], sag=0.0)],
      sfx=[AMB("wind_low", -28), SFX("squeak", 6, g=-16), SFX("riser", 2, g=-24)])
    begin(w("G107", 15))       # and the bucket doesn't budge a millimeter.
    n = N()
    S("h03_budge", "yard",
      [A("youTeen", *YW, KWY, "pain", faces=[(AT(n // 2), "hollowShock")], clips=[("heave", AT(0)), ("strain", AT(0))], scale=k16)],
      C([fwd(*YW, KWY + 44, 5.8)[0], 4.3, fwd(*YW, KWY + 44, 5.8)[1]], [YW[0], 3.3, YW[1]], push=0.03),
      setParams={"patch": 1.0}, vfx=[bucket([(0, 0.6)]), ROPE([[WELL[0], 2.05, WELL[1]], PULLEY, hands_of(*YW, KWY, k16)], sag=0.0)],
      sfx=[AMB("wind_low", -28), SFX("squeak", 4, g=-18)])
    begin(w("G108", 0))        # Grandma sips her coffee on the patio:
    n = N()
    S("h04_patio", "yard",
      [A("jeanneRobe", 10.0, -16.6, -40, "dotSmile", faces=[(AT(n - 12), "smug")], clips=[("sit", AT(0)), ("sip", AT(2))], y=-0.35, prop="mug")],
      P(10.0, -16.6, -10, "med", y=-0.35, el=6),
      setParams={"patch": 1.0}, sfx=[AMB("wind_low", -28), SFX("drip", 10, g=-30)])
    begin(w("G108", 7))        # "Oh, well, your grandfather's back from vacation."
    n = N(); fg = LF(w("G108", "grandfather's"))
    S("h05_grandpa", "yard",
      [A("jeanneRobe", 10.0, -16.6, -40, "smug", clips=[("sit", AT(0)), ("holdCup", AT(0))], y=-0.35, prop="mug", talk=TALK("G108", 7, 13))],
      P(10.0, -16.6, -40, "close", y=-0.35, el=6),
      setParams={"patch": 1.0}, sfx=[AMB("wind_low", -28)])
    begin(w("G108", 10))       # (in the cellar: grandpa, holding the second rope, waves)
    n = N(); GP = (3.6, 0.6)
    S("h06_cellar", "cellar",
      [A("grandpa", *GP, 0, "grittedAngry", faces=[(AT(16), "bigHappy")], clips=[("pullRope", AT(0)), ("goofyWave", AT(18))])],
      C([3.0, 4.4, 8.0], [3.4, 4.0, 0.6], push=0.03),
      vfx=[ROPE([[2.0, 8.0, 0.0], [2.0, 7.4, 0.0], hands_of(*GP, 0, 1.0)], sag=0.02), black_out(n - 14, n)],
      sfx=[AMB("drip", -30), SFX("boing", 18, g=-16), SFX("family_laugh", 20, g=-22)])
