// Animation clips as keyframe data (degrees, frames at 30 fps) and a seekable evaluator.
// Conventions: shoulderPitch 0 = arm down, 90 = forward, 180 = up; shoulderRoll 0 = against body, 90 = straight out;
// hipPitch + = leg forward; headYaw + = to the left of the character; headPitch + = down; torsoPitch + = lean forward.
// Timings measured on the reference (reconstruction report D, section 8); rig-space angles are estimates.
import { evalTrack, Key } from "../core/ease";
import { Registry } from "../core/registry";

export type Pose = Record<string, number>;
export type Clip = { loop?: boolean; period?: number; tracks: Record<string, Key[]> };

export const clips = new Registry<Clip>("clip");
const both = (name: string, keys: Key[]) => ({ ["L." + name]: keys, ["R." + name]: keys });

clips.add("rest", { tracks: {} });
clips.add("shrugOut", { tracks: both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 40, ease: "backOut" }, { f: 3, v: 42 }, { f: 15, v: 35, ease: "settle" }]) });
clips.add("wave", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 165, ease: "snap" }, { f: 26, v: 165 }, { f: 28, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 72, ease: "snap" }, { f: 8.75, v: 24, ease: "sine" }, { f: 14.5, v: 72, ease: "sine" }, { f: 20.25, v: 24, ease: "sine" }, { f: 26, v: 72, ease: "sine" }, { f: 28, v: 0, ease: "snap" }],
  },
});
clips.add("handUpQuick", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 120, ease: "snap" }], "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 2, v: 15, ease: "snap" }] } });
clips.add("pointUp", {
  tracks: {
    "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 2, v: 135, ease: "snap" }, { f: 3, v: 145, ease: "backOut" }, { f: 5, v: 140 }, { f: 18, v: 140 }, { f: 20, v: 0, ease: "snap" }],
    "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 3, v: 20, ease: "snap" }, { f: 18, v: 20 }, { f: 20, v: 0, ease: "snap" }],
  },
});
// a blade (or a staff) raised to the sky and held there
clips.add("swordUp", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 6, v: 158, ease: "smooth" }, { f: 9, v: 152 }], "R.shoulderRoll": [{ f: 0, v: 0 }, { f: 6, v: 10, ease: "smooth" }] } });
// the blade in the right hand lifted a little and held (a quiet threat)
clips.add("liftSlight", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 12, v: 24, ease: "smooth" }] } });
// the blade held out level toward someone, the arm shaking
clips.add("bladeOut", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 5, v: 78, ease: "smooth" }, { f: 7, v: 74 }, { f: 9, v: 79 }, { f: 11, v: 75 }, { f: 13, v: 78 }, { f: 15, v: 74 }, { f: 17, v: 78 }, { f: 19, v: 75 }, { f: 21, v: 78 }, { f: 23, v: 74 }, { f: 25, v: 78 }, { f: 27, v: 75 }, { f: 29, v: 78 }] } });
clips.add("armsUp", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 2, v: 160, ease: "backOut" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 2, v: 20, ease: "snap" }]) } });
clips.add("castForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 7, v: 95, ease: "snap" }, { f: 9, v: 90 }], torsoPitch: [{ f: 0, v: 0 }, { f: 9, v: 0 }, { f: 11, v: -10, ease: "snap" }] } });
clips.add("castUpBoth", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 150, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 25, ease: "snap" }]) } });
clips.add("reachForward", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 3, v: 62, ease: "snap" }] } }); // arm held forward and down, as in S24
clips.add("presentPlate", { tracks: { "R.shoulderPitch": [{ f: 0, v: 0 }, { f: 14, v: 80, ease: "smooth" }] } });
clips.add("cheerLoop", {
  loop: true, period: 12,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: 150 }, { f: 6, v: 175, ease: "sine" }, { f: 12, v: 150, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 175 }, { f: 6, v: 150, ease: "sine" }, { f: 12, v: 175, ease: "sine" }],
    ...both("shoulderRoll", [{ f: 0, v: 20 }]),
    rootY: [{ f: 0, v: 0 }, { f: 3, v: 0.15, ease: "sine" }, { f: 6, v: 0, ease: "sine" }, { f: 9, v: 0.15, ease: "sine" }, { f: 12, v: 0, ease: "sine" }],
  },
});
clips.add("walk", {
  loop: true, period: 20,
  tracks: {
    "L.shoulderPitch": [{ f: 0, v: -30 }, { f: 10, v: 30, ease: "sine" }, { f: 20, v: -30, ease: "sine" }],
    "R.shoulderPitch": [{ f: 0, v: 30 }, { f: 10, v: -30, ease: "sine" }, { f: 20, v: 30, ease: "sine" }],
    "L.hipPitch": [{ f: 0, v: 35 }, { f: 10, v: -35, ease: "sine" }, { f: 20, v: 35, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -35 }, { f: 10, v: 35, ease: "sine" }, { f: 20, v: -35, ease: "sine" }],
  },
});
clips.add("runLeaning", {
  loop: true, period: 14,
  tracks: {
    torsoPitch: [{ f: 0, v: 28 }], ...both("shoulderPitch", [{ f: 0, v: -40 }]), headPitch: [{ f: 0, v: -25 }],
    "L.hipPitch": [{ f: 0, v: 55 }, { f: 7, v: -55, ease: "sine" }, { f: 14, v: 55, ease: "sine" }],
    "R.hipPitch": [{ f: 0, v: -55 }, { f: 7, v: 55, ease: "sine" }, { f: 14, v: -55, ease: "sine" }],
  },
});

/** pose of a clip at local frame f (frames since the clip started). Pure and seekable. */
export const evalClip = (id: string, f: number): Pose => {
  const c = clips.get(id);
  const lf = c.loop && c.period ? ((f % c.period) + c.period) % c.period : f;
  const pose: Pose = {};
  for (const [name, keys] of Object.entries(c.tracks)) pose[name] = evalTrack(keys, lf);
  for (const s of ["L", "R"]) if (pose[s + ".shoulderPitch"] !== undefined && pose[s + ".shoulderYaw"] === undefined) pose[s + ".shoulderYaw"] = 0;   // a clip that moves an arm resets its yaw
  return pose;
};

// ---- Peg Wall story gestures ------------------------------------------------------------------------------------
// curled into a ball for the drop: knees up, arms hugging them, head down
clips.add("curl", { tracks: { ...both("hipPitch", [{ f: 0, v: 0 }, { f: 3, v: 95, ease: "snap" }]), ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 3, v: 70, ease: "snap" }]),
  ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 3, v: -8, ease: "snap" }]), torsoPitch: [{ f: 0, v: 0 }, { f: 3, v: 25, ease: "snap" }], headPitch: [{ f: 0, v: 0 }, { f: 3, v: 15, ease: "snap" }] } });
// a hard kick off: both legs snap straight back from the curl, arms fling up
clips.add("kickOff", { tracks: { ...both("hipPitch", [{ f: 0, v: 95 }, { f: 2, v: -30, ease: "snap" }, { f: 10, v: 0, ease: "settle" }]),
  ...both("shoulderPitch", [{ f: 0, v: 70 }, { f: 2, v: 150, ease: "snap" }, { f: 14, v: 120, ease: "settle" }]), torsoPitch: [{ f: 0, v: 25 }, { f: 2, v: -10, ease: "snap" }, { f: 10, v: 0 }] } });
// both arms out in front, as if to grab
clips.add("reachBoth", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 3, v: 85, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 3, v: 8, ease: "snap" }]) } });
// arms wrapped round someone: forward and turned inward
clips.add("hug", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 80, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: -28, ease: "snap" }]) } });
clips.add("hugWide", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 4, v: 82, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 21, ease: "snap" }]) } }); // arms round something big: they pass outside its sides
clips.add("turnL", { tracks: { headYaw: [{ f: 0, v: 0 }, { f: 4, v: 78, ease: "smooth" }], headPitch: [{ f: 0, v: 0 }, { f: 4, v: -6, ease: "smooth" }] } }); // head turned to one side (cheek pressed to whoever he hugs)
// grabbing something high: arms up and forward, held
clips.add("grabHigh", { tracks: { ...both("shoulderPitch", [{ f: 0, v: 0 }, { f: 3, v: 140, ease: "snap" }]), ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 3, v: -6, ease: "snap" }]), ...both("hipPitch", [{ f: 0, v: 0 }, { f: 3, v: 20, ease: "snap" }]) } });
// falling with arms and legs splayed
clips.add("flail", { loop: true, period: 10, tracks: {
  "L.shoulderPitch": [{ f: 0, v: 140 }, { f: 5, v: 170, ease: "sine" }, { f: 10, v: 140, ease: "sine" }], "R.shoulderPitch": [{ f: 0, v: 170 }, { f: 5, v: 140, ease: "sine" }, { f: 10, v: 170, ease: "sine" }],
  ...both("shoulderRoll", [{ f: 0, v: 35 }]), "L.hipPitch": [{ f: 0, v: 25 }, { f: 5, v: -15, ease: "sine" }, { f: 10, v: 25, ease: "sine" }], "R.hipPitch": [{ f: 0, v: -15 }, { f: 5, v: 25, ease: "sine" }, { f: 10, v: -15, ease: "sine" }] } });
// leaning sideways from the waist (pegs): use the actor's `rot` for the lean itself; this sets the arms
clips.add("armsSide", { tracks: { ...both("shoulderRoll", [{ f: 0, v: 0 }, { f: 4, v: 30, ease: "smooth" }]) } });
// picking an apple: right arm up into the tree, then down
clips.add("pick", { loop: true, period: 40, tracks: { "R.shoulderPitch": [{ f: 0, v: 20 }, { f: 10, v: 150, ease: "smooth" }, { f: 22, v: 150 }, { f: 34, v: 40, ease: "smooth" }, { f: 40, v: 20 }] } });

// ---- "Rocky": school bullying, training, fights -------------------------------------------------------------------
const K = (pairs: [number, number, string?][]) => pairs.map(([f, v, e]) => ({ f, v, ...(e ? { ease: e } : {}) }));
// fists up, ready to fight
clips.add("guard", { tracks: { ...both("shoulderPitch", K([[0, 0], [3, 75, "snap"]])), ...both("shoulderRoll", K([[0, 0], [3, -18, "snap"]])), "L.hipPitch": K([[0, 0], [3, 14, "snap"]]), "R.hipPitch": K([[0, 0], [3, -10, "snap"]]), headPitch: K([[0, 0], [3, 6, "snap"]]) } });
// a straight right punch from the guard: wind back, snap out, hold, return
clips.add("punchR", { tracks: { ...both("shoulderRoll", K([[0, -18]])), "L.shoulderPitch": K([[0, 75]]), "R.shoulderPitch": K([[0, 75], [3, 25, "smooth"], [5, 98, "snap"], [11, 96], [17, 75, "smooth"]]), "R.shoulderRoll": K([[0, -18], [5, 4, "snap"], [17, -18, "smooth"]]),
  torsoPitch: K([[0, 0], [3, -6, "smooth"], [5, 12, "snap"], [17, 0, "smooth"]]), headYaw: K([[0, 0], [5, -10, "snap"], [17, 0]]), "L.hipPitch": K([[0, 14]]), "R.hipPitch": K([[0, -10]]) } });
clips.add("punchL", { tracks: { ...both("shoulderRoll", K([[0, -18]])), "R.shoulderPitch": K([[0, 75]]), "L.shoulderPitch": K([[0, 75], [3, 25, "smooth"], [5, 98, "snap"], [11, 96], [17, 75, "smooth"]]), "L.shoulderRoll": K([[0, -18], [5, 4, "snap"], [17, -18, "smooth"]]),
  torsoPitch: K([[0, 0], [3, -6, "smooth"], [5, 12, "snap"], [17, 0, "smooth"]]), headYaw: K([[0, 0], [5, 10, "snap"], [17, 0]]), "L.hipPitch": K([[0, 14]]), "R.hipPitch": K([[0, -10]]) } });
// an uppercut: from low to high, body rising
clips.add("uppercut", { tracks: { "L.shoulderPitch": K([[0, 75]]), "L.shoulderRoll": K([[0, -18]]), "R.shoulderPitch": K([[0, 40], [3, 10, "smooth"], [6, 165, "snap"], [14, 160], [20, 75, "smooth"]]), "R.shoulderRoll": K([[0, -10]]),
  torsoPitch: K([[0, 10], [3, 20, "smooth"], [6, -12, "snap"], [20, 0, "smooth"]]), rootY: K([[0, 0], [6, 0.35, "snap"], [14, 0.1], [20, 0]]) } });
// a front kick with the right leg, leaning back for balance
clips.add("kickR", { tracks: { "R.hipPitch": K([[0, 0], [2, 30, "smooth"], [5, 100, "snap"], [10, 98], [16, 0, "smooth"]]), "L.hipPitch": K([[0, 0], [5, -8]]), torsoPitch: K([[0, 0], [5, -18, "snap"], [16, 0, "smooth"]]),
  ...both("shoulderRoll", K([[0, 0], [4, 40, "snap"], [16, 10, "smooth"]])), ...both("shoulderPitch", K([[0, 0], [4, 50, "snap"], [16, 40]])) } });
// a side step and lean back out of the way of a punch
clips.add("dodgeBack", { tracks: { torsoPitch: K([[0, 0], [3, -32, "snap"], [10, -30], [16, 0, "smooth"]]), headPitch: K([[0, 0], [3, -12, "snap"], [16, 0]]), ...both("shoulderPitch", K([[0, 70], [3, 55, "snap"], [16, 75]])), ...both("shoulderRoll", K([[0, -18]])), "L.hipPitch": K([[0, 14], [3, 30, "snap"], [16, 14]]), "R.hipPitch": K([[0, -10], [3, -25, "snap"], [16, -10]]) } });
// ducking under a swing
clips.add("duck", { tracks: { torsoPitch: K([[0, 0], [3, 45, "snap"], [12, 42], [18, 0, "smooth"]]), rootY: K([[0, 0], [3, -0.9, "snap"], [12, -0.85], [18, 0, "smooth"]]), ...both("hipPitch", K([[0, 0], [3, 55, "snap"], [12, 50], [18, 0, "smooth"]])), ...both("shoulderPitch", K([[0, 70], [3, 90]])), ...both("shoulderRoll", K([[0, -18]])) } });
// thrown back by a hit: arms fly out, head snaps back (pair with the actor's rot keys for the fall)
clips.add("hitBack", { tracks: { torsoPitch: K([[0, 0], [2, -30, "snap"], [12, -20]]), headPitch: K([[0, 0], [2, -30, "snap"], [12, -15]]), ...both("shoulderPitch", K([[0, 20], [2, 120, "snap"], [12, 150]])), ...both("shoulderRoll", K([[0, 0], [2, 55, "snap"], [12, 60]])), "L.hipPitch": K([[0, 0], [3, 30, "snap"]]), "R.hipPitch": K([[0, 0], [3, 10, "snap"]]) } });
// lying flat after a knockout (use rot -90 on the actor): arms out, legs apart
clips.add("sprawl", { tracks: { ...both("shoulderPitch", K([[0, 150]])), ...both("shoulderRoll", K([[0, 50]])), "L.hipPitch": K([[0, 12]]), "R.hipPitch": K([[0, -8]]), headPitch: K([[0, -10]]) } });
// both arms snap forward: a shove
clips.add("shove", { tracks: { ...both("shoulderPitch", K([[0, 20], [2, 50, "smooth"], [4, 95, "snap"], [12, 90], [18, 20, "smooth"]])), ...both("shoulderRoll", K([[0, 0], [4, 10]])), torsoPitch: K([[0, 0], [4, 15, "snap"], [18, 0, "smooth"]]) } });
// grab the bag off someone's back, lift it high, slam it down
clips.add("snatchSlam", { tracks: { "R.shoulderPitch": K([[0, 0], [3, 90, "snap"], [8, 60, "smooth"], [12, 170, "snap"], [16, 40, "snap"], [24, 20, "smooth"]]), "L.shoulderPitch": K([[0, 0], [12, 150, "snap"], [16, 30, "snap"], [24, 15]]), torsoPitch: K([[0, 0], [12, -10, "snap"], [16, 25, "snap"], [24, 5, "smooth"]]) } });
// an overhand throw (paper balls)
clips.add("throwOver", { loop: true, period: 22, tracks: { "R.shoulderPitch": K([[0, 30], [6, 175, "smooth"], [10, 185], [13, 80, "snap"], [22, 30, "smooth"]]), "R.shoulderRoll": K([[0, 10], [6, 25]]), torsoPitch: K([[0, 0], [6, -10, "smooth"], [13, 15, "snap"], [22, 0, "smooth"]]) } });
// pointing at someone and laughing (the body shakes)
clips.add("pointLaugh", { loop: true, period: 10, tracks: { "R.shoulderPitch": K([[0, 92]]), "R.shoulderRoll": K([[0, -6]]), "L.shoulderPitch": K([[0, 35]]), "L.shoulderRoll": K([[0, -30]]), torsoPitch: K([[0, -6], [5, 4, "sine"], [10, -6, "sine"]]), headPitch: K([[0, -10], [5, -2, "sine"], [10, -10, "sine"]]) } });
// holding the belly, laughing hard
clips.add("laughHard", { loop: true, period: 10, tracks: { ...both("shoulderPitch", K([[0, 38]])), ...both("shoulderRoll", K([[0, -32]])), torsoPitch: K([[0, 18], [5, 6, "sine"], [10, 18, "sine"]]), headPitch: K([[0, -14], [5, -4, "sine"], [10, -14, "sine"]]) } });
clips.add("armsCrossed", { tracks: { ...both("shoulderPitch", K([[0, 0], [4, 78, "smooth"]])), ...both("shoulderRoll", K([[0, 0], [4, -58, "smooth"]])), headPitch: K([[0, 0], [4, -6]]) } });
clips.add("handsHips", { tracks: { ...both("shoulderPitch", K([[0, 0], [4, -12, "smooth"]])), ...both("shoulderRoll", K([[0, 0], [4, 38, "smooth"]])) } });
clips.add("headDown", { tracks: { headPitch: K([[0, 0], [8, 28, "smooth"]]) } });
clips.add("headUp", { tracks: { headPitch: K([[0, 0], [8, -14, "smooth"]]) } });
// sitting on a chair or bench (legs straight forward, as blocky people sit); y of the actor = seat height - 1.5
clips.add("sit", { tracks: { ...both("hipPitch", K([[0, 90]])), ...both("shoulderPitch", K([[0, 18]])) } });
clips.add("sitDesk", { tracks: { ...both("hipPitch", K([[0, 90]])), ...both("shoulderPitch", K([[0, 0], [6, 62, "smooth"]])), ...both("shoulderRoll", K([[0, -10]])), torsoPitch: K([[0, 0], [6, 12, "smooth"]]), headPitch: K([[0, 0], [8, 30, "smooth"]]) } });
clips.add("sitSlump", { tracks: { ...both("hipPitch", K([[0, 90]])), ...both("shoulderPitch", K([[0, 10]])), torsoPitch: K([[0, 0], [10, 14, "smooth"]]), headPitch: K([[0, 0], [10, 34, "smooth"]]) } });
// sitting on the floor hugging the knees
clips.add("hugKnees", { tracks: { ...both("hipPitch", K([[0, 125]])), ...both("shoulderPitch", K([[0, 95]])), ...both("shoulderRoll", K([[0, -22]])), torsoPitch: K([[0, 24]]), headPitch: K([[0, 20]]) } });
// hands over the face (crying)
clips.add("faceHands", { tracks: { ...both("shoulderPitch", K([[0, 0], [5, 158, "smooth"]])), ...both("shoulderRoll", K([[0, 0], [5, -38, "smooth"]])), headPitch: K([[0, 0], [5, 22, "smooth"]]), torsoPitch: K([[0, 0], [5, 10]]) } });
// eating with the right hand (sitting)
clips.add("eat", { loop: true, period: 30, tracks: { ...both("hipPitch", K([[0, 90]])), "L.shoulderPitch": K([[0, 55]]), "R.shoulderPitch": K([[0, 60], [10, 125, "smooth"], [18, 125], [28, 60, "smooth"], [30, 60]]), "R.shoulderRoll": K([[0, -15]]), headPitch: K([[0, 12], [12, 0, "smooth"], [28, 12, "smooth"]]) } });
// carrying something in front with both hands (a tray)
clips.add("carry", { tracks: { ...both("shoulderPitch", K([[0, 0], [3, 80, "smooth"]])), ...both("shoulderRoll", K([[0, 0], [3, -6]])) } });
// a phone held up in front (taking a picture)
clips.add("phoneUp", { tracks: { "R.shoulderPitch": K([[0, 0], [4, 112, "smooth"]]), "R.shoulderRoll": K([[0, 0], [4, -22, "smooth"]]), headPitch: K([[0, 0], [4, -4]]) } });
// a threatening finger wag
clips.add("wagFinger", { loop: true, period: 12, tracks: { "R.shoulderPitch": K([[0, 128]]), "R.shoulderRoll": K([[0, 8], [3, 22, "sine"], [6, 8, "sine"], [9, 22, "sine"], [12, 8, "sine"]]), torsoPitch: K([[0, 8]]) } });
// training: hitting a bag with both fists in turn
clips.add("bagWork", { loop: true, period: 12, tracks: { "R.shoulderPitch": K([[0, 70], [3, 98, "snap"], [6, 70, "smooth"], [12, 70]]), "L.shoulderPitch": K([[0, 70], [6, 70], [9, 98, "snap"], [12, 70, "smooth"]]), ...both("shoulderRoll", K([[0, -14]])),
  torsoPitch: K([[0, 8], [3, 14, "snap"], [6, 8], [9, 14, "snap"], [12, 8]]), headYaw: K([[0, 0], [3, -8, "snap"], [6, 0], [9, 8, "snap"], [12, 0]]), "L.hipPitch": K([[0, 14]]), "R.hipPitch": K([[0, -10]]) } });
clips.add("kickLoop", { loop: true, period: 18, tracks: { "R.hipPitch": K([[0, 0], [5, 100, "snap"], [10, 95], [16, 0, "smooth"], [18, 0]]), torsoPitch: K([[0, 0], [5, -18, "snap"], [16, 0, "smooth"]]), ...both("shoulderRoll", K([[0, 30]])), ...both("shoulderPitch", K([[0, 50]])) } });
// skipping rope: little hops, wrists circling
clips.add("skip", { loop: true, period: 10, tracks: { rootY: K([[0, 0], [5, 0.55, "sine"], [10, 0, "sine"]]), ...both("shoulderRoll", K([[0, 28]])), ...both("shoulderPitch", K([[0, 20], [5, 40, "sine"], [10, 20, "sine"]])), ...both("hipPitch", K([[0, 0], [5, 8, "sine"], [10, 0, "sine"]])) } });
// push-ups: put the body flat with the actor's rot (pitch 80) and pivotY 0; arms push the body up and down
clips.add("pushup", { loop: true, period: 24, tracks: { ...both("shoulderPitch", K([[0, 75], [12, 100, "sine"], [24, 75, "sine"]])), ...both("shoulderRoll", K([[0, 16]])), rootY: K([[0, 0], [12, -0.6, "sine"], [24, 0, "sine"]])} });
// lifting two people high with both hands (attach them to the hands with `attach`)
clips.add("liftBoth", { tracks: { ...both("shoulderPitch", K([[0, 60], [5, 175, "snap"]])), ...both("shoulderRoll", K([[0, 20], [5, 34, "snap"]])), torsoPitch: K([[0, 10], [5, -8, "snap"]]), headPitch: K([[0, 0], [5, -18]]) } });
// both arms flung forward and down: throwing what they held
clips.add("throwBoth", { tracks: { ...both("shoulderPitch", K([[0, 175], [5, 70, "snap"], [14, 40, "smooth"]])), ...both("shoulderRoll", K([[0, 34], [5, 45, "snap"], [14, 20]])), torsoPitch: K([[0, -8], [5, 18, "snap"], [14, 5, "smooth"]]) } });
// standing tall, chin up, fists at the sides (the hero entrance)
clips.add("heroStand", { tracks: { ...both("shoulderRoll", K([[0, 0], [5, 12, "smooth"]])), headPitch: K([[0, 0], [5, -8, "smooth"]]), "L.hipPitch": K([[0, 0], [5, 6]]), "R.hipPitch": K([[0, 0], [5, -6]]) } });
// a hand cupped to the mouth / whispering to a neighbour
clips.add("whisper", { tracks: { "R.shoulderPitch": K([[0, 0], [5, 150, "smooth"]]), "R.shoulderRoll": K([[0, 0], [5, -40, "smooth"]]), headYaw: K([[0, 0], [5, 25, "smooth"]]), torsoPitch: K([[0, 0], [5, 8]]) } });
// scared: arms up in front, leaning away
clips.add("cower", { tracks: { ...both("shoulderPitch", K([[0, 0], [3, 120, "snap"]])), ...both("shoulderRoll", K([[0, 0], [3, -28, "snap"]])), torsoPitch: K([[0, 0], [3, -12, "snap"]]), headPitch: K([[0, 0], [3, 12]]) } });
// stumbling forward after a push
clips.add("stumble", { tracks: { torsoPitch: K([[0, 0], [3, 38, "snap"], [14, 20, "smooth"]]), ...both("shoulderPitch", K([[0, 0], [3, 100, "snap"], [14, 80]])), ...both("shoulderRoll", K([[0, 0], [3, 30, "snap"]])), "L.hipPitch": K([[0, 0], [4, 40, "snap"], [14, 10]]), "R.hipPitch": K([[0, 0], [4, -20, "snap"], [14, 0]]) } });
// writing on a desk with the right hand
clips.add("scribble", { loop: true, period: 14, tracks: { "R.shoulderPitch": K([[0, 55], [4, 62, "sine"], [7, 55, "sine"], [10, 62, "sine"], [14, 55, "sine"]]), "R.shoulderRoll": K([[0, -10], [7, -2, "sine"], [14, -10, "sine"]]), torsoPitch: K([[0, 18]]), headPitch: K([[0, 25]]) } });
// a beckoning "come here"
clips.add("beckon", { loop: true, period: 16, tracks: { "R.shoulderPitch": K([[0, 70], [8, 105, "sine"], [16, 70, "sine"]]), "R.shoulderRoll": K([[0, -15]]) } });
// ---- "Triple Zero"
// stirring a pot with the right hand: the arm forward and down, circling
clips.add("stir", { loop: true, period: 20, tracks: { "R.shoulderPitch": K([[0, 52], [5, 60, "sine"], [10, 52, "sine"], [15, 44, "sine"], [20, 52, "sine"]]), "R.shoulderRoll": K([[0, -14], [5, -6, "sine"], [10, 2, "sine"], [15, -6, "sine"], [20, -14, "sine"]]), "L.shoulderPitch": K([[0, 20]]), torsoPitch: K([[0, 6]]) } });
// both hands to the collar at the neck, held, then flung wide apart: ripping it off
clips.add("collarRip", { tracks: { ...both("shoulderPitch", K([[0, 0], [5, 150, "smooth"], [14, 150], [16, 120, "snap"], [22, 100, "smooth"]])), ...both("shoulderRoll", K([[0, 0], [5, -52, "smooth"], [14, -54], [16, 70, "snap"], [22, 64, "smooth"]])), headPitch: K([[0, 0], [5, -10], [16, -22, "snap"], [24, -14, "smooth"]]), torsoPitch: K([[0, 0], [14, 4], [16, -10, "snap"], [24, -6, "smooth"]]) } });
// both hands to the collar and a click: putting it back on (no fling)
clips.add("collarOn", { tracks: { ...both("shoulderPitch", K([[0, 0], [6, 150, "smooth"], [16, 150], [24, 0, "smooth"]])), ...both("shoulderRoll", K([[0, 0], [6, -52, "smooth"], [16, -54], [24, 0, "smooth"]])), headPitch: K([[0, 0], [6, -12], [24, 0, "smooth"]]) } });
// an underhand toss with the right hand
clips.add("toss", { tracks: { "R.shoulderPitch": K([[0, 10], [5, -25, "smooth"], [9, 110, "snap"], [20, 70, "smooth"]]), torsoPitch: K([[0, 0], [5, 8], [9, -6, "snap"], [20, 0, "smooth"]]) } });
// an overhead smash with the right hand: wind up, then down hard
clips.add("smash", { tracks: { "R.shoulderPitch": K([[0, 40], [6, 175, "smooth"], [8, 180], [11, 60, "snap"], [22, 50, "smooth"]]), "L.shoulderPitch": K([[0, 20], [6, 60], [11, 30, "snap"]]), torsoPitch: K([[0, 0], [6, -10, "smooth"], [11, 24, "snap"], [22, 14, "smooth"]]), headPitch: K([[0, 0], [11, 10, "snap"]]) } });
// catching something with the right hand up, then pulling it in
clips.add("catchHigh", { tracks: { "R.shoulderPitch": K([[0, 20], [3, 150, "snap"], [8, 140], [16, 95, "smooth"]]), "R.shoulderRoll": K([[0, 0], [3, 12, "snap"], [16, -10, "smooth"]]), headPitch: K([[0, 0], [3, -18, "snap"], [16, -4, "smooth"]]) } });
// arms pinned to the sides and straining (wrapped in chains)
clips.add("pinned", { loop: true, period: 8, tracks: { ...both("shoulderPitch", K([[0, 4]])), ...both("shoulderRoll", K([[0, 6], [4, 12, "sine"], [8, 6, "sine"]])), torsoPitch: K([[0, -4], [2, 2, "sine"], [4, -4, "sine"], [6, 1, "sine"], [8, -4, "sine"]]), headPitch: K([[0, -8], [4, -14, "sine"], [8, -8, "sine"]]) } });
// a punch with the whole body behind it
clips.add("bigPunch", { tracks: { "R.shoulderPitch": K([[0, 30], [5, 40, "smooth"], [7, 95, "snap"], [16, 90], [24, 30, "smooth"]]), "R.shoulderRoll": K([[0, -10], [5, 20], [7, -4, "snap"]]), "L.shoulderPitch": K([[0, 60], [7, 20, "snap"]]), torsoPitch: K([[0, 0], [5, -8, "smooth"], [7, 18, "snap"], [20, 6, "smooth"]]), "L.hipPitch": K([[0, 0], [7, 24, "snap"]]), "R.hipPitch": K([[0, 0], [7, -18, "snap"]]) } });
// a baby's happy wiggle: arms bouncing up and down
clips.add("babyWiggle", { loop: true, period: 12, tracks: { ...both("shoulderPitch", K([[0, 70], [6, 120, "sine"], [12, 70, "sine"]])), ...both("shoulderRoll", K([[0, 30]])), headYaw: K([[0, -8], [6, 8, "sine"], [12, -8, "sine"]]) } });
// pointing straight ahead with the right hand, held
clips.add("pointAt", { tracks: { "R.shoulderPitch": K([[0, 0], [4, 92, "snap"]]), "R.shoulderRoll": K([[0, 0], [4, -4, "snap"]]), headPitch: K([[0, 0], [4, -4]]) } });
// arms out at the sides, rising: power flowing out (the baby levitating, the hero transforming)
clips.add("powerUp", { tracks: { ...both("shoulderPitch", K([[0, 0], [10, 40, "smooth"]])), ...both("shoulderRoll", K([[0, 0], [10, 55, "smooth"]])), headPitch: K([[0, 0], [10, -10, "smooth"]]) } });
// waving a ladle about while talking, goofy
clips.add("goofyWave", { loop: true, period: 18, tracks: { "R.shoulderPitch": K([[0, 100], [9, 140, "sine"], [18, 100, "sine"]]), "R.shoulderRoll": K([[0, 10], [9, 40, "sine"], [18, 10, "sine"]]), "L.shoulderRoll": K([[0, 20], [9, 34, "sine"], [18, 20, "sine"]]), headYaw: K([[0, -10], [9, 10, "sine"], [18, -10, "sine"]]), torsoPitch: K([[0, 0], [9, 4, "sine"], [18, 0, "sine"]]) } });
// shrugging with an awkward grin, a hand rubbing the back of the head
clips.add("sheepish", { tracks: { "R.shoulderPitch": K([[0, 0], [6, 196, "smooth"]]), "R.shoulderRoll": K([[0, 0], [6, -34, "smooth"]]), "L.shoulderRoll": K([[0, 0], [6, 18, "smooth"]]), headPitch: K([[0, 0], [6, 6, "smooth"]]), headYaw: K([[0, 0], [6, 8, "smooth"]]) } });
// ---- "Everybody Falls"
// eyes on a phone held in the right hand at chest height (layer it over walk or runLeaning: it overrides the right arm and head)
clips.add("phoneLook", { tracks: { "R.shoulderPitch": K([[0, 70]]), "R.shoulderRoll": K([[0, 0]]), "R.shoulderYaw": K([[0, 32]]), headPitch: K([[0, 26]]) } });
// both hands on the phone, thumbs scrolling, head bowed (standing or sitting)
clips.add("phoneTwo", { loop: true, period: 24, tracks: { ...both("shoulderPitch", K([[0, 60]])), ...both("shoulderRoll", K([[0, 0]])), "L.shoulderYaw": K([[0, 30]]), "R.shoulderYaw": K([[0, 30], [6, 34, "sine"], [12, 30, "sine"]]), headPitch: K([[0, 28]]) } });
// a notification: the phone jerks up to the face
clips.add("phoneJolt", { tracks: { "R.shoulderPitch": K([[0, 70], [3, 104, "snap"], [10, 98]]), "R.shoulderRoll": K([[0, 0]]), "R.shoulderYaw": K([[0, 30], [3, 26]]), headPitch: K([[0, 24], [3, 6, "snap"]]) } });
// sitting, phone in the left hand, the right hand's spoon swings up and misses the mouth (overshoots to the forehead)
clips.add("eatPhone", { loop: true, period: 34, tracks: { ...both("hipPitch", K([[0, 90]])), "L.shoulderPitch": K([[0, 66]]), "L.shoulderRoll": K([[0, 0]]), "L.shoulderYaw": K([[0, 32]]), headPitch: K([[0, 24]]),
  "R.shoulderPitch": K([[0, 52], [12, 150, "smooth"], [18, 152], [30, 52, "smooth"], [34, 52]]), "R.shoulderRoll": K([[0, 0]]), "R.shoulderYaw": K([[0, 6], [12, 26, "smooth"], [30, 6, "smooth"]]) } });
// the same, mirrored: phone in the right hand, the spoon in the left (so a camera on the right sees the face past the phone)
clips.add("eatPhoneL", { loop: true, period: 34, tracks: { ...both("hipPitch", K([[0, 90]])), "R.shoulderPitch": K([[0, 66]]), "R.shoulderRoll": K([[0, 0]]), "R.shoulderYaw": K([[0, 32]]), headPitch: K([[0, 24]]),
  "L.shoulderPitch": K([[0, 52], [12, 150, "smooth"], [18, 152], [30, 52, "smooth"], [34, 52]]), "L.shoulderRoll": K([[0, 0]]), "L.shoulderYaw": K([[0, 6], [12, 26, "smooth"], [30, 6, "smooth"]]) } });
// the chair goes over backwards: legs kick up, arms fly up and out (use rot / air for the body)
clips.add("tipBack", { tracks: { ...both("hipPitch", K([[0, 90], [6, 135, "snap"], [16, 120]])), ...both("shoulderPitch", K([[0, 60], [5, 165, "snap"], [16, 150]])), ...both("shoulderRoll", K([[0, -10], [5, 45, "snap"]])), headPitch: K([[0, 20], [5, -25, "snap"]]) } });
// stepping on soap: the feet shoot forward, the arms windmill (use rot for the fall)
clips.add("slipUp", { tracks: { "L.hipPitch": K([[0, 0], [4, 95, "snap"], [14, 70]]), "R.hipPitch": K([[0, 0], [4, 70, "snap"], [14, 55]]), ...both("shoulderRoll", K([[0, 10], [4, 60, "snap"]])),
  "L.shoulderPitch": K([[0, 30], [3, 170, "snap"], [7, 120, "sine"], [11, 170, "sine"], [16, 150]]), "R.shoulderPitch": K([[0, 30], [3, 120, "snap"], [7, 170, "sine"], [11, 120, "sine"], [16, 150]]), headPitch: K([[0, 10], [4, -30, "snap"]]) } });
// two players collide: thrown back, arms up (then tumble with rot / air)
clips.add("bumpBack", { tracks: { torsoPitch: K([[0, 0], [2, -24, "snap"], [10, -14]]), headPitch: K([[0, 20], [2, -30, "snap"], [10, -10]]), ...both("shoulderPitch", K([[0, 60], [2, 150, "snap"], [12, 170]])), ...both("shoulderRoll", K([[0, 0], [2, 50, "snap"]])), "L.hipPitch": K([[0, 0], [3, 50, "snap"], [12, 30]]), "R.hipPitch": K([[0, 0], [3, 15, "snap"]]) } });
// a calm thumbs-up (give the right hand the "thumb" prop)
clips.add("thumbsUp", { tracks: { "R.shoulderPitch": K([[0, 0], [7, 80, "backOut"], [10, 76]]), "R.shoulderRoll": K([[0, 0]]), "R.shoulderYaw": K([[0, 0], [7, 18, "smooth"]]), headPitch: K([[0, 0], [7, -4, "smooth"]]), headYaw: K([[0, 0], [7, 6, "smooth"]]) } });
// hands empty, a little shrug with the palms up
clips.add("emptyHands", { tracks: { ...both("shoulderPitch", K([[0, 0], [6, 38, "backOut"], [9, 35]])), ...both("shoulderRoll", K([[0, 0], [6, 32, "backOut"]])), headYaw: K([[0, 0], [8, -8, "smooth"]]) } });
// getting up off the ground: push up on the hands, knees bend, then stand (pair with rot keys from -90 to 0 over ~24 frames)
clips.add("getUp", { tracks: { ...both("shoulderPitch", K([[0, 160], [6, 80, "smooth"], [16, 40, "smooth"], [26, 10, "smooth"]])), ...both("shoulderRoll", K([[0, 40], [10, 20, "smooth"], [26, 6, "smooth"]])),
  ...both("hipPitch", K([[0, 0], [8, 70, "smooth"], [18, 40, "smooth"], [26, 0, "smooth"]])), headPitch: K([[0, -20], [10, 10, "smooth"], [26, 0, "smooth"]]) } });
// standing up straight and turning the head slowly from side to side: looking round
clips.add("lookAround", { loop: true, period: 70, tracks: { headYaw: K([[0, -28], [35, 28, "sine"], [70, -28, "sine"]]), headPitch: K([[0, -4]]) } });
// pocketing the phone: the right arm comes down to the hip and stays there
clips.add("pocket", { tracks: { "R.shoulderPitch": K([[0, 70], [8, -6, "smooth"], [12, 0]]), "R.shoulderRoll": K([[0, 0], [8, 6, "smooth"]]), "R.shoulderYaw": K([[0, 30], [8, 0, "smooth"]]), headPitch: K([[0, 24], [8, 0, "smooth"]]) } });
// rubbing a sore head with the left hand
clips.add("rubHead", { loop: true, period: 16, tracks: { "L.shoulderPitch": K([[0, 160]]), "L.shoulderRoll": K([[0, -30], [8, -42, "sine"], [16, -30, "sine"]]), headPitch: K([[0, 6]]), headYaw: K([[0, 0], [8, 6, "sine"], [16, 0, "sine"]]) } });
