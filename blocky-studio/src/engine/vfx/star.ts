// Effects for "The Star": the player's Star, a small gold star that floats at his shoulder and tells the future. It tilts
// to warn of a dodge, flashes for a win, turns blood red, and can carry a countdown under it. Pure function of the frame.
//   pos [x,y,z] or path [{f, v:[x,y,z]}]; size; tilt keys (degrees, + = leans to its left); flash [frames]; red keys 0..1;
//   timer keys (seconds; omit to hide); light (point light strength); spin (radians a frame); bob (studs)
import * as THREE from "three";
import { vfx } from "./index";
import { starGeometry } from "../sets/starSets";

type K = { f: number; v: number }[] | undefined;
const key = (keys: K | number, f: number, def = 0) => {
  if (typeof keys === "number") return keys;
  if (!keys?.length) return def;
  if (f <= keys[0].f) return keys[0].v;
  for (let i = 1; i < keys.length; i++) if (f <= keys[i].f) { const a = keys[i - 1], b = keys[i]; const u = (f - a.f) / Math.max(1e-6, b.f - a.f); return a.v + (b.v - a.v) * u * u * (3 - 2 * u); }
  return keys[keys.length - 1].v;
};
const path = (keys: { f: number; v: number[] }[], f: number) => {
  if (f <= keys[0].f) return keys[0].v;
  for (let i = 1; i < keys.length; i++) if (f <= keys[i].f) { const a = keys[i - 1], b = keys[i], u = (f - a.f) / Math.max(1e-6, b.f - a.f), s = u * u * (3 - 2 * u); return a.v.map((x, j) => x + (b.v[j] - x) * s); }
  return keys[keys.length - 1].v;
};
let SOFT: THREE.Texture | null = null;
const soft = () => SOFT ??= (() => {
  const c = document.createElement("canvas"); c.width = c.height = 128; const g = c.getContext("2d")!;
  const gr = g.createRadialGradient(64, 64, 0, 64, 64, 64); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(0.25, "rgba(255,255,255,0.5)"); gr.addColorStop(1, "rgba(255,255,255,0)");
  g.fillStyle = gr; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const GOLD = new THREE.Color("#ffc93a"), GOLDE = new THREE.Color("#ffae1a"), RED = new THREE.Color("#b00a18"), REDE = new THREE.Color("#ff0a1a");

vfx.add("starItem", (p) => {
  const g = new THREE.Group(), size = p.size ?? 0.5;
  const mat = new THREE.MeshStandardMaterial({ color: GOLD.clone(), emissive: GOLDE.clone(), emissiveIntensity: 0.9, roughness: 0.25, metalness: 0.7 });
  const star = new THREE.Mesh(starGeometry(1, 0.44, 0.34, 0.1), mat); star.scale.setScalar(size); g.add(star);
  const haloM = new THREE.SpriteMaterial({ map: soft(), color: GOLD.clone(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false });
  const halo = new THREE.Sprite(haloM); g.add(halo);
  const light = new THREE.PointLight("#ffcc55", 0, size * 16, 1.6); g.add(light);
  // the countdown under the star
  const c = document.createElement("canvas"); c.width = 256; c.height = 96;
  const tt = new THREE.CanvasTexture(c); tt.colorSpace = THREE.SRGBColorSpace;
  const label = new THREE.Sprite(new THREE.SpriteMaterial({ map: tt, transparent: true, depthWrite: false, toneMapped: false }));
  label.scale.set(size * 2.6, size * 0.98, 1); label.position.y = -size * 1.7; g.add(label);
  let shown = "";
  const flashes: number[] = p.flash ?? [];
  return { object: g, update: (f: number, cam: THREE.PerspectiveCamera) => {
    const at = p.path ? path(p.path, f) : (p.pos ?? [0, 0, 0]);
    g.position.set(at[0], at[1] + Math.sin(f * 0.09) * (p.bob ?? 0.08), at[2]);
    g.quaternion.copy(cam.quaternion); // face the camera, then tilt and spin about its own axes
    star.rotation.set(0, Math.sin(f * 0.05) * 0.35 + f * (p.spin ?? 0), (key(p.tilt, f, 0) * Math.PI) / 180);
    const red = Math.max(0, Math.min(1, key(p.red, f, 0)));
    let fl = 0; for (const f0 of flashes) if (f >= f0 && f < f0 + 14) fl = Math.max(fl, 1 - (f - f0) / 14);
    mat.color.copy(GOLD).lerp(RED, red); mat.emissive.copy(GOLDE).lerp(REDE, red); mat.emissiveIntensity = 0.9 + fl * 3 + red * 0.6;
    haloM.color.copy(GOLD).lerp(REDE, red).multiplyScalar(0.55 + fl * 1.5 + red * 0.3);
    halo.scale.setScalar(size * (4.2 + fl * 9 + Math.sin(f * 0.2) * 0.2));
    light.color.copy(GOLD).lerp(REDE, red); light.intensity = (p.light ?? 6) * (1 + fl * 4);
    const vis = key(p.show, f, 1); g.visible = vis > 0.5;
    if (p.timer !== undefined) {
      const s = Math.max(0, key(p.timer, f, 10)).toFixed(2);
      const txt = s + (red > 0.5 ? "R" : "G");
      if (txt !== shown) {
        shown = txt; const x = c.getContext("2d")!; x.clearRect(0, 0, 256, 96);
        x.font = "900 64px Poppins, Arial Black, Arial"; x.textAlign = "center"; x.textBaseline = "middle";
        x.lineWidth = 10; x.strokeStyle = "rgba(0,0,0,0.65)"; x.strokeText(s, 128, 50);
        x.fillStyle = red > 0.5 ? "#ff4050" : "#fff2c0"; x.fillText(s, 128, 50); tt.needsUpdate = true;
      }
      label.visible = true;
    } else label.visible = false;
  } };
});
