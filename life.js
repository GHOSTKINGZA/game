/* life.js — ทำให้ถนนมีชีวิต และให้เกมลื่นบนเว็บ
   - เงา: ปิดเงาของชิ้นเล็ก (รัศมี < 20 ซม.) ที่มองไม่เห็นเงาอยู่แล้ว ลดงานรอบวาดเงาเกินครึ่ง
   - ความละเอียดอัตโนมัติ: เฟรมเรตตก → ลดความละเอียดลงทีละน้อย, ลื่นแล้ว → คืนกลับ (เฉพาะตั้งค่า "อัตโนมัติ")
   - นกพิราบหน้าร้าน (บินหนีเมื่อเดินเข้าใกล้) · ไอร้อนจากร้านอาหาร · ฝูงนกบนฟ้า · ฝนตกบางวัน */
const Life=(()=>{
if(typeof Shop=='undefined'||typeof THREE=='undefined')return{};
const S=Shop.scene,R=(a,b)=>a+Math.random()*(b-a);

/* ---------- เงา ---------- */
/* people keep the shadow of their body and limbs; only tiny bits (eyes, buttons, fingers) drop it */
const v3=new THREE.Vector3(),tiny=(o,lim)=>{const g=o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();o.getWorldScale(v3);return g.boundingSphere.radius*Math.max(v3.x,v3.y,v3.z)<lim};
function pruneShadows(root,people){let n=0;root.traverse(o=>{if(o.isMesh&&o.castShadow&&!o.isSkinnedMesh&&tiny(o,people.has(o)?.09:.2)){o.castShadow=false;n++}});return n}
const who=()=>{const k=new Set();Shop.everyone.forEach(p=>p&&p.f&&p.f.g&&p.f.g.traverse(o=>k.add(o)));return k};
const pruned=pruneShadows(S,who());
/* customers and walkers spawned later get the same treatment */
setInterval(()=>{if(typeof s!='undefined'&&s.view=='shop')Shop.people.forEach(p=>{if(p.f&&p.f.g&&!p._sh){p._sh=1;pruneShadows(p.f.g,new Set([].concat(...[p.f.g].map(g=>{const a=[];g.traverse(o=>a.push(o));return a}))))}})},1000);

/* ---------- ความละเอียดอัตโนมัติ ---------- */
let base=ren.getPixelRatio(),scale=1,acc=0,frames=0,last=performance.now();
if(Settings.apply){const _a=Settings.apply;Settings.apply=function(){_a.apply(this,arguments);base=ren.getPixelRatio();scale=1}}
function dynRes(now){const dt=now-last;last=now;if(dt>250)return;acc+=dt;frames++;if(acc<2000)return;const fps=frames*1000/acc;acc=0;frames=0;
 if(Settings.st&&Settings.st.res!='auto')return;const old=scale;
 if(fps<40&&scale>.6)scale=Math.max(.6,scale*.85);else if(fps>57&&scale<1)scale=Math.min(1,scale*1.08);
 if(Shop.shadowEvery)Shop.shadowEvery=fps<28&&scale<=.6?12:fps<45?6:3;   /* struggling: refresh shadows less often before anything visible is cut */
 if(scale!==old){ren.setPixelRatio(base*scale);try{W=0}catch(e){}}}

/* ---------- นกพิราบ ---------- */
const gray=new THREE.MeshStandardMaterial({color:0x8b93a1,roughness:.9}),dark=new THREE.MeshStandardMaterial({color:0x5b6270,roughness:.9}),light=new THREE.MeshStandardMaterial({color:0xb4bac4,roughness:.9}),neck=new THREE.MeshStandardMaterial({color:0x4f7a6e,roughness:.5,metalness:.25}),beak=new THREE.MeshStandardMaterial({color:0xf2b14a}),eyeM=new THREE.MeshBasicMaterial({color:0x111111}),legM=new THREE.MeshStandardMaterial({color:0xd9776f});
/* pigeon: egg body, iridescent neck, head, beak, eyes, fanned tail, pink legs, tapered wings that fold along the body (used to be two flat rectangles) */
const bodyG=new THREE.SphereGeometry(.09,14,10),chestG=new THREE.SphereGeometry(.07,12,8),neckG=new THREE.SphereGeometry(.05,10,8),headG=new THREE.SphereGeometry(.042,12,9),beakG=new THREE.ConeGeometry(.012,.035,6),eyeG=new THREE.SphereGeometry(.008,6,4),legG=new THREE.CylinderGeometry(.006,.006,.07,4);
const wingShape=new THREE.Shape();wingShape.moveTo(0,.045);wingShape.quadraticCurveTo(.11,.05,.2,-.02);wingShape.lineTo(.17,-.06);wingShape.quadraticCurveTo(.08,-.09,0,-.06);wingShape.lineTo(0,.045);
const wingG=new THREE.ShapeGeometry(wingShape,6);wingG.rotateX(-Math.PI/2);
const tailShape=new THREE.Shape();tailShape.moveTo(-.025,0);tailShape.lineTo(-.05,-.11);tailShape.quadraticCurveTo(0,-.13,.05,-.11);tailShape.lineTo(.025,0);tailShape.lineTo(-.025,0);
const tailG=new THREE.ShapeGeometry(tailShape,4);tailG.rotateX(-Math.PI/2);
function bird(){const g=new THREE.Group(),add=(geo,m,x,y,z,par=g)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);par.add(o);return o};
 add(bodyG,gray,0,0,0).scale.set(.85,.78,1.4);add(chestG,light,0,-.01,.05).scale.set(.9,.85,1);
 const tl=add(tailG,dark,0,.005,-.11);tl.rotation.x=-.18;tl.material=dark;
 const nk=add(neckG,neck,0,.06,.075);nk.scale.set(.9,1.1,.95);
 const h=new THREE.Group();h.position.set(0,.1,.1);g.add(h);add(headG,gray,0,0,0,h);
 const k=add(beakG,beak,0,-.005,.05,h);k.rotation.x=Math.PI/2;[-1,1].forEach(sd=>add(eyeG,eyeM,sd*.03,.012,.02,h));
 const legs=[-1,1].map(sd=>add(legG,legM,sd*.025,-.085,.01));
 const w=[-1,1].map(sd=>{const p=new THREE.Group();p.position.set(sd*.055,.035,.02);g.add(p);const m=new THREE.Mesh(wingG,gray);m.material.side=THREE.DoubleSide;if(sd<0)m.scale.x=-1;p.add(m);
  const tip=new THREE.Mesh(wingG,dark);tip.scale.set(sd<0?-.45:.45,1,.45);tip.position.set(sd*.11,.001,-.02);p.add(tip);p.userData.sd=sd;return p});
 fold({w});return{g,h,w,legs}}
function fold(b){b.w.forEach(p=>{const sd=p.userData.sd;p.rotation.set(0,sd*.35,-sd*1.45)})}   /* wings tucked down the sides, tips pointing back */
function spread(b,T,amp){b.w.forEach(p=>{const sd=p.userData.sd;p.rotation.set(0,0,sd*Math.sin(T)*amp-sd*.1)})}
const HOME=[];for(let i=0;i<7;i++)HOME.push([R(2.6,6),R(-7.3,-6.2)]);
const flock=HOME.map(([x,z])=>{const b=bird();b.g.position.set(x,.07,z);b.g.rotation.y=R(0,6.3);S.add(b.g);return Object.assign(b,{x,z,st:'peck',t:R(0,3),vy:0,vx:0,vz:0,away:0})});
function scared(b){const pts=[];const pv=Shop.pov;if(pv&&pv.p&&pv.p.f)pts.push(pv.p.f.g.position);Shop.people.forEach(p=>p.f&&p.f.g&&pts.push(p.f.g.position));
 return pts.some(q=>Math.hypot(q.x-b.g.position.x,q.z-b.g.position.z)<(q===pts[0]&&pv?2.4:1.1))}
let flapSfx=0;
function birds(dt,T){flock.forEach(b=>{const g=b.g;
 if(b.st=='peck'){b.t-=dt;b.h.position.y=.08-Math.max(0,Math.sin(T*9+b.x*5))*.05;if(b.t<0){b.t=R(1,3);g.rotation.y+=R(-1,1);const s=R(0,.25);g.position.x+=Math.sin(g.rotation.y)*s;g.position.z+=Math.cos(g.rotation.y)*s}
  if(scared(b)){b.st='fly';const a=R(0,6.3);b.vx=Math.cos(a)*2.5;b.vz=Math.sin(a)*2.5-1.5;b.vy=3;g.rotation.y=Math.atan2(b.vx,b.vz);if(T-flapSfx>.8&&typeof Sfx!='undefined'&&Sfx.noise){flapSfx=T;Sfx.noise(.35,.05,1800,.8)}}}
 else if(b.st=='fly'){g.position.x+=b.vx*dt;g.position.y+=b.vy*dt;g.position.z+=b.vz*dt;b.vy=Math.max(.6,b.vy-dt*.8);spread(b,T*28,.9);b.legs.forEach(l=>l.visible=false);
  if(g.position.y>9){b.st='away';b.away=R(12,25);g.visible=false}}
 else if(b.st=='away'){b.away-=dt;if(b.away<0){b.st='land';g.visible=true;g.position.set(b.x+R(-3,3),7,b.z-2)}}
 else if(b.st=='land'){const tx=b.x,tz=b.z,d=Math.hypot(tx-g.position.x,tz-g.position.z);g.position.x+=(tx-g.position.x)*Math.min(1,dt*1.5);g.position.z+=(tz-g.position.z)*Math.min(1,dt*1.5);g.position.y=Math.max(.07,g.position.y-dt*3.5);
  spread(b,T*22,.7);if(g.position.y<=.071&&d<.15){b.st='peck';fold(b);b.legs.forEach(l=>l.visible=true)}}})}

/* ---------- ไอร้อนจากร้านอาหาร ---------- */
const puffT=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),g=x.createRadialGradient(32,32,0,32,32,32);g.addColorStop(0,'rgba(255,255,255,.55)');g.addColorStop(1,'rgba(255,255,255,0)');x.fillStyle=g;x.fillRect(0,0,64,64);return new THREE.CanvasTexture(c)})();
const steams=[],HOT=['ก๋วยเตี๋ยว','ร้านกาแฟ','ร้านเบเกอรี่'];
function addSteam(x,y,z){for(let i=0;i<4;i++){const m=new THREE.SpriteMaterial({map:puffT,transparent:true,depthWrite:false,opacity:0}),sp=new THREE.Sprite(m);sp.position.set(x,y,z);S.add(sp);steams.push({sp,x,y,z,t:i*.6})}}
(Shop.zones||[]).filter(z=>HOT.includes(z.type)).forEach(z=>{const sg=z.face<0?1:-1;addSteam(z.x+R(-.6,.6),1.15,z.fz-sg*.55)});
function steam(dt){steams.forEach(p=>{p.t+=dt;const k=(p.t%2.4)/2.4;p.sp.position.set(p.x+Math.sin(p.t*2)*.08,p.y+k*1.1,p.z);p.sp.scale.setScalar(.25+k*.6);p.sp.material.opacity=Math.sin(k*Math.PI)*.45})}

/* ---------- ฝูงนกบนฟ้า ---------- */
const sky=[];let skyT=8;
const vMat=new THREE.MeshBasicMaterial({color:0x2b2f36,side:THREE.DoubleSide}),vG=new THREE.BufferGeometry().setAttribute('position',new THREE.Float32BufferAttribute([-.35,0,0,0,0,.12,0,.02,0, .35,0,0,0,0,.12,0,.02,0],3));
for(let i=0;i<6;i++){const m=new THREE.Mesh(vG,vMat);m.visible=false;S.add(m);sky.push(m)}
let skyRun=null;
function skyBirds(dt,T){if(!skyRun){skyT-=dt;if(skyT<0){skyRun={x:-60,z:R(-30,-14),y:R(14,20),t:0};sky.forEach(m=>m.visible=true)}return}
 skyRun.t+=dt;skyRun.x+=dt*7;sky.forEach((m,i)=>{const r=Math.ceil(i/2),sd=i%2?1:-1;m.position.set(skyRun.x-r*1.4,skyRun.y+Math.sin(T*3+i)*.2,skyRun.z+sd*r*1.1);m.scale.set(1,1+Math.sin(T*10+i)*.6,1);m.rotation.y=Math.PI/2});
 if(skyRun.x>60){skyRun=null;skyT=R(25,50);sky.forEach(m=>m.visible=false)}}

/* ---------- ฝน (เส้นฝน 1,200 เส้น วาดครั้งเดียว) ---------- */
const N=1200,rp=new Float32Array(N*6),rg=new THREE.BufferGeometry().setAttribute('position',new THREE.BufferAttribute(rp,3));
const rain=new THREE.LineSegments(rg,new THREE.LineBasicMaterial({color:0xb8cce8,transparent:true,opacity:.45,depthWrite:false}));rain.frustumCulled=false;rain.visible=false;S.add(rain);
const AL=Shop.alleys||[],drops=[];for(let i=0;i<N;i++)drops.push([R(-20,20),R(0,14),R(-20,12)]);
let rainDay=-1,raining=false;
function weather(){if(typeof s=='undefined'||s.day===rainDay)return;rainDay=s.day;raining=s.day>1&&((s.day*2654435761)>>>0)%100<30;rain.visible=raining;
 if(raining&&typeof toast=='function')setTimeout(()=>toast('🌧 '+L(['วันนี้ฝนตก ลูกค้าจะเปียกหน่อย','It\'s raining today'])),6500)}
function rainTick(dt){if(!raining)return;const c=Shop.camera.position;for(let i=0;i<N;i++){const d=drops[i];d[1]-=dt*16;if(d[1]<0){d[1]=14;d[0]=R(-20,20);d[2]=R(-20,12)}
 const x=c.x+d[0],z=c.z+d[2],o=i*6,roof=(z>-4.95||z<-18.05)&&!AL.some(a=>x>a.x0&&x<a.x1&&(z-a.zA)*a.dir<Math.abs(a.zB-a.zA)),y=roof?-50:d[1];   /* no rain under a roof: both shop rows */
 rp[o]=x;rp[o+1]=y;rp[o+2]=z;rp[o+3]=x+.04;rp[o+4]=y+.45;rp[o+5]=z}rg.attributes.position.needsUpdate=true}


/* ---------- ลูกค้าของร้านข้างทาง: เดินเข้าร้าน ยืนซื้อของ แล้วเดินออก ---------- */
const ZN=Shop.zones||[],shoppers=[];let tShop=3;
const inObst=(z,x,q)=>z.obst.some(([ox,oz,hw,hd])=>Math.abs(x-ox)<hw+.35&&Math.abs(q-oz)<hd+.35);
function newShopper(){const z=ZN[Math.floor(Math.random()*ZN.length)];if(!z)return;const sg=z.face<0?1:-1,walk=z.fz-sg*1.4,opp=z.fz<-11,A=Shop.port(opp,z.x,5,24),B=Shop.port(opp,z.x,5,24);
 let tx=z.x,tz=z.fz+sg*1.6;for(let i=0;i<8;i++){const x=z.x+R(-z.w/2+.8,z.w/2-.8),q=z.fz+sg*R(1.2,2.6);if(!inObst(z,x,q)&&!(Shop.sob||[]).some(([ox,oz,r])=>Math.hypot(x-ox,q-oz)<r+.4)){tx=x;tz=q;break}}
 const f=Shop.figure(Shop.randomLook());f.g.position.set(A.x,0,A.z);S.add(f.g);{const k=new Set();f.g.traverse(o=>k.add(o));pruneShadows(f.g,k)}
 const sx0=A.x,ex=B.x;shoppers.push({f,t:0,speed:R(1.1,1.4),path:Nav.trip([A.x,A.z],[[sx0,walk],[z.x,walk],[z.x,z.fz-sg*.3],[z.x,z.fz+sg*.6],[tx,tz]]),after:[[z.x,z.fz+sg*.6],[z.x,z.fz-sg*.3],[z.x,walk],[ex,walk],[ex,B.z]],wait:R(5,11),face:sg>0?0:Math.PI,text:''})}
function dropShopper(p){S.remove(p.f.g);if(Shop.unglow)Shop.unglow(p.f.g);p.f.g.traverse(o=>{if(o.geometry&&!o.geometry.userData.shared)o.geometry.dispose();if(o.material)[].concat(o.material).forEach(m=>{if(m.map)m.map.dispose();m.dispose()})});shoppers.splice(shoppers.indexOf(p),1)}
function shopTick(dt){if((tShop-=dt)<=0){const hr=(typeof s!='undefined'?s.clock:12)%24,night=hr>=22||hr<6,eve=hr>=19||hr<7;tShop=R(5,9)*(night?3:eve?1.6:1);if(shoppers.length<(night?1:eve?2:4))newShopper()}
 shoppers.slice().forEach(p=>{p.t+=dt;const g=p.f.g;let moving=false;
  if(p.path.length){const [x,z]=p.path[0],dx=x-g.position.x,dz=z-g.position.z,d=Math.hypot(dx,dz);
   if(d<.06){p.path.shift();if(!p.path.length){if(p.after){g.rotation.y=p.face;p.hold=p.wait}else{dropShopper(p);return}}}
   else{const st=Math.min(d,p.speed*dt);if(Shop.strayed(p,g,dx/d*st,dz/d*st,p.t))return;g.position.x+=dx/d*st;g.position.z+=dz/d*st;if(p.path.length>1)Shop.giveWay(g,dt,Shop.bodies(),p);g.rotation.y=Math.atan2(dx,dz);moving=true}}
  else if(p.hold>0){p.hold-=dt;if(p.hold<=0){p.path=Nav.trip([g.position.x,g.position.z],p.after);p.after=null}}
  Shop.anim(p,dt,moving)})}

/* ---------- ป้ายไฟหน้าร้านข้างทาง (กะพริบ) ---------- */
const SIGN={'ก๋วยเตี๋ยว':['🍜 OPEN','#ffb03b'],'ร้านกาแฟ':['☕ COFFEE','#ff7ad9'],'ร้านยา':['✚ 24H','#3dff8b'],'คลินิก':['✚ OPEN','#4fd9ff'],'ร้านทอง':['★ GOLD','#ffd84a'],'มินิมาร์ท':['24/7','#4fd9ff'],'ร้านเบเกอรี่':['🥐 FRESH','#ffb03b'],'ซ่อมมือถือ':['📱 FIX','#9d7bff'],'ร้านหนังสือ':['📖 OPEN','#ff7ad9'],'ร้านถ่ายเอกสาร':['🖨 COPY','#4fd9ff']};
const rc=new THREE.Raycaster();
const signs=ZN.map((z,i)=>{const [t,c]=SIGN[z.type]||['OPEN','#ff4f6d'],cv=document.createElement('canvas');cv.width=256;cv.height=96;const x=cv.getContext('2d');
 x.fillStyle='#0b0f1acc';x.beginPath();x.roundRect?x.roundRect(4,4,248,88,18):x.rect(4,4,248,88);x.fill();x.strokeStyle=c;x.lineWidth=5;x.shadowColor=c;x.shadowBlur=16;x.stroke();
 x.font='bold 44px "Sign Mitr",sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillStyle='#fff';x.fillText(t,128,50);
 const sg=z.face<0?1:-1,m=new THREE.Mesh(new THREE.PlaneGeometry(.9,.34),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(cv),transparent:true,depthWrite:false}));
 const sx=z.x-sg*(z.w/2-.9);   /* right-hand side as seen from the street, on both rows */rc.set(new THREE.Vector3(sx,1.75,z.fz-sg*4),new THREE.Vector3(0,0,sg));rc.camera=Shop.camera;const hit=rc.intersectObjects(S.children,true).find(h=>h.object.isMesh&&h.distance<4.5&&Math.abs(h.point.z-z.fz)<.9);   /* only the shop front itself: trees/poles in front used to catch the sign */   /* sit on the real shop front, which sticks out further on some rows */
 m.position.set(sx,1.75,(hit?hit.point.z:z.fz)-sg*.04);m.rotation.y=sg>0?Math.PI:0;S.add(m);return{m,ph:Math.random()*9,bad:i%5==3}});
function signTick(T){signs.forEach(o=>{const on=o.bad?(Math.sin(T*23+o.ph)>-.2||Math.sin(T*.7+o.ph)<.6):Math.sin(T*1.6+o.ph)>-.95;o.m.material.opacity=on?.6+.4*(.5+.5*Math.sin(T*3+o.ph)):.15})}
/* ---------- ลูป ---------- */
let prev=performance.now();
function loop(now){requestAnimationFrame(loop);dynRes(now);const dt=Math.min(.05,(now-prev)/1000);prev=now;
 if(typeof s=='undefined'||s.view!='shop'||document.hidden)return;const T=now/1000;
 weather();birds(dt,T);steam(dt);skyBirds(dt,T);rainTick(dt);shopTick(dt);signTick(T)}
requestAnimationFrame(loop);
return{pruned,addSteam,get flock(){return flock},get movers(){return shoppers.map(p=>p.f.g)},get shoppers(){return shoppers.map(p=>[+p.f.g.position.x.toFixed(1),+p.f.g.position.z.toFixed(1),p.path.length?'walk':'shop'])},get scale(){return scale},get raining(){return raining},set raining(v){raining=!!v;rain.visible=raining}}})();
