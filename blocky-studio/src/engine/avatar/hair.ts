// Hair and hats: separate faceted low-poly meshes sitting on the head (head: radius 0.6, height 1.2, origin at the chin).
import * as THREE from "three";

export type HairStyle = "sidePart" | "bob" | "long" | "ponytail" | "tufts" | "bun" | "curly" | "spikyTop" | "bald" | "beanie" | "rainHat" | "cap" | "truckerCap" | "topHat";

const cap = (r: number, h: number, seg = 24) => {
  // faceted dome covering the top of the head
  const g = new THREE.SphereGeometry(r, seg, 8, 0, Math.PI * 2, 0, Math.PI / 2);
  g.scale(1, h / r, 1);
  return g;
};
const add = (grp: THREE.Group, geo: THREE.BufferGeometry, mat: THREE.Material, p: [number, number, number], rot: [number, number, number] = [0, 0, 0], s: [number, number, number] = [1, 1, 1]) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(...p); m.rotation.set(...rot); m.scale.set(...s);
  m.castShadow = true;
  grp.add(m);
  return m;
};

export const buildHair = (style: HairStyle, color: string, color2?: string, accent?: string) => {
  const grp = new THREE.Group();
  if (style === "bald") return grp;
  const mat = new THREE.MeshStandardMaterial({ color, roughness: 0.75 }); // smooth, not faceted (lesson 1)
  const R = 0.66;
  const spike = new THREE.ConeGeometry(0.16, 0.42, 4);
  const box = new THREE.BoxGeometry(1, 1, 1);
  switch (style) {
    case "sidePart": { // H01: a full short cut with a side part: the hair covers the whole crown and back, a swept fringe rolls over to
      // one side from the part, neat sideburns over the ears (the old tilted dome left a bald patch on one side)
      const smooth = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
      const dark = new THREE.MeshStandardMaterial({ color: new THREE.Color(color).multiplyScalar(0.62), roughness: 0.8 });
      add(grp, cap(R + 0.035, 0.46, 28), smooth, [0, 0.9, -0.02]);
      add(grp, new THREE.SphereGeometry(0.69, 20, 10, 0, Math.PI * 2, 0, Math.PI * 0.62), smooth, [0, 0.82, -0.1], [-0.35, 0, 0], [1.0, 0.9, 0.98]); // full back
      add(grp, box, smooth, [0, 0.62, -0.38], [0, 0, 0], [1.3, 0.5, 0.5]);                                   // nape
      add(grp, new THREE.SphereGeometry(0.36, 14, 8), smooth, [0.16, 1.2, 0.36], [0.2, 0, -0.32], [1.55, 0.52, 0.85]); // the swept fringe roll
      add(grp, new THREE.SphereGeometry(0.22, 10, 6), smooth, [-0.3, 1.26, 0.3], [0, 0, 0.2], [1.2, 0.45, 0.9]);
      add(grp, box, dark, [-0.24, 1.33, 0.02], [0.06, 0, 0.12], [0.05, 0.06, 1.0]);                        // the part line
      for (const sx of [-1, 1]) add(grp, box, smooth, [sx * 0.63, 0.64, 0.14], [0, 0, 0], [0.12, 0.42, 0.34]); // sideburns
      break;
    }
    case "bob": // H02: shoulder-length straight bob with a straight fringe
      add(grp, cap(R, 0.4), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.42, -0.34], [0, 0, 0], [1.34, 1.05, 0.66]);
      for (const sx of [-1, 1]) add(grp, box, mat, [sx * 0.6, 0.45, 0], [0, 0, 0], [0.16, 1.0, 0.9]);
      add(grp, box, mat, [0, 0.98, 0.52], [0, 0, 0], [1.1, 0.2, 0.16]);
      break;
    case "long": // H03: long layered hair, one thick lock in front of the shoulder
      add(grp, cap(R + 0.04, 0.48), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.1, -0.4], [0.08, 0, 0], [1.4, 1.9, 0.6]);
      add(grp, box, mat, [0.62, 0.0, 0.2], [0, 0, 0.08], [0.34, 1.8, 0.4]);
      add(grp, box, mat, [-0.62, 0.45, 0.05], [0, 0, 0], [0.18, 1.0, 0.8]);
      add(grp, spike, mat, [0.2, 0.98, 0.5], [1.75, 0, 0.9], [1.1, 1.1, 0.6]);
      break;
    case "ponytail": // H04
      add(grp, cap(R + 0.02, 0.46), mat, [0, 0.9, 0]);
      add(grp, box, mat, [0, 0.65, -0.3], [0, 0, 0], [1.3, 0.6, 0.7]);
      // the tail hangs at the back from a tie (at the side it read as headphones)
      add(grp, new THREE.TorusGeometry(0.16, 0.06, 6, 12), new THREE.MeshStandardMaterial({ color: accent ?? "#c83a5a", roughness: 0.5 }), [0, 0.72, -0.66], [0.3, 0, 0]);
      add(grp, box, mat, [0, 0.12, -0.78], [-0.22, 0, 0], [0.42, 1.25, 0.36]);
      add(grp, box, mat, [0, -0.5, -0.86], [-0.08, 0, 0], [0.3, 0.4, 0.28]);
      break;
    case "tufts": // H05
      add(grp, cap(R, 0.36), mat, [0, 0.92, 0]);
      for (let i = 0; i < 6; i++) add(grp, spike, mat, [Math.cos(i * 1.05) * 0.36, 1.2, Math.sin(i * 1.05) * 0.36], [Math.sin(i) * 0.5, 0, Math.cos(i * 2) * 0.5], [0.8, 0.7, 0.8]);
      break;
    case "bun": // H06
      add(grp, cap(R, 0.4), mat, [0, 0.9, 0]);
      add(grp, new THREE.IcosahedronGeometry(0.26, 0), mat, [0, 1.42, -0.1]);
      break;
    case "curly": // H07
      for (let i = 0; i < 9; i++) add(grp, new THREE.IcosahedronGeometry(0.3, 0), mat, [Math.cos(i * 0.7) * 0.42 * (i < 8 ? 1 : 0), 0.95 + (i % 3) * 0.13, Math.sin(i * 0.7) * 0.42 * (i < 8 ? 1 : 0) - 0.05]);
      break;
    case "spikyTop": // H08
      add(grp, cap(R, 0.3), mat, [0, 0.92, 0]);
      for (let i = 0; i < 7; i++) add(grp, spike, mat, [Math.cos(i * 0.9) * 0.3, 1.32, Math.sin(i * 0.9) * 0.3], [0, i, 0], [0.9, 1.3, 0.9]);
      break;
    case "rainHat": // a domed hat with a wide brim, lower at the back
      mat.flatShading = false;
      add(grp, cap(R + 0.04, 0.6, 20), mat, [0, 0.8, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.42, R + 0.5, 0.09, 24), mat, [0, 0.82, -0.06], [-0.12, 0, 0]);
      break;
    case "cap": // baseball cap: smooth crown, a dark band, a stiff brim forward (color2 = brim)
    case "truckerCap": { // white crown at the back, front panel and brim in color2
      const smooth = new THREE.MeshStandardMaterial({ color, roughness: 0.7 });
      const front = new THREE.MeshStandardMaterial({ color: color2 ?? color, roughness: 0.7 });
      const cr = 0.63, y = 0.92; // crown hugs the head (radius 0.6)
      add(grp, cap(cr, 0.46, 28), smooth, [0, y, 0]);
      if (style === "truckerCap") add(grp, new THREE.SphereGeometry(cr + 0.01, 28, 8, 0, Math.PI, 0, Math.PI / 2), front, [0, y, 0], [0, 0, 0], [1, 0.46 / (cr + 0.01), 1]);
      add(grp, new THREE.CylinderGeometry(cr + 0.01, cr + 0.01, 0.07, 28), new THREE.MeshStandardMaterial({ color: accent ?? "#1a1c24", roughness: 0.8 }), [0, y, 0]);
      const brim = new THREE.CylinderGeometry(0.5, 0.5, 0.06, 24, 1, false, -Math.PI / 2, Math.PI); // a half-disc visor
      add(grp, brim, front, [0, y + 0.01, 0.48], [0.16, 0, 0], [1.05, 1, 1.15]);
      add(grp, new THREE.SphereGeometry(0.06, 10, 6), smooth, [0, y + 0.46, 0]); // the button on top
      break;
    }
    case "topHat": { // a die for a hat: square crown with white pips, square brim (accent = pip colour)
      mat.flatShading = false;
      const pip = new THREE.MeshStandardMaterial({ color: accent ?? "#f2f2f2", roughness: 0.6 });
      const W = 1.3, H = 1.35, y0 = 1.04;
      add(grp, new THREE.BoxGeometry(2.0, 0.08, 1.9), mat, [0, y0, 0]);
      add(grp, new THREE.BoxGeometry(W, H, W), mat, [0, y0 + H / 2, 0]);
      const disc = new THREE.CircleGeometry(0.13, 20);
      const yc = y0 + H / 2;
      for (const d of [-1, 0, 1]) add(grp, disc, pip, [d * 0.35, yc - d * 0.35, W / 2 + 0.01]); // front: three
      for (const sx of [-1, 1]) for (const a of [-1, 1]) for (const b of [-1, 0, 1]) // sides: six
        add(grp, disc, pip, [sx * (W / 2 + 0.01), yc + b * 0.36, a * 0.27], [0, sx * Math.PI / 2, 0], [0.8, 1, 1]);
      add(grp, disc, pip, [0, y0 + H + 0.01, 0], [-Math.PI / 2, 0, 0]); // top: one
      break;
    }
    case "beanie": // H11
      mat.flatShading = false;
      add(grp, cap(R + 0.03, 0.62, 20), mat, [0, 0.78, 0]);
      add(grp, new THREE.CylinderGeometry(R + 0.06, R + 0.06, 0.2, 20), mat, [0, 0.82, 0]);
      break;
  }
  return grp;
};
