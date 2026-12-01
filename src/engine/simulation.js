
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

import { gsap } from 'gsap';
import {PARTS,FACTORS,STEPS,PRODUCTS} from '../data/content';

export function createSimulation(root, options) {
const scenes=[],renderers=[],textures=[],renderTargets=[],orbitControls=[],observers=[],frames=new Set(),tweenTargets=new Set();
const abort=new AbortController();let disposed=false,careApi=null;
const motionQuery=window.matchMedia('(prefers-reduced-motion: reduce)');
let reducedMotion=motionQuery.matches;
const listen=(target,event,handler)=>target.addEventListener(event,handler,{signal:abort.signal});
listen(motionQuery,'change',event=>{reducedMotion=event.matches;});
function trackScene(){const scene=new THREE.Scene();scenes.push(scene);return scene;}
function trackRenderer(settings){const renderer=new THREE.WebGLRenderer(settings);renderers.push(renderer);renderer.domElement.setAttribute('aria-hidden','true');listen(renderer.domElement,'webglcontextlost',event=>{event.preventDefault();options.onError('Kết nối WebGL đã bị gián đoạn. Vui lòng tải lại trang.');});return renderer;}
function trackTexture(texture){textures.push(texture);return texture;}
function trackControls(controls){orbitControls.push(controls);return controls;}
function observeResize(callback){const observer=new ResizeObserver(callback);observers.push(observer);return observer;}
function observeIntersection(callback,settings){const observer=new IntersectionObserver(callback,settings);observers.push(observer);return observer;}
function schedule(callback){const id=requestAnimationFrame(()=>{frames.delete(id);if(!disposed)callback();});frames.add(id);}
function cancelCamera(camera,controls){gsap.killTweensOf(camera.position);gsap.killTweensOf(controls.target);}
function moveCamera(camera,controls,position,target,snap=false){
 cancelCamera(camera,controls);tweenTargets.add(camera.position);tweenTargets.add(controls.target);
 if(snap||reducedMotion){camera.position.copy(position);controls.target.copy(target);return;}
 gsap.to(camera.position,{x:position.x,y:position.y,z:position.z,duration:1.1,ease:'power2.inOut',overwrite:true});
 gsap.to(controls.target,{x:target.x,y:target.y,z:target.z,duration:1.1,ease:'power2.inOut',overwrite:true});
}
function dispose(){
 if(disposed)return;disposed=true;abort.abort();frames.forEach(cancelAnimationFrame);frames.clear();observers.forEach(o=>o.disconnect());orbitControls.forEach(c=>c.dispose());tweenTargets.forEach(t=>gsap.killTweensOf(t));
 const geometries=new Set(),materials=new Set(),allTextures=new Set(textures);
 scenes.forEach(scene=>scene.traverse(object=>{if(object.geometry)geometries.add(object.geometry);if(object.material)(Array.isArray(object.material)?object.material:[object.material]).forEach(m=>materials.add(m));}));
 materials.forEach(m=>{Object.values(m).forEach(v=>{if(v?.isTexture)allTextures.add(v);});m.dispose();});geometries.forEach(g=>g.dispose());allTextures.forEach(t=>t.dispose());renderTargets.forEach(t=>t.dispose());renderers.forEach(r=>{r.dispose();r.forceContextLoss();r.domElement.remove();});
 root.querySelector('#labels')?.replaceChildren();root.querySelector('#labels2')?.replaceChildren();
}
try {
const $ = s => root.querySelector(s);
const V3 = THREE.Vector3;
const lerp = (a, b, t) => a + (b - a) * t;
const clamp01 = x => Math.max(0, Math.min(1, x));
const smooth = (e0, e1, x) => { const t = clamp01((x - e0) / (e1 - e0)); return t * t * (3 - 2 * t); };
function mulberry32(a){return function(){a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
const R = mulberry32(7);

/* ---------------- Renderer ---------------- */
const viewer = $('#viewer');
const renderer = trackRenderer({ antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setClearColor(0x000000, 0);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;
viewer.prepend(renderer.domElement);
const pmrem = new THREE.PMREMGenerator(renderer);
const room = new RoomEnvironment(); const envTarget = pmrem.fromScene(room, 0.04); renderTargets.push(envTarget); const envTex = envTarget.texture; room.dispose(); pmrem.dispose();
const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 120);
camera.position.set(7.8, 4.6, 10.5);
const controls = trackControls(new OrbitControls(camera, renderer.domElement));
controls.enableDamping = true; controls.dampingFactor = 0.08;
controls.target.set(0, -0.2, 0);
controls.minDistance = 0.6; controls.maxDistance = 24;
controls.maxPolarAngle = Math.PI * 0.64;
controls.addEventListener('start', () => { cancelCamera(camera,controls); });
function resize(){ const w = viewer.clientWidth, h = viewer.clientHeight; if(!w||!h) return; renderer.setSize(w, h, false); camera.aspect = w / h; camera.updateProjectionMatrix(); }
observeResize(resize).observe(viewer); resize();

function addLights(sc){
 sc.add(new THREE.HemisphereLight(0xfff4e6, 0xd9a58a, 1.15));
 const d = new THREE.DirectionalLight(0xffffff, 1.7); d.position.set(5, 9, 7); sc.add(d);
 const f = new THREE.DirectionalLight(0xffe0cc, 0.55); f.position.set(-7, 2, -4); sc.add(f);
 const r = new THREE.DirectionalLight(0xfff0e0, 0.45); r.position.set(-2, 3, 9); sc.add(r);
}

/* ---------------- Textures ---------------- */
function canvasTex(w,h,draw,srgb=true){const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');draw(g,w,h);const t=trackTexture(new THREE.CanvasTexture(c));if(srgb)t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;return t;}
const dermisTex = canvasTex(1024,512,(g,w,h)=>{
 const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,'#F8BDB3');gr.addColorStop(1,'#EE9F98');g.fillStyle=gr;g.fillRect(0,0,w,h);
 for(let i=0;i<130;i++){const y=R()*h,x=R()*w-120,len=160+R()*260,amp=6+R()*14;g.strokeStyle=`rgba(255,${(215+R()*35)|0},${(205+R()*35)|0},${0.3+R()*0.35})`;g.lineWidth=2+R()*4;g.beginPath();g.moveTo(x,y);for(let k=1;k<=8;k++)g.quadraticCurveTo(x+len*(k-.5)/8,y+(k%2?amp:-amp),x+len*k/8,y+(R()-.5)*6);g.stroke();}
 for(let i=0;i<45;i++){const y=R()*h,x=R()*w;g.strokeStyle='rgba(205,105,105,.22)';g.lineWidth=1.2;g.beginPath();g.moveTo(x,y);g.bezierCurveTo(x+40,y-20,x+80,y+20,x+130,y-4);g.stroke();}
 for(let i=0;i<320;i++){g.fillStyle='rgba(190,90,90,.16)';g.beginPath();g.arc(R()*w,R()*h,1+R()*2.2,0,7);g.fill();}
});
const epiTex = canvasTex(1024,256,(g,w,h)=>{
 const rows=[[0,34,'#F8E2D2',60,10],[34,80,'#F3C7B2',46,14],[80,190,'#EFB1A1',36,24],[190,256,'#DB8A7E',18,40]];
 rows.forEach(([y0,y1,col,cw,ch])=>{g.fillStyle=col;g.fillRect(0,y0,w,y1-y0);for(let y=y0;y<y1;y+=ch){const off=R()*cw;for(let x=-off;x<w;x+=cw){g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=1.5;g.beginPath();g.roundRect?g.roundRect(x+1,y+1,cw-3,ch-3,Math.min(cw,ch)/3):g.rect(x+1,y+1,cw-3,ch-3);g.stroke();if(y0>=80){g.fillStyle='rgba(150,70,70,.25)';g.beginPath();g.arc(x+cw/2,y+ch/2,Math.min(cw,ch)/6,0,7);g.fill();}}}});
 g.strokeStyle='rgba(255,255,255,.6)';for(let i=0;i<5;i++){g.beginPath();g.moveTo(0,6+i*6);g.lineTo(w,6+i*6+R()*2);g.stroke();}
});
const fatTex = canvasTex(1024,512,(g,w,h)=>{
 g.fillStyle='#F2CD77';g.fillRect(0,0,w,h);
 const pts=[];for(let i=0;i<900&&pts.length<230;i++){const x=R()*w,y=R()*h,r=20+R()*22;if(pts.every(p=>Math.hypot(p[0]-x,p[1]-y)>p[2]+r-4))pts.push([x,y,r]);}
 pts.forEach(([x,y,r])=>{const gr=g.createRadialGradient(x-r*.3,y-r*.3,r*.1,x,y,r);gr.addColorStop(0,'#FFF3C4');gr.addColorStop(1,'#F7DA8E');g.fillStyle=gr;g.beginPath();g.arc(x,y,r,0,7);g.fill();g.strokeStyle='#DDB25A';g.lineWidth=3;g.stroke();});
 for(let i=0;i<8;i++){g.strokeStyle='rgba(220,130,120,.35)';g.lineWidth=4;g.beginPath();g.moveTo(R()*w,0);g.bezierCurveTo(R()*w,h*.3,R()*w,h*.7,R()*w,h);g.stroke();}
});
const topTex = canvasTex(1024,1024,(g,w,h)=>{
 g.fillStyle='#F1C3AC';g.fillRect(0,0,w,h);
 for(let i=0;i<4000;i++){g.fillStyle=`rgba(${R()<.5?255:200},${R()<.5?235:150},${R()<.5?220:130},.18)`;g.fillRect(R()*w,R()*h,2,2);}
 g.strokeStyle='rgba(190,120,100,.28)';g.lineWidth=2;
 for(let i=0;i<140;i++){let x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<3;k++){x+=(R()-.5)*90;y+=(R()-.5)*90;g.lineTo(x,y);}g.stroke();}
});
const hexTex = canvasTex(512,512,(g,w,h)=>{
 g.fillStyle='rgba(150,215,255,.35)';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.95)';g.lineWidth=3;
 const s=26,hh=Math.sqrt(3)*s;for(let r=-1;r<w/hh+2;r++)for(let c=-1;c<w/(1.5*s)+2;c++){const cx=c*1.5*s,cy=r*hh+(c%2?hh/2:0);g.beginPath();for(let k=0;k<6;k++){const a=Math.PI/3*k;g.lineTo(cx+s*Math.cos(a),cy+s*Math.sin(a));}g.closePath();g.stroke();}
});
hexTex.wrapS=hexTex.wrapT=THREE.RepeatWrapping;hexTex.repeat.set(3,2);
const glowTex = canvasTex(128,128,(g,w,h)=>{const gr=g.createRadialGradient(64,64,0,64,64,64);gr.addColorStop(0,'rgba(255,255,255,1)');gr.addColorStop(.35,'rgba(255,255,255,.5)');gr.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
const shadowTex = canvasTex(256,256,(g,w,h)=>{const gr=g.createRadialGradient(128,128,10,128,128,128);gr.addColorStop(0,'rgba(140,70,25,.42)');gr.addColorStop(1,'rgba(140,70,25,0)');g.fillStyle=gr;g.fillRect(0,0,w,h);});
const fibrilTex = canvasTex(128,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);g.strokeStyle='rgba(0,0,0,.14)';g.lineWidth=7;for(let i=-4;i<8;i++){g.beginPath();g.moveTo(i*24,0);g.lineTo(i*24+60,h);g.stroke();}g.strokeStyle='rgba(255,255,255,.7)';g.lineWidth=3;for(let i=-4;i<8;i++){g.beginPath();g.moveTo(i*24+12,0);g.lineTo(i*24+72,h);g.stroke();}});
fibrilTex.wrapS=fibrilTex.wrapT=THREE.RepeatWrapping;fibrilTex.repeat.set(1,9);

/* ---------------- Scalp scene ---------------- */
const scene = trackScene(); addLights(scene);
const scalp = new THREE.Group(); scene.add(scalp);
const W=6, D=4, FAT_TOP=-1.7, FAT_H=1.5, DERM_TOP=0.6, EPI_H0=0.45;
let surfY = DERM_TOP + EPI_H0;
const tag = (o, part) => { o.userData.part = part; return o; };

function layerMats(tex,{side,front,topMap=null,topOp=0.96,cap}){
 const mk=(o,map)=>new THREE.MeshStandardMaterial({map,color:0xffffff,transparent:true,opacity:o,depthWrite:false,roughness:.78});
 const s=mk(side,tex), f=mk(front,tex);
 const t=topMap?mk(topOp,topMap):new THREE.MeshStandardMaterial({color:cap,transparent:true,opacity:side,depthWrite:false,roughness:.8});
 const b=new THREE.MeshStandardMaterial({color:cap,transparent:true,opacity:side,depthWrite:false});
 return [s,s,t,b,f,s];
}
const uniq = a => [...new Set(a)];
const fatMats = layerMats(fatTex,{side:.82,front:.55,cap:0xF2CD77});
const fat = tag(new THREE.Mesh(new THREE.BoxGeometry(W,FAT_H,D), fatMats),'fat'); fat.position.y = FAT_TOP-FAT_H/2; fat.renderOrder=3; scalp.add(fat);
const dermMats = layerMats(dermisTex,{side:.62,front:.34,cap:0xF2A8A0});
const derm = tag(new THREE.Mesh(new THREE.BoxGeometry(W,DERM_TOP-FAT_TOP,D), dermMats),'dermis'); derm.position.y=(DERM_TOP+FAT_TOP)/2; derm.renderOrder=2; scalp.add(derm);
const epiMats = layerMats(epiTex,{side:.9,front:.72,topMap:topTex,topOp:.93,cap:0xF1C3AC});
const epi = tag(new THREE.Mesh(new THREE.BoxGeometry(W,EPI_H0,D), epiMats),'epidermis'); epi.position.y=DERM_TOP+EPI_H0/2; epi.renderOrder=1; scalp.add(epi);
uniq(epiMats).forEach(m=>{m.emissive=new THREE.Color(0x000000);});
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(15,11), new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));
shadow.rotation.x=-Math.PI/2; shadow.position.y=FAT_TOP-FAT_H-0.02; scene.add(shadow);

function taperedTube(curve,segs,radial,rf){
 const g=new THREE.TubeGeometry(curve,segs,1,radial,false);
 const p=g.attributes.position, v=new V3(), c=new V3();
 for(let i=0;i<=segs;i++){curve.getPointAt(i/segs,c);const r=rf(i/segs);for(let j=0;j<=radial;j++){const k=i*(radial+1)+j;v.fromBufferAttribute(p,k).sub(c).multiplyScalar(r).add(c);p.setXYZ(k,v.x,v.y,v.z);}}
 p.needsUpdate=true; return g;
}
function morphTube(curve,segs,radial,rfA,rfB){const a=taperedTube(curve,segs,radial,rfA);const b=taperedTube(curve,segs,radial,rfB);a.morphAttributes.position=[b.attributes.position];return a;}
function tubeBetween(pts,r,mat,segs=40){return new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),segs,r,8,false),mat);}

const sheathMat=new THREE.MeshStandardMaterial({color:0xE9B79C,transparent:true,opacity:.5,depthWrite:false,side:THREE.DoubleSide,roughness:.6});
const bulbMat=new THREE.MeshStandardMaterial({color:0x5a3522,transparent:true,opacity:.82,side:THREE.DoubleSide,roughness:.5,emissive:0x000000});
const papMat=new THREE.MeshStandardMaterial({color:0xE2546B,emissive:0xC0304A,emissiveIntensity:.35,roughness:.5});
const glandMat=new THREE.MeshStandardMaterial({color:0xF3CF70,emissive:0x6b4a00,emissiveIntensity:.15,roughness:.35});
const muscleMat=new THREE.MeshStandardMaterial({color:0xC9585E,roughness:.6});
const BROWN=new THREE.Color(0x2a1810), GREY=new THREE.Color(0xc9c4bc);

const follicles=[], hairs=[];
const sheathGeo=new THREE.LatheGeometry([[0.02,-2.8],[0.17,-2.76],[0.31,-2.64],[0.37,-2.46],[0.34,-2.25],[0.25,-2.05],[0.19,-1.8],[0.18,-1.0],[0.17,-0.2],[0.21,0.0]].map(p=>new THREE.Vector2(p[0],p[1])),36);
const bulbGeo=new THREE.LatheGeometry([[0.09,-2.74],[0.22,-2.69],[0.3,-2.56],[0.31,-2.42],[0.25,-2.24],[0.14,-2.1],[0.085,-1.98]].map(p=>new THREE.Vector2(p[0],p[1])),32);
const papGeo=new THREE.SphereGeometry(0.13,20,14);
function makeShaft(dir,lenK,startY,rnd){
 const pts=[[0,startY,0],[0,startY*0.5,0],[0,0,0],[0.12*dir,1.0*lenK,0.1],[0.5*dir,2.05*lenK,0.25],[1.1*dir,2.95*lenK,0.36],[1.75*dir,3.55*lenK,0.42]].map(p=>new V3(...p));
 const curve=new THREE.CatmullRomCurve3(pts);
 const tf=t=>t<0.55?1:lerp(1,0.14,(t-0.55)/0.45);
 const geo=morphTube(curve,72,10,t=>0.085*tf(t),t=>0.048*tf(t));
 const mat=new THREE.MeshPhysicalMaterial({color:BROWN.clone(),roughness:.36,metalness:0,clearcoat:.6,clearcoatRoughness:.22,sheen:.6,sheenRoughness:.4,sheenColor:new THREE.Color(0x9a6a48),envMap:envTex,envMapIntensity:.7,emissive:0x000000});
 const mesh=tag(new THREE.Mesh(geo,mat),'shaft');
 return {mesh,mat,curve};
}
const fpos=[[-1.95,1.45],[0.05,1.5],[1.85,1.35],[-1.0,-0.55],[1.0,-0.7],[-2.25,-1.35],[2.3,-1.15]];
const lossPlan=[9,0.62,9,0.48,0.8,0.92,9];
const greyPlan=[0.15,0.9,0.4,1,0.2,0.7,1];
fpos.forEach(([x,z],i)=>{
 const root=new THREE.Group(); root.position.set(x,surfY,z); scalp.add(root);
 const inner=new THREE.Group(); root.add(inner);
 inner.add(tag(new THREE.Mesh(sheathGeo,sheathMat),'follicle'));
 inner.add(tag(new THREE.Mesh(bulbGeo,bulbMat),'bulb'));
 const pap=tag(new THREE.Mesh(papGeo,papMat),'papilla'); pap.scale.set(1,.85,1); pap.position.y=-2.6; inner.add(pap);
 const gland=new THREE.Group(); [[0,-0.75,0,.13],[0.12,-0.95,.08,.155],[0.02,-1.13,-.05,.12]].forEach(([gx,gy,gz,r])=>{const s=tag(new THREE.Mesh(new THREE.SphereGeometry(r,18,14),glandMat),'sebaceous');s.position.set(gx,gy,gz);gland.add(s);});
 gland.position.x=0.3; root.add(gland);
 const mus=new THREE.Mesh(new THREE.CapsuleGeometry(0.05,1.2,4,10),muscleMat); tag(mus,'arrector');
 const a=new V3(-0.17,-1.35,0), b=new V3(-0.72,-0.12,0.05); mus.position.copy(a).add(b).multiplyScalar(.5); mus.quaternion.setFromUnitVectors(new V3(0,1,0), b.clone().sub(a).normalize()); mus.scale.y=a.distanceTo(b)/1.3; root.add(mus);
 const dir = i%2?-1:1;
 const s=makeShaft(dir,0.92+R()*0.2,-2.45,R); root.add(s.mesh);
 const f={root,inner,gland,x,z,minia:0.62+R()*0.1};
 follicles.push(f);
 hairs.push({mesh:s.mesh,mat:s.mat,lossAt:lossPlan[i],grey:greyPlan[i],thin:0.8+R()*0.2,root:null});
});
// extra surface hairs (density)
for(let i=0;i<16;i++){
 const x=-2.7+R()*5.4, z=-1.8+R()*3.0;
 if(fpos.some(([fx,fz])=>Math.hypot(fx-x,fz-z)<0.55)){i--;continue;}
 const root=new THREE.Group(); root.position.set(x,surfY,z); scalp.add(root);
 const s=makeShaft(R()<.5?1:-1,0.8+R()*0.3,-0.9,R); s.mesh.rotation.y=(R()-.5)*1.2; root.add(s.mesh);
 hairs.push({mesh:s.mesh,mat:s.mat,lossAt:R()<.55?0.35+R()*0.55:9,grey:R(),thin:0.7+R()*0.3,root});
}
const hairMats=hairs.map(h=>h.mat);

// vessels
const arteryMat=new THREE.MeshStandardMaterial({color:0xD8343A,roughness:.42,emissive:0x000000});
const veinMat=new THREE.MeshStandardMaterial({color:0x3a5fc8,roughness:.42,emissive:0x000000});
function wavyLine(y,z,ph,amp=0.08){const p=[];for(let i=0;i<=8;i++){const x=-3+i*0.75;p.push(new V3(x,y+amp*Math.sin(i*1.3+ph),z+0.12*Math.sin(i*0.9+ph)));}return new THREE.CatmullRomCurve3(p);}
const vesselDefs=[{c:wavyLine(-1.93,1.15,0),m:arteryMat,p:'artery',r:.1},{c:wavyLine(-2.1,1.55,1.2),m:veinMat,p:'vein',r:.11},{c:wavyLine(-1.95,-0.95,2.1),m:arteryMat,p:'artery',r:.09},{c:wavyLine(-2.12,-0.55,0.4),m:veinMat,p:'vein',r:.1}];
const vessels=vesselDefs.map(v=>{const g=morphTube(v.c,120,12,()=>v.r,()=>v.r*0.6);const m=tag(new THREE.Mesh(g,v.m),v.p);scalp.add(m);return m;});
const branchMats=[], loopObjs=[];
follicles.forEach(f=>{
 const front=f.z>0, zA=front?1.15:-0.95, zV=front?1.55:-0.55;
 const am=arteryMat.clone();am.transparent=true;branchMats.push(am);
 const vm=veinMat.clone();vm.transparent=true;branchMats.push(vm);
 const papY=surfY-2.68;
 scalp.add(tag(tubeBetween([new V3(f.x-0.4,-1.93,zA),new V3(f.x-0.2,-1.86,(zA+f.z)/2),new V3(f.x-0.04,papY-0.05,f.z)],0.035,am),'capillary'));
 scalp.add(tag(tubeBetween([new V3(f.x+0.4,-2.1,zV),new V3(f.x+0.22,-1.9,(zV+f.z)/2),new V3(f.x+0.05,papY-0.05,f.z)],0.035,vm),'capillary'));
});
[-2.75,-1.15,0.95,2.55,-0.35].forEach((x,i)=>{
 const z0 = i===4?-0.9:1.15, zt=i===4?-1.2:1.4;
 const am=arteryMat.clone();am.transparent=true;const vm=veinMat.clone();vm.transparent=true;
 const g=new THREE.Group();
 g.add(tag(tubeBetween([new V3(x,-1.93,z0),new V3(x+0.05,-0.8,(z0+zt)/2),new V3(x+0.12,0.1,zt),new V3(x+0.24,0.38,zt+0.05)],0.03,am),'capillary'));
 g.add(tag(tubeBetween([new V3(x+0.24,0.38,zt+0.05),new V3(x+0.38,0.1,zt+0.08),new V3(x+0.45,-0.9,zt+0.1),new V3(x+0.5,-2.1,z0+0.4)],0.03,vm),'capillary'));
 scalp.add(g); loopObjs.push({g,mats:[am,vm],th:0.25+i*0.13});
});
// nerve
const nerveMat=new THREE.MeshStandardMaterial({color:0xF2C94C,roughness:.5});
scalp.add(tag(tubeBetween([new V3(-3,-1.2,0.55),new V3(-2.3,-1.0,1.2),new V3(-1.75,-0.95,1.45),new V3(-1.0,-1.15,0.9),new V3(0.2,-1.05,1.25),new V3(1.3,-1.25,0.7),new V3(2.2,-1.05,1.0),new V3(3,-1.15,0.6)],0.03,nerveMat,80),'nerve'));
// sweat gland
const sweatMat=new THREE.MeshStandardMaterial({color:0xE7A2BA,roughness:.5});
{const pts=[];const cx=2.55,cy=-2.55,cz=1.55;for(let k=0;k<=120;k++){const a=k/120*Math.PI*8;pts.push(new V3(cx+0.2*Math.cos(a),cy+k/120*0.34,cz+0.2*Math.sin(a)));}
 [[cx+0.2,cy+0.55,cz],[cx+0.08,-1.2,cz+0.06],[cx+0.25,-0.3,cz-0.02],[cx+0.12,0.5,cz+0.04],[cx+0.2,1.0,cz]].forEach(p=>pts.push(new V3(...p)));
 scalp.add(tag(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts),260,0.05,8,false),sweatMat),'sweat'));}
// blood particles
const bloodParticles=[];{const g=new THREE.SphereGeometry(0.045,10,8);const m=new THREE.MeshBasicMaterial({color:0xff5b5b});for(let i=0;i<40;i++){const p=new THREE.Mesh(g,m);p.userData={t:R(),c:vesselDefs[i%2?2:0].c,th:R()};scalp.add(p);bloodParticles.push(p);}}
// flakes
const flakeMat=new THREE.MeshStandardMaterial({color:0xF3E8D2,roughness:.9,side:THREE.DoubleSide,emissive:0x000000});
const flakes=[];
for(let i=0;i<60;i++){const sh=new THREE.Shape();const n=6+((R()*3)|0),s=0.08+R()*0.16;for(let k=0;k<n;k++){const a=k/n*Math.PI*2,r=s*(0.6+R()*0.5);k?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r);}
 const m=tag(new THREE.Mesh(new THREE.ShapeGeometry(sh),flakeMat),'flake');m.rotation.set(-Math.PI/2+(R()-.5)*.35,(R()-.5)*.3,R()*6);m.userData.x=-2.85+R()*5.7;m.userData.z=-1.85+R()*3.7;m.userData.th=R()*0.9;m.userData.lift=R()*0.03;scalp.add(m);flakes.push(m);}
const oilMat=new THREE.MeshStandardMaterial({color:0xF5D161,roughness:.08,metalness:.1,transparent:true,opacity:.82,emissive:0x5a4000,emissiveIntensity:.2});
const oils=[];
for(let i=0;i<26;i++){const f=fpos[i%fpos.length];const m=tag(new THREE.Mesh(new THREE.SphereGeometry(0.06+R()*0.07,16,10),oilMat),'oil');m.scale.y=.45;m.userData.x=f[0]+(R()-.5)*0.7;m.userData.z=f[1]+(R()-.5)*0.6;m.userData.th=R()*0.85;scalp.add(m);oils.push(m);}
// factor particles
const uvG=new THREE.Group(), polG=new THREE.Group(), rosG=new THREE.Group(), stressG=new THREE.Group(), chemG=new THREE.Group(), dnaG=new THREE.Group(), moistG=new THREE.Group(), nutG=new THREE.Group(), haloG=new THREE.Group();
[uvG,polG,rosG,stressG,chemG,dnaG,moistG,nutG,haloG].forEach(g=>{g.visible=false;scalp.add(g);});
const uvDir=new V3(0.45,-1,0.25).normalize();
{const geo=new THREE.CylinderGeometry(0.018,0.018,1.1,6);const mat=new THREE.MeshBasicMaterial({color:0xc58cff,transparent:true,opacity:.85});for(let i=0;i<30;i++){const m=new THREE.Mesh(geo,mat);m.quaternion.setFromUnitVectors(new V3(0,1,0),uvDir);m.position.set(-4+R()*6,2+R()*6,-2.2+R()*4);uvG.add(m);}}
{const geo=new THREE.IcosahedronGeometry(0.06,0);const mat=new THREE.MeshStandardMaterial({color:0x4d4d4d,roughness:1});for(let i=0;i<60;i++){const m=new THREE.Mesh(geo,mat);m.scale.setScalar(0.6+R()*0.9);m.position.set(-2.9+R()*5.8,surfY+R()*4,-1.9+R()*3.8);m.userData={rest:0,ph:R()*6};polG.add(m);}}
{const geo=new THREE.OctahedronGeometry(0.05);const mat=new THREE.MeshBasicMaterial({color:0xff3b2f});for(let i=0;i<34;i++){const m=new THREE.Mesh(geo,mat);m.userData={x:-2.8+R()*5.6,z:-1.8+R()*3.6,h:0.08+R()*0.5,ph:R()*6};rosG.add(m);}}
{const geo=new THREE.TorusGeometry(0.36,0.018,8,48);follicles.forEach((f,i)=>{[0,1].forEach(k=>{const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xa070ff,transparent:true}));m.rotation.x=Math.PI/2;m.userData={f,ph:i*0.3+k*0.75};stressG.add(m);const d=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0xff3b2f,transparent:true}));d.rotation.x=Math.PI/2;d.userData={f,ph:i*0.25+k*0.75};dnaG.add(d);});});}
{const geo=new THREE.SphereGeometry(0.06,12,10);const mat=new THREE.MeshStandardMaterial({color:0x4fcf8a,roughness:.15,transparent:true,opacity:.9});for(let i=0;i<24;i++){const m=new THREE.Mesh(geo,mat);m.scale.y=1.4;m.position.set(-2.5+R()*5,2+R()*3.5,-1.5+R()*3);chemG.add(m);}}
{const geo=new THREE.SphereGeometry(0.045,10,8);for(let i=0;i<40;i++){const m=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:0x6ec6ff,transparent:true}));m.userData={x:-2.8+R()*5.6,z:-1.8+R()*3.6,t:R()};moistG.add(m);}}
{const geo=new THREE.SphereGeometry(0.06,12,10);const mat=new THREE.MeshBasicMaterial({color:0xffc04d});for(let i=0;i<56;i++){const m=new THREE.Mesh(geo,mat);m.userData={f:follicles[i%follicles.length],t:R(),ph:R()*6};nutG.add(m);}}
follicles.forEach(f=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffb52e,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));s.scale.setScalar(1.3);s.userData={f};haloG.add(s);});
const barrierMat=new THREE.MeshPhysicalMaterial({color:0x9fd8ff,map:hexTex,transparent:true,opacity:0,roughness:.15,clearcoat:1,depthWrite:false});
const barrierFilm=tag(new THREE.Mesh(new THREE.BoxGeometry(W+0.04,0.06,D+0.04),barrierMat),'barrier'); barrierFilm.renderOrder=5; scalp.add(barrierFilm);

/* ---------------- Hair cross-section scene ---------------- */
const hairScene=trackScene(); addLights(hairScene); hairScene.environment=envTex;
{const rim=new THREE.DirectionalLight(0xfff1e0,1.4);rim.position.set(0,5,-12);hairScene.add(rim);const k2=new THREE.DirectionalLight(0xffffff,.8);k2.position.set(-6,6,8);hairScene.add(k2);}
const HR=1.2, HL=7;
const cutBump=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#808080';g.fillRect(0,0,w,h);for(let i=0;i<320;i++){const x=R()*w,c=R()<.5?255:0;g.strokeStyle=`rgba(${c},${c},${c},${0.05+R()*0.14})`;g.lineWidth=1+R()*2.5;g.beginPath();g.moveTo(x,0);g.lineTo(x+(R()-.5)*10,h);g.stroke();}},false);
const keratinTex=canvasTex(512,128,(g,w,h)=>{g.fillStyle='#fff';g.fillRect(0,0,w,h);for(let i=0;i<70;i++){const y=R()*h;g.strokeStyle=`rgba(0,0,0,${0.04+R()*0.07})`;g.lineWidth=1+R()*2;g.beginPath();g.moveTo(0,y);g.lineTo(w,y+(R()-.5)*4);g.stroke();}
 for(let i=0;i<150;i++){g.fillStyle=`rgba(${40+R()*20|0},${20+R()*10|0},10,${0.35+R()*0.35})`;g.beginPath();g.ellipse(R()*w,R()*h,4+R()*10,1.2+R()*2.2,0,0,7);g.fill();}});
keratinTex.wrapS=keratinTex.wrapT=THREE.RepeatWrapping;keratinTex.repeat.set(5,1);
const faceTexH=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#3b2519';g.fillRect(0,0,w,h);for(let i=0;i<900;i++){g.fillStyle=`rgba(${110+R()*50|0},${70+R()*30|0},${45+R()*20|0},.55)`;g.beginPath();g.ellipse(R()*w,R()*h,5+R()*8,3+R()*5,R()*3,0,7);g.fill();}for(let i=0;i<600;i++){g.fillStyle='rgba(20,10,5,.6)';g.beginPath();g.arc(R()*w,R()*h,1+R()*2,0,7);g.fill();}});
const faceTexD=canvasTex(512,512,(g,w,h)=>{g.fillStyle='#7a5c45';g.fillRect(0,0,w,h);for(let i=0;i<500;i++){g.fillStyle=`rgba(${170+R()*40|0},${130+R()*30|0},${95+R()*25|0},.5)`;g.beginPath();g.ellipse(R()*w,R()*h,5+R()*9,3+R()*5,R()*3,0,7);g.fill();}for(let i=0;i<70;i++){g.fillStyle='rgba(18,10,6,.85)';g.beginPath();g.ellipse(R()*w,R()*h,4+R()*16,3+R()*9,R()*3,0,7);g.fill();}g.strokeStyle='rgba(30,15,8,.7)';g.lineWidth=2;for(let i=0;i<30;i++){let x=R()*w,y=R()*h;g.beginPath();g.moveTo(x,y);for(let k=0;k<4;k++){x+=(R()-.5)*70;y+=(R()-.5)*70;g.lineTo(x,y);}g.stroke();}});
const meduTex=canvasTex(256,256,(g,w,h)=>{g.fillStyle='#4a3426';g.fillRect(0,0,w,h);for(let i=0;i<120;i++){const r=3+R()*10;g.fillStyle='rgba(15,8,4,.7)';g.beginPath();g.arc(R()*w,R()*h,r,0,7);g.fill();g.strokeStyle='rgba(160,120,90,.5)';g.lineWidth=1.5;g.stroke();}});
meduTex.wrapS=meduTex.wrapT=THREE.RepeatWrapping;meduTex.repeat.set(1,6);
function scaleGeo(rBack,rFront,h,th0,thLen,amp,rnd,deep){
 const g=new THREE.CylinderGeometry(rFront,rBack,h,thLen>6?96:28,4,true,th0,thLen);
 const p=g.attributes.position;const ph1=rnd()*6,ph2=rnd()*6,f1=3+((rnd()*4)|0),f2=11+((rnd()*8)|0);
 const notches=[];if(deep)for(let k=0;k<3;k++)notches.push([rnd()*Math.PI*2,0.12+rnd()*0.25]);
 for(let k=0;k<p.count;k++){const x=p.getX(k),y=p.getY(k),z=p.getZ(k);const t=(y+h/2)/h;const th=Math.atan2(x,z);
  let j=Math.sin(th*f1+ph1)*0.55+Math.sin(th*f2+ph2)*0.35;
  notches.forEach(([c,wd])=>{const d=Math.abs((((th-c)%(Math.PI*2))+Math.PI*3)%(Math.PI*2)-Math.PI);if(d<wd)j-=(1-d/wd)*2.4;});
  p.setY(k,y+t*t*j*amp);}
 g.computeVertexNormals();return g;
}
function buildStrand(healthy){
 const g=new THREE.Group(); const rnd=mulberry32(healthy?11:23);
 const pc=healthy?'cuticleH':'cuticleD', px=healthy?'cortexH':'cortexD';
 const cutMats=(healthy?[0x5a3b29]:[0xa47f62,0x98735a,0xb48e70]).map(c=>new THREE.MeshPhysicalMaterial({color:c,roughness:healthy?.28:.82,clearcoat:healthy?.9:0,clearcoatRoughness:.15,sheen:healthy?.5:.15,sheenColor:new THREE.Color(0xc89a72),bumpMap:cutBump,bumpScale:healthy?1.5:5,side:THREE.DoubleSide,emissive:0x000000}));
 const N=30;
 for(let i=0;i<N;i++){const zc=-0.17-i*0.22;
  if(healthy){const m=tag(new THREE.Mesh(scaleGeo(HR*0.975,HR*1.014,0.36,0,Math.PI*2,0.022,rnd,false),cutMats[0]),pc);m.rotation.x=Math.PI/2;m.position.z=zc;g.add(m);}
  else{const segs=4+((rnd()*3)|0);let a0=rnd()*1;for(let s=0;s<segs;s++){const len=Math.PI*2/segs*(0.8+rnd()*0.2);const th0=a0;a0+=Math.PI*2/segs;if(rnd()<(i<10?.28:.08))continue;
   const lift=i<12?0.05+rnd()*0.14:0.02+rnd()*0.06;
   const m=tag(new THREE.Mesh(scaleGeo(HR*0.975,HR*(1+lift),0.36,th0,len,0.09,rnd,true),cutMats[(rnd()*3)|0]),pc);m.rotation.x=Math.PI/2;m.position.z=zc;g.add(m);}}
 }
 const coreMat=new THREE.MeshStandardMaterial({color:healthy?0x3a2418:0x6b4f3c,roughness:.6,side:THREE.DoubleSide});
 const core=tag(new THREE.Mesh(new THREE.CylinderGeometry(HR*0.955,HR*0.955,HL,64,1,true),coreMat),px);core.rotation.x=Math.PI/2;core.position.z=-HL/2;g.add(core);
 const face=tag(new THREE.Mesh(new THREE.CircleGeometry(HR*0.955,64),new THREE.MeshStandardMaterial({map:healthy?faceTexH:faceTexD,roughness:.8})),px);face.position.z=0.001;g.add(face);
 const fibMat=new THREE.MeshPhysicalMaterial({map:keratinTex,color:healthy?0xb77b55:0xd8b896,roughness:healthy?.4:.85,sheen:healthy?.6:.15,sheenColor:new THREE.Color(0xffd2b0),clearcoat:healthy?.35:0,emissive:0x000000});
 const centers=[];for(let a=-3;a<=3;a++)for(let b=-3;b<=3;b++){const x=(a+b/2)*0.38,y=b*0.38*0.866;if(Math.hypot(x,y)<=0.86)centers.push([x,y]);}
 const medMat=new THREE.MeshStandardMaterial({map:meduTex,color:0xffffff,roughness:.9,emissive:0x000000});
 const hollowMat=new THREE.MeshStandardMaterial({color:0x120a06,roughness:1,emissive:0x000000});
 if(healthy){const md=tag(new THREE.Mesh(new THREE.CylinderGeometry(0.17,0.17,HL+0.12,32),medMat),'medullaH');md.rotation.x=Math.PI/2;md.position.z=-HL/2+0.06;g.add(md);}
 else{const ho=tag(new THREE.Mesh(new THREE.CircleGeometry(0.42,40),hollowMat),'hollowD');ho.position.z=0.004;g.add(ho);
  const wall=tag(new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.8,40,1,true),new THREE.MeshStandardMaterial({color:0x2a1a10,roughness:1,side:THREE.BackSide})),'hollowD');wall.rotation.x=Math.PI/2;wall.position.z=-0.4;g.add(wall);}
 const tmp=new V3();
 centers.forEach(([bx,by])=>{
  const isCenter=Math.hypot(bx,by)<0.01;if(isCenter)return;
  if(!healthy&&Math.hypot(bx,by)<0.4&&rnd()<.6)return;
  const bEnd=healthy?0.2+rnd()*0.5:0;const bdir=new V3(bx,by,0).normalize();const ph=rnd()*6;
  for(let f=0;f<7;f++){
   if(!healthy&&rnd()<.3)continue;
   const rb=f===0?0:0.115, fa=f*Math.PI/3+ph;
   const ze=healthy?bEnd+rnd()*0.06:-0.9+rnd()*1.9;
   const kd=0.6+rnd()*0.8, side=new V3(-bdir.y,bdir.x,0).multiplyScalar((rnd()-.5)*0.5);
   const pts=[];const M=32;
   for(let k=0;k<=M;k++){const z=lerp(-HL,ze,k/M);const fr=healthy?0:smooth(ze-1.1,ze,z);const ang=fa+z*1.9*(1-fr*0.6);const r=rb*(1+1.8*fr);
    tmp.set(bx+Math.cos(ang)*r,by+Math.sin(ang)*r,z);if(fr>0)tmp.addScaledVector(bdir,fr*0.32*kd).addScaledVector(side,fr);pts.push(tmp.clone());}
   const curve=new THREE.CatmullRomCurve3(pts);
   const geo=taperedTube(curve,64,6,t=>0.058*(healthy?(t>0.985?lerp(1,.75,(t-.985)/.015):1):(t>0.88?lerp(1,0.35,(t-0.88)/0.12):1)));
   g.add(tag(new THREE.Mesh(geo,fibMat),px));
  }
 });
 g.userData.mats={cut:cutMats,core:[coreMat,fibMat],med:healthy?[medMat]:[hollowMat]};
 return g;
}
const strandH=buildStrand(true), strandD=buildStrand(false);
strandH.position.set(-2.7,0,0);strandH.rotation.set(-0.12,0.5,0);
strandD.position.set(2.7,0,0);strandD.rotation.set(-0.12,-0.5,0);
hairScene.add(strandH,strandD);
const hShadow=shadow.clone();hShadow.position.set(0,-2.2,-2);hShadow.scale.set(1.3,1,1.2);hairScene.add(hShadow);
const hairDrops=[];{const geo=new THREE.SphereGeometry(0.09,20,14);for(let i=0;i<16;i++){const m=new THREE.Mesh(geo,new THREE.MeshPhysicalMaterial({color:0xd9f1ff,roughness:.02,transmission:1,ior:1.33,thickness:.3,transparent:true}));m.userData={t:R(),a:R()*Math.PI*2,z:-R()*4};strandD.add(m);hairDrops.push(m);}}

/* ---------------- Labels & info ---------------- */
const labelsEl=$('#labels'); let labelSet=[]; let showLabels=true;
function setLabels(list){labelsEl.innerHTML='';labelSet=list.map((L,i)=>{const el=document.createElement('button');el.type='button';el.className='lbl'+(L.cls?' '+L.cls:'');el.innerHTML=`<b>${L.n??i+1}</b>${L.t}`;if(L.part)el.addEventListener('click',()=>focusPart(L.part));labelsEl.appendChild(el);return {...L,el};});}
const tmpV=new V3();
function updateLabels(){const w=viewer.clientWidth,h=viewer.clientHeight;labelSet.forEach(L=>{L.get(tmpV);tmpV.project(camera);const vis=(showLabels||L.cls==='tag')&&tmpV.z<1&&Math.abs(tmpV.x)<1.1&&Math.abs(tmpV.y)<1.1;L.el.classList.toggle('hidden',!vis);L.el.style.transform=`translate(${((tmpV.x*.5+.5)*w-(L.cls==='tag'?L.el.offsetWidth/2:10)).toFixed(1)}px,${((-tmpV.y*.5+.5)*h-12).toFixed(1)}px)`;});}
const F=follicles;
const SCALP_LABELS=[
 {t:'Thân tóc',part:'shaft',get:v=>v.set(F[1].x+0.35,surfY+1.6,F[1].z+0.15)},
 {t:'Biểu bì',part:'epidermis',get:v=>v.set(-3,surfY-0.2,2)},
 {t:'Trung bì',part:'dermis',get:v=>v.set(-3,-0.6,2)},
 {t:'Hạ bì (mô mỡ)',part:'fat',get:v=>v.set(-3,-2.5,2)},
 {t:'Nang tóc',part:'follicle',get:v=>v.set(F[0].x+0.18,surfY-1.3,F[0].z)},
 {t:'Bầu tóc & nhú bì',part:'bulb',get:v=>v.set(F[0].x,surfY-2.6,F[0].z)},
 {t:'Tuyến bã nhờn',part:'sebaceous',get:v=>v.set(F[1].x+0.45,surfY-0.95,F[1].z)},
 {t:'Cơ dựng lông',part:'arrector',get:v=>v.set(F[1].x-0.5,surfY-0.75,F[1].z)},
 {t:'Động mạch',part:'artery',get:v=>vesselDefs[0].c.getPointAt(0.38,v)},
 {t:'Tĩnh mạch',part:'vein',get:v=>vesselDefs[1].c.getPointAt(0.62,v)},
 {t:'Tuyến mồ hôi',part:'sweat',get:v=>v.set(2.55,-2.4,1.6)},
 {t:'Dây thần kinh',part:'nerve',get:v=>v.set(0.2,-1.05,1.25)}
];
const HAIR_LABELS=[
 {t:'Sợi tóc khỏe mạnh',cls:'tag',get:v=>strandH.localToWorld(v.set(0,HR+0.9,0))},
 {t:'Sợi tóc lão hóa',cls:'tag',get:v=>strandD.localToWorld(v.set(0,HR+0.9,0))},
 {n:'✓',t:'Biểu bì khép kín, mịn',part:'cuticleH',get:v=>strandH.localToWorld(v.set(0,HR,-2.6))},
 {n:'✓',t:'Lõi tóc giàu protein',part:'cortexH',get:v=>strandH.localToWorld(v.set(0.2,-0.25,1.0))},
 {n:'!',t:'Biểu bì bong tróc',part:'cuticleD',cls:'bad',get:v=>strandD.localToWorld(v.set(0,HR+0.15,-2.2))},
 {n:'!',t:'Lõi tóc đứt gãy, rỗng',part:'cortexD',cls:'bad',get:v=>strandD.localToWorld(v.set(-0.55,-0.45,0.5))},
 {n:'✓',t:'Tủy tóc',part:'medullaH',get:v=>strandH.localToWorld(v.set(0,0,0.15))},
 {n:'!',t:'Lõi rỗng',part:'hollowD',cls:'bad',get:v=>strandD.localToWorld(v.set(0,0,0.02))}
];
/* focus (macro) targets: t = point to look at, off = camera offset (world) or c = camera position */
const SL=(s,x,y,z)=>v=>s.localToWorld(v.set(x,y,z));
const FOCUS={
 shaft:{m:hairMats,t:v=>v.set(F[1].x+0.3,surfY+1.2,F[1].z+0.1),off:[1.6,0.5,2.4]},
 epidermis:{m:uniq(epiMats),t:v=>v.set(-1.2,surfY-0.18,2.0),off:[0.9,1.0,2.1]},
 dermis:{m:uniq(dermMats),t:v=>v.set(-1.3,-0.5,2.0),off:[1.2,0.5,3.6]},
 fat:{m:uniq(fatMats),t:v=>v.set(-1.3,-2.45,2.0),off:[1.2,0.3,3.6]},
 follicle:{m:[sheathMat],fade:1,t:v=>v.set(F[0].x,surfY-1.4,F[0].z),off:[1.1,0.2,2.6]},
 bulb:{m:[bulbMat],fade:1,t:v=>v.set(F[0].x,surfY-2.45,F[0].z),off:[0.7,0.25,1.6]},
 papilla:{m:[papMat],fade:1,t:v=>v.set(F[0].x,surfY-2.62,F[0].z),off:[0.5,0.05,1.25]},
 sebaceous:{m:[glandMat],fade:1,t:v=>v.set(F[1].x+0.38,surfY-0.95,F[1].z),off:[0.7,0.25,1.5]},
 arrector:{m:[muscleMat],fade:1,t:v=>v.set(F[1].x-0.45,surfY-0.75,F[1].z),off:[0.6,0.3,1.7]},
 artery:{m:[arteryMat,...branchMats.filter((m,i)=>i%2===0),...loopObjs.map(l=>l.mats[0])],fade:1,t:v=>vesselDefs[0].c.getPointAt(0.42,v),off:[0.6,0.5,1.8]},
 vein:{m:[veinMat,...branchMats.filter((m,i)=>i%2===1),...loopObjs.map(l=>l.mats[1])],fade:1,t:v=>vesselDefs[1].c.getPointAt(0.6,v),off:[0.6,0.4,1.6]},
 capillary:{m:[...branchMats,...loopObjs.flatMap(l=>l.mats)],fade:1,t:v=>v.set(-1.0,-0.7,1.35),off:[0.9,0.3,2.2]},
 sweat:{m:[sweatMat],fade:1,t:v=>v.set(2.55,-2.4,1.55),off:[0.9,0.4,1.8]},
 nerve:{m:[nerveMat],fade:1,t:v=>v.set(0.2,-1.05,1.25),off:[0.9,0.3,2.0]},
 flake:{m:[flakeMat],t:v=>v.set(0.3,surfY,0.6),off:[0.9,1.3,1.8]},
 oil:{m:[oilMat],t:v=>v.set(F[1].x,surfY,F[1].z),off:[0.8,1.0,1.6]},
 barrier:{m:[barrierMat],t:v=>v.set(0,surfY,0.8),off:[1.8,1.8,3]},
 cuticleH:{m:strandH.userData.mats.cut,t:SL(strandH,0,HR*0.8,-1.8),c:SL(strandH,2.2,2.0,-0.6)},
 cortexH:{m:strandH.userData.mats.core,t:SL(strandH,0,0,0.4),c:SL(strandH,0.9,1.1,3.4)},
 medullaH:{m:strandH.userData.mats.med,t:SL(strandH,0,0,0.2),c:SL(strandH,0.4,0.6,2.0)},
 cuticleD:{m:strandD.userData.mats.cut,t:SL(strandD,0,HR*0.8,-1.6),c:SL(strandD,-2.2,2.0,-0.4)},
 cortexD:{m:strandD.userData.mats.core,t:SL(strandD,0,0,0.3),c:SL(strandD,-0.9,1.1,3.4)},
 hollowD:{m:strandD.userData.mats.med,t:SL(strandD,0,0,0),c:SL(strandD,-0.3,0.5,1.9)}
};
function showInfo(part){ if(PARTS[part]){state.focus=part;emitState();} }
/* raycast */
const ray=new THREE.Raycaster(), mouse=new THREE.Vector2(); let down=null;
const LAYERS=new Set(['epidermis','dermis','fat']);
function effVisible(o){while(o){if(!o.visible)return false;if(o.scale&&o.scale.x<0.02)return false;o=o.parent;}return true;}
listen(renderer.domElement,'pointerdown',e=>{down=[e.clientX,e.clientY];});
listen(renderer.domElement,'pointerup',e=>{
 if(!down||Math.hypot(e.clientX-down[0],e.clientY-down[1])>5)return;
 const r=renderer.domElement.getBoundingClientRect();mouse.set(((e.clientX-r.left)/r.width)*2-1,-((e.clientY-r.top)/r.height)*2+1);
 ray.setFromCamera(mouse,camera);
 const hits=ray.intersectObjects(activeScene().children,true).filter(h=>h.object.userData.part&&effVisible(h.object)&&!(h.object.material.opacity!==undefined&&h.object.material.transparent&&h.object.material.opacity<0.05));
 if(!hits.length){clearFocus(false);return;}
 let pick=hits[0];
 if(LAYERS.has(pick.object.userData.part)){const alt=hits.find(h=>!LAYERS.has(h.object.userData.part)&&h.distance-hits[0].distance<2.6);if(alt)pick=alt;}
 focusPart(pick.object.userData.part);
});

/* ---------------- State ---------------- */
const state={step:0,highlight:null,focus:null,factors:new Set()};
let aging=0, agingTarget=0;
function emitState(){options.onState({step:state.step,highlight:state.highlight,focus:state.focus,factors:[...state.factors],aging:Math.round(agingTarget*100),labels:showLabels});}
function setAgingTarget(v){agingTarget=clamp01(v);emitState();}
const activeScene=()=>state.step===4?hairScene:scene;

const CAM={
 default:[[7.8,4.6,10.5],[0,-0.2,0]], factors:[[6.2,6.8,10.8],[0,0.9,0]],
 dna:[[1.9,-0.9,7.0],[-0.5,-1.5,1.3]], blood:[[3.6,-1.2,8.6],[0,-1.8,1.0]],
 protein:[[4.6,4.4,8.2],[0,2.3,0.4]], barrier:[[4.6,3.8,6.9],[0,1.0,0.4]],
 hair:[[0,2.2,12.5],[0,-0.2,-1.6]], care:[[6.6,5.2,9.8],[0,0.3,0]], balance:[[0.5,8.5,6.5],[0,0.9,0]]
};
function flyTo(key,snap){const p=CAM[key];const tgt=new V3(...p[1]);let pos=new V3(...p[0]);if(camera.aspect<1.1)pos=pos.sub(tgt).multiplyScalar(1.45).add(tgt);moveCamera(camera,controls,pos,tgt,snap);}

/* highlight */
const HL_MATS={dna:[bulbMat,papMat],blood:[arteryMat,veinMat,...branchMats,...loopObjs.flatMap(l=>l.mats)],protein:hairMats,barrier:[...uniq(epiMats),flakeMat]};
const allHL=uniq([...Object.values(HL_MATS).flat(),...Object.values(FOCUS).flatMap(f=>f.m)]);
const layerAll=uniq([...fatMats,...dermMats,...epiMats]);layerAll.forEach(m=>m.userData.op=m.opacity);
let layerFade=1;
const stepCam=()=>['default','factors',state.highlight||'dna','default','hair','care'][state.step];
const stepLabels=()=>state.step===0?SCALP_LABELS:state.step===4?HAIR_LABELS:[];
function focusPart(part){
 const f=FOCUS[part];if(!f)return;
 if(state.step===4&&!/[HD]$/.test(part))return;
 if(state.step!==4&&/[HD]$/.test(part)){goStep(4);}
 state.focus=part;resetHL();
 const t=f.t(new V3());let c=f.c?f.c(new V3()):t.clone().add(new V3(...f.off));
 if(camera.aspect<1.1)c=c.sub(t).multiplyScalar(1.35).add(t);
 moveCamera(camera,controls,c,t);
 setLabels([{n:'◎',t:PARTS[part].t,cls:'focus',part,get:v=>f.t(v)}]);
 showInfo(part);
}
function clearFocus(cam){const hadFocus=state.focus;state.focus=null;emitState();if(!hadFocus){if(cam)flyTo(stepCam());return;}state.focus=null;resetHL();setLabels(stepLabels());if(cam)flyTo(stepCam());}
function pulse(T){let mats=null,col=0xff6a1a;if(state.focus&&FOCUS[state.focus]){mats=FOCUS[state.focus].m;col=0xffa020;}else if(state.highlight)mats=HL_MATS[state.highlight];if(!mats)return;const k=.5+.5*Math.sin(T*4);mats.forEach(m=>{m.emissive.setHex(col);m.emissiveIntensity=.15+.4*k;});}
allHL.forEach(m=>{if(!m.emissive)m.emissive=new THREE.Color(0);m.userData.baseE=m.emissive.getHex();m.userData.baseI=m.emissiveIntensity;});
function resetHL(){allHL.forEach(m=>{m.emissive.setHex(m.userData.baseE);m.emissiveIntensity=m.userData.baseI;});}
function setHighlight(k,cam=true){state.highlight=k;resetHL();if(k&&cam)flyTo(k);}

/* React controls the panel through the public controller. */
function renderPanel(){emitState();}
function goStep(i){
 if(!Number.isInteger(i)||i<0||i>=STEPS.length)return;
 const prev=state.step;state.step=i;state.focus=null;resetHL();state.highlight=null;

 if(i===0){setAgingTarget(0);flyTo('default');setLabels(SCALP_LABELS);}
 if(i===1){setAgingTarget(state.factors.size/FACTORS.length);flyTo('factors');setLabels([]);}
 if(i===2){setAgingTarget(1);setHighlight('dna');setLabels([]);}
 if(i===3){setAgingTarget(1);flyTo('default');setLabels([]);}
 if(i===4){flyTo('hair',true);setLabels(HAIR_LABELS);}
 if(i===5){aging=1;setAgingTarget(0.1);flyTo('care');setLabels([]);}
 if(prev===4&&i!==4){const k=['default','factors','dna','default','hair','care'][i];flyTo(k,true);}
 renderPanel();
}

/* ---------------- Per-frame updates ---------------- */
const tint=new THREE.Color(), epiTint=new THREE.Color();
function applyAging(a,T){
 const epiH=lerp(EPI_H0,0.3,a);epi.scale.y=epiH/EPI_H0;epi.position.y=DERM_TOP+epiH/2;surfY=DERM_TOP+epiH;
 const fatH=lerp(FAT_H,1.2,a);fat.scale.y=fatH/FAT_H;fat.position.y=FAT_TOP-fatH/2;
 tint.setRGB(lerp(1,.93,a),lerp(1,.84,a),lerp(1,.82,a));uniq(dermMats).forEach(m=>m.color.copy(tint));
 epiTint.setRGB(1,lerp(1,.93,a),lerp(1,.88,a));uniq(epiMats).forEach(m=>m.color.copy(epiTint));
 const oilOn=state.step===1&&state.factors.has('oil');
 const debris=Math.max(a,oilOn?0.9:0);
 follicles.forEach(f=>{f.root.position.y=surfY;const s=lerp(1,f.minia,a);f.inner.scale.set(s,1,s);f.gland.scale.setScalar(1+0.45*debris);f.gland.position.x=0.3*s+0.04*debris;});
 hairs.forEach(h=>{if(h.root)h.root.position.y=surfY;h.mesh.morphTargetInfluences[0]=a*h.thin;const sc=1-smooth(h.lossAt,h.lossAt+0.12,a);h.mesh.scale.setScalar(Math.max(sc,0.001));h.mesh.visible=sc>0.01;if(state.highlight!=='protein'&&state.focus!=='shaft')h.mat.color.copy(BROWN).lerp(GREY,clamp01(a*h.grey*1.1));});
 vessels.forEach(v=>v.morphTargetInfluences[0]=a);
 branchMats.forEach(m=>m.opacity=1-0.8*a);
 loopObjs.forEach(l=>{const o=1-smooth(l.th,l.th+0.25,a)*0.92;l.mats.forEach(m=>m.opacity=o);l.g.visible=o>0.05;});
 flakes.forEach(f=>{const s=smooth(f.userData.th,f.userData.th+0.1,debris);f.scale.setScalar(Math.max(s,0.001));f.visible=s>0.01;f.position.set(f.userData.x,surfY+0.006+f.userData.lift,f.userData.z);});
 oils.forEach(o=>{const s=smooth(o.userData.th,o.userData.th+0.1,debris);o.visible=s>0.01;o.scale.set(s,s*.45,s);o.position.set(o.userData.x,surfY+0.01,o.userData.z);});
 if(state.highlight!=='dna'&&state.focus!=='papilla')papMat.emissiveIntensity=lerp(.35,.06,a);
 const care=state.step===5;
 barrierMat.opacity=lerp(barrierMat.opacity,care?0.42*(1-aging*0.6):0,0.05);barrierFilm.position.y=surfY+0.04;barrierFilm.visible=barrierMat.opacity>0.01;
}
function updateParticles(dt,T){
 const s=state.step, fs=state.factors;
 // blood flow
 const speed=lerp(0.07,0.025,aging), keep=1-0.6*aging;
 bloodParticles.forEach(p=>{p.userData.t=(p.userData.t+dt*speed)%1;p.userData.c.getPointAt(p.userData.t,p.position);p.visible=p.userData.th<keep;});
 uvG.visible=s===1&&fs.has('uv');polG.visible=s===1&&fs.has('pol');rosG.visible=s===1&&(fs.has('uv')||fs.has('pol'));
 stressG.visible=s===1&&fs.has('stress');chemG.visible=s===1&&fs.has('chem');
 dnaG.visible=state.highlight==='dna';moistG.visible=state.highlight==='barrier';
 nutG.visible=haloG.visible=s===5;
 if(uvG.visible)uvG.children.forEach(m=>{m.position.addScaledVector(uvDir,dt*5);if(m.position.y<surfY+0.5){m.position.set(-4.5+R()*6,5+R()*3,-2.6+R()*4);}});
 if(polG.visible)polG.children.forEach(m=>{const u=m.userData;if(m.position.y>surfY+0.05){m.position.y-=dt*0.5;m.position.x+=Math.sin(T+u.ph)*dt*0.2;}else{u.rest+=dt;if(u.rest>3){u.rest=0;m.position.set(-2.9+R()*5.8,surfY+3+R()*1.5,-1.9+R()*3.8);}}m.rotation.x+=dt;});
 if(rosG.visible)rosG.children.forEach(m=>{const u=m.userData;m.position.set(u.x+Math.sin(T*3+u.ph)*0.06,surfY+u.h+Math.sin(T*4+u.ph)*0.05,u.z+Math.cos(T*3.3+u.ph)*0.06);m.rotation.y+=dt*3;m.scale.setScalar(0.8+0.4*Math.sin(T*6+u.ph));});
 [stressG,dnaG].forEach(G=>{if(G.visible)G.children.forEach(m=>{const u=m.userData;const k=((T*0.7+u.ph)%1.5)/1.5;m.position.set(u.f.x,surfY-2.45,u.f.z);m.scale.setScalar(0.6+k*1.8);m.material.opacity=(1-k)*0.9;});});
 if(chemG.visible)chemG.children.forEach(m=>{m.position.y-=dt*1.6;if(m.position.y<surfY+0.8)m.position.set(-2.5+R()*5,4.5+R()*1.5,-1.5+R()*3);});
 if(moistG.visible)moistG.children.forEach(m=>{const u=m.userData;u.t=(u.t+dt*0.35)%1;m.position.set(u.x,surfY+0.05+u.t*1.6,u.z);m.material.opacity=Math.sin(u.t*Math.PI)*0.9;});
 if(nutG.visible){nutG.children.forEach(m=>{const u=m.userData;u.t=(u.t+dt*0.28)%1;const y=lerp(surfY+1.4,surfY-2.5,u.t);const r=0.25*(1-u.t)+0.05;m.position.set(u.f.x+Math.cos(u.ph+u.t*9)*r,y,u.f.z+Math.sin(u.ph+u.t*9)*r);m.scale.setScalar(u.t>0.92?(1-u.t)*12:1);});
  haloG.children.forEach((sp,i)=>{sp.position.set(sp.userData.f.x,surfY-2.45,sp.userData.f.z);sp.material.opacity=0.55+0.3*Math.sin(T*2.5+i);});}
}
function updateHair(dt,T){hairDrops.forEach(m=>{const u=m.userData;u.t=(u.t+dt*0.3)%1;const r=HR+0.15+u.t*1.4;m.position.set(Math.cos(u.a)*r,Math.sin(u.a)*r,u.z);m.material.opacity=Math.sin(u.t*Math.PI)*0.85;});}

/* ---------------- Loop ---------------- */
const clock=new THREE.Clock();let T=0;let vis1=true;observeIntersection(e=>{vis1=e[0].isIntersecting;},{threshold:0.02}).observe(viewer);
function loop(){
 schedule(loop);
 const dt=Math.min(clock.getDelta(),0.05);if(!vis1||document.hidden)return;if(!reducedMotion)T+=dt;
 const rate=state.step===5?0.7:2.2;
 aging+=(agingTarget-aging)*Math.min(1,dt*rate);

 if(state.step!==4){applyAging(aging,T);updateParticles(reducedMotion?0:dt,T);layerFade=lerp(layerFade,state.focus&&FOCUS[state.focus]&&FOCUS[state.focus].fade?0.28:1,Math.min(1,dt*4));layerAll.forEach(m=>m.opacity=m.userData.op*layerFade);}else updateHair(reducedMotion?0:dt,T);
 pulse(T);
 controls.update();
 renderer.render(activeScene(),camera);
 updateLabels();
}
goStep(0);flyTo('default',true);

loop();

/* ======================= SOLUTION SECTION ======================= */
initSolution();
function initSolution(){
const viewer2=$('#viewer2');
const r2=trackRenderer({antialias:true,alpha:true});
r2.setPixelRatio(Math.min(window.devicePixelRatio,2));r2.setClearColor(0x000000,0);
r2.toneMapping=THREE.ACESFilmicToneMapping;r2.toneMappingExposure=1.05;
viewer2.prepend(r2.domElement);
const pm2=new THREE.PMREMGenerator(r2),room2=new RoomEnvironment(),envTarget2=pm2.fromScene(room2,0.04); renderTargets.push(envTarget2); const env2=envTarget2.texture; room2.dispose();pm2.dispose();
const cam2=new THREE.PerspectiveCamera(32,1,0.1,100);cam2.position.set(5.8,1.8,9.6);
const ctl2=trackControls(new OrbitControls(cam2,r2.domElement));ctl2.enableDamping=true;ctl2.dampingFactor=.08;ctl2.enableZoom=false;ctl2.enablePan=false;ctl2.target.set(0,-1.2,0.8);ctl2.maxPolarAngle=Math.PI*0.62;
ctl2.addEventListener('start',()=>cancelCamera(cam2,ctl2));
function resize2(){const w=viewer2.clientWidth,h=viewer2.clientHeight;if(!w||!h)return;r2.setSize(w,h,false);cam2.aspect=w/h;cam2.updateProjectionMatrix();}
observeResize(resize2).observe(viewer2);resize2();
function fly2(p){const tgt=new V3(...p[1]);let pos=new V3(...p[0]);if(cam2.aspect<1.1)pos=pos.sub(tgt).multiplyScalar(1.4).add(tgt);moveCamera(cam2,ctl2,pos,tgt);}

const sol=trackScene();addLights(sol);sol.environment=env2;
const SW=5,SD=3,Z0=SD/2,EPI=0.4,DERM=2.4,FATH=0.9,SH=EPI+DERM+FATH,PX=200;
/* ---- tissue block ---- */
const hid=new THREE.MeshBasicMaterial({visible:false});
const topMat2=new THREE.MeshStandardMaterial({map:topTex,roughness:.7});
function sbox(h,yc,tex,top){const side=new THREE.MeshStandardMaterial({map:tex,roughness:.8});const m=new THREE.Mesh(new THREE.BoxGeometry(SW,h,SD),[side,side,top||side,side,hid,side]);m.position.y=yc;sol.add(m);return m;}
sbox(EPI,-EPI/2,epiTex,topMat2);sbox(DERM,-EPI-DERM/2,dermisTex);sbox(FATH,-EPI-DERM-FATH/2,fatTex);
const sh2=new THREE.Mesh(new THREE.PlaneGeometry(13,9),new THREE.MeshBasicMaterial({map:shadowTex,transparent:true,depthWrite:false}));sh2.rotation.x=-Math.PI/2;sh2.position.y=-SH-0.02;sol.add(sh2);
const PROF=[[0.02,-3.0],[0.2,-2.96],[0.36,-2.82],[0.42,-2.62],[0.38,-2.4],[0.27,-2.2],[0.21,-1.9],[0.2,-1.0],[0.19,-0.3],[0.25,0.0]];
const SOCK=PROF.map(([r,y],i)=>[r*1.1+0.04,i===PROF.length-1?0.06:y-0.04]);
const BULB=[[0.1,-2.94],[0.26,-2.88],[0.36,-2.72],[0.37,-2.55],[0.3,-2.36],[0.18,-2.22],[0.12,-2.1]];
const SF=[{x:-1.55,empty:true,grey:.55},{x:0,grey:.3},{x:1.55,grey:.8}];
const pathProf=(g,fx,P)=>{g.beginPath();P.forEach(([r,y],i)=>{const X=(fx+r+SW/2)*PX,Y=-y*PX;i?g.lineTo(X,Y):g.moveTo(X,Y);});for(let i=P.length-1;i>=0;i--){const [r,y]=P[i];g.lineTo((fx-r+SW/2)*PX,-y*PX);}g.closePath();};
const frontTex=canvasTex(SW*PX,SH*PX,(g,w,h)=>{
 g.drawImage(epiTex.image,0,0,w,EPI*PX);g.drawImage(dermisTex.image,0,EPI*PX,w,DERM*PX);g.drawImage(fatTex.image,0,(EPI+DERM)*PX,w,FATH*PX);
 SF.forEach(f=>{pathProf(g,f.x,SOCK.map(([r,y])=>[r+0.04,y]));g.strokeStyle='rgba(140,50,45,.35)';g.lineWidth=14;g.stroke();});
 g.globalCompositeOperation='destination-out';SF.forEach(f=>{pathProf(g,f.x,SOCK);g.fill();});g.globalCompositeOperation='source-over';});
const front=new THREE.Mesh(new THREE.PlaneGeometry(SW,SH),new THREE.MeshStandardMaterial({map:frontTex,alphaTest:.5,roughness:.78}));front.position.set(0,-SH/2,Z0);sol.add(front);
/* ---- follicles (cut in half at the front face) ---- */
const half=(pts,mat,seg=40)=>new THREE.Mesh(new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg,Math.PI/2,Math.PI),mat);
const wallMat=new THREE.MeshStandardMaterial({color:0xC9827a,roughness:.85,side:THREE.DoubleSide});
const sheath2=new THREE.MeshStandardMaterial({color:0xE6B096,roughness:.6,side:THREE.DoubleSide,emissive:0xffb020,emissiveIntensity:0});
const irs2=new THREE.MeshStandardMaterial({color:0xF6D9C6,roughness:.55,side:THREE.DoubleSide});
const bulb2=new THREE.MeshStandardMaterial({color:0x4a2c1c,roughness:.5,side:THREE.DoubleSide});
const pap2=new THREE.MeshStandardMaterial({color:0xE2546B,emissive:0xC0304A,emissiveIntensity:.1,roughness:.5,side:THREE.DoubleSide});
const gland2=new THREE.MeshStandardMaterial({color:0xF3CF70,roughness:.35,emissive:0x6b4a00,emissiveIntensity:.12});
const musc2=new THREE.MeshStandardMaterial({color:0xC9585E,roughness:.6});
const BR=new THREE.Color(0x2a1810),GR=new THREE.Color(0xc9c4bc);
const fol2=[],hairMats2=[],extraHairs=[];
const tf=t=>t<0.5?1:lerp(1,0.15,(t-0.5)/0.5);
SF.forEach(f=>{
 const root=new THREE.Group();root.position.set(f.x,0,Z0);sol.add(root);
 root.add(half(SOCK,wallMat));
 const inner=new THREE.Group();root.add(inner);
 inner.add(half(PROF,sheath2));
 inner.add(half(PROF.filter(p=>p[1]>-2.25).map(([r,y])=>[r*0.72,y]),irs2));
 inner.add(half(BULB,bulb2,32));
 const pap=new THREE.Mesh(new THREE.SphereGeometry(0.16,24,16,Math.PI,Math.PI),pap2);pap.position.y=-2.86;pap.scale.y=.85;inner.add(pap);
 const hm=new THREE.MeshPhysicalMaterial({color:BR.clone().lerp(GR,f.grey),roughness:.7,clearcoat:.01,clearcoatRoughness:.2,sheen:.1,sheenColor:new THREE.Color(0x9a6a48),side:THREE.DoubleSide});hairMats2.push(hm);
 const ish=new THREE.Mesh(new THREE.CylinderGeometry(0.1,0.1,2.2,24,1,true,Math.PI/2,Math.PI),hm);ish.position.y=-1.1;inner.add(ish);
 const dir=f.x<0?-1:1;
 const curve=new THREE.CatmullRomCurve3([[0,0,0],[0.08*dir,0.8,0.05],[0.35*dir,1.7,0.15],[0.85*dir,2.5,0.22],[1.45*dir,3.0,0.26]].map(p=>new V3(...p)));
 const shaft=new THREE.Mesh(morphTube(curve,72,12,t=>0.12*tf(t),t=>0.068*tf(t)),hm);root.add(shaft);
 const gl=new THREE.Group();[[0,-0.7,0,.16],[0.13,-0.92,0,.19],[0.02,-1.12,0,.14]].forEach(([x,y,z,r])=>{const s=new THREE.Mesh(new THREE.SphereGeometry(r,20,14),gland2);s.position.set(x,y,z);gl.add(s);});gl.position.x=0.4;root.add(gl);
 const mus=new THREE.Mesh(new THREE.CapsuleGeometry(0.055,1.1,4,10),musc2);const a=new V3(-0.24,-1.45,0),b=new V3(-0.85,-0.3,0);mus.position.copy(a).add(b).multiplyScalar(.5);mus.quaternion.setFromUnitVectors(new V3(0,1,0),b.clone().sub(a).normalize());root.add(mus);
 fol2.push({...f,root,inner,shaft,gl,hm,curve});
});
for(let i=0;i<16;i++){const x=-2.3+R()*4.6,z=-1.3+R()*2.2,dir=R()<.5?1:-1,k=0.8+R()*0.35;
 const curve=new THREE.CatmullRomCurve3([[0,-0.2,0],[0.08*dir,0.7*k,0.05],[0.35*dir,1.5*k,0.1],[0.8*dir,2.2*k,0.15],[1.3*dir,2.6*k,0.2]].map(p=>new V3(...p)));
 const m=new THREE.Mesh(morphTube(curve,60,10,t=>0.11*tf(t),t=>0.065*tf(t)),hairMats2[i%3]);m.position.set(x,0,z);m.rotation.y=(R()-.5)*1.4;sol.add(m);extraHairs.push(m);}
/* ---- vessels ---- */
const art2=new THREE.MeshStandardMaterial({color:0xD8343A,roughness:.42});const vein2=new THREE.MeshStandardMaterial({color:0x3a5fc8,roughness:.42});
const vline=(y,ph)=>{const p=[];for(let i=0;i<=8;i++)p.push(new V3(-SW/2+i*SW/8,y+0.06*Math.sin(i*1.4+ph),Z0+0.02*Math.sin(i+ph)));return new THREE.CatmullRomCurve3(p);};
const aC=vline(-3.18,0),vC=vline(-3.45,1);
const vessels2=[[aC,art2,.12],[vC,vein2,.13]].map(([c,m,r])=>{const mesh=new THREE.Mesh(morphTube(c,120,14,()=>r,()=>r*0.55),m);sol.add(mesh);return mesh;});
const capMats=[];
fol2.forEach(f=>{const am=art2.clone();am.transparent=true;const vm=vein2.clone();vm.transparent=true;capMats.push(am,vm);
 sol.add(tubeBetween([new V3(f.x-0.45,-3.18,Z0),new V3(f.x-0.2,-3.1,Z0+0.02),new V3(f.x-0.03,-3.0,Z0)],0.04,am));
 sol.add(tubeBetween([new V3(f.x+0.45,-3.45,Z0),new V3(f.x+0.22,-3.2,Z0+0.02),new V3(f.x+0.04,-3.0,Z0)],0.04,vm));});
const loops2=[];
[-2.3,-0.78,0.78,2.3].forEach((x,i)=>{const am=art2.clone();am.transparent=true;const vm=vein2.clone();vm.transparent=true;const g=new THREE.Group();const top=-0.55;
 g.add(tubeBetween([new V3(x-0.12,-3.18,Z0),new V3(x-0.18,-2.2,Z0+0.03),new V3(x-0.1,-1.2,Z0+0.02),new V3(x-0.05,top,Z0+0.02),new V3(x+0.05,top+0.05,Z0+0.02)],0.035,am,60));
 g.add(tubeBetween([new V3(x+0.05,top+0.05,Z0+0.02),new V3(x+0.12,top-0.1,Z0+0.02),new V3(x+0.18,-1.3,Z0+0.03),new V3(x+0.22,-2.4,Z0+0.02),new V3(x+0.15,-3.45,Z0)],0.035,vm,60));
 g.add(tubeBetween([new V3(x-0.1,-1.6,Z0+0.02),new V3(x-0.3,-1.45,Z0+0.02),new V3(x-0.42,-1.2,Z0+0.02)],0.022,am,20));
 g.add(tubeBetween([new V3(x+0.18,-1.8,Z0+0.02),new V3(x+0.36,-1.7,Z0+0.02),new V3(x+0.45,-1.45,Z0+0.02)],0.022,vm,20));
 sol.add(g);loops2.push({g,mats:[am,vm],th:i*0.15});});
const blood2=[];{const g=new THREE.SphereGeometry(0.05,10,8),m=new THREE.MeshBasicMaterial({color:0xff6b6b});for(let i=0;i<36;i++){const p=new THREE.Mesh(g,m);p.userData={t:R(),th:R()};sol.add(p);blood2.push(p);}}
/* ---- surface debris + foam (shampoo) ---- */
const bubbleGeo=new THREE.SphereGeometry(1,28,20);
const bubbleMat=new THREE.MeshPhysicalMaterial({color:0xffffff,roughness:0,metalness:0,transmission:1,thickness:0.05,ior:1.2,iridescence:1,iridescenceIOR:1.35,iridescenceThicknessRange:[200,700],transparent:true,envMapIntensity:1.3});
const flakeMat2=new THREE.MeshStandardMaterial({color:0xF3E8D2,roughness:.9,side:THREE.DoubleSide});
const oilMat2=new THREE.MeshPhysicalMaterial({color:0xF5D161,roughness:.05,clearcoat:1,transparent:true,opacity:.85});
const dustMat2=new THREE.MeshStandardMaterial({color:0x4d4d4d,roughness:1});
const sporeMat=new THREE.MeshStandardMaterial({color:0x8f9c6a,roughness:.7});
const rosMat2=new THREE.MeshBasicMaterial({color:0xff3b2f});
const debris=[];
const freeSpot=()=>{for(;;){const x=-2.3+R()*4.6,z=-1.35+R()*2.8;if(!SF.some(f=>Math.abs(f.x-x)<0.45&&z>1.0))return [x,z];}};
function addItem(mesh,kind){const [x,z]=freeSpot();mesh.userData={x,z,th:R()*0.6,kind,ph:R()*6};sol.add(mesh);const b=new THREE.Mesh(bubbleGeo,bubbleMat);b.userData.s=0.17+R()*0.14;b.visible=false;sol.add(b);mesh.userData.b=b;debris.push(mesh);}
for(let i=0;i<34;i++){const sh=new THREE.Shape();const n=6+((R()*3)|0),s=0.08+R()*0.15;for(let k=0;k<n;k++){const a=k/n*Math.PI*2,r=s*(0.6+R()*0.5);k?sh.lineTo(Math.cos(a)*r,Math.sin(a)*r):sh.moveTo(Math.cos(a)*r,Math.sin(a)*r);}const m=new THREE.Mesh(new THREE.ShapeGeometry(sh),flakeMat2);m.rotation.set(-Math.PI/2+(R()-.5)*.3,(R()-.5)*.3,R()*6);addItem(m,'flake');}
for(let i=0;i<18;i++){const m=new THREE.Mesh(new THREE.SphereGeometry(0.06+R()*0.07,16,10),oilMat2);m.scale.y=.45;addItem(m,'oil');}
for(let i=0;i<26;i++){const m=new THREE.Mesh(new THREE.IcosahedronGeometry(0.05+R()*0.04,0),dustMat2);addItem(m,'dust');}
for(let i=0;i<12;i++){const g=new THREE.Group();for(let k=0;k<5;k++){const e=new THREE.Mesh(new THREE.SphereGeometry(0.045,12,8),sporeMat);e.scale.set(1,0.8,1.4);e.position.set((R()-.5)*0.16,0.03,(R()-.5)*0.16);e.rotation.y=R()*3;g.add(e);}addItem(g,'spore');}
for(let i=0;i<16;i++){addItem(new THREE.Mesh(new THREE.OctahedronGeometry(0.05),rosMat2),'sros');}
const foam=[];for(let i=0;i<60;i++){const b=new THREE.Mesh(bubbleGeo,bubbleMat);const f=fol2[i%3];b.userData={x:(i<30?f.x+(R()-.5)*1.4:-2.3+R()*4.6),z:-1.3+R()*2.7,s:0.1+R()*0.22,ph:R()*6};b.visible=false;sol.add(b);foam.push(b);}
const agents=[];{const g=new THREE.SphereGeometry(0.035,10,8),m=new THREE.MeshBasicMaterial({color:0x2ec4b6});debris.filter(d=>d.userData.kind==='spore'||d.userData.kind==='sros').forEach(d=>{for(let k=0;k<3;k++){const p=new THREE.Mesh(g,m);p.userData={d,ph:R()*6,r:0.15+R()*0.12};p.visible=false;sol.add(p);agents.push(p);}});}
const glints=[];{const m=new THREE.SpriteMaterial({map:glowTex,color:0xffffff,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});for(let i=0;i<9;i++){const s=new THREE.Sprite(m);s.scale.setScalar(0.28);s.userData={f:fol2[i%3],t:R()};s.visible=false;sol.add(s);glints.push(s);}}
/* ---- serum effects ---- */
const dropMat=new THREE.MeshPhysicalMaterial({color:0xffc24a,roughness:.04,transmission:.45,thickness:.3,clearcoat:1,emissive:0x6a4200,emissiveIntensity:.3});
const drops=[];[[-1.25,0.9],[0.3,1.05],[1.3,0.95],[-0.5,0.2],[0.9,-0.4]].forEach(([x,z])=>{const m=new THREE.Mesh(new THREE.SphereGeometry(0.16,24,16),dropMat);m.userData={x,z};m.visible=false;sol.add(m);drops.push(m);});
const nutMat=new THREE.MeshBasicMaterial({color:0xffc04d});const nuts=[];{const g=new THREE.SphereGeometry(0.045,10,8);for(let i=0;i<72;i++){const m=new THREE.Mesh(g,nutMat);m.userData={f:fol2[i%3],t:R(),ph:R()*6,path:i%2,x:-2.3+R()*4.6};m.visible=false;sol.add(m);nuts.push(m);}}
const ros2=[];{const g=new THREE.OctahedronGeometry(0.06),sg=new THREE.SphereGeometry(0.05,10,8),sm=new THREE.MeshBasicMaterial({color:0xffd36b}),fm=new THREE.SpriteMaterial({map:glowTex,color:0xfff3c0,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});
 for(let i=0;i<30;i++){let x,y;for(;;){x=-2.3+R()*4.6;y=-2.6+R()*2.0;if(!SF.some(f=>Math.abs(f.x-x)<0.55))break;}const m=new THREE.Mesh(g,rosMat2);m.userData={x,y,k:0.1+R()*0.75,ph:R()*6};sol.add(m);const s=new THREE.Mesh(sg,sm);s.visible=false;sol.add(s);const fl=new THREE.Sprite(fm);fl.visible=false;sol.add(fl);m.userData.s=s;m.userData.fl=fl;ros2.push(m);}}
const barrierMat2=new THREE.MeshPhysicalMaterial({color:0x9fd8ff,map:hexTex,transparent:true,opacity:0,roughness:.1,clearcoat:1,depthWrite:false});
const film=new THREE.Mesh(new THREE.BoxGeometry(SW+0.04,0.05,SD+0.04),barrierMat2);film.position.y=0.035;film.renderOrder=5;sol.add(film);
const moistEsc=[],moistIn=[];{const g=new THREE.SphereGeometry(0.05,12,10);for(let i=0;i<26;i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x6ec6ff,transparent:true}));m.userData={x:-2.3+R()*4.6,z:-1.3+R()*2.7,t:R(),k:R()};m.visible=false;sol.add(m);moistEsc.push(m);}
 for(let i=0;i<22;i++){const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({color:0x6ec6ff}));m.position.set(-2.3+R()*4.6,-0.07-R()*0.26,Z0+0.03);m.userData={ph:R()*6};m.visible=false;sol.add(m);moistIn.push(m);}}
const halos=fol2.map(f=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color:0xffb52e,transparent:true,blending:THREE.AdditiveBlending,depthWrite:false,opacity:0}));s.scale.setScalar(1.5);s.position.set(f.x,-2.65,Z0-0.05);sol.add(s);return s;});

/* ---- hair inset (shampoo) ---- */
const insetScene=trackScene();addLights(insetScene);insetScene.environment=env2;
{const rim=new THREE.DirectionalLight(0xfff1e0,1.3);rim.position.set(0,5,-10);insetScene.add(rim);}
const rs=(()=>{const g=new THREE.Group();
 const mat=new THREE.MeshPhysicalMaterial({color:0xa47f62,roughness:.82,clearcoat:.01,clearcoatRoughness:.15,sheen:.15,sheenColor:new THREE.Color(0xc89a72),bumpMap:cutBump,bumpScale:4,side:THREE.DoubleSide});
 const scales=[],fills=[];
 for(let i=0;i<24;i++){const zc=-0.17-i*0.22,r0=mulberry32(300+i);let a0=r0();
  for(let s=0;s<5;s++){const len=Math.PI*2/5*(0.86+r0()*0.14),th0=a0;a0+=Math.PI*2/5;const miss=r0()<0.22,lift=0.05+r0()*0.15,seed=5000+i*13+s;
   const A=scaleGeo(HR*0.975,HR*(1+lift),0.36,th0,len,0.09,mulberry32(seed),true);
   const B=scaleGeo(HR*0.975,HR*1.012,0.36,th0,len,0.02,mulberry32(seed),true);
   A.morphAttributes.position=[B.attributes.position];A.morphAttributes.normal=[B.attributes.normal];
   const m=new THREE.Mesh(A,mat);m.rotation.x=Math.PI/2;m.position.z=zc;g.add(m);scales.push(m);if(miss)fills.push(m);}}
 const coreMat=new THREE.MeshStandardMaterial({color:0x6b4f3c,roughness:.6,side:THREE.DoubleSide});
 const core=new THREE.Mesh(new THREE.CylinderGeometry(HR*0.955,HR*0.955,5.6,64,1,true),coreMat);core.rotation.x=Math.PI/2;core.position.z=-2.8;g.add(core);
 const fD=new THREE.Mesh(new THREE.CircleGeometry(HR*0.955,64),new THREE.MeshStandardMaterial({map:faceTexD,roughness:.8,transparent:true}));fD.position.z=0.001;g.add(fD);
 const fH=new THREE.Mesh(new THREE.CircleGeometry(HR*0.955,64),new THREE.MeshStandardMaterial({map:faceTexH,roughness:.8,transparent:true,opacity:0}));fH.position.z=0.002;g.add(fH);
 const kps=[];{const kg=new THREE.SphereGeometry(0.06,10,8),km=new THREE.MeshBasicMaterial({color:0xffc04d});for(let i=0;i<28;i++){const m=new THREE.Mesh(kg,km);m.userData={a:R()*Math.PI*2,z:-R()*4.2,t:R()};m.visible=false;g.add(m);kps.push(m);}}
 insetScene.add(g);g.rotation.set(-0.1,0.55,0);
 return {g,mat,scales,fills,coreMat,fD,fH,kps};})();
const cam3=new THREE.PerspectiveCamera(30,1.25,0.1,50);cam3.position.set(3.0,2.6,3.6);cam3.lookAt(-0.4,0,-1.6);
const cA=new THREE.Color(0xa47f62),cB=new THREE.Color(0x4a3022),coreA=new THREE.Color(0x6b4f3c),coreB=new THREE.Color(0x3a2418);
const insetEl=$('#inset'),insetTxt=$('#insetTxt');

/* ---- products & stages ---- */
const KEYS=['clean','balance','hair','absorb','antiox','circ','barrier','root'];
const OVERVIEW=[[5.8,1.8,9.6],[0,-1.2,0.8]];
const STAGE_T=6.5;
let prod='shampoo',stageIdx=0,stageT=0,playing=!reducedMotion,mode='play',baState=1;
const P={},PT={};
function baseVals(){const b={};KEYS.forEach(k=>b[k]=0);if(prod==='serum'){b.clean=1;b.balance=1;b.hair=.35;}return b;}
KEYS.forEach(k=>{P[k]=0;PT[k]=0;});
function setStage(i){
 const st=PRODUCTS[prod].stages;stageIdx=i;stageT=0;mode='play';
 const b=baseVals();KEYS.forEach(k=>{PT[k]=b[k];if(!st.some(s=>s.k===k))P[k]=b[k];});
 st.forEach((s,j)=>{if(j<i){P[s.k]=1;PT[s.k]=1;}else if(j===i){P[s.k]=0;PT[s.k]=1;}else{P[s.k]=0;PT[s.k]=0;}});
 fly2(st[i].cam);setLabels2(st[i].lb);renderStages();
}
function setBA(after){mode='ba';baState=after?1:0;playing=false;const st=PRODUCTS[prod].stages,b=baseVals();KEYS.forEach(k=>{PT[k]=b[k];});st.forEach(s=>PT[s.k]=after?1:0);fly2(OVERVIEW);setLabels2([]);renderStages();}
/* labels */
const labels2El=$('#labels2');let labs2=[];
function setLabels2(list){labels2El.innerHTML='';labs2=list.map((L,i)=>{const el=document.createElement('div');el.className='lbl';el.innerHTML=`<b>${i+1}</b>${L.t}`;labels2El.appendChild(el);return {...L,el,v:new V3(...L.p)};});}
const tv=new V3();
function updLabels2(){const w=viewer2.clientWidth,h=viewer2.clientHeight;labs2.forEach(L=>{tv.copy(L.v).project(cam2);const vis=tv.z<1&&Math.abs(tv.x)<1.05&&Math.abs(tv.y)<1.05;L.el.classList.toggle('hidden',!vis);L.el.style.transform=`translate(${((tv.x*.5+.5)*w-10).toFixed(1)}px,${((-tv.y*.5+.5)*h-12).toFixed(1)}px)`;});}
/* panel */
function renderStages(){options.onCare({product:prod,stage:stageIdx,playing,mode,after:!!baState});}
careApi={
 setProduct(value){if(!PRODUCTS[value])return;prod=value;playing=!reducedMotion;setStage(0);},
 setStage(index){if(Number.isInteger(index)&&index>=0&&index<PRODUCTS[prod].stages.length)setStage(index);},
 togglePlaying(){playing=!playing;if(playing&&mode!=='play')setStage(stageIdx);else renderStages();},
 compare: setBA
};

/* ---- per-frame ---- */
const tmp=new V3();
function update2(dt,T){
 const st=PRODUCTS[prod].stages;
 if(mode==='play'){stageT+=playing?dt:0;if(playing&&stageT>STAGE_T){if(stageIdx<st.length-1)setStage(stageIdx+1);else if(stageT>STAGE_T+2.5)setStage(0);}}
 const sp=mode==='ba'?0.6:0.3;
 KEYS.forEach(k=>{const d=PT[k]-P[k];P[k]+=Math.sign(d)*Math.min(Math.abs(d),dt*sp);});
 const cur=mode==='play'?st[stageIdx].k:null;
 const pb=root.querySelector('.stg.on .pbar i');if(pb)pb.style.width=Math.min(100,stageT/STAGE_T*100)+'%';
 $('#stageProg').style.width=(mode==='play'?((stageIdx+Math.min(1,stageT/STAGE_T))/st.length*100):100)+'%';
 const c=P.clean,b=P.balance,h=P.hair,a=P.absorb,o=P.antiox,v=P.circ,r=P.barrier,g=P.root;
 // debris & foam
 debris.forEach(m=>{const u=m.userData,bb=u.b;
  if(u.kind==='spore'||u.kind==='sros'){const s=1-smooth(u.th,u.th+0.3,b);m.visible=s>0.01;m.scale.setScalar(Math.max(s,0.001));m.position.set(u.x,u.kind==='sros'?0.12+0.04*Math.sin(T*4+u.ph):0.005,u.z);if(u.kind==='sros')m.rotation.y+=dt*3;bb.visible=false;return;}
  const q=clamp01((c-u.th)/0.38);
  if(q<=0){m.visible=true;m.position.set(u.x,0.01,u.z);if(m.scale.x!==1&&u.kind!=='oil')m.scale.setScalar(1);bb.visible=false;return;}
  if(q>=0.99){m.visible=false;bb.visible=false;return;}
  const grow=Math.min(1,q/0.35),k=Math.max(0,(q-0.35)/0.65),rise=k*k*3.0,y=0.01+bb.userData.s*0.7*grow+rise;
  m.visible=true;bb.visible=true;bb.scale.setScalar(bb.userData.s*grow*(1-0.25*k));
  bb.position.set(u.x+Math.sin(T+u.ph)*0.15*k,y,u.z);m.position.set(bb.position.x,y,u.z);});
 const fe=Math.sin(Math.PI*c);foam.forEach(f=>{const u=f.userData,s=u.s*fe*(0.85+0.15*Math.sin(T*2+u.ph));f.visible=s>0.01;f.scale.setScalar(Math.max(s,0.001));f.position.set(u.x+Math.sin(T*0.5+u.ph)*0.05,s*0.6,u.z);});
 const ae=Math.sin(Math.PI*b);agents.forEach(p=>{const u=p.userData,d=u.d.userData;p.visible=ae>0.05&&u.d.visible;const an=T*3+u.ph;p.position.set(d.x+Math.cos(an)*u.r,0.08+0.05*Math.sin(an*1.3),d.z+Math.sin(an)*u.r);});
 topMat2.color.setRGB(1,lerp(.82,1,b),lerp(.8,1,b));
 // hair gloss
 hairMats2.forEach(m=>{m.roughness=lerp(.7,.3,h);m.clearcoat=lerp(.01,.85,h);m.sheen=lerp(.1,.6,h);});
 const ge=cur==='hair'?Math.sin(Math.PI*h):0;glints.forEach(s=>{const u=s.userData;u.t=(u.t+dt*0.25)%1;s.visible=ge>0.05;u.f.curve.getPointAt(0.15+u.t*0.75,tmp);s.position.copy(tmp).add(u.f.root.position);s.material.opacity=ge;});
 // serum: drops
 drops.forEach((m,i)=>{const u=m.userData,q=clamp01((a-i*0.04)/0.3),sp2=clamp01((a-0.3-i*0.04)/0.3),fade=1-smooth(0.7,0.95,a);m.visible=a>0.001&&fade>0.01;m.position.set(u.x,lerp(3.0,0.07,q*q),u.z);m.scale.set((1+2.4*sp2)*fade,(1-0.7*sp2)*fade,(1+2.4*sp2)*fade);});
 const flow=(cur==='absorb'&&a>0.3)||cur==='root';
 nuts.forEach(n=>{const u=n.userData;n.visible=flow;if(!flow)return;u.t=(u.t+dt*0.3)%1;
  if(u.path===0){const y=lerp(0.1,-2.86,u.t),rr=0.08*Math.sin(u.ph+u.t*12);n.position.set(u.f.x+rr,y,Z0-0.06);}
  else{const y=lerp(0.0,-1.7,u.t);n.position.set(u.x+Math.sin(u.ph+u.t*8)*0.12,y,Z0+0.04);}
  n.scale.setScalar(u.t>0.9?(1-u.t)*10:1);});
 sheath2.emissiveIntensity=flow?0.18+0.15*Math.sin(T*4):0;
 // antioxidants
 ros2.forEach(m=>{const u=m.userData,show=prod==='serum';const alive=o<u.k;m.visible=show&&alive;m.position.set(u.x+Math.sin(T*3+u.ph)*0.04,u.y+Math.cos(T*2.6+u.ph)*0.04,Z0+0.06);m.rotation.y+=dt*3;
  const q=(o-(u.k-0.15))/0.15;u.s.visible=show&&q>0&&q<1;if(u.s.visible){u.s.position.set(lerp(u.x+0.7,m.position.x,q),lerp(u.y+0.9,m.position.y,q),Z0+0.07);}
  const fq=(o-u.k)/0.06;u.fl.visible=show&&fq>0&&fq<1;if(u.fl.visible){u.fl.position.set(u.x,u.y,Z0+0.08);u.fl.scale.setScalar(0.2+fq*0.6);u.fl.material.opacity=1-fq;}});
 // circulation
 vessels2.forEach(m=>m.morphTargetInfluences[0]=1-v);
 capMats.forEach(m=>m.opacity=lerp(0.3,1,v));
 loops2.forEach(l=>{const op=lerp(0.12,1,smooth(l.th,l.th+0.35,v));l.mats.forEach(m=>m.opacity=op);});
 const bs=lerp(0.03,0.13,v);blood2.forEach((p,i)=>{const u=p.userData;u.t=(u.t+dt*bs)%1;(i%2?vC:aC).getPointAt(i%2?1-u.t:u.t,p.position);p.visible=u.th<lerp(0.3,1,v);});
 pap2.emissiveIntensity=lerp(.1,.55,Math.max(v,g))*(0.85+0.15*Math.sin(T*3));
 // barrier
 barrierMat2.opacity=r*0.48;film.visible=r>0.01;if(film.visible)hexTex.offset.x+=dt*0.02;
 moistEsc.forEach(m=>{const u=m.userData;u.t=(u.t+dt*0.35)%1;m.visible=prod==='serum'&&u.k<(1-r);m.position.set(u.x,0.05+u.t*1.5,u.z);m.material.opacity=Math.sin(u.t*Math.PI)*0.85;});
 moistIn.forEach(m=>{m.visible=r>0.05;m.scale.setScalar(Math.max(0.001,r*(0.8+0.25*Math.sin(T*2+m.userData.ph))));});
 // root nourishment
 fol2.forEach(f=>{const s=lerp(0.62,1,g);f.inner.scale.set(s,1,s);f.gl.position.x=0.4*s;f.shaft.morphTargetInfluences[0]=1-g;if(f.empty){const gs=smooth(0.15,1,g);f.shaft.scale.setScalar(Math.max(gs,0.001));f.shaft.visible=gs>0.01;}});
 extraHairs.forEach(m=>m.morphTargetInfluences[0]=1-g);
 halos.forEach((s,i)=>{s.material.opacity=g*(0.55+0.3*Math.sin(T*2.5+i));});
 // inset strand
 if(prod==='shampoo'){
  rs.scales.forEach(m=>m.morphTargetInfluences[0]=h);rs.fills.forEach(m=>{const s=smooth(0.15,0.8,h);m.scale.setScalar(Math.max(s,0.001));m.visible=s>0.01;});
  rs.mat.color.lerpColors(cA,cB,h);rs.mat.roughness=lerp(.82,.28,h);rs.mat.clearcoat=lerp(.01,.9,h);rs.mat.sheen=lerp(.15,.5,h);rs.mat.bumpScale=lerp(4,1.5,h);
  rs.coreMat.color.lerpColors(coreA,coreB,h);rs.fD.material.opacity=1-h;rs.fH.material.opacity=h;
  const ke=cur==='hair'?Math.sin(Math.PI*h):0;rs.kps.forEach(m=>{const u=m.userData;u.t=(u.t+dt*0.5)%1;m.visible=ke>0.05;const rr=lerp(HR+1.6,HR+0.02,u.t);m.position.set(Math.cos(u.a)*rr,Math.sin(u.a)*rr,u.z);m.scale.setScalar(u.t>0.9?(1-u.t)*10:1);});
  rs.g.rotation.y=0.55+Math.sin(T*0.3)*0.25;
  insetTxt.textContent=h<0.5?'Cận cảnh sợi tóc · biểu bì bong tróc':'Cận cảnh sợi tóc · biểu bì khép kín, bóng mượt';
 }
}
let vis2=false;observeIntersection(e=>{vis2=e[0].isIntersecting;},{threshold:0.02}).observe(viewer2);
const clk2=new THREE.Clock();let T2=0;
function loop2(){
 schedule(loop2);const dt=Math.min(clk2.getDelta(),0.05);if(!vis2||document.hidden)return;if(!reducedMotion)T2+=dt;
 const simulationDelta=mode==='play'&&!playing?0:dt;
 update2(simulationDelta,T2);
 ctl2.update();
 r2.setScissorTest(false);r2.setViewport(0,0,viewer2.clientWidth,viewer2.clientHeight);r2.setClearColor(0x000000,0);
 r2.render(sol,cam2);
 if(prod==='shampoo'&&insetEl.offsetWidth){const fr=insetEl.getBoundingClientRect(),vr=viewer2.getBoundingClientRect();const x=fr.left-vr.left+3,y=fr.top-vr.top+3,w=fr.width-6,hh=fr.height-6;
  r2.setScissorTest(true);r2.setViewport(x,vr.height-y-hh,w,hh);r2.setScissor(x,vr.height-y-hh,w,hh);r2.setClearColor(0xfff3e2,1);cam3.aspect=w/hh;cam3.updateProjectionMatrix();r2.render(insetScene,cam3);
  r2.setScissorTest(false);r2.setClearColor(0x000000,0);}
 updLabels2();
}
setStage(0);ctl2.update();
loop2();
}

return {
 goStep,
 setAging(percent){if(Number.isFinite(percent))setAgingTarget(Math.max(0,Math.min(100,percent))/100);},
 setFactors(keys){state.factors=new Set(keys.filter(key=>FACTORS.some(f=>f.k===key)));setAgingTarget(state.factors.size/FACTORS.length);},
 focusPart,clearFocus,
 highlight(key){if(!['dna','blood','protein','barrier'].includes(key))return;clearFocus(false);setHighlight(key);emitState();},
 toggleLabels(){showLabels=!showLabels;emitState();},
 resetCamera(){clearFocus(true);},
 setProduct(product){careApi?.setProduct(product);},
 setStage(stage){careApi?.setStage(stage);},
 togglePlaying(){careApi?.togglePlaying();},
 compare(after){careApi?.compare(after);},
 dispose
};
} catch(error){dispose();throw error;}
}
