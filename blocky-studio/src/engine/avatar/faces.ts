// Flat hand-drawn face decals. Coordinates are (u, v) in the head's front bounding square (0..1, origin top-left),
// measured on the reference: eye centres (0.33, 0.44) / (0.67, 0.44), eye radius 0.115, mouth centre (0.5, 0.85),
// line width 0.022. A face is a combination of eyes + brows + mouth; expressions are named combinations.
export type Eyes = "open" | "closedWavy" | "arcs" | "hollow" | "halfLid" | "chevron" | "dots" | "lines" | "x" | "empty" | "squeeze" | "anime" | "animeWide" | "animeNarrow";
export type Brows = "none" | "angry" | "worried" | "oneArch" | "flat";
export type Mouth = "smallD" | "bigD" | "frown" | "dash" | "smirk" | "grit" | "teethGrid" | "zigzag" | "smileU" | "wideU" | "o" | "scream" | "wavy" | "tiny" | "tinyOpen";
export type FaceSpec = { eyes: Eyes; brows?: Brows; mouth: Mouth; look?: [number, number]; cheeks?: boolean; tears?: boolean; bruise?: boolean; cut?: boolean; blush?: boolean; sweat?: boolean; vein?: boolean; sparkle?: boolean; smear?: boolean };
/** per-frame changes laid over an expression: a talking mouth, a blink, where the eyes look */
export type FaceOpts = { mouth?: Mouth; blink?: boolean; look?: [number, number] };
const LOCKED_MOUTHS: Mouth[] = ["scream", "grit", "teethGrid", "zigzag"]; // too specific to be replaced by a talking mouth
const BLINKABLE: Eyes[] = ["open", "halfLid", "hollow", "dots", "anime", "animeWide", "animeNarrow"];
export const faceKey = (name: string, o?: FaceOpts) => name + (o?.mouth ?? "") + (o?.blink ? "b" : "") + (o?.look ? o.look.join(",") : "");

export const EXPRESSIONS: Record<string, FaceSpec> = {
  neutralTalk: { eyes: "open", mouth: "smallD" }, // E01
  laugh: { eyes: "closedWavy", mouth: "bigD" }, // E02
  bigHappy: { eyes: "open", mouth: "bigD" }, // E03
  angryTalk: { eyes: "open", brows: "angry", mouth: "smallD" }, // E04
  angryFrown: { eyes: "open", brows: "angry", mouth: "frown" }, // E05
  smug: { eyes: "halfLid", brows: "oneArch", mouth: "smirk" }, // E06
  hollowShock: { eyes: "hollow", brows: "worried", mouth: "o" }, // E07
  deadpan: { eyes: "lines", mouth: "wavy" }, // E08
  blank: { eyes: "open", mouth: "dash" }, // E09
  worried: { eyes: "open", brows: "worried", mouth: "frown", look: [0.03, 0] }, // E10
  disgust: { eyes: "chevron", mouth: "o", cheeks: true }, // E11
  scream: { eyes: "open", mouth: "scream" }, // E12
  nervous: { eyes: "open", brows: "worried", mouth: "zigzag" }, // E13
  grittedAngry: { eyes: "open", brows: "angry", mouth: "teethGrid" }, // E14
  happyArcs: { eyes: "arcs", mouth: "smileU" }, // E15
  dotSmile: { eyes: "dots", mouth: "wideU" }, // E16
  eyesClosedTalk: { eyes: "lines", mouth: "smallD" },
  mouthSmall: { eyes: "open", mouth: "o" },
  // ---- "Rocky" and "The Last Train"
  cry: { eyes: "open", brows: "worried", mouth: "frown", tears: true, look: [0, 0.03] },
  sob: { eyes: "squeeze", brows: "worried", mouth: "wavy", tears: true },
  sadDown: { eyes: "open", brows: "worried", mouth: "frown", look: [0, 0.045] },
  furious: { eyes: "open", brows: "angry", mouth: "grit" },
  determined: { eyes: "open", brows: "angry", mouth: "dash" },
  ko: { eyes: "x", mouth: "o", bruise: true },
  pain: { eyes: "squeeze", brows: "worried", mouth: "grit", bruise: true },
  evilGrin: { eyes: "halfLid", brows: "angry", mouth: "bigD" },
  mockLaugh: { eyes: "closedWavy", brows: "angry", mouth: "bigD" },
  coolSmirk: { eyes: "halfLid", mouth: "smirk" },
  shocked: { eyes: "hollow", mouth: "o" },
  lifeless: { eyes: "empty", mouth: "dash" },
  creepyGrin: { eyes: "open", brows: "angry", mouth: "teethGrid" },
  // anime faces: almond eyes with a coloured iris (the character's `iris`), thin brows, a small mouth
  aCalm: { eyes: "anime", brows: "flat", mouth: "tiny" },
  aTalk: { eyes: "anime", brows: "flat", mouth: "tinyOpen" },
  aSmile: { eyes: "anime", brows: "flat", mouth: "smileU" },
  aGlare: { eyes: "anime", brows: "angry", mouth: "tiny" },
  aAngry: { eyes: "anime", brows: "angry", mouth: "tinyOpen" },
  aFierce: { eyes: "anime", brows: "angry", mouth: "grit" },
  aShock: { eyes: "animeWide", brows: "worried", mouth: "tinyOpen" },
  aFear: { eyes: "animeWide", brows: "worried", mouth: "grit" },
  aSad: { eyes: "anime", brows: "worried", mouth: "tiny", look: [0, 0.03] },
  aCry: { eyes: "anime", brows: "worried", mouth: "tiny", tears: true, look: [0, 0.03] },
  aPain: { eyes: "squeeze", brows: "worried", mouth: "grit" },
  aSmirk: { eyes: "animeNarrow", brows: "oneArch", mouth: "smirk" },
  aCold: { eyes: "animeNarrow", brows: "flat", mouth: "tiny" },
  aMock: { eyes: "animeNarrow", brows: "angry", mouth: "bigD" },
  aLaugh: { eyes: "closedWavy", brows: "flat", mouth: "bigD" },
  aClosed: { eyes: "lines", brows: "flat", mouth: "tiny" },
  // after a beating: a bruise on one cheek and a thin cut by the brow
  aHurt: { eyes: "anime", brows: "angry", mouth: "grit", bruise: true, cut: true },
  aHurtPain: { eyes: "squeeze", brows: "worried", mouth: "grit", bruise: true, cut: true },
  aHurtShock: { eyes: "animeWide", brows: "worried", mouth: "tinyOpen", bruise: true, cut: true },
  aHurtCold: { eyes: "animeNarrow", brows: "flat", mouth: "tiny", bruise: true, cut: true },
  // "Triple Zero": the user's expression sheet (happy arcs, blush lines, sweat drops, anger marks, deadpan, sparkly eyes)
  aHappy: { eyes: "arcs", brows: "flat", mouth: "smileU", blush: true },
  aGoofy: { eyes: "arcs", brows: "worried", mouth: "bigD", blush: true, sweat: true },
  aGrin: { eyes: "anime", brows: "flat", mouth: "smileU" },
  aDeadpan: { eyes: "halfLid", brows: "flat", mouth: "dash" },
  aConfused: { eyes: "anime", brows: "oneArch", mouth: "wavy", sweat: true },
  aRage: { eyes: "animeNarrow", brows: "angry", mouth: "grit", vein: true },
  aCute: { eyes: "anime", brows: "flat", mouth: "smileU", blush: true, sparkle: true },
  aSparkle: { eyes: "animeWide", brows: "flat", mouth: "tinyOpen", sparkle: true, blush: true },
  aTriumph: { eyes: "arcs", brows: "flat", mouth: "bigD", blush: true },
  aNervous: { eyes: "anime", brows: "worried", mouth: "tiny", sweat: true },
  aEvil: { eyes: "animeNarrow", brows: "angry", mouth: "smirk", vein: true },
  aIrritated: { eyes: "animeNarrow", brows: "angry", mouth: "dash", vein: true },
  aWorry: { eyes: "anime", brows: "worried", mouth: "tinyOpen", sweat: true },
  aFrozen: { eyes: "animeWide", brows: "worried", mouth: "o" },
  // "Unseen": a face in a dirty glass, smeared until no feature is clear
  aSmudge: { eyes: "anime", brows: "flat", mouth: "tiny", smear: true },
  aEmpty: { eyes: "anime", brows: "worried", mouth: "tiny", look: [0, 0.01] },
};

let INK = "#0b0b0b";
let PUPIL = "#0b0b0b";
let IRIS = "#4a6fb0";

/** draw a face on a square canvas of side S (transparent background) */
export const drawFace = (g: CanvasRenderingContext2D, S: number, base: FaceSpec, opts: FaceOpts = {}, ink = "#0b0b0b", iris = "#4a6fb0") => {
  INK = ink; IRIS = iris;
  // on a dark face the lines are light, but pupils inside white eyes stay dark
  const lum = parseInt(ink.slice(1, 3), 16) + parseInt(ink.slice(3, 5), 16) + parseInt(ink.slice(5, 7), 16);
  PUPIL = lum > 380 ? "#0b0b0b" : ink;
  const spec: FaceSpec = { ...base };
  if (opts.mouth && !LOCKED_MOUTHS.includes(spec.mouth)) {
    // a small anime mouth talks with small shapes
    const small = base.mouth === "tiny" || base.mouth === "tinyOpen" || base.eyes.startsWith("anime");
    spec.mouth = small ? (opts.mouth === "bigD" || opts.mouth === "smallD" || opts.mouth === "o" ? "tinyOpen" : "tiny") : opts.mouth;
  }
  if (opts.blink && BLINKABLE.includes(spec.eyes)) spec.eyes = "lines";
  if (opts.look) spec.look = opts.look;
  const P = (u: number) => u * S;
  // soft depth under the drawing: blush on the cheeks and a small nose shadow (round 3: faces read flat without them)
  for (const cx of [0.2, 0.8]) { const bl = g.createRadialGradient(P(cx), P(0.68), 0, P(cx), P(0.68), P(0.12)); bl.addColorStop(0, "rgba(232,96,96,0.14)"); bl.addColorStop(1, "rgba(232,96,96,0)"); g.fillStyle = bl; g.fillRect(P(cx - 0.13), P(0.55), P(0.26), P(0.26)); }
  const lw = 0.03 * S; // bolder than the 0.022 first measured: thin lines vanished in medium and wide shots
  g.lineCap = "round"; g.lineJoin = "round"; g.lineWidth = lw; g.strokeStyle = INK; g.fillStyle = INK;
  const ex = [0.37, 0.63], ey = 0.46, er0 = 0.09;
  const [lx, ly] = spec.look ?? [0, 0];
  const line = (pts: [number, number][]) => { g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(P(x), P(y)) : g.moveTo(P(x), P(y)))); g.stroke(); };

  ex.forEach((cx, i) => {
    const side = i === 0 ? -1 : 1; // -1 = viewer's left eye
    switch (spec.eyes) {
      case "open": // the user's characters: solid upright oval eyes with a small shine, no white (lesson 1)
        g.fillStyle = INK; g.beginPath(); g.ellipse(P(cx + lx * 0.6), P(ey + ly * 0.6), P(0.045), P(0.075), 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = INK === PUPIL ? "#fff" : PUPIL; g.beginPath(); g.arc(P(cx + lx * 0.6 - 0.013), P(ey + ly * 0.6 - 0.03), P(0.014), 0, Math.PI * 2); g.fill(); g.fillStyle = INK;
        break;
      case "hollow": // wide-eyed shock: white eyes with a ring and a small pupil (a big black disc read as a bandit mask)
        g.fillStyle = "#fff"; g.beginPath(); g.ellipse(P(cx), P(ey - 0.01), P(0.072), P(0.095), 0, 0, Math.PI * 2); g.fill(); g.stroke();
        g.fillStyle = PUPIL; g.beginPath(); g.arc(P(cx + lx * 0.4), P(ey + ly * 0.4), P(0.026), 0, Math.PI * 2); g.fill(); g.fillStyle = INK;
        break;
      case "halfLid":
        g.fillStyle = INK; g.beginPath(); g.ellipse(P(cx + lx * 0.6), P(ey + 0.02), P(0.05), P(0.045), 0, 0, Math.PI); g.closePath(); g.fill();
        line([[cx - 0.07, ey + 0.01], [cx + 0.07, ey + 0.01]]);
        break;
      case "closedWavy":
        g.beginPath(); g.moveTo(P(cx - 0.1), P(ey)); g.quadraticCurveTo(P(cx - 0.04), P(ey - 0.05), P(cx), P(ey - 0.015));
        g.quadraticCurveTo(P(cx + 0.05), P(ey + 0.02), P(cx + 0.1), P(ey + 0.02 * -side)); g.stroke();
        break;
      case "lines":
        g.beginPath(); g.moveTo(P(cx - 0.08), P(ey)); g.quadraticCurveTo(P(cx), P(ey + 0.012), P(cx + 0.08), P(ey - 0.004)); g.stroke();
        break;
      case "arcs":
        g.beginPath(); g.moveTo(P(cx - 0.1), P(ey + 0.03)); g.quadraticCurveTo(P(cx), P(ey - 0.1), P(cx + 0.1), P(ey + 0.03)); g.stroke();
        break;
      case "chevron": // viewer's left eye is "<", right eye is ">"  (points outward)
        g.strokeStyle = "#3a1f14";
        line([[cx - side * 0.08, ey - 0.07], [cx + side * 0.09, ey], [cx - side * 0.08, ey + 0.07]]);
        g.strokeStyle = INK;
        break;
      case "x": // knocked out
        line([[cx - 0.06, ey - 0.06], [cx + 0.06, ey + 0.06]]); line([[cx - 0.06, ey + 0.06], [cx + 0.06, ey - 0.06]]);
        break;
      case "squeeze": // eyes screwed shut: > <
        line([[cx - side * 0.07, ey - 0.05], [cx + side * 0.05, ey], [cx - side * 0.07, ey + 0.05]]);
        break;
      case "empty": // no life in them: pale, no pupil, a dark ring
        g.fillStyle = "#e8eef0"; g.beginPath(); g.ellipse(P(cx), P(ey), P(0.06), P(0.08), 0, 0, Math.PI * 2); g.fill(); g.stroke(); g.fillStyle = INK;
        break;
      case "anime": case "animeWide": case "animeNarrow": {
        // big almond eye: a heavy upper lid that flicks out at the outer corner, a white, a tall coloured iris with a dark pupil and two shines
        const wide = spec.eyes === "animeWide", narrow = spec.eyes === "animeNarrow";
        const ex0 = ey + 0.015, ox = cx + side * 0.104, ix = cx - side * 0.084;   // outer and inner corners
        const top = ex0 - (wide ? 0.105 : narrow ? 0.03 : 0.082), bot = ex0 + (wide ? 0.08 : narrow ? 0.045 : 0.062);
        const lid = () => { g.beginPath(); g.moveTo(P(ix), P(ex0 + 0.008)); g.bezierCurveTo(P(ix + side * 0.008), P(top - 0.012), P(ox - side * 0.05), P(top - 0.018), P(ox), P(ex0 - (narrow ? 0.014 : 0.024))); };
        g.save();
        lid(); g.bezierCurveTo(P(ox - side * 0.006), P(bot + 0.004), P(ix + side * 0.04), P(bot + 0.01), P(ix), P(ex0 + 0.008)); g.closePath();
        g.fillStyle = "#fbfbfd"; g.fill(); g.clip();
        const icx = cx + side * 0.006 + lx * 0.6, icy = ex0 + (narrow ? 0.012 : 0.0) + ly * 0.6, irx = wide ? 0.042 : 0.056, iry = wide ? 0.052 : 0.074;
        const gr = g.createLinearGradient(0, P(icy - iry), 0, P(icy + iry)); gr.addColorStop(0, "#050508"); gr.addColorStop(0.4, IRIS); gr.addColorStop(1, IRIS);
        g.fillStyle = gr; g.beginPath(); g.ellipse(P(icx), P(icy), P(irx), P(iry), 0, 0, Math.PI * 2); g.fill();
        const lo = g.createRadialGradient(P(icx), P(icy + iry * 0.55), 0, P(icx), P(icy + iry * 0.55), P(irx)); lo.addColorStop(0, "rgba(255,255,255,0.45)"); lo.addColorStop(1, "rgba(255,255,255,0)");
        g.fillStyle = lo; g.beginPath(); g.ellipse(P(icx), P(icy), P(irx), P(iry), 0, 0, Math.PI * 2); g.fill();           // the lit lower half of the iris
        g.fillStyle = "rgba(0,0,0,0.8)"; g.beginPath(); g.ellipse(P(icx), P(icy + 0.004), P(irx * 0.42), P(iry * 0.48), 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(P(cx - 0.13), P(top - 0.04), P(0.26), P(0.05)); // the lid's shadow on the eye
        g.fillStyle = "#fff"; g.beginPath(); g.ellipse(P(icx - side * 0.018), P(icy - iry * 0.42), P(wide ? 0.013 : 0.018), P(wide ? 0.016 : 0.022), 0, 0, Math.PI * 2); g.fill();
        g.beginPath(); g.arc(P(icx + side * 0.016), P(icy + iry * 0.45), P(0.008), 0, Math.PI * 2); g.fill();
        g.restore();
        g.lineWidth = lw * 1.55; g.strokeStyle = INK; lid(); g.stroke();                       // the heavy upper lid
        g.beginPath(); g.moveTo(P(ox - side * 0.012), P(ex0 - 0.02)); g.lineTo(P(ox + side * 0.03), P(ex0 - 0.046)); g.stroke(); // its flick
        g.lineWidth = lw * 0.5; g.beginPath(); g.moveTo(P(ox - side * 0.004), P(ex0 + 0.004)); g.quadraticCurveTo(P(cx + side * 0.06), P(bot + 0.012), P(cx - side * 0.02), P(bot + 0.012)); g.stroke(); // lower lid, outer half
        g.lineWidth = lw; g.fillStyle = INK;
        break;
      }
      case "dots":
        g.beginPath(); g.ellipse(P(cx), P(ey), P(0.034), P(0.052), 0, 0, Math.PI * 2); g.fill();
        g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx - 0.01), P(ey - 0.02), P(0.011), 0, Math.PI * 2); g.fill(); g.fillStyle = INK;
        break;
    }
    g.lineWidth = lw * 1.35;
    const er = spec.eyes.startsWith("anime") ? er0 + 0.045 : er0; // anime eyes are taller: their brows sit higher
    switch (spec.brows) {
      case "angry": line([[cx + side * 0.12, ey - er - 0.07], [cx - side * 0.09, ey - er + 0.035]]); break;
      case "flat": g.lineWidth = lw * 0.9; line([[cx - side * 0.07, ey - er - 0.035], [cx + side * 0.09, ey - er - 0.05]]); break;
      case "worried": line([[cx + side * 0.11, ey - er - 0.005], [cx - side * 0.07, ey - er - 0.07]]); break;
      case "oneArch":
        if (i === 1) { g.beginPath(); g.moveTo(P(cx - 0.09), P(ey - er - 0.05)); g.quadraticCurveTo(P(cx), P(ey - er - 0.13), P(cx + 0.09), P(ey - er - 0.06)); g.stroke(); }
        break;
    }
    g.lineWidth = lw;
  });

  const mx = 0.5, my = 0.85;
  const openD = (w: number, h: number) => {
    g.fillStyle = "#5a1420"; g.beginPath(); g.moveTo(P(mx - w / 2), P(my - h / 2)); // dark red inside: a black one read as a beard
    g.lineTo(P(mx + w / 2), P(my - h / 2));
    g.quadraticCurveTo(P(mx + w / 2), P(my + h * 0.75), P(mx), P(my + h * 0.62));
    g.quadraticCurveTo(P(mx - w / 2), P(my + h * 0.75), P(mx - w / 2), P(my - h / 2)); g.closePath(); g.fill(); g.stroke();
    g.save(); g.clip();
    g.fillStyle = "#fff"; g.fillRect(P(mx - w / 2), P(my - h / 2), P(w), P(h * 0.26));
    g.fillStyle = "#e88aa0"; g.beginPath(); g.ellipse(P(mx), P(my + h * 0.62), P(w * 0.3), P(h * 0.3), 0, 0, Math.PI * 2); g.fill();
    g.restore(); g.fillStyle = INK; g.lineWidth = 0.022 * S;
    g.beginPath(); g.moveTo(P(mx - w / 2), P(my - h / 2)); g.lineTo(P(mx + w / 2), P(my - h / 2));
    g.quadraticCurveTo(P(mx + w / 2), P(my + h * 0.75), P(mx), P(my + h * 0.62)); g.quadraticCurveTo(P(mx - w / 2), P(my + h * 0.75), P(mx - w / 2), P(my - h / 2)); g.stroke();
    g.lineWidth = 0.03 * S;
  };
  switch (spec.mouth) {
    case "smallD": openD(0.24, 0.14); break;
    case "bigD": openD(0.38, 0.22); break;
    case "frown": g.beginPath(); g.moveTo(P(mx - 0.08), P(my + 0.03)); g.quadraticCurveTo(P(mx), P(my - 0.05), P(mx + 0.08), P(my + 0.03)); g.stroke(); break;
    case "dash": line([[mx - 0.05, my], [mx + 0.05, my]]); break;
    case "tiny": g.lineWidth = 0.024 * S; g.beginPath(); g.moveTo(P(mx - 0.032), P(my + 0.008)); g.quadraticCurveTo(P(mx), P(my - 0.014), P(mx + 0.032), P(my + 0.008)); g.stroke(); g.lineWidth = lw; break;
    case "tinyOpen":
      g.fillStyle = "#5a1420"; g.beginPath(); g.moveTo(P(mx - 0.045), P(my - 0.02)); g.lineTo(P(mx + 0.045), P(my - 0.02)); g.quadraticCurveTo(P(mx + 0.04), P(my + 0.05), P(mx), P(my + 0.05)); g.quadraticCurveTo(P(mx - 0.04), P(my + 0.05), P(mx - 0.045), P(my - 0.02)); g.closePath(); g.fill();
      g.lineWidth = 0.02 * S; g.stroke(); g.lineWidth = lw; g.fillStyle = INK; break;
    case "wavy": g.beginPath(); g.moveTo(P(mx), P(my)); g.quadraticCurveTo(P(mx + 0.03), P(my - 0.02), P(mx + 0.05), P(my)); g.quadraticCurveTo(P(mx + 0.08), P(my + 0.02), P(mx + 0.1), P(my)); g.stroke(); break;
    case "smirk": g.beginPath(); g.moveTo(P(mx - 0.07), P(my + 0.01)); g.quadraticCurveTo(P(mx + 0.02), P(my + 0.04), P(mx + 0.09), P(my - 0.035)); g.stroke(); break;
    case "grit":
      g.fillStyle = "#fff"; g.beginPath(); g.roundRect(P(mx - 0.07), P(my - 0.035), P(0.14), P(0.07), P(0.02)); g.fill(); g.stroke();
      g.beginPath(); g.moveTo(P(mx - 0.06), P(my)); g.quadraticCurveTo(P(mx - 0.02), P(my - 0.015), P(mx + 0.02), P(my + 0.005)); g.quadraticCurveTo(P(mx + 0.045), P(my + 0.012), P(mx + 0.06), P(my)); g.stroke();
      g.fillStyle = INK; break;
    case "teethGrid":
      g.fillStyle = "#fff"; g.beginPath(); g.roundRect(P(mx - 0.1), P(my - 0.05), P(0.2), P(0.1), P(0.025)); g.fill(); g.stroke();
      line([[mx - 0.1, my], [mx + 0.1, my]]);
      for (let k = -1.5; k <= 1.5; k++) line([[mx + k * 0.04, my - 0.05], [mx + k * 0.04, my + 0.05]]);
      g.fillStyle = INK; break;
    case "zigzag": line([[mx - 0.06, my], [mx - 0.03, my - 0.025], [mx, my + 0.015], [mx + 0.03, my - 0.025], [mx + 0.06, my]]); break;
    case "smileU": g.beginPath(); g.moveTo(P(mx - 0.07), P(my - 0.02)); g.quadraticCurveTo(P(mx), P(my + 0.06), P(mx + 0.07), P(my - 0.02)); g.stroke(); break;
    case "wideU": g.beginPath(); g.moveTo(P(mx - 0.12), P(my - 0.03)); g.quadraticCurveTo(P(mx), P(my + 0.09), P(mx + 0.12), P(my - 0.03)); g.stroke(); break;
    case "o": g.beginPath(); g.ellipse(P(mx), P(my), P(0.045), P(0.055), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = "#e88aa0"; g.beginPath(); g.ellipse(P(mx), P(my + 0.02), P(0.025), P(0.022), 0, 0, Math.PI * 2); g.fill(); g.fillStyle = INK; break;
    case "scream": {
      const w = 0.5, h = 0.42, y0 = my - 0.22;
      g.fillStyle = INK; g.beginPath(); g.moveTo(P(mx - w * 0.36), P(y0)); g.lineTo(P(mx + w * 0.36), P(y0));
      g.quadraticCurveTo(P(mx + w * 0.56), P(y0 + h * 0.5), P(mx + w / 2), P(y0 + h)); g.lineTo(P(mx - w / 2), P(y0 + h));
      g.quadraticCurveTo(P(mx - w * 0.56), P(y0 + h * 0.5), P(mx - w * 0.36), P(y0)); g.closePath(); g.fill(); g.stroke();
      g.fillStyle = "#e88aa0"; g.beginPath(); g.ellipse(P(mx), P(y0 + h * 0.86), P(w * 0.24), P(h * 0.16), 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff";
      for (let k = -2; k <= 2; k++) {
        g.fillRect(P(mx + k * 0.062 - 0.026), P(y0 + 0.012), P(0.052), P(0.06));
        g.fillRect(P(mx + k * 0.078 - 0.03), P(y0 + h - 0.062), P(0.06), P(0.05));
      }
      g.fillStyle = INK; break;
    }
  }
  if (spec.tears) { // two wet streaks with drops
    for (const cx of [0.37, 0.63]) {
      const gr = g.createLinearGradient(0, P(0.52), 0, P(0.95)); gr.addColorStop(0, "rgba(120,190,255,0.95)"); gr.addColorStop(1, "rgba(120,190,255,0.25)");
      g.fillStyle = gr; g.beginPath(); g.moveTo(P(cx - 0.018), P(0.53)); g.quadraticCurveTo(P(cx - 0.03), P(0.75), P(cx - 0.012), P(0.93)); g.lineTo(P(cx + 0.012), P(0.93)); g.quadraticCurveTo(P(cx + 0.03), P(0.75), P(cx + 0.018), P(0.53)); g.closePath(); g.fill();
      g.fillStyle = "rgba(150,210,255,0.95)"; g.beginPath(); g.ellipse(P(cx), P(0.66), P(0.022), P(0.03), 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#fff"; g.beginPath(); g.arc(P(cx - 0.007), P(0.655), P(0.007), 0, Math.PI * 2); g.fill();
    }
    g.fillStyle = INK;
  }
  if (spec.bruise) { const b = g.createRadialGradient(P(0.25), P(0.62), 0, P(0.25), P(0.62), P(0.1)); b.addColorStop(0, "rgba(120,60,140,0.55)"); b.addColorStop(1, "rgba(120,60,140,0)"); g.fillStyle = b; g.fillRect(P(0.12), P(0.5), P(0.26), P(0.26)); g.fillStyle = INK; }
  if (spec.cut) { // a short red nick above the right brow with one thin trickle, and a scratch on the left cheek
    g.strokeStyle = "#b8222c"; g.lineCap = "round"; g.lineWidth = P(0.014);
    g.beginPath(); g.moveTo(P(0.64), P(0.2)); g.lineTo(P(0.75), P(0.25)); g.stroke();
    g.lineWidth = P(0.008); g.beginPath(); g.moveTo(P(0.7), P(0.23)); g.quadraticCurveTo(P(0.72), P(0.3), P(0.71), P(0.36)); g.stroke();
    g.lineWidth = P(0.01); g.beginPath(); g.moveTo(P(0.2), P(0.66)); g.lineTo(P(0.29), P(0.7)); g.stroke();
    g.strokeStyle = INK; g.lineCap = "butt";
  }
  if (spec.blush) { // pink hatch lines on both cheeks
    g.save(); g.strokeStyle = "rgba(236,92,120,0.85)"; g.lineWidth = 0.014 * S; g.lineCap = "round";
    for (const cx of [0.24, 0.76]) for (let k = -1; k <= 1; k++) { g.beginPath(); g.moveTo(P(cx + k * 0.035 - 0.012), P(0.68)); g.lineTo(P(cx + k * 0.035 + 0.012), P(0.62)); g.stroke(); }
    g.restore(); g.strokeStyle = INK;
  }
  if (spec.sweat) { // a big blue drop by the temple
    const x = 0.86, y = 0.3; g.save();
    g.fillStyle = "rgba(150,210,255,0.95)"; g.beginPath(); g.moveTo(P(x), P(y - 0.08)); g.quadraticCurveTo(P(x + 0.05), P(y + 0.01), P(x), P(y + 0.03)); g.quadraticCurveTo(P(x - 0.05), P(y + 0.01), P(x), P(y - 0.08)); g.fill();
    g.strokeStyle = "#2a5a9a"; g.lineWidth = 0.008 * S; g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.arc(P(x - 0.012), P(y), P(0.008), 0, Math.PI * 2); g.fill(); g.restore();
  }
  if (spec.vein) { // the red cross-shaped anger mark on the forehead
    const x = 0.8, y = 0.17; g.save(); g.strokeStyle = "#d8202a"; g.lineWidth = 0.022 * S; g.lineCap = "round";
    for (const [a, b] of [[[-1, -1], [-0.3, -0.3]], [[1, -1], [0.3, -0.3]], [[-1, 1], [-0.3, 0.3]], [[1, 1], [0.3, 0.3]]] as const) {
      g.beginPath(); g.moveTo(P(x + a[0] * 0.05), P(y + a[1] * 0.05)); g.quadraticCurveTo(P(x + b[0] * 0.05 + a[0] * 0.02), P(y + b[1] * 0.05 - a[1] * 0.02), P(x + b[0] * 0.03), P(y + b[1] * 0.03)); g.stroke();
    }
    g.restore();
  }
  if (spec.sparkle && spec.eyes.startsWith("anime")) { // four-point stars shining in both eyes
    g.save(); g.fillStyle = "#ffffff";
    for (const cx of [0.37, 0.63]) for (const [dx, dy, r] of [[-0.02, -0.02, 0.03], [0.022, 0.03, 0.016]] as const) {
      const x = P(cx + dx), y = P(0.46 + dy), R = P(r);
      g.beginPath(); g.moveTo(x, y - R); g.quadraticCurveTo(x, y, x + R, y); g.quadraticCurveTo(x, y, x, y + R); g.quadraticCurveTo(x, y, x - R, y); g.quadraticCurveTo(x, y, x, y - R); g.fill();
    }
    g.restore();
  }
  if (spec.cheeks) {
    g.beginPath(); g.arc(P(0.3), P(0.8), P(0.035), Math.PI * 0.6, Math.PI * 1.4); g.stroke();
    g.beginPath(); g.arc(P(0.7), P(0.8), P(0.035), -Math.PI * 0.4, Math.PI * 0.4); g.stroke();
  }
};
