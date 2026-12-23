// Instanced crowds: hundreds of simplified avatars (two legs, torso, two arms, head with a drawn face, hair cap) in a
// few draw calls. Members stand, cheer, walk or run; walkers really travel across the ground and wrap around inside
// the crowd's rectangle. Every member has a face (grouped by skin and expression) and blinks.
// Everything is a function of (frame, seed).
import * as THREE from "three";
import { crowdHairGeometry } from "./hair";
import { hash01, rng } from "../core/rng";
import { headGeometry } from "./build";
import { headTexture } from "./outfits";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";
import { Tag } from "../vfx/rank";

export const PALETTES: Record<string, { shirts: string[]; legs: string[]; flag: string; hairs?: string[] }> = {
  fire: { shirts: ["#b3262a", "#f2d31c", "#1c1a1a", "#7a1218", "#8e1622", "#efe9e2", "#c0502a"], legs: ["#2b2726", "#5a3a22", "#3a3d44", "#7a3d22"], flag: "#c8201c" },
  water: { shirts: ["#35b890", "#178a86", "#7ad0e0", "#f2f2f2", "#6a3f9c", "#a8c9a8", "#2a6aa8"], legs: ["#2b2726", "#0a359c", "#577586", "#6c6768"], flag: "#1f7a70" },
  /** school uniforms: white and pale-blue shirts, navy and grey trousers */
  school: { shirts: ["#f4f4f0", "#eef2f8", "#f2f0ea", "#dce8f6", "#f4f4f0"], legs: ["#1e2a4a", "#2a3550", "#4a4e58", "#1e2a4a"], flag: "#1e2a4a" },
  /** college: everyday clothes */
  college: { shirts: ["#c83a3a", "#2a6ac8", "#e8e4dc", "#3a3a3e", "#e8a83a", "#4aa86a", "#8a4ac8", "#f2f2f2", "#1e7a8a"], legs: ["#2a3a5a", "#1c1c20", "#6a6a70", "#4a5a7a", "#8a7a5a"], flag: "#2a6ac8" },
  /** the sky city's citizens: white, ivory, gold, pale blue and silver robes */
  aether: { shirts: ["#f4efe6", "#e8dcc0", "#d8b04a", "#cfd6e0", "#e6e8f0", "#b8c8e0", "#f2ead8"], legs: ["#e8e2d6", "#c8c0b0", "#8a96a8", "#d8dae2"], flag: "#d8b04a" },
  /** the Under-Silt: ash-grey, rust and brown work clothes */
  silt: { shirts: ["#5a5248", "#4a4a52", "#6a5440", "#7a5a3a", "#3e3a36", "#5e544a"], legs: ["#3a342e", "#2e2c30", "#4a4036", "#2a2622"], flag: "#7a5a3a" },
  /** a busy city street: bright everyday clothes */
  /** commuters at night: coats and jackets in navy, charcoal, camel, olive, grey, wine */
  commute: { shirts: ["#2a3244", "#3a3c42", "#8a6e4e", "#4a5240", "#5a5a62", "#5a2a32", "#6a6458", "#2c2e34", "#7a7a80"], legs: ["#24262c", "#2e3440", "#3a3630", "#4a4e58", "#1c1c20"], flag: "#2a3244",
    hairs: ["#17120f", "#221812", "#2e1e14", "#3a2418", "#4a3a2c", "#5a5c60", "#7a7a7c"] },
  city: { shirts: ["#e8742a", "#2a8ad8", "#f2f2ee", "#d83a4a", "#3aa86a", "#f2c230", "#8a4ac8", "#1e2a3a", "#e87aa8", "#4ac8c8"], legs: ["#2a3a5a", "#1c1c20", "#5a6a8a", "#7a6a4a", "#3a3a3e"], flag: "#2a8ad8" },
};
const SKINS = ["#e8c6a2", "#d7a07c", "#c98f66", "#8a5a3a", "#f0d2b4", "#4a2c22"];
const HAIRS = ["#17120f", "#3a2418", "#7a3a22", "#c9a878", "#e3cf7a", "#c4201a", "#6a6e74"];
/** the faces a crowd wears, by mood */
export const MOODS: Record<string, string[]> = {
  calm: ["happyArcs", "neutralTalk", "dotSmile", "blank", "bigHappy"],
  worried: ["worried", "blank", "nervous", "neutralTalk"],
  panic: ["scream", "worried", "hollowShock", "nervous", "scream"],
  cheer: ["bigHappy", "laugh", "happyArcs", "bigHappy"],
  stunned: ["blank", "hollowShock", "blank", "worried"],
  mock: ["mockLaugh", "laugh", "evilGrin", "bigHappy", "laugh"],
  shocked: ["shocked", "hollowShock", "mouthSmall", "shocked"],
  scared: ["worried", "nervous", "shocked", "scream"],
  bored: ["blank", "deadpan", "neutralTalk", "blank"],
  /** glued to a screen: blank stares and small smiles */
  screen: ["blank", "dotSmile", "neutralTalk", "blank", "deadpan"],
};

export type CrowdSpec = {
  palette: "fire" | "water" | "school" | "college" | "aether" | "silt" | "city" | "commute";
  /** floating rank tags over heads (see the shots schema) */
  tags?: { fraction?: number; size?: number; stealAt?: number; stealTo?: [number, number, number]; returnAt?: number; style?: string; dead?: boolean };
  /** fraction that have wings on their backs, and the wing colours to pick from */
  wings?: number;
  wingColors?: string[];
  count: number;
  /** ground rectangle [x0, z0, x1, z1] (not needed with ring) */
  area?: [number, number, number, number];
  /** degrees; 0 faces +Z */
  facing?: number;
  /** fraction that cheer (arms-up loop), and fraction carrying spears */
  cheer?: number;
  spears?: number;
  seed?: number;
  /** which faces the members wear (default calm; cheer > 0.4 defaults to cheer) */
  mood?: string;
  /** fraction that walk (0..1); they travel along walkDir (degrees, default = facing), half of them the other way if bothWays */
  walk?: number;
  walkDir?: number;
  bothWays?: boolean;
  /** studs per frame (walk 0.2, run 0.42) and running pose */
  speed?: number;
  run?: boolean;
  /** members on a grid of [columns, rows] over the area (desks in a classroom) instead of scattered */
  grid?: [number, number];
  /** seated, on seats this high (legs straight forward) */
  sit?: number;
  /** lift off the ground */
  y?: number;
  /** seated around a ring of tiered stands instead of a rectangle: centre, inner and outer radius, angles (degrees, 0 = +Z),
   *  tier depth and rise. Members face the centre. */
  ring?: { c: [number, number]; r0: number; r1: number; a0: number; a1: number; tier?: [number, number]; seat?: number; skip?: number[] };
  /** fraction holding a phone at chest height, head bowed over it */
  phones?: number;
  /** from this frame (plus a per-member lag of up to 24 frames) the phones go into pockets and the heads come up and look round */
  phonesOffAt?: number;
  /** fraction with a gauze wrap round the head and a plaster on the cheek */
  bandages?: number;
};

const ZERO = new THREE.Matrix4().makeScale(0, 0, 0);
export const buildCrowd = (spec: CrowdSpec) => {
  const n = spec.count, seed = spec.seed ?? 1, r = rng(seed), pal = PALETTES[spec.palette];
  const g = new THREE.Group();
  const m = (roughness = 0.85) => new THREE.MeshStandardMaterial({ roughness });
  const mk = (geo: THREE.BufferGeometry, count = n) => {
    const im = new THREE.InstancedMesh(geo, m(), count);
    im.castShadow = true; im.receiveShadow = true; im.frustumCulled = false;
    g.add(im);
    return im;
  };
  const leg = () => new THREE.BoxGeometry(0.975, 2, 1).translate(0, -1, 0); // pivot at the hip
  const legL = mk(leg()), legR = mk(leg()), torso = mk(new THREE.BoxGeometry(2, 2, 1));
  const armL = mk(new THREE.BoxGeometry(1, 2, 1).translate(0.5, -1, 0)), armR = mk(new THREE.BoxGeometry(1, 2, 1).translate(-0.5, -1, 0));
  const hairS = mk(crowdHairGeometry("short")), hairB = mk(crowdHairGeometry("bob")), hair = hairS;
  const [x0, z0, x1, z1] = spec.area ?? [0, 0, 1, 1], W = Math.max(0.01, x1 - x0), D = Math.max(0.01, z1 - z0);
  const faces = MOODS[spec.mood ?? ((spec.cheer ?? 0) > 0.4 ? "cheer" : "calm")] ?? MOODS.calm;
  const baseYaw = ((spec.facing ?? 0) * Math.PI) / 180, walkYaw = ((spec.walkDir ?? spec.facing ?? 0) * Math.PI) / 180;
  const speed = spec.speed ?? (spec.run ? 0.42 : 0.2), stride = spec.run ? 6.5 : 4.6;
  // ring.seat: distinct seats this far apart along each tier (no two people in one place); ring.skip: angles (degrees) left as aisles
  const slots: [number, number][] = [];
  if (spec.ring?.seat) {
    const q = spec.ring, [dep] = q.tier ?? [3, 1.6], nt = Math.max(1, Math.floor((q.r1 - q.r0) / dep));
    for (let t = 0; t < nt; t++) {
      const rad = q.r0 + (t + 0.5) * dep, step = (q.seat! / rad) * (180 / Math.PI), m = Math.floor((q.a1 - q.a0) / step);
      for (let k = 0; k <= m; k++) { const a = q.a0 + (q.a1 - q.a0 - m * step) / 2 + k * step; if (!(q.skip ?? []).some((s) => Math.abs(a - s) < step * 0.75)) slots.push([t, a]); }
    }
    for (let k = slots.length - 1; k > 0; k--) { const j = Math.floor(hash01(k * 31 + 5, seed + 11) * (k + 1)); [slots[k], slots[j]] = [slots[j], slots[k]]; }
  }
  const who = Array.from({ length: n }, (_, i) => {
    const walking = r() < (spec.walk ?? 0), back = !!spec.bothWays && r() < 0.5;
    const gx = spec.grid ? (i % spec.grid[0]) : 0, gz = spec.grid ? Math.floor(i / spec.grid[0]) : 0;
    const px = spec.grid ? x0 + ((gx + 0.5) * W) / spec.grid[0] + (r() - 0.5) * 0.3 : x0 + r() * W, pz = spec.grid ? z0 + ((gz + 0.5) * D) / spec.grid[1] : z0 + r() * D;
    let rx = px, rz = pz, ry = 0, ryaw = baseYaw + (r() - 0.5) * (spec.grid ? 0.15 : 0.5);
    if (spec.ring) {
      const q = spec.ring, [dep, rise] = q.tier ?? [3, 1.6], nt = Math.max(1, Math.floor((q.r1 - q.r0) / dep)), rt = Math.floor(r() * nt), ra = q.a0 + r() * (q.a1 - q.a0);
      const sl = slots.length ? slots[i % slots.length] : null, t = sl ? sl[0] : rt;
      const ang = ((sl ? sl[1] : ra) * Math.PI) / 180, rad = q.r0 + (t + 0.5) * dep;
      rx = q.c[0] + Math.sin(ang) * rad; rz = q.c[1] + Math.cos(ang) * rad; ry = t * rise; ryaw = ang + Math.PI + (r() - 0.5) * 0.3;
    }
    return {
      x: rx, z: rz, ty: ry, yaw: ryaw, walking: walking && !spec.ring, travel: walkYaw + (back ? Math.PI : 0),
      cheer: !walking && r() < (spec.cheer ?? 0.15), spear: r() < (spec.spears ?? 0), phase: r() * 12, rate: 0.8 + r() * 0.45, i,
      skin: Math.floor(r() * SKINS.length), face: Math.floor(r() * faces.length), slot: 0, bob: hash01(i * 7 + 3, seed) < 0.4,
    };
  });
  const c = new THREE.Color();
  who.forEach((w, i) => {
    const shirt = pal.shirts[Math.floor(r() * pal.shirts.length)], legc = pal.legs[Math.floor(r() * pal.legs.length)];
    torso.setColorAt(i, c.set(shirt)); armL.setColorAt(i, c.set(shirt)); armR.setColorAt(i, c.set(shirt));
    legL.setColorAt(i, c.set(legc)); legR.setColorAt(i, c.set(legc));
    const hs = (pal as { hairs?: string[] }).hairs ?? HAIRS, hc = hs[Math.floor(r() * hs.length)]; hairS.setColorAt(i, c.set(hc)); hairB.setColorAt(i, c);
  });
  // heads: one instanced mesh per (skin, face), so every member has a drawn face and the group can blink
  const groups = new Map<string, { im: THREE.InstancedMesh; mat: THREE.MeshStandardMaterial; skin: string; face: string; k: number }>();
  const tally = new Map<string, number>();
  for (const w of who) { const key = w.skin + ":" + w.face; w.slot = tally.get(key) ?? 0; tally.set(key, w.slot + 1); }
  let gi = 0;
  for (const [key, count] of tally) {
    const [s, f] = key.split(":").map(Number), mat = new THREE.MeshStandardMaterial({ roughness: 0.7, map: headTexture(SKINS[s], faces[f]) });
    const im = new THREE.InstancedMesh(headGeometry(), mat, count);
    im.castShadow = true; im.frustumCulled = false; g.add(im);
    groups.set(key, { im, mat, skin: SKINS[s], face: faces[f], k: gi++ });
  }
  // spears: pole + square flag, standing beside the carrier
  const carriers = who.filter((w) => w.spear && !w.walking);
  if (carriers.length) {
    const poles = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.09, 0.09, 8.5, 6).translate(0, 4.25, 0), new THREE.MeshStandardMaterial({ color: "#6a4a32", roughness: 0.8 }), carriers.length);
    const flags = new THREE.InstancedMesh(new THREE.BoxGeometry(1.3, 0.9, 0.05).translate(0.7, 7.7, 0), new THREE.MeshStandardMaterial({ color: pal.flag, roughness: 0.8 }), carriers.length);
    const tips = new THREE.InstancedMesh(new THREE.ConeGeometry(0.2, 0.8, 5).translate(0, 8.9, 0), new THREE.MeshStandardMaterial({ color: "#2a2422", roughness: 0.5 }), carriers.length);
    const M = new THREE.Matrix4();
    carriers.forEach((w, k) => {
      M.makeRotationY(w.yaw).setPosition(w.x + Math.cos(w.yaw) * 1.6, 0, w.z - Math.sin(w.yaw) * 1.6);
      poles.setMatrixAt(k, M); flags.setMatrixAt(k, M); tips.setMatrixAt(k, M);
    });
    for (const im of [poles, flags, tips]) { im.castShadow = true; im.frustumCulled = false; g.add(im); }
  }

  // wings: one merged pair of feather fans per member, coloured per member (crowds keep them still)
  const wingWho = who.filter((w) => hash01(w.i * 5 + 2, seed + 9) < (spec.wings ?? 0));
  let wingIM: THREE.InstancedMesh | null = null;
  if (wingWho.length) {
    const sh = new THREE.Shape(); sh.moveTo(0, 0); sh.quadraticCurveTo(0.55, 0.12, 0.5, 0.55); sh.quadraticCurveTo(0.45, 0.88, 0, 1); sh.quadraticCurveTo(-0.45, 0.88, -0.5, 0.55); sh.quadraticCurveTo(-0.55, 0.12, 0, 0);
    const parts: THREE.BufferGeometry[] = [];
    for (const sx of [1, -1]) for (let k = 0; k < 9; k++) {
      const u = k / 8, a = ((165 - 120 * u) * Math.PI) / 180, L = 1.4 + 1.2 * Math.sin(u * Math.PI * 0.85);
      const f = new THREE.ExtrudeGeometry(sh, { depth: 0.05, bevelEnabled: false, curveSegments: 3 });
      f.scale(0.5, L, 1); f.rotateZ(-sx * a); f.rotateY(sx * 0.45); f.translate(sx * (0.3 + u * 0.9), 0.1 + u * 0.8, -0.05 * k);
      f.deleteAttribute("uv"); parts.push(f);
    }
    const geo = mergeGeometries(parts); geo.translate(0, 3.55, -0.6);
    wingIM = new THREE.InstancedMesh(geo, new THREE.MeshStandardMaterial({ roughness: 0.6, side: THREE.DoubleSide }), wingWho.length);
    wingIM.castShadow = true; wingIM.frustumCulled = false;
    const wc = spec.wingColors ?? (spec.palette === "silt" ? ["#8d8a86", "#7d7a76"] : ["#e8c25a", "#cfd6e0", "#f3ecd8", "#cfd6e0", "#8d8a86"]);
    wingWho.forEach((w, k) => { (w as typeof w & { wk: number }).wk = k; wingIM!.setColorAt(k, c.set(wc[Math.floor(hash01(w.i * 3 + 1, seed) * wc.length)])); });
    g.add(wingIM);
  }
  // rank tags: one sprite per tagged member, a random three-digit rank
  const tagged = spec.tags ? who.filter((w) => hash01(w.i * 11 + 4, seed + 21) < (spec.tags!.fraction ?? 1)).map((w) => {
    const t = new Tag(spec.tags!.size ?? 0.75), num = String(100 + Math.floor(hash01(w.i * 13 + 7, seed + 5) * 880));
    g.add(t.group); return { w, t, num, lag: Math.floor(hash01(w.i * 17 + 9, seed) * 18) };
  }) : [];
  // phones in hands (a dark slab and a softly lit screen), gauze wraps and cheek plasters
  const phoneWho = who.filter((w) => hash01(w.i * 19 + 5, seed + 3) < (spec.phones ?? 0)), phoneIdx = new Map(phoneWho.map((w, k) => [w.i, k]));
  let phoneIM: THREE.InstancedMesh | null = null, screenIM: THREE.InstancedMesh | null = null;
  if (phoneWho.length) {
    phoneIM = new THREE.InstancedMesh(new THREE.BoxGeometry(0.5, 0.08, 0.9), new THREE.MeshStandardMaterial({ color: "#1a1a1e", roughness: 0.3, metalness: 0.4 }), phoneWho.length);
    screenIM = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.42, 0.8).rotateX(-Math.PI / 2).translate(0, 0.045, 0), new THREE.MeshStandardMaterial({ color: "#a8c8ee", emissive: "#7aa8e0", emissiveIntensity: 0.45, roughness: 0.3 }), phoneWho.length);
    for (const im of [phoneIM, screenIM]) { im.frustumCulled = false; g.add(im); } phoneIM.castShadow = true;
  }
  const bandWho = who.filter((w) => hash01(w.i * 23 + 7, seed + 4) < (spec.bandages ?? 0)), bandIdx = new Map(bandWho.map((w, k) => [w.i, k]));
  let bandIM: THREE.InstancedMesh | null = null, plasterIM: THREE.InstancedMesh | null = null;
  if (bandWho.length) {
    bandIM = new THREE.InstancedMesh(new THREE.CylinderGeometry(0.66, 0.66, 0.26, 20).rotateZ(0.06).translate(0, 1.0, 0), new THREE.MeshStandardMaterial({ color: "#f4f2ec", roughness: 0.95 }), bandWho.length);
    plasterIM = new THREE.InstancedMesh(mergeGeometries([new THREE.BoxGeometry(0.36, 0.14, 0.04).rotateZ(0.5), new THREE.BoxGeometry(0.36, 0.14, 0.04).rotateZ(-0.5)]).translate(-0.3, 0.42, 0.62), new THREE.MeshStandardMaterial({ color: "#e8b890", roughness: 0.8 }), bandWho.length);
    for (const im of [bandIM, plasterIM]) { im.frustumCulled = false; g.add(im); }
  }
  const headPos = new THREE.Vector3(), arc = (a: THREE.Vector3, b: number[], u: number, out: THREE.Vector3) => {
    const e = u * u * (3 - 2 * u); out.set(a.x + (b[0] - a.x) * e, a.y + (b[1] - a.y) * e + Math.sin(u * Math.PI) * 3, a.z + (b[2] - a.z) * e); return out;
  };
  const base = new THREE.Matrix4(), local = new THREE.Matrix4(), rot = new THREE.Matrix4(), out = new THREE.Matrix4(), tilt = new THREE.Matrix4();
  const put = (im: THREE.InstancedMesh, i: number, x: number, y: number, z: number, rx = 0, ry = 0) => {
    local.makeTranslation(x, y, z);
    if (ry) local.multiply(rot.makeRotationY(ry));
    if (rx) local.multiply(rot.makeRotationX(rx));
    im.setMatrixAt(i, out.multiplyMatrices(base, local));
  };
  const wrap = (v: number, lo: number, span: number) => lo + ((((v - lo) % span) + span) % span);
  const update = (f: number) => {
    for (const w of who) {
      let up = 0, upR = 0, bob = 0, swing = 0, x = w.x, z = w.z, yaw = w.yaw;
      if (w.walking) {
        const dist = speed * w.rate * f + w.phase * 3;
        // walk to the end of the rectangle, turn round, walk back (no popping from one end to the other)
        const alongX = Math.abs(Math.sin(w.travel)) > Math.abs(Math.cos(w.travel)), L = alongX ? W : D, sign = (alongX ? Math.sin(w.travel) : Math.cos(w.travel)) >= 0 ? 1 : -1;
        const s0 = alongX ? w.x - x0 : w.z - z0, u = wrap(s0 + sign * dist, 0, 2 * L), fwd = u < L, s = fwd ? u : 2 * L - u;
        if (alongX) x = x0 + s; else z = z0 + s;
        yaw = alongX ? (fwd ? Math.PI / 2 : -Math.PI / 2) : fwd ? 0 : Math.PI;
        const ph = (dist / stride) * Math.PI * 2;
        swing = Math.sin(ph) * (spec.run ? 0.96 : 0.61); bob = 0.08 * Math.abs(Math.sin(ph));
        up = spec.run ? -0.7 : -swing * 0.85; upR = spec.run ? -0.7 : swing * 0.85;
      } else if (w.cheer) {
        const t = ((f * w.rate + w.phase) / 12) * Math.PI * 2;
        up = (162 + 12 * Math.sin(t)) * (Math.PI / 180); upR = up * 0.93;
        bob = 0.15 * Math.abs(Math.sin(t));
      } else if (hash01(w.i, seed) < 0.25) up = upR = 0.1; // a few hold their arms slightly forward
      // a phone in the right hand: arm forward at chest height, head bowed; later pocketed, head up, looking round
      let headRx = 0, headRy = 0, phoneOn = false;
      const pk = phoneIdx.get(w.i);
      if (pk !== undefined) {
        const lag = Math.floor(hash01(w.i * 29 + 3, seed) * 24), t0 = spec.phonesOffAt !== undefined ? spec.phonesOffAt + lag : Infinity;
        const u = Math.min(1, Math.max(0, (f - t0) / 12)), e = u * u * (3 - 2 * u), hold = (78 * Math.PI) / 180;
        upR = hold + (upR - hold) * e; headRx = 0.4 * (1 - e); phoneOn = u < 0.6;
        if (f > t0) headRy = Math.sin((f - t0) * 0.07 + w.phase) * 0.55 * Math.min(1, (f - t0) / 20);
      }
      const lift = (spec.y ?? 0) + (spec.sit !== undefined ? spec.sit - 1.5 : 0);
      if (spec.sit !== undefined) { swing = Math.PI / 2; bob = 0; if (!w.cheer) up = upR = 0.6; }
      base.makeRotationY(yaw).setPosition(x, bob + lift + w.ty, z);
      (w as typeof w & { cur?: THREE.Vector3 }).cur = new THREE.Vector3(x, lift + w.ty, z);
      if (w.walking && spec.run) base.multiply(tilt.makeRotationX(0.42)); // lean into the run
      if (spec.sit !== undefined) { put(legL, w.i, 0.5, 2, 0, -swing); put(legR, w.i, -0.5, 2, 0, -swing); }
      else { put(legL, w.i, 0.5, 2, 0, -swing); put(legR, w.i, -0.5, 2, 0, swing); }
      put(torso, w.i, 0, 3, 0); put(w.bob ? hairB : hairS, w.i, 0, 3.96, 0, headRx, headRy); (w.bob ? hairS : hairB).setMatrixAt(w.i, ZERO);
      put(armL, w.i, 1, 4, 0, -up); put(armR, w.i, -1, 4, 0, -upR);
      const grp = groups.get(w.skin + ":" + w.face)!;
      put(grp.im, w.slot, 0, 3.96, 0, headRx, headRy);
      if (pk !== undefined && phoneIM && screenIM) {
        if (phoneOn) { const hy = 4 - 1.7 * Math.cos(upR), hz = 1.7 * Math.sin(upR); put(phoneIM, pk, -1.25, hy + 0.2, hz + 0.05, -(upR - 0.35)); put(screenIM, pk, -1.25, hy + 0.2, hz + 0.05, -(upR - 0.35)); }
        else { phoneIM.setMatrixAt(pk, ZERO); screenIM.setMatrixAt(pk, ZERO); }
      }
      const bk = bandIdx.get(w.i);
      if (bk !== undefined && bandIM && plasterIM) { put(bandIM, bk, 0, 3.96, 0, headRx, headRy); put(plasterIM, bk, 0, 3.96, 0, headRx, headRy); }
      const wk = (w as typeof w & { wk?: number }).wk;
      if (wingIM && wk !== undefined) put(wingIM, wk, 0, 0, 0);
    }
    for (const tg of tagged) {
      const ts = spec.tags!, w = tg.w;
      const mp = (w as typeof w & { cur?: THREE.Vector3 }).cur; if (!mp) continue;
      headPos.set(mp.x, mp.y + 5.45, mp.z);
      const style = ts.style ?? "num";
      let pos = headPos, op = 1, text = tg.num, st = style, sc = 1;
      const s0 = ts.stealAt !== undefined ? ts.stealAt + tg.lag : Infinity, r0 = ts.returnAt !== undefined ? ts.returnAt + tg.lag : Infinity;
      if (f >= s0 && f < r0) {
        const u = Math.min(1, (f - s0) / 22);
        if (u < 1) { pos = arc(headPos, ts.stealTo ?? [0, 8, 0], u, new THREE.Vector3()); st = "stolen"; sc = 1 - u * 0.5; }
        else if (ts.dead) { text = "---"; st = "dead"; }
        else op = 0;
      } else if (f >= r0) {
        const u = Math.min(1, (f - r0) / 22);
        if (u < 1) { const from = new THREE.Vector3(...(ts.stealTo ?? [0, 8, 0])); pos = arc(from, [headPos.x, headPos.y, headPos.z], u, new THREE.Vector3()); sc = 0.5 + u * 0.5; st = "gold"; }
      }
      tg.t.group.position.copy(pos); tg.t.set(text, st, op, 1, sc);
    }
    for (const im of [legL, legR, torso, armL, armR, hairS, hairB]) im.instanceMatrix.needsUpdate = true;
    if (wingIM) wingIM.instanceMatrix.needsUpdate = true;
    for (const im of [phoneIM, screenIM, bandIM, plasterIM]) if (im) im.instanceMatrix.needsUpdate = true;
    const k = Math.ceil(f);
    for (const grp of groups.values()) {
      grp.im.instanceMatrix.needsUpdate = true;
      // each face group blinks on its own schedule: 3 frames shut about every 2.5 to 4 seconds
      const period = 75 + Math.floor(hash01(grp.k * 13 + 5, seed) * 45), off = Math.floor(hash01(grp.k * 7 + 1, seed) * period);
      const blink = ((k + off) % period) < 3;
      const map = headTexture(grp.skin, grp.face, blink ? { blink: true } : undefined);
      if (grp.mat.map !== map) { grp.mat.map = map; grp.mat.needsUpdate = true; }
    }
  };
  update(0);
  return { object: g, update };
};
