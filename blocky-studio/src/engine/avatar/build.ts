// The blocky avatar: six rigid parts, measured on the reference (reconstruction report B, section 1).
// Units are studs. Feet at y = 0, facing +Z. "L" = the left of the character = +X.
//   legs 1x2x1 (y 0..2), torso 2x2x1 (y 2..4), arms 1x2x1 hanging from the torso top corners,
//   head = rounded cylinder r 0.6, 1.2 tall, sitting on the torso with no neck. Box edges are hard (no bevel).
import * as THREE from "three";
import type { CharacterDef } from "../../schema/cast";
import type { Pose } from "../anim/clips";
import { faceKey, type FaceOpts } from "./faces";
import { buildHair } from "./hair";
import { armSide, headTexture, legSide, stoneHeadTexture, stoneSkin, torsoFront, torsoSide } from "./outfits";
import { rng } from "../core/rng";

const HEAD_PROFILE: [number, number][] = [[0, 0], [0.36, 0], [0.52, 0.06], [0.59, 0.18], [0.6, 0.3], [0.6, 0.92], [0.57, 1.06], [0.48, 1.16], [0.32, 1.2], [0, 1.2]];
let HEAD: THREE.BufferGeometry | null = null;
export const headGeometry = () => {
  if (HEAD) return HEAD;
  // phiStart = -PI puts u = 0.5 at the front (+Z); v is remapped to be linear in height
  HEAD = new THREE.LatheGeometry(HEAD_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)), 40, -Math.PI, Math.PI * 2);
  const pos = HEAD.getAttribute("position"), uv = HEAD.getAttribute("uv");
  for (let i = 0; i < uv.count; i++) uv.setY(i, pos.getY(i) / 1.2);
  HEAD.computeVertexNormals();
  return HEAD;
};
const LIMB = new THREE.BoxGeometry(1, 2, 1);
const LEG = new THREE.BoxGeometry(0.975, 2, 1); // the two legs touch; a hairline gap reads as the seam
const TORSO = new THREE.BoxGeometry(2, 2, 1);
const ROUGH = 0.85; // avatars are matte: no visible specular in the reference
const mat = (o: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial({ roughness: ROUGH, metalness: 0, ...o });
const d2r = Math.PI / 180;

export class Avatar {
  readonly root = new THREE.Group(); // place and yaw this
  private lean = new THREE.Group(); // torsoPitch + rootY
  private head = new THREE.Group();
  private shoulder: Record<"L" | "R", THREE.Group> = { L: new THREE.Group(), R: new THREE.Group() };
  private hip: Record<"L" | "R", THREE.Group> = { L: new THREE.Group(), R: new THREE.Group() };
  private headMat!: THREE.MeshStandardMaterial;
  private legsMeshes: THREE.Object3D[] = [];
  private stoneShell: { plane: THREE.Plane; group: THREE.Group; pebbles: { m: THREE.Mesh; s: number }[] } | null = null;
  private expression = "";

  constructor(readonly def: CharacterDef, expression = "neutralTalk") {
    const { skin, outfit } = def;
    this.root.add(this.lean);
    const shadow = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; return m; };
    if (def.stone) { this.buildStone(def, expression); return; }

    // torso material order: +x, -x, +y, -y, +z (front), -z
    const fine = !def.outline; // the drawn stone peg-people stay plain
    const side = mat({ map: torsoSide(outfit.torso, fine) }), top = mat({ color: outfit.torso.color });
    const torso = shadow(new THREE.Mesh(TORSO, [side, side, top, top, mat({ map: torsoFront(outfit.torso, fine) }), side]));
    torso.position.y = 3;
    this.lean.add(torso);

    const armM = mat({ map: armSide(outfit, skin, fine) }), armTop = mat({ color: outfit.sleeves?.color ?? outfit.torso.color }), hand = mat({ color: skin });
    const legM = mat({ map: legSide(outfit, skin, fine) }), legTop = mat({ color: outfit.legs.color }), sole = mat({ color: outfit.legs.shoes ?? "#0c0a0e" });
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      // shoulder pivot at the top corner of the torso; the arm box hangs outside it
      this.shoulder[s].position.set(sx * 1, 4, 0);
      this.shoulder[s].rotation.order = "ZXY";
      const arm = shadow(new THREE.Mesh(LIMB, [armM, armM, armTop, hand, armM, armM]));
      arm.position.set(sx * 0.5, -1, 0);
      this.shoulder[s].add(arm);
      this.lean.add(this.shoulder[s]);
      this.hip[s].position.set(sx * 0.5, 2, 0);
      const leg = shadow(new THREE.Mesh(LEG, [legM, legM, legTop, sole, legM, legM]));
      leg.position.y = -1;
      this.hip[s].add(leg);
      this.legsMeshes.push(leg);
      this.lean.add(this.hip[s]);
    }

    this.head.position.set(0, 3.96, 0);
    this.headMat = mat({ roughness: 0.7 });
    const headMesh = new THREE.Mesh(headGeometry(), this.headMat);
    headMesh.castShadow = true; headMesh.receiveShadow = false; // hats must not throw a dark diagonal across the face (lesson 1)
    this.head.add(headMesh);
    this.head.add(buildHair(def.hair.style, def.hair.color, def.hair.color2, def.hair.accent));
    if (def.glasses) this.addGlasses(def.glasses);
    if (def.mustache) {
      const mm = mat({ color: def.mustache, roughness: 0.9 });
      for (const sx of [1, -1]) { const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.045, 0.17, 4, 8), mm); m.rotation.z = Math.PI / 2 + sx * 0.32; m.position.set(sx * 0.1, 0.35, 0.585); this.head.add(m); }
    }
    this.lean.add(this.head);
    if (def.outline) this.addOutline(def.outline);
    this.setExpression(expression);
  }

  /** the carved stone peg-person: same joints as the blocky body, rounded sculpted parts (after the reference's clay-like pegs) */
  private buildStone(def: CharacterDef, expression: string) {
    const seed = def.stone?.seed ?? 1, r = rng(seed * 7 + 3);
    const body = new THREE.MeshStandardMaterial({ map: stoneSkin(def.skin, seed), roughness: 0.93, metalness: 0 });
    const moss = new THREE.MeshStandardMaterial({ color: "#5d7a32", roughness: 1 }), moss2 = new THREE.MeshStandardMaterial({ color: "#7a9a3c", roughness: 1 });
    const sh = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; return m; };
    const lump = (parent: THREE.Object3D, rad: number, pos: [number, number, number], sc: [number, number, number], mat: THREE.Material = body, seg = 28) => {
      const m = sh(new THREE.Mesh(new THREE.SphereGeometry(rad, seg, Math.round(seg * 0.7)), mat)); m.position.set(...pos); m.scale.set(...sc); parent.add(m); return m;
    };
    // torso: a rounded chest over a wider belly that melts into the stump
    lump(this.lean, 1.05, [0, 3.15, 0], [1.08, 0.95, 0.8]);
    lump(this.lean, 1.15, [0, 2.25, 0.02], [1.12, 0.72, 0.88]);
    lump(this.lean, 0.42, [0, 4.0, 0], [1.3, 0.5, 1.1]); // shoulders / neck
    // arms: rounded capsules hanging from the same shoulder pivots (rest pose folds them across the chest, see setPose)
    const armGeo = new THREE.CapsuleGeometry(0.4, 1.35, 6, 16);
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      this.shoulder[s].position.set(sx * 0.95, 3.85, 0);
      this.shoulder[s].rotation.order = "ZXY";
      const arm = sh(new THREE.Mesh(armGeo, body)); arm.position.set(sx * 0.3, -0.95, 0); this.shoulder[s].add(arm);
      const hand = lump(this.shoulder[s], 0.42, [sx * 0.3, -1.75, 0.05], [1, 0.85, 1]);
      void hand;
      this.lean.add(this.shoulder[s]);
      this.hip[s].position.set(sx * 0.5, 2, 0);
      const leg = sh(new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 1.2, 6, 14), body)); leg.position.y = -1;
      this.hip[s].add(leg); this.legsMeshes.push(leg); this.lean.add(this.hip[s]);
    }
    // head: a ball, planar-mapped from the front so the carved face reads like the drawing
    const R = 0.78, hg = new THREE.SphereGeometry(R, 40, 28);
    const pos = hg.getAttribute("position"), uv = hg.getAttribute("uv");
    for (let i = 0; i < uv.count; i++) {
      const x = pos.getX(i), y = pos.getY(i), z = pos.getZ(i);
      const u = z > -0.05 ? 0.5 + x / (2 * R) : (x > 0 ? 0.999 : 0.001);
      uv.setXY(i, u, 0.5 + y / (2 * R));
    }
    this.head.position.set(0, 4.0, 0);
    this.headMat = new THREE.MeshStandardMaterial({ roughness: 0.92, metalness: 0 });
    const hm = new THREE.Mesh(hg, this.headMat); hm.position.y = 0.72; hm.scale.set(1, 0.96, 0.94); hm.castShadow = true; hm.receiveShadow = false;
    this.head.add(hm);
    const hair = buildHair(def.hair.style, def.hair.color, def.hair.color2, def.hair.accent);
    if (def.hair.style === "topHat") { hair.scale.setScalar(0.95); hair.position.y = 0.36; } else { hair.scale.setScalar(1.22); hair.position.y = -0.08; }
    hair.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && def.hair.style !== "topHat") m.material = body; });
    this.head.add(hair);
    this.lean.add(this.head);
    // moss: soft green cushions on the head, shoulders and belly
    const nm = Math.round((def.stone?.moss ?? 0.5) * 7);
    const spots: [THREE.Object3D, number, number, number, number][] = [[this.head, 0, 1.45, -0.1, 0.35], [this.head, 0.45, 1.25, -0.2, 0.28], [this.lean, -0.9, 3.9, 0.1, 0.34], [this.lean, 0.95, 3.85, 0.15, 0.3], [this.lean, -0.8, 1.7, 0.6, 0.4], [this.lean, 0.7, 1.75, 0.55, 0.36], [this.lean, 0.1, 1.6, 0.8, 0.3]];
    for (let k = 0; k < nm; k++) {
      const [p, x, y, z, s] = spots[Math.floor(r() * spots.length)];
      lump(p, s, [x + (r() - 0.5) * 0.2, y, z], [1.3, 0.45, 1.1], r() < 0.5 ? moss : moss2, 10);
    }
    this.setExpression(expression);
  }

  /** inverted-hull outline: a slightly larger back-face copy of every part, in one flat colour */
  private addOutline(color: string, t = 0.07) {
    const m = new THREE.MeshBasicMaterial({ color, side: THREE.BackSide });
    const parts: THREE.Mesh[] = [];
    this.root.traverse((o) => { if ((o as THREE.Mesh).isMesh) parts.push(o as THREE.Mesh); });
    for (const p of parts) {
      p.geometry.computeBoundingBox();
      const b = p.geometry.boundingBox!, size = new THREE.Vector3(), c = new THREE.Vector3();
      b.getSize(size); b.getCenter(c);
      const hull = new THREE.Mesh(p.geometry, m);
      const s = (v: number) => (v > 1e-3 ? (v + 2 * t) / v : 1);
      hull.scale.set(s(size.x), s(size.y), s(size.z));
      hull.position.copy(c).multiply(new THREE.Vector3(1 - hull.scale.x, 1 - hull.scale.y, 1 - hull.scale.z));
      p.add(hull);
    }
  }

  showLegs(v: boolean) { for (const l of this.legsMeshes) l.visible = v; }

  /** spectacles: two rectangular rims over the drawn eyes, a bridge, temples back to the ears, faint lenses */
  private addGlasses(color: string) {
    const fm = mat({ color, roughness: 0.4, metalness: 0.3 }), g = new THREE.Group();
    const lens = new THREE.MeshStandardMaterial({ color: "#cfe6ff", transparent: true, opacity: 0.18, roughness: 0.05, depthWrite: false });
    for (const sx of [1, -1]) {
      const cx = sx * 0.165, w = 0.25, h = 0.19, t = 0.03;
      for (const [bw, bh, x, y] of [[w + t, t, cx, h / 2], [w + t, t, cx, -h / 2], [t, h, cx - w / 2, 0], [t, h, cx + w / 2, 0]] as const) {
        const b = new THREE.Mesh(new THREE.BoxGeometry(bw, bh, 0.03), fm); b.position.set(x, y, 0); g.add(b);
      }
      const l = new THREE.Mesh(new THREE.PlaneGeometry(w, h), lens); l.position.set(cx, 0, -0.005); g.add(l);
      const temple = new THREE.Mesh(new THREE.BoxGeometry(0.03, 0.03, 0.62), fm); temple.position.set(sx * 0.315 + sx * 0.11, 0.02, -0.28); temple.rotation.y = sx * -0.38; g.add(temple);
    }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.025, 0.03), fm); bridge.position.set(0, 0.04, 0); g.add(bridge);
    g.position.set(0, 0.645, 0.6); this.head.add(g);
  }

  /** attach something to the torso (it leans and bobs with it): a school bag on the back */
  torsoAnchor() { const a = new THREE.Object3D(); this.lean.add(a); return a; }
  /** attach something to the head (it turns with it) */
  headAnchor() { const a = new THREE.Object3D(); this.head.add(a); return a; }

  /** stone grows up over the body to `h` studs above the feet (world y of the feet = baseY). 0 hides it. */
  setStone(h: number, baseY = 0) {
    if (h <= 0.001 && !this.stoneShell) return;
    if (!this.stoneShell) {
      // a thin stone skin over every part (clipped at the stone line), and pebbles stuck on the surface that pop up as the line
      // passes them: the line reads as a rough crust creeping up, never as a box or a flat cut
      const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
      const stone = new THREE.MeshStandardMaterial({ map: stoneSkin("#b3a998", 5), roughness: 0.95, clippingPlanes: [plane] });
      const pebbleMats = ["#a89d8b", "#958b7a", "#beb3a2", "#8a806f"].map((c) => new THREE.MeshStandardMaterial({ color: c, roughness: 1, flatShading: true }));
      const pebbleGeo = new THREE.DodecahedronGeometry(1, 0);
      const group = new THREE.Group();
      const parts: THREE.Mesh[] = [];
      this.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).side !== THREE.BackSide) parts.push(m); });
      const r = rng(97), pebbles: { m: THREE.Mesh; s: number }[] = [];
      for (const p of parts) {
        p.geometry.computeBoundingBox();
        const b = p.geometry.boundingBox!, size = new THREE.Vector3(), c = new THREE.Vector3();
        b.getSize(size); b.getCenter(c);
        const t = 0.035, m = new THREE.Mesh(p.geometry, stone);
        const sc = (v: number) => (v > 1e-3 ? (v + 2 * t) / v : 1);
        m.scale.set(sc(size.x), sc(size.y), sc(size.z));
        m.position.copy(c).multiply(new THREE.Vector3(1 - m.scale.x, 1 - m.scale.y, 1 - m.scale.z));
        m.castShadow = true; p.add(m);
        // pebbles on the part's box faces (not top and bottom), about one per 0.3 square studs
        const ps = p.getWorldScale(new THREE.Vector3());
        const area = 2 * (size.x * ps.x + size.z * ps.z) * size.y * ps.y, n = Math.min(60, Math.round(area / 0.3));
        for (let i = 0; i < n; i++) {
          const face = Math.floor(r() * 4), u = r() - 0.5, v = r() - 0.5;
          const q = new THREE.Vector3(
            face < 2 ? (face ? 0.5 : -0.5) * size.x : u * size.x,
            v * size.y,
            face >= 2 ? (face === 3 ? 0.5 : -0.5) * size.z : u * size.z).add(c);
          const k = new THREE.Mesh(pebbleGeo, pebbleMats[Math.floor(r() * 4)]);
          const rad = 0.07 + r() * 0.11;
          k.position.copy(q); k.rotation.set(r() * 6, r() * 6, r() * 6);
          k.scale.set(rad / ps.x, (rad * (0.6 + r() * 0.4)) / ps.y, rad / ps.z);
          k.castShadow = true; k.visible = false; p.add(k);
          pebbles.push({ m: k, s: 1 });
        }
      }
      this.stoneShell = { plane, group, pebbles };
    }
    const level = baseY + h;
    this.stoneShell.plane.constant = level; // keeps points with y <= baseY + h
    // pebbles grow in over the last 0.35 studs below the line and stay full size under it
    const w = new THREE.Vector3();
    this.root.updateMatrixWorld(true);
    for (const pb of this.stoneShell.pebbles) {
      pb.m.getWorldPosition(w);
      const g = Math.min(1, Math.max(0, (level + 0.12 - w.y) / 0.35));
      pb.m.visible = g > 0.02;
      if (pb.m.visible) { if (!pb.m.userData.base) pb.m.userData.base = pb.m.scale.clone(); pb.m.scale.copy(pb.m.userData.base).multiplyScalar(g); }
    }
  }

  /** hide everything but the head (used by the expression sheet) */
  showOnlyHead() {
    for (const c of this.lean.children) c.visible = c === this.head;
  }

  /** swap the whole face decal (instant, as in the reference) */
  setExpression(name: string, opts?: FaceOpts) {
    const key = faceKey(name, opts);
    if (key === this.expression) return;
    this.expression = key;
    this.headMat.map = this.def.stone ? stoneHeadTexture(this.def.skin, name, opts, this.def.ink ?? "#3a332c", this.def.stone.seed ?? 1) : headTexture(this.def.skin, name, opts, this.def.ink);
    if (this.faceGlow > 0) this.headMat.emissiveMap = this.headMat.map;
    this.headMat.needsUpdate = true;
  }
  private faceGlow = 0;
  /** the face drawing lights itself (glowing eyes on a dark face) */
  setFaceGlow(k: number) {
    this.faceGlow = k;
    this.headMat.emissive = new THREE.Color(k > 0 ? "#ffffff" : "#000000"); this.headMat.emissiveIntensity = k; this.headMat.emissiveMap = k > 0 ? this.headMat.map : null; this.headMat.needsUpdate = true;
  }

  /** apply a pose (degrees). Missing channels are 0 = rest. */
  setPose(p: Pose) {
    const v = (k: string) => p[k] ?? 0;
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      const fold = this.def.stone ? 1 : 0; // stone pegs rest with their arms hugging their own chest
      const pitch = v(`${s}.shoulderPitch`) + fold * 38, roll = v(`${s}.shoulderRoll`) - fold * 34;
      // roll always opens the arm outward, whether it hangs down or points up
      this.shoulder[s].rotation.set(-pitch * d2r, 0, sx * roll * d2r * (Math.cos(pitch * d2r) >= 0 ? 1 : -1));
      this.hip[s].rotation.set(-v(`${s}.hipPitch`) * d2r, 0, 0);
    }
    this.head.rotation.set(v("headPitch") * d2r, v("headYaw") * d2r, v("headRoll") * d2r, "YXZ");
    this.lean.rotation.x = v("torsoPitch") * d2r;
    this.lean.position.y = v("rootY");
  }

  /** attachment point at the end of an arm (for held props and hand VFX) */
  handAnchor(s: "L" | "R") {
    const a = new THREE.Object3D();
    a.position.set((s === "L" ? 1 : -1) * 0.5, -2, 0);
    this.shoulder[s].add(a);
    return a;
  }
}
