/* critters.js — สัตว์ข้างถนนแบบในชีวิตจริง
   หนู (วิ่งเลียบผนัง หนีคน · กลางวันอยู่แค่ในซอย กลางคืนออกมาทั้งถนน) · หมาวัดนอนข้างทาง · แมวจรนั่งบนถังขยะ/เบาะมอเตอร์ไซค์
   นกเอี้ยงเกาะคานเสาไฟ (บินหนีเมื่อเดินใกล้) · จิ้งจกบนผนังใกล้ไฟตอนกลางคืน · ตัวเงินตัวทองเดินในซอย
   ทุกตัวไกลกล้องเกิน 22 ม. จะไม่วาดและไม่อัปเดต */
const Critters=(()=>{
if(typeof Shop=='undefined'||typeof THREE=='undefined')return{};
const S=Shop.scene,R=(a,b)=>a+Math.random()*(b-a),PICK=a=>a[(Math.random()*a.length)|0];
const M=(c,o={})=>new THREE.MeshStandardMaterial(Object.assign({color:c,roughness:.85},o));
const mesh=(geo,mat,x=0,y=0,z=0,par)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);if(par)par.add(m);return m};
const night=()=>{const h=(s.clock||12)%24;return h>=19||h<6};
const ALL=[];const add=(o)=>{S.add(o.g);ALL.push(o);return o};
const threats=()=>{const p=[];if(Shop.pov&&Shop.pov.p)p.push(Shop.pov.p.f.g.position);(Shop.people||[]).forEach(q=>{if(!q.gone&&q.f)p.push(q.f.g.position)});return p};
const near=(pos,r)=>threats().some(q=>Math.hypot(q.x-pos.x,q.z-pos.z)<r);
const squeak=(pos,f,d)=>{if(typeof tone!='function'||!Shop.pov)return;const q=Shop.pov.p.f.g.position;if(Math.hypot(q.x-pos.x,q.z-pos.z)<6)tone(f,d,'square',.025)};
const AL=Shop.alleys||[];

/* ---------- หนู ---------- */
const ratM=M(0x5b5650),pinkM=M(0xd9a3a0),eyeM=new THREE.MeshBasicMaterial({color:0x111111});
const ratGeo=new THREE.SphereGeometry(.05,8,6),headGeo=new THREE.ConeGeometry(.032,.08,6),tailGeo=new THREE.CylinderGeometry(.006,.003,.2,4),earGeo=new THREE.SphereGeometry(.014,6,4);
function rat(){const g=new THREE.Group();const b=mesh(ratGeo,ratM,0,.045,0,g);b.scale.set(1,.85,1.9);
 const h=mesh(headGeo,ratM,0,.05,.12,g);h.rotation.x=Math.PI/2;[-1,1].forEach(sg=>mesh(earGeo,pinkM,sg*.025,.085,.1,g));
 const t=mesh(tailGeo,pinkM,0,.03,-.18,g);t.rotation.x=Math.PI/2+.2;return g}
/* เส้นทางเลียบผนัง: [x0,x1,z] ตามแนวหน้าตึก หรือ [x,z0,z1] ตามผนังซอย */
const lanes=[];AL.forEach(a=>{lanes.push({ax:'z',c:a.x0+.16,a:a.zA+a.dir*.4,b:a.zB-a.dir*.5,alley:1},{ax:'z',c:a.x1-.7,a:a.zA+a.dir*.4,b:a.zB-a.dir*.5,alley:1})});
[[-46,-7],[7,46]].forEach(([a,b])=>lanes.push({ax:'x',c:-5.22,a,b}));lanes.push({ax:'x',c:-17.78,a:-46,b:46});
const rats=[...Array(9)].map((_,i)=>add({g:rat(),kind:'rat',lane:lanes[i%lanes.length],st:'hide',t:R(0,6),u:0,dir:1}));
function ratTick(r,dt){const g=r.g,L=r.lane;r.t-=dt;
 const can=L.alley||night();
 const pos=()=>{const v=L.a+(L.b-L.a)*r.u;if(L.ax=='x')g.position.set(v,0,L.c);else g.position.set(L.c,0,v);g.rotation.y=L.ax=='x'?(r.dir*(L.b>L.a?1:-1)>0?Math.PI/2:-Math.PI/2):(r.dir*Math.sign(L.b-L.a)>0?0:Math.PI)};
 if(r.st=='hide'){g.visible=false;if(r.t<=0&&can){r.st='run';r.u=Math.random();r.dir=Math.random()<.5?1:-1;r.sp=R(1.8,3);r.go=R(.6,3);g.visible=true;pos()}return}
 if(r.st!='flee'&&near(g.position,2.2)){r.st='flee';r.sp=4.2;r.go=99;squeak(g.position,2400,.04)}
 if(r.st=='sniff'){g.children[1].rotation.z=Math.sin(performance.now()/60)*.2;if(r.t<=0){r.st='run';r.go=R(.5,2.5);r.sp=R(1.8,3);if(Math.random()<.4)r.dir*=-1}return}
 const len=Math.abs(L.b-L.a)||1,step=r.sp*dt/len;r.u+=r.dir*step;r.go-=r.sp*dt;
 if(r.u<0||r.u>1){r.st='hide';r.t=R(4,14);g.visible=false;return}
 pos();g.position.y=Math.abs(Math.sin(performance.now()/40))*.01;
 if(r.go<=0&&r.st=='run'){r.st='sniff';r.t=R(.6,2.2)}
 if(!can&&r.st!='flee'){r.st='hide';r.t=R(5,10)}}

/* ---------- หมาวัดนอนข้างทาง ---------- */
function sleepyDog(col,col2){const g=new THREE.Group(),m=M(col),m2=M(col2);
 const body=mesh(new THREE.BoxGeometry(.3,.2,.6),m,0,.11,0,g);mesh(new THREE.BoxGeometry(.26,.06,.5),m2,0,.03,0,g);
 const head=new THREE.Group();head.position.set(.05,.1,.38);g.add(head);mesh(new THREE.BoxGeometry(.2,.16,.2),m,0,0,0,head);mesh(new THREE.BoxGeometry(.11,.08,.12),m2,0,-.03,.14,head);
 const ears=[-1,1].map(sg=>{const e=mesh(new THREE.BoxGeometry(.05,.1,.03),m,sg*.08,.1,-.02,head);e.rotation.z=sg*.5;return e});
 [[.12,.3],[.12,-.24]].forEach(([x,z])=>mesh(new THREE.BoxGeometry(.24,.06,.07),m,x+.06,.03,z,g));
 const tail=mesh(new THREE.BoxGeometry(.05,.05,.26),m,-.1,.06,-.38,g);tail.rotation.y=.8;
 g.rotation.y=R(0,6.28);return{g,body,head,ears,tail}}
const dogs=[[-12.4,-16.9],[33.2,-16.8],[-6.8,-17.45]].map(([x,z],i)=>{const d=sleepyDog(PICK([0xc68642,0xe8d5b0,0x8b5a2b,0x2b2b2b]),0xf2e0c4);d.g.position.set(x,0,z);return add(Object.assign(d,{kind:'dog',ph:R(0,6),up:0,tw:R(2,6)}))});
const voice=(o,fn,cd)=>{if(typeof FX=='undefined'||!FX[fn]||!Shop.pov)return;const n=performance.now();if(n<(o.vcd||0))return;o.vcd=n+cd;const q=Shop.pov.p.f.g.position;if(Math.hypot(q.x-o.g.position.x,q.z-o.g.position.z)<8)FX[fn]()};
function dogTick(d,dt,T){d.body.scale.y=1+Math.sin(T*1.6+d.ph)*.04;const want=near(d.g.position,1.6)?1:0;if(want&&d.up<.1)voice(d,'woof',7000);d.up+=(want-d.up)*Math.min(1,dt*3);d.head.rotation.x=-.35*d.up;d.head.position.y=.1+.08*d.up;
 d.tw-=dt;if(d.tw<0){d.tw=R(2,7);d.ears.forEach(e=>e.rotation.x=-.6)}else d.ears.forEach(e=>e.rotation.x*=.9);d.tail.rotation.y=.8+Math.sin(T*.7+d.ph)*.1}

/* ---------- แมวจรนั่ง (บนถังขยะ / เบาะมอเตอร์ไซค์) ---------- */
function sitCat(col){const g=new THREE.Group(),m=M(col);mesh(new THREE.BoxGeometry(.14,.2,.18),m,0,.1,0,g);
 const head=new THREE.Group();head.position.set(0,.26,.05);g.add(head);mesh(new THREE.BoxGeometry(.13,.11,.11),m,0,0,0,head);
 [-1,1].forEach(sg=>{mesh(new THREE.ConeGeometry(.03,.06,4),m,sg*.04,.08,0,head);mesh(new THREE.SphereGeometry(.013,6,4),new THREE.MeshStandardMaterial({color:0x9acd32,emissive:0x9acd32,emissiveIntensity:.2}),sg*.03,.01,.057,head)});
 const tail=new THREE.Group();tail.position.set(0,.03,-.09);g.add(tail);const tm=mesh(new THREE.CylinderGeometry(.015,.018,.24,5),m,0,0,-.12,tail);tm.rotation.x=Math.PI/2;
 return{g,head,tail,eyes:head.children.filter(c=>c.geometry.type=='SphereGeometry')}}
const cats=[];
[[0,0,.92],[5,0,.92],[2,2,.83],[6,2,.83]].forEach(([ai,oi,y])=>{const a=AL[ai];if(!a||!a.obst[oi])return;const [x,z]=a.obst[oi],c=sitCat(PICK([0xe08a3a,0x2b2b2b,0xf5f5f5,0x9ca3af]));
 c.g.position.set(x,y,z);c.g.rotation.y=a.dir>0?Math.PI:0;cats.push(add(Object.assign(c,{kind:'cat',ph:R(0,6),look:0})))});
function catTick(c,dt,T){if(near(c.g.position,2.2))voice(c,'meow',9000);else if(Math.random()<dt/40)voice(c,'meow',15000);c.tail.rotation.y=Math.sin(T*1.3+c.ph)*.6;const n=night();c.eyes.forEach(e=>e.material.emissiveIntensity=n?1.6:.2);
 c.look-=dt;if(c.look<0){c.look=R(2,6);c.tgt=R(-.8,.8)}c.head.rotation.y+=((c.tgt||0)-c.head.rotation.y)*Math.min(1,dt*3)}

/* ---------- นกเอี้ยงเกาะคานเสาไฟ ---------- */
const mynaM=M(0x1f1d1b),beakM=M(0xf2c12e);
function myna(){const g=new THREE.Group();const b=mesh(new THREE.SphereGeometry(.06,8,6),mynaM,0,.06,0,g);b.scale.set(1,.95,1.5);mesh(new THREE.SphereGeometry(.04,8,6),mynaM,0,.11,.07,g);
 const bk=mesh(new THREE.ConeGeometry(.012,.04,4),beakM,0,.105,.12,g);bk.rotation.x=Math.PI/2;
 const wings=[-1,1].map(sg=>{const w=new THREE.Group();w.position.set(sg*.05,.07,0);const p=mesh(new THREE.PlaneGeometry(.16,.08),new THREE.MeshStandardMaterial({color:0x1f1d1b,side:THREE.DoubleSide}),sg*.08,0,0,w);p.rotation.x=-Math.PI/2;g.add(w);return w});return{g,wings}}
const perches=[];[[-38.7,-8.35],[-30.1,-8.35],[-18.2,-8.35],[18.2,-8.35],[30.1,-8.35],[38.7,-8.35],[-18,-15.6],[12,-15.6],[38.4,-15.6]].forEach(([x,z])=>[-.55,.1,.6].forEach(dz=>{if(Math.random()<.6)perches.push(new THREE.Vector3(x,7.98,z+dz))}));
const birds=perches.map(p=>{const b=myna();b.g.position.copy(p);b.g.rotation.y=R(-.4,.4)+(Math.random()<.5?Math.PI/2:-Math.PI/2);return add(Object.assign(b,{kind:'bird',home:p,st:'sit',t:R(1,4),v:new THREE.Vector3()}))});
function birdTick(b,dt,T){const g=b.g;
 if(b.st=='sit'){b.t-=dt;if(b.t<0){b.t=R(1,4);g.rotation.y+=R(-.6,.6)}g.children[1].position.y=.11+Math.max(0,Math.sin(T*3+b.home.x))*.01;
  if(near(g.position,4)&&Math.random()<dt*3){b.st='fly';b.t=R(10,22);b.v.set(R(-3,3),R(2.5,4),R(-3,3));g.rotation.y=Math.atan2(b.v.x,b.v.z);if(typeof Sfx!='undefined'&&Sfx.noise&&Shop.pov)Sfx.noise(.25,.03,2000)}return}
 b.t-=dt;b.wings.forEach((w,i)=>w.rotation.z=(i?-1:1)*Math.sin(T*30)*.9);
 if(b.st=='fly'){g.position.addScaledVector(b.v,dt);if(g.position.y>20){g.visible=false;if(b.t<0){b.st='back';g.visible=true;g.position.set(b.home.x+R(-8,8),14,b.home.z+R(-4,4))}}}
 else{const d=b.home.clone().sub(g.position),l=d.length();if(l<.05){g.position.copy(b.home);b.st='sit';b.wings.forEach(w=>w.rotation.z=0);return}g.position.addScaledVector(d.normalize(),Math.min(l,dt*4));g.rotation.y=Math.atan2(d.x,d.z)}}

/* ---------- จิ้งจกบนผนังใกล้ไฟ (กลางคืน) ---------- */
const geckoM=M(0xc9b48a,{roughness:.6});
function gecko(){const g=new THREE.Group();mesh(new THREE.BoxGeometry(.03,.09,.012),geckoM,0,0,0,g);mesh(new THREE.BoxGeometry(.024,.03,.012),geckoM,0,.058,0,g);const t=mesh(new THREE.BoxGeometry(.012,.08,.01),geckoM,0,-.08,0,g);t.rotation.z=.3;
 [[-1,.025],[1,.025],[-1,-.03],[1,-.03]].forEach(([sg,y])=>{const l=mesh(new THREE.BoxGeometry(.03,.008,.008),geckoM,sg*.025,y,0,g);l.rotation.z=sg*y*8});return g}
const geckos=[-33,-21,-15,-9,9,15,21,27,35].map(x=>{const g=gecko();g.position.set(x+R(-1.5,1.5),R(2.2,2.7),-5.035);g.rotation.z=R(-.6,.6);g.rotation.y=Math.PI;return add({g,kind:'gecko',t:R(1,5),to:null})});
function geckoTick(o,dt){const g=o.g;g.visible=night();if(!g.visible)return;o.t-=dt;
 if(o.to){const d=o.to-g.position.x;g.position.x+=Math.sign(d)*Math.min(Math.abs(d),dt*1.2);if(Math.abs(d)<.01)o.to=null}
 else if(o.t<0){o.t=R(2,8);o.to=g.position.x+R(-.4,.4);g.rotation.z=Math.sign(o.to-g.position.x)*-1.2+R(-.3,.3)}}

/* ---------- ตัวเงินตัวทอง ---------- */
const monTex=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d');x.fillStyle='#3a3a2c';x.fillRect(0,0,64,64);x.fillStyle='#c9b458';for(let i=0;i<40;i++){x.beginPath();x.arc(Math.random()*64,Math.random()*64,1.5+Math.random()*2,0,7);x.fill()}return new THREE.CanvasTexture(c)})();
function monitor(){const g=new THREE.Group(),m=M(0xffffff,{map:monTex}),segs=[];
 [[.11,.08,.22],[.13,.09,.24],[.11,.08,.2],[.07,.05,.22],[.05,.04,.22],[.03,.03,.22]].forEach(([w,h,d],i)=>{const sg=new THREE.Group();sg.position.z=i?-.22:0;(i?segs[i-1]:g).add(sg);mesh(new THREE.BoxGeometry(w,h,d),m,0,.07,-d/2+.11,sg);segs.push(sg)});
 const head=new THREE.Group();head.position.set(0,.07,.16);segs[0].add(head);mesh(new THREE.BoxGeometry(.08,.06,.14),m,0,0,.04,head);
 const tongue=mesh(new THREE.BoxGeometry(.012,.004,.1),M(0xc2185b),0,-.005,.15,head);tongue.visible=false;
 const legs=[[.09,.02,0],[-.09,.02,0],[.09,.02,2],[-.09,.02,2]].map(([x,y,s])=>{const l=mesh(new THREE.BoxGeometry(.04,.06,.1),m,x,.03,0,segs[s?1:0]);l.position.z=s?-.16:.02;return l});
 return{g,segs,head,tongue,legs}}
const mons=[AL[3],AL[6]].filter(Boolean).map(a=>{const o=monitor();o.g.position.set((a.x0+a.x1)/2,0,a.zA+a.dir*2.5);return add(Object.assign(o,{kind:'mon',a,dir:1,t:0,fl:R(1,4),pause:0}))});
function monTick(o,dt,T){const a=o.a,g=o.g;o.t+=dt;o.fl-=dt;o.tongue.visible=o.fl<0&&o.fl>-.25;if(o.fl<-.25)o.fl=R(1,4);
 const scared=near(g.position,2.5);if(o.pause>0&&!scared){o.pause-=dt;return}
 const zA=a.zA+a.dir*1.6,zB=a.zB-a.dir*1.6,sp=scared?.9:.35,z=g.position.z+o.dir*a.dir*sp*dt;
 if((z-zA)*a.dir<0||(z-zB)*a.dir>0){o.dir*=-1;o.pause=R(2,6);return}g.position.z=z;g.rotation.y=o.dir*a.dir>0?0:Math.PI;
 o.segs.forEach((s,i)=>s.rotation.y=Math.sin(o.t*5*sp*3-i*.8)*.18);o.legs.forEach((l,i)=>l.rotation.x=Math.sin(o.t*12*sp+(i%3?0:Math.PI))*.5)}

/* ---------- ลูป ---------- */
const TICK={rat:ratTick,dog:dogTick,cat:catTick,bird:birdTick,gecko:geckoTick,mon:monTick};
let prev=performance.now(),cull=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-prev)/1000);prev=now;if(typeof s=='undefined'||s.view!='shop'||document.hidden)return;const T=now/1000,c=Shop.camera.position;
 if((cull-=dt)<=0){cull=.4;ALL.forEach(o=>{o.far=Math.hypot(c.x-o.g.position.x,c.z-o.g.position.z)>22&&o.st!='fly'})}
 for(const o of ALL){if(o.far){o.g.visible=false;continue}if(o.kind=='rat')o.g.visible=o.st!='hide';else if(o.kind!='gecko'&&o.st!='fly')o.g.visible=true;TICK[o.kind](o,dt,T)}}
requestAnimationFrame(loop);
return{get counts(){const n={};ALL.forEach(o=>n[o.kind]=(n[o.kind]||0)+1);return n},get rats(){return rats.map(r=>[r.st,r.g.visible])},all:ALL}})();
