// Real shoes for the textured (no 3D-clothes) blocky body: small modelled shoes round the bottom of each leg instead of a
// painted band. Hip frame: the leg hangs from the hip pivot and spans y -2..0, x ±0.5, z ±0.5; the ground is at y -2,
// the toe points to +z. Each style is a handful of rounded boxes: a sole with a tread line, an upper, a toe box, a tongue,
// laces, a heel counter and a collar, so the shoe reads at a waist-up framing and holds up in a close-up.
import * as THREE from "three";
import { rbox } from "./wear";

export type ShoeStyle = "sneaker" | "canvas" | "boot" | "worn" | "dress" | "flat";
export type ShoeSpec = { style?: ShoeStyle | "none"; sole?: string; accent?: string; laces?: string };

const shade = (c: string, k: number) => "#" + new THREE.Color(c).multiplyScalar(k).getHexString();
const cache = new Map<string, THREE.MeshStandardMaterial>();
const M = (color: string, rough = 0.7, metal = 0) => {
  const k = `${color}|${rough}|${metal}`;
  if (!cache.has(k)) cache.set(k, new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal }));
  return cache.get(k)!;
};
let LEATHER: THREE.Texture | null = null;
/** a faint creased-leather grain (a bump map), made once */
const leatherBump = () => {
  if (LEATHER) return LEATHER;
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  g.fillStyle = "#808080"; g.fillRect(0, 0, 128, 128);
  let s = 7; const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let k = 0; k < 1400; k++) { g.fillStyle = `rgba(${r() < 0.5 ? "0,0,0" : "255,255,255"},0.18)`; g.fillRect(r() * 128, r() * 128, 1 + r() * 2, 1); }
  for (let k = 0; k < 18; k++) { g.strokeStyle = "rgba(0,0,0,0.25)"; g.lineWidth = 1; g.beginPath(); const y = r() * 128; g.moveTo(0, y); g.bezierCurveTo(40, y + 6 * r(), 80, y - 6 * r(), 128, y + 3); g.stroke(); }
  LEATHER = new THREE.CanvasTexture(c); LEATHER.wrapS = LEATHER.wrapT = THREE.RepeatWrapping; return LEATHER;
};
const leather = (color: string, rough: number, k = "") => {
  const key = `L${color}|${rough}|${k}`;
  if (!cache.has(key)) { const m = new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: 0.02, bumpMap: leatherBump(), bumpScale: 0.6 }); cache.set(key, m); }
  return cache.get(key)!;
};

const put = (parent: THREE.Object3D, g: THREE.BufferGeometry, m: THREE.Material, x: number, y: number, z: number, rx = 0, ry = 0, rz = 0, cast = true) => {
  const o = new THREE.Mesh(g, m); o.position.set(x, y, z); o.rotation.set(rx, ry, rz); o.castShadow = cast; o.receiveShadow = true; parent.add(o); return o;
};

/** both shoes, one in each hip group; `color` is the upper, `bare` (shorts) adds a sock above the shoe */
export function buildShoes(hip: Record<"L" | "R", THREE.Group>, color: string, spec: ShoeSpec = {}, bare = false) {
  const style = (spec.style ?? "sneaker") as ShoeStyle, out: THREE.Group[] = [];
  for (const s of ["L", "R"] as const) {
    const H = hip[s], sx = s === "L" ? 1 : -1, g = new THREE.Group(); g.name = "shoe"; H.add(g); out.push(g);
    if (bare && style !== "flat") put(g, rbox(1.02, 0.34, 1.02, 0.06), M(spec.accent && style === "canvas" ? "#f4f2ec" : "#f1efe9", 0.95), 0, -1.38, 0, 0, 0, 0, false);
    if (style === "sneaker") sneaker(g, sx, color, spec);
    else if (style === "canvas") canvas(g, sx, color, spec);
    else if (style === "boot" || style === "worn") boot(g, sx, color, spec, style === "worn");
    else if (style === "dress") dress(g, sx, color, spec);
    else if (style === "flat") flat(g, sx, color, spec);
  }
  return out;
}

/** X-crossed laces up a vertical front (boots, high-tops): pairs of thin bars crossing between eyelets */
function crossLaces(g: THREE.Group, n: number, y0: number, dy: number, z: number, w: number, lace: THREE.Material, eyelet?: THREE.Material) {
  for (let k = 0; k < n; k++) {
    const y = y0 - k * dy;
    for (const s of [-1, 1]) put(g, rbox(w * 1.05, 0.032, 0.03, 0.012), lace, 0, y - dy / 2, z, 0, 0, s * Math.atan2(dy, w), false);
    if (eyelet) for (const ex of [-w / 2, w / 2]) put(g, new THREE.CylinderGeometry(0.03, 0.03, 0.02, 10), eyelet, ex, y, z - 0.008, Math.PI / 2, 0, 0, false);
  }
}

/** a modern trainer: a white cupsole with a tread line, a padded heel, a toe box that slopes down to the tip, straight laces
 *  across the slope, a side panel, a heel counter and tab */
function sneaker(g: THREE.Group, sx: number, color: string, o: ShoeSpec) {
  const up = leather(color, 0.62), sole = M(o.sole ?? "#f3f1ea", 0.8), acc = M(o.accent ?? shade(color, 0.55), 0.6);
  const lace = M(o.laces ?? "#f8f7f2", 0.85), dark = M("#2a2622", 0.9), T = 0.4;            // T: the slope of the vamp
  put(g, rbox(1.1, 0.16, 1.4, 0.07, 3), sole, 0, -1.92, 0.13);
  put(g, rbox(1.115, 0.035, 1.415, 0.015), dark, 0, -1.985, 0.13, 0, 0, 0, false);                    // outsole edge
  put(g, rbox(1.115, 0.03, 1.415, 0.012), acc, 0, -1.865, 0.13, 0, 0, 0, false);                       // midsole stripe
  put(g, rbox(1.05, 0.42, 1.1, 0.13, 3), up, 0, -1.65, 0.0);
  put(g, rbox(0.99, 0.3, 0.46, 0.12, 3), up, 0, -1.73, 0.56, T, 0, 0);                                 // the sloping vamp
  put(g, rbox(0.95, 0.12, 0.2, 0.05, 3), M(shade(color, 0.88), 0.7), 0, -1.83, 0.76, T * 0.5, 0, 0, false); // toe bumper
  put(g, rbox(0.44, 0.06, 0.4, 0.03), M(shade(color, 0.9), 0.75), 0, -1.512, 0.5, T, 0, 0, false);    // tongue on the slope
  put(g, rbox(0.42, 0.13, 0.05, 0.03), M(shade(color, 0.9), 0.75), 0, -1.47, 0.555, -0.1, 0, 0, false); // and up the front
  for (const ex of [-0.27, 0.27]) put(g, rbox(0.1, 0.03, 0.44, 0.012), acc, ex, -1.545, 0.55, T, 0, 0, false); // eyestays
  for (let k = 0; k < 3; k++) { const z = 0.43 + k * 0.12; put(g, rbox(0.5, 0.035, 0.05, 0.015), lace, 0, -1.47 - (z - 0.38) * 0.42, z, T, 0, 0, false); }
  put(g, rbox(0.045, 0.14, 0.72, 0.03), acc, sx * 0.53, -1.7, 0.08, 0.3, 0, 0, false);                 // side panel (outer)
  put(g, rbox(0.045, 0.1, 0.5, 0.03), acc, -sx * 0.53, -1.71, 0.02, 0.3, 0, 0, false);                 // side panel (inner)
  put(g, rbox(1.07, 0.24, 0.32, 0.06), acc, 0, -1.74, -0.44, 0, 0, 0, false);                          // heel counter
  put(g, rbox(0.3, 0.2, 0.06, 0.03), M(shade(color, 0.7), 0.7), 0, -1.44, -0.57, 0, 0, 0, false);      // heel tab
  put(g, rbox(1.08, 0.08, 1.14, 0.04), M(shade(color, 0.7), 0.85), 0, -1.44, 0.0, 0, 0, 0, false);     // padded collar
}

/** a canvas high-top (a kid's shoe): rubber toe cap and foxing, canvas upper up the ankle, a round ankle patch, crossed laces */
function canvas(g: THREE.Group, sx: number, color: string, o: ShoeSpec) {
  const can = M(color, 0.95), rub = M(o.sole ?? "#f4f2ea", 0.75), lace = M(o.laces ?? "#f8f7f2", 0.85), acc = M(o.accent ?? "#c8323a", 0.6);
  put(g, rbox(1.08, 0.16, 1.36, 0.06, 3), rub, 0, -1.92, 0.13);
  put(g, rbox(1.095, 0.03, 1.375, 0.014), acc, 0, -1.875, 0.13, 0, 0, 0, false);                      // foxing stripe
  put(g, rbox(1.05, 0.58, 1.1, 0.12, 3), can, 0, -1.57, 0.0);
  put(g, rbox(0.98, 0.26, 0.44, 0.12, 3), can, 0, -1.76, 0.56, 0.32, 0, 0);
  put(g, rbox(0.92, 0.18, 0.22, 0.08, 3), rub, 0, -1.82, 0.75, 0.2, 0, 0);                             // rubber toe cap
  put(g, rbox(0.42, 0.5, 0.04, 0.02), M(shade(color, 0.92), 0.95), 0, -1.5, 0.555, 0, 0, 0, false);  // tongue
  crossLaces(g, 5, -1.3, 0.075, 0.585, 0.38, lace, M("#c8c8c8", 0.4, 0.6));
  put(g, new THREE.CylinderGeometry(0.13, 0.13, 0.03, 20), M("#f4f2ea", 0.8), sx * 0.535, -1.42, -0.12, 0, 0, Math.PI / 2, false);
  put(g, new THREE.CylinderGeometry(0.075, 0.075, 0.035, 16), acc, sx * 0.545, -1.42, -0.12, 0, 0, Math.PI / 2, false); // ankle patch
  put(g, rbox(1.07, 0.05, 1.12, 0.025), M(shade(color, 0.75), 0.9), 0, -1.28, 0.0, 0, 0, 0, false);  // top edge
}

/** a laced leather work boot: chunky lugged sole with a heel block, a tall upper, a toe cap seam, crossed laces through brass
 *  hooks; worn: scuffed, a stitched patch on the toe, a split welt at the front and a mismatched lace */
function boot(g: THREE.Group, sx: number, color: string, o: ShoeSpec, worn: boolean) {
  const up = leather(worn ? shade(color, 0.9) : color, worn ? 0.88 : 0.55, worn ? "worn" : "");
  const sole = M(o.sole ?? "#2a2018", 0.9), lace = M(o.laces ?? "#d8c8a0", 0.9), hook = M("#b8a070", 0.35, 0.7);
  put(g, rbox(1.12, 0.12, 1.42, 0.04), sole, 0, -1.94, 0.14);
  put(g, rbox(1.06, 0.1, 0.42, 0.03), sole, 0, -1.84, -0.37);                                          // heel block
  for (let k = 0; k < 5; k++) put(g, rbox(1.13, 0.03, 0.06, 0.01), M("#1a140e", 0.95), 0, -1.995, -0.38 + k * 0.28, 0, 0, 0, false); // lugs
  put(g, rbox(1.06, 0.66, 1.12, 0.12, 3), up, 0, -1.55, 0.0);
  put(g, rbox(1.0, 0.34, 0.48, 0.14, 3), up, 0, -1.73, 0.56, 0.22, 0, 0);                              // the rounded toe
  put(g, rbox(1.005, 0.03, 0.03, 0.01), M(shade(color, 0.55), 0.8), 0, -1.6, 0.66, 0, 0, 0, false);   // toe cap seam
  put(g, rbox(0.42, 0.5, 0.04, 0.02), up, 0, -1.4, 0.56, 0, 0, 0, false);                              // tongue
  crossLaces(g, 4, -1.22, 0.1, 0.59, 0.4, lace, hook);
  if (worn) put(g, rbox(0.4, 0.03, 0.035, 0.012), M("#8a8a8a", 0.9), 0, -1.37, 0.595, 0, 0, 0.25, false); // a mismatched lace
  put(g, rbox(1.09, 0.08, 1.15, 0.04), M(shade(color, 0.7), 0.8), 0, -1.22, 0.0, 0, 0, 0, false);     // padded top
  put(g, rbox(0.06, 0.4, 0.06, 0.02), M(shade(color, 0.6), 0.8), 0, -1.45, -0.565, 0, 0, 0, false);   // back seam / pull
  if (worn) {
    put(g, rbox(0.42, 0.2, 0.05, 0.02), leather(shade(color, 0.62), 0.92, "patch"), sx * 0.12, -1.68, 0.79, 0.25, 0, 0.12, false);
    put(g, rbox(0.06, 0.04, 1.0, 0.01), M("#d8c8a0", 0.9), sx * 0.535, -1.86, 0.1, 0, 0, 0, false);     // stitched welt
    put(g, rbox(0.62, 0.02, 0.14, 0.01), M("#120c08", 1), 0, -1.875, 0.8, 0.25, 0, 0, false);           // the split at the toe
    for (let k = 0; k < 3; k++) put(g, rbox(0.14, 0.05, 0.02, 0.01), M(shade(color, 1.35), 0.95), sx * 0.535, -1.6 + k * 0.08, -0.1 + k * 0.2, 0, Math.PI / 2, 0.3 * (k - 1), false); // scuffs
  }
}

/** a polished leather oxford: a slim sole, a stacked heel, an almond toe with a little shine, closed lacing */
function dress(g: THREE.Group, sx: number, color: string, o: ShoeSpec) {
  const up = new THREE.MeshStandardMaterial({ color, roughness: 0.18, metalness: 0.25 });
  const sole = M(o.sole ?? "#5a3a24", 0.6), lace = M(o.laces ?? shade(color, 0.6), 0.6);
  put(g, rbox(1.04, 0.07, 1.42, 0.03), sole, 0, -1.965, 0.15);
  put(g, rbox(0.96, 0.12, 0.36, 0.02), sole, 0, -1.9, -0.36);                                           // heel
  put(g, rbox(1.02, 0.32, 1.1, 0.13, 3), up, 0, -1.78, -0.02);
  put(g, rbox(0.94, 0.22, 0.66, 0.11, 3), up, 0, -1.83, 0.5);
  put(g, rbox(0.8, 0.12, 0.34, 0.06, 3), up, 0, -1.86, 0.74);                                           // almond toe
  put(g, rbox(0.95, 0.025, 0.025, 0.01), M(shade(color, 0.5), 0.4), 0, -1.79, 0.66, 0, 0, 0, false);   // cap-toe seam
  put(g, rbox(0.4, 0.2, 0.06, 0.03), up, 0, -1.66, 0.5, -0.5, 0, 0, false);
  for (let k = 0; k < 3; k++) put(g, rbox(0.34, 0.03, 0.04, 0.01), lace, 0, -1.64 - k * 0.055, 0.54 + k * 0.035, -0.5, 0, 0, false);
  put(g, rbox(1.04, 0.05, 1.12, 0.025), M(shade(color, 0.6), 0.4), 0, -1.62, -0.02, 0, 0, 0, false);
}

/** a ballet flat: a low shell, a thin sole, a little bow on the toe */
function flat(g: THREE.Group, sx: number, color: string, o: ShoeSpec) {
  const up = new THREE.MeshStandardMaterial({ color, roughness: 0.35, metalness: 0.05 });
  const sole = M(o.sole ?? "#2a1a14", 0.7), acc = M(o.accent ?? shade(color, 0.7), 0.4, 0.2);
  put(g, rbox(1.02, 0.06, 1.34, 0.03), sole, 0, -1.97, 0.13);
  put(g, rbox(1.03, 0.2, 1.08, 0.09, 3), up, 0, -1.86, 0.0);
  put(g, rbox(0.92, 0.16, 0.6, 0.08, 3), up, 0, -1.88, 0.45);
  put(g, rbox(0.3, 0.08, 0.06, 0.03), acc, 0, -1.8, 0.75, 0, 0, 0, false);                              // bow
  put(g, new THREE.SphereGeometry(0.04, 10, 8), acc, 0, -1.8, 0.79, 0, 0, 0, false);
  put(g, rbox(1.05, 0.03, 1.1, 0.012), acc, 0, -1.76, 0.0, 0, 0, 0, false);                             // binding
}
