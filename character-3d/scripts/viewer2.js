import * as TT from 'three';

import B64 from './out2/hero.glb';
import * as T from 'three';import {GLTFLoader} from './GLTFLoader.js';
const R=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});document.body.append(R.domElement);R.shadowMap.enabled=true;R.shadowMap.type=T.PCFSoftShadowMap;const S=new T.Scene();S.background=new T.Color(0xcfdce6);S.fog=new T.Fog(0xcfdce6,7,14);const cam=new T.PerspectiveCamera(24,1,.1,50);
const G=await new GLTFLoader().parseAsync(B64.buffer.slice(B64.byteOffset,B64.byteOffset+B64.byteLength),''),g=G.scene;S.add(g);g.position.x=.063;const L=new T.DirectionalLight(0xffffff,3);L.position.set(1.8,3.6,3);L.castShadow=true;L.shadow.mapSize.set(2048,2048);Object.assign(L.shadow.camera,{left:-1.5,right:1.5,top:2,bottom:-1});L.shadow.radius=4;S.add(L);
const fl=new T.Mesh(new T.CircleGeometry(12,64),new T.ShadowMaterial({opacity:.22}));const base=new T.Mesh(new T.CircleGeometry(12,64),new T.MeshBasicMaterial({color:0xdbe5ec}));for(const f of[base,fl]){f.rotation.x=-Math.PI/2;S.add(f)}fl.position.y=.002;fl.receiveShadow=true;
const add=[];g.traverse(o=>{if(o.isMesh){const map=o.material.map;map.anisotropy=8;const m=o.material=new T.MeshBasicMaterial({map});o.castShadow=true;o.frustumCulled=false;
m.onBeforeCompile=s=>{s.uniforms.ld={value:new T.Vector3(.38,.55,.74)};s.vertexShader='varying vec3 vN;varying vec3 vO;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n#ifdef USE_SKINNING\n vec3 q=mat3(skinMatrix)*normal;\n#else\n vec3 q=normal;\n#endif\n vN=normalize(mat3(modelMatrix)*q);vO=position;');
s.fragmentShader='varying vec3 vN;varying vec3 vO;uniform vec3 ld;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 float d=dot(normalize(vN),normalize(ld));float face=smoothstep(.13,.10,abs(vO.x+.063))*smoothstep(1.38,1.41,vO.y)*smoothstep(1.62,1.58,vO.y)*smoothstep(.12,.16,vO.z);float k=mix(smoothstep(-.12,-.02,d),1.,face*.8);diffuseColor.rgb*=mix(vec3(.62,.66,.82),vec3(1.05),k);`)};
const e=o.isSkinnedMesh?new T.SkinnedMesh(o.geometry,null):new T.Mesh(o.geometry);const om=new T.MeshBasicMaterial({color:0x141420,side:T.BackSide});om.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <begin_vertex>','vec3 transformed=position+normal*.0028;')};e.material=om;e.frustumCulled=false;if(o.isSkinnedMesh)e.bind(o.skeleton,o.bindMatrix);add.push([o.parent,e])}});add.forEach(([p,e])=>p.add(e));
const mx=new T.AnimationMixer(g),A=Object.fromEntries(G.animations.map(a=>[a.name,mx.clipAction(a)]));for(const k in A){A[k].play();A[k].weight=0}window.names=Object.keys(A);

R.setPixelRatio(Math.min(devicePixelRatio,2));let az=.4,el=.06,dist=4.6,ty=.85,spin=true,cur='Idle',mix=0,last=performance.now(),P=new Map(),pd=0;g.position.x=.063;
const el_=R.domElement;el_.style.touchAction='none';
el_.onpointerdown=e=>{P.set(e.pointerId,[e.clientX,e.clientY]);el_.setPointerCapture(e.pointerId);pd=0};
el_.onpointerup=el_.onpointercancel=e=>{P.delete(e.pointerId);pd=0};
el_.onpointermove=e=>{const o=P.get(e.pointerId);if(!o)return;const dx=e.clientX-o[0],dy=e.clientY-o[1];P.set(e.pointerId,[e.clientX,e.clientY]);if(P.size==1){az-=dx*.008;el=Math.max(-.1,Math.min(1.2,el+dy*.006));setSpin(false)}else{const[a,b]=[...P.values()],q=Math.hypot(a[0]-b[0],a[1]-b[1]);if(pd)zoom(pd/q);pd=q}};
const zoom=k=>{dist=Math.max(1.6,Math.min(8,dist*k));ty=1.38-.53*Math.min(1,Math.max(0,(dist-1.8)/2.4))};
el_.onwheel=e=>{e.preventDefault();zoom(Math.exp(e.deltaY*.001))};
const $=i=>document.getElementById(i),setSpin=v=>{spin=v;$('spin').setAttribute('aria-pressed',v)},setClip=c=>{cur=c;if(c!='Walk'&&c!='Idle')A[c].time=0;for(const b of document.querySelectorAll('[data-c]'))b.setAttribute('aria-pressed',b.dataset.c==c)};
$('spin').onclick=()=>setSpin(!spin);for(const b of document.querySelectorAll('[data-c]'))b.onclick=()=>setClip(b.dataset.c);$('face').onclick=()=>{az=.3;el=.02;dist=1.9;zoom(1);setSpin(false)};$('full').onclick=()=>{dist=4.6;zoom(1)};
A.Idle.weight=1;$('load').remove();
R.setAnimationLoop(n=>{const dt=Math.min(.05,(n-last)/1000);last=n;const w=innerWidth,h=innerHeight,c=R.getSize(new T.Vector2());if(c.x!=w||c.y!=h){R.setSize(w,h);cam.aspect=w/h}cam.fov=w/h<.6?34:24;cam.updateProjectionMatrix();if(spin)az+=dt*.5;for(const k in A)A[k].weight+=((k==cur?1:0)-A[k].weight)*Math.min(1,dt*7);mx.update(dt);
cam.position.set(Math.sin(az)*dist*Math.cos(el),ty+Math.sin(el)*dist,Math.cos(az)*dist*Math.cos(el));cam.lookAt(0,ty,0);R.render(S,cam)});window.ready=1;