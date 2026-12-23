/* perf.js — ลดจำนวนครั้งที่การ์ดจอต้องวาด (draw calls): รวมของนิ่งที่อยู่ในกลุ่มเดียวกันเป็นก้อนเดียว โหลดท้ายสุด
   Loads last, once everything static has been built. Within each group (a group is what moves as one piece), leaf meshes are merged:
   - same material object -> one mesh (keeps textures and any later colour change of that material)
   - plain-coloured standard materials -> one vertex-coloured mesh
   Things that move or change on their own are skipped: people, anything with userData.live, transparent materials, the list below. */
const Perf={};
function runPerf(){if(Perf.after||typeof Shop=='undefined'||!Shop.scene)return;
const S=Shop.scene,skip=new Set(),keepLeaf=new Set();
Shop.everyone.forEach(p=>p.f&&skip.add(p.f.g));
S.traverse(o=>{if(o.userData.live)keepLeaf.add(o)});
if(typeof Critters!='undefined'&&Critters.all)Critters.all.forEach(o=>skip.add(o.g));
(Shop.animals||[]).forEach(a=>skip.add(a.o.g));
[...(Shop.pigeons||[]).map(b=>b.o),...((typeof Life!='undefined'&&Life.flock)||[])].forEach(b=>skip.add(b.g));
if(typeof Bustle!='undefined'){(Bustle.people||[]).forEach(p=>skip.add(p.f.g));(Bustle.riders||[]).forEach(r=>{(r.g.wheels||[]).forEach(w=>keepLeaf.add(w));r.g.traverse(o=>{if(o!==r.g&&o.isGroup&&o.parent===r.g&&o.children.some(c=>c.isGroup))skip.add(o)})})}
Shop.trees.forEach(t=>t.leaves.forEach(l=>keepLeaf.add(l.m)));
S.children.forEach(o=>{if(o.isMesh&&o.geometry.type=='SphereGeometry'&&o.material.isMeshStandardMaterial)keepLeaf.add(o)});   /* balloons bob on their own */
const DIST=new Set(Shop.DIST),ints=new Set(Shop.intMats),boxes=new Set(Shop.infoBoxes());
const vc=(e,int,ds,metal)=>{const m=new THREE.MeshStandardMaterial({vertexColors:true,roughness:metal?.35:.8,metalness:metal?.6:.05,side:ds?THREE.DoubleSide:THREE.FrontSide});
 m.emissive.setScalar(1);m.emissiveIntensity=int?1:e;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive * vColor;')};if(int)Shop.intMats.push(m);return m};
const geoOf=(list,withUV,withCol)=>{const n=list.map(o=>o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count).reduce((a,b)=>a+b,0),P=new Float32Array(n*3),N=new Float32Array(n*3),U=withUV?new Float32Array(n*2):null,C=withCol?new Float32Array(n*3):null;let k=0;
 const v=new THREE.Vector3(),nm=new THREE.Matrix3();
 for(const o of list){o.updateMatrix();nm.getNormalMatrix(o.matrix);const g=o.geometry,p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,cc=g.attributes.color,ix=g.index,cnt=ix?ix.count:p.count,flip=o.matrix.determinant()<0,mc=o.material.color;
  for(let t=0;t<cnt;t+=3)for(let j=0;j<3;j++){const jj=flip?2-j:j,i=ix?ix.getX(t+jj):t+jj;v.fromBufferAttribute(p,i).applyMatrix4(o.matrix);P[k*3]=v.x;P[k*3+1]=v.y;P[k*3+2]=v.z;v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N[k*3]=v.x;N[k*3+1]=v.y;N[k*3+2]=v.z;
   if(U&&u){U[k*2]=u.getX(i);U[k*2+1]=u.getY(i)}if(C){if(withCol=='mat'){C[k*3]=mc.r;C[k*3+1]=mc.g;C[k*3+2]=mc.b}else if(cc){C[k*3]=cc.getX(i);C[k*3+1]=cc.getY(i);C[k*3+2]=cc.getZ(i)}}k++}}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));if(U)G.setAttribute('uv',new THREE.BufferAttribute(U,2));if(C)G.setAttribute('color',new THREE.BufferAttribute(C,3));return G};
const put=(par,list,geo,mat)=>{const a=list[0],m=new THREE.Mesh(geo,mat);m.castShadow=a.castShadow;m.receiveShadow=a.receiveShadow;m.renderOrder=a.renderOrder;m.matrixAutoUpdate=false;m.userData=Object.assign({},a.userData);list.forEach(o=>{o.updateMatrixWorld();par.remove(o)});   /* the originals stay alive for click tests that hold on to them */par.add(m);return m};
const fxSet=new Set((typeof Realism!='undefined'&&Realism.items)||[]);
/* trees and houses may be mid-fade while the page loads: ask the fader what the material normally is */
const seeThrough=(o,m)=>{const e=o.userData.occ,q=e&&e.mats.find(x=>x.m===m);return q?q.t:m.transparent};
function mergeGroup(par){const same=new Map(),plain=new Map(),top=par===S;
 par.children.slice().forEach(o=>{const m=o.material,g=o.geometry;if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.children.length||!o.visible||keepLeaf.has(o)||boxes.has(o)||DIST.has(o)||o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender||Array.isArray(m)||!m||seeThrough(o,m)||m.isShaderMaterial||!g.attributes.position||!g.attributes.normal)return;
  const occ=o.userData.occ,cell=top&&!occ?Math.round(o.position.x/14):'',tag=[o.castShadow,o.receiveShadow,o.renderOrder,fxSet.has(o),cell].join();
  const isPlain=m.type=='MeshStandardMaterial'&&!m.map&&!m.normalMap&&!m.emissiveMap&&!m.roughnessMap&&!m.vertexColors&&!m.flatShading&&!m.alphaTest&&(!m.emissive.getHex()||m.emissive.getHex()==m.color.getHex())&&!(m.metalness>.7);
  const map=isPlain?plain:same,int=ints.has(m),k=isPlain?[tag,int,int?1:m.emissive.getHex()?+m.emissiveIntensity.toFixed(2):0,m.side===THREE.DoubleSide,m.metalness>.4].join():tag+m.uuid;
  let byOcc=map.get(occ);if(!byOcc)map.set(occ,byOcc=new Map());byOcc.has(k)?byOcc.get(k).push(o):byOcc.set(k,[o])});
 plain.forEach((byK,occ)=>byK.forEach(list=>{if(list.length<2)return;const m=list[0].material,int=ints.has(m),mat=vc(m.emissive.getHex()?m.emissiveIntensity:0,int,m.side===THREE.DoubleSide,m.metalness>.4),fx=fxSet.has(list[0]),M=put(par,list,geoOf(list,false,'mat'),mat);
  if(occ){occ.mats.push({m:mat,o:1,t:false});occ.meshes.push(M);occ.f=.5}if(fx)Realism.items.push(M)}));
 same.forEach(byK=>byK.forEach(list=>{if(list.length<2)return;const m=list[0].material,fx=fxSet.has(list[0]),M=put(par,list,geoOf(list,!!(m.map||m.normalMap||m.emissiveMap),m.vertexColors?'geo':false),m);if(fx)Realism.items.push(M)}))}
/* the stocked shelf boxes: six materials each = six draws per box. Regroup by material across all boxes; the originals keep answering taps */
function mergeBoxes(){const by=new Map();boxes.forEach(b=>{b.updateMatrixWorld();const g=b.geometry.toNonIndexed();[].concat(b.material).forEach((m,i)=>{const o={matrix:b.matrix,updateMatrix(){b.updateMatrix()},material:m,geometry:null},sub=new THREE.BufferGeometry();
   for(const n of ['position','normal','uv']){const a=g.attributes[n],q=b.geometry.groups[i];sub.setAttribute(n,new THREE.BufferAttribute(a.array.slice(q.start*a.itemSize,(q.start+q.count)*a.itemSize),a.itemSize))}o.geometry=sub;by.has(m)?by.get(m).push(o):by.set(m,[o])});b.parent&&b.parent.remove(b)});
 by.forEach((list,m)=>{const M=new THREE.Mesh(geoOf(list,true),m);M.receiveShadow=true;M.matrixAutoUpdate=false;S.add(M)})}
const count=()=>{let n=0;S.traverse(o=>{if(o.isMesh)n+=Array.isArray(o.material)?o.material.length:1});return n};
const before=count();S.updateMatrixWorld(true);
try{mergeBoxes()}catch(e){console.warn('perf boxes',e)}
(function walk(o){if(skip.has(o))return;o.children.slice().forEach(c=>{if(!c.isMesh||c.children.length)walk(c)});if(!o.isMesh)try{mergeGroup(o)}catch(e){console.warn('perf',e)}})(S);
/* motorbike riders hold one fixed pose: collapse each bike + rider (wheels aside) to one mesh per material */
function flatten(root,keep){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),src=[];root.traverseVisible(o=>{if(!o.isMesh||keep.has(o)||o.isSkinnedMesh||Array.isArray(o.material)||o.material.transparent||!o.geometry.attributes.normal)return;src.push(o)});
 src.forEach(o=>{const q={matrix:new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),updateMatrix(){},material:o.material,geometry:o.geometry},k=o.material.uuid;by.has(k)?by.get(k).push(q):by.set(k,[q]);o.parent.remove(o)});
 by.forEach(list=>{const m=list[0].material,M=new THREE.Mesh(geoOf(list,!!(m.map||m.normalMap||m.emissiveMap),m.vertexColors?'geo':false),m);M.castShadow=true;M.matrixAutoUpdate=false;root.add(M)})}
if(typeof Bustle!='undefined')(Bustle.riders||[]).forEach(r=>{try{flatten(r.g,keepLeaf)}catch(e){console.warn('perf rider',e)}});
Object.assign(Perf,{before,after:count(),count});Shop.renav();
Perf.warm=()=>Shop.warm(()=>Ahead.ask([sc],sc,cam,()=>{if(!Menu.isOpen)return;ren.setScissor(0,0,1,1);ren.setScissorTest(true);ren.render(sc,cam);ren.setScissorTest(false)}));   /* the street, then the workbench: programs, then its textures through one hidden pixel */
/* ---------- what the camera cannot see is not sent to the graphics card ----------
   three.js already skips an object that is completely outside the picture. That is no help when many things were joined into one long mesh, or when a
   thing is in the picture but behind a wall. So: (1) split: long joined meshes are cut into squares, and each square is skipped on its own;
   (2) a few hundred objects per frame are checked in turn and switched off when they are smaller than a few pixels, are signs seen from behind,
   or stand in a shop whose front opening is not in the line of sight (and, from inside our shop or a soi, whatever its mouth does not show).
   Layers are used as the switch, because "visible" already belongs to the shops, the park and the fading trees. */
Perf.split=function(o,size=12){const g=o.geometry,p=g&&g.attributes.position;if(!p||o.isInstancedMesh||o.isSkinnedMesh||Array.isArray(o.material))return[o];o.updateMatrix();const ix=g.index,n=(ix?ix.count:p.count)/3,by=new Map(),v=new THREE.Vector3(),m=o.matrix;
 for(let t=0;t<n;t++){let x=0,z=0;for(let j=0;j<3;j++){v.fromBufferAttribute(p,ix?ix.getX(t*3+j):t*3+j).applyMatrix4(m);x+=v.x;z+=v.z}const k=Math.floor(x/3/size)+','+Math.floor(z/3/size);by.has(k)?by.get(k).push(t):by.set(k,[t])}if(by.size<2)return[o];
 const out=[];by.forEach(T_=>{const G=new THREE.BufferGeometry();for(const a in g.attributes){const A=g.attributes[a],s=A.itemSize,B=new A.array.constructor(T_.length*3*s);let q=0;for(const t of T_)for(let j=0;j<3;j++){const i=(ix?ix.getX(t*3+j):t*3+j)*s;for(let c=0;c<s;c++)B[q++]=A.array[i+c]}G.setAttribute(a,new THREE.BufferAttribute(B,s,A.normalized))}
  const e=new THREE.Mesh(G,o.material);for(const k of ['castShadow','receiveShadow','renderOrder','visible'])e[k]=o[k];e.matrix.copy(m);e.matrix.decompose(e.position,e.quaternion,e.scale);e.matrixAutoUpdate=false;e.userData=Object.assign({},o.userData);if(o.parent)o.parent.add(e);out.push(e)});if(o.parent)o.parent.remove(o);g.dispose();return out};
Perf.cull=(()=>{const S=Shop.scene,cam=Shop.camera,V3=()=>new THREE.Vector3(),c=V3(),n=V3(),last=V3(),was={},MIN={low:4,medium:2.5,high:1.5};let L=[],i=0,scan=0,off=0;last.set(1e6,0,0);
 const ROOM=[{x0:-6.05,x1:6.05,zf:-5,d:1,e:10,top:3.5},...Shop.zones.filter(z=>!(Math.abs(z.x)<5&&z.fz>-6)).map(z=>({x0:z.x-z.w/2,x1:z.x+z.w/2,zf:z.fz,d:z.face<0?1:-1,e:z.id-.2,top:3.5,g:z.g}))],OURS=[ROOM[0]],SOI=(Shop.alleys||[]).map(a=>({x0:a.x0,x1:a.x1,zf:a.zA,d:a.dir||(a.zA>-11?1:-1),e:Math.abs(a.zB-a.zA),top:99}));
 const at=(x,z,R)=>R.find(r=>x>r.x0&&x<r.x1&&(z-r.zf)*r.d>.1&&(z-r.zf)*r.d<r.e);
 function collect(){L.length=0;const add=(o,r)=>{for(const q of o.children){const r1=r||ROOM.find(k=>k.g===q);if(!q.isInstancedMesh&&q.frustumCulled&&q.isMesh&&q.geometry&&q.geometry.attributes.position&&!q.userData.keep){const g=q.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const m=q.material;L.push({o:q,r:r1,b:g.boundingSphere,p:g.type=='PlaneGeometry'&&g.attributes.position.count==4&&!Array.isArray(m)&&m.side===THREE.FrontSide&&g.attributes.normal})}if(q.children.length)add(q,r1)}};add(S)}
 /* does the sight line from the camera to this ball pass the opening of room r? */
 const through=(r,R)=>{const dz=c.z-cam.position.z,t=(r.zf-cam.position.z)/dz;if(!(t>0&&t<1))return true;const x=cam.position.x+(c.x-cam.position.x)*t,y=cam.position.y+(c.y-cam.position.y)*t,m=R*t*c.distanceTo(cam.position)/Math.abs(dz)+.3;return x>r.x0-m&&x<r.x1+m&&y-m<r.top};
 function hidden(e,K,min,here){const m=e.o.matrixWorld.elements,s=Math.max(Math.hypot(m[0],m[1],m[2]),Math.hypot(m[4],m[5],m[6]),Math.hypot(m[8],m[9],m[10])),R=e.b.radius*s;c.copy(e.b.center).applyMatrix4(e.o.matrixWorld);const d=c.distanceTo(cam.position);if(d<1.5||R>40)return false;if(R*K/d<min)return true;
  if(e.p){n.set(e.p.getX(0),e.p.getY(0),e.p.getZ(0)).transformDirection(e.o.matrixWorld);if((cam.position.x-c.x)*n.x+(cam.position.y-c.y)*n.y+(cam.position.z-c.z)*n.z<-.4)return true}
  if(!Shop.pov||s<=0)return false;const r=e.r||(R<4&&c.y<4?at(c.x,c.z,e.o.isSkinnedMesh?ROOM:OURS):null);if(here&&r===here)return false;
  if(r){const o=(cam.position.z-r.zf)*r.d;if(o>.1)return here?here.d==r.d:!(cam.position.x>r.x0-1.2&&cam.position.x<r.x1+1.2&&o<r.e+1);if(!through(r,R))return true}   /* its shop: another one on this side, or not in line with the front */
  return !!(here&&(c.z-here.zf)*here.d<-.5&&!through(here,R))}   /* and, from inside, only what our own opening shows */
 return{tick(){const t=performance.now();if(t-scan>1500){scan=t;collect();i=0}const p=cam.position,here=Shop.pov?at(p.x,p.z,ROOM)||at(p.x,p.z,SOI):null,jump=here!==was.r||p.distanceTo(last)>1.2;was.r=here;last.copy(p);const N=L.length,k=jump?N:Math.min(N,Math.ceil(N/5)),K=ren.domElement.height/2/Math.tan(cam.fov*Math.PI/360),min=MIN[Settings.st.q]||2.5;for(let j=0;j<k;j++){const e=L[i=(i+1)%N],h=hidden(e,K,min,here);if(h!==!e.o.layers.mask){e.o.layers.mask=h?0:1;off+=h?1:-1}}},
 get off(){return L.filter(e=>!e.o.layers.mask).length},get all(){return L.length},reset(){L.forEach(e=>e.o.layers.mask=1)}}})();
{const _f=Shop.frame;Shop.frame=function(){Perf.cull.tick();return _f.apply(this,arguments)}}
Perf.warm()}
/* realism.js finishes dressing the shop in its own load handler, so this has to run after it */
document.readyState=='complete'?runPerf():addEventListener('load',runPerf);
