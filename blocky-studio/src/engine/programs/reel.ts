// The reel program: renders a list of shots (shots.json) back to back. Each shot gets its own stage (scene, camera,
// post chain), built the first time one of its frames is requested. Everything is a pure function of the frame.
import * as THREE from "three";
import cast from "../../../data/cast.json";
import { castFile } from "../../schema/cast";
import { shotsFile, type ShotSpec } from "../../schema/shots";
import { evalClip, clips, type Pose } from "../anim/clips";
import { Avatar } from "../avatar/build";
import { EXPRESSIONS } from "../avatar/faces";
import { cameraSpeed, evalCamera } from "../camera/eval";
import { evalStep } from "../core/ease";
import { programs, type Engine, type Stage } from "../Engine";
import { applyLook, contactShadow, looks } from "../looks";
import { sets } from "../sets";
import { buildCrowd } from "../avatar/crowd";
import { vfx } from "../vfx";
import "../vfx/rocky";
import "../vfx/shadow";
import { hash01, rng } from "../core/rng";
import { roughRock } from "../sets/pegDetail";
import type { Mouth } from "../avatar/faces";
import { flicker, glitchAt, Tag } from "../vfx/rank";
import { makeErasable, type Erasable } from "../avatar/erase";
import "../vfx/heartbeat";
import "../vfx/star";
import "../vfx/unseen";
import "../vfx/falls";
import { GRANDMA_HAND } from "../vfx/grandma";
import { PARENTS_HAND } from "../sets/parentsSets";

const d2r = Math.PI / 180;
const STRIDE: Record<string, number> = { walk: 4.6, runLeaning: 6.5 }; // studs covered by one loop of the clip
const TALK: Mouth[] = ["bigD", "smallD", "o", "smallD"];                 // mouth shapes cycled while a word is spoken, 3 frames each

const SAMPLES_DEFAULT = 5; // the reference smears into about 8 discrete ghost copies
const BLUR_DEG = 0.45, BLUR_MOVE = 0.35; // per-frame camera turn (deg) / travel (studs) above which a frame is blurred

/** linear interpolation between keyed vectors at local frame f (held before the first and after the last key) */
const lerpKeys = (keys: { f: number; v: number[] }[], f: number) => {
  const ks = [...keys].sort((p, q) => p.f - q.f);
  if (f <= ks[0].f) return ks[0].v;
  for (let i = 1; i < ks.length; i++) if (f <= ks[i].f) {
    const p = ks[i - 1], q = ks[i], u = q.f === p.f ? 1 : (f - p.f) / (q.f - p.f);
    return p.v.map((v, j) => v + (q.v[j] - v) * u);
  }
  return ks[ks.length - 1].v;
};

// ---- things held in a hand. The hand anchor is the end of the arm; with the arm held forward, local +Z is up and -Y is forward.
const PM = (color: string, o: THREE.MeshStandardMaterialParameters = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.7, ...o });
const upright = (m: THREE.Mesh) => { m.rotation.x = Math.PI / 2; return m; }; // a cylinder standing on the tray / in the hand (axis along local Z)
export const HAND_PROPS: Record<string, (color?: string) => THREE.Object3D> = {
  dodgeball: (color) => { // a rubber dodgeball with two seams, held in the palm
    const g = new THREE.Group(), m = PM(color ?? "#e8402e", { roughness: 0.55 }), seam = PM("#f4f2ea", { roughness: 0.6 });
    const ball = new THREE.Mesh(new THREE.SphereGeometry(0.62, 24, 16), m); g.add(ball);
    for (const r of [0, Math.PI / 2]) { const t = new THREE.Mesh(new THREE.TorusGeometry(0.625, 0.03, 6, 40), seam); t.rotation.y = r; g.add(t); }
    g.position.set(0, -0.2, 0.62); g.traverse((o) => { o.castShadow = true; });
    return g;
  },
  gamepad: (color) => { // a game controller: body, two grips, sticks and lit buttons
    const g = new THREE.Group(), m = PM(color ?? "#1c1c22", { roughness: 0.45 });
    const body = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.5, 0.22), m); g.add(body);
    for (const sx of [-1, 1]) { const grip = new THREE.Mesh(new THREE.CapsuleGeometry(0.16, 0.36, 4, 8), m); grip.position.set(sx * 0.46, -0.3, 0); grip.rotation.z = sx * 0.35; g.add(grip); const st = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.08, 10), PM("#3a3a44")); st.rotation.x = Math.PI / 2; st.position.set(sx * 0.18, -0.08, 0.14); g.add(st); }
    for (const [x, y, c] of [[0.38, 0.1, "#3ad86a"], [0.46, 0.02, "#e8402e"], [0.3, 0.02, "#3a8ad8"], [0.38, -0.06, "#f2c230"]] as const) { const b = new THREE.Mesh(new THREE.SphereGeometry(0.04, 8, 6), new THREE.MeshStandardMaterial({ color: c, emissive: c, emissiveIntensity: 0.8 })); b.position.set(x, y, 0.12); g.add(b); }
    g.position.set(-0.4, -0.3, 0.4); g.rotation.x = -0.4;
    return g;
  },
  tray: (color) => { // a canteen tray: steel plate of rice and dal, a roti, a glass of water
    const g = new THREE.Group(), steel = PM("#c4c8cc", { metalness: 0.5, roughness: 0.35 });
    const t = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.6, 0.1), PM(color ?? "#d8dce0", { metalness: 0.4, roughness: 0.4 })); g.add(t);
    for (const [w, h, x, y] of [[2.4, 0.06, 0, 0.8], [2.4, 0.06, 0, -0.8], [0.06, 1.6, 1.2, 0], [0.06, 1.6, -1.2, 0]] as const) { const e = new THREE.Mesh(new THREE.BoxGeometry(w, h, 0.22), steel); e.position.set(x, y, 0.08); g.add(e); }
    const plate = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.5, 0.08, 20), steel)); plate.position.set(-0.45, 0, 0.1); g.add(plate);
    const rice = new THREE.Mesh(new THREE.SphereGeometry(0.32, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), PM("#f4f0e4", { roughness: 0.95 })); rice.rotation.x = Math.PI / 2; rice.position.set(-0.55, 0.08, 0.14); rice.scale.set(1, 1, 0.7); g.add(rice);
    const bowl = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.22, 16), steel)); bowl.position.set(0.45, 0.32, 0.18); g.add(bowl);
    const dal = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.23, 0.23, 0.04, 16), PM("#e0a830", { roughness: 0.5 }))); dal.position.set(0.45, 0.32, 0.27); g.add(dal);
    const roti = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.3, 0.3, 0.04, 18), PM("#d8a868"))); roti.position.set(0.5, -0.32, 0.1); g.add(roti);
    const glass = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.12, 0.45, 12), new THREE.MeshStandardMaterial({ color: "#bfe0f0", transparent: true, opacity: 0.6, roughness: 0.05 }))); glass.position.set(-0.95, 0.5, 0.28); g.add(glass);
    g.position.set(1.4, -0.25, 0.55); g.traverse((o) => { o.castShadow = true; });
    return g;
  },
  umbrella: (color) => { // a furled umbrella hanging from the fist by its crook, the tip near the ground
    const g = new THREE.Group(), cloth = PM(color ?? "#1c2230", { roughness: 0.8 }), dark = PM("#141414", { roughness: 0.5 }), metal = PM("#b8bcc2", { metalness: 0.7, roughness: 0.3 });
    const crook = new THREE.Mesh(new THREE.TorusGeometry(0.2, 0.06, 8, 16, Math.PI), dark); crook.position.set(0, 0.05, -0.2); crook.rotation.y = Math.PI / 2; g.add(crook);
    const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.045, 0.045, 1.7, 8), metal); shaft.position.y = -0.8; g.add(shaft);
    const canopy = new THREE.Mesh(new THREE.CylinderGeometry(0.16, 0.06, 1.35, 8), cloth); canopy.position.y = -0.95; g.add(canopy);
    const fold = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.17, 0.35, 8), cloth); fold.position.y = -0.4; g.add(fold);
    const strapB = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.12, 0.42), cloth); strapB.position.set(0.14, -0.55, 0); g.add(strapB);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.02, 0.25, 6), metal); tip.position.y = -1.75; g.add(tip);
    g.position.set(0, -0.1, 0.38); g.rotation.x = 0.1; g.traverse((o) => { o.castShadow = true; });
    return g;
  },
  briefcase: (color) => { // a leather briefcase carried by its handle at the side
    const g = new THREE.Group(), leather = PM(color ?? "#3a2418", { roughness: 0.45 }), metal = PM("#c8b078", { metalness: 0.8, roughness: 0.3 });
    const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 14, Math.PI), leather); handle.rotation.y = Math.PI / 2; handle.position.y = -0.2; g.add(handle);
    const body = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.95, 1.4), leather); body.position.y = -0.72; g.add(body);
    for (const z of [-0.4, 0.4]) { const lock = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.1, 0.16), metal); lock.position.set(0, -0.3, z); g.add(lock); }
    const seam = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.03, 1.42), PM("#1e140e")); seam.position.y = -0.42; g.add(seam);
    g.position.set(0, -0.05, 0.05); g.traverse((o) => { o.castShadow = true; });
    return g;
  },
  phone: (color) => {
    const g = new THREE.Group();
    g.add(new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.08, 0.86), PM(color ?? "#18181c", { roughness: 0.3, metalness: 0.4 })));
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.78), new THREE.MeshStandardMaterial({ color: "#9ac8ff", emissive: "#6aa8ff", emissiveIntensity: 1.2 })); scr.rotation.x = -Math.PI / 2; scr.position.y = 0.045; g.add(scr);
    g.position.set(0, -0.25, 0.25); return g;
  },
  coffee: () => {
    const g = new THREE.Group();
    g.add(upright(new THREE.Mesh(new THREE.CylinderGeometry(0.26, 0.2, 0.62, 16), PM("#f4f0e8"))));
    const lid = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.08, 16), PM("#3a2a22"))); lid.position.z = 0.33; g.add(lid);
    const band = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.245, 0.225, 0.2, 16), PM("#a0623a"))); g.add(band);
    g.position.set(0, -0.15, 0.45); return g;
  },
  paperBall: () => { const m = new THREE.Mesh(new THREE.IcosahedronGeometry(0.28, 1), PM("#f2f0ea", { flatShading: true, roughness: 0.95 })); m.position.set(0, -0.25, 0.1); return m; },
  lantern: () => { // a railway hand lamp hanging from the fist
    const g = new THREE.Group(), body = PM("#2a2c30", { metalness: 0.5, roughness: 0.4 });
    const h = new THREE.Mesh(new THREE.TorusGeometry(0.25, 0.04, 6, 12, Math.PI), body); h.position.y = -0.1; g.add(h);
    const top = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.32, 0.2, 12), body); top.position.y = -0.4; g.add(top);
    const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 0.55, 12), new THREE.MeshStandardMaterial({ color: "#fff2c8", emissive: "#ffcf70", emissiveIntensity: 3 })); glass.position.y = -0.78; g.add(glass);
    const base = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.34, 0.14, 12), body); base.position.y = -1.1; g.add(base);
    const l = new THREE.PointLight("#ffc870", 18, 14, 2); l.position.y = -0.8; g.add(l);
    return g;
  },
  // ---- blades: the grip sits in the fist, the blade runs along local +Z (forward with the arm down, up with the arm held out)
  rapier: (color) => { // a duelling sword: a needle blade, a swept gold guard, a round pommel
    const g = new THREE.Group(), steel = PM(color ?? "#e4e8ee", { metalness: 0.85, roughness: 0.18 }), gold = PM("#d8b04a", { metalness: 0.8, roughness: 0.3 });
    const grip = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 8), PM("#3a2a3a"))); grip.position.z = 0.05; g.add(grip);
    const pommel = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), gold); pommel.position.z = -0.3; g.add(pommel);
    const cup = new THREE.Mesh(new THREE.SphereGeometry(0.28, 14, 8, 0, Math.PI * 2, 0, Math.PI / 2), gold); cup.rotation.x = -Math.PI / 2; cup.position.z = 0.36; cup.scale.set(1, 1, 0.5); g.add(cup);
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.03, 6, 14, Math.PI), gold); bow.rotation.set(0, Math.PI / 2, 0); bow.position.set(0, 0.02, 0.05); g.add(bow);
    const cross = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.06, 0.06), gold); cross.position.z = 0.4; g.add(cross);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.09, 0.04, 3.3), steel); blade.position.z = 2.1; g.add(blade);
    const tip = new THREE.Mesh(new THREE.ConeGeometry(0.06, 0.3, 4), steel); tip.rotation.x = Math.PI / 2; tip.position.z = 3.9; g.add(tip);
    g.position.y = -0.15; g.traverse((o) => { o.castShadow = true; }); return g;
  },
  broadsword: (color) => { // a heavy bronze sword: wide blade with a fuller, a straight crossguard, leather grip
    const g = new THREE.Group(), bronze = PM(color ?? "#b8803a", { metalness: 0.75, roughness: 0.32 }), dark = PM("#5a3a1e", { metalness: 0.5, roughness: 0.4 });
    const grip = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 8), PM("#3a2416"))); g.add(grip);
    const pommel = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.26, 0.22), dark); pommel.position.z = -0.48; g.add(pommel);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.2, 0.18), dark); guard.position.z = 0.48; g.add(guard);
    const blade = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.08, 3.2), bronze); blade.position.z = 2.15; g.add(blade);
    const fuller = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.1, 2.6), dark); fuller.position.z = 1.9; g.add(fuller);
    const tip = new THREE.Mesh(new THREE.CylinderGeometry(0, 0.255, 0.5, 4), bronze); tip.rotation.set(Math.PI / 2, Math.PI / 4, 0); tip.scale.set(1, 1, 0.3); tip.position.z = 4.0; g.add(tip);
    g.position.y = -0.15; g.traverse((o) => { o.castShadow = true; }); return g;
  },
  erebus: () => { // the shadow blade: a black, notched blade with violet light along its edges and a violet eye in the guard
    const g = new THREE.Group(), black = PM("#0c0a12", { metalness: 0.6, roughness: 0.25, emissive: "#4a1a80", emissiveIntensity: 1.0 });
    const glow = new THREE.MeshStandardMaterial({ color: "#c79bff", emissive: "#9a4dff", emissiveIntensity: 4, roughness: 0.4 });
    const grip = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.1, 0.8, 8), PM("#1c1824"))); g.add(grip);
    const pommel = new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), black); pommel.position.z = -0.5; g.add(pommel);
    const sh = new THREE.Shape(); // blade outline in the XY plane, tip at +Y, then extruded thin and turned to run along +Z
    sh.moveTo(-0.24, 0); sh.lineTo(-0.3, 0.9); sh.lineTo(-0.2, 1.05); sh.lineTo(-0.3, 1.9); sh.lineTo(-0.18, 2.05); sh.lineTo(-0.26, 2.9); sh.lineTo(0, 3.9);
    sh.lineTo(0.22, 3.0); sh.lineTo(0.3, 2.2); sh.lineTo(0.2, 2.05); sh.lineTo(0.3, 1.3); sh.lineTo(0.2, 1.15); sh.lineTo(0.28, 0.2); sh.lineTo(0.24, 0); sh.closePath();
    const bg = new THREE.ExtrudeGeometry(sh, { depth: 0.07, bevelEnabled: false }); bg.translate(0, 0, -0.035);
    const blade = new THREE.Mesh(bg, black); blade.rotation.x = Math.PI / 2; blade.position.z = 0.5; g.add(blade);
    const edge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.1, 3.3), glow); edge.position.z = 2.05; g.add(edge); // the light running down its middle
    for (const sx of [1, -1]) { const p = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.7, 4), black); p.rotation.z = -sx * 1.15; p.position.set(sx * 0.42, 0, 0.62); g.add(p); }
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.22, 0.2), black); guard.position.z = 0.48; g.add(guard);
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.1, 10, 8), glow); eye.position.set(0, 0.12, 0.48); g.add(eye);
    const l = new THREE.PointLight("#a060ff", 6, 6, 2); l.position.z = 2; g.add(l);
    g.position.y = -0.15; g.traverse((o) => { o.castShadow = o !== edge; }); return g;
  },
  hilt: () => { // a broken sword: grip, guard and a jagged stub of blade
    const g = new THREE.Group(), steel = PM("#8a8e96", { metalness: 0.7, roughness: 0.45 });
    const grip = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.7, 8), PM("#3a2a1e"))); g.add(grip);
    const guard = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.16, 0.14), PM("#5a4a3a", { metalness: 0.5 })); guard.position.z = 0.42; g.add(guard);
    const stub = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.06, 0.5), steel); stub.position.z = 0.75; g.add(stub);
    const jag = new THREE.Mesh(new THREE.ConeGeometry(0.15, 0.3, 3), steel); jag.rotation.x = Math.PI / 2; jag.position.set(0.06, 0, 1.1); g.add(jag);
    g.position.y = -0.15; return g;
  },
  staff: (color) => { // a tall herald's staff standing on the ground, a gold ring at the top
    const g = new THREE.Group(), gold = PM(color ?? "#d8b04a", { metalness: 0.8, roughness: 0.3 });
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 6.4, 8), PM("#f0ead8")); pole.position.y = 1.2; g.add(pole);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(0.4, 0.07, 8, 20), gold); ring.position.y = 4.8; g.add(ring);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.18, 12, 10), new THREE.MeshStandardMaterial({ color: "#fff4c8", emissive: "#ffd060", emissiveIntensity: 2.5 })); orb.position.y = 4.8; g.add(orb);
    g.position.set(0, 0, 0.55); g.traverse((o) => { o.castShadow = true; }); return g;
  },
  // ---- "Triple Zero"
  spoon: (color) => { // a long wooden spoon: handle in the fist, the bowl at +Z
    const g = new THREE.Group(), wood = PM(color ?? "#c89a5a", { roughness: 0.8 });
    const h = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 2.0, 8), wood)); h.position.z = 0.7; g.add(h);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 8), wood); b.scale.set(1, 0.35, 1.4); b.position.z = 1.9; g.add(b);
    g.position.y = -0.15; g.traverse((o) => { o.castShadow = true; }); return g;
  },
  thumb: (color) => { // a raised thumb on the fist (thumbs-up); colour = skin
    const g = new THREE.Group(), sk = PM(color ?? "#d7a07c", { roughness: 0.7 });
    const t = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.36, 0.7), sk); t.position.set(0.18, 0.12, 0.55); t.castShadow = true; g.add(t);
    const nail = new THREE.Mesh(new THREE.BoxGeometry(0.22, 0.04, 0.22), PM("#f2d8c8", { roughness: 0.4 })); nail.position.set(0.18, 0.31, 0.75); g.add(nail);
    return g;
  },
  teaspoon: (color) => { // a small steel spoon with a little food in the bowl
    const g = new THREE.Group(), st = PM(color ?? "#c8ccd2", { roughness: 0.25, metalness: 0.8 });
    const h = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.05, 1.1, 6), st)); h.position.z = 0.4; g.add(h);
    const b = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 6), st); b.scale.set(1, 0.3, 1.3); b.position.z = 1.05; g.add(b);
    const food = new THREE.Mesh(new THREE.SphereGeometry(0.11, 8, 6), PM("#f2d27a")); food.scale.y = 0.5; food.position.set(0, 0.05, 1.05); g.add(food);
    g.position.y = -0.12; return g;
  },
  soap: (color) => { const m = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.28, 0.45), PM(color ?? "#f29ab8", { roughness: 0.3 })); m.castShadow = true; const g = new THREE.Group(); g.add(m); return g; },
  spoonHalf: (color) => { // what is left after the snap: the handle with a splintered end
    const g = new THREE.Group(), wood = PM(color ?? "#c89a5a", { roughness: 0.8 });
    const h = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.08, 0.9, 8), wood)); h.position.z = 0.25; g.add(h);
    for (let k = 0; k < 4; k++) { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.035, 0.28, 3), PM("#e8c890")); sp.rotation.x = Math.PI / 2 + (k - 1.5) * 0.25; sp.position.set((k - 1.5) * 0.03, (k % 2) * 0.03, 0.8); g.add(sp); }
    g.position.y = -0.15; g.traverse((o) => { o.castShadow = true; }); return g;
  },
  ladle: (color) => { const g = new THREE.Group(), m = PM(color ?? "#b8bcc4", { metalness: 0.6, roughness: 0.3 }); const h = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.0, 8), m)); h.position.z = 0.7; g.add(h); const b = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 8, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m); b.position.z = 1.8; g.add(b); g.position.y = -0.15; return g; },
  controlRod: (color) => { // the Puppeteer's control: a dark staff, a gold cross-bar near the top, a violet gem, strings hanging from the bar
    const g = new THREE.Group(), gold = new THREE.MeshStandardMaterial({ color: color ?? "#f0c050", emissive: "#ffb020", emissiveIntensity: 1.6, metalness: 0.7, roughness: 0.3 });
    const dark = PM("#1e1424", { metalness: 0.4, roughness: 0.4 });
    const staff = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 4.6, 8), dark)); staff.position.z = 1.3; g.add(staff);
    for (const z of [-0.9, 3.0]) { const band = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.18, 10), gold)); band.position.z = z; g.add(band); }
    const bar = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.14, 0.14), gold); bar.position.z = 3.25; g.add(bar);
    const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.14, 1.2, 0.14), gold); bar2.position.z = 3.25; g.add(bar2);
    for (const x of [-1, 1]) { const end = new THREE.Mesh(new THREE.OctahedronGeometry(0.16, 0), gold); end.position.set(x, 0, 3.25); g.add(end); }
    const gem = new THREE.Mesh(new THREE.OctahedronGeometry(0.24, 0), new THREE.MeshStandardMaterial({ color: "#d8a0ff", emissive: "#9a3cff", emissiveIntensity: 3 })); gem.position.z = 3.75; gem.scale.set(1, 1, 1.5); g.add(gem);
    const str = new THREE.MeshBasicMaterial({ color: "#ffe090", transparent: true, opacity: 0.85 });
    for (const [x, y] of [[-1, 0], [1, 0], [0, 0.6], [0, -0.6]]) { const st = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.012, 0.012, 1.4, 4), str)); st.position.set(x, y, 2.55); g.add(st); }
    const l = new THREE.PointLight("#ffc060", 5, 6, 2); l.position.z = 3.3; g.add(l);
    g.position.y = -0.15; g.traverse((o) => { o.castShadow = o.type === "Mesh"; }); return g;
  },
  rebootKey: () => { // a glowing key: a round bow with a power symbol, a long shaft, square teeth
    const g = new THREE.Group(), glow = new THREE.MeshStandardMaterial({ color: "#e8fff8", emissive: "#40f0d0", emissiveIntensity: 2.6, metalness: 0.3, roughness: 0.3 });
    const gold = new THREE.MeshStandardMaterial({ color: "#ffe8a0", emissive: "#ffc040", emissiveIntensity: 1.4, metalness: 0.6, roughness: 0.3 });
    const bow = new THREE.Mesh(new THREE.TorusGeometry(0.32, 0.08, 8, 20), gold); bow.rotation.y = Math.PI / 2; bow.position.z = 0.15; g.add(bow);
    const core = new THREE.Mesh(new THREE.TorusGeometry(0.16, 0.035, 6, 16, Math.PI * 1.6), glow); core.rotation.set(0, Math.PI / 2, Math.PI * 0.7); core.position.z = 0.15; g.add(core);
    const shaft = upright(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1.3, 8), glow)); shaft.position.z = 1.05; g.add(shaft);
    for (const [z, h] of [[1.45, 0.3], [1.62, 0.2]]) { const t = new THREE.Mesh(new THREE.BoxGeometry(0.06, h, 0.12), glow); t.position.set(0, -h / 2, z); g.add(t); }
    const l = new THREE.PointLight("#60ffe0", 6, 6, 2); l.position.z = 0.8; g.add(l);
    g.position.y = -0.2; return g;
  },
  pacifier: () => { const g = new THREE.Group(); const sh = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.06, 16), PM("#f4a0c0", { roughness: 0.4 })); g.add(sh); const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.035, 6, 14), PM("#f8f0f4", { roughness: 0.4 })); ring.position.y = -0.12; ring.rotation.x = Math.PI / 2; g.add(ring); const nip = new THREE.Mesh(new THREE.SphereGeometry(0.08, 8, 6), PM("#f8e0a0", { roughness: 0.3 })); nip.position.y = 0.08; g.add(nip); return g; },
  crate: (color) => { // a wooden crate carried in front with both arms out
    const g = new THREE.Group(), wood = PM(color ?? "#8a6a44", { roughness: 0.9 }), slat = PM("#6a4e30", { roughness: 0.9 });
    const b = new THREE.Mesh(new THREE.BoxGeometry(2.4, 1.5, 1.4), wood); g.add(b);
    for (const z of [-0.55, 0.55]) { const s = new THREE.Mesh(new THREE.BoxGeometry(2.46, 1.56, 0.16), slat); s.position.z = z; g.add(s); }
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.16, 1.56, 1.7), slat); d.rotation.y = 0.9; g.add(d);
    g.position.set(1.5, -0.8, 0.45); g.traverse((o) => { o.castShadow = true; }); return g;
  },
};
Object.assign(HAND_PROPS, GRANDMA_HAND); // the grandma story's buckets, bunnies, brooms and trays
Object.assign(HAND_PROPS, PARENTS_HAND); // the toymaker's carved horse and the tenth pair of shoes
/** a school bag on the back: body, front pocket, a top handle, straps over the shoulders */
const backpack = (color: string) => {
  const g = new THREE.Group(), m = PM(color, { roughness: 0.8 }), dark = PM("#1c1c20");
  const b = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.0, 0.85), m); b.position.set(0, 3.0, -0.95); g.add(b);
  const pk = new THREE.Mesh(new THREE.BoxGeometry(1.3, 0.9, 0.3), m); pk.position.set(0, 2.55, -1.5); g.add(pk);
  const zip = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.05, 0.05), dark); zip.position.set(0, 3.0, -1.66); g.add(zip);
  const handle = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.05, 6, 10, Math.PI), dark); handle.position.set(0, 4.0, -0.95); g.add(handle);
  for (const sx of [1, -1]) {
    const s1 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 1.7, 0.06), dark); s1.position.set(sx * 0.55, 3.2, 0.53); g.add(s1);
    const s2 = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.06, 1.1), dark); s2.position.set(sx * 0.55, 4.03, 0); g.add(s2);
  }
  g.traverse((o) => { o.castShadow = true; });
  return g;
};

type Built = { stage: Stage; spec: ShotSpec; start: number; update: (local: number) => void; seed: number };

const buildShot = (e: Engine, spec: ShotSpec, start: number, index: number, CAST: ReturnType<typeof castFile.parse>): Built => {
  const scene = new THREE.Scene();
  const camera = e.makeCamera(spec.camera.fov ?? 47);
  const look = { ...looks.get(spec.look), ...(spec.lookOverrides as object | undefined) } as ReturnType<typeof looks.get>;
  const focus = spec.actors[0] ? new THREE.Vector3(spec.actors[0].pos[0], 2, spec.actors[0].pos[1]) : new THREE.Vector3(0, 2, 0);
  applyLook(scene, look, spec.shadow ? new THREE.Vector3(...spec.shadow.focus) : focus, spec.shadow?.extent ?? 14);
  const setFx = sets.get(spec.set)(scene, spec.setParams ?? {}, index * 7919 + 13) ?? [];
  const actors = spec.actors.map((a) => {
    const def = CAST[a.character];
    if (!def) throw new Error(`shot ${spec.id}: unknown character "${a.character}". Known: ${Object.keys(CAST).join(", ")}`);
    for (const c of a.clips ?? []) clips.get(c.clip); // fail early on unknown clips
    for (const f of a.faces ?? []) if (!EXPRESSIONS[f.v]) throw new Error(`shot ${spec.id}: unknown expression "${f.v}"`);
    const av = new Avatar(def, a.faces?.[0]?.v ?? "neutralTalk");
    // holder (position, heading) > tilt (pitch/roll about a pivot) > avatar
    const holder = new THREE.Group(), tilt = new THREE.Group(), pivot = a.pivotY ?? 2.6;
    tilt.position.y = pivot; av.root.position.y = -pivot;
    tilt.add(av.root); holder.add(tilt);
    holder.position.set(a.pos[0], a.y ?? 0, a.pos[1]);
    holder.rotation.y = THREE.MathUtils.degToRad(a.yaw ?? 0);
    scene.add(holder);
    if (a.legs === false) av.showLegs(false);
    if (a.prop === "rockChunk") {
      // the lump of the wall a peg sits on, broken off: rough rock under the body, so it falls with her ("me and a chunk of rock")
      const r = rng(31), g = new THREE.Group(), mat = roughRock(62, "#a8977f", "#5e5044", 1);
      for (const [x, y, z, s] of [[0, 0.9, 0.1, 1.5], [0.9, 0.7, -0.2, 0.9], [-0.95, 0.8, 0.05, 1.0], [0.2, 0.1, -0.1, 1.1]] as const) {
        const m = new THREE.Mesh(new THREE.DodecahedronGeometry(1, 1), mat);
        m.position.set(x, y, z); m.scale.set(s * 1.25, s * 0.75, s * 1.05); m.rotation.set(r() * 3, r() * 3, r() * 3);
        m.castShadow = m.receiveShadow = true; g.add(m);
      }
      g.position.z = -0.55; // toward the wall side, clear of anyone hugging her front
      av.root.add(g);
    }
    if (a.prop === "spear") {
      // a pole standing on the ground beside the hand, with a small square flag (the arm stays down in the reference)
      const hand = av.handAnchor("R"), g = new THREE.Group();
      const wood = new THREE.MeshStandardMaterial({ color: "#6a4a32", roughness: 0.8 });
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.15, 9, 8), wood);
      pole.position.y = 2.5;
      const tip = new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.9, 6), new THREE.MeshStandardMaterial({ color: "#2a2422", roughness: 0.5 }));
      tip.position.y = 7.45;
      const flag = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.2, 0.05), new THREE.MeshStandardMaterial({ color: a.propColor ?? "#c8201c", roughness: 0.8 }));
      flag.position.set(-0.38, 5.4, 0); // small narrow flag below the tip, as on f01779
      g.add(pole, tip, flag);
      g.position.set(-0.05, 0, 0.66); // measured on f01779: the pole stands 1.55 studs from the body centre, in front of the arm
      g.traverse((o) => { o.castShadow = true; });
      hand.add(g);
    }
    if (a.prop === "cane" || a.prop === "pickaxe" || a.prop === "basket") {
      const hand = av.handAnchor("R"), g = new THREE.Group();
      const dark = new THREE.MeshStandardMaterial({ color: a.propColor ?? (a.prop === "cane" ? "#141218" : "#6a4a32"), roughness: 0.6 });
      if (a.prop === "cane") { // a thin black walking cane with a T handle, standing on the ground
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 2.3, 10), dark); shaft.position.y = -1.0;
        const handle = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.6, 10), dark); handle.rotation.z = Math.PI / 2; handle.position.y = 0.12;
        const tip = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.12, 0.12, 10), new THREE.MeshStandardMaterial({ color: "#3a3640" })); tip.position.y = -2.15;
        g.add(shaft, handle, tip); g.position.set(0, 0, 0.62);
      } else if (a.prop === "pickaxe") {
        const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.09, 2.6, 8), dark); shaft.rotation.x = Math.PI / 2; shaft.position.z = 1.0;
        const head = new THREE.Mesh(new THREE.BoxGeometry(1.6, 0.22, 0.22), new THREE.MeshStandardMaterial({ color: "#8a8c94", roughness: 0.4, metalness: 0.5 })); head.position.z = 2.2;
        g.add(shaft, head);
      } else { // a wicker basket of apples
        const b = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.6, 0.7, 14), new THREE.MeshStandardMaterial({ color: "#b0803e", roughness: 0.9 })); b.position.set(0, -0.2, 0.6);
        g.add(b);
        for (let k = 0; k < 6; k++) { const ap = new THREE.Mesh(new THREE.SphereGeometry(0.22, 10, 8), new THREE.MeshStandardMaterial({ color: "#d0202a", roughness: 0.5 })); ap.position.set(Math.cos(k) * 0.35, 0.2 + (k % 2) * 0.12, 0.6 + Math.sin(k) * 0.35); g.add(ap); }
      }
      g.traverse((o) => { o.castShadow = true; });
      hand.add(g);
    }
    let holdR: THREE.Group | null = null;
    for (const [kind, side, rot] of [[a.prop, "R", a.propRot], [a.propL, "L", a.propRotL]] as const) if (kind && HAND_PROPS[kind]) {
      const holdG = new THREE.Group(); holdG.add(HAND_PROPS[kind](a.propColor));
      if (rot) holdG.rotation.set(rot[0] * d2r, rot[1] * d2r, rot[2] * d2r);
      av.handAnchor(side).add(holdG);
      if (side === "R") holdR = holdG;
    }
    if (a.backpack) av.torsoAnchor().add(backpack(a.backpack));
    if (a.scale !== undefined) { const s = typeof a.scale === "number" ? [a.scale, a.scale, a.scale] : a.scale; av.root.scale.set(s[0], s[1], s[2]); }
    if (a.glow) av.setFaceGlow(a.glow);
    const fadeMats: THREE.Material[] = [];
    if (a.fade?.length) av.root.traverse((o) => { const m = (o as THREE.Mesh).material; for (const mm of (Array.isArray(m) ? m : m ? [m] : []) as THREE.Material[]) if (!fadeMats.includes(mm)) { mm.transparent = true; fadeMats.push(mm); } });
    const er: Erasable | null = a.erase?.length ? makeErasable(av.root) : null;
    const blob = contactShadow(3.4, a.contactShadow ?? 0.7);
    blob.position.set(a.pos[0], 0.02, a.pos[1]);
    scene.add(blob);
    // where the actor is at local frame f, and how far they have travelled by then
    const path = a.path && a.path.length > 1 ? a.path : null;
    const at = (f: number): [number, number, number, number] => {   // x, z, distance so far, heading (radians)
      if (!path) return [a.pos[0], a.pos[1], 0, THREE.MathUtils.degToRad(a.yaw ?? 0)];
      let dist = 0, x = path[0].pos[0], z = path[0].pos[1], head = THREE.MathUtils.degToRad(a.yaw ?? 0);
      for (let i = 1; i < path.length; i++) {
        const p = path[i - 1], q = path[i], dx = q.pos[0] - p.pos[0], dz = q.pos[1] - p.pos[1], len = Math.hypot(dx, dz);
        const u = q.f === p.f ? 1 : Math.min(1, Math.max(0, (f - p.f) / (q.f - p.f)));
        if (len > 0.001 && (u > 0 || i === 1)) head = Math.atan2(dx, dz);
        x = p.pos[0] + dx * u; z = p.pos[1] + dz * u; dist += len * u;
        if (u < 1) break;
      }
      return [x, z, dist, a.yaw !== undefined ? THREE.MathUtils.degToRad(a.yaw) : head];
    };
    let tag: Tag | null = null;
    if (a.tag) { tag = new Tag(a.tag.size ?? 0.85); scene.add(tag.group); }
    return { av, a, at, blob, path, holder, tilt, pivot, fadeMats, holdR, tag, er };
  });
  const seed = index * 7919 + 13;
  const fx = (spec.vfx ?? []).map((v, k) => {
    const built = vfx.get(v.type)(v as Record<string, any>, seed + k * 101);
    scene.add(built.object);
    const q = v as Record<string, any>;   // "follow": index of the actor this effect travels with, "lag": frames it trails behind
    return { ...built, follow: typeof q.follow === "number" ? (q.follow as number) : -1, lag: (q.lag as number) ?? 0 };
  });
  for (const it of actors) if (it.a.attach) {
    const host = actors[it.a.attach.to];
    if (!host || host === it) throw new Error(`shot ${spec.id}: attach.to ${it.a.attach.to} is not another actor`);
    host.tilt.add(it.holder);
    it.holder.position.set(it.a.attach.offset[0], it.a.attach.offset[1] - host.pivot, it.a.attach.offset[2]);
    it.holder.rotation.y = THREE.MathUtils.degToRad(it.a.attach.yaw ?? 0);
    it.blob.visible = false;
  }
  const crowds = (spec.crowds ?? []).map((c, k) => {
    const built = buildCrowd({ ...c, seed: c.seed ?? seed + k });
    scene.add(built.object);
    return built;
  });
  const update = (local: number) => {
    actors.forEach(({ av, a, at, blob, path, holder, tilt, fadeMats, holdR, tag, er }, ai) => {
      const [x, z, dist, heading] = at(local);
      let y = a.y ?? 0, px = x, pz = z;
      if (a.air?.length) { const p = lerpKeys(a.air.map((k) => ({ f: k.f, v: k.pos })), local); px = p[0]; y = p[1]; pz = p[2]; }
      if (!a.attach) { holder.position.set(px, y, pz); holder.rotation.y = heading; }
      holder.visible = !a.show || (local >= a.show[0] && local < a.show[1]);
      if (a.fade?.length) {
        const op = Math.max(0, Math.min(1, lerpKeys(a.fade.map((k) => ({ f: k.f, v: [k.v] })), local)[0]));
        for (const m of fadeMats) { m.opacity = op; m.depthWrite = op > 0.97; }
        if (op < 0.01) holder.visible = false;
      }
      if (er && a.erase) {
        const v = Math.max(0, Math.min(1, lerpKeys(a.erase.map((k) => ({ f: k.f, v: [k.v] })), local)[0]));
        er.set(v, start + local); (blob.material as THREE.MeshBasicMaterial).opacity = 1 - v;
        if (v > 0.995) holder.visible = false;
      }
      blob.position.set(px, 0.02, pz); blob.visible = !a.attach && holder.visible && y < 1.5;
      if (a.rot?.length) { const r = lerpKeys(a.rot.map((k) => ({ f: k.f, v: k.v })), local); tilt.rotation.set(THREE.MathUtils.degToRad(r[0]), 0, THREE.MathUtils.degToRad(r[1])); }
      if (a.stone?.length) { holder.updateMatrixWorld(true); av.setStone(lerpKeys(a.stone.map((k) => ({ f: k.f, v: [k.v] })), local)[0], holder.position.y - 0.05); }
      const pose: Pose = {};
      for (const c of [...(a.clips ?? [])].sort((p, q) => p.at - q.at)) if (local >= c.at) {
        // a walker's steps follow the ground: the loop advances with the distance covered, not with time
        const t = path && STRIDE[c.clip] ? (dist / STRIDE[c.clip]) * (clips.get(c.clip).period ?? 20) : local - c.at;
        Object.assign(pose, evalClip(c.clip, t));
      }
      const k = Math.ceil(local);                                   // faces change on whole frames
      const word = (a.talk ?? []).find(([f0, f1]) => k >= f0 && k < f1);
      const mouth = word ? TALK[(Math.floor((k - word[0]) / 3) + (word[1] - word[0] > 9 ? 0 : 1)) % TALK.length] : undefined;
      if (word && k - word[0] < 3) pose.headPitch = (pose.headPitch ?? 0) + 4;   // a small nod on each word
      const period = 78 + Math.floor(hash01(ai * 17 + 3, seed) * 44), off = Math.floor(hash01(ai * 29 + 11, seed) * period);
      const blink = a.blink !== false && ((k + off) % period) < 3;
      av.setPose(pose);
      if (holdR && a.propLen?.length) {   // the right-hand prop shortens along its length (0: gone), as if eaten from the tip
        const v = Math.max(0, lerpKeys(a.propLen.map((q) => ({ f: q.f, v: [q.v] })), local)[0]);
        holdR.scale.set(1, 1, Math.max(1e-3, v)); holdR.visible = v > 0.02;
      }
      av.animate(local / 30, a.wingOpen?.length ? lerpKeys(a.wingOpen.map((q) => ({ f: q.f, v: [q.v] })), local)[0] : 1, a.flap ?? 1);
      av.setExpression(a.faces?.length ? evalStep(a.faces, k) : "neutralTalk", mouth || blink || a.look ? { mouth, blink, look: a.look } : undefined);
      if (a.collar?.length) av.setCollar(evalStep(a.collar, k) > 0.5);
      if (a.mask?.length) av.setMask(evalStep(a.mask, k));
      if (tag && a.tag) {
        const T = a.tag, keys = [...T.keys].sort((p, q) => p.f - q.f);
        let cur = keys[0]; for (const q of keys) if (q.f <= k) cur = q;
        let squash = 1;
        for (const F of T.flip ?? []) if (Math.abs(k - F) <= 5) squash = Math.min(squash, Math.abs(Math.sin(((k - F) / 5) * (Math.PI / 2))));
        let sc = 1;
        if (T.pop !== undefined) { const t = local - T.pop; sc = t < 0 ? 0 : t < 4 ? (t / 4) * 1.25 : t < 8 ? 1.25 - ((t - 4) / 4) * 0.25 : 1; }
        let op = T.fade?.length ? Math.max(0, Math.min(1, lerpKeys(T.fade.map((q) => ({ f: q.f, v: [q.v] })), local)[0])) : 1;
        op *= flicker(k, ai * 31 + 7, T.flicker ?? 0);
        holder.updateMatrixWorld(true);
        av.headTop(tag.group.position); tag.group.position.y += T.lift ?? 0.35;
        tag.set(cur.text, cur.style ?? "num", holder.visible ? op : 0, squash, Math.max(1e-3, sc), glitchAt(k, ai * 13 + 5, T.glitch ?? 0));
      }
    });
    evalCamera(camera, spec.camera, local, seed);
    for (const c of crowds) c.update(local);
    for (const v of fx) {
      if (v.follow >= 0 && actors[v.follow]) {
        const who = actors[v.follow], [x, z] = who.at(local - v.lag);
        v.object.position.set(x - who.a.pos[0], 0, z - who.a.pos[1]);
      }
      v.update(local, camera);
    }
    for (const v of setFx) v.update(local, camera);
  };
  return { stage: { scene, camera, post: look.post }, spec, start, update, seed };
};

programs.add("reel", (e, props) => {
  const file = shotsFile.parse(props);
  const SAMPLES = file.blurSamples ?? SAMPLES_DEFAULT;
  const CAST = castFile.parse(file.cast ?? cast); // a video brings its own characters; data/cast.json is only the fallback
  const starts: number[] = [];
  let total = 0;
  for (const s of file.shots) { starts.push(total); total += s.frames; }
  const built = new Map<number, Built>();
  // a time t in (n-1, n] belongs to whole frame n, so sub-frame samples never cross a cut
  const at = (t: number) => {
    const n = Math.min(total - 1, Math.max(0, Math.ceil(t)));
    let i = starts.length - 1;
    while (i > 0 && starts[i] > n) i--;
    let b = built.get(i);
    if (!b) {
      // keep at most two shots alive (the one being drawn and its neighbour); a 100-shot video would otherwise exhaust the GPU
      for (const [k, old] of built) if (built.size >= 2 && k !== i) { e.release(old.stage); built.delete(k); }
      built.set(i, (b = buildShot(e, file.shots[i], starts[i], i, CAST)));
    }
    return b;
  };
  return {
    update: (t) => {
      const b = at(t);
      b.update(t - b.start + (b.spec.startAt ?? 0));
      e.setStage(b.stage);
    },
    samples: (frame) => {
      const b = at(frame), mb = b.spec.motionBlur ?? "auto", local = frame - b.start + (b.spec.startAt ?? 0);
      if (mb === "off") return 1;
      if (Array.isArray(mb)) return mb.some(([a, z]) => local >= a && local <= z) ? SAMPLES : 1;
      const sp = cameraSpeed(b.stage.camera, b.spec.camera, local, b.seed);
      return sp.deg > BLUR_DEG || sp.move > BLUR_MOVE ? SAMPLES : 1;
    },
  };
});
