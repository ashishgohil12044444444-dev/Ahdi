// The LOOK: 3-step cel shading + painted mottling + black ink outline (inverted hull).
import * as THREE from 'three';
export const INK = 0x17131c;
const grad = new THREE.DataTexture(new Uint8Array([120, 120, 200, 255].flatMap(v => [v, v, v, 255])), 4, 1);
grad.minFilter = grad.magFilter = THREE.NearestFilter; grad.needsUpdate = true;

const cache = new Map();
/** Painted toon material. o: {map, vertexColors, transparent, glow, rough} */
export function paint(color, o = {}) {
  const key = color + JSON.stringify({ ...o, map: o.map?.uuid }); if (cache.has(key)) return cache.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: grad, map: o.map || null, vertexColors: !!o.vertexColors, transparent: !!o.transparent, side: o.side ?? THREE.FrontSide });
  if (o.fill) { m.emissive = new THREE.Color(0xffffff); m.emissiveMap = o.map; m.emissiveIntensity = o.fill; }
  if (o.glow) { m.emissive = new THREE.Color(o.glow); m.emissiveIntensity = o.power ?? 1; }
  const k = (o.rough ?? 0.13).toFixed(3), s = (o.scale ?? 2.2).toFixed(3);
  m.onBeforeCompile = sh => {
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nvarying vec3 vOP;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvOP = position;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', `#include <common>
      varying vec3 vOP;
      float h3(vec3 p){ p = fract(p*.3183099+.1); p *= 17.; return fract(p.x*p.y*p.z*(p.x+p.y+p.z)); }
      float n3(vec3 x){ vec3 i=floor(x), f=fract(x); f=f*f*(3.-2.*f);
        return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),
                   mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z); }`)
      .replace('#include <color_fragment>', `#include <color_fragment>
        { float a = n3(vOP*${s}), b = n3(vOP*${s}*vec3(1.,2.7,1.)+9.);
          diffuseColor.rgb *= 1. + ${k}*(smoothstep(.42,.58,a)-.5) + ${k}*.6*(b-.5); }`);
  };
  m.customProgramCacheKey = () => k + s; cache.set(key, m); return m;
}

const inks = new Map();
function inkMat(w) {
  if (inks.has(w)) return inks.get(w);
  const m = new THREE.ShaderMaterial({ side: THREE.BackSide, uniforms: { w: { value: w }, asp: ASPECT, c: { value: new THREE.Color(INK) } },
    vertexShader: `attribute vec3 aN; uniform float w; uniform float asp;
      void main(){ mat4 M = modelViewMatrix; 
      #ifdef USE_INSTANCING
        M = modelViewMatrix * instanceMatrix;
      #endif
        vec4 v = M*vec4(position,1.); vec4 p = projectionMatrix*v; vec2 n = (mat3(M)*aN).xy; n /= max(length(n), 1e-4);
        float px = w * clamp(7./max(p.w,.1), .28, 1.7);            // thick near, thin far, never gone
        p.xy += n*px*p.w*vec2(1./asp,1.); gl_Position = p; }`,
    fragmentShader: `uniform vec3 c; void main(){ gl_FragColor = vec4(c,1.); }` });
  inks.set(w, m); return m;
}
export const ASPECT = { value: 16 / 9 };
/** average normals of vertices that share a position, so hard-edged boxes get a closed outline */
export function smoothN(g) {
  if (g.attributes.aN) return g; const p = g.attributes.position, n = g.attributes.normal, M = new Map(), a = new Float32Array(p.count * 3);
  const k = i => [p.getX(i), p.getY(i), p.getZ(i)].map(v => Math.round(v * 1e3)).join();
  for (let i = 0; i < p.count; i++) { const s = M.get(k(i)) || [0, 0, 0]; s[0] += n.getX(i); s[1] += n.getY(i); s[2] += n.getZ(i); M.set(k(i), s); }
  for (let i = 0; i < p.count; i++) { const s = M.get(k(i)), l = Math.hypot(...s) || 1; a.set(s.map(v => v / l), i * 3); }
  g.setAttribute('aN', new THREE.BufferAttribute(a, 3)); return g;
}
/** mesh + ink. w = outline width in half-screen heights (0 = no line) */
export function M(geo, mat, w = 0.0075, shadow = true) {
  const m = new THREE.Mesh(geo, typeof mat === 'object' ? mat : paint(mat)); m.castShadow = shadow; m.receiveShadow = true;
  if (w) { const o = new THREE.Mesh(smoothN(geo), inkMat(w)); m.add(o); }
  return m;
}
export function crowdMesh(geo, n, w = 0.006) {
  const m = new THREE.InstancedMesh(geo, paint(0xffffff, { vertexColors: true, scale: 5, rough: .22 }), n), o = new THREE.InstancedMesh(smoothN(geo), inkMat(w), n);
  o.instanceMatrix = m.instanceMatrix; m.castShadow = m.receiveShadow = true; m.frustumCulled = o.frustumCulled = false; const g = new THREE.Group(); g.add(m, o); g.inst = m; return g;
}
/** merge geometries with a flat colour each: [[geo, colour, Matrix4?]] */
export function merge(parts) {
  const P = [], N = [], C = [];
  for (const [g0, col, mx] of parts) { let g = g0.index ? g0.toNonIndexed() : g0.clone(); if (mx) g.applyMatrix4(mx); const c = new THREE.Color(col);
    P.push(...g.attributes.position.array); N.push(...g.attributes.normal.array); for (let i = 0; i < g.attributes.position.count; i++) C.push(c.r, c.g, c.b); }
  const g = new THREE.BufferGeometry(); for (const [k, a] of [['position', P], ['normal', N], ['color', C]]) g.setAttribute(k, new THREE.Float32BufferAttribute(a, 3)); return g;
}
export function tex(w, h, draw) { const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; }
