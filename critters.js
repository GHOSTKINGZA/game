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
/* models: beasts.js */
const rat=Beasts.rat;
/* เส้นทางเลียบผนัง: [x0,x1,z] ตามแนวหน้าตึก หรือ [x,z0,z1] ตามผนังซอย */
const lanes=[];AL.forEach(a=>{lanes.push({ax:'z',c:a.x0+.16,a:a.zA+a.dir*.4,b:a.zB-a.dir*.5,alley:1},{ax:'z',c:a.x1-.7,a:a.zA+a.dir*.4,b:a.zB-a.dir*.5,alley:1})});
[[-46,-7],[7,46]].forEach(([a,b])=>lanes.push({ax:'x',c:-5.22,a,b}));lanes.push({ax:'x',c:-17.78,a:-46,b:46});
const rats=[...Array(9)].map((_,i)=>add({g:rat(),kind:'rat',lane:lanes[i%lanes.length],st:'hide',t:R(0,6),u:0,dir:1}));
function ratTick(r,dt){const g=r.g,L=r.lane;r.t-=dt;
 const can=L.alley||night();
 const pos=()=>{const v=L.a+(L.b-L.a)*r.u;if(L.ax=='x')g.position.set(v,0,L.c);else g.position.set(L.c,0,v);g.rotation.y=L.ax=='x'?(r.dir*(L.b>L.a?1:-1)>0?Math.PI/2:-Math.PI/2):(r.dir*Math.sign(L.b-L.a)>0?0:Math.PI)};
 if(r.st=='hide'){g.visible=false;if(r.t<=0&&can){r.st='run';r.u=Math.random();r.dir=Math.random()<.5?1:-1;r.sp=R(1.8,3);r.go=R(.6,3);g.visible=true;pos()}return}
 if(r.st!='flee'&&near(g.position,2.2)){r.st='flee';r.sp=4.2;r.go=99;squeak(g.position,2400,.04)}
 const RU=g.userData,now=performance.now();RU.tail.forEach((b,i)=>b.rotation.y=Math.sin(now/(r.st=='sniff'?420:70)-i*1.1)*(r.st=='sniff'?.12:.3));
 if(r.st=='sniff'){g.rotation.x=-.12;RU.head.rotation.set(Math.sin(now/90)*.12-.1,Math.sin(now/310)*.45,Math.sin(now/60)*.08);if(r.t<=0){r.st='run';r.go=R(.5,2.5);r.sp=R(1.8,3);if(Math.random()<.4)r.dir*=-1}return}
 const len=Math.abs(L.b-L.a)||1,step=r.sp*dt/len;r.u+=r.dir*step;r.go-=r.sp*dt;
 if(r.u<0||r.u>1){r.st='hide';r.t=R(4,14);g.visible=false;return}
 pos();g.rotation.x=Math.sin(now/45)*.09;RU.head.rotation.set(-g.rotation.x*.8,Math.sin(now/90)*.07,0);g.position.y=Math.abs(Math.sin(now/45))*.012;
 if(r.go<=0&&r.st=='run'){r.st='sniff';r.t=R(.6,2.2)}
 if(!can&&r.st!='flee'){r.st='hide';r.t=R(5,10)}}

/* ---------- หมาวัดนอนข้างทาง ---------- */
/* 1.14 m long: they lie along the wall, clear of pots, tables, shop doors and the snowman (xmas.js), and people and presents keep off them */
const sleepyDog=(...a)=>{const d=Beasts.sleepyDog(...a);d.g.rotation.y=PICK([-1,1])*Math.PI/2+R(-.1,.1);return d};
const dogs=[[-13.15,-17.0],[32.9,-16.9],[-5.75,-16.95]].map(([x,z],i)=>{const d=sleepyDog(...[[0xc08a4c,0xf6e6cc],[0x8b5a2b,0xf4ead8,{patch:9}],[0x35302c,0xd9b98a,{up:1}]][i]);d.g.position.set(x,0,z);[-.3,.3].forEach(k=>Shop.addObst(x+k,z,.2));return add(Object.assign(d,{kind:'dog',ph:R(0,6),up:0,tw:R(2,6)}))});
const voice=(o,fn,cd)=>{if(typeof FX=='undefined'||!FX[fn]||!Shop.pov)return;const n=performance.now();if(n<(o.vcd||0))return;o.vcd=n+cd;const q=Shop.pov.p.f.g.position;if(Math.hypot(q.x-o.g.position.x,q.z-o.g.position.z)<8)FX[fn]()};
function dogTick(d,dt,T){d.body.scale.y=1+Math.sin(T*1.6+d.ph)*.04;const want=near(d.g.position,1.6)?1:0;if(want&&d.up<.1)voice(d,'woof',7000);d.up+=(want-d.up)*Math.min(1,dt*3);d.eyes(d.up>.3);d.head.rotation.x=-.3*d.up;d.head.position.y=.1+.08*d.up;
 d.tw-=dt;if(d.tw<0){d.tw=R(2,7);d.ears.forEach(e=>e.rotation.x=-.6)}else d.ears.forEach(e=>e.rotation.x*=.9);const wg=d.up>.3;d.tail.rotation.y=.8+Math.sin(T*(wg?9:.7)+d.ph)*(wg?.35:.1);Beasts.wave(d,T+d.ph,wg?9:.7,wg?.3:.08);d.head.rotation.y=d.up*Math.sin(T*.8+d.ph)*.4;d.head.rotation.z=(1-d.up)*Math.sin(T*1.6+d.ph)*.015}

/* ---------- แมวจรนั่ง (บนถังขยะ / เบาะมอเตอร์ไซค์) ---------- */
const cats=[];
[[0,0,.92],[5,0,.92],[2,2,.83],[6,2,.83]].forEach(([ai,oi,y])=>{const a=AL[ai];if(!a||!a.obst[oi])return;const [x,z]=a.obst[oi],c=Beasts.sitCat(...[[0xe08a3a],[0x2d2a2b,0x3a3536,{}],[0xd98a44,0xfaf6ef,{patch:20}],[0x969aa3,0xf3f3f3]][cats.length%4]);
 c.g.position.set(x,y,z);c.g.rotation.y=a.dir>0?Math.PI:0;cats.push(add(Object.assign(c,{kind:'cat',ph:R(0,6),look:0})))});
function catTick(c,dt,T){if(near(c.g.position,2.2))voice(c,'meow',9000);else if(Math.random()<dt/40)voice(c,'meow',15000);c.tail.rotation.y=Math.sin(T*1.3+c.ph)*.35;Beasts.wave(c,T+c.ph,1.3,.32);c.head.rotation.x=Math.sin(T*.5+c.ph)*.12;c.head.rotation.z=Math.sin(T*.37+c.ph)*.1;const n=night();c.eyes.forEach(e=>e.material.emissiveIntensity=n?1.6:.2);
 c.look-=dt;if(c.look<0){c.look=R(2,6);c.tgt=R(-.8,.8)}c.head.rotation.y+=((c.tgt||0)-c.head.rotation.y)*Math.min(1,dt*3)}

/* ---------- นกเอี้ยงเกาะคานเสาไฟ ---------- */
const perches=[];[[-38.7,-8.35],[-30.1,-8.35],[-18.2,-8.35],[18.2,-8.35],[30.1,-8.35],[38.7,-8.35],[-18,-15.6],[12,-15.6],[38.4,-15.6]].forEach(([x,z])=>[-.55,.1,.6].forEach(dz=>{if(Math.random()<.6)perches.push(new THREE.Vector3(x,8.05,z+dz))}));
const birds=perches.map(p=>{const b=Beasts.bird('myna',.85);b.g.position.copy(p);b.g.rotation.y=R(-.4,.4)+(Math.random()<.5?Math.PI/2:-Math.PI/2);return add(Object.assign(b,{kind:'bird',home:p,st:'sit',t:R(1,4),v:new THREE.Vector3()}))});
function birdTick(b,dt,T){const g=b.g;
 if(b.st=='sit'){b.t-=dt;if(b.t<0){b.t=R(1,4);g.rotation.y+=R(-.6,.6)}b.h.rotation.y=Math.sin(T*.8+b.home.x)*.7;
  if(near(g.position,4)&&Math.random()<dt*3){b.st='fly';b.t=R(10,22);b.v.set(R(-3,3),R(2.5,4),R(-3,3));g.rotation.y=Math.atan2(b.v.x,b.v.z);if(typeof Sfx!='undefined'&&Sfx.noise&&Shop.pov)Sfx.noise(.25,.03,2000)}return}
 b.t-=dt;b.flap(Math.sin(T*30)*.9);
 if(b.st=='fly'){g.position.addScaledVector(b.v,dt);if(g.position.y>20){g.visible=false;if(b.t<0){b.st='back';g.visible=true;g.position.set(b.home.x+R(-8,8),14,b.home.z+R(-4,4))}}}
 else{const d=b.home.clone().sub(g.position),l=d.length();if(l<.05){g.position.copy(b.home);b.st='sit';b.flap(null);return}g.position.addScaledVector(d.normalize(),Math.min(l,dt*4));g.rotation.y=Math.atan2(d.x,d.z)}}

/* ---------- จิ้งจกบนผนังใกล้ไฟ (กลางคืน) ---------- */
const geckos=[-33,-21,-15,-9,9,15,21,27,35].map(x=>{const g=Beasts.gecko();g.position.set(x+R(-1.5,1.5),R(2.2,2.7),-5.035);g.rotation.z=R(-.6,.6);g.rotation.y=Math.PI;return add({g,kind:'gecko',t:R(1,5),to:null})});
function geckoTick(o,dt){const g=o.g;g.visible=night();if(!g.visible)return;o.t-=dt;o.cp=(o.cp||0)+dt*(o.to?26:1.2);o.ck=(o.ck||0)+((o.to?1:.12)-(o.ck||0))*Math.min(1,dt*9);g.userData.crawl(o.cp,o.ck);
 if(o.to){const d=o.to-g.position.x;g.position.x+=Math.sign(d)*Math.min(Math.abs(d),dt*1.2);if(Math.abs(d)<.01)o.to=null}
 else if(o.t<0){o.t=R(2,8);o.to=g.position.x+R(-.4,.4);g.rotation.z=Math.sign(o.to-g.position.x)*-1.2+R(-.3,.3)}}

/* ---------- ตัวเงินตัวทอง ---------- */
const mons=[AL[3],AL[6]].filter(Boolean).map(a=>{const o=Beasts.monitor();o.g.position.set((a.x0+a.x1)/2,0,a.zA+a.dir*2.5);return add(Object.assign(o,{kind:'mon',a,dir:1,t:0,fl:R(1,4),pause:0}))});
function monTick(o,dt,T){const a=o.a,g=o.g;o.t+=dt;o.fl-=dt;o.tongue.scale.set(1,1,o.fl<0&&o.fl>-.25?1:.02);if(!(o.fl<0&&o.fl>-.25))o.tongue.scale.x=.02;if(o.fl<-.25)o.fl=R(1,4);
 const scared=near(g.position,2.5);if(o.pause>0&&!scared){o.pause-=dt;return}
 const zA=a.zA+a.dir*1.6,zB=a.zB-a.dir*1.6,sp=scared?.9:.35,z=g.position.z+o.dir*a.dir*sp*dt;
 if((z-zA)*a.dir<0||(z-zB)*a.dir>0){o.dir*=-1;o.pause=R(2,6);return}g.position.z=z;g.rotation.y=o.dir*a.dir>0?0:Math.PI;
 o.segs.forEach((s,i)=>s.rotation.y=Math.sin(o.t*5*sp*3-i*.8)*.18);o.legs.forEach((l,i)=>{const p=o.t*12*sp+(i%3?0:Math.PI);l.rotation.y=Math.sin(p)*.45;l.position.y=.068+Math.max(0,Math.cos(p))*.012});o.head.rotation.y=Math.sin(o.t*1.1)*.25}

/* ---------- ลูป ---------- */
const TICK={rat:ratTick,dog:dogTick,cat:catTick,bird:birdTick,gecko:geckoTick,mon:monTick};
let prev=performance.now(),cull=0;
function loop(now){requestAnimationFrame(loop);const dt=Math.min(.05,(now-prev)/1000);prev=now;if(typeof s=='undefined'||s.view!='shop'||document.hidden)return;const T=now/1000,c=Shop.camera.position;
 if((cull-=dt)<=0){cull=.4;ALL.forEach(o=>{o.far=Math.hypot(c.x-o.g.position.x,c.z-o.g.position.z)>22&&o.st!='fly'})}
 for(const o of ALL){if(o.far){o.g.visible=false;continue}if(o.kind=='rat')o.g.visible=o.st!='hide';else if(o.kind!='gecko'&&o.st!='fly')o.g.visible=true;TICK[o.kind](o,dt,T)}}
requestAnimationFrame(loop);
return{get counts(){const n={};ALL.forEach(o=>n[o.kind]=(n[o.kind]||0)+1);return n},get rats(){return rats.map(r=>[r.st,r.g.visible])},all:ALL}})();
