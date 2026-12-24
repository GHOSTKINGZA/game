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
 m.emissive.setScalar(1);m.emissiveIntensity=int?1:e;m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('vec3 totalEmissiveRadiance = emissive;','vec3 totalEmissiveRadiance = emissive * vColor;')};if(int){m.defines={STANDARD:'',INDOOR:''};Shop.intMats.push(m)}return m};
const geoOf=(list,withUV,withCol)=>{const n=list.map(o=>o.geometry.index?o.geometry.index.count:o.geometry.attributes.position.count).reduce((a,b)=>a+b,0),P=new Float32Array(n*3),N=new Float32Array(n*3),U=withUV?new Float32Array(n*2):null,C=withCol?new Float32Array(n*3):null;let k=0;
 const v=new THREE.Vector3(),nm=new THREE.Matrix3();
 for(const o of list){o.updateMatrix();nm.getNormalMatrix(o.matrix);const g=o.geometry,p=g.attributes.position,q=g.attributes.normal,u=g.attributes.uv,cc=g.attributes.color,ix=g.index,cnt=ix?ix.count:p.count,flip=o.matrix.determinant()<0,mc=o.material.color;
  for(let t=0;t<cnt;t+=3)for(let j=0;j<3;j++){const jj=flip?2-j:j,i=ix?ix.getX(t+jj):t+jj;v.fromBufferAttribute(p,i).applyMatrix4(o.matrix);P[k*3]=v.x;P[k*3+1]=v.y;P[k*3+2]=v.z;v.fromBufferAttribute(q,i).applyMatrix3(nm).normalize();N[k*3]=v.x;N[k*3+1]=v.y;N[k*3+2]=v.z;
   if(U&&u){U[k*2]=u.getX(i);U[k*2+1]=u.getY(i)}if(C){if(withCol=='mat'){C[k*3]=mc.r;C[k*3+1]=mc.g;C[k*3+2]=mc.b}else if(cc){C[k*3]=cc.getX(i);C[k*3+1]=cc.getY(i);C[k*3+2]=cc.getZ(i)}}k++}}
 const G=new THREE.BufferGeometry();G.setAttribute('position',new THREE.BufferAttribute(P,3));G.setAttribute('normal',new THREE.BufferAttribute(N,3));if(U)G.setAttribute('uv',new THREE.BufferAttribute(U,2));if(C)G.setAttribute('color',new THREE.BufferAttribute(C,3));return G};
const put=(par,list,geo,mat)=>{const a=list[0],m=new THREE.Mesh(geo,mat);m.castShadow=a.castShadow;m.receiveShadow=a.receiveShadow;m.renderOrder=a.renderOrder;m.matrixAutoUpdate=false;m.userData=Object.assign({},a.userData);list.forEach(o=>{o.updateMatrixWorld();par.remove(o)});   /* the originals stay alive for click tests that hold on to them */par.add(m);return m};
const fxSet=new Set((typeof Realism!='undefined'&&Realism.items)||[]);
/* trees and houses may be mid-fade while the page loads: ask the fader what the material normally is */
const fader=new Map(),faders=()=>Shop.occ.forEach(e=>e.mats.forEach(x=>fader.set(x.m,{e,t:x.t,o:x.o})));faders();   /* also for things that only share a building's material */
const seeThrough=(o,m)=>{const q=fader.get(m);return!o.userData.join&&(q?q.t:m.transparent)};
const carLamp=new THREE.MeshBasicMaterial({vertexColors:true}),carWheel=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.25});
function mergeGroup(par){const same=new Map(),plain=new Map(),top=par===S;
 par.children.slice().forEach(o=>{const m=o.material,g=o.geometry;if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||o.children.length||!o.visible||keepLeaf.has(o)||boxes.has(o)||DIST.has(o)||o.onBeforeRender!==THREE.Object3D.prototype.onBeforeRender||Array.isArray(m)||!m||seeThrough(o,m)||m.isShaderMaterial||!g.attributes.position||!g.attributes.normal)return;
  const occ=o.userData.occ||(fader.get(m)||{}).e,cell=top&&!occ?Math.round(o.position.x/14):'',tag=[o.castShadow,o.receiveShadow,o.renderOrder,fxSet.has(o),cell].join();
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
/* a mesh with a list of materials is one draw per group: put the groups that share a material next to each other (raised letters had two draws per letter) */
[S,typeof sc=='undefined'?null:sc].forEach(r=>r&&r.traverse(o=>{const m=o.material,g=o.geometry;if(!o.isMesh||!Array.isArray(m)||g.groups.length<=new Set(m).size||boxes.has(o))return;const by=new Map();g.groups.forEach(q=>{const k=m[q.materialIndex];by.has(k)||by.set(k,[]);for(let i=q.start;i<q.start+q.count;i++)by.get(k).push(g.index?g.index.getX(i):i)});
 const G=g.clone(),ix=[],ms=[];G.clearGroups();by.forEach((a,k)=>{G.addGroup(ix.length,a.length,ms.length);for(const i of a)ix.push(i);ms.push(k)});G.setIndex(ix);o.geometry=G;o.material=ms}));
try{mergeBoxes()}catch(e){console.warn('perf boxes',e)}
(function walk(o){if(skip.has(o))return;o.children.slice().forEach(c=>{if(!c.isMesh||c.children.length)walk(c)});if(!o.isMesh)try{mergeGroup(o)}catch(e){console.warn('perf',e)}})(S);
/* motorbike riders hold one fixed pose: collapse each bike + rider (wheels aside) to one mesh per material */
function flatten(root,keep){root.updateMatrixWorld(true);const inv=new THREE.Matrix4().copy(root.matrixWorld).invert(),by=new Map(),src=[];root.traverseVisible(o=>{if(!o.isMesh||keep.has(o)||o.isSkinnedMesh||Array.isArray(o.material)||o.material.transparent||!o.geometry.attributes.normal)return;src.push(o)});
 src.forEach(o=>{const q={matrix:new THREE.Matrix4().multiplyMatrices(inv,o.matrixWorld),updateMatrix(){},material:o.material,geometry:o.geometry},k=o.material.uuid;by.has(k)?by.get(k).push(q):by.set(k,[q]);o.parent.remove(o)});
 by.forEach(list=>{const m=list[0].material,M=new THREE.Mesh(geoOf(list,!!(m.map||m.normalMap||m.emissiveMap),m.vertexColors?'geo':false),m);M.castShadow=true;M.matrixAutoUpdate=false;root.add(M)})}
if(typeof Bustle!='undefined')(Bustle.riders||[]).forEach(r=>{try{flatten(r.g,keepLeaf)}catch(e){console.warn('perf rider',e)}});
/* ---------- the street as a few long meshes ----------
   Every shop-house brings a dozen meshes of its own (relief, picture, name board, awning, walls, ceiling, goods...), because each building must be able to fade when it stands
   in front of our shop. Here the parts that look alike are laid one after another in shared buffers, sorted along the street, and drawn as one mesh; the parts are switched
   on and off by choosing which stretches of the buffer to draw. A building that is fading is left out and drawn by its own meshes meanwhile. Pictures go side by side on a big one. */
/* a car: its six lamps become one mesh, and so do the tyre and rim of each wheel */
(Shop.cars||[]).forEach(({g})=>{g.updateMatrixWorld(true);const inv=g.matrixWorld.clone().invert(),L=[],W=[];g.traverse(o=>{if(o.isMesh&&o.material.type=='MeshBasicMaterial'&&!o.material.map&&!o.material.transparent)L.push(o);const k=o.children.filter(c=>c.isMesh);if(o!==g&&k.length==2&&o.children.length==2&&o.parent.userData.wheels)W.push([o,k])});
 const fuse=(par,list,M)=>{if(list.length<2)return;const q=list.map(o=>({matrix:M?M.clone().multiply(o.matrixWorld):o.matrix,updateMatrix(){},material:o.material,geometry:o.geometry}));list.forEach(o=>o.parent.remove(o));return geoOf(q,false,'mat')};
 const a=fuse(g,L,inv);if(a){const m=new THREE.Mesh(a,carLamp);g.add(m)}W.forEach(([w,k])=>{const c=k.some(o=>o.castShadow);k.forEach(o=>o.updateMatrix());const m=new THREE.Mesh(fuse(w,k),carWheel);m.castShadow=c;w.add(m)})});
function joinStreet(){faders();S.updateMatrixWorld(true);const parts=[],has=(set,o)=>{for(;o&&o!==S;o=o.parent)if(set.has(o))return true;return false},zoneOf=new Map(Shop.zones.map(z=>[z.g,z])),swing=new Map(Shop.SWING.map(w=>[w.o,w])),house=new Set(Shop.houseMats),I=new Set(Shop.intMats),all=new Set();
 Shop.occ.forEach(e=>e.meshes.forEach(o=>all.add(o)));Shop.zones.forEach(z=>z.g.traverse(o=>{if(o.isMesh)all.add(o)}));
 all.forEach(o=>{const m=o.material,g=o.geometry,w=swing.get(o);let q=o,z=null,ok=o.isMesh&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.children.length&&!Array.isArray(m)&&/^Mesh(Standard|Basic)Material$/.test(m.type)&&g.attributes.position&&g.attributes.normal&&!fxSet.has(o)&&!boxes.has(o)&&!m.normalMap&&!m.roughnessMap&&!m.alphaMap&&m.blending==THREE.NormalBlending&&o.onBeforeRender===THREE.Object3D.prototype.onBeforeRender;
  for(;ok&&q&&q!==S;q=q.parent){const h=zoneOf.get(q);if(h)z=h;else if(!q.visible||q.userData.live&&!w||skip.has(q)||DIST.has(q))ok=false}if(!ok||!q||o.matrixWorld.determinant()<0)return;
  const f=fader.get(m)||{},t=f.e?f.t:m.transparent,hm=house.has(m),e=o.userData.occ||f.e||null;if(t&&!hm&&!m.alphaTest)return;const im=m.map&&m.map.image,r=m.map&&m.map.repeat,uv=g.attributes.uv;if(im&&(!uv||m.map.rotation||m.emissiveMap&&!hm&&m.emissiveMap!==m.map))return;
  const tiled=im&&(r.x!=1||r.y!=1||uv.array.some(v=>v<-.001||v>1.001)||im.width>1024||im.height>520);
  parts.push({o,m,e,z,w,t,base:f.e?f.o:m.opacity,hm,I:I.has(m),im,tiled,k:[m.type,m.color.getHex(),m.roughness,m.metalness,m.emissive?m.emissive.getHex():0,hm||I.has(m)?'n':m.emissiveIntensity,m.side,m.vertexColors,m.flatShading,m.alphaTest,I.has(m),hm,w?1:0,o.castShadow,o.receiveShadow,o.renderOrder,m.toneMapped,m.fog,JSON.stringify(m.defines||0),m.onBeforeCompile.toString(),im?tiled?m.map.uuid&&im.src||(im._id=im._id||THREE.MathUtils.generateUUID()):'pic':'',!!m.emissiveMap].join('|')})});
 const by=new Map(),out=[],nm=new THREE.Matrix3();parts.forEach(p=>by.has(p.k)?by.get(p.k).push(p):by.set(p.k,[p]));
 by.forEach(list=>{if(list.length<3)return;const m0=list[0].m,pic=list[0].im&&!list[0].tiled,V=m0.vertexColors,ims=[...new Set(list.map(p=>p.im))];let maps=null;const at=new Map();
  if(pic&&ims.length>1){let x=0,y=0,row=0,W=0;const src=new Map(list.map(p=>[p.im,p.m]));ims.sort((a,b)=>b.height-a.height||b.width-a.width);const wide=Math.min(2048,Math.max(ims[0].width,Math.ceil(Math.sqrt(ims.reduce((s,i)=>s+i.width*i.height,0))/256)*256));
   for(const i of ims){if(x+i.width>wide){x=0;y+=row;row=0}at.set(i,[x,y]);x+=i.width;W=Math.max(W,x);row=Math.max(row,i.height)}const H=y+row;if(H>4096)return;
   const K=window.Look&&Look.small?.6:1,sheet=f=>{const c=document.createElement('canvas');c.width=Math.round(W*K);c.height=Math.round(H*K);const x=c.getContext('2d');x.scale(c.width/W,c.height/H);at.forEach(([a,b],i)=>{const t=src.get(i)[f];if(t&&t.image)x.drawImage(t.image,a,b,i.width,i.height)});const t=new THREE.CanvasTexture(c),q=m0[f];t.anisotropy=q.anisotropy;t.encoding=q.encoding;return t};
   maps={W,H,map:sheet('map'),emi:m0.emissiveMap?m0.emissiveMap===m0.map?1:sheet('emissiveMap'):null};if(maps.emi===1)maps.emi=maps.map}
  list.forEach(p=>{const g=p.o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();p.s=g.boundingSphere.clone().applyMatrix4(p.o.matrixWorld);if(!g.boundingBox)g.computeBoundingBox();p.box=g.boundingBox.clone().applyMatrix4(p.o.matrixWorld);p.n=g.index?g.index.count:g.attributes.position.count});
  list.sort((a,b)=>(a.s.center.z<-11.5)-(b.s.center.z<-11.5)||a.s.center.x-b.s.center.x);
  const N=list.reduce((s,p)=>s+p.n,0),P=new Float32Array(N*3),Q=new Float32Array(N*3),U=m0.map?new Float32Array(N*2):null,C=V?new Float32Array(N*3):null,A=list[0].w?new Float32Array(N*4):null,B=A&&new Float32Array(N);let k=0;
  for(const p of list){const o=p.o,g=o.geometry,E=o.matrixWorld.elements,a=g.attributes.position.array,n=g.attributes.normal.array,u=U&&g.attributes.uv.array,v=C&&g.attributes.color.array,ix=g.index&&g.index.array,R_=nm.getNormalMatrix(o.matrixWorld).elements,L=at.get(p.im),mp=p.m.map;p.start=k;
   for(let j=0;j<p.n;j++,k++){const i=ix?ix[j]:j,x=a[i*3],y=a[i*3+1],z=a[i*3+2],X=n[i*3],Y=n[i*3+1],Z=n[i*3+2];P[k*3]=E[0]*x+E[4]*y+E[8]*z+E[12];P[k*3+1]=E[1]*x+E[5]*y+E[9]*z+E[13];P[k*3+2]=E[2]*x+E[6]*y+E[10]*z+E[14];
    const nx=R_[0]*X+R_[3]*Y+R_[6]*Z,ny=R_[1]*X+R_[4]*Y+R_[7]*Z,nz=R_[2]*X+R_[5]*Y+R_[8]*Z,d=1/(Math.sqrt(nx*nx+ny*ny+nz*nz)||1);Q[k*3]=nx*d;Q[k*3+1]=ny*d;Q[k*3+2]=nz*d;
    if(U){let s=u[i*2],t=u[i*2+1];if(L){s=(L[0]+s*p.im.width)/maps.W;t=1-(L[1]+(1-t)*p.im.height)/maps.H}else{s=s*mp.repeat.x+mp.offset.x;t=t*mp.repeat.y+mp.offset.y}U[k*2]=s;U[k*2+1]=t}
    if(C){C[k*3]=v[i*3];C[k*3+1]=v[i*3+1];C[k*3+2]=v[i*3+2]}if(A){A[k*4]=E[13];A[k*4+1]=E[14];A[k*4+2]=p.w.f;A[k*4+3]=p.w.ph;B[k]=p.w.a}}}
  const G=new THREE.BufferGeometry(),set=(n,a,s)=>a&&G.setAttribute(n,new THREE.BufferAttribute(a,s));set('position',P,3);set('normal',Q,3);set('uv',U,2);set('color',C,3);set('sway',A,4);set('swayBy',B,1);
  const pics=(m,r)=>{if(maps){m.map=maps.map;if(maps.emi)m.emissiveMap=maps.emi}else if(m.map&&list[0].tiled){m.map=m.map.clone();m.map.repeat.set(1,1);m.map.offset.set(0,0);m.map.needsUpdate=true}m.onBeforeCompile=r.onBeforeCompile;if(list[0].hm)Shop.houseMats.push(m);if(list[0].I)Shop.intMats.push(m);return m};
  const mat=pics(m0.clone(),m0);mat.opacity=list[0].base;mat.depthWrite=true;mat.transparent=false;
  if(A)mat.onBeforeCompile=s=>{s.uniforms.swT=Shop.SWAY.t;s.uniforms.swG=Shop.SWAY.g;s.vertexShader='attribute vec4 sway;attribute float swayBy;uniform float swT,swG;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n{float a=(sin(swT*sway.z+sway.w)+.4*sin(swT*sway.z*2.3+sway.w*2.))*swayBy*swG;vec2 q=transformed.yz-sway.xy;transformed.yz=sway.xy+vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));}')};
  const mesh=(m,ro)=>{const M=new THREE.Mesh(G,[m]);M.castShadow=list[0].o.castShadow&&!ro;M.receiveShadow=list[0].o.receiveShadow;M.renderOrder=list[0].o.renderOrder;M.frustumCulled=false;M.matrixAutoUpdate=false;M.userData.keep=M.userData.joined=1;S.add(M);return M};G.addGroup(0,N,0);const Ms=[mesh(mat)];
  if(list[0].hm){mat.alphaTest=.5;const gl=mat.clone();gl.transparent=true;gl.depthWrite=false;gl.alphaTest=.02;gl.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <alphatest_fragment>','if(diffuseColor.a<.02||diffuseColor.a>=.5)discard;')};Shop.houseMats.push(gl);Ms.push(mesh(gl,1))}   /* a shop front is solid, but its window panes are a faint tint: those are drawn afterwards */
  const own=new Map();list.forEach(p=>{const o=p.o,g=o.geometry,old=p.m,face=g.type=='PlaneGeometry'&&old.side===THREE.FrontSide;
   if(maps||list[0].tiled){let m=own.get(old);if(!m){own.set(old,m=pics(old.clone(),old));m.opacity=p.base;m.transparent=p.t;if(p.e)p.e.mats.push({m,o:p.base,t:p.t})}o.material=m}
   const H=new THREE.BufferGeometry();for(const n of ['position','normal','uv','color'])if(G.attributes[n])H.setAttribute(n,G.attributes[n]);H.setDrawRange(p.start,p.n);H.boundingSphere=p.s;p.face=face&&new THREE.BufferAttribute(Q.slice(p.start*3,p.start*3+3),3);
   if(o.parent)o.parent.remove(o);o.geometry=H;o.position.set(0,0,0);o.quaternion.set(0,0,0,1);o.scale.set(1,1,1);o.updateMatrixWorld(true);if(p.w)Shop.SWING.splice(Shop.SWING.indexOf(p.w),1);p.fade=false});
  out.push({G,Ms,list})});
 Perf.parts=out.flatMap(b=>b.list);Perf.joins=out;
 Shop.joined=(VF,shadow)=>{for(const b of out){const gr=b.G.groups,sh=shadow&&b.Ms[0].castShadow;let n=0,end=-1;for(const p of b.list){const f=!!p.e&&p.e.f<.995,up=!p.z||p.z.g.visible;
    if(f!==p.fade){p.fade=f;f?S.add(p.o):S.remove(p.o)}if(f){p.o.visible=up;end=-1;continue}if(!up||!sh&&(!p.o.layers.mask||!VF.intersectsSphere(p.s)))continue;
    if(end>=0&&p.start-end<4500)gr[n-1].count=p.start+p.n-gr[n-1].start;else{if(!gr[n])gr[n]={start:0,count:0,materialIndex:0};gr[n].start=p.start;gr[n].count=p.n;n++}end=p.start+p.n}
   gr.length=n;for(const M of b.Ms)M.visible=n>0}}}
try{joinStreet()}catch(e){console.warn('perf street',e)}
Object.assign(Perf,{before,after:count(),count});Shop.renav();
/* directions and colours as single bytes instead of 32-bit numbers: a third of the memory, and less for the graphics card to read. The mesh gets a new geometry, the old one may be a shared
   building block that somebody still wants to read. Not for meshes whose colours are repainted (the light strip in the case) */
function slim(root){const done=new Map(),tight=(a,T,k)=>{const n=a.count,s=a.array,q=new T(n*4);for(let i=0,j=0;i<n*3;i+=3,j+=4){q[j]=Math.round(s[i]*k);q[j+1]=Math.round(s[i+1]*k);q[j+2]=Math.round(s[i+2]*k)}return new THREE.InterleavedBufferAttribute(new THREE.InterleavedBuffer(q,4),3,0,true)},plain=a=>a&&a.isBufferAttribute&&a.itemSize==3&&a.array instanceof Float32Array;
 root.traverse(o=>{const g=o.geometry;if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!g||g.attributes.tangent||o.parent===stripG)return;let G=done.get(g);if(!G){const N=g.attributes.normal,C=g.attributes.color;if(!plain(N)||N.count<90)G=g;else{G=new THREE.BufferGeometry();for(const k in g.attributes)G.setAttribute(k,g.attributes[k]);G.index=g.index;G.groups=g.groups;G.drawRange=g.drawRange;G.boundingSphere=g.boundingSphere;G.boundingBox=g.boundingBox;G.userData=g.userData;G.type=g.type;G.parameters=g.parameters;G.setAttribute('normal',tight(N,Int8Array,127));
   if(plain(C)){let ok=true;for(const v of C.array)if(v>1||v<0){ok=false;break}if(ok)G.setAttribute('color',tight(C,Uint8Array,255))}}done.set(g,G)}o.geometry=G})}
try{[S,sc].forEach(slim);if(Perf.joins)Perf.joins.forEach(b=>{b.G=b.Ms[0].geometry;b.list.forEach(p=>{for(const k of ['normal','color'])if(b.G.attributes[k])p.o.geometry.setAttribute(k,b.G.attributes[k])})})}catch(e){console.warn('perf slim',e)}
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
 function collect(){L.length=0;const add=(o,r)=>{for(const q of o.children){const r1=r||ROOM.find(k=>k.g===q);if(!q.isInstancedMesh&&q.frustumCulled&&(q.isMesh||q.isSprite)&&q.geometry&&q.geometry.attributes.position&&!q.userData.keep){const g=q.geometry;if(!g.boundingSphere)g.computeBoundingSphere();const m=q.material;L.push({o:q,r:r1,b:g.boundingSphere,p:g.type=='PlaneGeometry'&&g.attributes.position.count==4&&!Array.isArray(m)&&m.side===THREE.FrontSide&&g.attributes.normal})}if(q.children.length)add(q,r1)}};add(S);(Perf.parts||[]).forEach(p=>{if(!p.fade)L.push({o:p.o,r:p.z?ROOM.find(k=>k.g===p.z.g):undefined,b:p.s,p:p.face})})}
 /* does the sight line from the camera to this ball pass the opening of room r? */
 const through=(r,R)=>{const dz=c.z-cam.position.z,t=(r.zf-cam.position.z)/dz;if(!(t>0&&t<1))return true;const x=cam.position.x+(c.x-cam.position.x)*t,y=cam.position.y+(c.y-cam.position.y)*t,m=R*t*c.distanceTo(cam.position)/Math.abs(dz)+.3;return x>r.x0-m&&x<r.x1+m&&y-m<r.top};
 function hidden(e,K,min,here){const m=e.o.matrixWorld.elements,s=Math.max(Math.hypot(m[0],m[1],m[2]),Math.hypot(m[4],m[5],m[6]),Math.hypot(m[8],m[9],m[10])),R=e.b.radius*s;c.copy(e.b.center).applyMatrix4(e.o.matrixWorld);const d=c.distanceTo(cam.position);if(d<1.5||R>40)return false;if(R*K/d<min)return true;
  if(e.p){n.set(e.p.getX(0),e.p.getY(0),e.p.getZ(0)).transformDirection(e.o.matrixWorld);if((cam.position.x-c.x)*n.x+(cam.position.y-c.y)*n.y+(cam.position.z-c.z)*n.z<-.4)return true}
  if(!Shop.pov||s<=0)return false;const r=e.r||(R<4&&c.y<4?at(c.x,c.z,e.o.isSkinnedMesh?ROOM:OURS):null);if(here&&r===here)return false;
  if(r){const o=(cam.position.z-r.zf)*r.d;if(o>.1)return here?here.d==r.d:!(cam.position.x>r.x0-1.2&&cam.position.x<r.x1+1.2&&o<r.e+1);if(!through(r,R))return true}   /* its shop: another one on this side, or not in line with the front */
  return !!(here&&(c.z-here.zf)*here.d<-.5&&!through(here,R))}   /* and, from inside, only what our own opening shows */
 return{tick(){const t=performance.now();if(t-scan>1500){scan=t;collect();i=0}const p=cam.position,here=Shop.pov?at(p.x,p.z,ROOM)||at(p.x,p.z,SOI):null,jump=here!==was.r||p.distanceTo(last)>1.2;was.r=here;last.copy(p);const N=L.length,k=jump?N:Math.min(N,Math.ceil(N/5)),K=(Settings.st.q=='low'?Math.min(360,ren.domElement.height):ren.domElement.height)/2/Math.tan(cam.fov*Math.PI/360),min=MIN[Settings.st.q]||2.5;for(let j=0;j<k;j++){const e=L[i=(i+1)%N],h=hidden(e,K,min,here);if(h!==!e.o.layers.mask){e.o.layers.mask=h?0:1;off+=h?1:-1}}},
 get off(){return L.filter(e=>!e.o.layers.mask).length},get all(){return L.length},reset(){L.forEach(e=>e.o.layers.mask=1)}}})();
{const _f=Shop.frame;Shop.frame=function(){Perf.cull.tick();return _f.apply(this,arguments)}}
/* ---------- soft shadow where things touch the ground ----------
   Two draws for the whole town: one mesh for what stands still, one instanced quad for everybody who walks or drives. It is all the shadow there is on Low */
{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);[[0,1],[.35,.8],[.6,.42],[.82,.12],[1,0]].forEach(([a,k])=>q.addColorStop(a,`rgba(0,0,0,${k})`));x.fillStyle=q;x.fillRect(0,0,64,64);
 const T=THREE,m=new T.MeshBasicMaterial({map:new T.CanvasTexture(c),transparent:true,depthWrite:false,side:T.DoubleSide,opacity:.5,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2}),P=[],U=[],
 /* nine pieces: soft corners and edges, a dark middle; e = width of the soft edge */
 pad=(X,Z,hx,hz,e)=>{const a=[X-hx-e,X-hx,X+hx,X+hx+e],b=[Z-hz-e,Z-hz,Z+hz,Z+hz+e],u=[0,.5,.5,1];for(let i=0;i<3;i++)for(let j=0;j<3;j++){if(a[i+1]-a[i]<.001||b[j+1]-b[j]<.001)continue;[[i,j],[i,j+1],[i+1,j+1],[i,j],[i+1,j+1],[i+1,j]].forEach(([s_,t_])=>{P.push(a[s_],.021,b[t_]);U.push(u[s_],u[t_])})}};
 Shop.ownObst.forEach(([X,Z,hx,hz])=>hx>.35?pad(X,Z,hx-.05,hz-.05,.24):pad(X,Z,0,0,.44));Shop.alleys.forEach(A=>A.obst.forEach(([X,Z,hx,hz])=>pad(X,Z,hx*.6,hz*.6,.26)));Shop.sob.forEach(([X,Z,r])=>{if(Z>-24)pad(X,Z,r*.3,r*.3,r*.7+.16)});
 /* and the corners of our own room, where wall meets wall, floor and ceiling: dark along a-b, gone at c-d */
 {const F=(a,b,c,d)=>[[a,.5],[b,.5],[c,0],[a,.5],[c,0],[d,0]].forEach(([p,v])=>{P.push(...p);U.push(.5,v)}),X=5.984,A=-4.86,B=4.484,H=3.79,w=.62;
  [-1,1].forEach(e=>{const x=e*X,i=e*(X-w);F([x,0,B],[x,H,B],[x,H,B-w],[x,0,B-w]);F([x,0,B],[x,H,B],[i,H,B],[i,0,B]);F([x,0,A],[x,H,A],[x,H,A+w],[x,0,A+w]);F([x,H,A],[x,H,B],[x,H-w,B],[x,H-w,A]);F([x,.02,A],[x,.02,B],[e*(X-.5),.02,B],[e*(X-.5),.02,A])});F([-X,H,B],[X,H,B],[X,H-w,B],[-X,H-w,B]);F([-X,.02,B],[X,.02,B],[X,.02,B-.5],[-X,.02,B-.5])}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));const st=new T.Mesh(g,m),N=110,mv=new T.InstancedMesh(new T.PlaneGeometry(1,1).rotateX(-Math.PI/2),m,N),A=mv.instanceMatrix.array;mv.instanceMatrix.setUsage(T.DynamicDrawUsage);
 [st,mv].forEach(o=>{o.renderOrder=1;o.raycast=()=>{};o.userData.keep=o.userData.live=1;S.add(o)});mv.frustumCulled=false;mv.geometry.boundingBox=new T.Box3(new T.Vector3(-150,0,-150),new T.Vector3(150,1,150));Perf.feet=mv;
 const put=()=>{let n=0;const e=Shop.camera.position,me=Shop.pov&&Shop.pov.p,one=(o,w,d,air)=>{if(!o||!o.visible||n>=N)return;const p=o.position;if((p.x-e.x)**2+(p.z-e.z)**2>900)return;const i=n++*16,k=Math.cos(o.rotation.y),s_=Math.sin(o.rotation.y);A[i]=k*w;A[i+2]=-s_*w;A[i+5]=1;A[i+8]=s_*d;A[i+10]=k*d;A[i+12]=p.x;A[i+13]=(air?window.Park?Park.height(p.x,p.z):0:p.y)+.026;A[i+14]=p.z;A[i+15]=1};
  for(const p of Shop.everyone)one(p.f&&p.f.g,.74,.62,p===me);if(typeof Bustle!='undefined'){for(const p of Bustle.people)one(p.f&&p.f.g,.74,.62);for(const r of Bustle.riders)one(r.g,2,.75)}for(const c of Shop.cars)one(c.g,3.7,2);for(const a of Shop.animals)one(a.o.g,.5,.62);if(window.Cone)one(Cone.g,1.15,1.15);
  mv.count=n;mv.instanceMatrix.needsUpdate=true;m.opacity=.5-.16*(window.Look&&Look.night||0)};
 const _f=Shop.frame;Shop.frame=function(){put();return _f.apply(this,arguments)}}
if(window.boot)boot(.96);Shop.warm(()=>{if(window.boot)boot();Perf.warm()})}
/* realism.js finishes dressing the shop in its own load handler, so this has to run after it */
document.readyState=='complete'?runPerf():addEventListener('load',runPerf);
