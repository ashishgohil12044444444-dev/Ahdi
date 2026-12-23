// Hair and hats, sitting on the head (head: a rounded cylinder, radius 0.6, height 1.2, origin at the chin, facing +Z;
// +X is the character's left). Hair is a shell that follows the head's own profile, offset outwards by a thickness
// that varies over the head (volume, a swept fringe, a part line), cut along a hairline that is high at the forehead and
// low at the sides and the nape, and closed along that edge so it reads as a solid mass of hair. Spikes, curls, buns,
// tails and locks are added on top of the shell. A strand texture with a shine band runs from the hairline to the crown.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { rng } from "../core/rng";

export type HairStyle = "sidePart" | "bob" | "long" | "ponytail" | "tufts" | "bun" | "curly" | "spikyTop" | "buzz" | "bald" | "beanie" | "rainHat" | "cap" | "truckerCap" | "topHat" | "silkHat" | "hood"
  | "animeSpiky" | "animeSwept" | "animeLong" | "animeShort";

// ---------------------------------------------------------------- the head profile (r, y), chin to crown, and its offset normal
const PROF: [number, number][] = [[0.36, 0], [0.52, 0.06], [0.59, 0.18], [0.6, 0.3], [0.6, 0.92], [0.57, 1.06], [0.48, 1.16], [0.32, 1.2], [0, 1.2]];
const SEG = PROF.slice(1).map((q, i) => { const dr = q[0] - PROF[i][0], dy = q[1] - PROF[i][1], l = Math.hypot(dr, dy); return { l, nr: dy / l, ny: -dr / l }; });
const CUM = [0]; for (const s of SEG) CUM.push(CUM[CUM.length - 1] + s.l);
const LEN = CUM[CUM.length - 1];
// a normal at each profile point (mean of its segments), interpolated along each segment so the offset surface has no creases
const PN = PROF.map((_, i) => { const a = SEG[Math.max(0, i - 1)], b = SEG[Math.min(SEG.length - 1, i)]; const nr = a.nr + b.nr, ny = a.ny + b.ny, l = Math.hypot(nr, ny); return [nr / l, ny / l]; });
const at = (s: number) => {
  s = Math.min(LEN, Math.max(0, s));
  let k = 0; while (k < SEG.length - 1 && CUM[k + 1] < s) k++;
  const u = (s - CUM[k]) / SEG[k].l, a = PROF[k], b = PROF[k + 1];
  const nr = PN[k][0] + (PN[k + 1][0] - PN[k][0]) * u, ny = PN[k][1] + (PN[k + 1][1] - PN[k][1]) * u, l = Math.hypot(nr, ny);
  return { r: a[0] + (b[0] - a[0]) * u, y: a[1] + (b[1] - a[1]) * u, nr: nr / l, ny: ny / l };
};
/** arc length at which the profile reaches height y */
const sAtY = (y: number) => {
  if (y <= 0) return 0;
  for (let k = 0; k < SEG.length; k++) { const a = PROF[k], b = PROF[k + 1]; if (b[1] >= y && b[1] > a[1]) return CUM[k] + SEG[k].l * ((y - a[1]) / (b[1] - a[1])); }
  return CUM[SEG.length - 1];
};
const sm = (a: number, b: number, x: number) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const gauss = (x: number, s: number) => Math.exp(-(x * x) / (2 * s * s));
const wrapA = (a: number) => Math.atan2(Math.sin(a), Math.cos(a));
/** smooth curve through [angle in degrees, value] keys over |theta| */
const keysOver = (keys: [number, number][]) => (th: number) => {
  const a = (Math.abs(wrapA(th)) * 180) / Math.PI;
  if (a <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (a <= keys[i][0]) { const [a0, v0] = keys[i - 1], [a1, v1] = keys[i]; const u = (a - a0) / (a1 - a0); return v0 + (v1 - v0) * (0.5 - 0.5 * Math.cos(Math.PI * u)); }
  return keys[keys.length - 1][1];
};
// hairlines: the height of the hair's edge at each angle (0 = the middle of the forehead)
const MALE = keysOver([[0, 1.0], [32, 0.99], [58, 0.88], [78, 0.62], [98, 0.5], [130, 0.36], [180, 0.27]]);
const SLICK = keysOver([[0, 1.02], [32, 1.0], [58, 0.88], [80, 0.62], [115, 0.45], [180, 0.36]]);
const GIRL = keysOver([[0, 0.93], [36, 0.93], [52, 0.62], [64, 0.2], [180, 0.14]]);

type Surf = { p: THREE.Vector3; n: THREE.Vector3 };
type ShellOpt = {
  hairline: (th: number) => number;
  thick: (p: THREE.Vector3, th: number, t: number) => number;
  /** cut the shell at this height instead of closing it over the crown (hair under a hat) */
  maxY?: number;
  NI?: number; NJ?: number;
};
/** a point on the head under the hair at angle th, fraction t of the way from the hairline to the crown */
const surfAt = (o: ShellOpt, th: number, t: number): Surf => {
  const s0 = sAtY(o.hairline(th)), s1 = o.maxY !== undefined ? sAtY(o.maxY) : LEN;
  const q = at(s0 + (s1 - s0) * t), sn = Math.sin(th), cs = Math.cos(th);
  return { p: new THREE.Vector3(q.r * sn, q.y, q.r * cs), n: new THREE.Vector3(q.nr * sn, q.ny, q.nr * cs) };
};
const shellGeometry = (o: ShellOpt) => {
  const NI = o.NI ?? 72, NJ = o.NJ ?? 22, pole = o.maxY === undefined;
  const pos: number[] = [], uv: number[] = [], idx: number[] = [];
  const rows = pole ? NJ : NJ + 1, C = NI + 1;
  for (let j = 0; j < rows; j++) for (let i = 0; i <= NI; i++) {
    const th = -Math.PI + (i / NI) * Math.PI * 2, t = j / NJ, { p, n } = surfAt(o, th, t);
    const T = o.thick(p, th, t); pos.push(p.x + n.x * T, p.y + n.y * T, p.z + n.z * T); uv.push(i / NI, t * 0.92 + 0.04);
  }
  for (let j = 0; j < rows - 1; j++) for (let i = 0; i < NI; i++) { const a = j * C + i, b = a + 1, c = a + C, d = c + 1; idx.push(a, b, d, a, d, c); }
  if (pole) {
    const top = pos.length / 3, T = o.thick(new THREE.Vector3(0, 1.2, 0), 0, 1); pos.push(0, 1.2 + T, 0); uv.push(0.5, 0.97);
    for (let i = 0; i < NI; i++) idx.push((rows - 1) * C + i, (rows - 1) * C + i + 1, top);
  }
  // the edge along the hairline: from the outer surface down onto the head
  const rim = pos.length / 3;
  for (let i = 0; i <= NI; i++) { const th = -Math.PI + (i / NI) * Math.PI * 2, { p, n } = surfAt(o, th, 0); pos.push(p.x + n.x * 0.004, p.y + n.y * 0.004, p.z + n.z * 0.004); uv.push(i / NI, 0.0); }
  const rim2 = pos.length / 3; // a copy of the first shell row, so the edge gets its own (hard) normals
  for (let i = 0; i <= NI; i++) { pos.push(pos[i * 3], pos[i * 3 + 1], pos[i * 3 + 2]); uv.push(i / NI, 0.02); }
  for (let i = 0; i < NI; i++) idx.push(rim + i, rim2 + i + 1, rim2 + i, rim + i, rim + i + 1, rim2 + i + 1);
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute("uv", new THREE.Float32BufferAttribute(uv, 2)); g.setIndex(idx);
  g.computeVertexNormals();
  // the seam at the back (the first and the last column are the same points): one shared normal
  const nrm = g.getAttribute("normal") as THREE.BufferAttribute, v = new THREE.Vector3(), w = new THREE.Vector3();
  const fix = (a: number, b: number) => { v.fromBufferAttribute(nrm, a).add(w.fromBufferAttribute(nrm, b)).normalize(); nrm.setXYZ(a, v.x, v.y, v.z); nrm.setXYZ(b, v.x, v.y, v.z); };
  for (let j = 0; j < rows; j++) fix(j * C, j * C + NI);
  fix(rim, rim + NI); fix(rim2, rim2 + NI);
  return g;
};

// ---------------------------------------------------------------- strands
const TEX = new Map<string, THREE.Texture>();
/** hair colour with strands running from the hairline to the crown, a soft shine band and a darker edge */
const strandTexture = (color: string, shine = 1) => {
  const key = color + shine; const hit = TEX.get(key); if (hit) return hit;
  const W = 512, H = 256, c = document.createElement("canvas"); c.width = W; c.height = H;
  const g = c.getContext("2d")!, base = new THREE.Color(color), r = rng(7);
  const rgba = (k: THREE.Color, al: number) => { const h = k.getHex(); return `rgba(${(h >> 16) & 255},${(h >> 8) & 255},${h & 255},${al})`; };
  const dark = base.clone().multiplyScalar(0.55), light = base.clone().lerp(new THREE.Color("#ffffff"), base.getHSL({ h: 0, s: 0, l: 0 }).l < 0.05 ? 0.1 : 0.22);
  g.fillStyle = rgba(base, 1); g.fillRect(0, 0, W, H);
  // strands: thin darker and lighter lines along v (canvas y runs from the crown at the top to the hairline at the bottom)
  for (let k = 0; k < 220; k++) {
    const x = r() * W, wd = 1 + r() * 3, dk = r() < 0.65;
    g.strokeStyle = dk ? rgba(dark, 0.25 + r() * 0.35) : rgba(light, 0.12 + r() * 0.2);
    g.lineWidth = wd; g.beginPath(); const y0 = r() * H * 0.3; g.moveTo(x, y0); g.bezierCurveTo(x + (r() - 0.5) * 12, H * 0.4, x + (r() - 0.5) * 12, H * 0.7, x + (r() - 0.5) * 8, H); g.stroke();
  }
  // the shine band: a broken lighter ring around the upper middle of the head
  if (shine > 0) for (let k = 0; k < 90; k++) {
    const x = r() * W, y = H * (0.4 + r() * 0.1), len = H * (0.06 + r() * 0.1);
    const gr = g.createLinearGradient(0, y, 0, y + len); gr.addColorStop(0, rgba(light, 0)); gr.addColorStop(0.5, rgba(light, (0.5 + r() * 0.4) * shine)); gr.addColorStop(1, rgba(light, 0));
    g.fillStyle = gr; g.fillRect(x, y, 3 + r() * 8, len);
  }
  // darker towards the hairline edge (the hair is thinner there and in its own shadow)
  const ed = g.createLinearGradient(0, H * 0.82, 0, H); ed.addColorStop(0, "rgba(0,0,0,0)"); ed.addColorStop(1, rgba(dark, 0.55));
  g.fillStyle = ed; g.fillRect(0, H * 0.82, W, H * 0.18);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.flipY = true; t.wrapS = THREE.RepeatWrapping; t.anisotropy = 8;
  // canvas y = 0 (the crown) is at the top, i.e. v = 1 with flipY: matches uv.v = t (crown = 1)
  TEX.set(key, t); return t;
};

// ---------------------------------------------------------------- extra parts
const up = new THREE.Vector3(0, 1, 0);
/** a cone from `base` along `dir`, its colour running from c0 at the root to c1 at the tip */
const spike = (base: THREE.Vector3, dir: THREE.Vector3, len: number, rad: number, c0: THREE.Color, c1: THREE.Color) => {
  const g = new THREE.ConeGeometry(rad, len, 7, 3); g.translate(0, len / 2, 0);
  const p = g.getAttribute("position"), col: number[] = [], k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const u = Math.min(1, Math.max(0, p.getY(i) / len)); k.copy(c0).lerp(c1, sm(0.25, 0.95, u)); col.push(k.r, k.g, k.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize())); g.translate(base.x, base.y, base.z);
  g.deleteAttribute("uv"); return g;
};
/** a tube along points whose radius tapers from r0 to r1 (locks, ponytails), with a round tip */
const lock = (pts: THREE.Vector3[], r0: number, r1: number, seg = 20, rad = 10) => {
  const curve = new THREE.CatmullRomCurve3(pts), g = new THREE.TubeGeometry(curve, seg, 1, rad, false);
  const p = g.getAttribute("position"), v = new THREE.Vector3();
  for (let i = 0; i <= seg; i++) {
    const c = curve.getPointAt(i / seg), u = i / seg, r = r0 + (r1 - r0) * Math.pow(u, 1.3);
    for (let k = 0; k <= rad; k++) { const vi = i * (rad + 1) + k; v.fromBufferAttribute(p, vi).sub(c).multiplyScalar(r).add(c); p.setXYZ(vi, v.x, v.y, v.z); }
  }
  g.computeVertexNormals(); g.deleteAttribute("uv");
  const tip = new THREE.SphereGeometry(r1, rad, 6); const e = curve.getPointAt(1); tip.translate(e.x, e.y, e.z); tip.deleteAttribute("uv");
  return [g, tip];
};
/** an anime hair clump: a cone flattened into a blade (its flat side faces `out`), colour from c0 at the root to c1 at the tip,
 *  bent a little toward `bend` along its length */
const clump = (base: THREE.Vector3, dir: THREE.Vector3, out: THREE.Vector3, len: number, w: number, c0: THREE.Color, c1: THREE.Color, flat = 0.42, bend = 0) => {
  const g = new THREE.ConeGeometry(1, len, 6, 5); g.translate(0, len / 2, 0); g.scale(w, 1, w * flat);
  const p = g.getAttribute("position"), col: number[] = [], k = new THREE.Color();
  for (let i = 0; i < p.count; i++) { const u = Math.min(1, Math.max(0, p.getY(i) / len)); p.setZ(i, p.getZ(i) + bend * u * u * len); k.copy(c0).lerp(c1, sm(0.3, 1, u)); col.push(k.r, k.g, k.b); }
  g.setAttribute("color", new THREE.Float32BufferAttribute(col, 3));
  const Y = dir.clone().normalize(), Z = out.clone().addScaledVector(Y, -out.dot(Y)).normalize(), X = new THREE.Vector3().crossVectors(Y, Z);
  g.applyMatrix4(new THREE.Matrix4().makeBasis(X, Y, Z)); g.translate(base.x, base.y, base.z);
  g.deleteAttribute("uv"); g.computeVertexNormals(); return g;
};
const paint = (g: THREE.BufferGeometry, c: THREE.Color) => { const n = g.getAttribute("position").count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; } g.setAttribute("color", new THREE.BufferAttribute(a, 3)); return g; };
const place = (o: ShellOpt, th: number, t: number, lift: number) => { const s = surfAt(o, th, t); const T = o.thick(s.p, th, t); return { p: s.p.clone().addScaledVector(s.n, T * lift), n: s.n }; };

// ---------------------------------------------------------------- styles
type Parts = { shell: ShellOpt | null; extras: THREE.BufferGeometry[]; shine?: number };
const ridges = (th: number, t: number, k: number, amp: number) => amp * Math.sin(th * k) * (1 - sm(0.1, 0.6, t)); // strand clumps along the edge
const styleParts = (style: HairStyle, color: string, color2?: string): Parts => {
  const c0 = new THREE.Color(color), c1 = new THREE.Color(color2 ?? color), r = rng(style.length * 31 + 7);
  switch (style) {
    case "sidePart": { // a full short cut: volume on the crown, a fringe swept over to the left from a part on the right
      const shell: ShellOpt = {
        hairline: (th) => MALE(th) - 0.075 * gauss(wrapA(th) - 0.42, 0.32),
        thick: (p, th, t) => {
          let T = 0.07 + 0.06 * sm(0.0, 0.5, t) * (1 - 0.4 * sm(0.6, 1, t));
          T += 0.11 * gauss(wrapA(th) - 0.3, 0.42) * gauss(t - 0.22, 0.2);      // the swept fringe roll
          T += 0.04 * gauss(wrapA(th) + 0.55, 0.3) * gauss(t - 0.3, 0.2);       // the shorter side of the part
          if (p.y > 0.98 && p.z > -0.35) T -= 0.045 * gauss(p.x + 0.24, 0.03); // the part line
          return T + ridges(th, t, 26, 0.012) * (0.4 + 0.6 * sm(0.5, 1.5, Math.abs(wrapA(th))));
        },
      };
      return { shell, extras: [] };
    }
    case "tufts": { // short and messy: little flicks over the crown and the forehead
      const shell: ShellOpt = { hairline: MALE, thick: (_p, th, t) => 0.065 + 0.03 * sm(0, 0.5, t) + ridges(th, t, 22, 0.012) };
      const extras: THREE.BufferGeometry[] = [];
      for (let k = 0; k < 16; k++) {
        const front = k < 6, th = front ? -0.7 + (k / 5) * 1.4 + (r() - 0.5) * 0.15 : r() * Math.PI * 2, t = front ? 0.12 + r() * 0.08 : 0.35 + r() * 0.6;
        const s = place(shell, th, t, 0.5), dir = s.n.clone().add(front ? new THREE.Vector3(Math.sin(th) * 0.3, -0.2, 0.6) : new THREE.Vector3((r() - 0.5) * 0.8, 0.6, -0.3 + (r() - 0.5) * 0.6));
        extras.push(spike(s.p, dir, 0.2 + r() * 0.14, 0.09 + r() * 0.04, c0, c0));
      }
      return { shell, extras };
    }
    case "spikyTop": { // tall spikes swept up and back, a spiky fringe; color2 = the tips
      const shell: ShellOpt = { hairline: (th) => MALE(th) - 0.04 * gauss(wrapA(th), 0.5), thick: (_p, th, t) => 0.07 + 0.04 * sm(0, 0.5, t) + ridges(th, t, 24, 0.012) };
      const extras: THREE.BufferGeometry[] = [];
      const add = (th: number, t: number, push: THREE.Vector3, len: number, rad: number) => { const s = place(shell, th, t, 0.4); extras.push(spike(s.p, s.n.clone().multiplyScalar(0.6).add(push), len, rad, c0, c1)); };
      for (let k = 0; k < 5; k++) { const th = -0.62 + k * 0.31; add(th, 0.06, new THREE.Vector3(Math.sin(th) * 0.4, -0.35, 0.75), 0.3 + (k % 2) * 0.08, 0.13); } // fringe
      for (let k = 0; k < 7; k++) { const th = -1.3 + k * (2.6 / 6); add(th, 0.42, new THREE.Vector3(Math.sin(th) * 0.35, 0.95, -0.25), 0.52 + (k % 2) * 0.12, 0.17); } // the crest
      for (let k = 0; k < 4; k++) { const th = -0.6 + k * 0.4; add(th, 0.8, new THREE.Vector3(Math.sin(th) * 0.3, 0.9, -0.55), 0.56, 0.18); }
      for (let k = 0; k < 5; k++) { const th = Math.PI - 1.1 + k * (2.2 / 4); const s0 = place(shell, th, 0.55, 0.4); extras.push(spike(s0.p, s0.n.clone().multiplyScalar(0.3).add(new THREE.Vector3(Math.sin(th) * 0.25, -0.75, Math.cos(th) * 0.35)), 0.44, 0.16, c0, c1)); } // hanging down the back of the head
      for (const sd of [-1, 1]) add(sd * 1.55, 0.2, new THREE.Vector3(sd * 0.5, -0.1, -0.2), 0.3, 0.13);
      return { shell, extras };
    }
    case "curly": { // a rounded mass of curls
      const shell: ShellOpt = { hairline: (th) => MALE(th) - 0.02, thick: (p, th, t) => 0.1 + 0.06 * sm(0, 0.5, t) + 0.02 * Math.sin(th * 9) * Math.sin(t * 9) };
      const extras: THREE.BufferGeometry[] = [];
      for (let j = 0; j < 6; j++) {
        const t = 0.1 + j * 0.16, ring = Math.max(1, Math.round(15 * Math.sin(Math.PI * (0.55 - t * 0.48))));
        for (let i = 0; i < ring; i++) {
          const th = (i / ring) * Math.PI * 2 + j * 0.37 + (r() - 0.5) * 0.2;
          if (t < 0.2 && Math.abs(wrapA(th)) < 0.5) continue; // keep the forehead clear
          const s = place(shell, th, t, 0.85), b = new THREE.IcosahedronGeometry(0.15 + r() * 0.07, 1); b.translate(s.p.x, s.p.y, s.p.z); b.deleteAttribute("uv"); extras.push(paint(b, c0.clone().multiplyScalar(0.9 + r() * 0.2)));
        }
      }
      return { shell, extras, shine: 0.4 };
    }
    case "buzz": // a close crop
      return { shell: { hairline: MALE, thick: () => 0.028 }, extras: [], shine: 0.3 };
    case "bob": { // a chin-length bob with a straight fringe, flaring a little at the ends
      const shell: ShellOpt = {
        hairline: GIRL,
        thick: (p, th, t) => { const a = Math.abs(wrapA(th)); let T = 0.08 + 0.05 * sm(0, 0.5, t); T += 0.13 * (1 - sm(0.2, 0.85, p.y)) * sm(0.8, 1.2, a); T += 0.06 * (1 - sm(0, 0.3, t)) * (1 - sm(0.55, 0.8, a)); return T + ridges(th, t, 30, 0.01); },
      };
      return { shell, extras: [] };
    }
    case "long": { // long straight hair: down the back, a lock in front of each shoulder
      const shell: ShellOpt = { hairline: GIRL, thick: (p, th, t) => { const a = Math.abs(wrapA(th)); return 0.08 + 0.05 * sm(0, 0.5, t) + 0.05 * (1 - sm(0, 0.3, t)) * (1 - sm(0.55, 0.8, a)) + 0.06 * (1 - sm(0.15, 0.7, p.y)) * sm(0.9, 1.3, a) + ridges(th, t, 30, 0.01); } };
      // the length falls down the back in one wide sheet, a little wider than the head, ending in a soft curve
      const back = new THREE.CapsuleGeometry(0.36, 1.3, 8, 20); back.scale(2.0, 1, 0.6); back.translate(0, -0.42, -0.72); back.deleteAttribute("uv");
      const extras = [paint(back, c0)];
      for (const sd of [-1, 1]) { const side = new THREE.CapsuleGeometry(0.2, 0.55, 6, 12); side.scale(0.75, 1, 1.5); side.rotateX(-0.25); side.translate(sd * 0.62, 0.32, -0.38); side.deleteAttribute("uv"); extras.push(paint(side, c0)); }
      return { shell, extras };
    }
    case "ponytail": { // pulled back smooth, tied high at the back, the tail hanging down
      const shell: ShellOpt = { hairline: SLICK, thick: (_p, th, t) => 0.055 + 0.03 * sm(0, 0.6, t) + 0.008 * Math.sin(th * 34) };
      const extras: THREE.BufferGeometry[] = [];
      const tie = new THREE.TorusGeometry(0.15, 0.06, 8, 16); tie.translate(0, 0, 0); tie.rotateX(0.5); tie.translate(0, 1.0, -0.66); tie.deleteAttribute("uv"); extras.push(paint(tie, new THREE.Color("#c83a5a")));
      for (const gq of lock([new THREE.Vector3(0, 1.02, -0.6), new THREE.Vector3(0, 0.95, -0.86), new THREE.Vector3(0, 0.45, -0.96), new THREE.Vector3(0, -0.15, -0.9), new THREE.Vector3(0, -0.6, -0.8)], 0.2, 0.06)) extras.push(paint(gq, c0));
      return { shell, extras };
    }
    case "bun": { // pulled back into a round bun on the crown
      const shell: ShellOpt = { hairline: SLICK, thick: (_p, th, t) => 0.055 + 0.03 * sm(0, 0.6, t) + 0.008 * Math.sin(th * 34) };
      const b = new THREE.SphereGeometry(0.32, 20, 14); b.scale(1, 0.9, 1); b.translate(0, 1.36, -0.42); b.deleteAttribute("uv");
      const band = new THREE.TorusGeometry(0.22, 0.045, 8, 18); band.rotateX(Math.PI / 2 + 0.7); band.translate(0, 1.22, -0.33); band.deleteAttribute("uv");
      return { shell, extras: [paint(b, c0), paint(band, c0.clone().multiplyScalar(0.55))] };
    }
    case "animeSpiky": // messy anime hair: big flat clumps flicking out all over, a fringe hanging over the brow, locks at the temples
    case "animeShort": { // the same idea kept neat and close: a short fringe and a few flicks
      const neat = style === "animeShort";
      const shell: ShellOpt = { hairline: (th) => MALE(th) - 0.05 * gauss(wrapA(th), 0.6), thick: (_p, th, t) => (neat ? 0.07 : 0.09) + 0.05 * sm(0, 0.5, t) + ridges(th, t, 20, 0.014) };
      const extras: THREE.BufferGeometry[] = [], dk = c0.clone().multiplyScalar(0.8);
      const put = (th: number, t: number, push: THREE.Vector3, len: number, w: number, bend = 0) => { const s = place(shell, th, t, 0.35); extras.push(clump(s.p, s.n.clone().multiplyScalar(0.5).add(push), s.n, len, w, dk, c1, 0.42, bend)); };
      const nf = neat ? 5 : 7;
      for (let k = 0; k < nf; k++) { // the fringe: clumps falling forward and down over the forehead, longest in the middle
        const u = k / (nf - 1) - 0.5, th = u * (neat ? 1.3 : 1.6);
        put(th, 0.1 + r() * 0.04, new THREE.Vector3(Math.sin(th) * 0.35 + u * 0.3, -1.0, 0.35), (neat ? 0.3 : 0.42) - Math.abs(u) * 0.12 + r() * 0.05, 0.13 + r() * 0.03, 0.15);
      }
      const nc = neat ? 6 : 12;
      for (let k = 0; k < nc; k++) { // the crown: clumps flicking up and back, lying close to the head (sideways ones read as horns)
        const th = (k / nc) * Math.PI * 2 + r() * 0.4, t = 0.55 + r() * 0.4;
        const s = place(shell, th, t, 0.35), dir = s.n.clone().multiplyScalar(0.25).add(new THREE.Vector3(Math.sin(th) * 0.18 + (r() - 0.5) * 0.25, 0.7, -0.6 + Math.cos(th) * 0.15));
        extras.push(clump(s.p, dir, s.n, (neat ? 0.22 : 0.32) + r() * 0.12, 0.16 + r() * 0.04, dk, c1, 0.42, (r() - 0.5) * 0.3));
      }
      for (let k = 0; k < (neat ? 4 : 7); k++) { // the back: clumps hanging down the nape
        const th = Math.PI - 1.2 + k * (2.4 / (neat ? 3 : 6)), s = place(shell, th, 0.3, 0.35);
        extras.push(clump(s.p, s.n.clone().multiplyScalar(0.35).add(new THREE.Vector3(Math.sin(th) * 0.2, -0.9, Math.cos(th) * 0.3)), s.n, (neat ? 0.25 : 0.38) + r() * 0.1, 0.15, dk, c1));
      }
      for (const sd of [-1, 1]) { // locks in front of the ears, hanging straight down along the cheek
        const s = place(shell, sd * 1.2, 0.08, 0.2);
        extras.push(clump(s.p, new THREE.Vector3(sd * 0.05, -1, 0.1), s.n, neat ? 0.26 : 0.38, 0.12, dk, c1, 0.4, 0.06));
      }
      return { shell, extras, shine: 0.7 };
    }
    case "animeSwept": { // a long fringe swept across one eye, layered clumps toward the back
      const shell: ShellOpt = { hairline: (th) => MALE(th) - 0.06 * gauss(wrapA(th) + 0.3, 0.5), thick: (_p, th, t) => 0.09 + 0.06 * sm(0, 0.5, t) + 0.05 * gauss(wrapA(th) + 0.4, 0.5) * gauss(t - 0.2, 0.2) + ridges(th, t, 22, 0.012) };
      const extras: THREE.BufferGeometry[] = [], dk = c0.clone().multiplyScalar(0.82);
      for (let k = 0; k < 6; k++) { // the sweep: from the part on the right, across and down over the left side of the face
        const th = 0.7 - k * 0.32, s = place(shell, th, 0.12 + k * 0.01, 0.35);
        extras.push(clump(s.p, new THREE.Vector3(-0.55 - k * 0.05, -0.85, 0.32), s.n, 0.4 + (k > 1 && k < 5 ? 0.12 : 0), 0.15, dk, c1, 0.38, 0.12));
      }
      for (let k = 0; k < 10; k++) { // layered clumps sweeping back over the crown
        const th = -1.6 + (k / 9) * 3.2 + (r() - 0.5) * 0.2, t = 0.4 + r() * 0.4, s = place(shell, th, t, 0.35);
        extras.push(clump(s.p, s.n.clone().multiplyScalar(0.4).add(new THREE.Vector3(Math.sin(th) * 0.3, 0.2, -0.9)), s.n, 0.38 + r() * 0.12, 0.17, dk, c1, 0.4, -0.2));
      }
      for (let k = 0; k < 6; k++) { const th = Math.PI - 1.1 + k * 0.44, s = place(shell, th, 0.3, 0.35); extras.push(clump(s.p, new THREE.Vector3(Math.sin(th) * 0.25, -0.9, Math.cos(th) * 0.35), s.n, 0.4, 0.16, dk, c1)); }
      return { shell, extras, shine: 0.8 };
    }
    case "animeLong": { // long straight hair with blunt bangs and long locks framing the face
      const shell: ShellOpt = { hairline: GIRL, thick: (p, th, t) => { const a = Math.abs(wrapA(th)); return 0.09 + 0.05 * sm(0, 0.5, t) + 0.06 * (1 - sm(0.15, 0.7, p.y)) * sm(0.9, 1.3, a) + ridges(th, t, 30, 0.01); } };
      const back = new THREE.CapsuleGeometry(0.36, 1.9, 8, 20); back.scale(2.05, 1, 0.55); back.translate(0, -0.7, -0.72); back.deleteAttribute("uv");
      const extras: THREE.BufferGeometry[] = [paint(back, c0)], dk = c0.clone().multiplyScalar(0.85);
      for (let k = 0; k < 9; k++) { // the bangs: wide soft clumps over the forehead, the middle ones longest, the outer ones curving in
        const u = k / 8 - 0.5, th = u * 1.5, s = place(shell, th, 0.1 + 0.03 * Math.abs(u), 0.3);
        extras.push(clump(s.p, new THREE.Vector3(-u * 0.25, -1, 0.42), s.n, 0.36 - Math.abs(u) * 0.1 + (k % 2) * 0.04, 0.17, dk, c1, 0.4, 0.14));
      }
      for (const sd of [-1, 1]) for (let k = 0; k < 2; k++) { // long locks either side of the face, down past the chin
        const s = place(shell, sd * (1.05 + k * 0.28), 0.1, 0.3);
        extras.push(clump(s.p, new THREE.Vector3(sd * 0.06, -1, 0.04), s.n, 1.05 - k * 0.2, 0.13, dk, c1, 0.75, 0.04));
      }
      return { shell, extras, shine: 0.9 };
    }
    default: return { shell: null, extras: [] };
  }
};
/** short hair left showing under a hat */
const UNDER_HAT: ShellOpt = { hairline: MALE, thick: () => 0.035, maxY: 0.9 };

const hairMaterial = (color: string, shine = 1) => new THREE.MeshStandardMaterial({ color: "#ffffff", map: strandTexture(color, shine), roughness: 0.6 });
const partsMaterial = () => new THREE.MeshStandardMaterial({ color: "#ffffff", vertexColors: true, roughness: 0.62 });
const mesh = (grp: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; grp.add(m); return m; };

/** one geometry for crowds (instanced): a short cut or a bob, no texture */
export const crowdHairGeometry = (kind: "short" | "bob" | "ponytail") => {
  const p = styleParts(kind === "short" ? "sidePart" : kind, "#808080");
  const geos = [shellGeometry({ ...p.shell!, NI: 40, NJ: 12 }), ...p.extras.map((g) => { const q = g.clone(); q.deleteAttribute("color"); return q; })];
  geos.forEach((g) => { if (g.getAttribute("uv")) g.deleteAttribute("uv"); });
  return mergeGeometries(geos.map((g) => g.index ? g.toNonIndexed() : g))!;
};

const add = (grp: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], rot: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...rot); m.scale.set(...s);
  m.castShadow = true;
  grp.add(m);
  return m;
};
const cap = (r: number, h: number, seg = 24) => { const g = new THREE.SphereGeometry(r, seg, 8, 0, Math.PI * 2, 0, Math.PI / 2); g.scale(1, h / r, 1); return g; };

export const buildHair = (style: HairStyle, color: string, color2?: string, accent?: string) => {
  const grp = new THREE.Group();
  if (style === "bald") return grp;
  const parts = styleParts(style, color, color2);
  if (parts.shell) {
    mesh(grp, shellGeometry(parts.shell), hairMaterial(color, parts.shine ?? 1));
    if (parts.extras.length) {
      const geos = parts.extras.map((g) => (g.getAttribute("color") ? g : paint(g, new THREE.Color(color))));
      mesh(grp, mergeGeometries(geos.map((g) => (g.index ? g.toNonIndexed() : g)))!, partsMaterial());
    }
    return grp;
  }
  // hats: the hat over a little short hair at the sides and the back
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.75 });
  const R = 0.66;
  const under = (c: string) => mesh(grp, shellGeometry(UNDER_HAT), hairMaterial(c, 0.3));
  switch (style) {
    case "rainHat": // a domed hat with a wide brim, lower at the back
      under(color2 ?? "#2a2018");
      add(grp, cap(R + 0.04, 0.6, 20), mat, [0, 0.8, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.42, R + 0.5, 0.09, 24), mat, [0, 0.82, -0.06], [-0.12, 0, 0]);
      break;
    case "cap": // baseball cap: smooth crown, a dark band, a stiff brim forward (color2 = brim)
    case "truckerCap": { // white crown at the back, front panel and brim in color2
      under("#1e1814");
      const smooth = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
      const front = new THREE.MeshStandardMaterial({ color: color2 ?? color, roughness: 0.7 });
      const cr = 0.65, y = 0.9;
      add(grp, cap(cr, 0.48, 28), smooth, [0, y, 0]);
      if (style === "truckerCap") add(grp, new THREE.SphereGeometry(cr + 0.01, 28, 8, 0, Math.PI, 0, Math.PI / 2), front, [0, y, 0], [0, 0, 0], [1, 0.48 / (cr + 0.01), 1]);
      add(grp, new THREE.CylinderGeometry(cr + 0.012, cr + 0.012, 0.08, 28), new THREE.MeshStandardMaterial({ color: accent ?? "#1a1c24", roughness: 0.8 }), [0, y, 0]);
      const brim = new THREE.CylinderGeometry(0.5, 0.5, 0.06, 24, 1, false, -Math.PI / 2, Math.PI); // a half-disc visor
      add(grp, brim, front, [0, y + 0.01, 0.5], [0.16, 0, 0], [1.05, 1, 1.15]);
      add(grp, new THREE.SphereGeometry(0.06, 10, 6), smooth, [0, y + 0.48, 0]); // the button on top
      break;
    }
    case "silkHat": { // a showman's silk top hat: tall crown flaring a little at the top, a band (color2), a round brim curled up at the sides
      under(accent ?? "#2a1a12");
      const silk = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.1 });
      const band = new THREE.MeshStandardMaterial({ color: color2 ?? "#7a1a22", roughness: 0.5, metalness: 0.2 });
      const y0 = 1.0, H = 1.25;
      add(grp, new THREE.CylinderGeometry(0.66, 0.6, H, 32), silk, [0, y0 + H / 2, 0]);
      add(grp, new THREE.CylinderGeometry(0.665, 0.665, 0.02, 32), silk, [0, y0 + H + 0.005, 0]);
      add(grp, new THREE.CylinderGeometry(0.615, 0.605, 0.24, 32), band, [0, y0 + 0.2, 0]);
      add(grp, new THREE.BoxGeometry(0.1, 0.2, 0.06), band, [0.42, y0 + 0.2, 0.45], [0, Math.PI / 4, 0]);   // the bow on the band
      const brim = new THREE.TorusGeometry(0.9, 0.07, 8, 40); brim.rotateX(Math.PI / 2);
      add(grp, brim, silk, [0, y0 + 0.03, 0], [0, 0, 0], [1, 1, 0.92]);
      add(grp, new THREE.CylinderGeometry(0.9, 0.9, 0.05, 40), silk, [0, y0, 0], [0, 0, 0], [1, 1, 0.92]);
      break;
    }
    case "topHat": { // a die for a hat: square crown with white pips, square brim (accent = pip colour)
      under("#2a2018");
      const pip = new THREE.MeshStandardMaterial({ color: accent ?? "#f2f2f2", roughness: 0.6 });
      const W = 1.3, H = 1.35, y0 = 1.04;
      add(grp, new THREE.BoxGeometry(2.0, 0.08, 1.9), mat, [0, y0, 0]);
      add(grp, new THREE.BoxGeometry(W, H, W), mat, [0, y0 + H / 2, 0]);
      const disc = new THREE.CircleGeometry(0.13, 20);
      const yc = y0 + H / 2;
      for (const d of [-1, 0, 1]) add(grp, disc, pip, [d * 0.35, yc - d * 0.35, W / 2 + 0.01]);
      for (const sx of [-1, 1]) for (const a of [-1, 1]) for (const b of [-1, 0, 1]) add(grp, disc, pip, [sx * (W / 2 + 0.01), yc + b * 0.36, a * 0.27], [0, sx * Math.PI / 2, 0], [0.8, 1, 1]);
      add(grp, disc, pip, [0, y0 + H + 0.01, 0], [-Math.PI / 2, 0, 0]);
      break;
    }
    case "hood": { // a deep cloth hood: open in front, a soft peak over the brow, falling onto the shoulders (color2 = the dark inside)
      const cloth = new THREE.MeshStandardMaterial({ color, roughness: 0.92, side: THREE.DoubleSide });
      const inner = new THREE.MeshStandardMaterial({ color: color2 ?? new THREE.Color(color).multiplyScalar(0.35).getStyle(), roughness: 1, side: THREE.BackSide });
      const open = 0.95, R2 = 0.8;
      add(grp, new THREE.CylinderGeometry(R2, R2 + 0.12, 1.25, 28, 1, true, open, Math.PI * 2 - 2 * open), cloth, [0, 0.55, -0.02]);
      add(grp, new THREE.CylinderGeometry(R2 - 0.04, R2 + 0.08, 1.25, 28, 1, true, open, Math.PI * 2 - 2 * open), inner, [0, 0.55, -0.02]);
      add(grp, new THREE.SphereGeometry(R2, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), cloth, [0, 1.17, -0.02], [0, 0, 0], [1, 0.62, 1]);
      add(grp, new THREE.SphereGeometry(R2 - 0.04, 28, 12, 0, Math.PI * 2, 0, Math.PI / 2), inner, [0, 1.17, -0.02], [0, 0, 0], [1, 0.6, 1]);
      add(grp, new THREE.ConeGeometry(0.42, 0.5, 4), cloth, [0, 1.5, -0.35], [-0.9, Math.PI / 4, 0], [1, 1, 0.5]);              // the point at the back
      add(grp, new THREE.BoxGeometry(1.05, 0.16, 0.34), cloth, [0, 1.12, 0.62], [0.35, 0, 0]);                                   // the peak over the brow
      add(grp, new THREE.CylinderGeometry(R2 + 0.12, 1.25, 0.5, 28, 1, true, open + 0.25, Math.PI * 2 - 2 * open - 0.5), cloth, [0, -0.15, -0.02]); // the drape on the shoulders
      break;
    }
    case "beanie": { // a knitted beanie with a folded rim
      under(color2 ?? "#1e1814");
      const knit = new THREE.MeshStandardMaterial({ color, roughness: 0.9 });
      add(grp, cap(R + 0.04, 0.66, 28), knit, [0, 0.78, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.07, R + 0.07, 0.24, 28), knit, [0, 0.84, 0]);
      for (let k = 0; k < 24; k++) { const a = (k / 24) * Math.PI * 2; add(grp, new THREE.BoxGeometry(0.035, 0.22, 0.02), new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.78), roughness: 0.9 }), [Math.sin(a) * (R + 0.075), 0.84, Math.cos(a) * (R + 0.075)], [0, a, 0]); }
      break;
    }
  }
  return grp;
};
