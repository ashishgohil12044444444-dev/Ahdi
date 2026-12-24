# Part 2 (G045-G077): the summer feast, the carp getting old, laundry before the storm and the couch out of the glare, the twelve
# carts, the well giant, high school (dodgeball, laps, push-ups, the dumbbell rack, the can, the ball on the roof), the bus and the
# video, three pro athletes and what the chores really weigh. Executed inside make_story.py after part1.py (its helpers are globals).

def part2():
    # ======================================================================= THE SUMMER FEAST (G045-G050)
    k9 = S_KID9
    feast = {"feast": True, "patch": 0.35}
    # the long table along X at (-12, 4): benches at z 1.8 (facing +Z) and z 6.2 (facing -Z), places at x -17.25, -13.75, -10.25, -6.75
    FAM = [("dad", -6.75, 1.8, 0), ("mom", -10.25, 1.8, 0), ("aunt", -13.75, 1.8, 0), ("uncle", -17.25, 1.8, 0),
           ("jeanneApron", -17.25, 6.2, 180), ("cousinA", -13.75, 6.2, 180), ("cousinB", -10.25, 6.2, 180)]
    SEAT_Y = {1.0: -0.35, 0.72: 0.22}
    KIDF = (-3.6, 4.0)                  # where you stop: the east end of the table, facing -X along it
    def family(face="bigHappy", faces=(), lean=None, skip=(), dad_yaw=0, dad_talk=None, eat=False):
        out = []
        for ch, x, z, yaw in FAM:
            if ch in skip: continue
            s = 0.72 if ch.startswith("cousin") else 1.0
            cl = [("sit", AT(0))] + ([("eat", AT(0))] if eat else []) + ([("sitLeanBack", AT(lean))] if lean is not None else [])
            kw = {"talk": dad_talk} if (dad_talk and ch == "dad") else {}
            out.append(A(ch, x, z, dad_yaw if ch == "dad" else yaw, face, faces=faces, clips=cl, scale=s, y=SEAT_Y[s], **kw))
        return out
    def chicken(keys, seed=0):
        """keys: (frame, (x, z)) - a running chicken facing where it goes"""
        out, prev = [], None
        for i, (f, (x, z)) in enumerate(keys):
            nx = keys[min(i + 1, len(keys) - 1)][1]; yaw = yaw_to(x, z, *nx) if nx != (x, z) else (prev or 0); prev = yaw
            out.append((f, (x, 0, z), (0, yaw, 0), "linear" if i else None))
        return THING("chicken", out)

    KD, JD = (4.6, -13.6), (5.5, -16.6)          # you and Jeanne by the house door (x 4..7, z -20)
    KDY = yaw_to(*KD, *JD)
    begin(w("G045", 0))        # The summer you're nine, the whole family eats in the yard.
    S("p01_feast", "yard",
      family(eat=True, skip=("jeanneApron",)) + [A("youKid", *KD, KDY, "bigHappy", scale=k9), A("jeanneApron", *JD, yaw_to(*JD, *KD), "bigHappy", clips=[("presentPlate", AT(0))], prop="tray8")],
      C([14.0, 7.6, 2.0], [-8.0, 2.6, -1.0], push=0.03),
      setParams=feast, look="GM_SUMMER", vfx=[black_in(0, 8)], sfx=[AMB("wind_low", -28), AMB("family_laugh", -30)])
    AGE("9 YEARS OLD")
    begin(w("G046", 0))        # Grandma hands you a tray with eight bowls of soup
    n = N(); fh = LF(w("G046", "hands")) + 6
    S("p02_tray", "yard",
      [A("jeanneApron", *JD, yaw_to(*JD, *KD), "smug", clips=[("presentPlate", AT(0)), ("emptyHands", AT(fh + 2))], prop="tray8", propLen=K((0, 1), (fh, 1), (fh + 1, 0))),
       A("youKid", *KD, KDY, "bigHappy", faces=[(AT(fh + 3), "nervous")], clips=[("rest", AT(0)), ("carry", AT(fh - 3))], scale=k9, prop="tray8", propLen=K((0, 0), (fh, 0), (fh + 1, 1)))],
      P2(KD, JD, -100, 8.4, y=3.2, el=10, k=0.5),
      setParams=feast, look="GM_SUMMER", sfx=[AMB("wind_low", -28), SFX("click", fh, g=-22)])
    begin(w("G046", "filled"))   # filled to the brim.  -- the bowls, full to the top
    S("p03_brim", "yard",
      [A("youKid", *KD, KDY, "nervous", faces=[(AT(14), "determined")], clips=[("carry", AT(0))], scale=k9, prop="tray8")],
      P(*KD, KDY + 25, "close", s=k9, el=20, dy=-0.4),
      setParams=feast, look="GM_SUMMER", sfx=[AMB("wind_low", -28), SFX("drip", 6, g=-24)])

    # the run: from the door down to the east end of the table, the chickens behind
    begin(w("G047", 0))        # Chickens spot the croutons,
    n = N()
    S("p04_chickens", "yard",
      [],
      C([-13.6, 2.6, -6.4], [-20.0, 1.2, -11.6], push=0.04),
      setParams=feast, look="GM_SUMMER",
      vfx=[THING("chicken", [(0, (-20.6, 0, -11.0), (0, 30, 0), None), (8, (-20.6, 0, -11.0), (0, 30, 0), None), (12, (-20.6, 0, -11.0), (0, 95, 0), "snap")]),
           THING("chicken", [(0, (-19.0, 0, -12.0), (0, -20, 0), None), (10, (-19.0, 0, -12.0), (0, -20, 0), None), (14, (-19.0, 0, -12.0), (0, 85, 0), "snap")]),
           THING("chicken", [(0, (-21.6, 0, -12.6), (0, 160, 0), None), (12, (-21.6, 0, -12.6), (0, 160, 0), None), (16, (-21.6, 0, -12.6), (0, 70, 0), "snap")]),
           LABEL(["!"], [-20.0, 3.2, -11.6], (0, 45, 0), size=(0.8, 0.9), bg="#f2c230", show=[14, 999])],
      sfx=[AMB("wind_low", -28), SFX("squeak", 12, g=-16), SFX("pop_b", 14, g=-18)])
    begin(w("G047", 4))        # you speed up,
    n = N(); a0, a1 = (1.2, -12.0), (0.8, -5.0)
    S("p05_speed", "yard",
      [A("youKid", *a0, yaw_to(*a0, *a1), "determined", clips=[("runLeaning", AT(0)), ("carry", AT(0))], scale=k9, prop="tray8", path=[{"f": 0, "pos": list(a0)}, {"f": n, "pos": list(a1)}])],
      TK([(0, [7.0, 3.8, -6.6], [1.0, 2.4, -9.6]), (n, [6.6, 3.8, 0.2], [0.8, 2.4, -4.6])]),
      setParams=feast, look="GM_SUMMER",
      vfx=[chicken([(0, (-1.6, -14.0)), (n, (-0.4, -9.0))]), chicken([(0, (-3.0, -15.0)), (n, (-1.8, -10.4))]), {"type": "speedLines", "start": 0, "life": n, "opacity": 0.2}],
      sfx=[AMB("wind_low", -26), AMB("footsteps_wet", -22)])
    begin(w("G047", 7))        # they speed up,
    n = N(); b0, b1 = (0.8, -3.6), (0.6, 2.6)
    S("p06_they", "yard",
      [A("youKid", *b0, yaw_to(*b0, *b1), "grittedAngry", clips=[("runLeaning", AT(0)), ("carry", AT(0))], scale=k9, prop="tray8", path=[{"f": 0, "pos": list(b0)}, {"f": n, "pos": list(b1)}])],
      TK([(0, [-1.6, 2.2, -11.0], [1.6, 1.4, -5.0]), (n, [-1.2, 2.2, -4.6], [1.4, 1.8, 1.6])]),
      setParams=feast, look="GM_SUMMER",
      vfx=[chicken([(0, (0.4, -8.6)), (n, (0.2, -2.0))]), chicken([(0, (-1.0, -9.6)), (n, (-0.8, -3.2))]), chicken([(0, (1.4, -10.4)), (n, (1.2, -3.6))]),
           {"type": "speedLines", "start": 0, "life": n, "opacity": 0.3}],
      sfx=[AMB("wind_low", -24), SFX("squeak", 4, g=-16), SFX("squeak", 18, g=-18)])
    begin(w("G047", 10))       # you slam to a stop in front of the table:
    n = N(); fs = LF(w("G047", "stop")); c0 = (1.2, 4.0)
    S("p07_stop", "yard",
      family(face="bigHappy", faces=[(AT(fs), "hollowShock")]) + [A("youKid", *c0, -90, "grittedAngry", faces=[(AT(fs), "determined")], clips=[("runLeaning", AT(0)), ("carry", AT(0))], scale=k9, prop="tray8",
         path=[{"f": 0, "pos": list(c0)}, {"f": fs, "pos": list(KIDF)}])],
      C([-0.6, 4.6, 13.6], [-5.0, 2.6, 4.0], push=0.02),
      setParams=feast, look="GM_SUMMER", vfx=[DUST((KIDF[0] - 0.3, 0.2, KIDF[1]), fs, count=14)],
      sfx=[AMB("wind_low", -26), SFX("squeak", fs - 2, g=-12), SFX("hit", fs, g=-18)])
    begin(w("G048", 0))        # all eight people lean back at once,  -- down the length of the table at you
    n = N()
    S("p08_lean", "yard",
      family(face="hollowShock", faces=[(AT(4), "scream")], lean=2) + [A("youKid", *KIDF, -90, "determined", clips=[("carry", AT(0))], scale=k9, prop="tray8")],
      C([-25.0, 5.0, 4.0], [-7.0, 3.0, 4.0], push=0.03),
      setParams=feast, look="GM_SUMMER", sfx=[AMB("wind_low", -28), SFX("whoosh_short", 2, g=-16)])
    begin(w("G048", 7))        # the soup keeps sliding forward in the bowls,
    n = N()
    S("p09_slide", "yard",
      [A("youKid", *KIDF, -90, "hollowShock", clips=[("carry", AT(0))], scale=k9, prop="tray8")] + family(face="hollowShock", lean=-100, skip=("jeanneApron", "uncle", "aunt", "mom")),
      C([-7.6, 5.6, 5.4], [-3.8, 3.2, 4.0], push=0.03),
      setParams=feast, look="GM_SUMMER", sfx=[AMB("wind_low", -28), SFX("soup_bubble", 2, g=-18), SFX("whoosh_quick", 8, g=-22)])
    begin(w("G049", 0))        # and you inch the tray to catch it and slow down gently.
    n = N(); ki = (KIDF[0] - 0.5, KIDF[1])
    S("p10_inch", "yard",
      [A("youKid", *KIDF, -90, "determined", faces=[(AT(n - 14), "dotSmile")], clips=[("carry", AT(0))], scale=k9, prop="tray8",
         path=[{"f": 0, "pos": list(KIDF)}, {"f": 10, "pos": [KIDF[0] - 0.35, KIDF[1]]}, {"f": n - 8, "pos": list(ki)}])] + family(face="hollowShock", lean=-100, skip=("uncle", "aunt")),
      C([-8.6, 5.0, 7.4], [-4.0, 3.0, 4.0], push=0.03),
      setParams=feast, look="GM_SUMMER", sfx=[AMB("wind_low", -28)])
    begin(w("G049", "Not"))    # Not a drop on the tablecloth.
    n = N()
    S("p11_nodrop", "yard",
      family(face="hollowShock", faces=[(AT(18), "bigHappy")], lean=-100) + [A("youKid", *ki, -90, "coolSmirk", clips=[("emptyHands", AT(0))], scale=k9)],
      C([-2.6, 6.6, 10.4], [-8.4, 3.0, 4.0], push=0.03),
      setParams=feast, look="GM_SUMMER", vfx=[STILL("tray8", (-5.4, 3.02, 4.0), (0, 90, 0)), {"type": "glint", "pos": [-5.4, 3.6, 4.0], "start": 6}],
      sfx=[AMB("wind_low", -28), SFX("glint_ting", 6, g=-14), SFX("family_laugh", 18, g=-24)])
    begin(w("G050", 0))        # Your dad stares, impressed: "Where'd you learn that?...  -- over your shoulder
    n = N()
    S("p12_dad", "yard",
      family(face="hollowShock", faces=[(w("G050", "Where'd"), "neutralTalk")], dad_yaw=40, dad_talk=TALK("G050", 4, 7), skip=("jeanneApron",)) + [A("youKid", *ki, -90, "coolSmirk", scale=k9)],
      C([-1.4, 4.9, 3.0], [-6.75, 3.7, 1.8], push=0.025),
      setParams=feast, look="GM_SUMMER", vfx=[STILL("tray8", (-5.4, 3.02, 4.0), (0, 90, 0))], sfx=[AMB("wind_low", -28)])
    begin(w("G050", 8))        # Watering the strawberries, Dad."  -- over his shoulder at you
    n = N()
    S("p13_kid", "yard",
      family(face="hollowShock", dad_yaw=40, skip=("jeanneApron",)) + [A("youKid", *ki, -100, "coolSmirk", faces=[(AT(n - 10), "dotSmile")], clips=[("thumbsUp", AT(8))], scale=k9, talk=TALK("G050", 8, 11))],
      C([-8.0, 5.0, 5.8], [-4.0, 3.2, 4.0], push=0.025),
      setParams=feast, look="GM_SUMMER", vfx=[STILL("tray8", (-5.4, 3.02, 4.0), (0, 90, 0))], sfx=[AMB("wind_low", -28)])

    # ======================================================================= TEN: THE CARP IS GETTING OLD (G051-G053)
    k10 = 0.7
    begin(w("G051", 0))        # At ten, your strawberry patch takes up half the yard
    S("q01_patch", "yard",
      [A("youKid", *KID_W, KWY, "eyesClosedTalk", clips=[("pullRope", AT(0))], scale=k10)],
      C([20.0, 8.0, 6.0], [4.0, 1.0, -2.0], push=0.04),
      setParams={"patch": 1.0}, vfx=[bucket([(0, 0.6), (90, 2.2)]), well_rope([(0, 0.6), (90, 2.2)], hands_of(*KID_W, KWY, k10))],
      sfx=[AMB("wind_low", -26)])
    AGE("10 YEARS OLD")
    begin(w("G051", 10))       # and you haul the bucket up while yawning.
    n = N(); fy = LF(w("G051", "yawning")) - 4
    S("q02_yawn", "yard",
      [A("youKid", *KID_W, KWY, "dotSmile", faces=[(AT(fy), "eyesClosedTalk"), (AT(fy + 26), "dotSmile")], clips=[("pullRope", AT(0))], scale=k10)],
      P2(KID_W, WELL, KWY + 45, 9.0, y=3.0, el=10, k=0.25),
      setParams={"patch": 1.0}, vfx=[bucket([(0, 0.4), (n, 2.9)]), well_rope([(0, 0.4), (n, 2.9)], hands_of(*KID_W, KWY, k10))],
      sfx=[AMB("wind_low", -26), SFX("gear_grind", 0, g=-30)])
    JK = (-9.0, -1.9)          # Jeanne in the chair at the table's north end, facing +Z; you opposite at KID_K
    begin(w("G052", 0))        # One evening at dinner you say, "You know, Grandma, I think your carp is getting old."
    n = N()
    S("q03_dinner", "kitchen",
      [A("youKid", *KID_K, 180, "neutralTalk", faces=[(w("G052", "carp"), "smug")], clips=[("sit", AT(0)), ("eat", AT(0))], scale=k10, y=0.74, talk=TALK("G052", 6, 15)),
       A("jeanneApron", *JK, 0, "dotSmile", clips=[("sit", AT(0)), ("eat", AT(0))], y=0.1)],
      C([-7.0, 5.4, -4.6], [-9.0, 3.4, 3.9], push=0.03),
      look="GM_EVE", setParams={"plates": True, "jar": False}, sfx=[AMB("kitchen_amb", -30), AMB("cricket", -34)])
    begin(w("G052", 16))       # She stops chewing: "Oh yeah?"
    n = N()
    S("q04_jeanne", "kitchen",
      [A("jeanneApron", *JK, 0, "dotSmile", faces=[(AT(4), "deadpan"), (w("G052", "Oh"), "smug")], clips=[("sit", AT(0)), ("eat", AT(-40)), ("rest", AT(4))], y=0.1, talk=TALK("G052", 19, 20))],
      P(*JK, 25, "close", y=0.1, el=8),
      look="GM_EVE", setParams={"plates": True, "jar": False}, sfx=[AMB("kitchen_amb", -30), AMB("cricket", -34)])
    begin(w("G053", 0))        # Next morning, two taps,
    n = N(); t1 = LF(w("G053", "taps")) - 6; t2 = t1 + 8
    S("q05_taps", "yard",
      [A("youKid", *K05, KWY, "dotSmile", faces=[(AT(t1), "smug")], clips=[("reachBoth", AT(0))], scale=k10)],
      P2(K05, WELL, KWY + 45, 9.0, y=3.0, el=10, k=0.25),
      setParams={"patch": 1.0}, vfx=[bucket([(0, 0.6)]), ROPE([[WELL[0], 2.05, WELL[1]], PULLEY, hands_of(*K05, KWY, k10)], sag=0.03, taps=[t1, t2])],
      sfx=[AMB("wind_low", -28), SFX("click", t1, g=-10), SFX("click", t2, g=-10)])
    begin(w("G053", 4))        # you pull, and your feet lift off the ground.
    n = N(); fl = LF(w("G053", "lift")) - 2; hp = hands_of(*K05, KWY, k10); up = fwd(*K05, KWY, 1.4)
    S("q06_lift", "yard",
      [A("youKid", *K05, KWY, "determined", faces=[(AT(fl), "scream")], clips=[("heave", AT(0)), ("hangOn", AT(fl))], scale=k10,
         air=AIR((0, K05[0], 0, K05[1]), (fl, K05[0], 0, K05[1]), (fl + 6, up[0], 1.6, up[1]), (n, up[0], 1.9, up[1])))],
      P2(K05, WELL, KWY + 60, 10.5, y=3.6, el=8, k=0.3),
      setParams={"patch": 1.0},
      vfx=[THING("bucket", [(0, (WELL[0], 0.6, WELL[1]), (0, 0, 0), None), (fl, (WELL[0], 0.6, WELL[1]), (0, 0, 0), None), (fl + 6, (WELL[0], -1.2, WELL[1]), (0, 0, 0), "easeInQuad")]),
           ROPE([PK_((0, [WELL[0], 2.05, WELL[1]], None), (fl, [WELL[0], 2.05, WELL[1]], None), (fl + 6, [WELL[0], 0.2, WELL[1]], "easeInQuad")), PULLEY,
                 PK_((0, hp, None), (fl, hp, None), (fl + 6, [up[0], 1.6 + 2.5, up[1]], "easeOutQuad"), (n, [up[0], 1.9 + 2.5, up[1]], None))], sag=0.02),
           SPRAY((WELL[0], 0.8, WELL[1]), fl + 2, count=18, up=0.8, spread=0.7, life=22, size=0.2)],
      sfx=[AMB("wind_low", -26), SFX("string_zip", fl, g=-10), SFX("boing", fl + 4, g=-16)])
    begin(w("G053", 13))       # You go apologize to the well.
    n = N()
    S("q07_sorry", "yard",
      [A("youKid", *K05, KWY, "nervous", faces=[(AT(16), "sadDown")], clips=[("bow", AT(6))], scale=k10)],
      P2(K05, WELL, KWY + 80, 9.6, y=2.8, el=8, k=0.4),
      setParams={"patch": 1.0}, vfx=[bucket([(0, 0.6)])], sfx=[AMB("wind_low", -28), SFX("pop_soft", 10, g=-20)])

    # ======================================================================= THE STORM AND THE COUCH (G054-G055)
    k11 = 0.74
    storm = {"storm": True, "patch": 1.0}
    begin(w("G054", 0))        # At Grandma's, you have until the second lightning bolt to bring in thirty drying clothes.
    n = N(); b1 = 6
    S("r01_storm", "yard",
      [A("youKid", 18.0, 16.4, -90, "hollowShock", faces=[(AT(b1 + 4), "determined")], clips=[("rest", AT(0)), ("runLeaning", AT(b1 + 10))], scale=k11,
         path=[{"f": 0, "pos": [18.0, 16.4]}, {"f": b1 + 10, "pos": [18.0, 16.4]}, {"f": n, "pos": [12.0, 16.4]}])],
      C([16.0, 5.6, 24.4], [11.0, 4.2, 12.0], push=0.03),
      setParams={**storm, "clothes": 30}, look="GM_STORM",
      vfx=[{"type": "bolt", "pos": [-20, 70, -140], "at": [b1], "life": 6}, white_flash(b1, b1 + 10), {"type": "rain", "centre": [12, 13, 16], "box": [40, 30, 30], "count": 1100, "opacity": 0.35}],
      sfx=[AMB("rain_light", -24), AMB("wind_high", -30), SFX("thunder", b1 + 4, g=-8)])
    begin(w("G054", 10))       # bring in thirty drying clothes.  -- along the line, the pile growing
    n = N(); xa, xb = 20.0, 4.0
    S("r02_grab", "yard",
      [A("youKid", xa, 15.8, -90, "grittedAngry", clips=[("runLeaning", AT(0)), ("carry", AT(0))], scale=k11, prop="laundry", path=[{"f": 0, "pos": [xa, 15.8]}, {"f": n, "pos": [xb, 15.8]}])],
      TK([(0, [xa - 7.0, 4.0, 23.0], [xa - 2.0, 3.0, 15.0]), (n, [xb - 7.0, 4.0, 23.0], [xb - 2.0, 3.0, 15.0])]),
      setParams={**storm, "clothes": 6}, look="GM_STORM", vfx=[{"type": "rain", "centre": [10, 13, 16], "box": [40, 30, 30], "count": 1100, "opacity": 0.35}, {"type": "speedLines", "start": 0, "life": n, "opacity": 0.3}],
      sfx=[AMB("rain_light", -24), AMB("wind_high", -30), SFX("whoosh_quick", 4, g=-20), SFX("whoosh_quick", 16, g=-22)])
    begin(w("G054", "clothes"))    # (the second bolt as you reach the door)
    n = N(); b2 = 8; DR = (5.5, -16.6)
    S("r03_bolt2", "yard",
      [A("youKid", 6.2, -12.0, 180, "grittedAngry", faces=[(AT(b2 + 2), "bigHappy")], clips=[("runLeaning", AT(0)), ("carry", AT(0))], scale=k11, prop="laundry",
         path=[{"f": 0, "pos": [6.2, -12.0]}, {"f": b2, "pos": list(DR)}]),
       A("jeanneApron", 5.5, -19.0, 0, "smug", clips=[("rest", AT(0)), ("thumbsUp", AT(b2 + 4))])],
      P2(DR, (5.5, -19.0), -30, 9.0, y=3.4, el=8, k=0.5),
      setParams={**storm, "clothes": 0}, look="GM_STORM",
      vfx=[{"type": "bolt", "pos": [30, 70, -140], "at": [b2], "life": 6}, white_flash(b2, b2 + 10), {"type": "rain", "centre": [6, 13, -14], "box": [40, 30, 30], "count": 1100, "opacity": 0.35}],
      sfx=[AMB("rain_heavy", -20), SFX("thunder", b2 + 3, g=-6), SFX("door_slam", b2 + 1, g=-16)])
    JC = (10.0, -1.2)          # Jeanne on the couch (seat top 1.6) facing the TV at (10, -10.2)
    begin(w("G055", 0))        # When there's glare on the TV,
    n = N()
    S("r04_glare", "living",
      [A("jeanneRobe", *JC, 180, "angryFrown", clips=[("sit", AT(0))], y=-0.3)],
      C([6.6, 4.8, -7.4], [10.0, 3.2, -1.6], push=0.03),
      setParams={"glare": 1.0, "couch": True}, vfx=[{"type": "rays", "pos": [10.0, 4.2, -9.9], "size": 5.0}],
      sfx=[AMB("clock_tick", -30), SFX("glint_ting", 4, g=-16)])
    begin(w("G055", 6))        # you slide the couch with her still on it.
    n = N(); fm = 10; dx = -4.2
    S("r05_slide", "living",
      [A("jeanneRobe", *JC, 180, "angryFrown", faces=[(AT(fm + 10), "dotSmile")], clips=[("sit", AT(0)), ("sip", AT(fm + 12))], y=-0.3, prop="mug",
         path=[{"f": 0, "pos": list(JC)}, {"f": fm, "pos": list(JC)}, {"f": fm + 20, "pos": [JC[0] + dx, JC[1]]}]),
       A("youKid", 14.6, -1.0, -90, "determined", clips=[("reachForward", AT(0)), ("walk", AT(fm))], scale=k11,
         path=[{"f": 0, "pos": [14.6, -1.0]}, {"f": fm, "pos": [14.6, -1.0]}, {"f": fm + 20, "pos": [14.6 + dx, -1.0]}])],
      C([5.0, 5.0, -7.8], [10.0, 2.6, -1.4], push=0.02),
      setParams={"glare": K((0, 1), (fm, 1), (fm + 20, 0)), "couch": False},
      vfx=[THING("couch", [(0, (10.0, 0, -1.0), (0, 180, 0), None), (fm, (10.0, 0, -1.0), (0, 180, 0), None), (fm + 20, (10.0 + dx, 0, -1.0), (0, 180, 0), "smooth")])],
      sfx=[AMB("clock_tick", -30), SFX("chair_clatter", fm, g=-20), SFX("gear_grind", fm + 2, g=-30)])

    # ======================================================================= TWELVE CARTS (G056-G057)
    k12 = S_TWEEN
    CJ = (-2.0, -19.0)         # Jeanne with her purse by the supermarket doors (x -4..4, z -24)
    begin(w("G056", 0))        # Two years later at the supermarket,
    n = N()
    S("t01_lot", "lot",
      [A("jeannePurse", *CJ, 0, "neutralTalk"), A("youKid", -14.0, -11.0, 100, "dotSmile", clips=[("walk", AT(0)), ("liftBothUp", AT(0))], scale=k12, prop="cartStack",
         path=[{"f": 0, "pos": [-14.0, -11.0]}, {"f": n, "pos": [-10.0, -12.4]}])],
      C([14.0, 7.0, 16.0], [-6.0, 3.6, -12.0], push=0.03),
      vfx=[black_in(0, 8)], sfx=[AMB("city_amb", -28)])
    AGE("12 YEARS OLD")
    begin(w("G056", 6))        # you come back with all twelve parking-lot carts still linked overhead,
    n = N(); c0, c1 = (-11.0, -12.0), (-5.0, -16.6)
    S("t02_carts", "lot",
      [A("youKid", *c0, yaw_to(*c0, *c1), "dotSmile", clips=[("walk", AT(0)), ("liftBothUp", AT(0))], scale=k12, prop="cartStack", path=[{"f": 0, "pos": list(c0)}, {"f": n, "pos": list(c1)}]),
       A("jeannePurse", *CJ, yaw_to(*CJ, *c1), "neutralTalk", faces=[(AT(10), "deadpan")])],
      C([3.6, 5.6, -6.4], [-7.0, 4.6, -15.0], push=0.03),
      sfx=[AMB("city_amb", -28), SFX("metal_clank", 6, g=-22), SFX("metal_clank", 22, g=-24)])
    begin(w("G057", 0))        # asking if she has one euro to separate them.
    n = N(); KC = (-5.0, -16.6)
    S("t03_euro", "lot",
      [A("youKid", *KC, yaw_to(*KC, *CJ), "neutralTalk", faces=[(AT(n - 12), "dotSmile")], clips=[("liftBothUp", AT(0))], scale=k12, prop="cartStack", talk=TALK("G057", 0, 8)),
       A("jeannePurse", *CJ, yaw_to(*CJ, *KC), "deadpan", faces=[(AT(n - 14), "smug")], clips=[("pocket", AT(n - 20))])],
      C([1.5, 4.8, -11.6], [-3.5, 3.8, -17.8], push=0.03),
      sfx=[AMB("city_amb", -28), SFX("money", n - 10, g=-18)])

    # ======================================================================= THE WELL GIANT (G058-G061)
    k13 = S_TEEN13
    begin(w("G058", 0))        # With a grandmother like that, you assume everyone can do it,
    n = N(); u0, u1 = (2.0, -6.0), (-3.6, -4.0)
    S("u01_assume", "yard",
      [A("youKid", *u0, yaw_to(*u0, *u1), "happyArcs", clips=[("walk", AT(0)), ("liftOneUp", AT(0))], scale=k12, prop="gasCylUp", path=[{"f": 0, "pos": list(u0)}, {"f": n, "pos": list(u1)}])],
      C([6.0, 4.6, 6.0], [-1.0, 3.4, -5.0], push=0.03),
      setParams={"patch": 1.0}, sfx=[AMB("wind_low", -28)])
    GI = (-6.2, -3.2); GIY = yaw_to(*GI, *WELL); GS = 1.35
    begin(w("G059", 0))        # One morning, a massive guy stops by the well
    n = N(); g0 = (-1.0, 8.0)
    S("u02_giant", "yard",
      [A("giant", *g0, yaw_to(*g0, *GI), "neutralTalk", clips=[("walk", AT(0)), ("rest", AT(n - 12))], scale=GS, path=[{"f": 0, "pos": list(g0)}, {"f": n - 12, "pos": list(GI)}])],
      C([-2.0, 5.6, -12.0], [-4.0, 4.4, 2.0], push=0.03),
      setParams={"patch": 1.0}, vfx=[STILL("bucket", (WELL[0] + 1.9, 2.7, WELL[1] + 0.6))], sfx=[AMB("wind_low", -28), AMB("footsteps_wet", -24)])
    AGE("13 YEARS OLD")
    BR = (WELL[0] + 1.9, 2.7, WELL[1] + 0.6)       # your bucket sits on the rim
    begin(w("G059", "and"))    # and tries to lift your bucket;
    n = N()
    S("u03_tries", "yard",
      [A("giant", *GI, GIY, "determined", faces=[(AT(10), "grittedAngry")], clips=[("liftUnder", AT(0)), ("strain", AT(8))], scale=GS)],
      P2(GI, WELL, GIY - 45, 11.0, y=4.0, el=10, k=0.3),
      setParams={"patch": 1.0}, vfx=[STILL("bucket", BR)], sfx=[AMB("wind_low", -28), SFX("riser", 6, g=-24)])
    begin(w("G060", 0))        # his shoes trench the gravel,
    n = N()
    S("u04_trench", "yard",
      [A("giant", *GI, GIY, "grittedAngry", clips=[("liftUnder", AT(0)), ("strain", AT(0))], scale=GS, air=AIR((0, GI[0], 0, GI[1]), (n, GI[0], -0.6, GI[1])))],
      C([GI[0] + 3.6, 1.4, GI[1] + 3.6], [GI[0], 0.5, GI[1]], push=0.02),
      setParams={"patch": 1.0}, vfx=[STILL("bucket", BR), DUST((GI[0], 0.1, GI[1]), 2, count=16), DUST((GI[0], 0.1, GI[1]), 16, count=12)],
      sfx=[AMB("wind_low", -28), SFX("dirt_thud", 2, g=-12), SFX("gear_grind", 4, g=-24)])
    begin(w("G060", 5))        # and it doesn't budge.
    n = N()
    S("u05_budge", "yard",
      [A("giant", *GI, GIY, "pain", clips=[("liftUnder", AT(0)), ("strain", AT(0))], scale=GS, y=-0.6)],
      P(*GI, GIY + 65, "med", s=GS, el=10, dy=-0.6),
      setParams={"patch": 1.0}, vfx=[STILL("bucket", BR), {"type": "steam", "pos": [GI[0], 7.0, GI[1]], "start": 4}],
      sfx=[AMB("wind_low", -28), SFX("squeak", 8, g=-20)])
    TE = (-6.4, -7.8)                       # you, by the bucket on the rim, facing him
    begin(w("G061", 0))        # You lift it one-handed to show there are no screws underneath,
    n = N(); fl = 8
    S("u06_lift", "yard",
      [A("youTeen", *TE, yaw_to(*TE, *GI), "dotSmile", faces=[(AT(fl + 14), "coolSmirk")], clips=[("rest", AT(0)), ("liftOneUp", AT(fl))], scale=k13, prop="bucketUp", propLen=K((0, 0), (fl + 2, 0), (fl + 3, 1))),
       A("giant", *GI, yaw_to(*GI, *TE), "pain", faces=[(AT(fl + 4), "hollowShock")], clips=[("rest", AT(0))], scale=GS, y=-0.6)],
      C([4.7, 5.0, -5.5], [-6.3, 3.6, -5.5], push=0.03),
      setParams={"patch": 1.0}, vfx=[THING("bucket", [(0, BR, (0, 0, 0), None)], show=[0, fl + 3])],
      sfx=[AMB("wind_low", -28), SFX("whoosh_short", fl, g=-16)])
    begin(w("G061", 11))       # then whistle your way off.
    n = N(); e0, e1 = TE, (TE[0] + 8.0, TE[1] + 3.0)
    S("u07_whistle", "yard",
      [A("youTeen", *e0, yaw_to(*e0, *e1), "mouthSmall", clips=[("walk", AT(0)), ("liftOneUp", AT(-30))], scale=k13, prop="bucketUp", path=[{"f": 0, "pos": list(e0)}, {"f": n, "pos": list(e1)}]),
       A("giant", *GI, yaw_to(*GI, *e1), "hollowShock", clips=[("rest", AT(0))], scale=GS, y=-0.6)],
      C([6.0, 5.0, 2.0], [-3.0, 3.6, -6.0], push=0.03),
      setParams={"patch": 1.0}, vfx=[{"type": "notifs", "items": [{"pos": [TE[0] + 3.0, 6.0, TE[1] + 1.2], "at": 6, "kind": 2}], "life": 30}],
      sfx=[AMB("wind_low", -28), SFX("chime_gold", 6, g=-22)])

    # ======================================================================= HIGH SCHOOL (G062-G067)
    k15 = S_TEEN
    YOU_G = (8.0, 3.0)         # you, alone at the end of the line in the gym
    MAT_G = (0.0, -5.0)        # Mattis picking his team
    begin(w("G062", 0))        # At fifteen, you start high school.
    n = N()
    S("x01_school", "school",
      [A("youTeen", 10.0, 2.0, 180, "dotSmile", clips=[("walk", AT(0))], scale=k15, path=[{"f": 0, "pos": [10.0, 2.0]}, {"f": n, "pos": [9.0, -4.0]}])],
      C([26.0, 8.0, 22.0], [0.0, 6.0, -22.0], push=0.03),
      crowds=[{"palette": "school", "count": 16, "area": [-20, -10, 20, 0], "walk": 0.6, "bothWays": True, "facing": 180, "seed": 7}],
      vfx=[black_in(0, 8)], sfx=[AMB("city_amb", -28), SFX("bell_toll", 8, g=-24)])
    AGE("15 YEARS OLD")
    begin(w("G062", 6))        # In P. E., your best friend Mattis picks you last for dodgeball,
    n = N(); fp = LF(w("G062", "last"))
    S("x02_pick", "gym",
      [A("matis", *MAT_G, yaw_to(*MAT_G, -2.0, 3.0), "neutralTalk", clips=[("pointAt", AT(0))], prop="dodgeball", talk=TALK("G062", 12, 17)),
       A("youSport", *YOU_G, 180, "bigHappy", faces=[(AT(fp), "sadDown")], clips=[("rest", AT(0)), ("headDown", AT(fp + 2))], scale=k15)],
      C([15.0, 5.0, -1.4], [1.0, 3.2, -0.6], push=0.03),
      crowds=[{"palette": "school", "count": 7, "area": [-10, 2.4, 5, 3.6], "facing": 180, "seed": 3}],
      sfx=[AMB("crowd_murmur", -30)])
    YB = (6.0, 2.0)            # you on your side of the court, facing -X
    begin(w("G063", 0))        # but you block two balls
    n = N(); h1, h2 = 8, 16
    S("x03_block", "gym",
      [A("youSport", *YB, -90, "determined", clips=[("block", AT(h1 - 4))], scale=k15)],
      C([0.6, 4.4, 10.6], [5.0, 3.2, 1.6], push=0.02),
      vfx=[ARC("dodgeball", h1 - 10, h1, (-10.0, 3.6, 0.0), hand(*YB, -90, k15, 1.0, 0.5, 4.4), h=0.6, before=False),
           ARC("dodgeball", h1, h1 + 18, hand(*YB, -90, k15, 1.0, 0.5, 4.4), (-2.0, 0.5, 8.0), h=2.0),
           ARC("dodgeball", h2 - 10, h2, (-10.0, 3.0, 3.0), hand(*YB, -90, k15, 1.0, -0.6, 4.0), h=0.5, before=False),
           ARC("dodgeball", h2, h2 + 18, hand(*YB, -90, k15, 1.0, -0.6, 4.0), (-1.0, 0.5, -6.0), h=2.0),
           IMPACT(hand(*YB, -90, k15, 1.0, 0.5, 4.4), h1), IMPACT(hand(*YB, -90, k15, 1.0, -0.6, 4.0), h2)],
      sfx=[AMB("crowd_murmur", -30), SFX("punch", h1, g=-14), SFX("punch", h2, g=-14)])
    begin(w("G063", 5))        # and catch the third behind your back,
    n = N(); hc = LF(w("G063", "behind"))
    S("x04_behind", "gym",
      [A("youSport", *YB, -90, "determined", faces=[(AT(hc + 2), "coolSmirk")], clips=[("catchBehind", AT(hc - 6))], scale=k15, prop="dodgeball", propLen=K((0, 0), (hc, 0), (hc + 1, 1)))],
      P(*YB, -90 + 140, "full", s=k15, el=8),
      vfx=[{**ARC("dodgeball", hc - 12, hc, (-10.0, 3.0, -1.0), hand(*YB, -90, k15, -0.6, -0.8, 2.6), h=0.6), "show": [hc - 12, hc]}],
      sfx=[AMB("crowd_murmur", -30), SFX("catch_slap", hc, g=-12), SFX("crowd_cheer", hc + 4, g=-26)])
    begin(w("G063", 12))       # "Like the spoon".
    n = N()
    S("x05_spoon", "gym",
      [A("youSport", *YB, -90, "coolSmirk", clips=[("catchBehind", AT(-40))], scale=k15, prop="dodgeball", talk=TALK("G063", 12, 14))],
      P(*YB, -60, "close", s=k15, el=6),
      sfx=[AMB("crowd_murmur", -30)])
    begin(w("G063", 15))       # Next round, he picks you first.
    n = N()
    S("x06_first", "gym",
      [A("matis", *MAT_G, yaw_to(*MAT_G, *YOU_G), "bigHappy", clips=[("pointAt", AT(4))], prop="dodgeball"),
       A("youSport", *YOU_G, yaw_to(*YOU_G, *MAT_G), "coolSmirk", clips=[("handsHips", AT(0))], scale=k15)],
      C([14.0, 5.0, -6.0], [4.0, 3.4, -1.0], push=0.03),
      crowds=[{"palette": "school", "count": 6, "area": [-12, 2.4, -3, 3.6], "facing": 180, "seed": 3, "mood": "shocked"}],
      sfx=[AMB("crowd_murmur", -30), SFX("crowd_cheer", 6, g=-24)])
    begin(w("G064", 0))        # The next week, you finish twenty laps
    n = N(); xa, xb = -22.0, 22.0
    S("x07_laps", "school",
      [A("youSport", xa, 9.0, 90, "coolSmirk", clips=[("runLeaning", AT(0))], scale=k15, path=[{"f": 0, "pos": [xa, 9.0]}, {"f": n, "pos": [xb, 9.0]}])],
      TK([(0, [xa + 4.0, 3.8, -1.0], [xa + 5.0, 2.6, 9.0]), (n, [xb + 4.0, 3.8, -1.0], [xb + 5.0, 2.6, 9.0])]),
      crowds=[{"palette": "school", "count": 6, "area": [-40, 7.8, -26, 10.2], "walk": 0.5, "facing": 90, "seed": 11}],
      vfx=[{"type": "speedLines", "start": 0, "life": n, "opacity": 0.4}],
      sfx=[AMB("wind_high", -26), AMB("footsteps_wet", -22)])
    panel(tsec(w("G064", "twenty")), tsec(w("G064", "twenty")) + 1.6, kind="banner", title="LAP 20 / 20", lines=[], pos="top")
    CO = (28.0, 2.0)          # the coach by the track
    begin(w("G064", 7))        # before the coach finds his stopwatch.
    n = N(); fw = LF(w("G064", "stopwatch"))
    S("x08_coach", "school",
      [A("coach", *CO, 170, "worried", faces=[(AT(fw), "hollowShock")], clips=[("pocket", AT(0)), ("checkWatch", AT(fw))], prop="stopwatch", propLen=K((0, 0), (fw, 0), (fw + 1, 1))),
       A("youSport", 25.0, 4.6, 131, "coolSmirk", clips=[("handsHips", AT(0))], scale=k15)],
      C([30.0, 4.6, -6.0], [27.0, 3.4, 3.0], push=0.03),
      sfx=[AMB("wind_low", -28), SFX("click", fw, g=-14)])
    PU = (-4.0, 0.0)           # push-ups on the gym floor, facing -X toward the hoop at x -21.5
    begin(w("G065", 0))        # Doing push-ups, a crack runs from your palm
    n = N(); fc = LF(w("G065", "crack"))
    S("x09_pushup", "gym",
      [A("youSport", *PU, -90, "determined", faces=[(AT(fc), "hollowShock")], clips=[("pushup", AT(0))], scale=k15, rot=[{"f": 0, "v": [72, 0]}], pivotY=0, y=0.5)],
      C([-4.4, 2.6, 7.6], [-5.0, 1.2, 0.0], push=0.02),
      vfx=[{"type": "crack", "pos": [PU[0] - 2.6, 0.03, PU[1]], "start": fc, "dur": 14, "size": 3.0, "branches": 4, "flat": True}, IMPACT((PU[0] - 2.6, 0.3, PU[1]), fc)],
      sfx=[AMB("crowd_murmur", -32), SFX("wood_snap", fc, g=-10)])
    begin(w("G065", 5))        # to the basketball hoop.
    n = N()
    S("x10_crack", "gym",
      [A("youSport", *PU, -90, "hollowShock", clips=[("pushup", AT(-30))], scale=k15, rot=[{"f": 0, "v": [72, 0]}], pivotY=0, y=0.5)],
      C([2.0, 4.6, 5.0], [-16.0, 4.0, 0.0], push=0.03),
      crowds=[{"palette": "school", "count": 8, "area": [-14, -12, 6, -9], "facing": 0, "seed": 5, "mood": "shocked"}],
      vfx=[{"type": "crack", "pos": [PU[0] - 2.6, 0.03, PU[1]], "start": -40, "dur": 1, "size": 3.0, "branches": 4, "flat": True},
           {"type": "crack", "pos": [-13.0, 0.03, 0.0], "start": 0, "dur": 10, "size": 8.0, "branches": 2, "flat": True},
           {"type": "crack", "pos": [-23.9, 4.0, 0.0], "start": 8, "dur": 10, "size": 5.5, "branches": 3, "yaw": 90},
           {"type": "debris", "pos": [-21.5, 10.0, 0.0], "start": 18}],
      sfx=[AMB("crowd_murmur", -30), SFX("wood_snap", 2, g=-14), SFX("wall_crash", 18, g=-18)])
    WR = (72.0, -8.6)          # the empty spot in the weight room
    begin(w("G066", 0))        # In the weight room, you bring back the entire dumbbell rack.
    n = N(); r0, r1 = (83.0, -2.0), (72.0, -6.6); fd = n - 16
    S("x11_rack", "weights",
      [A("youSport", *r0, yaw_to(*r0, *r1), "dotSmile", clips=[("walk", AT(0)), ("liftBothUp", AT(0)), ("rest", AT(fd))], scale=k15, path=[{"f": 0, "pos": list(r0)}, {"f": fd, "pos": list(r1)}])],
      C([72.0, 5.0, 8.5], [76.0, 4.4, -4.0], push=0.03),
      crowds=[{"palette": "school", "count": 4, "area": [62, -4, 66, -1], "facing": 90, "seed": 9, "mood": "shocked"}],
      vfx=[THING("dumbbellRack", [(0, (r0[0], 4.9, r0[1]), (0, 0, 0), None), (fd, (r1[0], 4.9, r1[1]), (0, 0, 0), "linear"), (fd + 8, (WR[0], 0.0, WR[1]), (0, 0, 0), "easeInQuad")]),
           DUST((WR[0], 0.2, WR[1]), fd + 8, count=14)],
      sfx=[AMB("crowd_murmur", -32), SFX("metal_clank", fd + 8, g=-10)])
    begin(w("G067", 0))        # At recess, a can explodes on you;
    n = N(); fx = LF(w("G067", "explodes")); YC = (6.0, -12.0)
    S("x12_can", "school",
      [A("youTeen", *YC, 20, "dotSmile", faces=[(AT(fx), "ko")], clips=[("holdCup", AT(0)), ("tipBack", AT(fx))], scale=k15, prop="can", propLen=K((0, 1), (fx, 1), (fx + 1, 0)))],
      P(*YC, 20, "med", s=k15, el=8),
      crowds=[{"palette": "school", "count": 8, "area": [-14, -20, 2, -8], "walk": 0.4, "bothWays": True, "facing": 90, "seed": 13}],
      vfx=[SPRAY(hand(*YC, 20, k15, 1.2, -0.6, 3.8), fx, kind="drops", count=40, up=1.2, spread=1.6, life=24, size=0.24, color="#a86a2a")],
      sfx=[AMB("crowd_murmur", -30), SFX("pop", fx, g=-6), SFX("splash", fx + 1, g=-14), SFX("crowd_laugh", fx + 8, g=-24)])
    YT = (2.0, -12.0)
    begin(w("G067", 7))        # walking home, a tap sends the younger kids' ball
    n = N(); ft = LF(w("G067", "tap"))
    S("x13_tap", "school",
      [A("youTeen", *YT, 180, "dotSmile", clips=[("walk", AT(-20)), ("rest", AT(ft - 6)), ("kickR", AT(ft - 6))], scale=k15),
       A("cousinA", -2.0, -8.0, 150, "bigHappy", faces=[(AT(ft + 8), "hollowShock")], clips=[("headUp", AT(ft + 6))], scale=0.6),
       A("cousinB", 5.6, -7.0, -150, "bigHappy", faces=[(AT(ft + 8), "hollowShock")], clips=[("headUp", AT(ft + 6))], scale=0.56)],
      C([9.0, 4.4, 2.0], [1.0, 5.4, -20.0], push=0.02),
      vfx=[THING("dodgeball", [(0, (0.4, 0.5, -7.0), (0, 0, 0), None), (ft, (YT[0] - 0.3, 0.5, YT[1] - 1.0), (0, 0, 0), "linear"),
                                (ft + 10, (2.0, 16.0, -22.0), (0, 0, 0), "easeOutQuad"), (ft + 18, (2.0, 14.6, -29.8), (0, 0, 0), "easeInQuad")])],
      sfx=[AMB("crowd_murmur", -32), SFX("kick", ft, g=-12), SFX("whoosh_air", ft + 1, g=-16)])
    begin(w("G067", 16))       # wedged onto the school roof.
    n = N()
    S("x14_roof", "school",
      [A("cousinA", -2.0, -8.0, 175, "hollowShock", clips=[("headUp", AT(-20))], scale=0.6), A("cousinB", 5.6, -7.0, -175, "hollowShock", clips=[("headUp", AT(-20))], scale=0.56),
       A("youTeen", *YT, 180, "nervous", clips=[("rubHead", AT(4))], scale=k15)],
      C([3.0, 2.4, -1.0], [2.0, 11.0, -28.0], push=0.02),
      vfx=[STILL("dodgeball", (2.0, 14.6, -29.8)), {"type": "glint", "pos": [2.0, 15.0, -29.6], "start": 8}], sfx=[AMB("wind_low", -28), SFX("boing", 2, g=-20)])

    # ======================================================================= THE BUS (G068-G072)
    BUS_X, BUS_Z = -26.0, 74.0  # the bus faces -X with its front axle at x -26; the rear axle at x -8, the back bumper at x -3.6
    TIRE = (BUS_X + 18.0, BUS_Z - 3.7)
    EB = (TIRE[0], 0.15, 69.0)
    MT = (-10.0, 66.0); YBU = (-3.0, 68.9)   # you stand at the back corner on the curb side, your left hand rising under the corner
    BL = 11.0                  # the back of the bus rises 11 degrees: its bottom edge meets your hand at 5.1
    MF = (-6.5, 62.0)          # Mattis steps back along the curb to watch, out of the line from the lift camera to you
    begin(w("G068", 0))        # Boarding the school bus, Mattis drops an earbud
    n = N(); fd = LF(w("G068", "drops"))
    S("y01_bus", "school",
      [A("matis", *MT, 90, "bigHappy", faces=[(AT(fd + 2), "worried")], clips=[("walk", AT(-10)), ("rest", AT(fd - 6)), ("headDown", AT(fd + 6))], prop="earbud", propLen=K((0, 1), (fd, 1), (fd + 1, 0))),
       A("youTeen", -13.4, 66.2, 90, "dotSmile", clips=[("rest", AT(0))], scale=k15)],
      C([-18.0, 5.2, 56.0], [-11.0, 3.4, 68.0], push=0.03),
      vfx=[STILL("schoolBus", (BUS_X, 0, BUS_Z)), ARC("earbud", fd, fd + 12, hand(*MT, 90, 1.0, 0.8, -0.8, 3.0), EB, h=0.2)],
      sfx=[AMB("city_amb", -28), SFX("pop_soft", fd + 12, g=-18)])
    begin(w("G068", 8))        # wedged between the rear tire and curb.
    n = N()
    S("y02_earbud", "school",
      [],
      C([EB[0] - 1.6, 1.2, 66.0], [EB[0], 0.4, EB[2]], push=0.04, fov=50),
      vfx=[STILL("schoolBus", (BUS_X, 0, BUS_Z)), STILL("earbud", EB), {"type": "glint", "pos": [EB[0], 0.4, EB[2]], "start": 6}],
      sfx=[AMB("city_amb", -28), SFX("glint_ting", 6, g=-16)])
    begin(w("G069", 0))        # You slip one hand under the bumper and lift the back of the bus.
    n = N(); fl = LF(w("G069", "lift"))
    S("y03_lift", "school",
      [A("youTeen", *YBU, -90, "dotSmile", faces=[(AT(fl + 6), "coolSmirk")], clips=[("rest", AT(0)), ("liftBusL", AT(fl))], scale=k15),
       A("matis", *MF, 27, "worried", faces=[(AT(fl + 4), "hollowShock")], clips=[("headDown", AT(0)), ("rest", AT(fl + 2))])],
      C([-12.4, 4.6, 65.5], [-4.0, 3.8, 69.4], push=0.03),
      vfx=[THING("schoolBus", [(0, (BUS_X, 0, BUS_Z), (0, 0, 0), None), (fl, (BUS_X, 0, BUS_Z), (0, 0, 0), None), (fl + 10, (BUS_X, 0, BUS_Z), (0, 0, BL), "smooth")])],
      sfx=[AMB("city_amb", -28), SFX("metal_clank", fl, g=-14), SFX("gear_grind", fl + 2, g=-24)])
    begin(w("G070", 0))        # Mattis films, asks for a retake because he was in photo mode,
    n = N()
    S("y04_film", "school",
      [A("matis", *MF, 27, "bigHappy", faces=[(w("G070", "retake"), "nervous")], clips=[("phoneUp", AT(0))], prop="phone", talk=TALK("G070", 2, 11)),
       A("youTeen", *YBU, -90, "deadpan", clips=[("liftBusL", AT(-40))], scale=k15)],
      C([2.0, 4.6, 60.0], [-6.0, 3.4, 68.0], push=0.03),
      vfx=[STILL("schoolBus", (BUS_X, 0, BUS_Z), (0, 0, BL)), STILL("earbud", (EB[0] - 0.6, 0.15, EB[2] - 1.2))],
      sfx=[AMB("city_amb", -28), SFX("camera_shutter", 6, g=-14)])
    begin(w("G070", 12))       # and the clip passes a million views that night.
    n = N()
    S("y05_views", "living",
      [A("youTeen", 4.0, 2.0, 180, "hollowShock", faces=[(AT(16), "bigHappy")], clips=[("phoneLook", AT(0))], scale=k15, prop="phone")],
      P(4.0, 2.0, 160, "med", s=k15, el=8),
      look="GM_EVE", vfx=[{"type": "notifs", "items": [{"pos": [2.4, 4.8, 3.0], "at": 4}, {"pos": [5.6, 5.2, 3.0], "at": 8}, {"pos": [2.8, 5.8, 3.0], "at": 12}, {"pos": [5.2, 4.4, 3.6], "at": 16}], "life": 60}],
      sfx=[AMB("clock_tick", -30), SFX("notif_ding", 4, g=-14), SFX("notif_ding", 8, g=-16), SFX("notif_ding", 12, g=-16), SFX("notif_ding", 16, g=-18)])
    t0 = tsec(w("G070", "million")); panel(t0, t0 + 2.2, kind="banner", title="1,000,000 VIEWS", lines=[], pos="center")
    begin(w("G071", 0))        # Comments hunt for a jack or ask for your gym.
    n = N()
    S("y06_comments", "living",
      [A("youTeen", 4.0, 2.0, 180, "bigHappy", faces=[(AT(14), "laugh")], clips=[("phoneLook", AT(0))], scale=k15, prop="phone")],
      P(4.0, 2.0, 200, "close", s=k15, el=10),
      look="GM_EVE", sfx=[AMB("clock_tick", -30), SFX("notif_ding", 2, g=-16), SFX("notif_ding", 14, g=-16)])
    t0 = tsec(w("G071", 0)); panel(t0, t0 + 1.6, kind="banner", title="COMMENTS", lines=["\"There's a jack under it, zoom in!\""], pos="low")
    t1 = tsec(w("G071", "ask")); panel(t1, t1 + 1.6, kind="banner", title="COMMENTS", lines=["\"Which gym?? I need it\""], pos="low")
    begin(w("G072", 0))        # In Mattis's video, you say you don't train, you just help your grandma in the morning.
    n = N()
    S("y07_video", "school",
      [A("youTeen", *YBU, -90, "dotSmile", faces=[(w("G072", "grandma"), "happyArcs")], clips=[("liftBusL", AT(-40))], scale=k15, talk=TALK("G072", 4, 15))],
      C([-12.0, 5.0, 62.6], [-4.6, 4.4, 69.6], push=0.03),
      look="GM_DAY", vfx=[STILL("schoolBus", (BUS_X, 0, BUS_Z), (0, 0, BL))],
      sfx=[AMB("city_amb", -30)])

    # ======================================================================= THREE PRO ATHLETES (G073-G077)
    GT = (0.0, 24.0)           # inside the front gate (x -3..3, z 26)
    PROS = [("sprinter", -3.0, 30.0), ("lifter", 0.4, 30.6), ("giant", 3.8, 30.2)]
    begin(w("G073", 0))        # Three pro athletes ask to try your chores.
    n = N()
    S("z01_pros", "yard",
      [A(ch, x, z, 180, "bigHappy", clips=[("wave", AT(4 + i * 3))], scale=(GS if ch == "giant" else 1.05)) for i, (ch, x, z) in enumerate(PROS)],
      C([2.0, 5.4, 15.0], [0.0, 4.4, 29.0], push=0.03),
      setParams={"patch": 1.0, "gate": 0}, sfx=[AMB("wind_low", -28)])
    begin(w("G074", 0))        # Saturday, you open the gate with the gas cylinder under your arm,
    n = N(); fo = LF(w("G074", "open"))
    S("z02_gate", "yard",
      [A("youTeen", *GT, 0, "dotSmile", clips=[("carry", AT(0)), ("reachForward", AT(fo - 4))], scale=k15, prop="gasCyl")] +
      [A(ch, x, z, 180, "bigHappy", scale=(GS if ch == "giant" else 1.05)) for ch, x, z in PROS],
      C([-6.0, 5.0, 16.0], [0.0, 4.0, 27.0], push=0.03),
      setParams={"patch": 1.0, "gate": K((0, 0), (fo, 0), (fo + 14, 1))}, sfx=[AMB("wind_low", -28), SFX("gate_creak", fo, g=-12)])
    begin(w("G074", 12))       # it's the well giant.
    n = N()
    S("z03_giant", "yard",
      [A("giant", 3.8, 30.2, 200, "nervous", clips=[("goofyWave", AT(2))], scale=GS)],
      P(3.8, 30.2, 200, "med", s=GS, el=6),
      setParams={"patch": 1.0, "gate": 1}, sfx=[AMB("wind_low", -28), SFX("pop_b", 2, g=-18)])
    LEAF = (-6.4, 0.02, -0.6)
    begin(w("G075", 0))        # None of them can move the leaf with the broom.
    n = N(); SP = (-4.0, 1.0)
    S("z04_leaf", "yard",
      [A("sprinter", *SP, yaw_to(*SP, LEAF[0], LEAF[2]), "grittedAngry", faces=[(AT(16), "pain")], clips=[("sweep", AT(0)), ("strain", AT(10))], prop="broom", scale=1.05),
       A("lifter", -0.6, 3.6, -120, "hollowShock", scale=1.05), A("giant", -1.0, -3.4, -80, "worried", clips=[("armsCrossed", AT(0))], scale=GS)],
      C([-6.0, 5.4, 11.0], [-3.0, 3.4, 0.0], push=0.03),
      setParams={"patch": 1.0, "gate": 1}, vfx=[STILL("leaf", LEAF, scale=2.2)], sfx=[AMB("wind_low", -28), SFX("riser", 6, g=-26)])
    begin(w("G075", 4))        # (the leaf doesn't move)
    n = N()
    S("z05_still", "yard",
      [A("lifter", *SP, yaw_to(*SP, LEAF[0], LEAF[2]), "grittedAngry", faces=[(AT(10), "pain")], clips=[("sweep", AT(0)), ("strain", AT(4))], prop="broom", scale=1.05)],
      C([LEAF[0] - 5.0, 3.6, LEAF[2] + 8.0], [LEAF[0] + 1.6, 2.2, LEAF[2] + 0.6], push=0.03),
      setParams={"patch": 1.0, "gate": 1}, vfx=[STILL("leaf", LEAF, scale=2.2), {"type": "steam", "pos": [SP[0], 6.6, SP[1]], "start": 6}],
      sfx=[AMB("wind_low", -28), SFX("squeak", 6, g=-20)])
    SC = (-14.0, 6.0)          # the pallet scale (a thing here, clear of the strawberries); its display faces +Z
    def on_scale(kind, y=0.36, rot=(0, 0, 0)): return [STILL("palletScale", (SC[0], 0, SC[1])), STILL(kind, (SC[0], y, SC[1]), rot)]
    def kg(text, t): return LABEL([text], [SC[0], 4.6, SC[1] - 1.6], (0, 0, 0), size=(3.4, 1.3), bg="#1c2430", color="#f2c230", show=[t, 9999])
    WATCH = [A("sprinter", SC[0] - 4.6, SC[1] - 3.2, 35, "hollowShock", scale=1.05), A("lifter", SC[0] + 4.6, SC[1] - 3.2, -35, "hollowShock", scale=1.05),
             A("giant", SC[0] + 0.4, SC[1] - 6.0, 0, "hollowShock", scale=GS)]
    begin(w("G076", 0))        # On a two-ton pallet scale: the broom is two hundred and fifty kilos, iron bars inside the handle,
    n = N(); fk = LF(w("G076", "kilos"))
    S("z06_broom", "yard",
      WATCH, C([SC[0] + 2.4, 5.6, SC[1] + 14.0], [SC[0], 2.6, SC[1]], push=0.03),
      setParams={"patch": 1.0, "gate": 1}, vfx=[*on_scale("broom", 0.5, (0, 0, 90)), kg("250 kg", fk - 20)],
      sfx=[AMB("wind_low", -28), SFX("sys_blip", fk - 20, g=-16)])
    begin(w("G076", 13))       # iron bars inside the handle,
    n = N()
    S("z07_bars", "yard",
      [A("youTeen", SC[0] - 2.6, SC[1] + 1.6, 60, "dotSmile", clips=[("presentPlate", AT(0))], scale=k15, prop="broom")],
      P(SC[0] - 2.6, SC[1] + 1.6, 40, "med", s=k15, el=10),
      setParams={"patch": 1.0, "gate": 1},
      vfx=[STILL("palletScale", (SC[0], 0, SC[1])), LABEL(["IRON BARS"], [SC[0] - 1.0, 4.8, SC[1] + 2.6], (0, 40, 0), size=(3.0, 1.0), bg="#f2c230", color="#1c2430")],
      sfx=[AMB("wind_low", -28), SFX("metal_clank", 4, g=-14)])
    begin(w("G077", 0))        # the empty bucket is five hundred kilos, metal discs in a false bottom,
    n = N(); fk = LF(w("G077", "kilos"))
    S("z08_bucket", "yard",
      WATCH, C([SC[0] - 2.0, 5.2, SC[1] + 12.0], [SC[0], 2.4, SC[1]], push=0.03),
      setParams={"patch": 1.0, "gate": 1},
      vfx=[*on_scale("bucket"), kg("500 kg", fk - 18), STILL("discBox", (SC[0] + 1.6, 0.36, SC[1] + 0.6)),
           LABEL(["FALSE BOTTOM"], [SC[0] + 1.6, 2.4, SC[1] + 1.4], (0, 0, 0), size=(3.0, 0.9), bg="#f2c230", color="#1c2430", show=[LF(w("G077", "false")), 9999])],
      sfx=[AMB("wind_low", -28), SFX("sys_blip", fk - 18, g=-16), SFX("metal_clank", LF(w("G077", "false")), g=-16)])
    begin(w("G077", 13))       # and the cylinder is a thousand kilos.
    n = N(); fk = LF(w("G077", 19))
    S("z09_cyl", "yard",
      [A(a["character"], *a["pos"], a["yaw"], "shocked", faces=[(AT(fk - 10), "scream")], clips=[("bumpBack", AT(fk - 8))], scale=a.get("scale", 1.0)) for a in WATCH],
      C([SC[0] + 1.0, 5.0, SC[1] + 13.0], [SC[0], 2.6, SC[1] + 2.0], push=0.03),
      setParams={"patch": 1.0, "gate": 1}, vfx=[*on_scale("gasCyl"), kg("1,000 kg", fk - 14), white_flash(fk - 14, fk - 4)],
      sfx=[AMB("wind_low", -28), SFX("boom_low", fk - 14, g=-10), SFX("crowd_panic", fk - 8, g=-26)])
