// A person dissolving into fog: every material of an avatar gets a noise threshold in world space. The outline goes first
// (surfaces seen edge-on), the noise crawls upward with time, and just before a patch vanishes it turns to the grey of ash.
// Nothing glows. erase 0 = whole, 1 = gone. A small erase makes the outline flicker.
import * as THREE from "three";

const CHUNK = /* glsl */ `
uniform float uErase; uniform float uETime; uniform vec3 uAsh;
varying vec3 vEraseW;
float eh3(vec3 p) { p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
float evn(vec3 x) {
  vec3 i = floor(x); vec3 f = fract(x); f = f * f * (3.0 - 2.0 * f);
  return mix(mix(mix(eh3(i), eh3(i + vec3(1, 0, 0)), f.x), mix(eh3(i + vec3(0, 1, 0)), eh3(i + vec3(1, 1, 0)), f.x), f.y),
             mix(mix(eh3(i + vec3(0, 0, 1)), eh3(i + vec3(1, 0, 1)), f.x), mix(eh3(i + vec3(0, 1, 1)), eh3(i + vec3(1, 1, 1)), f.x), f.y), f.z);
}`;

export type Erasable = { set: (v: number, frame: number) => void };

export const makeErasable = (root: THREE.Object3D): Erasable => {
  const u = { uErase: { value: 0 }, uETime: { value: 0 }, uAsh: { value: new THREE.Color("#7a848e") } };
  const done = new Set<THREE.Material>();
  const meshes: THREE.Mesh[] = [];
  root.traverse((o) => {
    const mesh = o as THREE.Mesh; if (!mesh.isMesh) return;
    meshes.push(mesh); mesh.userData.castShadow0 = mesh.castShadow;
    const list = (Array.isArray(mesh.material) ? mesh.material : [mesh.material]) as THREE.Material[];
    for (const m of list) {
      if (done.has(m) || !(m as THREE.MeshStandardMaterial).isMeshStandardMaterial) continue;
      done.add(m);
      const prev = m.onBeforeCompile;
      m.onBeforeCompile = (sh, r) => {
        prev?.call(m, sh, r);
        Object.assign(sh.uniforms, u);
        sh.vertexShader = sh.vertexShader
          .replace("#include <common>", "#include <common>\nvarying vec3 vEraseW;")
          .replace("#include <project_vertex>", "#include <project_vertex>\nvEraseW = (modelMatrix * vec4(transformed, 1.0)).xyz;");
        sh.fragmentShader = sh.fragmentShader
          .replace("#include <common>", "#include <common>\n" + CHUNK)
          .replace("#include <normal_fragment_maps>", `#include <normal_fragment_maps>
  if (uErase > 0.001) {
    vec3 q = vEraseW * 1.7 + vec3(0.0, -uETime * 0.55, uETime * 0.13);
    float n = 0.6 * evn(q) + 0.3 * evn(q * 2.3 + 7.1) + 0.1 * evn(q * 5.3 + 3.7);
    float rim = 1.0 - abs(dot(normalize(normal), normalize(vViewPosition)));
    float score = n * 0.62 + (1.0 - rim) * 0.38;
    float t = uErase * 1.12 - 0.06;
    if (score < t) discard;
    float ash = 1.0 - smoothstep(t, t + 0.07, score);
    diffuseColor.rgb = mix(diffuseColor.rgb, uAsh, ash * 0.85);
  }`);
      };
      m.customProgramCacheKey = () => "erase1";
      m.needsUpdate = true;
    }
  });
  return {
    set: (v, frame) => {
      u.uErase.value = v; u.uETime.value = frame / 30;
      for (const mesh of meshes) mesh.castShadow = v < 0.45 && mesh.userData.castShadow0 === true;
    },
  };
};
