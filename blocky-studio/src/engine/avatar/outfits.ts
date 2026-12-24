// Clothing is flat print on the boxes: canvas textures for the torso front, torso sides/back, sleeves and legs.
import * as THREE from "three";
import { drawFace, EXPRESSIONS, faceKey, type FaceOpts } from "./faces";
import { rng } from "../core/rng";

// ---- cloth detail (lesson 2: the user asked for more detail in the clothes) -------------------------------------
const seedOf = (k: string) => { let h = 7; for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) | 0; return h; };
/** woven cloth: soft light from above, a fine twill, a little speckle */
const fabric = (g: CanvasRenderingContext2D, w: number, h: number, seed: number) => {
  const gr = g.createLinearGradient(0, 0, 0, h);
  gr.addColorStop(0, "rgba(255,255,255,0.08)"); gr.addColorStop(0.55, "rgba(0,0,0,0)"); gr.addColorStop(1, "rgba(0,0,0,0.14)");
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(0,0,0,0.045)"; g.lineWidth = 1;
  for (let i = -h; i < w; i += 3) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + h, h); g.stroke(); }
  const r = rng(seed), n = Math.round((w * h) / 90);
  for (let k = 0; k < n; k++) { g.fillStyle = r() < 0.5 ? "rgba(255,255,255,0.05)" : "rgba(0,0,0,0.06)"; g.fillRect(r() * w, r() * h, 1 + r() * 2, 1 + r() * 2); }
};
/** carved stone for the peg-people: grain, darker pits, a few hairline cracks and a cool shadow toward the bottom */
const stoneGrain = (g: CanvasRenderingContext2D, w: number, h: number, seed: number) => {
  const r = rng(seed), n = Math.round((w * h) / 40);
  for (let k = 0; k < n; k++) { const d = r(); g.fillStyle = d < 0.45 ? "rgba(255,255,255,0.10)" : d < 0.9 ? "rgba(60,70,100,0.09)" : "rgba(40,45,70,0.22)"; const s = 1 + r() * 3; g.fillRect(r() * w, r() * h, s, s); }
  const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, "rgba(255,255,255,0.06)"); gr.addColorStop(1, "rgba(50,60,100,0.16)"); g.fillStyle = gr; g.fillRect(0, 0, w, h);
  g.strokeStyle = "rgba(40,45,80,0.32)"; g.lineWidth = Math.max(1, w / 220); g.lineCap = "round";
  for (let c = 0; c < 2; c++) { let x = r() * w, y = r() * h * 0.6; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 5; k++) { x += (r() - 0.5) * w * 0.12; y += r() * h * 0.08; g.lineTo(x, y); } g.stroke(); }
};
/** a dashed stitch line, in a lighter or darker shade of the cloth */
const stitch = (g: CanvasRenderingContext2D, pts: [number, number][], S: number, color = "rgba(255,255,255,0.32)") => {
  g.save(); g.strokeStyle = color; g.lineWidth = 0.006 * S; g.setLineDash([0.018 * S, 0.012 * S]);
  g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * S, y * S) : g.moveTo(x * S, y * S))); g.stroke(); g.restore();
};
/** soft crease: a dark line with a light line beside it */
const fold = (g: CanvasRenderingContext2D, pts: [number, number][], S: number, a = 0.16) => {
  g.save(); g.lineCap = "round"; g.lineWidth = 0.012 * S;
  for (const [c, dy] of [[`rgba(0,0,0,${a})`, 0], [`rgba(255,255,255,${a * 0.5})`, 0.01]] as const) {
    g.strokeStyle = c; g.beginPath(); pts.forEach(([x, y], i) => (i ? g.lineTo(x * S, (y + dy) * S) : g.moveTo(x * S, (y + dy) * S))); g.stroke();
  }
  g.restore();
};
const button = (g: CanvasRenderingContext2D, u: number, v: number, S: number, c = "rgba(0,0,0,0.45)") => {
  g.fillStyle = c; g.beginPath(); g.arc(u * S, v * S, 0.017 * S, 0, Math.PI * 2); g.fill();
  g.fillStyle = "rgba(255,255,255,0.35)"; g.beginPath(); g.arc((u - 0.005) * S, (v - 0.005) * S, 0.005 * S, 0, Math.PI * 2); g.fill();
};

export type TorsoPrint =
  | { kind: "plain"; color: string }
  | { kind: "varsity"; color: string; strip: string; trim?: string } // open jacket over a tee: strip = tee colour
  | { kind: "stripes"; color: string; color2: string; bands?: number }
  | { kind: "plaid"; color: string; color2: string }
  | { kind: "suit"; color: string; shirt: string; tie: string } // jacket with lapels over a shirt and a tie
  | { kind: "collarShirt"; color: string; inner: string } // shirt with a pointed collar and a dark neck, front seam
  | { kind: "jacket"; color: string; strip: string; collar: string } // open jacket over a tee: dark collar, chest pockets
  | { kind: "coat"; color: string; trim: string } // buttoned, belted coat with a collar and pockets: trim = buttons, belt, seams
  | { kind: "school"; color: string; tie: string; tie2?: string; badge?: string } // uniform shirt: collar, striped tie, pocket badge
  | { kind: "hoodie"; color: string; trim: string; print?: string } // hoodie: kangaroo pocket, drawstrings, chest print
  | { kind: "robe"; color: string; trim: string; sash?: string }    // wrap robe: V collar with trim, sash at the waist
  | { kind: "armor"; color: string; trim: string; crest?: string } // chest plate: ridge, lames, rivets, round crest
  | { kind: "apron"; color: string; apron: string; strap?: string } // work shirt under a bib apron
  | { kind: "baby"; color: string; bib: string }                     // onesie with a round bib
  | { kind: "zip"; color: string; yoke: string; zip?: string };      // zip-up jacket

export type Outfit = {
  torso: TorsoPrint;
  sleeves?: { color: string; length?: number; cuff?: string }; // length 0..1 of the arm covered (default 1); cuff = varsity-style striped cuff colour
  legs: { color: string; length?: number; shoes?: string; shoe?: import("./shoes").ShoeSpec }; // length < 1 = shorts (rest is skin)
};

const cache = new Map<string, THREE.Texture>();
const tex = (key: string, w: number, h: number, draw: (g: CanvasRenderingContext2D) => void) => {
  let t = cache.get(key);
  if (!t) {
    const c = document.createElement("canvas");
    c.width = w; c.height = h;
    draw(c.getContext("2d")!);
    t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    cache.set(key, t);
  }
  return t;
};

const hem = (g: CanvasRenderingContext2D, S: number, trim: string, u0 = 0, u1 = 1) => {
  g.fillStyle = trim;
  g.fillRect(u0 * S, 0.935 * S, (u1 - u0) * S, 0.012 * S);
  g.fillRect(u0 * S, 0.968 * S, (u1 - u0) * S, 0.012 * S);
};

const body = (g: CanvasRenderingContext2D, S: number, p: TorsoPrint) => {
  g.fillStyle = p.color; g.fillRect(0, 0, S, S);
  if (p.kind === "stripes") {
    const n = p.bands ?? 7; g.fillStyle = p.color2;
    for (let i = 0; i < n; i++) g.fillRect(0, ((i * 2 + 1) / (n * 2)) * S, S, S / (n * 2));
  }
  if (p.kind === "plaid") {
    g.fillStyle = p.color2; g.globalAlpha = 0.55;
    for (let i = 0; i < 4; i++) { g.fillRect(((i * 2 + 1) / 8) * S, 0, S / 8, S); g.fillRect(0, ((i * 2 + 1) / 8) * S, S, S / 8); }
    g.globalAlpha = 1;
  }
};

/** torso front (2x2 studs). Varsity layout measured on the reference hero (report B 1.6). */
export const torsoFront = (p: TorsoPrint, fine = true) =>
  tex("tf" + JSON.stringify(p) + fine, 512, 512, (g) => {
    const S = 512;
    body(g, S, p);
    if (fine) fabric(g, S, S, seedOf("tf" + JSON.stringify(p))); else stoneGrain(g, S, S, seedOf("tf" + JSON.stringify(p)));
    if (p.kind === "varsity") {
      const trim = p.trim ?? "#f2efec";
      g.fillStyle = p.strip; g.fillRect(0.38 * S, 0, 0.205 * S, S);
      g.fillStyle = trim;
      for (const v of [0.09, 0.27, 0.45, 0.62, 0.79, 0.96]) { g.beginPath(); g.arc(0.36 * S, v * S, 0.015 * S, 0, Math.PI * 2); g.fill(); }
      for (const [u, lean] of [[0.17, 1], [0.87, -1]] as const) {
        g.save(); g.translate(u * S, 0.72 * S); g.rotate((lean * 6 * Math.PI) / 180); g.fillRect(-0.01 * S, -0.15 * S, 0.02 * S, 0.3 * S); g.restore();
      }
      hem(g, S, trim, 0, 0.33); hem(g, S, trim, 0.64, 1);
    }
    if (p.kind === "robe") { // a wrap: a deep V of darker under-layer, a wide trim on both edges, a sash at the waist
      const sash = p.sash ?? p.trim;
      g.fillStyle = "rgba(0,0,0,0.3)"; g.beginPath(); g.moveTo(0.28 * S, 0); g.lineTo(0.72 * S, 0); g.lineTo(0.5 * S, 0.56 * S); g.closePath(); g.fill();
      g.fillStyle = p.trim;
      for (const sx of [-1, 1]) { g.beginPath(); g.moveTo((0.5 + sx * 0.3) * S, 0); g.lineTo((0.5 + sx * 0.21) * S, 0); g.lineTo((0.5 - sx * 0.03) * S, 0.62 * S); g.lineTo((0.5 + sx * 0.06) * S, 0.62 * S); g.closePath(); g.fill(); }
      g.fillStyle = sash; g.fillRect(0, 0.62 * S, S, 0.13 * S);
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 0.735 * S, S, 0.015 * S);
      g.fillStyle = p.trim; g.beginPath(); g.moveTo(0.56 * S, 0.66 * S); g.lineTo(0.62 * S, 0.9 * S); g.lineTo(0.66 * S, 0.89 * S); g.lineTo(0.6 * S, 0.66 * S); g.closePath(); g.fill(); // sash tail
      g.fillStyle = p.trim; g.fillRect(0, 0.95 * S, S, 0.05 * S);
    }
    if (p.kind === "armor") { // a chest plate with a centre ridge, banded lames, rivets and a round crest
      const crest = p.crest ?? p.trim;
      const gr = g.createLinearGradient(0, 0, S, 0); gr.addColorStop(0, "rgba(0,0,0,0.25)"); gr.addColorStop(0.42, "rgba(255,255,255,0.18)"); gr.addColorStop(0.5, "rgba(255,255,255,0.32)"); gr.addColorStop(0.58, "rgba(255,255,255,0.12)"); gr.addColorStop(1, "rgba(0,0,0,0.3)");
      g.fillStyle = gr; g.fillRect(0, 0, S, 0.58 * S);
      g.strokeStyle = p.trim; g.lineWidth = 0.03 * S; g.beginPath(); g.moveTo(0.08 * S, 0.02 * S); g.quadraticCurveTo(0.5 * S, 0.2 * S, 0.92 * S, 0.02 * S); g.stroke();
      g.beginPath(); g.moveTo(0.05 * S, 0.58 * S); g.quadraticCurveTo(0.5 * S, 0.66 * S, 0.95 * S, 0.58 * S); g.stroke();
      g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 0.01 * S; g.beginPath(); g.moveTo(0.5 * S, 0.12 * S); g.lineTo(0.5 * S, 0.6 * S); g.stroke();
      for (let k = 0; k < 3; k++) { const v = 0.66 + k * 0.11; g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0, v * S, S, 0.02 * S); g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(0, (v + 0.02) * S, S, 0.02 * S); }
      g.fillStyle = p.trim; for (const u of [0.1, 0.9]) for (const v of [0.1, 0.5]) { g.beginPath(); g.arc(u * S, v * S, 0.018 * S, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = crest; g.beginPath(); g.arc(0.5 * S, 0.33 * S, 0.1 * S, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(0,0,0,0.4)"; g.lineWidth = 0.012 * S; g.stroke();
      g.fillStyle = "rgba(255,255,255,0.5)"; g.beginPath(); g.moveTo(0.5 * S, 0.26 * S); g.lineTo(0.53 * S, 0.33 * S); g.lineTo(0.5 * S, 0.4 * S); g.lineTo(0.47 * S, 0.33 * S); g.closePath(); g.fill();
    }
    if (p.kind === "suit") {
      const dark = "rgba(0,0,0,0.35)", light = "rgba(255,255,255,0.10)";
      g.fillStyle = p.shirt; g.beginPath(); g.moveTo(0.3 * S, 0); g.lineTo(0.7 * S, 0); g.lineTo(0.5 * S, 0.62 * S); g.closePath(); g.fill(); // shirt V
      g.fillStyle = light; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo((0.5 + sx * 0.2) * S, 0); g.lineTo((0.5 + sx * 0.3) * S, 0.18 * S); g.lineTo((0.5 + sx * 0.2) * S, 0.24 * S); g.lineTo(0.5 * S, 0.62 * S); g.closePath(); g.fill(); } // lapels
      g.strokeStyle = dark; g.lineWidth = 0.012 * S; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo((0.5 + sx * 0.2) * S, 0); g.lineTo((0.5 + sx * 0.3) * S, 0.18 * S); g.lineTo((0.5 + sx * 0.2) * S, 0.24 * S); g.lineTo(0.5 * S, 0.62 * S); g.stroke(); }
      g.fillStyle = p.tie; g.beginPath(); g.moveTo(0.46 * S, 0.02 * S); g.lineTo(0.54 * S, 0.02 * S); g.lineTo(0.52 * S, 0.09 * S); g.lineTo(0.565 * S, 0.5 * S); g.lineTo(0.5 * S, 0.6 * S); g.lineTo(0.435 * S, 0.5 * S); g.lineTo(0.48 * S, 0.09 * S); g.closePath(); g.fill();
      g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 0.008 * S; g.stroke();
      g.fillStyle = dark; g.beginPath(); g.moveTo(0.5 * S, 0.62 * S); g.lineTo(0.5 * S, S); g.lineWidth = 0.012 * S; g.stroke();
      g.fillStyle = "rgba(0,0,0,0.4)"; for (const v of [0.7, 0.84]) { g.beginPath(); g.arc(0.54 * S, v * S, 0.018 * S, 0, Math.PI * 2); g.fill(); }
      g.strokeStyle = dark; g.strokeRect(0.12 * S, 0.74 * S, 0.22 * S, 0.02 * S); g.strokeRect(0.66 * S, 0.74 * S, 0.22 * S, 0.02 * S); g.strokeRect(0.66 * S, 0.28 * S, 0.16 * S, 0.015 * S);
    }
    if (p.kind === "collarShirt") {
      const dark = "rgba(0,0,0,0.35)";
      g.fillStyle = p.inner; g.beginPath(); g.moveTo(0.36 * S, 0); g.lineTo(0.64 * S, 0); g.lineTo(0.5 * S, 0.22 * S); g.closePath(); g.fill(); // dark neck
      g.fillStyle = "rgba(255,255,255,0.12)"; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo((0.5 + sx * 0.14) * S, 0); g.lineTo((0.5 + sx * 0.3) * S, 0.02 * S); g.lineTo((0.5 + sx * 0.24) * S, 0.12 * S); g.lineTo((0.5 + sx * 0.04) * S, 0.17 * S); g.closePath(); g.fill(); }
      g.strokeStyle = dark; g.lineWidth = 0.012 * S; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo((0.5 + sx * 0.14) * S, 0); g.lineTo((0.5 + sx * 0.3) * S, 0.02 * S); g.lineTo((0.5 + sx * 0.24) * S, 0.12 * S); g.lineTo((0.5 + sx * 0.04) * S, 0.17 * S); g.stroke(); }
      g.strokeStyle = "rgba(0,0,0,0.55)"; g.lineWidth = 0.008 * S; g.beginPath(); g.moveTo(0.5 * S, 0.2 * S); g.lineTo(0.5 * S, S); g.stroke(); // seam
      // faint zig-zag shading folds, as on the reference shirt
      g.strokeStyle = "rgba(0,0,0,0.10)"; g.lineWidth = 0.02 * S;
      for (const [u, v] of [[0.2, 0.45], [0.8, 0.45], [0.25, 0.75], [0.75, 0.75]]) { g.beginPath(); g.moveTo((u - 0.08) * S, v * S); g.lineTo((u - 0.03) * S, (v - 0.05) * S); g.lineTo(u * S, (v + 0.02) * S); g.lineTo((u + 0.04) * S, (v - 0.04) * S); g.lineTo((u + 0.08) * S, v * S); g.stroke(); }
    }
    if (p.kind === "jacket") {
      g.fillStyle = p.strip; g.fillRect(0.36 * S, 0, 0.28 * S, S); // tee
      g.fillStyle = "#16181a"; g.fillRect(0.43 * S, 0.9 * S, 0.14 * S, 0.06 * S); g.fillStyle = p.strip; g.fillRect(0.47 * S, 0.915 * S, 0.06 * S, 0.03 * S); // belt buckle
      g.fillStyle = p.collar; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo((0.5 + sx * 0.14) * S, 0); g.lineTo((0.5 + sx * 0.34) * S, 0); g.lineTo((0.5 + sx * 0.2) * S, 0.3 * S); g.lineTo((0.5 + sx * 0.14) * S, 0.26 * S); g.closePath(); g.fill(); } // collar
      for (const u of [0.08, 0.72]) { g.fillStyle = p.collar; g.fillRect(u * S, 0.3 * S, 0.2 * S, 0.14 * S); g.fillStyle = "#f2f2f2"; g.beginPath(); g.arc((u + 0.1) * S, 0.36 * S, 0.018 * S, 0, Math.PI * 2); g.fill(); } // flap pockets
      g.strokeStyle = "rgba(0,0,0,0.6)"; g.lineWidth = 0.014 * S; for (const [u, sx] of [[0.2, 1], [0.8, -1]] as const) { g.beginPath(); g.moveTo((u - sx * 0.06) * S, 0.66 * S); g.quadraticCurveTo(u * S, 0.76 * S, (u + sx * 0.06) * S, 0.72 * S); g.stroke(); } // slash pockets
      g.strokeStyle = "rgba(0,0,0,0.14)"; g.lineWidth = 0.02 * S; for (const [u, v] of [[0.18, 0.55], [0.82, 0.55], [0.2, 0.86], [0.8, 0.86]]) { g.beginPath(); g.moveTo((u - 0.07) * S, v * S); g.lineTo((u - 0.02) * S, (v - 0.06) * S); g.lineTo((u + 0.02) * S, (v + 0.01) * S); g.lineTo((u + 0.07) * S, (v - 0.05) * S); g.stroke(); }
    }
    if (p.kind === "school") {
      const dark = "rgba(0,0,0,0.3)";
      g.strokeStyle = "rgba(0,0,0,0.45)"; g.lineWidth = 0.008 * S; g.beginPath(); g.moveTo(0.5 * S, 0.16 * S); g.lineTo(0.5 * S, 0.93 * S); g.stroke(); // placket
      for (const v of [0.3, 0.45, 0.6, 0.75, 0.88]) button(g, 0.53, v, S, "rgba(0,0,0,0.35)");
      g.fillStyle = "rgba(0,0,0,0.12)"; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo((0.5 + sx * 0.03) * S, 0.17 * S); g.lineTo((0.5 + sx * 0.32) * S, 0.03 * S); g.lineTo((0.5 + sx * 0.3) * S, 0.18 * S); g.closePath(); g.fill(); }
      g.fillStyle = p.color; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo((0.5 + sx * 0.02) * S, 0.14 * S); g.lineTo((0.5 + sx * 0.3) * S, 0); g.lineTo((0.5 + sx * 0.28) * S, 0.15 * S); g.closePath(); g.fill(); }
      g.strokeStyle = dark; g.lineWidth = 0.01 * S; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo((0.5 + sx * 0.02) * S, 0.14 * S); g.lineTo((0.5 + sx * 0.3) * S, 0); g.lineTo((0.5 + sx * 0.28) * S, 0.15 * S); g.closePath(); g.stroke(); } // collar points
      // the tie: knot, blade with diagonal stripes
      g.save(); g.beginPath(); g.moveTo(0.46 * S, 0.06 * S); g.lineTo(0.54 * S, 0.06 * S); g.lineTo(0.525 * S, 0.14 * S); g.lineTo(0.57 * S, 0.6 * S); g.lineTo(0.5 * S, 0.68 * S); g.lineTo(0.43 * S, 0.6 * S); g.lineTo(0.475 * S, 0.14 * S); g.closePath();
      g.fillStyle = p.tie; g.fill(); g.clip();
      g.strokeStyle = p.tie2 ?? "#d8c040"; g.lineWidth = 0.018 * S; for (let v = 0.0; v < 0.9; v += 0.07) { g.beginPath(); g.moveTo(0.4 * S, v * S); g.lineTo(0.6 * S, (v + 0.08) * S); g.stroke(); }
      g.restore(); g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 0.006 * S; g.strokeRect(0.465 * S, 0.06 * S, 0.07 * S, 0.075 * S);
      // pocket with the school badge
      g.strokeStyle = dark; g.lineWidth = 0.008 * S; g.strokeRect(0.66 * S, 0.3 * S, 0.19 * S, 0.19 * S);
      g.fillStyle = p.badge ?? "#1a3a8a"; g.beginPath(); g.moveTo(0.705 * S, 0.33 * S); g.lineTo(0.805 * S, 0.33 * S); g.lineTo(0.805 * S, 0.41 * S); g.lineTo(0.755 * S, 0.46 * S); g.lineTo(0.705 * S, 0.41 * S); g.closePath(); g.fill();
      g.fillStyle = "#f0d060"; g.beginPath(); g.arc(0.755 * S, 0.385 * S, 0.022 * S, 0, Math.PI * 2); g.fill();
      g.fillStyle = "rgba(0,0,0,0.1)"; g.fillRect(0, 0.9 * S, S, 0.1 * S); fold(g, [[0.15, 0.88], [0.3, 0.92], [0.45, 0.89]], S, 0.12); fold(g, [[0.6, 0.9], [0.75, 0.93], [0.88, 0.89]], S, 0.12); // tucked in
    }
    if (p.kind === "hoodie") {
      g.fillStyle = "rgba(0,0,0,0.16)"; g.beginPath(); g.moveTo(0.18 * S, 0.62 * S); g.lineTo(0.82 * S, 0.62 * S); g.lineTo(0.9 * S, 0.9 * S); g.lineTo(0.1 * S, 0.9 * S); g.closePath(); g.fill(); // pocket
      g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 0.01 * S; g.stroke();
      g.fillStyle = p.trim; g.fillRect(0, 0.92 * S, S, 0.08 * S); // ribbed hem
      g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 0.035 * S; g.beginPath(); g.arc(0.5 * S, -0.04 * S, 0.2 * S, 0.12 * Math.PI, 0.88 * Math.PI); g.stroke(); // hood edge
      g.strokeStyle = p.trim; g.lineWidth = 0.014 * S; for (const u of [0.43, 0.57]) { g.beginPath(); g.moveTo(u * S, 0.14 * S); g.lineTo((u + (u < 0.5 ? -0.01 : 0.01)) * S, 0.38 * S); g.stroke(); g.fillStyle = "#ddd"; g.fillRect((u - 0.012) * S, 0.38 * S, 0.024 * S, 0.04 * S); }
      if (p.print) { g.fillStyle = p.trim; g.font = `900 ${Math.round(S * 0.13)}px Poppins, Arial Black, Arial`; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText(p.print, 0.5 * S, 0.5 * S); }
    }
    if (p.kind === "apron") { // a bib apron over the shirt: neck strap, a big front pocket, stains, ties at the waist
      const strap = p.strap ?? "rgba(0,0,0,0.55)";
      g.fillStyle = "rgba(0,0,0,0.2)"; g.beginPath(); g.moveTo(0.36 * S, 0); g.lineTo(0.64 * S, 0); g.lineTo(0.5 * S, 0.18 * S); g.closePath(); g.fill(); // open collar
      g.fillStyle = p.apron; g.beginPath(); g.moveTo(0.22 * S, 0.16 * S); g.lineTo(0.78 * S, 0.16 * S); g.lineTo(0.82 * S, 0.5 * S); g.lineTo(0.9 * S, S); g.lineTo(0.1 * S, S); g.lineTo(0.18 * S, 0.5 * S); g.closePath(); g.fill();
      g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 0.014 * S; g.stroke();
      g.strokeStyle = strap; g.lineWidth = 0.035 * S; for (const sx of [-1, 1]) { g.beginPath(); g.moveTo((0.5 + sx * 0.26) * S, 0.17 * S); g.lineTo((0.5 + sx * 0.33) * S, 0); g.stroke(); }
      g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(0.3 * S, 0.58 * S, 0.4 * S, 0.2 * S); g.strokeStyle = "rgba(0,0,0,0.35)"; g.lineWidth = 0.01 * S; g.strokeRect(0.3 * S, 0.58 * S, 0.4 * S, 0.2 * S);
      g.beginPath(); g.moveTo(0.5 * S, 0.58 * S); g.lineTo(0.5 * S, 0.78 * S); g.stroke();
      g.fillStyle = "rgba(255,255,255,0.1)"; g.fillRect(0.22 * S, 0.17 * S, 0.56 * S, 0.03 * S);
      const r = rng(seedOf("ap" + p.apron)); for (let k = 0; k < 5; k++) { g.fillStyle = `rgba(${60 + r() * 40},${30 + r() * 20},10,${0.18 + r() * 0.15})`; g.beginPath(); g.ellipse((0.28 + r() * 0.44) * S, (0.3 + r() * 0.6) * S, (0.02 + r() * 0.04) * S, (0.015 + r() * 0.03) * S, r() * 3, 0, Math.PI * 2); g.fill(); }
      g.fillStyle = strap; g.fillRect(0, 0.47 * S, 0.19 * S, 0.035 * S); g.fillRect(0.81 * S, 0.47 * S, 0.19 * S, 0.035 * S); // waist ties
    }
    if (p.kind === "baby") { // a round bib with a little yellow duck, snap buttons down the front
      g.fillStyle = p.bib; g.beginPath(); g.ellipse(0.5 * S, 0.22 * S, 0.3 * S, 0.27 * S, 0, 0, Math.PI * 2); g.fill();
      g.strokeStyle = "rgba(0,0,0,0.18)"; g.lineWidth = 0.012 * S; g.stroke();
      g.fillStyle = p.color; g.beginPath(); g.ellipse(0.5 * S, 0.0, 0.14 * S, 0.1 * S, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#f2c430"; g.beginPath(); g.ellipse(0.5 * S, 0.3 * S, 0.075 * S, 0.06 * S, 0, 0, Math.PI * 2); g.fill(); g.beginPath(); g.arc(0.56 * S, 0.23 * S, 0.045 * S, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#e8742a"; g.beginPath(); g.moveTo(0.6 * S, 0.23 * S); g.lineTo(0.65 * S, 0.245 * S); g.lineTo(0.6 * S, 0.255 * S); g.closePath(); g.fill();
      g.fillStyle = "#111"; g.beginPath(); g.arc(0.57 * S, 0.22 * S, 0.008 * S, 0, Math.PI * 2); g.fill();
      for (const v of [0.6, 0.72, 0.84]) button(g, 0.5, v, S, "rgba(255,255,255,0.7)");
    }
    if (p.kind === "zip") { // a zip-up jacket: a darker yoke over the shoulders, centre zip, stand-up collar, chest pocket zip
      g.fillStyle = p.yoke; g.fillRect(0, 0, S, 0.2 * S);
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 0.2 * S, S, 0.012 * S);
      g.fillStyle = p.yoke; g.beginPath(); g.moveTo(0.3 * S, 0); g.lineTo(0.7 * S, 0); g.lineTo(0.62 * S, 0.1 * S); g.lineTo(0.38 * S, 0.1 * S); g.closePath(); g.fill();
      g.fillStyle = p.zip ?? "#c8c8cc"; g.fillRect(0.49 * S, 0.02 * S, 0.02 * S, 0.93 * S);
      g.fillStyle = "rgba(0,0,0,0.5)"; for (let v = 0.04; v < 0.94; v += 0.03) { g.fillRect(0.475 * S, v * S, 0.015 * S, 0.01 * S); g.fillRect(0.51 * S, (v + 0.015) * S, 0.015 * S, 0.01 * S); }
      g.fillStyle = p.zip ?? "#c8c8cc"; g.fillRect(0.48 * S, 0.12 * S, 0.04 * S, 0.06 * S);
      g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0.62 * S, 0.32 * S, 0.2 * S, 0.014 * S); g.fillRect(0.12 * S, 0.62 * S, 0.016 * S, 0.22 * S); g.fillRect(0.864 * S, 0.62 * S, 0.016 * S, 0.22 * S);
      g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, 0.9 * S, S, 0.1 * S);
    }
    if (p.kind === "coat") {
      const dark = "rgba(0,0,0,0.28)", light = "rgba(255,255,255,0.16)";
      g.fillStyle = light; g.beginPath(); g.moveTo(0.5 * S, 0.3 * S); g.lineTo(0.2 * S, 0); g.lineTo(0.5 * S, 0); g.closePath(); g.fill();        // collar, two lapels
      g.beginPath(); g.moveTo(0.5 * S, 0.3 * S); g.lineTo(0.8 * S, 0); g.lineTo(0.5 * S, 0); g.closePath(); g.fill();
      g.strokeStyle = dark; g.lineWidth = 0.014 * S; g.beginPath(); g.moveTo(0.2 * S, 0); g.lineTo(0.5 * S, 0.3 * S); g.lineTo(0.8 * S, 0); g.stroke();
      g.beginPath(); g.moveTo(0.5 * S, 0.3 * S); g.lineTo(0.5 * S, S); g.stroke();                                                                   // front seam
      g.fillStyle = p.trim; for (const v of [0.4, 0.52, 0.76, 0.88]) { g.beginPath(); g.arc(0.56 * S, v * S, 0.024 * S, 0, Math.PI * 2); g.fill(); } // buttons
      g.fillStyle = dark; g.fillRect(0, 0.6 * S, S, 0.085 * S);                                                                                       // belt
      g.fillStyle = p.trim; g.fillRect(0.44 * S, 0.59 * S, 0.12 * S, 0.105 * S); g.fillStyle = p.color; g.fillRect(0.465 * S, 0.615 * S, 0.07 * S, 0.055 * S);
      g.strokeStyle = dark; for (const u of [0.1, 0.68]) g.strokeRect(u * S, 0.76 * S, 0.22 * S, 0.16 * S);                                           // pockets
      g.fillStyle = light; for (const u of [0.1, 0.68]) g.fillRect(u * S, 0.76 * S, 0.22 * S, 0.045 * S);
    }
    if (fine) {
      // every garment: edge shading toward the arms, a stitched hem and shoulder seams
      for (const [x0, x1] of [[0, 0.07], [0.93, 1]]) { const gr = g.createLinearGradient(x0 * S, 0, x1 * S, 0); gr.addColorStop(x0 ? 0 : 1, "rgba(0,0,0,0)"); gr.addColorStop(x0 ? 1 : 0, "rgba(0,0,0,0.12)"); g.fillStyle = gr; g.fillRect(x0 * S, 0, (x1 - x0) * S, S); }
      stitch(g, [[0.02, 0.955], [0.98, 0.955]], S);
      stitch(g, [[0.02, 0.03], [0.2, 0.03]], S); stitch(g, [[0.8, 0.03], [0.98, 0.03]], S);
      fold(g, [[0.08, 0.5], [0.16, 0.56], [0.12, 0.64]], S, 0.12); fold(g, [[0.92, 0.5], [0.84, 0.56], [0.88, 0.64]], S, 0.12); // creases under the arms
      if (p.kind === "plain" || p.kind === "stripes") { // a tee: ribbed round neck
        g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 0.03 * S; g.beginPath(); g.arc(0.5 * S, -0.02 * S, 0.17 * S, 0.15 * Math.PI, 0.85 * Math.PI); g.stroke();
        stitch(g, [[0.33, 0.07], [0.42, 0.13], [0.5, 0.145], [0.58, 0.13], [0.67, 0.07]], S, "rgba(0,0,0,0.3)");
      }
      if (p.kind === "plaid") { // a checked shirt: collar, button placket, two chest pockets
        g.fillStyle = "rgba(0,0,0,0.18)"; g.fillRect(0.47 * S, 0.12 * S, 0.06 * S, 0.88 * S);
        for (const v of [0.22, 0.38, 0.54, 0.7, 0.86]) button(g, 0.5, v, S, "#f2efe6");
        for (const sx of [-1, 1]) { g.fillStyle = p.color2; g.beginPath(); g.moveTo((0.5 + sx * 0.06) * S, 0.12 * S); g.lineTo((0.5 + sx * 0.24) * S, 0); g.lineTo((0.5 + sx * 0.04) * S, 0); g.closePath(); g.fill(); }
        for (const u of [0.18, 0.62]) { g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 0.008 * S; g.strokeRect(u * S, 0.26 * S, 0.2 * S, 0.17 * S); g.fillStyle = "rgba(0,0,0,0.15)"; g.fillRect(u * S, 0.26 * S, 0.2 * S, 0.05 * S); button(g, u + 0.1, 0.285, S, "#f2efe6"); }
      }
      if (p.kind === "collarShirt") { // buttons down the seam, a chest pocket
        for (const v of [0.3, 0.46, 0.62, 0.78]) button(g, 0.5, v, S, "rgba(0,0,0,0.55)");
        g.strokeStyle = "rgba(0,0,0,0.3)"; g.lineWidth = 0.008 * S; g.strokeRect(0.62 * S, 0.27 * S, 0.18 * S, 0.17 * S);
        stitch(g, [[0.63, 0.31], [0.79, 0.31]], S, "rgba(0,0,0,0.3)");
      }
      if (p.kind === "jacket") { // stitched edges along the opening, tee neckline, a zip on each side
        stitch(g, [[0.34, 0.3], [0.34, 0.95]], S); stitch(g, [[0.66, 0.3], [0.66, 0.95]], S);
        g.strokeStyle = "rgba(0,0,0,0.2)"; g.lineWidth = 0.02 * S; g.beginPath(); g.arc(0.5 * S, -0.03 * S, 0.12 * S, 0.2 * Math.PI, 0.8 * Math.PI); g.stroke();
        g.fillStyle = "rgba(0,0,0,0.5)"; for (let v = 0.32; v < 0.94; v += 0.025) { g.fillRect(0.352 * S, v * S, 0.012 * S, 0.008 * S); g.fillRect(0.636 * S, v * S, 0.012 * S, 0.008 * S); }
      }
      if (p.kind === "suit") { // white pocket square, buttonhole, stitched lapel edges
        g.fillStyle = "#e8e6f0"; g.beginPath(); g.moveTo(0.67 * S, 0.28 * S); g.lineTo(0.71 * S, 0.24 * S); g.lineTo(0.74 * S, 0.27 * S); g.lineTo(0.78 * S, 0.24 * S); g.lineTo(0.81 * S, 0.28 * S); g.closePath(); g.fill();
        stitch(g, [[0.3, 0.0], [0.4, 0.18], [0.5, 0.6]], S, "rgba(255,255,255,0.18)"); stitch(g, [[0.7, 0.0], [0.6, 0.18], [0.5, 0.6]], S, "rgba(255,255,255,0.18)");
        g.strokeStyle = "rgba(255,255,255,0.2)"; g.lineWidth = 0.008 * S; g.beginPath(); g.moveTo(0.27 * S, 0.2 * S); g.lineTo(0.31 * S, 0.2 * S); g.stroke();
      }
      if (p.kind === "coat") stitch(g, [[0.5, 0.32], [0.5, 0.58]], S, "rgba(255,255,255,0.25)");
      if (p.kind === "robe") { stitch(g, [[0.3, 0.0], [0.53, 0.6]], S, "rgba(255,255,255,0.3)"); stitch(g, [[0.7, 0.0], [0.47, 0.6]], S, "rgba(255,255,255,0.3)"); }
    }
  });

export const torsoSide = (p: TorsoPrint, fine = true) =>
  tex("ts" + JSON.stringify(p) + fine, 256, 256, (g) => {
    body(g, 256, p);
    if (!fine) stoneGrain(g, 256, 256, seedOf("ts" + JSON.stringify(p)));
    if (fine) { fabric(g, 256, 256, seedOf("ts" + JSON.stringify(p))); stitch(g, [[0.5, 0], [0.5, 1]], 256, "rgba(0,0,0,0.25)"); stitch(g, [[0, 0.955], [1, 0.955]], 256); }
    if (p.kind === "varsity") hem(g, 256, p.trim ?? "#f2efec");
    if (p.kind === "coat") { g.fillStyle = "rgba(0,0,0,0.28)"; g.fillRect(0, 0.6 * 256, 256, 0.085 * 256); }
    if (p.kind === "jacket") { g.fillStyle = p.collar; g.fillRect(0, 0, 256, 0.08 * 256); }
    if (p.kind === "zip") { g.fillStyle = p.yoke; g.fillRect(0, 0, 256, 0.2 * 256); g.fillStyle = "rgba(0,0,0,0.22)"; g.fillRect(0, 0.9 * 256, 256, 0.1 * 256); }
    if (p.kind === "apron") { g.fillStyle = p.strap ?? "rgba(0,0,0,0.55)"; g.fillRect(0, 0.47 * 256, 256, 0.035 * 256); g.fillStyle = p.apron; g.fillRect(0, 0.5 * 256, 0.18 * 256, 0.5 * 256); g.fillRect(0.82 * 256, 0.5 * 256, 0.18 * 256, 0.5 * 256); }
    if (p.kind === "hoodie") { g.fillStyle = p.trim; g.fillRect(0, 0.92 * 256, 256, 0.08 * 256); g.fillStyle = "rgba(0,0,0,0.14)"; g.beginPath(); g.ellipse(128, 0, 120, 60, 0, 0, Math.PI); g.fill(); }
    if (p.kind === "school") { g.fillStyle = "rgba(0,0,0,0.1)"; g.fillRect(0, 0.9 * 256, 256, 0.1 * 256); }
    if (p.kind === "robe") { g.fillStyle = p.sash ?? p.trim; g.fillRect(0, 0.62 * 256, 256, 0.13 * 256); g.fillStyle = p.trim; g.fillRect(0, 0.94 * 256, 256, 0.06 * 256); }
    if (p.kind === "armor") { for (let k = 0; k < 3; k++) { g.fillStyle = "rgba(0,0,0,0.3)"; g.fillRect(0, (0.66 + k * 0.11) * 256, 256, 5); } g.fillStyle = p.trim; g.fillRect(0, 0, 256, 10); }
  });

/** one arm side face (1x2 studs, v = 0 at the shoulder) */
export const armSide = (o: Outfit, skin: string, fine = true) => {
  const s = o.sleeves ?? { color: o.torso.color };
  return tex("as" + JSON.stringify(s) + skin + fine, 128, 256, (g) => {
    const len = s.length ?? 1;
    g.fillStyle = skin; g.fillRect(0, 0, 128, 256);
    g.fillStyle = s.color; g.fillRect(0, 0, 128, 256 * len);
    if (!fine) stoneGrain(g, 128, 256, seedOf("as" + JSON.stringify(s)));
    if (fine) {
      g.save(); g.beginPath(); g.rect(0, 0, 128, 256 * len); g.clip(); fabric(g, 128, 256 * len, seedOf("as" + JSON.stringify(s))); g.restore();
      // sleeve hem: a darker band with stitching; elbow creases on long sleeves
      g.fillStyle = "rgba(0,0,0,0.16)"; g.fillRect(0, 256 * len - 14, 128, 14);
      g.save(); g.strokeStyle = "rgba(255,255,255,0.3)"; g.lineWidth = 1.5; g.setLineDash([5, 4]); g.beginPath(); g.moveTo(0, 256 * len - 18); g.lineTo(128, 256 * len - 18); g.stroke(); g.restore();
      if (len > 0.7) for (const [y, a] of [[0.46, 0.18], [0.52, 0.13]] as const) { g.strokeStyle = `rgba(0,0,0,${a})`; g.lineWidth = 3; g.beginPath(); g.moveTo(14, y * 256); g.quadraticCurveTo(64, y * 256 + 10, 114, y * 256 - 4); g.stroke(); }
      if (len < 1) { g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(0, 256 * len, 128, 8); } // the sleeve's shadow on the arm
    }
    if (s.cuff) {
      g.fillStyle = s.cuff; g.fillRect(0, 256 * 0.87, 128, 256 * 0.13);
      g.fillStyle = s.color; g.fillRect(0, 256 * 0.905, 128, 4); g.fillRect(0, 256 * 0.95, 128, 4);
    }
  });
};

/** one leg side face (1x2 studs, v = 0 at the hip) */
export const legSide = (o: Outfit, skin: string, fine = true) =>
  tex("ls" + JSON.stringify(o.legs) + skin + fine, 128, 256, (g) => {
    const len = o.legs.length ?? 1;
    g.fillStyle = skin; g.fillRect(0, 0, 128, 256);
    g.fillStyle = o.legs.color; g.fillRect(0, 0, 128, 256 * len);
    if (!fine) stoneGrain(g, 128, 256, seedOf("ls" + JSON.stringify(o.legs)));
    if (fine) {
      g.save(); g.beginPath(); g.rect(0, 0, 128, 256 * len); g.clip(); fabric(g, 128, 256 * len, seedOf("ls" + JSON.stringify(o.legs))); g.restore();
      g.fillStyle = "rgba(0,0,0,0.35)"; g.fillRect(0, 0, 128, 12); // belt line
      g.fillStyle = "rgba(0,0,0,0.12)"; g.fillRect(62, 12, 4, 256 * len - 12); // centre crease
      g.save(); g.strokeStyle = "rgba(255,255,255,0.22)"; g.lineWidth = 1.5; g.setLineDash([5, 4]);
      g.beginPath(); g.moveTo(10, 14); g.quadraticCurveTo(22, 52, 54, 60); g.stroke(); // pocket opening
      g.beginPath(); g.moveTo(0, 256 * len - 30); g.lineTo(128, 256 * len - 30); g.stroke(); g.restore(); // hem stitch
      for (const [y, a] of [[0.5, 0.16], [0.55, 0.1]] as const) { g.strokeStyle = `rgba(0,0,0,${a})`; g.lineWidth = 3; g.beginPath(); g.moveTo(16, y * 256); g.quadraticCurveTo(64, y * 256 - 8, 112, y * 256 + 4); g.stroke(); } // knee
    }
    g.fillStyle = o.legs.shoes ?? "#0c0a0e"; g.fillRect(0, 256 * 0.9, 128, 256 * 0.1);
    if (fine) { // shoe: sole, toe cap, laces
      g.fillStyle = "rgba(255,255,255,0.28)"; g.fillRect(0, 256 * 0.975, 128, 256 * 0.025);
      g.fillStyle = "rgba(0,0,0,0.25)"; g.fillRect(0, 256 * 0.9, 128, 3);
      g.strokeStyle = "rgba(127,127,127,0.6)"; g.lineWidth = 2; for (const x of [46, 64, 82]) { g.beginPath(); g.moveTo(x - 6, 256 * 0.915); g.lineTo(x + 6, 256 * 0.955); g.stroke(); }
    }
  });

/**
 * Head texture: wraps the full 360 degrees (u = 0.5 is the front), skin colour with the face decal projected onto the
 * front half so that it looks like the flat drawing when seen from the front (x_projected = sin(angle)).
 */
export const headTexture = (skin: string, expression: string, opts?: FaceOpts, ink?: string, iris?: string, stubble?: string) =>
  tex("hd" + skin + (ink ?? "") + (iris ?? "") + (stubble ?? "") + faceKey(expression, opts), 1024, 512, (g) => {
    const spec = EXPRESSIONS[expression];
    if (!spec) throw new Error(`unknown expression "${expression}". Known: ${Object.keys(EXPRESSIONS).join(", ")}`);
    g.fillStyle = skin; g.fillRect(0, 0, 1024, 512);
    const stone = parseInt(skin.slice(1, 3), 16) + parseInt(skin.slice(3, 5), 16) + parseInt(skin.slice(5, 7), 16) > 700; // a white peg-person
    const sh = stone ? "40,50,90" : "70,30,22", sh2 = stone ? "40,50,90" : "60,25,18"; // warm skin shadow turned white stone pink
    if (stone) stoneGrain(g, 1024, 512, seedOf("hd" + expression));
    // depth painted into the skin: darker toward the sides and back, a shadow under the hairline and under the chin
    for (let x = 0; x < 1024; x += 4) { const ang = Math.abs((x / 1024 - 0.5) * Math.PI * 2), k = Math.min(1, Math.max(0, (ang - 0.75) / 1.3)); g.fillStyle = `rgba(${sh},${(0.3 * k * k).toFixed(3)})`; g.fillRect(x, 0, 4, 512); }
    const top = g.createLinearGradient(0, 0, 0, 150); top.addColorStop(0, `rgba(${sh2},0.34)`); top.addColorStop(1, `rgba(${sh2},0)`); g.fillStyle = top; g.fillRect(0, 0, 1024, 150);
    const chin = g.createLinearGradient(0, 430, 0, 512); chin.addColorStop(0, `rgba(${sh2},0)`); chin.addColorStop(1, `rgba(${sh2},0.36)`); g.fillStyle = chin; g.fillRect(0, 430, 1024, 82);
    const F = 512, face = document.createElement("canvas");
    face.width = face.height = F;
    if (stubble) { // short dark stubble over the jaw and round the mouth, drawn under the face lines
      const fg = face.getContext("2d")!, r = rng(seedOf("st" + stubble)), c = new THREE.Color(stubble);
      const rgb = `${Math.round(c.r * 255)},${Math.round(c.g * 255)},${Math.round(c.b * 255)}`;
      for (let k = 0; k < 2600; k++) {
        const u = r(), v = 0.62 + r() * 0.36, dx = (u - 0.5) * 2, w = Math.abs(dx);
        if (v < 0.7 + 0.12 * (1 - w) && w < 0.75) continue;                         // bare cheeks above the jaw line
        if (Math.abs(u - 0.5) < 0.08 && v > 0.8 && v < 0.9) continue;                 // keep the mouth clear
        fg.fillStyle = `rgba(${rgb},${(0.25 + r() * 0.35).toFixed(2)})`; fg.fillRect(u * F, v * F, 2 + r() * 2, 2 + r() * 2);
      }
    }
    drawFace(face.getContext("2d")!, F, spec, opts, ink, iris);
    if (spec.smear) { // blur the drawing hard and drag it down, then lay smudges of skin over it: no clear feature survives
      const t = document.createElement("canvas"); t.width = t.height = F; const tg = t.getContext("2d")!;
      tg.filter = "blur(36px)"; tg.drawImage(face, 0, 0); tg.filter = "blur(18px)"; tg.globalAlpha = 0.45; tg.drawImage(face, 0, 30); tg.drawImage(face, 18, 64); tg.globalAlpha = 1; tg.filter = "none";
      const fg = face.getContext("2d")!; fg.clearRect(0, 0, F, F); fg.globalAlpha = 0.5; fg.drawImage(t, 0, 0); fg.globalAlpha = 1;
      const rr = rng(97); for (let k = 0; k < 14; k++) { const x = F * (0.25 + rr() * 0.5), y = F * (0.3 + rr() * 0.45), rad = F * (0.04 + rr() * 0.08); const gr = fg.createRadialGradient(x, y, 0, x, y, rad); gr.addColorStop(0, skin + "cc"); gr.addColorStop(1, skin + "00"); fg.fillStyle = gr; fg.fillRect(x - rad, y - rad, rad * 2, rad * 2); }
    }
    // columns covering angles -80..80 degrees around the front
    for (let x = 0; x < 1024; x++) {
      const ang = (x / 1024 - 0.5) * Math.PI * 2;
      if (Math.abs(ang) > 1.4) continue;
      const sx = (0.5 + Math.sin(ang) / 2) * F;
      g.drawImage(face, sx, 0, 1, F, x, 0, 1, 512);
    }
  });

/** stone for the peg-people: warm grey with grain, pits, faint streaks (used on bodies, limbs and the stone shell) */
export const stoneSkin = (color: string, seed = 1) =>
  tex("stone" + color + seed, 512, 512, (g) => {
    g.fillStyle = color; g.fillRect(0, 0, 512, 512);
    const r = rng(seed);
    for (let k = 0; k < 900; k++) { const s = 6 + r() * 40; const a = r() < 0.5 ? "rgba(255,250,240,0.05)" : "rgba(40,34,28,0.06)"; g.fillStyle = a; g.beginPath(); g.ellipse(r() * 512, r() * 512, s, s * (0.4 + r() * 0.6), r() * 3, 0, Math.PI * 2); g.fill(); }
    stoneGrain(g, 512, 512, seed);
    g.strokeStyle = "rgba(50,42,34,0.35)"; g.lineWidth = 2;
    for (let c = 0; c < 4; c++) { let x = r() * 512, y = r() * 512; g.beginPath(); g.moveTo(x, y); for (let k = 0; k < 6; k++) { x += (r() - 0.5) * 60; y += r() * 40; g.lineTo(x, y); } g.stroke(); }
  });

/** a carved stone face: the face drawing in the middle of a square stone patch (planar-mapped onto the front of the head) */
export const stoneHeadTexture = (color: string, expression: string, opts?: FaceOpts, ink = "#3a332c", seed = 1) =>
  tex("sh" + color + ink + seed + faceKey(expression, opts), 512, 512, (g) => {
    const spec = EXPRESSIONS[expression];
    if (!spec) throw new Error(`unknown expression "${expression}". Known: ${Object.keys(EXPRESSIONS).join(", ")}`);
    g.drawImage(stoneSkin(color, seed).image as HTMLCanvasElement, 0, 0);
    const F = document.createElement("canvas"); F.width = F.height = 512;
    drawFace(F.getContext("2d")!, 512, spec, opts, ink);
    // carved: a light rim under each line, then the line itself slightly soft
    g.save(); g.globalAlpha = 0.35; g.filter = "brightness(3)"; g.drawImage(F, 26, 36, 460, 460); g.restore();
    g.save(); g.globalAlpha = 0.9; g.drawImage(F, 26, 28, 460, 460); g.restore();
  });
