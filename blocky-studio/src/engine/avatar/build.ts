// The blocky avatar: six rigid parts, measured on the reference (reconstruction report B, section 1).
// Units are studs. Feet at y = 0, facing +Z. "L" = the left of the character = +X.
//   legs 1x2x1 (y 0..2), torso 2x2x1 (y 2..4), arms 1x2x1 hanging from the torso top corners,
//   head = rounded cylinder r 0.6, 1.2 tall, sitting on the torso with no neck. Box edges are hard (no bevel).
import * as THREE from "three";
import type { CharacterDef } from "../../schema/cast";
import type { Pose } from "../anim/clips";
import { faceKey, type FaceOpts } from "./faces";
import { buildHair } from "./hair";
import { armSide, headTexture, legSide, torsoFront, torsoSide } from "./outfits";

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
  private headMat: THREE.MeshStandardMaterial;
  private legsMeshes: THREE.Object3D[] = [];
  private stoneShell: { plane: THREE.Plane; group: THREE.Group } | null = null;
  private expression = "";

  constructor(readonly def: CharacterDef, expression = "neutralTalk") {
    const { skin, outfit } = def;
    this.root.add(this.lean);
    const shadow = (m: THREE.Mesh) => { m.castShadow = true; m.receiveShadow = true; return m; };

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
    this.lean.add(this.head);
    if (def.outline) this.addOutline(def.outline);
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

  /** stone grows up over the body to `h` studs above the feet (world y of the feet = baseY). 0 hides it. */
  setStone(h: number, baseY = 0) {
    if (h <= 0.001 && !this.stoneShell) return;
    if (!this.stoneShell) {
      const plane = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
      const stone = new THREE.MeshStandardMaterial({ color: "#e9e9f2", roughness: 0.95, clippingPlanes: [plane] });
      const line = new THREE.MeshBasicMaterial({ color: "#1730e0", side: THREE.BackSide, clippingPlanes: [plane] });
      const group = new THREE.Group();
      const parts: THREE.Mesh[] = [];
      this.root.traverse((o) => { const m = o as THREE.Mesh; if (m.isMesh && (m.material as THREE.Material).side !== THREE.BackSide) parts.push(m); });
      for (const p of parts) {
        p.geometry.computeBoundingBox();
        const b = p.geometry.boundingBox!, size = new THREE.Vector3(), c = new THREE.Vector3();
        b.getSize(size); b.getCenter(c);
        for (const [mat, t] of [[stone, 0.05], [line, 0.12]] as const) {
          const m = new THREE.Mesh(p.geometry, mat);
          const sc = (v: number) => (v > 1e-3 ? (v + 2 * t) / v : 1);
          m.scale.set(sc(size.x), sc(size.y), sc(size.z));
          m.position.copy(c).multiply(new THREE.Vector3(1 - m.scale.x, 1 - m.scale.y, 1 - m.scale.z));
          m.castShadow = mat === stone;
          p.add(m);
        }
      }
      this.stoneShell = { plane, group };
    }
    this.stoneShell.plane.constant = baseY + h; // keeps points with y <= baseY + h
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
    this.headMat.map = headTexture(this.def.skin, name, opts, this.def.ink);
    this.headMat.needsUpdate = true;
  }

  /** apply a pose (degrees). Missing channels are 0 = rest. */
  setPose(p: Pose) {
    const v = (k: string) => p[k] ?? 0;
    for (const s of ["L", "R"] as const) {
      const sx = s === "L" ? 1 : -1;
      const pitch = v(`${s}.shoulderPitch`), roll = v(`${s}.shoulderRoll`);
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
