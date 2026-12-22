# Part 1 (G001-G044): the hook, the maternity room, the bunnies, the well and the carp, breakfast throws, the courtyard and the gas
# cylinder, the bakery runs and the mail carrier. Executed inside make_story.py (its helpers are globals here).

# the maternity room: mom sits up in the bed facing +Z; Jeanne stands by the bed's right side
MOM_H = (-4.0, -6.4); JE_H = (0.4, -2.2); JE_HY = -30
def baby_in_arms(x, z, yaw, s=S_NEWBORN, face="dotSmile", faces=(), clips=(("babyWiggle", AT(0)),), y=2.55, **kw):
    bx, bz = fwd(x, z, yaw, 0.95)
    return A("youBaby", bx, bz, yaw, face, faces=faces, clips=clips, scale=s, y=y, **kw)
# the living room: the baby on the play mat facing -Z, Jeanne standing facing +Z, mom filming from the side
BB = (4.0, 5.6); JE_L = (4.0, 1.0); MOM_L = (8.6, 4.4)
BBY = -0.5          # a sitting baby's hips are on the mat
# the kitchen: the table at (-9, 1); the child's chair (-9, 3.9) faces -Z; the stove at x -17..-13 on the back wall
KID_K = (-9.0, 3.9); JE_K = (-15.0, -8.6); KID_KY = 0.78
JE_KT = yaw_to(*JE_K, *KID_K)
# the yard: pullers face the well (-X) from its east side
KID_W = (-4.8, -4.2); KWY = yaw_to(*KID_W, *WELL)             # off the line of the posts (x -12 and -8, z -6)
K05, K11 = fwd(*KID_W, KWY, 0.5), fwd(*KID_W, KWY, 1.1)

def part1():
    # ======================================================================= HOOK (G001)
    begin(w("G001", 0))        # What if your grandmother had been secretly training you...  -- the yard, a teen at the well, Jeanne on the patio
    n = N(); ty = S_TEEN; tx, tz = -4.6, -4.0; tyw = yaw_to(tx, tz, *WELL)
    S("h01_yard", "yard",
      [A("youTeen", tx, tz, tyw, "happyArcs", clips=[("pullRope", AT(0))], scale=ty),
       A("jeanne", 7.6, -16.0, 90, "smug", clips=[("sit", AT(0)), ("holdCup", AT(0)), ("sip", AT(20))], prop="mug")],
      C([12.0, 7.4, 13.0], [-2.0, 3.0, -9.0], push=0.03),
      setParams={"patch": 1.0, "clothes": 18, "shutterL": 1, "shutterR": 1},
      vfx=[black_in(0, 10), bucket([(0, 0.8), (n, 2.4)]), well_rope([(0, 0.8), (n, 2.4)], hands_of(tx, tz, tyw, ty))],
      sfx=[AMB("wind_low", -26), SFX("swing", 10, g=-24)])
    begin(w("G001", "secretly"))   # -- Jeanne over her coffee cup, watching
    S("h02_jeanne", "yard",
      [A("jeanne", 7.6, -16.0, 90, "smug", faces=[(w("G001", "training"), "evilGrin")], clips=[("sit", AT(0)), ("holdCup", AT(0))], prop="mug", headYaw=None)],
      P(7.6, -16.0, 72, "close", el=10, dy=0.2),
      setParams={"patch": 1.0, "clothes": 18, "shutterL": 1, "shutterR": 1},
      sfx=[AMB("wind_low", -26)])
    begin(w("G001", "since"))      # since birth, without you ever realizing it?  -- the teen, cheerful, hauling with one hand
    n = N()
    S("h03_teen", "yard",
      [A("youTeen", tx, tz, tyw, "happyArcs", faces=[(w("G001", "realizing"), "dotSmile")], clips=[("pullRope", AT(0))], scale=ty)],
      P2((tx, tz), WELL, tyw + 45, 9.5, y=3.4, el=10, k=0.25),
      setParams={"patch": 1.0, "clothes": 18, "shutterL": 1, "shutterR": 1},
      vfx=[bucket([(0, 1.6), (n, 2.6)]), well_rope([(0, 1.6), (n, 2.6)], hands_of(tx, tz, tyw, ty))],
      sfx=[AMB("wind_low", -26)])

    # ======================================================================= THE MATERNITY ROOM (G002-G006)
    begin(w("G002", 0))        # You have barely been born.  -- the room: mom with the baby, Jeanne arriving with her handbag
    n = N()
    S("b01_room", "hosp",
      [A("mom", *MOM_H, 0, "bigHappy", clips=[("sit", AT(0)), ("cradle", AT(0))], y=0.75),
       A("youBaby", -4.0, -5.3, 0, "dotSmile", clips=[("babyWiggle", AT(0))], scale=S_NEWBORN, y=2.95),
       A("jeannePurse", 6.0, 2.0, -110, "bigHappy", clips=[("walk", AT(0))], path=[{"f": 0, "pos": [6.0, 2.0]}, {"f": n, "pos": [1.6, -0.4]}])],
      C([9.0, 6.4, 8.0], [-2.5, 3.2, -4.5], push=0.03),
      vfx=[black_in(0, 8)], sfx=[AMB("clock_tick", -30), SFX("door_slam", 2, g=-24), SFX("baby_giggle", 30, g=-20)])
    begin(w("G002", "Grandma"))    # Grandma Jeanne takes you in her arms  -- she holds you up, delighted
    S("b02_arms", "hosp",
      [A("jeanne", *JE_H, JE_HY, "bigHappy", faces=[(w("G002", "arms"), "happyArcs")], clips=[("cradle", AT(0))]),
       baby_in_arms(*JE_H, JE_HY, face="dotSmile"),
       A("mom", *MOM_H, 0, "happyArcs", clips=[("sit", AT(0))], y=0.75)],
      P(*JE_H, JE_HY + 8, "med", el=6),
      sfx=[AMB("clock_tick", -30)])
    begin(w("G002", "slips"))      # and slips her pinky finger into your hand.  -- close on the baby and the finger
    S("b03_pinky", "hosp",
      [A("jeanne", *JE_H, JE_HY, "happyArcs", clips=[("cradle", AT(0)), ("pinky", AT(4))]),
       baby_in_arms(*JE_H, JE_HY, face="dotSmile", faces=[(w("G002", "hand"), "bigHappy")])],
      P(*fwd(*JE_H, JE_HY, 0.95), JE_HY + 6, "close", s=S_NEWBORN, y=2.55, el=12, H=5.0),
      sfx=[AMB("clock_tick", -30), SFX("pop_soft", LF(w("G002", "hand")), g=-18)])
    begin(w("G003", 0))        # Instinctively, you squeeze it.  -- the baby's grip: a determined little face
    S("b04_squeeze", "hosp",
      [A("jeanne", *JE_H, JE_HY, "happyArcs", faces=[(w("G003", "squeeze"), "hollowShock")], clips=[("cradle", AT(0)), ("pinky", AT(0))]),
       baby_in_arms(*JE_H, JE_HY, face="dotSmile", faces=[(w("G003", "squeeze"), "grittedAngry")])],
      P(*fwd(*JE_H, JE_HY, 0.95), JE_HY - 6, "tight", s=S_NEWBORN, y=2.55, el=12, H=4.4),
      sfx=[AMB("clock_tick", -30), SFX("squeak", LF(w("G003", "squeeze")), g=-14)])
    begin(w("G003", "Oh"))     # "Oh, how cute!"  -- mom, melting
    S("b05_cute", "hosp",
      [A("mom", *MOM_H, 0, "bigHappy", faces=[(w("G003", "cute"), "happyArcs")], clips=[("sit", AT(0)), ("shrugOut", AT(2))], y=0.75, talk=TALK("G003", "Oh", "cute"))],
      P(*MOM_H, -22, "close", y=0.75, el=6),
      sfx=[AMB("clock_tick", -30)])
    begin(w("G003", "Your"))   # Your mom pulls out her phone to capture the moment.  -- the phone comes up; click
    f_up = LF(w("G003", "capture"))
    S("b06_phone", "hosp",
      [A("mom", *MOM_H, 26, "bigHappy", clips=[("sit", AT(0)), ("phoneUp", AT(6))], y=0.75, prop="phone"),
       A("jeanne", *JE_H, JE_HY, "happyArcs", clips=[("cradle", AT(0)), ("pinky", AT(0))]), baby_in_arms(*JE_H, JE_HY, face="grittedAngry")],
      C([-7.0, 5.0, 1.8], [-1.8, 3.8, -4.3]),
      sfx=[AMB("clock_tick", -30), SFX("camera_shutter", f_up, g=-10)])
    begin(w("G004", 0))        # Meanwhile, your grandmother glances discreetly at her watch:  -- the side-eye at the watch
    S("b07_watch", "hosp",
      [A("jeanne", *JE_H, JE_HY, "happyArcs", faces=[(w("G004", "glances"), "smug")], clips=[("cradle", AT(0)), ("pinky", AT(0)), ("checkWatch", w("G004", "glances"))]),
       baby_in_arms(*JE_H, JE_HY, face="grittedAngry")],
      P(*JE_H, JE_HY + 30, "med", el=6),
      sfx=[AMB("clock_tick", -24)])
    begin(w("G004", "three"))  # three and a half seconds.  -- the watch face, big
    n = N(); f3 = LF(w("G004", "three"))
    S("b08_secs", "hosp",
      [A("jeanne", *JE_H, JE_HY, "smug", faces=[(w("G004", "seconds"), "coolSmirk")], clips=[("cradle", AT(0)), ("pinky", AT(0)), ("checkWatch", AT(-8))])],
      P(*JE_H, JE_HY + 45, "close", el=6),
      vfx=[LABEL(["3.5 s"], hand(*JE_H, JE_HY, 1.0, 1.4, 1.5, 4.7), (0, JE_HY + 45, 0), size=(1.6, 0.7), bg="#1c2430", color="#ffd36a", show=[f3 + 2, n])],
      sfx=[AMB("clock_tick", -20), SFX("sys_blip", f3 + 2, g=-14)])
    begin(w("G005", 0))        # She pulls her finger back: "Alright, now the left hand."
    S("b09_left", "hosp",
      [A("jeanne", *JE_H, JE_HY, "smug", faces=[(w("G005", "Alright"), "neutralTalk"), (w("G005", "hand"), "smug")], clips=[("cradle", AT(0)), ("pinky", AT(0)), ("cradle", AT(8))],
         talk=TALK("G005", "Alright", -1)),
       baby_in_arms(*JE_H, JE_HY, face="grittedAngry", faces=[(AT(8), "hollowShock")])],
      P(*JE_H, JE_HY + 12, "close", el=5),
      sfx=[AMB("clock_tick", -30), SFX("pop_soft", 8, g=-18)])
    begin(w("G006", 0))        # Your very first training session has just begun,
    S("b10_session", "hosp",
      [A("jeanne", *JE_H, JE_HY, "determined", clips=[("cradle", AT(0)), ("pinky", AT(4))]), baby_in_arms(*JE_H, JE_HY, face="determined"),
       A("mom", *MOM_H, 20, "bigHappy", clips=[("sit", AT(0)), ("phoneUp", AT(0))], y=0.75, prop="phone")],
      C([8.0, 6.0, 7.0], [-1.5, 3.4, -3.8], push=0.035),
      sfx=[AMB("clock_tick", -26), SFX("bell_pop", 6, g=-18)])
    panel(tsec(w("G006", "first")), tsec(w("G006", "and")) + 0.2, kind="banner", title="TRAINING SESSION #1", lines=[], pos="top")
    begin(w("G006", "and"))    # and you aren't even eight minutes old.  -- the baby, deadpan; the clock says 8 minutes
    n = N()
    S("b11_eight", "hosp",
      [A("jeanne", *JE_H, JE_HY, "smug", clips=[("cradle", AT(0)), ("pinky", AT(0))]), baby_in_arms(*JE_H, JE_HY, face="blank", faces=[(w("G006", "old"), "deadpan")])],
      P(*fwd(*JE_H, JE_HY, 0.95), JE_HY + 4, "tight", s=S_NEWBORN, y=2.55, el=12, H=4.4),
      vfx=[black_out(n - 10, n)], sfx=[AMB("clock_tick", -22)])
    panel(tsec(w("G006", "eight")), tsec(w("G006", "old")) + 1.0, kind="banner", title="8 MINUTES OLD", lines=[], pos="top")

    # ======================================================================= THE BUNNIES (G007-G011)
    lv = dict(setParams={"mat": True})
    begin(w("G007", 0))        # Six months later, while you can barely sit up,  -- the living room; the baby wobbling on the mat
    S("l01_room", "living",
      [A("youBaby", *BB, 180, "dotSmile", clips=[("babyWobble", AT(0))], scale=S_BABY, y=BBY),
       A("jeanne", *JE_L, 0, "bigHappy", clips=[("rest", AT(0))], prop="bunny"),
       A("mom", 13.0, -1.8, 180, "happyArcs", clips=[("sit", AT(0)), ("phoneLook", AT(0))], prop="phone")],
      C([14.5, 6.2, 9.5], [4.0, 2.2, 2.0], push=0.03),
      vfx=[black_in(0, 10)], sfx=[AMB("kitchen_amb", -34), AMB("clock_tick", -34)], **lv)
    AGE("6 MONTHS LATER")
    begin(w("G007", "barely"))     # -- close: the wobble
    S("l02_wobble", "living",
      [A("youBaby", *BB, 180, "dotSmile", faces=[(w("G007", "up"), "nervous")], clips=[("babyWobble", AT(0))], scale=S_BABY, y=BBY)],
      P(*BB, 160, "close", s=S_BABY, y=BBY, el=6),
      sfx=[AMB("kitchen_amb", -34), SFX("baby_giggle", 8, g=-22)], **lv)
    begin(w("G007", "she"))    # she starts playing with you in a slightly unusual way.  -- Jeanne, bunny in hand, a gleam in her eye
    S("l03_jeanne", "living",
      [A("jeanne", *JE_L, 0, "smug", faces=[(w("G007", "unusual"), "evilGrin")], clips=[("rest", AT(0)), ("handOver", AT(10))], prop="bunny")],
      P(*JE_L, 24, "med", el=7),
      sfx=[AMB("kitchen_amb", -34)], **lv)
    begin(w("G008", 0))        # She tosses you a little stuffed bunny;  -- the lob, side on
    n = N(); ft = 8; fc = ft + 16
    S("l04_toss", "living",
      [A("jeanne", *JE_L, 0, "bigHappy", clips=[("tossUnder", AT(ft - 6))], prop="bunny", propLen=K((0, 1), (ft, 1), (ft + 1, 0))),
       A("youBaby", *BB, 180, "dotSmile", faces=[(AT(fc), "bigHappy")], clips=[("babyWobble", AT(0)), ("babyReach", AT(fc - 6))], scale=S_BABY, y=BBY)],
      P2(JE_L, BB, 82, 7.2, y=2.0, k=0.55),
      vfx=[ARC("bunny", ft, fc, hand(*JE_L, 0, 1.0, 1.6, -0.9, 3.4), hand(*BB, 180, 1.0, 0.75, 0, 1.55 + BBY), h=1.6, r1=(0, 180, 0), before=False, scale=0.45)],
      sfx=[AMB("kitchen_amb", -34), SFX("whoosh_quick", ft, g=-18), SFX("pop_soft", fc, g=-14)], **lv)
    begin(w("G008", "you", 1))    # you catch it, thrilled.
    S("l05_caught", "living",
      [A("youBaby", *BB, 180, "bigHappy", faces=[(w("G008", "thrilled"), "happyArcs")], clips=[("babyReach", AT(0)), ("babyWiggle", AT(14))], scale=S_BABY, y=BBY, prop="bunny")],
      P(*BB, 165, "close", s=S_BABY, y=BBY, el=6),
      sfx=[AMB("kitchen_amb", -34), SFX("baby_giggle", 6, g=-16)], **lv)
    begin(w("G008", "She", 1))     # She tosses a second one; you catch that too.
    n = N(); ft = 6; fc = ft + 15
    S("l06_second", "living",
      [A("jeanne", *JE_L, 0, "bigHappy", clips=[("tossUnder", AT(ft - 6))], prop="bunny", propLen=K((0, 1), (ft, 1), (ft + 1, 0))),
       A("youBaby", *BB, 180, "bigHappy", faces=[(AT(fc), "happyArcs")], clips=[("babyReach", AT(0))], scale=S_BABY, y=BBY, prop="bunny")],
      P2(JE_L, BB, 100, 7.2, y=2.0, k=0.55),
      vfx=[ARC("bunny", ft, fc, hand(*JE_L, 0, 1.0, 1.6, -0.9, 3.4), hand(*BB, 180, 1.0, 0.75, -0.42, 1.6 + BBY), h=1.5, r1=(0, 180, 0), before=False, scale=0.45)],
      sfx=[AMB("kitchen_amb", -34), SFX("whoosh_quick", ft, g=-18), SFX("pop_soft", fc, g=-14)], **lv)
    begin(w("G009", 0))        # For the third,  -- Jeanne holds up a third
    S("l07_third", "living",
      [A("jeanne", *JE_L, 0, "smug", clips=[("handOver", AT(0)), ("handUpQuick", AT(6))], prop="bunny")],
      P(*JE_L, 30, "med", el=6),
      sfx=[AMB("kitchen_amb", -34), SFX("pop", 6, g=-16)], **lv)
    begin(w("G009", "you"))    # you look at your hands: you only have two.
    S("l08_hands", "living",
      [A("youBaby", *BB, 180, "worried", faces=[(w("G009", "only"), "hollowShock")], clips=[("babyReach", AT(0)), ("lookHands", AT(4)), ("sit", AT(4))], scale=S_BABY, y=BBY, prop="bunny", propL="bunny")],
      P(*BB, 172, "close", s=S_BABY, y=BBY, el=8),
      sfx=[AMB("kitchen_amb", -34), SFX("boing", LF(w("G009", "two")), g=-20)], **lv)
    begin(w("G010", 0))        # On the video your mom kept,  -- over mom's shoulder, the phone filming
    S("l09_video", "living",
      [A("mom", *MOM_L, yaw_to(*MOM_L, *BB), "bigHappy", clips=[("phoneUp", AT(0))], prop="phone"),
       A("youBaby", *BB, 180, "worried", clips=[("babyReach", AT(0)), ("lookHands", AT(0)), ("sit", AT(0))], scale=S_BABY, y=BBY, prop="bunny", propL="bunny")],
      C([11.4, 5.6, 2.6], [4.0, 1.6, 5.6]),
      vfx=[LABEL(["● REC"], hand(*MOM_L, yaw_to(*MOM_L, *BB), 1.0, 1.4, 0.2, 5.3), (0, yaw_to(*MOM_L, *BB) + 180, 0), size=(0.7, 0.24), bg="#ffffff", color="#d8302a")],
      sfx=[AMB("kitchen_amb", -34), SFX("camera_shutter", 4, g=-18)], **lv)
    begin(w("G010", "you're"))     # you're seen thinking,
    S("l10_think", "living",
      [A("youBaby", *BB, 180, "worried", faces=[(w("G010", "thinking"), "nervous")], clips=[("babyReach", AT(0)), ("sit", AT(0)), ("think", AT(4))], scale=S_BABY, y=BBY, prop="bunny", propL="bunny")],
      P(*BB, 140, "med", s=S_BABY, y=BBY, el=8),
      sfx=[AMB("kitchen_amb", -34), SFX("clock_tick", 0, g=-20)], **lv)
    begin(w("G010", "wedging"))    # wedging the first bunny between your feet,
    n = N(); fp = 10
    S("l11_feet", "living",
      [A("youBaby", *BB, 180, "determined", clips=[("sit", AT(0)), ("babyReach", AT(0)), ("lookHands", AT(2))], scale=S_BABY, y=BBY, propL="bunny",
         prop="bunny", propLen=K((0, 1), (fp, 1), (fp + 1, 0)))],
      P(*BB, 160, "full", s=S_BABY, y=BBY, el=20),
      vfx=[THING("bunny", [(0, hand(*BB, 180, S_BABY, 0.9, -0.5, 2.5 + BBY / S_BABY), (0, 180, 0), None), (fp, hand(*BB, 180, S_BABY, 0.9, -0.5, 2.5 + BBY / S_BABY), (0, 180, 0), None),
                           (fp + 8, hand(*BB, 180, S_BABY, 1.7, 0, 0.4), (0, 180, 0), "smooth")], show=[fp, 99999], scale=0.4)],
      sfx=[AMB("kitchen_amb", -34), SFX("pop_soft", fp + 8, g=-16)], **lv)
    begin(w("G010", "and"))    # and reaching out.  -- the third bunny comes; caught
    n = N(); ft = 2; fc = ft + 14
    S("l12_reach", "living",
      [A("youBaby", *BB, 180, "determined", faces=[(AT(fc), "bigHappy")], clips=[("babyReach", AT(0))], scale=S_BABY, y=BBY, propL="bunny")],
      P(*BB, 160, "close", s=S_BABY, y=BBY, el=6, H=2.6),
      vfx=[STILL("bunny", hand(*BB, 180, S_BABY, 1.7, 0, 0.4), (0, 180, 0), scale=0.4),
           ARC("bunny", ft, fc, [BB[0] + 0.4, 3.6, BB[1] - 3.8], hand(*BB, 180, 1.0, 0.75, -0.42, 1.6 + BBY), h=0.8, r1=(0, 180, 0), before=False, scale=0.45)],
      sfx=[AMB("kitchen_amb", -34), SFX("pop_soft", fc, g=-14)], **lv)
    begin(w("G011", 0))        # Behind the phone, Grandma shrieks with joy.
    S("l13_shriek", "living",
      [A("jeanne", *JE_L, 0, "bigHappy", faces=[(w("G011", "shrieks"), "scream"), (w("G011", "joy"), "laugh")], clips=[("cheerLoop", w("G011", "shrieks"))]),
       A("mom", *MOM_L, yaw_to(*MOM_L, *BB), "bigHappy", clips=[("phoneUp", AT(0))], prop="phone")],
      P(*JE_L, 22, "med", el=8),
      sfx=[AMB("kitchen_amb", -34), SFX("crowd_cheer", LF(w("G011", "shrieks")), g=-24), SFX("baby_giggle", LF(w("G011", "joy")), g=-18)], **lv)

    # ======================================================================= ONE YEAR: TWO AT A TIME, THE COFFEE POUR (G012-G013)
    JP = (-7.2, -1.7); TD = (-3.5, -4.5)            # Jeanne pours at the table (facing +Z); the toddler behind her to the left
    TDY = yaw_to(*TD, *JP)
    begin(w("G012", 0))        # At one year old, you're catching two at a time,
    n = N(); ft = 6; fc = ft + 14
    S("k01_two", "kitchen",
      [A("youBaby", *TD, TDY, "determined", faces=[(AT(fc), "bigHappy")], clips=[("rest", AT(0)), ("catchHigh", AT(fc - 4))], scale=S_TODDLER),
       A("jeanneApron", JP[0], JP[1] - 0.4, yaw_to(JP[0], JP[1] - 0.4, *TD), "bigHappy", clips=[("throwBoth", AT(ft - 4))])],
      C([1.0, 5.4, 1.2], [-5.4, 3.0, -3.0]),
      vfx=[ARC("bunny", ft, fc, hand(JP[0], JP[1] - 0.4, yaw_to(JP[0], JP[1] - 0.4, *TD), 1.0, 1.4, -0.9, 4.0), hand(*TD, TDY, S_TODDLER, 0.6, -0.7, 6.2), h=1.2, before=False),
           ARC("bunny", ft + 1, fc + 1, hand(JP[0], JP[1] - 0.4, yaw_to(JP[0], JP[1] - 0.4, *TD), 1.0, 1.4, 0.9, 4.0), hand(*TD, TDY, S_TODDLER, 0.6, 0.7, 6.2), h=1.4, before=False)],
      setParams={"jar": False},
      sfx=[AMB("kitchen_amb", -30), SFX("whoosh_quick", ft, g=-18), SFX("catch_slap", fc, g=-16)])
    AGE("1 YEAR OLD")
    begin(w("G012", "and"))    # and when you throw them back,
    n = N(); ft = 8
    S("k02_back", "kitchen",
      [A("youBaby", *TD, TDY, "bigHappy", faces=[(AT(ft), "laugh")], clips=[("catchHigh", AT(-20)), ("throwBoth", AT(ft - 4))], scale=S_TODDLER)],
      P(*TD, TDY + 50, "full", s=S_TODDLER, el=8),
      vfx=[THING("bunny", [(0, hand(*TD, TDY, S_TODDLER, 0.6, -0.7, 6.2), (0, 0, 0), None), (ft, hand(*TD, TDY, S_TODDLER, 0.6, -0.7, 6.2), (0, 0, 0), None), (ft + 18, hand(*TD, TDY, 1.0, 5.0, 0.6, 5.2), (0, 200, 0), "linear")]),
           THING("bunny", [(0, hand(*TD, TDY, S_TODDLER, 0.6, 0.7, 6.2), (0, 0, 0), None), (ft + 1, hand(*TD, TDY, S_TODDLER, 0.6, 0.7, 6.2), (0, 0, 0), None), (ft + 19, hand(*TD, TDY, 1.0, 5.0, 1.4, 5.4), (0, 160, 0), "linear")])],
      sfx=[AMB("kitchen_amb", -30), SFX("whoosh_quick", ft, g=-16)])
    begin(w("G013", 0))        # she catches them one-handed without stopping her coffee pour.
    n = N(); fc = 8
    lh = hand(*JP, 0, 1.0, 1.5, 2.3, 4.0)
    S("k03_pour", "kitchen",
      [A("jeanneApron", *JP, 0, "smug", faces=[(w("G013", "pour"), "coolSmirk")], clips=[("pour", AT(0)), ("catchSideL", AT(fc - 3))], prop="coffeePot")],
      C([-5.2, 4.4, 4.4], [-7.2, 3.4, -1.7]),
      vfx=[ARC("bunny", -10, fc, hand(*TD, TDY, 1.0, 3.0, 0.6, 5.0), lh, h=0.6),
           ARC("bunny", -8, fc + 2, hand(*TD, TDY, 1.0, 3.0, 1.4, 5.2), [lh[0] - 0.3, lh[1] + 0.5, lh[2] + 0.2], h=0.6),
           STILL("mug", hand(*JP, 0, 1.0, 1.4, -0.6, 2.95))],
      setParams={"jar": False},
      sfx=[AMB("kitchen_amb", -30), SFX("catch_slap", fc, g=-14), SFX("drip", 0, g=-18)])

    # ======================================================================= THE WELL (G014-G020)
    begin(w("G014", 0))        # As you grow up, you spend your mornings at her place  -- the village road; the child runs up the hill
    n = N()
    S("w01_road", "village",
      [A("youKid", 30.0, 1.6, -90, "bigHappy", clips=[("runLeaning", AT(0))], scale=S_KID5, path=[{"f": 0, "pos": [30.0, 1.6]}, {"f": n, "pos": [16.0, 1.6]}])],
      C([10.0, 4.4, 9.0], [24.0, 2.0, 0.0], push=0.02),
      vfx=[black_in(0, 8)], sfx=[AMB("wind_low", -26), AMB("footsteps_wet", -34)])
    begin(w("G014", "at", 1))     # at the top of a small mountain village.  -- the yard, the village falling away below the fence
    S("w02_top", "yard",
      [A("youKid", -0.2, 22.0, 180, "bigHappy", clips=[("walk", AT(0))], scale=S_KID5, path=[{"f": 0, "pos": [-0.2, 27.0]}, {"f": 60, "pos": [-0.2, 21.0]}]),
       A("jeanne", 2.0, 10.0, 0, "bigHappy", clips=[("wave", AT(10))])],
      C([-6.0, 8.0, -4.0], [2.0, 2.0, 40.0], push=0.02),
      setParams={"gate": 1, "patch": 0.05}, shadow=SH((0, 0, 14), 30), sfx=[AMB("wind_low", -24), SFX("gate_creak", 4, g=-22)])
    begin(w("G015", 0))        # In the back of the yard is an old well.
    S("w03_well", "yard",
      [], C([-1.0, 5.4, 4.0], [-10.0, 3.6, -6.0], push=0.04),
      vfx=[bucket([(0, 2.75)]), well_rope([(0, 2.75)], [-7.8, 2.9, -5.2], sag=0.6)],
      setParams={"bucketOnRim": False, "patch": 0.05}, sfx=[AMB("wind_low", -24), SFX("cricket", 0, g=-30)])
    KW = (-5.6, -3.4); JW = (-7.2, -1.6)
    bday = {"birthday": True, "patch": 0.05}
    begin(w("G016", 0))        # On your fifth birthday, she brings you to it:
    n = N()
    S("w04_bday", "yard",
      [A("youKid", -2.0, 4.0, -140, "bigHappy", clips=[("walk", AT(0))], scale=S_KID5, path=[{"f": 0, "pos": [-2.0, 4.0]}, {"f": n, "pos": list(KW)}]),
       A("jeanne", -3.6, 5.8, -140, "bigHappy", clips=[("walk", AT(0))], path=[{"f": 0, "pos": [-3.6, 5.8]}, {"f": n, "pos": list(JW)}])],
      C([6.0, 5.4, 12.0], [-6.0, 2.6, -2.0], push=0.02),
      setParams=bday, vfx=[bucket([(0, 2.75)])], sfx=[AMB("wind_low", -26)])
    AGE("5 YEARS OLD")
    begin(w("G016", "Would"))  # "Would you like to grow your own strawberries?"
    S("w05_offer", "yard",
      [A("jeanne", *JW, yaw_to(*JW, *KW), "bigHappy", clips=[("pointAt", AT(4))], talk=TALK("G016", "Would", -1)),
       A("youKid", *KW, yaw_to(*KW, *JW), "bigHappy", scale=S_KID5)],
      P(*JW, yaw_to(*JW, *KW) + 45, "close", el=6),
      setParams=bday, sfx=[AMB("wind_low", -26)])
    begin(w("G017", 0))        # You ask how many you'll be allowed to eat:
    S("w06_ask", "yard",
      [A("youKid", *KW, yaw_to(*KW, *JW), "bigHappy", faces=[(w("G017", "eat"), "happyArcs")], clips=[("pointUp", AT(6))], scale=S_KID5, talk=TALK("G017", "how", "eat"))],
      P(*KW, yaw_to(*KW, *JW) - 25, "close", s=S_KID5, el=10),
      setParams=bday, sfx=[AMB("wind_low", -26)])
    begin(w("G017", "All"))    # "All the ones you manage to grow."
    S("w07_grow", "yard",
      [A("jeanne", *JW, yaw_to(*JW, *KW), "smug", faces=[(w("G017", "grow"), "evilGrin")], clips=[("handsHips", AT(0))], talk=TALK("G017", "All", "grow"))],
      P(*JW, yaw_to(*JW, *KW) + 28, "close", el=-2, dy=-0.2),
      setParams=bday, sfx=[AMB("wind_low", -26)])
    begin(w("G017", "You", 2))     # You grab the rope.
    n = N(); ks = S_KID5
    S("w08_grab", "yard",
      [A("youKid", *KID_W, KWY, "determined", clips=[("reachBoth", AT(0)), ("pullRope", AT(10))], scale=ks)],
      P2(KID_W, WELL, KWY + 45, 9.0, y=3.0, el=10, k=0.25),
      setParams=bday, vfx=[bucket([(0, 0.6)]), well_rope([(0, 0.6)], hands_of(*KID_W, KWY, ks))], sfx=[AMB("wind_low", -26), SFX("swing", 8, g=-18)])
    begin(w("G018", 0))        # At first, Jeanne pulls with you.  -- both on the rope
    n = N(); JR = fwd(*KID_W, KWY, -2.4)
    S("w09_both", "yard",
      [A("youKid", *KID_W, KWY, "determined", clips=[("pullRope", AT(0))], scale=ks),
       A("jeanne", *JR, KWY, "bigHappy", clips=[("pullRope", AT(6))])],
      P2(KID_W, JR, KWY + 70, 8.4, y=3.0, el=12, k=0.3),
      setParams=bday, vfx=[bucket([(0, 0.6), (n, 2.2)]), well_rope([(0, 0.6), (n, 2.2)], hands_of(*KID_W, KWY, ks), extra=hands_of(*JR, KWY, 1.0))],
      sfx=[AMB("wind_low", -26), SFX("swing", 4, g=-20)])
    PATCH = (4.2, -6.0)
    begin(w("G018", "When"))   # When the bucket reaches the top, she lets you water the plants,
    n = N()
    S("w10_water", "yard",
      [A("youKid", *PATCH, 90, "bigHappy", clips=[("waterPlant", AT(4))], scale=ks, prop="bucket"),
       A("jeanne", PATCH[0] - 2.6, PATCH[1] - 2.4, 50, "happyArcs", clips=[("handsHips", AT(0))])],
      P(*PATCH, 30, "full", s=ks, el=10, H=6.0),
      setParams={"patch": 0.12}, vfx=[SPRAY(hand(*PATCH, 90, ks, 2.0, 0, 1.4), 16, count=8, up=0.2, spread=0.3, life=20, size=0.12)],
      sfx=[AMB("wind_low", -26), SFX("drip", 16, g=-14)])
    begin(w("G019", 0))        # except you shook it so much hauling it up  -- the bucket swings and slops on the way up
    n = N()
    sw = lambda f: (0, 0, 18 * math.sin(f / 4.0))
    S("w11_shake", "yard",
      [A("youKid", *KID_W, KWY, "grittedAngry", clips=[("pullRope", AT(0))], scale=ks)],
      C([-6.4, 3.6, 1.2], [-9.6, 2.6, -6.0], push=0.03),
      setParams={"patch": 0.12},
      vfx=[THING("bucket", [(f, (WELL[0] + 0.5 * math.sin(f / 4.0), 1.0 + 1.6 * f / n, WELL[1]), sw(f), "linear" if f else None) for f in range(0, n + 1, 4)]),
           ROPE([PK_(*[(f, [WELL[0] + 0.5 * math.sin(f / 4.0), 2.45 + 1.6 * f / n, WELL[1]], "linear" if f else None) for f in range(0, n + 1, 4)]), PULLEY, hands_of(*KID_W, KWY, ks)], sag=0.04),
           SPRAY((WELL[0], 2.4, WELL[1]), 10, count=14, up=0.3, spread=0.6, life=22, size=0.16), SPRAY((WELL[0], 2.8, WELL[1]), 26, count=12, up=0.3, spread=0.6, life=22, size=0.16)],
      sfx=[AMB("wind_low", -26), SFX("splash", 12, g=-22), SFX("splash", 28, g=-24)])
    begin(w("G019", "that"))   # that there's barely enough water for one plant.  -- three drops on one plant
    n = N(); fd = 12
    S("w12_drops", "yard",
      [A("youKid", *PATCH, 90, "deadpan", faces=[(w("G019", "plant"), "blank")], clips=[("waterPlant", AT(0))], scale=ks, prop="bucket")],
      P(*PATCH, 125, "med", s=ks, el=10),
      setParams={"patch": 0.12}, vfx=[SPRAY(hand(*PATCH, 90, ks, 2.0, 0, 1.4), fd, count=3, up=0.05, spread=0.05, life=20, size=0.14)],
      sfx=[AMB("wind_low", -26), SFX("drip", fd, g=-12), SFX("drip", fd + 9, g=-14)])
    begin(w("G019", "So", 1))     # So you try again the next day.
    n = N()
    S("w13_again", "yard",
      [A("youKid", *KID_W, KWY, "determined", clips=[("pullRope", AT(0))], scale=ks)],
      P2(KID_W, WELL, KWY + 45, 9.0, y=3.0, el=10, k=0.25),
      setParams={"patch": 0.12}, vfx=[bucket([(0, 0.6), (n, 1.4)]), well_rope([(0, 0.6), (n, 1.4)], hands_of(*KID_W, KWY, ks))],
      sfx=[AMB("wind_low", -26), SFX("cricket", 0, g=-30)])
    begin(w("G020", 0))        # After a few weeks, you haul the bucket up all by yourself,
    n = N(); ks = 0.58
    S("w14_alone", "yard",
      [A("youKid", *KID_W, KWY, "determined", faces=[(w("G020", "yourself"), "proud" if False else "coolSmirk")], clips=[("pullRope", AT(0))], scale=ks),
       A("jeanne", 0.8, -12.0, -60, "smug", clips=[("checkWatch", AT(10))])],
      P2(KID_W, (0.8, -12.0), 20, 9.0, y=2.8, k=0.25),
      setParams={"patch": 0.3}, vfx=[bucket([(0, 0.6), (n, 2.9)]), well_rope([(0, 0.6), (n, 2.9)], hands_of(*KID_W, KWY, ks))],
      sfx=[AMB("wind_low", -26)])
    begin(w("G020", "filled"))     # filled to the brim, without spilling a drop.
    S("w15_brim", "yard",
      [A("youKid", -5.0, -2.0, 160, "coolSmirk", faces=[(w("G020", "drop"), "happyArcs")], clips=[("rest", AT(0))], scale=ks, prop="bucket")],
      P(-5.0, -2.0, 150, "med", s=ks, el=6),
      setParams={"patch": 0.3}, sfx=[AMB("wind_low", -26), SFX("glint_ting", 10, g=-20)])

    # ======================================================================= THE CARP (G021-G026)
    ks = S_KID
    begin(w("G021", 0))        # Then one morning, something pulls from the other side.
    n = N(); fj = LF(w("G021", "pulls"))
    hk = PK_((0, hands_of(*KID_W, KWY, ks), None), (fj, hands_of(*KID_W, KWY, ks), None), (fj + 3, hand(*KID_W, KWY, 1.0, 1.4, 0, 2.6), "snap"), (fj + 12, hands_of(*K05, KWY, ks), "smooth"))
    S("c01_pull", "yard",
      [A("youKid", *KID_W, KWY, "bigHappy", faces=[(AT(fj + 1), "hollowShock")], clips=[("pullRope", AT(0)), ("reachBoth", AT(fj))], scale=ks,
         path=[{"f": 0, "pos": list(KID_W)}, {"f": fj, "pos": list(KID_W)}, {"f": fj + 5, "pos": list(K05)}])],
      P2(KID_W, WELL, KWY + 45, 9.0, y=3.0, el=10, k=0.25),
      setParams={"patch": 0.5}, vfx=[bucket([(0, 0.6)]), ROPE([[WELL[0], 2.05, WELL[1]], PULLEY, hk], sag=0.03)],
      sfx=[AMB("wind_low", -26), SFX("string_zip", fj, g=-14)])
    begin(w("G022", 0))        # Two light taps on the rope,  -- tap, tap
    n = N(); t1, t2 = LF(w("G022", "Two")) + 6, LF(w("G022", "light")) + 8
    S("c02_taps", "yard",
      [A("youKid", *K05, KWY, "hollowShock", faces=[(AT(t1), "blank"), (AT(t2), "nervous")], clips=[("reachBoth", AT(0))], scale=ks)],
      P2(K05, WELL, KWY + 45, 9.0, y=3.0, el=10, k=0.25),
      setParams={"patch": 0.5}, vfx=[bucket([(0, 0.6)]), ROPE([[WELL[0], 2.05, WELL[1]], PULLEY, hands_of(*K05, KWY, ks)], sag=0.03, taps=[t1, t2])],
      sfx=[AMB("wind_low", -28), SFX("click", t1, g=-10), SFX("click", t2, g=-10)])
    begin(w("G022", "then"))   # then a yank so strong it slips through your hands.
    n = N(); fy = LF(w("G022", "yank"))
    hp = hands_of(*K05, KWY, ks)
    S("c03_yank", "yard",
      [A("youKid", *K05, KWY, "nervous", faces=[(AT(fy), "scream")], clips=[("reachBoth", AT(0)), ("stumble", AT(fy))], scale=ks,
         path=[{"f": 0, "pos": list(K05)}, {"f": fy, "pos": list(K05)}, {"f": fy + 6, "pos": list(K11)}])],
      C([-4.0, 3.4, 0.5], [-8.6, 2.4, -6.0], push=0.02),
      setParams={"patch": 0.5},
      vfx=[THING("bucket", [(0, (WELL[0], 0.6, WELL[1]), (0, 0, 0), None), (fy, (WELL[0], 0.6, WELL[1]), (0, 0, 0), None), (fy + 4, (WELL[0], -2.0, WELL[1]), (0, 0, 0), "easeInQuad")]),
           ROPE([PK_((0, [WELL[0], 2.05, WELL[1]], None), (fy, [WELL[0], 2.05, WELL[1]], None), (fy + 4, [WELL[0], -0.6, WELL[1]], "easeInQuad")), PULLEY,
                 PK_((0, hp, None), (fy, hp, None), (fy + 3, [-8.3, 4.9, -5.4], "easeInQuad"), (fy + 6, [-9.7, 7.9, -6.0], "linear"))], sag=0.02),
           SPRAY((WELL[0], 0.8, WELL[1]), fy + 4, count=26, up=0.9, spread=0.8, life=26, size=0.22)],
      sfx=[AMB("wind_low", -26), SFX("string_zip", fy, g=-8), SFX("splash", fy + 5, g=-12)])
    begin(w("G022", "Grandma"))    # "Grandma, there's someone in the well!"  -- yelling at the house
    KY = K11
    S("c04_yell", "yard",
      [A("youKid", *KY, yaw_to(*KY, -6.0, -20.0), "scream", clips=[("yell", AT(0))], scale=ks, talk=TALK("G022", "Grandma", -1))],
      P(*KY, yaw_to(*KY, -6.0, -20.0) - 35, "med", s=ks, el=6),
      setParams={"patch": 0.5}, sfx=[AMB("wind_low", -26)])
    # Jeanne leans out of the open kitchen window (the window is a real opening when winOpen): she stands in it at z -21
    JWIN = (-7.0, -21.1); win = {"winOpen": True, "shutterL": 1, "shutterR": 0, "patch": 0.5}
    lean = R((0, 20, 0))
    begin(w("G023", 0))        # A few seconds later, Jeanne sticks her head out the kitchen window:
    n = N(); fo = 8
    S("c05_window", "yard",
      [A("jeanneApron", *JWIN, 0, "neutralTalk", clips=[("rest", AT(0))], rot=R((0, 0, 0), (fo, 0, 0), (fo + 8, 20, 0)), pivotY=2.0,
         path=[{"f": 0, "pos": [JWIN[0], -22.4]}, {"f": fo, "pos": [JWIN[0], -22.4]}, {"f": fo + 8, "pos": list(JWIN)}])],
      C([-1.0, 5.6, -11.0], [-6.4, 5.2, -20.0], push=0.03),
      setParams=win, sfx=[AMB("wind_low", -26), SFX("whoosh_short", fo, g=-22)])
    begin(w("G023", "Oh"))     # "Oh, she did that to you too?
    S("c06_too", "yard",
      [A("jeanneApron", *JWIN, 0, "neutralTalk", faces=[(w("G023", "too"), "smug")], clips=[("rest", AT(0)), ("shrugOut", AT(10))], rot=lean, pivotY=2.0, talk=TALK("G023", "Oh", "too"))],
      P(*JWIN, 20, "close", el=-4, dy=-0.6, oz=0.9),
      setParams=win, sfx=[AMB("wind_low", -26)])
    begin(tsec(w("G023", "Who")) - 0.2)    # Who?  -- the child, lost
    S("c07_who", "yard",
      [A("youKid", *KY, yaw_to(*KY, -6.0, -20.0), "blank", faces=[(w("G023", "Who"), "worried")], clips=[("rest", AT(0))], scale=ks, talk=TALK("G023", "Who", "Who"))],
      P(*KY, yaw_to(*KY, -6.0, -20.0) - 30, "close", s=ks, el=6),
      setParams=win, sfx=[AMB("wind_low", -26)])
    begin(w("G023", "The", 1))    # The carp.  -- deadpan
    S("c08_carp", "yard",
      [A("jeanneApron", *JWIN, 0, "deadpan", clips=[("rest", AT(0))], rot=lean, pivotY=2.0, talk=TALK("G023", "The", "carp"))],
      P(*JWIN, -6, "close", el=-3, dy=-0.6, oz=0.9, H=2.8),
      setParams=win, sfx=[AMB("wind_low", -26), SFX("boing", 14, g=-26)])
    begin(w("G024", 0))        # She latches onto the bucket handle; you just have to pull a little harder than her.
    S("c09_explain", "yard",
      [A("jeanneApron", *JWIN, 0, "neutralTalk", faces=[(w("G024", "harder"), "smug")], clips=[("rest", AT(0)), ("pullRope", w("G024", "pull"))], rot=lean, pivotY=2.0, talk=TALK("G024", 0, "her"))],
      P(*JWIN, 30, "close", el=-2, dy=-0.5, oz=0.9, H=4.2),
      setParams=win, sfx=[AMB("wind_low", -26)])
    begin(w("G024", "How"))    # How big is she?"  -- the child asks
    S("c10_big", "yard",
      [A("youKid", *KY, yaw_to(*KY, -6.0, -20.0), "worried", faces=[(w("G024", "she", 1), "nervous")], clips=[("rest", AT(0))], scale=ks, talk=TALK("G024", "How", -1))],
      P(*KY, yaw_to(*KY, -6.0, -20.0) - 40, "close", s=ks, el=6),
      setParams=win, sfx=[AMB("wind_low", -26)])
    begin(w("G025", 0))        # Grandma spreads her arms, tucks in an elbow, opens the second shutter of the window, and finishes spreading them.
    n = N(); ft, fo, ff = LF(w("G025", "tucks")), LF(w("G025", "opens")), LF(w("G025", "finishes"))
    S("c11_spread", "yard",
      [A("jeanneApron", *JWIN, 0, "neutralTalk", faces=[(w("G025", "tucks"), "grittedAngry"), (w("G025", "finishes"), "deadpan")],
         clips=[("rest", AT(0)), ("carpSpread", AT(6)), ("carpTuck", AT(ft)), ("carpFinish", AT(ff))], rot=lean, pivotY=2.0)],
      C([-6.4, 5.4, -10.5], [-6.2, 5.0, -20.0], push=0.02),
      setParams={**win, "shutterR": [{"f": 0, "v": 0}, {"f": fo, "v": 0}, {"f": fo + 7, "v": 1, "ease": "easeOutQuad"}]},
      sfx=[AMB("wind_low", -26), SFX("whoosh_quick", 6, g=-22), SFX("wood_snap", fo + 2, g=-16), SFX("gate_creak", fo + 2, g=-20), SFX("whoosh_quick", ff, g=-20)])
    begin(w("G026", 0))        # From that day on, every morning before breakfast,
    S("c12_mornings", "yard",
      [A("youKid", *KID_W, KWY, "determined", clips=[("heave", AT(0))], scale=ks),
       A("jeanneApron", *JWIN, 0, "smug", clips=[("rest", AT(0)), ("holdCup", AT(0))], rot=lean, pivotY=2.0, prop="mug")],
      C([4.0, 6.0, 4.0], [-8.0, 3.6, -12.0], push=0.03),
      setParams={**win, "shutterR": 1}, look="GM_EVE" if False else None,
      vfx=[bucket([(0, 0.6)]), well_rope([(0, 0.6)], hands_of(*KID_W, KWY, ks, up=3.6))], sfx=[AMB("wind_low", -26), AMB("cricket", -32)])
    begin(w("G026", "you"))    # you fight a fish.
    n = N()
    S("c13_fight", "yard",
      [A("youKid", *KID_W, KWY, "grittedAngry", faces=[(w("G026", "fish"), "furious")], clips=[("heave", AT(0))], scale=ks, rot=R((0, -8, 0), (n, -12, 0)))],
      P2(KID_W, WELL, KWY + 45, 9.0, y=3.0, el=10, k=0.25),
      setParams={"patch": 0.5}, vfx=[bucket([(0, 0.6)]), well_rope([(0, 0.6)], hands_of(*KID_W, KWY, ks, up=3.6), taps=[8, 20, 32])],
      sfx=[AMB("wind_low", -26), SFX("splash", 10, g=-24), SFX("string_zip", 20, g=-22)])

    # ======================================================================= BREAKFAST AT SIX (G027-G033)
    k6 = S_KID
    kid = lambda face="bigHappy", faces=(), clips=(("sit", AT(0)),), **kw: A("youKid", *KID_K, 180, face, faces=faces, clips=clips, scale=k6, y=KID_KY, **kw)
    kh = lambda sd=0.0, f=1.25, y=3.25: [KID_K[0] - sd, y, KID_K[1] - f]               # by the child's hands over the table
    kface = [KID_K[0], KID_KY + 4.6 * k6, KID_K[1] - 0.68]
    jh = hand(*JE_K, JE_KT, 1.0, 1.4, -0.9, 3.8)
    begin(w("G027", 0))        # By age six, even breakfast turns into a sport.
    S("f01_kitchen", "kitchen",
      [kid("bigHappy"), A("jeanneApron", *JE_K, 180, "happyArcs", clips=[("stir", AT(0))])],
      C([-3.0, 6.0, 8.6], [-11.0, 3.2, -3.0], push=0.03),
      setParams={"plates": 0}, vfx=[black_in(0, 8)], sfx=[AMB("kitchen_amb", -26), AMB("soup_bubble", -34)])
    AGE("6 YEARS OLD")
    begin(w("G027", "Grandma"))    # "Grandma, can you pass me a crêpe?"
    S("f02_ask", "kitchen",
      [kid("bigHappy", clips=[("sit", AT(0)), ("handUpQuick", AT(4))], talk=TALK("G027", "Grandma", "crpe"))],
      P(*KID_K, 205, "med", s=k6, y=KID_KY, el=12, H=7.0),
      setParams={"jar": False},
      sfx=[AMB("kitchen_amb", -26)])
    begin(w("G027", "You", 1))    # You take it straight to the face.
    n = N(); ft = 2; fh = ft + 12
    S("f03_face", "kitchen",
      [kid("bigHappy", faces=[(AT(fh), "ko")], clips=[("sit", AT(0)), ("tipBack", AT(fh))]),
       A("jeanneApron", *JE_K, JE_KT, "bigHappy", clips=[("tossUnder", AT(ft - 8))])],
      C([-2.4, 5.2, -7.0], [-12.0, 3.3, -2.4]),
      vfx=[ARC("crepe", ft, fh, jh, kface, h=1.0, r1=(90, 0, 0), before=False)],
      sfx=[AMB("kitchen_amb", -26), SFX("whoosh_quick", ft, g=-18), SFX("paper_hit", fh, g=-8)])
    begin(w("G028", 0))        # The next Sunday, you're ready:
    S("f04_ready", "kitchen",
      [kid("determined", clips=[("sitReady", AT(0))])],
      P(*KID_K, 155, "med", s=k6, y=KID_KY, el=12, H=6.4),
      setParams={"jar": False},
      sfx=[AMB("kitchen_amb", -26), SFX("glint_ting", 6, g=-22)])
    begin(w("G028", "you"))     # you catch the crêpe, then the two pancakes behind it.
    n = N(); f1, f2 = 6, LF(w("G028", "two")) + 4
    S("f05_catch", "kitchen",
      [kid("determined", faces=[(AT(f1), "bigHappy"), (AT(f2 + 6), "happyArcs")], clips=[("sitReady", AT(-10)), ("sitCatch", AT(f1 - 3)), ("sitCatch", AT(f2 - 3))]),
       A("jeanneApron", *JE_K, JE_KT, "bigHappy", clips=[("tossUnder", AT(f1 - 18)), ("tossUnder", AT(f2 - 18))])],
      C([-2.4, 5.2, -7.0], [-12.0, 3.3, -2.4]),
      vfx=[ARC("crepe", f1 - 12, f1, jh, kh(0, 1.3, 3.3), h=1.0, before=False), ARC("pancake", f2 - 12, f2, jh, kh(0, 1.3, 3.42), h=1.1, before=False),
           ARC("pancake", f2 - 10, f2 + 2, jh, kh(0, 1.3, 3.54), h=1.2, before=False)],
      sfx=[AMB("kitchen_amb", -26), SFX("catch_slap", f1, g=-14), SFX("catch_slap", f2, g=-14), SFX("catch_slap", f2 + 2, g=-16)])
    begin(w("G029", 0))        # A plate crosses the kitchen to hold them.
    n = N(); fc = 18
    S("f06_plate", "kitchen",
      [kid("happyArcs", clips=[("sitCatch", AT(0)), ("sitCatch", AT(fc - 3))])],
      C([-13.0, 5.0, -4.4], [-9.0, 3.0, 3.6], push=0.02),
      vfx=[ARC("plate", 0, fc, jh, kh(0, 1.3, 3.18), h=0.9, r0=(0, 0, 0), r1=(0, 720, 0)), STILL("pancake", kh(0, 1.3, 3.42)), STILL("pancake", kh(0, 1.3, 3.54)), STILL("crepe", kh(0, 1.3, 3.66))],
      sfx=[AMB("kitchen_amb", -26), SFX("whoosh_air", 2, g=-16), SFX("catch_slap", fc, g=-14)])
    begin(w("G029", "The", 1))    # The Sunday after, she adds the spoon, a glass, the milk carton, by the end,
    n = N(); fs = [LF(w("G029", "spoon")) + 2, LF(w("G029", "glass")) + 2, LF(w("G029", "milk")) + 2]
    S("f07_more", "kitchen",
      [kid("determined", faces=[(AT(fs[2] + 8), "coolSmirk")], clips=[("sit", AT(0))] + [("sitCatch", AT(f - 3)) for f in fs]),
       A("jeanneApron", *JE_K, JE_KT, "bigHappy", clips=[("tossUnder", AT(f - 16)) for f in fs])],
      C([-2.4, 5.2, -7.0], [-12.0, 3.3, -2.4]),
      vfx=[STILL("plate", [KID_K[0], 2.98, KID_K[1] - 2.0]),
           ARC("spoon", fs[0] - 12, fs[0], jh, [KID_K[0] - 0.8, 3.02, KID_K[1] - 2.0], h=1.0, r1=(90, 0, 0), before=False),
           ARC("glass", fs[1] - 12, fs[1], jh, [KID_K[0] + 0.9, 2.98, KID_K[1] - 2.1], h=1.0, before=False),
           ARC("milk", fs[2] - 12, fs[2], jh, [KID_K[0] + 1.7, 2.98, KID_K[1] - 2.3], h=1.1, before=False)],
      sfx=[AMB("kitchen_amb", -26)] + [SFX("catch_slap", f, g=-15) for f in fs])
    begin(w("G030", 0))        # you set the table for three without lifting your hips off the chair.
    S("f08_table", "kitchen",
      [kid("coolSmirk", clips=[("sit", AT(0)), ("armsCrossed", AT(6))])],
      C([-9.0, 6.2, -5.5], [-9.0, 2.6, 2.4], push=0.035),
      setParams={"plates": 3, "jar": False}, sfx=[AMB("kitchen_amb", -26), SFX("glint_ting", 8, g=-18)])
    begin(w("G031", 0))        # The last things she throws are eggs:
    S("f09_eggs", "kitchen",
      [A("jeanneApron", *JE_K, JE_KT, "evilGrin", clips=[("rest", AT(0)), ("handOver", AT(0))], prop="egg")],
      P(*JE_K, JE_KT + 25, "close", el=4),
      setParams={"plates": 3, "jar": False}, sfx=[AMB("kitchen_amb", -26)])
    begin(w("G031", "you"))    # you squeeze the first one so hard it ends up in your hair;
    n = N(); fc = 10; fs = LF(w("G031", "hard"))
    S("f10_squeeze", "kitchen",
      [kid("determined", faces=[(AT(fs), "grittedAngry"), (AT(fs + 4), "disgust")], clips=[("sit", AT(0)), ("sitCatch", AT(fc - 3)), ("rubHead", AT(fs + 2))])],
      P(*KID_K, 155, "med", s=k6, y=KID_KY, el=12, H=6.4),
      setParams={"plates": 3, "jar": False},
      vfx=[ARC("egg", 0, fc, [KID_K[0] - 2.0, 4.6, KID_K[1] - 5.0], kh(0.3, 1.25, 3.3), h=0.6, before=False, show=[0, fs + 1]),
           STILL("eggSplat", [KID_K[0], KID_KY + 5.85 * k6, KID_K[1]], show=[fs + 1, 99999]), SPRAY(kh(0.3, 1.25, 3.4), fs, kind="drops", count=12, up=0.6, spread=0.4, life=18, size=0.14, color="#f2c230")],
      sfx=[AMB("kitchen_amb", -26), SFX("catch_slap", fc, g=-14), SFX("glass_shatter", fs, g=-24), SFX("splash", fs, g=-22)])
    begin(w("G032", 0))        # on the second, you let your hand drop with the egg, and it stays intact.
    n = N(); fc = 10
    S("f11_soft", "kitchen",
      [kid("determined", faces=[(AT(fc + 10), "happyArcs")], clips=[("sit", AT(0)), ("sitCatch", AT(fc - 3))], prop="egg", propLen=K((0, 0), (fc, 0), (fc + 1, 1))),
       ],
      P(*KID_K, 155, "med", s=k6, y=KID_KY, el=12, H=6.4),
      setParams={"plates": 3, "jar": False},
      vfx=[ARC("egg", 0, fc, [KID_K[0] + 2.0, 4.6, KID_K[1] - 5.0], kh(-0.3, 1.25, 3.4), h=0.6, show=[0, fc]), STILL("eggSplat", [KID_K[0], KID_KY + 5.85 * k6, KID_K[1]])],
      sfx=[AMB("kitchen_amb", -26), SFX("pop_soft", fc, g=-16), SFX("glint_ting", fc + 10, g=-20)])
    begin(w("G032", "You", 1))     # You sit down: "Can you pass the jam?"
    S("f12_jam", "kitchen",
      [kid("bigHappy", clips=[("sit", AT(0)), ("pointAt", w("G032", "jam"))], talk=TALK("G032", "Can", -1))],
      P(*KID_K, 205, "med", s=k6, y=KID_KY, el=12, H=7.0),
      setParams={"plates": 3, "jar": False}, vfx=[STILL("eggSplat", [KID_K[0], KID_KY + 5.85 * k6, KID_K[1]])], sfx=[AMB("kitchen_amb", -26)])
    begin(w("G033", 0))        # She grabs the big glass jar and pulls her arm back:
    S("f13_windup", "kitchen",
      [A("jeanneApron", *JE_K, JE_KT, "determined", clips=[("windUp", AT(4))], prop="jamJar"),
       kid("bigHappy", faces=[(w("G033", "back"), "hollowShock")], clips=[("sit", AT(0))])],
      C([-2.4, 5.2, -7.0], [-12.0, 3.3, -2.4]),
      setParams={"plates": 3, "jar": False}, vfx=[STILL("eggSplat", [KID_K[0], KID_KY + 5.85 * k6, KID_K[1]])], sfx=[AMB("kitchen_amb", -26), SFX("riser", 0, g=-24)])
    begin(w("G033", "Actually"))   # "Actually, I'll get up."  -- she lowers it and walks it over
    n = N(); fd = 6
    S("f14_getup", "kitchen",
      [A("jeanneApron", *JE_K, JE_KT, "deadpan", faces=[(w("G033", "up"), "smug")], clips=[("windUp", AT(-20)), ("handOver", AT(fd)), ("walk", AT(fd + 16))], prop="jamJar",
         path=[{"f": 0, "pos": list(JE_K)}, {"f": fd + 16, "pos": list(JE_K)}, {"f": n, "pos": list(fwd(*JE_K, JE_KT, 4.0))}], talk=TALK("G033", "Actually", -1))],
      P(*JE_K, JE_KT + 30, "med", el=6),
      setParams={"plates": 3, "jar": False}, sfx=[AMB("kitchen_amb", -26), SFX("crowd_laugh", fd + 10, g=-30)])

    # ======================================================================= THE COURTYARD AND THE GAS (G034-G039)
    k7 = 0.64; SWP = (-12.0, 4.0)
    autumn = {"leaves": 500, "patch": 0.6}
    begin(w("G034", 0))        # At seven, after breakfast, you sweep the courtyard.
    S("s01_sweep", "yard",
      [A("youKid", *SWP, 60, "bigHappy", clips=[("sweep", AT(0))], scale=k7, prop="broom")],
      C([-2.0, 5.6, 14.0], [-12.0, 2.0, 2.0], push=0.03),
      setParams=autumn, look="GM_AUTUMN", vfx=[black_in(0, 8)], sfx=[AMB("wind_low", -24), AMB("footsteps_wet", -34)])
    AGE("7 YEARS OLD")
    begin(w("G034", "In"))     # In autumn, with leaves up to your ankles, you manage fine.
    S("s02_ankles", "yard",
      [A("youKid", *SWP, 60, "happyArcs", clips=[("sweep", AT(0))], scale=k7, prop="broom")],
      P(*SWP, 90, "full", s=k7, el=8, dy=-0.4),
      setParams=autumn, look="GM_AUTUMN", sfx=[AMB("wind_low", -24), SFX("swing", 6, g=-26)])
    begin(w("G035", 0))        # Closer to spring, fewer leaves means more misery.  -- a few leaves, and a long chase
    n = N()
    S("s03_misery", "yard",
      [A("youKid", -16.0, 2.0, 90, "worried", faces=[(w("G035", "misery"), "cry")], clips=[("sweep", AT(0))], scale=k7, prop="broom", path=[{"f": 0, "pos": [-16.0, 2.0]}, {"f": n, "pos": [-8.0, 2.0]}])],
      C([-6.0, 5.0, 14.0], [-12.0, 1.8, 0.0], push=0.02),
      setParams={"leaves": 14, "patch": 0.6}, look="GM_DAY", sfx=[AMB("wind_low", -24)])
    LEAF = (-22.6, 0.05, -2.0)
    begin(w("G036", 0))        # One morning, sweating over the last leaf,
    S("s04_last", "yard",
      [A("youKid", -20.6, -2.0, -90, "grittedAngry", clips=[("sweep", AT(0))], scale=k7, prop="broom")],
      P(-21.2, -2.0, -55, "full", s=k7, el=8, dy=-0.4),
      setParams={"leaves": 0, "patch": 0.6}, vfx=[STILL("leaf", LEAF, (0, 30, 0)), SPRAY((-20.6, 3.2, -2.0), 6, count=6, up=0.4, spread=0.3, life=20, size=0.1, color="#9ad0ff")],
      sfx=[AMB("wind_low", -24)])
    begin(w("G036", "a"))      # a gust blows it into the neighbor's yard: "Thanks!"
    n = N(); fg = 4; fl = LF(w("G036", "Thanks"))
    S("s05_gust", "yard",
      [A("youKid", -20.6, -2.0, -90, "hollowShock", faces=[(AT(fl), "bigHappy")], clips=[("sweep", AT(0)), ("rest", AT(fg + 4)), ("wave", AT(fl))], scale=k7, prop="broom", talk=TALK("G036", "Thanks", "Thanks"))],
      C([-15.0, 4.4, 4.0], [-24.0, 2.6, -2.0], push=0.02),
      setParams={"leaves": 0, "patch": 0.6},
      vfx=[THING("leaf", [(0, LEAF, (0, 30, 0), None), (fg, LEAF, (0, 30, 0), None), (fg + 10, (-25.0, 2.6, -2.4), (40, 200, 20), "easeOutQuad"), (fg + 22, (-27.6, 4.8, -2.0), (-30, 420, -10), "smooth"), (fg + 40, (-31.0, 0.1, -1.0), (0, 600, 0), "smooth")])],
      sfx=[AMB("wind_low", -24), SFX("whoosh_air", fg, g=-10)])
    begin(w("G037", 0))        # You barely have time to put the broom away  -- the shed
    n = N()
    S("s06_shed", "yard",
      [A("youKid", -17.0, 17.0, -90, "bigHappy", clips=[("walk", AT(0)), ("handOver", AT(n - 14))], scale=k7, prop="broom", path=[{"f": 0, "pos": [-14.0, 17.0]}, {"f": n - 14, "pos": [-19.0, 17.0]}])],
      C([-12.0, 4.2, 23.0], [-19.5, 2.4, 16.0], push=0.02),
      setParams={"patch": 0.6}, shadow=SH((-19, 0, 17), 16), sfx=[AMB("wind_low", -24)])
    begin(w("G037", "before"))     # before you hear the clicks of the stove.  -- tick-tick-tick
    n = N(); fk = LF(w("G037", "clicks"))
    S("s07_stove", "kitchen",
      [A("jeanneApron", *JE_K, 160, "neutralTalk", clips=[("stir", AT(0))])],
      P(*JE_K, 70, "med", el=10),
      vfx=[SPRAY((-15.6, 3.2, -10.0), fk, kind="sparks" if False else "drops", count=4, up=0.2, spread=0.1, life=6, size=0.06, color="#5ab4ff")],
      sfx=[AMB("kitchen_amb", -26), SFX("click", fk, g=-8), SFX("click", fk + 5, g=-8), SFX("click", fk + 10, g=-8)])
    begin(w("G038", 0))        # You run for the gas cylinder in the shed, first on a little cart,
    n = N()
    S("s08_cart", "yard",
      [A("youKid", -16.0, 14.0, 150, "determined", clips=[("runLeaning", AT(0)), ("reachBoth", AT(0))], scale=k7, path=[{"f": 0, "pos": [-16.0, 14.0]}, {"f": n, "pos": [-9.0, 2.0]}])],
      TK([PK(0, -16.0, 14.0, 70, "full", s=k7, el=6, H=5.2), PK(n, -9.0, 2.0, 70, "full", s=k7, el=6, H=5.2)]),
      setParams={"patch": 0.6},
      vfx=[THING("handCart", [(0, (*fwd(-16.0, 14.0, 150, 1.4)[:1], 0, fwd(-16.0, 14.0, 150, 1.4)[1]), (0, 150, 0), None), (n, (*fwd(-9.0, 2.0, 150, 1.4)[:1], 0, fwd(-9.0, 2.0, 150, 1.4)[1]), (0, 150, 0), "linear")]),
           THING("gasCyl", [(0, (*fwd(-16.0, 14.0, 150, 1.5)[:1], 0.6, fwd(-16.0, 14.0, 150, 1.5)[1]), (0, 0, 0), None), (n, (*fwd(-9.0, 2.0, 150, 1.5)[:1], 0.6, fwd(-9.0, 2.0, 150, 1.5)[1]), (0, 0, 0), "linear")])],
      sfx=[AMB("wind_low", -24), AMB("gear_grind", -30)])
    begin(w("G038", "then"))   # then hugged to your belly,
    n = N(); k8 = 0.66
    S("s09_hug", "yard",
      [A("youKid", -14.0, 10.0, 150, "grittedAngry", clips=[("runLeaning", AT(0)), ("carry", AT(0))], scale=k8, prop="gasCyl", path=[{"f": 0, "pos": [-14.0, 10.0]}, {"f": n, "pos": [-9.5, 2.2]}])],
      TK([PK(0, -14.0, 10.0, 110, "med", s=k8, el=6), PK(n, -9.5, 2.2, 110, "med", s=k8, el=6)]),
      setParams={"patch": 0.7}, sfx=[AMB("wind_low", -24), AMB("footsteps_wet", -28)])
    begin(w("G039", 0))        # and one day with one hand while finishing your toast.
    n = N(); k9 = 0.7
    S("s10_onehand", "yard",
      [A("youKid", -12.0, 8.0, 150, "coolSmirk", faces=[(w("G039", "toast"), "happyArcs")], clips=[("walk", AT(0)), ("eat", AT(4))], scale=k9, propL="gasCyl", prop="crepe", propColor="#d8a04a",
         path=[{"f": 0, "pos": [-12.0, 8.0]}, {"f": n, "pos": [-9.0, 2.8]}])],
      TK([PK(0, -12.0, 8.0, 115, "med", s=k9, el=6), PK(n, -9.0, 2.8, 115, "med", s=k9, el=6)]),
      setParams={"patch": 0.8}, sfx=[AMB("wind_low", -24), SFX("eat" if False else "pop_soft", 10, g=-22)])

    # ======================================================================= THE BAKERY RUNS AND THE MAIL CARRIER (G040-G044)
    k8 = 0.68
    begin(w("G040", 0))        # At eight, you fetch bread from the bakery three kilometers down the village:
    n = N()
    S("v01_sign", "village",
      [A("youKid", -24.0, 1.8, 90, "bigHappy", clips=[("runLeaning", AT(0))], scale=k8, path=[{"f": 0, "pos": [-38.0, 1.8]}, {"f": n, "pos": [-18.0, 1.8]}])],
      C([-26.0, 4.6, 9.0], [-30.0, 3.4, -5.0], push=0.03),
      vfx=[black_in(0, 8)], sfx=[AMB("wind_low", -24), AMB("footsteps_wet", -30)])
    AGE("8 YEARS OLD")
    times = [("thirty", "30 MIN", 0.55), ("twenty", "20 MIN", 0.85), ("ten", "10 MIN", 1.3)]
    for k, (wd, txt, sp) in enumerate(times):
        begin(w("G041", wd))       # thirty minutes round trip at first, then twenty, then ten.  -- faster and faster past the bakery
        n = N(); x0 = 46.0 + k * 2
        S(f"v02_run{k}", "village",
          [A("youKid", x0, 1.8, -90, "determined" if k < 2 else "coolSmirk", clips=[("runLeaning", AT(0))], scale=k8, prop="baguette",
             path=[{"f": 0, "pos": [x0 + 8, 1.8]}, {"f": n, "pos": [x0 + 8 - sp * n * 0.33, 1.8]}])],
          C([x0 + 2.0 - k * 3, 4.2, 10.5], [x0 + 6.0 - k * 3, 3.0, -4.0], push=0.02),
          vfx=[LABEL([txt], [x0 + 5.2 - k * 3, 7.6, -1.0], (0, -8, 0), size=(3.2, 1.2), bg="#ffffff", color="#c8302a")],
          sfx=[AMB("wind_low", -24), AMB("footsteps_wet", -28 + k * 2)])
    SC = lambda f, x: (x, 0.0, 1.8)
    begin(w("G042", 0))        # One morning going back up the hill, you pass the mail carrier on his scooter
    n = N(); px0, px1 = 20.0, 2.0; vx = (px1 - px0) / n
    S("v03_pass", "village",
      [A("postman", px0 + 0.6, 1.8, -90, "neutralTalk", faces=[(w("G042", "pass"), "hollowShock")], clips=[("sit", AT(0)), ("handlebars", AT(0))], y=0.2,
         path=[{"f": 0, "pos": [px0 + 0.6, 1.8]}, {"f": n, "pos": [px1 + 0.6, 1.8]}]),
       A("youKid", px0 + 10, 4.0, -90, "coolSmirk", clips=[("runLeaning", AT(0))], scale=k8, prop="baguette", path=[{"f": 0, "pos": [px0 + 10, 4.0]}, {"f": n, "pos": [px1 - 2.0, 4.0]}])],
      C([2.0, 4.2, 11.0], [12.0, 2.6, 2.0], push=0.02),
      vfx=[THING("scooter", [(0, (px0, 0, 1.8), (0, -90, 0), None), (n, (px1, 0, 1.8), (0, -90, 0), "linear")])],
      sfx=[AMB("wind_low", -24), AMB("gear_grind", -26)])
    begin(w("G042", "and"))    # and match his speed.  -- side by side, travelling with them
    n = N(); xa, xb = -2.0, -2.0 - 0.5 * n
    S("v04_side", "village",
      [A("postman", xa + 0.6, 1.6, -90, "hollowShock", clips=[("sit", AT(0)), ("handlebars", AT(0))], y=0.2, path=[{"f": 0, "pos": [xa + 0.6, 1.6]}, {"f": n, "pos": [xb + 0.6, 1.6]}]),
       A("youKid", xa - 2.6, 3.8, -90, "coolSmirk", clips=[("runLeaning", AT(0))], scale=k8, prop="baguette", path=[{"f": 0, "pos": [xa - 2.6, 3.8]}, {"f": n, "pos": [xb - 2.6, 3.8]}])],
      TK([(0, [xa - 4.6, 3.8, 11.4], [xa - 1.0, 2.6, 2.6]), (n, [xb - 4.6, 3.8, 11.4], [xb - 1.0, 2.6, 2.6], "linear")]),
      vfx=[THING("scooter", [(0, (xa, 0, 1.6), (0, -90, 0), None), (n, (xb, 0, 1.6), (0, -90, 0), "linear")]), {"type": "speedLines", "start": 0, "life": n, "opacity": 0.25}],
      sfx=[AMB("wind_low", -22), AMB("gear_grind", -24)])
    begin(w("G043", 0))        # He speeds up to test you;
    n = N(); xa, xb = -30.0, -30.0 - 0.75 * n
    S("v05_test", "village",
      [A("postman", xa + 0.6, 1.6, -90, "determined", faces=[(AT(10), "grittedAngry")], clips=[("sit", AT(0)), ("handlebars", AT(0))], y=0.2, path=[{"f": 0, "pos": [xa + 0.6, 1.6]}, {"f": n, "pos": [xb + 0.6, 1.6]}])],
      TK([(0, [xa - 4.2, 4.0, 4.6], [xa, 3.2, 1.6]), (n, [xb - 4.2, 4.0, 4.6], [xb, 3.2, 1.6], "linear")]),
      vfx=[THING("scooter", [(0, (xa, 0, 1.6), (0, -90, 0), None), (n, (xb, 0, 1.6), (0, -90, 0), "linear")]), {"type": "speedLines", "start": 0, "life": n, "opacity": 0.35}],
      sfx=[AMB("wind_low", -22), SFX("riser", 0, g=-22), AMB("gear_grind", -20)])
    begin(w("G043", "you", 1))    # you stay right beside him,
    n = N(); xa, xb = -50.0, -50.0 - 0.75 * n
    S("v06_beside", "village",
      [A("youKid", xa - 2.6, 3.8, -90, "coolSmirk", faces=[(AT(12), "happyArcs")], clips=[("runLeaning", AT(0))], scale=k8, prop="baguette", path=[{"f": 0, "pos": [xa - 2.6, 3.8]}, {"f": n, "pos": [xb - 2.6, 3.8]}]),
       A("postman", xa + 0.6, 1.6, -90, "hollowShock", clips=[("sit", AT(0)), ("handlebars", AT(0))], y=0.2, path=[{"f": 0, "pos": [xa + 0.6, 1.6]}, {"f": n, "pos": [xb + 0.6, 1.6]}])],
      TK([(0, [xa - 10.0, 3.4, -3.4], [xa - 1.0, 2.6, 2.6]), (n, [xb - 10.0, 3.4, -3.4], [xb - 1.0, 2.6, 2.6], "linear")]),
      vfx=[THING("scooter", [(0, (xa, 0, 1.6), (0, -90, 0), None), (n, (xb, 0, 1.6), (0, -90, 0), "linear")]), {"type": "speedLines", "start": 0, "life": n, "opacity": 0.35}],
      sfx=[AMB("wind_low", -22), AMB("gear_grind", -22)])
    begin(w("G043", "and"))    # and he ends up handing you his parcel too.
    n = N(); xa, xb = -70.0, -70.0 - 0.6 * n; fh = LF(w("G043", "parcel"))
    S("v07_parcel", "village",
      [A("postman", xa + 0.6, 1.6, -90, "bigHappy", clips=[("sit", AT(0)), ("handlebars", AT(0)), ("handOver", AT(fh - 8))], y=0.2, prop="parcel", propLen=K((0, 1), (fh, 1), (fh + 1, 0)),
         path=[{"f": 0, "pos": [xa + 0.6, 1.6]}, {"f": n, "pos": [xb + 0.6, 1.6]}]),
       A("youKid", xa - 0.9, 3.4, -90, "coolSmirk", faces=[(AT(fh + 2), "bigHappy")], clips=[("runLeaning", AT(0)), ("carry", AT(fh))], scale=k8, prop="parcel", propLen=K((0, 0), (fh, 0), (fh + 1, 1)),
         path=[{"f": 0, "pos": [xa - 0.9, 3.4]}, {"f": n, "pos": [xb - 0.9, 3.4]}])],
      TK([(0, [xa - 3.0, 3.6, 8.6], [xa, 2.6, 2.4]), (n, [xb - 3.0, 3.6, 8.6], [xb, 2.6, 2.4], "linear")]),
      vfx=[THING("scooter", [(0, (xa, 0, 1.6), (0, -90, 0), None), (n, (xb, 0, 1.6), (0, -90, 0), "linear")])],
      sfx=[AMB("wind_low", -22), AMB("gear_grind", -24), SFX("pop", fh, g=-14)])
    begin(w("G044", 0))        # From then on, every morning he waits at the bottom with his engine off.
    n = N()
    S("v08_waits", "village",
      [A("postman", 51.0, 1.6, -60, "bigHappy", clips=[("sit", AT(0)), ("armsCrossed", AT(0)), ("checkWatch", AT(30))], y=0.2),
       A("youKid", 36.0, 3.0, 90, "bigHappy", clips=[("runLeaning", AT(0))], scale=k8, path=[{"f": 0, "pos": [36.0, 3.0]}, {"f": n, "pos": [46.0, 3.0]}])],
      C([42.0, 4.6, 12.5], [52.0, 3.0, -2.0], push=0.03),
      vfx=[STILL("scooter", (50.4, 0, 1.6), (0, -60, 0)), black_out(n - 14, n)],
      sfx=[AMB("wind_low", -24), SFX("bell_pop", 10, g=-24)])
